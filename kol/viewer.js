// The 3D dresser. Every part in kol.glb is its own named node, so drawers can
// slide and the whole piece can come apart. Units are metres; in the model
// x is right, y is towards the wall and z is up.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const WALNUT = '#2A1E16';
const TRAVEL = 0.35; // how far a drawer slides out

// Where each part moves when the dresser is taken apart.
function offset(name) {
  const s = name.endsWith('_l') ? -1 : name.endsWith('_r') ? 1 : 0;
  if (name === 'top') return [0, 0, 0.42];
  if (name === 'left_side') return [-0.32, 0, 0.16];
  if (name === 'right_side') return [0.32, 0, 0.16];
  if (name === 'bottom') return [0, 0, 0.1];
  if (name === 'back') return [0, 0.42, 0.16];
  if (name.endsWith('rail') && !s) return [0, 0, name === 'mid_rail' ? 0.16 : 0.26];
  if (/_(rail|mid)_[lr]$/.test(name)) return [s * 0.24, 0, 0.16];
  if (name.startsWith('domino_')) {
    const n = Number(name.slice(7));
    if (n < 6) return [n < 3 ? -0.16 : 0.16, 0, n % 3 === 2 ? 0.16 : 0.21];
    return [0, 0, n < 14 ? 0.34 : 0];
  }
  if (name.startsWith('mitre_')) {
    const n = Number(name.slice(6));
    return [n < 10 ? -0.16 : 0.16, 0, n % 10 < 5 ? 0.29 : 0.13];
  }
  if (name === 'upper' || name === 'lower') return [0, -0.62, 0.16];
  if (name.endsWith('_box_front')) return [0, -0.04, 0];
  if (name.endsWith('_front') && !name.startsWith('base')) return [0, -0.2, 0];
  if (name.endsWith('_box_back')) return [0, 0.07, 0];
  if (name.endsWith('_floor')) return [0, 0, -0.05];
  if (/_side_[lr]$/.test(name)) return [s * 0.08, 0, 0];
  if (/_slide_[lr]$/.test(name)) return [s * 0.14, 0, 0];
  return [0, 0, 0];
}

// Soft window light, built here so no lighting image has to be downloaded.
function studio(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#544c44');
  const panel = (w, h, power, at, look) => {
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    material.color.setScalar(power);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.position.set(...at);
    mesh.lookAt(...look);
    room.add(mesh);
  };
  panel(3, 5, 5, [-4, 3, 3], [0, 0.4, 0]);
  panel(2, 5, 1.6, [4, 2, 4], [0, 0.4, 0]);
  panel(7, 5, 2.2, [0, 6, 0.01], [0, 0, 0]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const { texture } = pmrem.fromScene(room, 0, 0.1, 20);
  pmrem.dispose();
  return texture;
}

// A soft dark patch where the base meets the floor, plus a floor that only shows shadows.
function floor() {
  const w = 128, h = 64, data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = Math.max(0, Math.abs((x + 0.5) / w - 0.5) * 1.6 - 0.5);
    const dy = Math.max(0, Math.abs((y + 0.5) / h - 0.5) * 0.8 - 0.14);
    const fade = Math.max(0, 1 - Math.hypot(dx, dy) / 0.24);
    data.set([42, 30, 22, 170 * fade ** 2.2], (y * w + x) * 4);
  }
  const map = new THREE.DataTexture(data, w, h);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.8),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }),
  );
  contact.position.y = 0.19;
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ color: WALNUT, opacity: 0.28 }));
  catcher.position.z = -0.002;
  catcher.receiveShadow = true;
  const group = new THREE.Group();
  group.rotation.x = -Math.PI / 2;
  group.add(contact, catcher);
  return group;
}

export async function createViewer(stage, { model, onDrawer = () => {}, view = null }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: Boolean(view) });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const { scene: dresser } = await new GLTFLoader().loadAsync(model);
  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  scene.add(dresser, floor());
  const sun = new THREE.DirectionalLight('#fff', 3);
  sun.position.set(-1.8, 3.4, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.006;
  sun.shadow.radius = 8;
  Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5 });
  scene.add(sun);

  const parts = [];
  dresser.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = o.receiveShadow = true;
      if (o.material.map) o.material.map.anisotropy = 8;
    }
    if (!o.name || o.name === 'dresser' || o.name === 'world') return;
    const drawer = ['upper', 'lower'].find((d) => o.name.startsWith(d));
    const slide = o.name === drawer ? 1 : /_mid_[lr]$/.test(o.name) ? 0.5 : 0;
    parts.push({ o, home: o.position.clone(), off: offset(o.name), drawer, slide });
  });

  // Size lines with HTML labels on top.
  const sizes = new THREE.Group();
  const tags = [
    [[-0.55, 0.004, 0.12], [0.55, 0.004, 0.12], '110 cm'],
    [[0.66, 0, 0], [0.66, 0.8, 0], '80 cm'],
    [[0.66, 0.004, 0], [0.66, 0.004, -0.38], '38 cm'],
  ].map(([a, b, text]) => {
    const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0022, 0.0022, from.distanceTo(to), 8),
      new THREE.MeshBasicMaterial({ color: WALNUT, toneMapped: false }),
    );
    bar.position.lerpVectors(from, to, 0.5);
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
    sizes.add(bar);
    const el = Object.assign(document.createElement('span'), { className: 'size-tag', textContent: text, hidden: true });
    stage.append(el);
    return { el, at: bar.position };
  });
  sizes.visible = false;
  scene.add(sizes);

  const camera = new THREE.PerspectiveCamera(view?.fov ?? 30, 1, 0.05, 30);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enablePan: false, enableZoom: false, minDistance: 0.9, maxDistance: 8, minPolarAngle: 0.35, maxPolarAngle: 1.52 });
  if (view) controls.minDistance = 0;
  // A vertical swipe scrolls the page, a sideways one spins the dresser.
  renderer.domElement.style.touchAction = 'pan-y pinch-zoom';
  stage.append(renderer.domElement);

  let goal = { upper: false, lower: false, apart: false, sizes: false };
  const now = { upper: 0, lower: 0, apart: 0 };
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let queued = false, last = 0;

  function frame(time) {
    queued = false;
    // Capped, because the first frame after a pause can be very long.
    const dt = Math.min((time - last) / 1000, 0.05);
    last = time;
    let moving = false;
    for (const k of ['upper', 'lower', 'apart']) {
      const to = +goal[k];
      now[k] = calm.matches || view ? to : THREE.MathUtils.damp(now[k], to, 5, dt);
      if (Math.abs(now[k] - to) > 0.0005) moving = true;
      else now[k] = to;
    }
    for (const { o, home, off, drawer, slide } of parts) {
      const open = drawer ? now[drawer] * slide * TRAVEL : 0;
      o.position.set(home.x + off[0] * now.apart, home.y + off[1] * now.apart - open, home.z + off[2] * now.apart);
    }
    renderer.render(scene, camera);
    for (const { el, at } of tags) {
      const p = at.clone().project(camera);
      el.style.transform = `translate(-50%, -50%) translate(${(p.x + 1) / 2 * stage.clientWidth}px, ${(1 - p.y) / 2 * stage.clientHeight}px)`;
    }
    if (moving) draw();
  }
  // Draws only when something changed, so the page rests when nobody touches it.
  function draw() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }

  function reset() {
    if (view) {
      camera.position.set(...view.from);
      controls.target.set(...view.to);
    } else {
      // Fit the width on phones and the height on wide screens.
      const fit = Math.max(1.72, 2.3 / camera.aspect) * (goal.apart ? 1.75 : 1);
      controls.target.set(0, goal.apart ? 0.56 : 0.32, -0.06);
      camera.position.set(-0.62, 0.36, 1).normalize().multiplyScalar(fit * 1.38).add(controls.target);
    }
    controls.update();
    draw();
  }

  let size = '';
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h || size === `${w}x${h}`) return;
    size = `${w}x${h}`;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    reset();
  }).observe(stage);
  controls.addEventListener('change', draw);

  const ray = new THREE.Raycaster();
  function drawerAt(e) {
    if (goal.apart) return null;
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
    for (let o = ray.intersectObject(dresser)[0]?.object; o; o = o.parent) if (o.name === 'upper' || o.name === 'lower') return o.name;
    return null;
  }
  let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('click', (e) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; // that was a spin
    const d = drawerAt(e);
    if (d) onDrawer(d);
  });
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !e.buttons) renderer.domElement.style.cursor = drawerAt(e) ? 'pointer' : '';
  });

  return {
    set(next) {
      const refit = next.apart !== goal.apart;
      goal = { ...next };
      sizes.visible = goal.sizes;
      for (const { el } of tags) el.hidden = !goal.sizes;
      if (refit) reset();
      draw();
    },
    zoom(factor) {
      const v = camera.position.clone().sub(controls.target);
      v.setLength(THREE.MathUtils.clamp(v.length() * factor, controls.minDistance, controls.maxDistance));
      camera.position.copy(controls.target).add(v);
      controls.update();
      draw();
    },
    turn(radians) {
      camera.position.sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), radians).add(controls.target);
      controls.update();
      draw();
    },
    reset,
  };
}
