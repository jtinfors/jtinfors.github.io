// The 3D apartment, from above or from the inside. Units are metres; x is right,
// z is down on the floor plan and y is up.
// The light is baked in Blender into model/light-*.webp (one picture for walls, floors
// and ceilings, one for joinery and fittings), so there are no lamps here, only reflections.
// In kilen-3-1201.glb the meshes sit under a node named after the light they use:
//   shell = walls, floors and ceilings, fix = joinery and fittings,
//   N_* = metal and outer walls without baked light, X_* = lamps.
// Materials that start with "ceil" are lifted off when you look from above.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const EYE = 1.55;
// Where you land in each room: [x, z, heading, tilt].
const START = {
  allrum: [1.82, -0.62, 0.12, -0.05],
  kok: [5.1, -3.95, 3.3, -0.08],
  sovrum: [8.35, -1.98, -0.45, -0.1],
  bad: [8.62, -1.2, 3.72, -0.22],
  entre: [-1.1, -3.02, 3.85, -0.1],
};
const EXPOSURE = { above: 1.55, allrum: 1.5, kok: 1.5, sovrum: 1.9, bad: 1.2, entre: 1.25 };
const OUTSIDE = 1.9; // brightness of the view through the windows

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
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

export async function createViewer(stage, { base, onRoom = () => {}, onProgress = () => {} }) {
  const meta = await fetch(`${base}rooms.json`).then((r) => r.json());
  const [glb, ...pictures] = await fetchAll(
    ['kilen-3-1201.glb', 'light-shell.webp', 'light-fix.webp', 'outside.jpg'].map((f) => base + f),
    meta.bytes, onProgress,
  );
  const [lightShell, lightFix, view] = await Promise.all(pictures.map(texture));
  for (const t of [lightShell, lightFix]) {
    t.channel = 1;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
  }
  const { scene: flat } = await new GLTFLoader().parseAsync(await glb.arrayBuffer(), '');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.AgXToneMapping;
  const scene = new THREE.Scene();
  scene.add(flat);
  const shine = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  // The view through the windows, all on the same side of the house.
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(33, 16.5), new THREE.MeshBasicMaterial({ map: view }));
  outside.material.color.setScalar(OUTSIDE);
  outside.material.map.flipY = false;
  outside.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2) a[i] = 1 - v; });
  outside.position.set(7.5, 2.2, -16);
  scene.add(outside);

  // ---------- Materials
  const plain = (color) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
  const flats = { cut: plain('#55534f'), ceilroof: plain('#55534f') };
  const glows = { ceilglobe: '#ffe9c4', ceillamp: '#fff6e6', lamp: '#fff6e6' };
  const roof = [], solid = [];
  flat.traverse((o) => {
    if (!o.isMesh) return;
    let node = o, group = '';
    for (; node; node = node.parent) if (/^(shell|fix|N_|X_)/.test(node.name)) group = node.name;
    const name = o.material.name;
    if (name.startsWith('ceil')) roof.push(o);
    if (name.startsWith('glass')) {
      const clear = name.startsWith('glass_');
      o.material = new THREE.MeshStandardMaterial({
        color: clear ? '#f4f8fa' : '#a9cfc3', transparent: true, opacity: clear ? 0.1 : 0.28, roughness: 0.05,
        envMap: shine, envMapIntensity: 0.5, depthWrite: false, side: THREE.DoubleSide,
      });
      return;
    }
    if (!name.startsWith('ceil')) solid.push(o);
    if (glows[name]) {
      o.material = plain(glows[name]);
      o.material.color.multiplyScalar(4);
      return;
    }
    if (name === 'facade') {
      // Two tones, so the corners of the house read from above.
      const n = o.geometry.attributes.normal;
      const shade = new Float32Array(n.count * 3);
      for (let i = 0; i < n.count; i++) shade.fill(Math.abs(n.getZ(i)) > 0.5 ? 1 : 0.88, i * 3, i * 3 + 3);
      o.geometry.setAttribute('color', new THREE.BufferAttribute(shade, 3));
      o.material = new THREE.MeshBasicMaterial({ color: '#d9d6cc', vertexColors: true, side: THREE.DoubleSide });
      return;
    }
    if (flats[name]) { o.material = flats[name]; return; }
    const m = o.material.clone(); // walls and joinery share materials but not light
    o.material = m;
    m.side = THREE.DoubleSide;
    if (m.map) m.map.anisotropy = 8;
    if (group.startsWith('N_')) { // metal and black glass only show what they reflect
      m.envMap = shine;
      m.envMapIntensity = name === 'blackglass' ? 0.15 : 0.62;
      if (name === 'blackglass') m.roughness = 0.5; // or the hob turns white
      return;
    }
    m.lightMap = group.startsWith('shell') ? lightShell : lightFix;
    m.lightMapIntensity = Math.PI * meta.lightScale;
    if (/porcelain|basin|appl|marble/.test(name)) { m.envMap = shine; m.envMapIntensity = 0.14; }
  });

  // Real mirrors: the wardrobe in the hall and the bathroom cabinet. [x, z, y, width, height, facing x, facing z]
  const mirrors = meta.mirrors.map(([x, z, y, w, h, nx, nz]) => {
    const m = new Reflector(new THREE.PlaneGeometry(w, h), { textureWidth: 1024, textureHeight: Math.round(1024 * h / w), color: 0xbcbcbc }); // half grey keeps the reflection's own colours
    m.position.set(x, y, z);
    m.rotation.y = Math.atan2(nx, nz);
    scene.add(m);
    return m;
  });
  // Lids on the wardrobes and tall cupboards, which would be dark holes from above.
  const cover = (color, y) => (plan) => {
    const lid = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(plan.map(([px, py]) => new THREE.Vector2(px, py)))), plain(color));
    lid.rotation.x = -Math.PI / 2;
    lid.position.y = y;
    scene.add(lid);
    return lid;
  };
  const lids = [...meta.lids.map(cover('#77746e', 2.598)), ...meta.tops.map(cover('#c3c5c6', 2.601))];

  // ---------- State
  let room = ''; // '' means seen from above
  let brightness = EXPOSURE.above;
  function dress() {
    for (const o of roof) o.visible = Boolean(room);
    for (const o of lids) o.visible = !room;
    for (const o of mirrors) o.visible = Boolean(room);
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
  for (const x of [-1.48, 11.47]) for (const z of [-5.03, 0.3]) for (const y of [0, 2.6]) corners.push(new THREE.Vector3(x, y, z));
  function frameAll() {
    const to = new THREE.Vector3(5, 0.5, -2.4);
    const dir = new THREE.Vector3(-0.1, 2.1, 1).normalize();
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
    camera.near = room ? 0.05 : 1; // from far away thin parts need the precision
    camera.updateProjectionMatrix();
  }
  function reset() {
    goal = null;
    lens();
    if (room) [eye.x, eye.z, heading, tilt] = START[room.start];
    else frameAll();
    draw();
  }
  // Is the point (x, z) inside a floor outline? The outlines are drawn with y up on the plan.
  function within(p, x, z) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [[ax, ay], [bx, by]] = [p[i], p[j]];
      if ((ay > -z) !== (by > -z) && x < (bx - ax) * (-z - ay) / (by - ay) + ax) inside = !inside;
    }
    return inside;
  }
  const nameAt = (x, z) => Object.keys(meta.rooms).find((id) => within(meta.rooms[id], x, z));
  // The part of the floor you can stand on, already kept clear of walls and fittings.
  const free = (x, z) => within(meta.walk, x, z);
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
    const want = EXPOSURE[room ? room.name : 'above'];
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
    return ray.intersectObjects(solid)[0]?.point;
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

  go('');

  return {
    go,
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
