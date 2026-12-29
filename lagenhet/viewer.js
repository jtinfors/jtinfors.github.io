// The 3D apartment, from above or from the inside. Units are metres; x is right,
// z is down on the floor plan and y is up.
// The light is baked in Blender into model/light-*.webp (one picture for the empty
// apartment, one for the furnished one and one for the furniture itself), so there are
// no lamps here, only reflections.
// In lagenhet.glb every mesh sits in a node named <group>__<room>:
//   fix = walls, floors and fittings, ceil = ceilings, furn = furniture,
//   furnceil = hanging lamps, dopen = the open bathroom door.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const EYE = 1.55;
// Where you land in each room: [x, z, heading, tilt].
const START = {
  vardagsrum: [0.45, -0.05, -0.72, -0.05],
  sovrum: [-0.85, -0.1, 0.8, -0.05],
  matplats: [-1.1, 1.2, 1.68, -0.08],
  kok: [-0.75, 1.3, -1.95, -0.05],
  hall: [6.6, 1.55, 1.35, -0.05],
  bad: [4.95, 2.55, 1.55, -0.28],
};
// Where each room's reflections are taken from, and how bright the room is shown.
const PROBE = { kok: [0.6, 1.4, 1.3], vardagsrum: [2.6, 1.4, -2.4], bad: [3.6, 1.4, 2.75], hall: [4.9, 1.4, 1.1], sovrum: [-2.4, 1.4, -1.8] };
const EXPOSURE = {
  above: [1.75, 1.75], vardagsrum: [1.83, 1.5], sovrum: [2.3, 1.6], kok: [1.78, 1.55], hall: [1.4, 1.4], bad: [1.2, 1.2],
};
const OUTSIDE = 4.5; // brightness of the view through the windows

async function fetchAll(urls, bytes, onProgress) {
  let got = 0;
  return Promise.all(urls.map(async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    const parts = [];
    const reader = res.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return new Blob(parts);
      parts.push(value);
      got += value.length;
      onProgress(Math.min(got / bytes, 0.99));
    }
  }));
}

async function texture(blob) {
  const t = new THREE.Texture(await createImageBitmap(blob));
  t.flipY = false;
  t.needsUpdate = true;
  return t;
}

// Fails loudly if a new three.js version words its shaders differently.
function swap(source, from, to) {
  if (!source.includes(from)) throw new Error(`three.js shader has changed: ${from}`);
  return source.replace(from, to);
}
// All soft light comes from the baked pictures, so the reflections must not add any.
const LIGHT_SHADER = swap(swap(THREE.ShaderChunk.lights_fragment_maps,
  'irradiance += getIBLIrradiance( geometryNormal );', ''),
'lightMapTexel.rgb * lightMapIntensity', 'pow( lightMapTexel.rgb, vec3( 2.2 ) ) * lightMapIntensity');
// Reflections are bent to fit the room's walls instead of being infinitely far away.
const MIRROR_SHADER = swap(THREE.ShaderChunk.envmap_physical_pars_fragment,
  'vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );',
  `vec3 far = max( ( roomMax - vWorld ) / reflectVec, ( roomMin - vWorld ) / reflectVec );
  float hit = max( 0.01, min( min( far.x, far.y ), far.z ) );
  vec4 envMapColor = textureLod( envMap, envMapRotation * normalize( vWorld + reflectVec * hit - roomEye ), roughnessToMip( roughness ) );`);

export async function createViewer(stage, { base, onRoom = () => {}, onProgress = () => {} }) {
  const meta = await fetch(`${base}rooms.json`).then((r) => r.json());
  const [glb, ...pictures] = await fetchAll(
    ['lagenhet.glb', 'light-empty.webp', 'light-furnished.webp', 'light-furniture.webp', 'outside.jpg'].map((f) => base + f),
    meta.bytes, onProgress,
  );
  const [lightEmpty, lightFurnished, lightFurniture, view] = await Promise.all(pictures.map(texture));
  for (const t of [lightEmpty, lightFurnished, lightFurniture]) {
    t.channel = 1;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
  }
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: flat } = await loader.parseAsync(await glb.arrayBuffer(), '');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.AgXToneMapping;
  const scene = new THREE.Scene();
  scene.add(flat);

  // The view through the windows: a painted panorama on the inside of a ball.
  view.colorSpace = THREE.SRGBColorSpace;
  view.wrapS = THREE.RepeatWrapping;
  const ball = new THREE.SphereGeometry(90, 64, 32);
  ball.attributes.uv.array.forEach((v, i, a) => { a[i] = 1 - v; });
  const outside = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ map: view, side: THREE.BackSide }));
  outside.position.y = EYE;
  scene.add(outside);

  // ---------- Materials: one copy per room, with that room's light and reflections
  const rooms = Object.fromEntries(Object.entries(meta.rooms).map(([id, plan]) => {
    const [xs, zs] = [plan.map((p) => p[0]), plan.map((p) => -p[1])];
    return [id, {
      plan, materials: new Set(),
      min: new THREE.Vector3(Math.min(...xs), 0, Math.min(...zs)),
      max: new THREE.Vector3(Math.max(...xs), 2.7, Math.max(...zs)),
      eye: new THREE.Vector3(...PROBE[id]),
    }];
  }));
  function inRoom(material, id, light) {
    const r = rooms[id];
    material.lightMap = light;
    material.lightMapIntensity = Math.PI * meta.lightScale;
    material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { roomMin: { value: r.min }, roomMax: { value: r.max }, roomEye: { value: r.eye } });
      s.vertexShader = `varying vec3 vWorld;\n${swap(s.vertexShader, '#include <project_vertex>', '#include <project_vertex>\nvWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;')}`;
      s.fragmentShader = `varying vec3 vWorld;\nuniform vec3 roomMin, roomMax, roomEye;\n${swap(swap(s.fragmentShader,
        '#include <lights_fragment_maps>', LIGHT_SHADER), '#include <envmap_physical_pars_fragment>', MIRROR_SHADER)}`;
    };
    material.customProgramCacheKey = () => 'flat';
    r.materials.add(material);
    return material;
  }

  const groups = { fix: [], ceil: [], furn: [], furnceil: [], dopen: [] };
  const made = {};
  const fixed = []; // materials whose light changes when the furniture goes
  const plain = (color) => new THREE.MeshBasicMaterial({ color });
  const flats = { exta: plain('#d9d6cc'), extb: plain('#c8c5bb'), cap: plain('#55534f') };
  flat.traverse((o) => {
    let node = o;
    while (node && !node.name.includes('__')) node = node.parent;
    if (!node || !o.isMesh) return;
    const [group, id] = node.name.split('__').map((s) => s.replace(/_\d+$/, ''));
    const { name } = o.material;
    groups[group].push(o);
    if (flats[name]) { o.material = flats[name]; return; }
    const furniture = group.startsWith('furn');
    const key = `${name} ${id} ${furniture}`;
    if (!made[key]) {
      if (name.startsWith('g_')) {
        const clear = name === 'g_glass';
        made[key] = inRoom(new THREE.MeshStandardMaterial({
          name, color: clear ? '#000000' : '#0a1512', roughness: 0.03, transparent: true, opacity: clear ? 0.06 : 0.16, depthWrite: false,
        }), id, null);
      } else {
        const m = inRoom(o.material.clone(), id, furniture ? lightFurniture : lightFurnished);
        for (const t of [m.map, m.normalMap]) if (t) t.anisotropy = 8;
        if (/^lamp|shade/.test(name)) m.emissiveIntensity = name === 'shade' ? 0.9 : 2.5;
        if (/curtain|leaf|shade/.test(name)) m.side = THREE.DoubleSide;
        if (!furniture) fixed.push(m);
        made[key] = m;
      }
    }
    o.material = made[key];
  });
  // Covers a sliver of the outer wall that has no colour of its own.
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.698, 0.29), flats.extb);
  cover.position.set(2.342, 1.349, 3.482);
  scene.add(cover);

  // ---------- State
  let furnished = true;
  let room = ''; // '' means seen from above
  let brightness = EXPOSURE.above[1];
  const reflections = {};
  const pmrem = new THREE.PMREMGenerator(renderer);
  const show = (group, on) => { for (const o of groups[group]) o.visible = on; };

  // Photographs each room from its middle, once with furniture and once without.
  function reflect() {
    show('ceil', true);
    show('furn', furnished);
    show('furnceil', furnished);
    outside.visible = true;
    outside.material.color.setScalar(7);
    renderer.toneMapping = THREE.NoToneMapping;
    for (const id of Object.keys(PROBE)) { // the bathroom before the hall, because the hall mirror sees it
      const key = `${id} ${furnished}`;
      const r = rooms[id];
      if (!reflections[key]) {
        for (const m of r.materials) m.envMap = null;
        const target = new THREE.WebGLCubeRenderTarget(['hall', 'bad', 'sovrum'].includes(id) ? 512 : 256, {
          type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter,
        });
        const camera = new THREE.CubeCamera(0.05, 150, target);
        camera.position.copy(r.eye);
        camera.update(renderer, scene);
        reflections[key] = pmrem.fromCubemap(target.texture).texture;
        target.dispose();
      }
      for (const m of r.materials) m.envMap = reflections[key];
    }
    renderer.toneMapping = THREE.AgXToneMapping;
    outside.material.color.setScalar(OUTSIDE);
  }
  function dress() {
    show('furn', furnished);
    show('furnceil', furnished && Boolean(room));
    show('ceil', Boolean(room));
    outside.visible = Boolean(room);
    draw();
  }

  // ---------- Cameras
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 200);
  camera.rotation.order = 'YXZ';
  const orbit = new OrbitControls(camera, renderer.domElement);
  Object.assign(orbit, { enablePan: false, enableZoom: false, minDistance: 5, maxDistance: 60, minPolarAngle: 0.05, maxPolarAngle: 1.35 });
  // A vertical swipe scrolls the page, a sideways one turns the view.
  renderer.domElement.style.touchAction = 'pan-y pinch-zoom';
  stage.append(renderer.domElement);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const eye = new THREE.Vector3(0, EYE, 0);
  let heading = 0, tilt = 0, fov = 60;
  let goal = null; // where you are walking to
  const keys = new Set();

  const corners = [];
  for (const x of [-6, 7.65]) for (const z of [-5.5, 3.65]) for (const y of [0, 2.7]) corners.push(new THREE.Vector3(x, y, z));
  function frameAll() {
    const to = new THREE.Vector3(0.75, 0.4, -0.75);
    const dir = new THREE.Vector3(-0.1, 1.7, 1).normalize();
    // Step back until it all fits, whatever the shape of the window.
    let far = 8;
    do {
      far += 0.5;
      camera.position.copy(dir).multiplyScalar(far).add(to);
      camera.lookAt(to);
      camera.updateMatrixWorld();
    } while (far < 58 && corners.some((c) => {
      const p = c.clone().project(camera);
      return Math.abs(p.x) > 0.99 || Math.abs(p.y) > 0.98;
    }));
    orbit.target.copy(to);
    orbit.update();
  }
  function lens() {
    camera.aspect = stage.clientWidth / stage.clientHeight;
    // Wide windows see further to the sides, so they need less height.
    fov = room ? THREE.MathUtils.clamp(78 - 13 * camera.aspect, 50, 74) : 34;
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  function reset() {
    goal = null;
    lens();
    if (room) [eye.x, eye.z, heading, tilt] = START[room.start];
    else frameAll();
    draw();
  }
  const roomAt = (x, z) => Object.keys(rooms).find((id) => {
    const p = rooms[id].plan;
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [[ax, ay], [bx, by]] = [p[i], p[j]];
      if ((ay > -z) !== (by > -z) && x < (bx - ax) * (-z - ay) / (by - ay) + ax) inside = !inside;
    }
    return inside;
  });
  const nameAt = (x, z) => { const id = roomAt(x, z); return id === 'kok' && x < -1 ? 'matplats' : id; };

  // Walls and furniture as boxes on the floor: [x0, x1, -z1, -z0, is furniture].
  const free = (x, z) => meta.boxes.every(([x0, x1, y0, y1, soft]) => (soft && !furnished)
    || Math.hypot(x - THREE.MathUtils.clamp(x, x0, x1), -z - THREE.MathUtils.clamp(-z, y0, y1)) >= 0.2);
  function walk(dx, dz) {
    let gone = 0;
    if (free(eye.x + dx, eye.z)) { eye.x += dx; gone += Math.abs(dx); }
    if (free(eye.x, eye.z + dz)) { eye.z += dz; gone += Math.abs(dz); }
    return gone;
  }

  // ---------- Drawing: only when something changed, so the page rests when nobody touches it
  let queued = false, last = 0;
  function draw() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }
  function frame(time) {
    queued = false;
    // Capped, because the first frame after a pause can be very long.
    const dt = Math.min((time - last) / 1000, 0.05);
    last = time;
    let moving = false;
    if (room) {
      const ahead = keys.has('ahead') - keys.has('back');
      const side = keys.has('right') - keys.has('left');
      const turn = keys.has('turnLeft') - keys.has('turnRight');
      heading += turn * dt * 1.7;
      if (ahead || side) {
        const v = 1.7 * dt / Math.hypot(ahead, side);
        const [s, c] = [Math.sin(heading), Math.cos(heading)];
        walk((side * c - ahead * s) * v, (-ahead * c - side * s) * v);
      }
      if (goal) {
        const [dx, dz] = [goal.x - eye.x, goal.z - eye.z];
        const far = Math.hypot(dx, dz), v = Math.min(far, 2.2 * dt);
        if (far < 0.06 || walk(dx / far * v, dz / far * v) < v * 0.25) goal = null;
      }
      moving = Boolean(ahead || side || turn || goal);
      camera.position.copy(eye);
      camera.rotation.set(tilt, heading, 0);
      const now = nameAt(eye.x, eye.z);
      if (now && now !== room.name) { room.name = now; onRoom(now); }
    }
    const want = EXPOSURE[room ? room.name.replace('matplats', 'kok') : 'above'][+furnished];
    if (calm.matches || Math.abs(want - brightness) < 0.01) brightness = want;
    else { brightness = THREE.MathUtils.damp(brightness, want, 4, dt); moving = true; }
    renderer.toneMappingExposure = brightness;
    renderer.render(scene, camera);
    if (moving) draw();
  }

  function go(name) {
    room = name ? { start: name, name } : '';
    keys.clear();
    // Stop a spin that is still going before the camera moves indoors.
    orbit.enabled = !room;
    if (room && !free(START[name][0], START[name][1])) console.warn(`Start in ${name} is blocked`);
    reset();
    dress();
    onRoom(name);
  }

  let size = '';
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h || size === `${w}x${h}`) return;
    size = `${w}x${h}`;
    renderer.setSize(w, h);
    if (room) { lens(); draw(); } else reset();
  }).observe(stage);
  orbit.addEventListener('change', () => { if (!room) draw(); });

  // ---------- Pointer and keys
  const el = renderer.domElement;
  const ray = new THREE.Raycaster();
  let down = null;
  function hitAt(e) {
    const r = el.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
    return ray.intersectObjects([...groups.fix, ...groups.dopen, ...(furnished ? groups.furn : [])])
      .find((h) => !h.object.material.transparent)?.point;
  }
  function roomUnder(e) {
    const p = hitAt(e);
    if (!p) return null;
    // On top of a wall: use the floor behind it instead.
    const { origin, direction } = ray.ray;
    const floor = origin.clone().addScaledVector(direction, -(origin.y - 0.3) / direction.y);
    return nameAt(p.x, p.z) || nameAt(floor.x, floor.z);
  }
  el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;
    down = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY };
    if (room) el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    if (room && down && e.isPrimary) {
      const k = THREE.MathUtils.degToRad(camera.fov) / stage.clientHeight;
      heading += (e.clientX - down.x) * k;
      tilt = THREE.MathUtils.clamp(tilt + (e.clientY - down.y) * k, -1.3, 1.3);
      [down.x, down.y] = [e.clientX, e.clientY];
      draw();
    } else if (!room && e.pointerType === 'mouse' && !e.buttons) el.style.cursor = roomUnder(e) ? 'pointer' : '';
  });
  for (const type of ['pointerup', 'pointercancel']) el.addEventListener(type, () => setTimeout(() => { down = null; }));
  el.addEventListener('click', (e) => {
    if (down && Math.hypot(e.clientX - down.startX, e.clientY - down.startY) > 6) return; // that was a drag
    if (room) {
      goal = hitAt(e) ?? null;
      draw();
    } else {
      const name = roomUnder(e);
      if (name) go(name);
    }
  });
  const KEYS = {
    w: 'ahead', arrowup: 'ahead', s: 'back', arrowdown: 'back', a: 'left', d: 'right', arrowleft: 'turnLeft', arrowright: 'turnRight',
  };
  stage.addEventListener('keydown', (e) => {
    const key = KEYS[e.key.toLowerCase()];
    if (!key || e.ctrlKey || e.metaKey || e.altKey) return;
    if (room) {
      e.preventDefault();
      goal = null;
      keys.add(key);
      draw();
    } else if (key.startsWith('turn')) {
      e.preventDefault();
      const step = key === 'turnLeft' ? -0.25 : 0.25;
      camera.position.sub(orbit.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), step).add(orbit.target);
      orbit.update();
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(KEYS[e.key.toLowerCase()]));
  window.addEventListener('blur', () => keys.clear());

  reflect();
  go('');

  return {
    go,
    furnish(on) {
      furnished = on;
      for (const m of fixed) m.lightMap = on ? lightFurnished : lightEmpty;
      reflect();
      // Do not end up inside the sofa when it comes back.
      if (room && !free(eye.x, eye.z)) reset();
      dress();
    },
    zoom(factor) {
      if (room) {
        camera.fov = THREE.MathUtils.clamp(camera.fov * factor, 28, 80);
        camera.updateProjectionMatrix();
      } else {
        const v = camera.position.clone().sub(orbit.target);
        v.setLength(THREE.MathUtils.clamp(v.length() * factor, orbit.minDistance, orbit.maxDistance));
        camera.position.copy(orbit.target).add(v);
        orbit.update();
      }
      draw();
    },
    reset,
  };
}
