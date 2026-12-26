// The 3D house. utsikt.glb has one node for the house, one for the whole roof and
// one per door, so the doors can open and the roof can come off. Units are metres;
// in the model x is south, y is east and z is up, so west (the view) faces +z here.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const WALNUT = '#2A1E16';
// How each door opens: `slide` in metres along x, `turn` in radians about its hinge.
const DOORS = {
  living: { slide: -1.5 },
  bedroom: { slide: -0.98 },
  entrance: { turn: -1.5 },
  patio_a: { turn: 1.5 },
  patio_b: { turn: -1.5 },
  bath_door: { turn: 1.5, inside: true },
  bed_door: { turn: -1.5, inside: true },
};
const LAMPS = [[-0.7, 1.8, 0.5], [-3, 2.2, 0.2], [1.4, 2.3, 1], [3.6, 2.2, 0.2]];
// Day and evening light. The evening sun is low in the west.
const DAY = { sun: [9, 15, 11], color: '#ffffff', power: 3.1, room: 1, lamps: 0, glow: 0.4 };
const EVENING = { sun: [-7, 3.6, 16], color: '#ffa766', power: 3.2, room: 0.34, lamps: 7, glow: 2.6 };

// Soft daylight, built here so no lighting image has to be downloaded.
function sky(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#8b8378');
  const panel = (w, h, power, at) => {
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    material.color.setScalar(power);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel(12, 12, 1.5, [0, 7, 0.01]);
  panel(9, 5, 1.7, [0, 3, 7]);
  panel(5, 5, 1.2, [7, 3, 0]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const { texture } = pmrem.fromScene(room, 0.03, 0.1, 30);
  pmrem.dispose();
  return texture;
}

export async function createViewer(stage, { model, onDoor = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const { scene: house } = await new GLTFLoader().loadAsync(model);
  const scene = new THREE.Scene();
  scene.environment = sky(renderer);
  scene.add(house);
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.target.position.set(-1, 1, 0);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 45 });
  scene.add(sun, sun.target);
  const lamps = LAMPS.map((at) => {
    const lamp = new THREE.PointLight('#ffb468', 0, 5, 1.6);
    lamp.position.set(...at);
    scene.add(lamp);
    return lamp;
  });

  const glowing = [];
  house.traverse((o) => {
    if (!o.isMesh) return;
    const { material } = o;
    const glass = material.transparent;
    o.castShadow = !glass;
    o.receiveShadow = !glass;
    if (glass) material.depthWrite = false;
    if (material.map) material.map.anisotropy = 8;
    if (material.emissive.getHex() && !glowing.includes(material)) glowing.push(material);
  });
  const roof = house.getObjectByName('roof');
  const doors = Object.entries(DOORS).map(([name, d]) => {
    const o = house.getObjectByName(name);
    return { ...d, name, o, x: o.position.x, now: 0 };
  });

  // Size lines with HTML labels on top.
  const sizes = new THREE.Group();
  const tags = [
    [[-5, 0.05, 5.5], [5, 0.05, 5.5], '10 m'],
    [[5.75, 0.05, 2], [5.75, 0.05, -2], '4 m'],
    [[5.75, 0, -2], [5.75, 3.94, -2], '3.94 m'],
  ].map(([a, b, text]) => {
    const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, from.distanceTo(to), 8),
      new THREE.MeshBasicMaterial({ color: WALNUT, toneMapped: false }),
    );
    bar.position.lerpVectors(from, to, 0.5);
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
    sizes.add(bar);
    const el = Object.assign(document.createElement('span'), { className: 'size-tag', hidden: true });
    el.textContent = document.documentElement.lang === 'sv' ? text.replace('.', ',') : text;
    stage.append(el);
    return { el, at: bar.position };
  });
  sizes.visible = false;
  scene.add(sizes);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 120);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enablePan: false, enableZoom: false, minDistance: 7, maxDistance: 70, minPolarAngle: 0.12, maxPolarAngle: 1.5 });
  // A vertical swipe scrolls the page, a sideways one spins the house.
  renderer.domElement.style.touchAction = 'pan-y pinch-zoom';
  stage.append(renderer.domElement);

  let goal = { open: {}, roof: false, evening: false, sizes: false };
  const now = { roof: 0, evening: 0 };
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const colors = [new THREE.Color(DAY.color), new THREE.Color(EVENING.color)];
  let flight = null; // where the camera is on its way to
  let queued = false, last = 0;

  function light(k) {
    const mix = (key) => THREE.MathUtils.lerp(DAY[key], EVENING[key], k);
    sun.position.set(...DAY.sun.map((v, i) => THREE.MathUtils.lerp(v, EVENING.sun[i], k)));
    sun.color.lerpColors(...colors, k);
    sun.intensity = mix('power');
    scene.environmentIntensity = mix('room');
    for (const lamp of lamps) lamp.intensity = mix('lamps');
    for (const m of glowing) m.emissiveIntensity = mix('glow');
  }

  function frame(time) {
    queued = false;
    // Capped, because the first frame after a pause can be very long.
    const dt = Math.min((time - last) / 1000, 0.05);
    last = time;
    let moving = false;
    const step = (from, to, speed) => {
      const v = calm.matches ? to : THREE.MathUtils.damp(from, to, speed, dt);
      if (Math.abs(v - to) < 0.001) return to;
      moving = true;
      return v;
    };
    for (const d of doors) {
      d.now = step(d.now, +Boolean(goal.open[d.name]), 4);
      if (d.slide) d.o.position.x = d.x + d.slide * d.now;
      else d.o.rotation.z = d.turn * d.now;
    }
    now.roof = step(now.roof, +goal.roof, 3);
    roof.position.z = 11 * now.roof ** 2;
    roof.visible = now.roof < 0.97;
    now.evening = step(now.evening, +goal.evening, 3);
    light(now.evening);
    if (flight) {
      const k = calm.matches ? 1 : 1 - Math.exp(-4 * dt);
      camera.position.lerp(flight.from, k);
      controls.target.lerp(flight.to, k);
      if (camera.position.distanceTo(flight.from) < 0.02) flight = null;
      else moving = true;
      controls.update();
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

  // Everything that should stay in frame: the edge of the plot and the chimney.
  const corners = [];
  for (let a = 0; a < Math.PI * 2; a += 0.1) {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const k = (Math.abs(c) ** 3.4 + Math.abs(s) ** 3.4) ** (-1 / 3.4);
    corners.push(new THREE.Vector3(-1.5 + 8.7 * k * c, -0.17, 1.5 + 6 * k * s));
  }
  for (const x of [-5.4, 5.4]) for (const z of [-2.4, 3]) corners.push(new THREE.Vector3(x, 3.4, z));
  corners.push(new THREE.Vector3(-4, 4.9, -1.4));

  function reset(fly = true) {
    const dir = (goal.roof ? new THREE.Vector3(0.12, 1.25, 0.8) : new THREE.Vector3(0.42, 0.34, 1)).normalize();
    const to = new THREE.Vector3(-1.1, goal.roof ? 0 : 0.7, goal.roof ? 0.9 : 1.3);
    // Step back until it all fits, whatever the shape of the window.
    const probe = camera.clone();
    let far = 12;
    do {
      far += 0.5;
      probe.position.copy(dir).multiplyScalar(far).add(to);
      probe.lookAt(to);
      probe.updateMatrixWorld();
    } while (far < 65 && corners.some((c) => {
      const p = c.clone().project(probe);
      return Math.abs(p.x) > 0.99 || Math.abs(p.y) > 0.98;
    }));
    const from = probe.position.clone();
    if (fly && !calm.matches) flight = { from, to };
    else {
      flight = null;
      camera.position.copy(from);
      controls.target.copy(to);
      controls.update();
    }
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
    reset(false);
  }).observe(stage);
  controls.addEventListener('change', draw);
  controls.addEventListener('start', () => { flight = null; });

  const ray = new THREE.Raycaster();
  function doorAt(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
    for (const { object } of ray.intersectObject(house)) {
      for (let o = object; o; o = o.parent) {
        if (!o.visible) break;
        if (o.name in DOORS) return o.name;
      }
      // Look through fixed glass, and past a roof that has been lifted away.
      if (!object.material.transparent && !(goal.roof && (object === roof || object.parent === roof))) return null;
    }
    return null;
  }
  let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('click', (e) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; // that was a spin
    const d = doorAt(e);
    if (d) onDoor(d);
  });
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !e.buttons) renderer.domElement.style.cursor = doorAt(e) ? 'pointer' : '';
  });

  return {
    outside: Object.keys(DOORS).filter((d) => !DOORS[d].inside),
    set(next) {
      const refit = next.roof !== goal.roof;
      goal = { ...next, open: { ...next.open } };
      sizes.visible = goal.sizes;
      for (const { el } of tags) el.hidden = !goal.sizes;
      if (refit) reset();
      draw();
    },
    zoom(factor) {
      flight = null;
      const v = camera.position.clone().sub(controls.target);
      v.setLength(THREE.MathUtils.clamp(v.length() * factor, controls.minDistance, controls.maxDistance));
      camera.position.copy(controls.target).add(v);
      controls.update();
      draw();
    },
    turn(radians) {
      flight = null;
      camera.position.sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), radians).add(controls.target);
      controls.update();
      draw();
    },
    reset,
  };
}
