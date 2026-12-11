import * as THREE from 'three';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { PointerLockControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/PointerLockControls.js';

const host = document.getElementById('viewport');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9eafb7);
scene.fog = new THREE.Fog(0x9eafb7, 90, 180);

const camera = new THREE.PerspectiveCamera(49, 1, 0.1, 260);
camera.position.set(48, 42, 57);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;
host.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
const walkControls = new PointerLockControls(camera, renderer.domElement);
let walkMode = false;
const walkKeys = { forward: false, backward: false, left: false, right: false, sprint: false };
walkControls.addEventListener('lock', () => { walkMode = true; controls.enabled = false; });
walkControls.addEventListener('unlock', () => {
  walkMode = false;
  controls.enabled = true;
  walkKeys.forward = walkKeys.backward = walkKeys.left = walkKeys.right = walkKeys.sprint = false;
});
document.addEventListener('keydown', event => {
  if (!walkMode) return;
  if (event.code === 'KeyW' || event.code === 'ArrowUp') walkKeys.forward = true;
  if (event.code === 'KeyS' || event.code === 'ArrowDown') walkKeys.backward = true;
  if (event.code === 'KeyA' || event.code === 'ArrowLeft') walkKeys.left = true;
  if (event.code === 'KeyD' || event.code === 'ArrowRight') walkKeys.right = true;
  if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') walkKeys.sprint = true;
});
document.addEventListener('keyup', event => {
  if (event.code === 'KeyW' || event.code === 'ArrowUp') walkKeys.forward = false;
  if (event.code === 'KeyS' || event.code === 'ArrowDown') walkKeys.backward = false;
  if (event.code === 'KeyA' || event.code === 'ArrowLeft') walkKeys.left = false;
  if (event.code === 'KeyD' || event.code === 'ArrowRight') walkKeys.right = false;
  if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') walkKeys.sprint = false;
});
controls.target.set(0, 1, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minDistance = 13;
controls.maxDistance = 170;
controls.screenSpacePanning = true;

scene.add(new THREE.HemisphereLight(0xeaf5fa, 0x68727a, 2.0));
const sun = new THREE.DirectionalLight(0xfff0d9, 3.0);
sun.position.set(-32, 62, 28);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -75;
sun.shadow.camera.right = 75;
sun.shadow.camera.top = 75;
sun.shadow.camera.bottom = -75;
sun.shadow.bias = -0.00025;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xb5d9ee, 0.8);
fill.position.set(35, 24, -35);
scene.add(fill);

const mat = (color, roughness = 0.72, metalness = 0.15, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const M = {
  ground: mat(0x7b898b, 0.96), concrete: mat(0x9ba5a5, 0.92),
  road: mat(0x39444a, 0.95), roadLine: mat(0xe7d8a0, 0.8),
  steel: mat(0x87969d, 0.38, 0.72), darkSteel: mat(0x35434b, 0.48, 0.72),
  blue: mat(0x477b94, 0.48, 0.5), blueLight: mat(0x77a9bc, 0.45, 0.4),
  yellow: mat(0xe4b13e, 0.58, 0.28), yellowDark: mat(0x9d7224, 0.62, 0.35),
  ore: mat(0x8b684e, 0.98), oreLight: mat(0xb38a62, 0.96),
  oreDark: mat(0x5d4738, 0.98), coal: mat(0x25292b, 0.96),
  white: mat(0xd4dcdd, 0.5, 0.32), red: mat(0xb74b42, 0.56, 0.3),
  refractory: mat(0x6d4a3b, 0.9), green: mat(0x3f9a78, 0.55, 0.24),
  glass: new THREE.MeshStandardMaterial({ color: 0x78aebc, roughness: 0.22, metalness: 0.25, transparent: true, opacity: 0.58 }),
  hot: new THREE.MeshStandardMaterial({ color: 0xff8a32, emissive: 0xff4b0a, emissiveIntensity: 2.6, roughness: 0.28 }),
  molten: new THREE.MeshStandardMaterial({ color: 0xffb13c, emissive: 0xff5b08, emissiveIntensity: 3.0, roughness: 0.22 }),
  gas: new THREE.MeshBasicMaterial({ color: 0x8cb4c7, transparent: true, opacity: 0.75 }),
  zoneBlue: new THREE.MeshBasicMaterial({ color: 0x4d9ec0, transparent: true, opacity: 0.105, side: THREE.DoubleSide }),
  zoneOrange: new THREE.MeshBasicMaterial({ color: 0xe6a05a, transparent: true, opacity: 0.105, side: THREE.DoubleSide }),
  zoneRed: new THREE.MeshBasicMaterial({ color: 0xd76e61, transparent: true, opacity: 0.105, side: THREE.DoubleSide })
};

const beltCanvas = document.createElement('canvas');
beltCanvas.width = 64;
beltCanvas.height = 256;
const beltContext = beltCanvas.getContext('2d');
beltContext.fillStyle = '#d8d0c2';
beltContext.fillRect(0, 0, 64, 256);
for (let y = 0; y < 256; y += 32) {
  beltContext.fillStyle = '#5b6265';
  beltContext.fillRect(0, y, 64, 17);
  beltContext.fillStyle = '#a7a19a';
  beltContext.fillRect(0, y + 17, 64, 3);
}
const conveyorTexture = new THREE.CanvasTexture(beltCanvas);
conveyorTexture.wrapS = THREE.RepeatWrapping;
conveyorTexture.wrapT = THREE.RepeatWrapping;
conveyorTexture.colorSpace = THREE.SRGBColorSpace;

const root = new THREE.Group();
scene.add(root);
const labelGroup = new THREE.Group();
const flowGroup = new THREE.Group();
const facilityLabelGroup = new THREE.Group();
root.add(labelGroup, flowGroup, facilityLabelGroup);

const pickables = [];
const animated = [];
const flowParticles = [];
const equipmentLabels = [];
const facilityLabels = [];
const flowObjects = [];
const zoneObjects = [];

function addMesh(parent, geometry, material, position, rotation = null, cast = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(position[0], position[1], position[2]);
  if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function addBox(parent, x, y, z, w, h, d, material, rotation = null) {
  return addMesh(parent, new THREE.BoxGeometry(w, h, d), material, [x, y, z], rotation);
}
function addCylinder(parent, x, y, z, top, bottom, height, material, rotation = null, radial = 24) {
  return addMesh(parent, new THREE.CylinderGeometry(top, bottom, height, radial), material, [x, y, z], rotation);
}
function addSphere(parent, x, y, z, sx, sy, sz, material) {
  const mesh = addMesh(parent, new THREE.SphereGeometry(1, 16, 12), material, [x, y, z]);
  mesh.scale.set(sx, sy, sz);
  return mesh;
}
function addBeam(parent, a, b, radius, material) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const delta = B.clone().sub(A);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, delta.length(), 8), material);
  mesh.position.copy(A.add(B).multiplyScalar(0.5));
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
function addPipe(points, radius, material, parent = root, opacity = 1) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(24, points.length * 10), radius, 10, false), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (opacity < 1) {
    mesh.material = material.clone();
    mesh.material.transparent = true;
    mesh.material.opacity = opacity;
  }
  parent.add(mesh);
  return mesh;
}
function addLabel(text, x, y, z, color = '#e7f2f4', facility = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 640; canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(11,25,35,0.86)';
  ctx.beginPath();
  ctx.roundRect(5, 5, 630, 118, 16);
  ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = '700 37px Arial';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text.toUpperCase(), 320, 65, 590);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.position.set(x, y, z);
  sprite.scale.set(Math.max(3.2, Math.min(7.2, text.length * 0.21)), 0.72, 1);
  (facility ? facilityLabelGroup : labelGroup).add(sprite);
  (facility ? facilityLabels : equipmentLabels).push(sprite);
  return sprite;
}
function equipment(name, description, stage, x, z, data = {}) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.userData.info = { name, description, stage, temperature: data.temperature || 'Tidak dicantumkan pada flowsheet', capacity: data.capacity || 'Tidak dicantumkan pada flowsheet', note: data.note || '' };
  root.add(group);
  pickables.push(group);
  const color = ['#a9d9e7', '#f2bd7b', '#ef998b'][stage];
  addLabel(name, x, data.labelY || 5.2, z + (data.labelZ || 2.5), color);
  return group;
}
function facility(name, x, y, z) {
  addLabel(name, x, y, z, '#c8d9e0', true);
}
function makeZone(x, z, width, depth, material, edgeColor) {
  const plane = addMesh(root, new THREE.PlaneGeometry(width, depth), material, [x, 0.095, z], [-Math.PI / 2, 0, 0], false);
  zoneObjects.push(plane);
  const edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(width, 0.04, depth)),
    new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.72 })
  );
  edge.position.set(x, 0.105, z);
  root.add(edge); zoneObjects.push(edge);
  return plane;
}
function createConveyorSegment(a, b, width = 1.1, beltMaterial = M.darkSteel) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const delta = B.clone().sub(A);
  const length = delta.length();
  const group = new THREE.Group();
  group.position.copy(A.clone().add(B).multiplyScalar(0.5));
  group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), delta.clone().normalize());
  root.add(group);
  addBox(group, 0, 0, 0, width, 0.22, length, M.darkSteel);
  const beltMap = conveyorTexture.clone();
  beltMap.repeat.set(1, Math.max(1, length * 0.42));
  beltMap.needsUpdate = true;
  const movingBeltMaterial = beltMaterial.clone();
  movingBeltMaterial.map = beltMap;
  movingBeltMaterial.needsUpdate = true;
  addBox(group, 0, 0.16, 0, width * 0.78, 0.08, length * 0.96, movingBeltMaterial);
  animated.push({ type: 'belt', texture: beltMap, direction: delta.z >= 0 ? 1 : -1 });
  for (const side of [-1, 1]) {
    addBox(group, side * width * 0.48, 0.28, 0, 0.08, 0.28, length, M.steel);
    for (const zz of [-length * 0.36, length * 0.36]) {
      addBeam(group, [side * width * 0.4, -0.08, zz], [side * width * 0.4, -0.88, zz], 0.055, M.steel);
      addBeam(group, [side * width * 0.4, -0.88, zz], [0, -0.88, zz], 0.045, M.steel);
    }
  }
  const rollers = [];
  const count = Math.max(3, Math.floor(length / 1.15));
  for (let i = 0; i <= count; i++) {
    const zz = -length / 2 + length * i / count;
    const roller = addCylinder(group, 0, -0.09, zz, 0.075, 0.075, width * 0.92, M.steel, [0, 0, Math.PI / 2], 12);
    rollers.push(roller);
  }
  animated.push({ type: 'rollers', objects: rollers });
  return group;
}
function conveyorPath(points, width = 1.1, beltMaterial = M.darkSteel) {
  const segments = [];
  for (let i = 0; i < points.length - 1; i++) segments.push(createConveyorSegment(points[i], points[i + 1], width, beltMaterial));
  return segments;
}
function addFlow(points, color, count = 12, speed = 0.12, radius = 0.14) {
  const path = points.map(p => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(path);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.045, 6, false), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 }));
  flowGroup.add(tube); flowObjects.push(tube);
  for (let i = 0; i < count; i++) {
    const particle = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8), new THREE.MeshBasicMaterial({ color }));
    flowGroup.add(particle);
    flowParticles.push({ mesh: particle, curve, offset: i / count, speed });
  }
  const arrowPoints = curve.getPoints(12);
  for (let i = 2; i < arrowPoints.length - 1; i += 4) {
    const p = arrowPoints[i], tangent = curve.getTangentAt(i / (arrowPoints.length - 1)).normalize();
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.5, 8), new THREE.MeshBasicMaterial({ color }));
    arrow.position.copy(p);
    arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
    flowGroup.add(arrow); flowObjects.push(arrow);
  }
}
function stockpile(x, z, sx, sz, material = M.ore, seed = 1, parent = root) {
  const mound = addSphere(parent, x, 0.72, z, sx * 0.48, 1.05, sz * 0.48, material);
  mound.scale.y = 0.92;
  let state = seed;
  const rand = () => { state = (state * 9301 + 49297) % 233280; return state / 233280; };
  for (let i = 0; i < 34; i++) {
    const px = x + (rand() - 0.5) * sx * 0.9;
    const pz = z + (rand() - 0.5) * sz * 0.9;
    const size = 0.18 + rand() * 0.42;
    addSphere(parent, px, 0.18 + rand() * 0.18, pz, size * 1.25, size * 0.7, size, i % 3 ? material : M.oreLight);
  }
}
function building(x, z, w, h, d, color = 0x71818a, roofColor = 0x43545e) {
  const group = new THREE.Group(); root.add(group);
  addBox(group, x, h / 2, z, w, h, d, mat(color, 0.82, 0.18));
  addBox(group, x, h + 0.12, z, w + 0.5, 0.25, d + 0.5, mat(roofColor, 0.72, 0.35));
  for (let xx = x - w / 2 + 0.5; xx < x + w / 2; xx += 1.8) {
    addBox(group, xx, h * 0.55, z - d / 2 - 0.025, 0.12, h * 0.85, 0.06, M.steel);
  }
  return group;
}
function road(x, z, w, d) {
  addBox(root, x, 0.13, z, w, 0.06, d, M.road);
  for (let xx = x - w / 2 + 1; xx < x + w / 2; xx += 4) addBox(root, xx, 0.17, z, 1.7, 0.018, 0.12, M.roadLine);
  for (const side of [-1, 1]) addBox(root, x, 0.17, z + side * (d / 2 - 0.2), w, 0.025, 0.12, M.white);
}
function safetyRail(x1, x2, z, y = 1.15) {
  addBeam(root, [x1, y, z], [x2, y, z], 0.045, M.yellow);
  addBeam(root, [x1, y - 0.55, z], [x2, y - 0.55, z], 0.035, M.yellow);
  for (let x = x1; x <= x2; x += 1.8) addBeam(root, [x, 0.12, z], [x, y, z], 0.04, M.yellow);
}
function makeTruck(x, z, scale = 1, moving = false, reverse = false, stage = 0) {
  const group = new THREE.Group(); root.add(group);
  const body = new THREE.Group(); group.add(body);
  addBox(body, 0, 0.88, 0, 3.3 * scale, 0.72 * scale, 1.65 * scale, M.yellow);
  addBox(body, -0.72 * scale, 1.55 * scale, 0, 1.38 * scale, 1.05 * scale, 1.55 * scale, M.yellow);
  addBox(body, -0.72 * scale, 1.62 * scale, 0.79 * scale, 0.92 * scale, 0.62 * scale, 0.035, M.glass);
  addBox(body, -0.72 * scale, 1.62 * scale, -0.79 * scale, 0.92 * scale, 0.62 * scale, 0.035, M.glass);
  const bedPivot = new THREE.Group();
  bedPivot.position.set(0.25 * scale, 1.3 * scale, 0);
  body.add(bedPivot);
  addBox(bedPivot, 0.65 * scale, 0.15 * scale, 0, 1.35 * scale, 0.85 * scale, 1.52 * scale, stage === 2 ? M.green : M.ore);
  const truckWheels = [];
  for (const side of [-1, 1]) {
    for (const wx of [-1.05, 0.85, 1.25]) {
      // Wheel pivot sits on the axle. The tire cylinder is turned so its axle
      // points across the truck (local Z), then the pivot spins around that axle.
      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(wx * scale, 0.48 * scale, side * 0.88 * scale);
      body.add(wheelPivot);

      addCylinder(
        wheelPivot, 0, 0, 0,
        0.42 * scale, 0.42 * scale, 0.22 * scale,
        M.darkSteel, [Math.PI / 2, 0, 0], 24
      );
      addCylinder(
        wheelPivot, 0, 0, side * 0.13 * scale,
        0.16 * scale, 0.16 * scale, 0.045 * scale,
        M.steel, [Math.PI / 2, 0, 0], 16
      );
      truckWheels.push({ pivot: wheelPivot, radius: 0.42 * scale });
    }
  }
  group.position.set(x, 0, z);
  group.userData.info = {
    name: stage === 2 ? 'NPI Product Dispatch Truck' : 'Loading & Transport Truck',
    description: stage === 2 ? 'Mengangkut produk Nickel Pig Iron dari area gudang menuju area pengiriman.' : 'Mengangkut ROM saprolit dari area penerimaan menuju stockpile dan ROM hopper.',
    stage,
    temperature: 'Tidak berlaku',
    capacity: 'Tidak dicantumkan pada flowsheet',
    note: ''
  };
  pickables.push(group);
  if (moving) {
    const routePoints = stage === 2
      ? [[x, 0, z], [53, 0, 12], [52, 0, 8], [51, 0, 4], [51, 0, -2], [54, 0, -7], [58, 0, -10], [58, 0, 5], [x, 0, z]]
      : [[x, 0, z], [-44, 0, 15], [-40, 0, 11], [-35, 0, 8], [-30, 0, 5], [-26, 0, 2], [-25, 0, 1], [-28, 0, -3], [-34, 0, -5], [-41, 0, -4], [-47, 0, 3], [x, 0, z]];
    const route = new THREE.CatmullRomCurve3(routePoints.map(point => new THREE.Vector3(...point)));
    animated.push({
      type: 'truckRoute',
      obj: group,
      route,
      bedPivot,
      wheels: truckWheels,
      progress: 0,
      speed: stage === 2 ? 0.021 : 0.018,
      unloadStart: stage === 2 ? -1 : 0.40,
      unloadEnd: stage === 2 ? -1 : 0.48
    });
  }
  return group;
}
function makeLoader(x, z) {
  const group = new THREE.Group(); root.add(group); group.position.set(x, 0, z);
  group.userData.info = { name: 'Loading Equipment / Wheel Loader', description: 'Memuat saprolit dari stockpile ke kendaraan pengangkut atau hopper penerimaan.', stage: 0, temperature: 'Tidak berlaku', capacity: 'Tidak dicantumkan pada flowsheet', note: '' };
  pickables.push(group);
  addBox(group, 0, 0.72, 0, 2.6, 0.65, 1.45, M.yellow);
  addBox(group, -0.3, 1.45, 0, 1.25, 1.05, 1.25, M.glass);
  for (const side of [-1, 1]) for (const xx of [-0.8, 0.8]) addCylinder(group, xx, 0.48, side * 0.78, 0.38, 0.38, 0.2, M.darkSteel, [Math.PI / 2, 0, 0]);
  addBeam(group, [0.8, 1, 0], [1.75, 0.45, 0], 0.16, M.yellow);
  addBeam(group, [1.75, 0.45, 0], [2.3, 0.22, 0], 0.12, M.yellow);
  const bucket = addBox(group, 2.55, 0.18, 0, 0.7, 0.36, 1.0, M.darkSteel);
  bucket.rotation.z = -0.16;
  return group;
}
function makeHopper(x, z) {
  const g = equipment('ROM Hopper', 'Menampung bijih saprolit ROM sebelum dialirkan secara terkendali ke apron feeder.', 0, x, z, { note: 'Penerimaan bijih dari stockpile.' });
  addCylinder(g, 0, 2.2, 0, 1.65, 0.58, 2.1, M.steel, null, 8);
  addCylinder(g, 0, 3.35, 0, 1.72, 1.72, 0.18, M.darkSteel, null, 8);
  addBox(g, 0, 0.95, 0, 1.3, 0.45, 1.3, M.darkSteel);
  for (let i = 0; i < 4; i++) addBeam(g, [-0.65, 0.05, -0.65 + i * 0.43], [0.65, 0.05, -0.65 + i * 0.43], 0.045, M.steel);
  return g;
}
function makeApron(x, z) {
  const g = equipment('Apron Feeder', 'Mengatur laju pengumpanan bijih dari ROM hopper menuju jaw crusher.', 0, x, z);
  addBox(g, 0, 0.8, 0, 3.1, 0.25, 1.65, M.darkSteel);
  const feederRollers = [];
  for (let i = -5; i <= 5; i++) feederRollers.push(addCylinder(g, i * 0.26, 0.94, 0, 0.16, 0.16, 1.75, M.steel, [Math.PI / 2, 0, 0], 12));
  animated.push({ type: 'apron', objects: feederRollers });
  for (let side of [-1, 1]) addBeam(g, [-1.6, 0.1, side * 0.72], [1.6, 0.1, side * 0.72], 0.06, M.yellow);
  return g;
}
function makeJawCrusher(x, z) {
  const g = equipment(
    'Jaw Crusher',
    'Melakukan peremukan primer pada saprolit. Unit ini menerima umpan dari apron feeder serta material oversize +50 mm yang dikembalikan dari vibrating screen untuk diremukkan ulang.',
    0, x, z,
    { note: 'Dua jalur umpan: ROM dari apron feeder dan recycle oversize +50 mm dari vibrating screen.' }
  );
  addBox(g, 0, 1.55, 0, 3.0, 2.7, 2.4, M.yellow);
  addBox(g, 0, 2.92, 0, 2.45, 0.28, 2.0, M.darkSteel);
  // Feed chute at the top of the crusher; the recycle conveyor discharges into this inlet.
  addBox(g, 0, 3.18, 0, 1.75, 0.42, 1.75, M.darkSteel);
  addBeam(g, [-1.0, 3.52, -0.9], [-0.52, 2.88, -0.52], 0.07, M.steel);
  addBeam(g, [1.0, 3.52, -0.9], [0.52, 2.88, -0.52], 0.07, M.steel);
  addBeam(g, [-1.0, 3.52, 0.9], [-0.52, 2.88, 0.52], 0.07, M.steel);
  addBeam(g, [1.0, 3.52, 0.9], [0.52, 2.88, 0.52], 0.07, M.steel);
  const leftJaw = addBox(g, -0.75, 1.65, 0, 0.25, 1.9, 1.85, M.steel, [0, 0, -0.16]);
  const rightJaw = addBox(g, 0.68, 1.55, 0, 0.25, 1.85, 1.85, M.steel, [0, 0, 0.2]);
  animated.push({ type: 'crusherJaw', left: leftJaw, right: rightJaw, baseLeft: -0.16, baseRight: 0.2 });
  for (const side of [-1, 1]) {
    const wheel = addCylinder(g, side * 1.7, 1.65, 0, 0.92, 0.92, 0.22, M.red, [0, 0, Math.PI / 2], 32);
    addCylinder(g, side * 1.83, 1.65, 0, 0.18, 0.18, 0.25, M.yellow, [0, 0, Math.PI / 2], 16);
    animated.push({ type: 'wheel', obj: wheel });
  }
  addBox(g, 0, 0.15, 0, 3.6, 0.3, 2.8, M.darkSteel);
  return g;
}
function makeScreen(x, z) {
  const g = equipment(
    'Vibrating Screen',
    'Memisahkan undersize -50 mm dan oversize +50 mm. Material oversize dialirkan melalui recycle conveyor kembali ke inlet Jaw Crusher untuk diremukkan ulang hingga memenuhi ukuran produk.',
    0, x, z,
    { capacity: 'Undersize -50 mm: 4.000.000 t/tahun', note: 'Oversize +50 mm → recycle conveyor → Jaw Crusher (crushing ulang). Undersize -50 mm → Rotary Dryer.' }
  );
  const deck = addBox(g, 0, 1.55, 0, 3.9, 0.35, 2.25, M.darkSteel, [0, 0, -0.12]);
  addBox(g, 0, 1.78, 0, 3.55, 0.08, 1.95, M.yellow, [0, 0, -0.12]);
  for (let i = -7; i <= 7; i++) addBeam(g, [-1.55 + i * 0.22, 1.86, -0.85], [-1.55 + i * 0.22, 1.48, 0.85], 0.025, M.steel);
  for (const xx of [-1.45, 1.45]) for (const zz of [-0.8, 0.8]) addBeam(g, [xx, 0.15, zz], [xx, 1.25, zz], 0.07, M.yellow);
  animated.push({ type: 'vibrate', obj: deck });
  return g;
}
function makeDrum(name, description, x, z, length, radius, stage, info = {}) {
  const g = equipment(name, description, stage, x, z, { ...info, labelY: 5.8, labelZ: 3.1 });

  // Put the rotation pivot on the drum centreline, safely above the floor.
  // The shell and rings are modelled around local Y=0, so rotation about X
  // spins the cylinder in place instead of swinging its centre underground.
  const drum = new THREE.Group();
  drum.position.set(0, 2.45, 0);
  g.add(drum);

  const shell = addCylinder(
    drum, 0, 0, 0,
    radius, radius, length, M.steel, [0, 0, Math.PI / 2], 48
  );
  shell.material = M.steel;

  const inner = addCylinder(
    drum, 0, 0, 0,
    radius * 0.91, radius * 0.91, length * 0.94,
    M.darkSteel, [0, 0, Math.PI / 2], 40
  );
  inner.material = M.darkSteel;

  for (const xx of [-length * 0.34, length * 0.34]) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 1.02, 0.16, 10, 48),
      M.yellow
    );
    ring.position.set(xx, 0, 0);
    ring.rotation.y = Math.PI / 2;
    drum.add(ring);

    // Longitudinal lifter ribs make the drum's rotation visibly readable.
    // They are attached to the drum, so they rotate in place with its shell.
    for (let ribIndex = 0; ribIndex < 8; ribIndex++) {
      const angle = (ribIndex / 8) * Math.PI * 2;
      const rib = addBox(
        drum,
        0,
        Math.cos(angle) * (radius + 0.025),
        Math.sin(angle) * (radius + 0.025),
        length * 0.92,
        0.105,
        0.105,
        M.yellowDark,
        [angle, 0, 0]
      );
      rib.castShadow = true;
    }

    // Support rollers stay under the drum. Their axes run parallel to the
    // drum axis (X), and they spin on that same axis as the drum turns.
    for (const side of [-1, 1]) {
      const roller = addCylinder(
        g, xx, 1.2, side * 0.75,
        0.28, 0.28, 1.45, M.darkSteel, [0, 0, Math.PI / 2], 24
      );
      animated.push({ type: 'roller', obj: roller });
    }
    addBox(g, xx, 0.7, 0, 1.25, 0.65, 2.2, M.darkSteel);
  }

  addBox(g, -length * 0.18, 0.62, 1.65, 1.35, 0.85, 0.9, M.blue);
  addCylinder(g, -length * 0.18, 0.62, 1.15, 0.22, 0.22, 0.75, M.yellow, [Math.PI / 2, 0, 0]);
  // Rotate only around the drum's longitudinal X axis. Its centre stays fixed
  // at y=2.45, so neither the dryer nor kiln can dip below the floor.
  animated.push({ type: 'drum', obj: drum, rate: stage === 1 ? 0.72 : 0.58 });
  return g;
}
function makeCoalFeed(x, z) {
  const g = equipment('Coal Feeding System', 'Memasok batubara sebagai reduktor dan bahan bakar ke rotary kiln.', 1, x, z);
  addCylinder(g, 0, 1.45, 0, 1.05, 0.48, 1.8, M.coal, null, 8);
  addBox(g, 0, 0.38, 0, 2.3, 0.35, 2.0, M.darkSteel);
  return g;
}
function makeCyclone(x, z) {
  const g = equipment('Cyclone', 'Memisahkan partikel debu kasar dari gas buang sebelum gas masuk ke ESP.', 1, x, z, { labelY: 5.4, labelZ: 2.6 });
  addCylinder(g, 0, 2.7, 0, 1.35, 1.35, 2.3, M.white, null, 20);
  addCylinder(g, 0, 1.15, 0, 0.18, 1.35, 1.1, M.white, null, 20);
  addCylinder(g, 0, 4.15, 0, 0.45, 0.8, 0.65, M.steel, null, 20);
  addPipe([[0, 4.45, 0], [0, 5.1, 0], [-0.8, 5.1, 0]], 0.22, M.steel, g);
  return g;
}
function makeESP(x, z) {
  const g = equipment('ESP & Stack', 'Electrostatic precipitator menangkap debu dari gas buang. Debu ESP dikumpulkan dan dikembalikan ke proses; gas bersih dilepas melalui stack.', 1, x, z, { labelY: 7.1, labelZ: 2.8, capacity: 'Uap air pada flowsheet: 600.000 t/tahun', note: 'Aliran gas buang dan debu dipisahkan pada unit ini.' });
  addBox(g, 0, 3.0, 0, 4.7, 3.4, 2.8, M.white);
  addBox(g, 0, 4.75, 0, 4.9, 0.28, 2.95, M.darkSteel);
  for (let i = -2; i <= 2; i++) {
    addBox(g, i * 0.72, 2.85, 0, 0.12, 2.55, 2.3, M.steel);
    addCylinder(g, i * 0.72, 0.75, 0, 0.28, 0.8, 1.2, M.white, null, 4);
  }
  addCylinder(g, 2.35, 6.7, 0, 0.58, 0.58, 4.8, M.white);
  addCylinder(g, 2.35, 8.25, 0, 0.59, 0.59, 0.75, M.red);
  addCylinder(g, 2.35, 9.1, 0, 0.59, 0.59, 0.75, M.white);
  addCylinder(g, 2.35, 9.95, 0, 0.59, 0.59, 0.75, M.red);
  return g;
}
function makeFurnace(x, z) {
  const g = equipment('Electric Furnace', 'Melebur calcine panas untuk menghasilkan ferronikel cair dan terak. Temperatur operasi pada flowsheet 1.500–1.600 °C.', 2, x, z, { temperature: '1.500–1.600 °C', labelY: 7.8, labelZ: 3.4 });
  addCylinder(g, 0, 2.05, 0, 2.25, 2.0, 3.1, M.refractory, null, 12);
  addCylinder(g, 0, 3.72, 0, 2.28, 2.28, 0.38, M.darkSteel, null, 12);
  const bath = addCylinder(g, 0, 3.95, 0, 1.5, 1.5, 0.16, M.molten, null, 32);
  animated.push({ type: 'hot', obj: bath, base: 2.8 });
  for (let i = 0; i < 3; i++) {
    const xPos = -1.05 + i * 1.05;
    addCylinder(g, xPos, 5.35, -0.35, 0.2, 0.2, 3.2, M.darkSteel);
    addCylinder(g, xPos, 4.55, -0.35, 0.24, 0.24, 0.7, M.hot);
  }
  addBox(g, 0, 5.15, 0, 4.2, 0.38, 3.6, M.steel);
  addBox(g, 2.15, 2.15, 0.4, 0.8, 0.75, 0.8, M.yellow);
  addBox(g, -2.1, 1.2, 0, 0.7, 0.55, 1.0, M.darkSteel);
  const glow = addSphere(g, 0, 4.08, 0, 1.6, 0.16, 1.6, M.hot);
  animated.push({ type: 'pulse', obj: glow });
  return g;
}
function makeLadle(name, x, z, stage = 2, desc = 'Wadah transfer logam cair.', info = {}) {
  const g = equipment(name, desc, stage, x, z, { ...info, labelY: 5.4, labelZ: 2.8 });
  addCylinder(g, 0, 1.55, 0, 1.0, 0.76, 1.85, M.steel, null, 20);
  addCylinder(g, 0, 2.52, 0, 0.94, 0.94, 0.15, M.darkSteel, null, 20);
  addCylinder(g, 0, 2.61, 0, 0.75, 0.75, 0.08, M.molten, null, 24);
  for (const side of [-1, 1]) {
    addBeam(g, [side * 0.95, 2.1, 0], [side * 1.4, 3.25, 0], 0.09, M.darkSteel);
    addBeam(g, [side * 1.4, 3.25, 0], [side * 1.75, 3.25, 0], 0.09, M.darkSteel);
  }
  addBox(g, 0, 0.35, 0, 3.2, 0.4, 2.1, M.darkSteel);
  for (const side of [-1, 1]) addCylinder(g, 0, 0.23, side * 0.82, 0.36, 0.36, 0.2, M.darkSteel, [Math.PI / 2, 0, 0]);
  return g;
}
function makeConverter(x, z) {
  const g = equipment('Refining / Ladle Converter', 'Melakukan refining ferronikel cair untuk menyesuaikan komposisi sebelum casting atau granulasi.', 2, x, z, { labelY: 6.3, labelZ: 3.2 });
  const vessel = new THREE.Group(); vessel.position.set(0, 2.1, 0); vessel.rotation.z = -0.16; g.add(vessel);
  addCylinder(vessel, 0, 0, 0, 1.45, 1.05, 2.5, M.steel, null, 18);
  addCylinder(vessel, 0, 1.25, 0, 1.45, 1.45, 0.18, M.darkSteel, null, 18);
  addCylinder(vessel, 0, 1.34, 0, 1.15, 1.15, 0.1, M.molten, null, 18);
  for (const side of [-1, 1]) {
    addBeam(g, [side * 1.8, 0.6, 0], [side * 1.8, 3.1, 0], 0.12, M.darkSteel);
    addCylinder(g, side * 1.8, 1.8, 0, 0.4, 0.4, 0.55, M.yellow, [Math.PI / 2, 0, 0]);
  }
  animated.push({ type: 'converter', obj: vessel });
  return g;
}
function makeCastingLine(x, z) {
  const g = equipment('Casting / Granulation', 'Membentuk ferronikel hasil refining menjadi produk padat atau granula sebelum penanganan produk akhir.', 2, x, z, { labelY: 5.8, labelZ: 3.0 });
  addBox(g, 0, 1.1, 0, 6.5, 0.5, 2.4, M.darkSteel);
  addBox(g, 0, 1.38, 0, 6.0, 0.12, 1.85, M.darkSteel);
  for (let i = -5; i <= 5; i++) {
    const mold = addBox(g, i * 0.48, 1.56, 0, 0.34, 0.18, 0.68, i % 2 ? M.darkSteel : M.refractory);
    animated.push({ type: 'mold', obj: mold, baseX: i * 0.48 });
  }
  for (let i = 0; i < 3; i++) addCylinder(g, -1.9 + i * 1.9, 2.45, -1.8, 0.38, 0.38, 0.7, M.steel);
  return g;
}
function makeWarehouse(x, z) {
  const g = equipment('Gudang Produk & Dermaga', 'Menyimpan Nickel Pig Iron (NPI) hasil casting dan menyiapkan produk untuk pengiriman.', 2, x, z, { labelY: 7.2, labelZ: 4.4, capacity: 'Produk akhir NPI: 321.528 t/tahun', note: 'Kadar Ni produk: 13,4%.' });
  const wall = mat(0x617986, 0.8, 0.15);
  addBox(g, -5.35, 2.7, 0, 0.3, 5.4, 8, wall);
  addBox(g, 5.35, 2.7, 0, 0.3, 5.4, 8, wall);
  addBox(g, 0, 2.7, -3.85, 10.7, 5.4, 0.3, wall);
  addBox(g, 0, 5.45, 0, 11.5, 0.28, 8.5, M.darkSteel);
  for (const xx of [-4.8, -1.6, 1.6, 4.8]) addBox(g, xx, 2.65, 3.85, 0.22, 5.3, 0.22, M.darkSteel);
  addBox(g, 0, 0.45, 0, 8.8, 0.6, 5.2, M.green);
  for (let i = 0; i < 9; i++) addBox(g, -3.5 + i * 0.85, 0.95, 0, 0.7, 0.55, 0.8, M.oreDark);
  return g;
}
function makeSlagPit(x, z) {
  const g = equipment('Granulasi Terak / Timbunan', 'Menangani aliran terak terpisah dari ferronikel cair untuk proses granulasi dan penimbunan.', 2, x, z, { labelY: 4.8, labelZ: 3.0, capacity: 'Terak RKEF: 1.929.170 t/tahun' });
  addBox(g, 0, 0.3, 0, 6, 0.5, 4.2, M.darkSteel);
  stockpile(x, z, 4.2, 2.8, M.oreDark, 7);
  for (let i = 0; i < 5; i++) addSphere(g, -1.7 + i * 0.75, 0.8 + (i % 2) * 0.12, 0, 0.45, 0.28, 0.42, M.refractory);
  return g;
}
function makeOptionalMatte(x, z) {
  const g = equipment('Opsi: Converter Sulfidasi', 'Cabang opsional pada flowsheet untuk menghasilkan Nickel Matte dengan kadar 70–78% Ni. Bukan jalur produk NPI utama.', 2, x, z, { labelY: 5.1, labelZ: 2.6, note: 'Jalur alternatif / opsional.' });
  addCylinder(g, 0, 1.55, 0, 1.1, 0.8, 1.8, M.darkSteel, null, 16);
  addCylinder(g, 0, 2.5, 0, 1.08, 1.08, 0.15, M.steel, null, 16);
  return g;
}

// Plant ground, concrete pads and three process zones.
addMesh(root, new THREE.PlaneGeometry(160, 100), M.ground, [0, -0.12, 0], [-Math.PI / 2, 0, 0], false);
addBox(root, 0, -0.005, 0, 140, 0.18, 78, M.concrete);
makeZone(-31, 0, 33, 43, M.zoneBlue, 0x4c9cbd);
makeZone(7, 0, 39, 43, M.zoneOrange, 0xe3a05d);
makeZone(42, 0, 35, 43, M.zoneRed, 0xd87568);
road(0, 22, 116, 5.4);
road(0, -21.5, 116, 3.2);
facility('JALAN OPERASIONAL', -4, 1.5, 25);
for (let x = -53; x <= 53; x += 8) {
  addCylinder(root, x, 0.2, 18.1, 0.12, 0.12, 0.4, M.darkSteel);
  const pole = addBeam(root, [x, 0.3, 18.1], [x, 5.4, 18.1], 0.075, M.steel);
  addSphere(root, x, 5.55, 18.1, 0.24, 0.14, 0.24, M.white);
}
building(-34, -8, 8, 5, 7, 0x7c9099, 0x526a76);
facility('AREA STOCKPILE SAPROLIT', -34, 6.5, -8);

// 01 — Ore preparation and crushing.
const romStockpile = equipment('ROM Saprolite Stockpile', 'Area penumpukan awal bijih saprolit ROM sebelum proses loading dan transport menuju crushing plant.', 0, -43, 1, { capacity: '4.000.000 t/tahun', note: 'Ukuran ROM: -300 mm; kadar air: 32%.' });
stockpile(0, 0, 7.5, 6.0, M.ore, 3, romStockpile);
addLabel('-300 MM · H₂O 32% · 4.000.000 T/THN', -43, 4.0, 3.5, '#a9d9e7');
stockpile(-34, 1, 6.5, 5.5, M.oreLight, 5);
makeLoader(-40, 9);
makeTruck(-46, 17, 1.15, true);
const hopper = makeHopper(-25, 1);
const feeder = makeApron(-20, 1);
const crusher = makeJawCrusher(-15, 1);
const screen = makeScreen(-9, 1);
conveyorPath([[-25, 1.1, 1], [-22.3, 1.0, 1], [-21.5, 1.0, 1]], 1.4, M.ore);
conveyorPath([[-18.5, 1.1, 1], [-16.8, 1.15, 1]], 1.2, M.ore);
conveyorPath([[-13.4, 1.25, 1], [-11.3, 1.35, 1]], 1.3, M.ore);
conveyorPath([[-7.4, 1.55, 1], [-4.6, 1.65, 1], [-3.3, 1.65, 1]], 1.15, M.ore);
// Oversize recycle conveyor: screen oversize travels back to the Jaw Crusher feed chute.
conveyorPath([
  [-8.5, 2.3, 2.4],
  [-10.0, 2.9, 4.0],
  [-12.8, 3.25, 4.0],
  [-14.8, 3.45, 3.0],
  [-15.0, 3.45, 1.0]
], 0.9, M.oreDark);
addLabel('OVERSIZE +50 MM → JAW CRUSHER', -12.4, 4.65, 5.0, '#f0c17b');
addLabel('UNDERSIZE -50 MM', -3.7, 3.2, 2.5, '#a9d9e7');
safetyRail(-23, -17, -1.1, 1.15);
// Distinct flow colors identify the material state at each process transition.
addFlow([[-24.8, 1.7, 1], [-20.5, 1.5, 1], [-15, 1.8, 1]], 0x9b6b45, 9, 0.14, 0.13); // raw saprolite
addFlow([[-15, 1.8, 1], [-12, 1.9, 1], [-9, 2.1, 1]], 0xc18a5a, 8, 0.14, 0.13); // crushed ore
addFlow([[-9, 2.1, 1], [-6, 1.9, 1], [-3.2, 1.85, 1], [0, 2.3, 1]], 0xd6ad58, 10, 0.12, 0.13); // screen undersize to dryer
addLabel('RAW SAPROLITE', -21.0, 3.15, 2.7, '#d3a06f');
addLabel('CRUSHED ORE', -12.0, 3.35, 2.7, '#e2b17e');
addLabel('UNDERSIZE TO DRYER', -3.7, 3.25, 2.8, '#f1d18a');
// Animated particles and directional arrows visibly follow the recycle loop into the crusher inlet.
addFlow([
  [-8.5, 2.55, 2.4],
  [-10.0, 3.15, 4.0],
  [-12.8, 3.5, 4.0],
  [-14.8, 3.7, 3.0],
  [-15.0, 3.7, 1.0],
  [-15.0, 3.2, 1.0]
], 0xb98557, 12, 0.12, 0.13);

// 02 — Drying and calcining.
const dryer = makeDrum('Rotary Dryer', 'Mengeringkan saprolit hasil crushing hingga kadar air produk bijih kering sekitar 20%.', 1.2, 1, 9.2, 1.35, 1, { capacity: 'Bijih kering: 3.400.000 t/tahun', note: 'Kadar air bijih kering: 20%.' });
const coal = makeCoalFeed(11.5, -7);
const kiln = makeDrum('Rotary Kiln', 'Melakukan proses kalsinasi dan reduksi pada temperatur sekitar 800–1.000 °C.', 13.0, 1, 10.5, 1.55, 1, { temperature: '800–1.000 °C', labelY: 6.0, labelZ: 3.2 });
conveyorPath([[-3.2, 1.65, 1], [-1.6, 1.85, 1], [0.0, 2.05, 1]], 1.15, M.ore);
conveyorPath([[5.8, 1.95, 1], [7.3, 2.05, 1], [8.0, 2.1, 1]], 1.1, M.ore);
conveyorPath([[10.5, 1.9, -7], [11.5, 2.1, -4], [12.3, 2.2, -2]], 0.9, M.coal);
addFlow([[5.5, 2.1, 1], [8.3, 2.3, 1], [10.5, 2.2, 1], [13, 2.5, 1]], 0xe0a24a, 13, 0.11, 0.14); // dried ore to rotary kiln
addLabel('DRIED ORE', 7.0, 3.65, 2.8, '#f4c66e');
addFlow([[11.5, 2.0, -7], [12.1, 2.25, -4], [12.6, 2.5, -1.8]], 0x45484b, 8, 0.13, 0.13);
const cyclone = makeCyclone(18.5, -10);
const esp = makeESP(7, -12);
facility('SISTEM GAS BUANG', 11, 7.2, -15);
addPipe([[16.8, 4.0, 0.4], [18.5, 5.5, -3], [18.5, 5.3, -8.5]], 0.48, M.darkSteel);
addPipe([[18.5, 5.3, -8.5], [15.5, 5.3, -10], [11, 5.3, -12]], 0.42, M.darkSteel);
addPipe([[11, 5.3, -12], [8.8, 5.2, -12], [7.2, 5.1, -12]], 0.42, M.darkSteel);
addPipe([[9.5, 5.3, -12], [9.35, 6.6, -12], [9.35, 7.4, -12]], 0.35, M.darkSteel);
conveyorPath([[7, 0.7, -12], [8.5, 0.9, -10], [10.0, 1.1, -7], [11.5, 1.3, -5]], 0.72, M.oreDark);
addLabel('DEBU ESP / RECYCLE', 9.4, 3.2, -7.4, '#efbd7a');
addFlow([[16.5, 4.1, 0], [18.5, 5.2, -5], [18.5, 5.3, -9], [13, 5.3, -11], [7.5, 5.1, -12], [9.3, 7.8, -12]], 0x8fb7ca, 14, 0.075, 0.12);
addFlow([[7, 1.2, -12], [8.5, 1.4, -10], [10, 1.5, -7], [11.5, 1.6, -5]], 0xb9a28a, 7, 0.08, 0.11);
const stackSmoke = [];
for (let i = 0; i < 7; i++) {
  const puff = addSphere(root, 9.35 + (Math.random() - 0.5) * 0.4, 10.0 + i * 0.65, -12, 0.3, 0.35, 0.3, new THREE.MeshBasicMaterial({ color: 0xcbd4d7, transparent: true, opacity: 0.16 }));
  stackSmoke.push(puff);
  animated.push({ type: 'smoke', obj: puff, phase: i * 0.7 });
}

// 03 — Smelting, refining, casting and NPI.
const furnace = makeFurnace(27, 1);
const tappingLadle = makeLadle('Molten Ferronickel Tapping Ladle', 32.5, 2.5, 2, 'Menerima ferronikel cair dari electric furnace melalui tapping system sebelum dipindahkan ke unit refining.');
const refining = makeConverter(38, -1);
const casting = makeCastingLine(44, 5);
const slag = makeSlagPit(28, 11);
const matte = makeOptionalMatte(39, -10);
const warehouse = makeWarehouse(51, -5);
conveyorPath([[18.4, 2.0, 1], [22.0, 2.0, 1], [24.0, 2.2, 1]], 1.3, M.ore);
addFlow([[18.5, 2.2, 1], [22, 2.2, 1], [25, 2.8, 1]], 0xf08036, 11, 0.1, 0.15); // hot calcine to electric furnace
addLabel('HOT CALCINE', 22.0, 4.0, 3.0, '#ffb078');
addPipe([[28.8, 3.1, 1.2], [30.2, 2.8, 1.7], [32.1, 2.5, 2.3]], 0.17, M.molten);
addFlow([[28.8, 3.0, 1.2], [30.2, 2.7, 1.7], [32.1, 2.45, 2.3]], 0xff5d24, 12, 0.1, 0.13);
conveyorPath([[32.5, 1.8, 2.5], [35.0, 1.8, 0.2], [37, 1.9, -1]], 0.95, M.darkSteel);
addFlow([[32.5, 2.0, 2.5], [35.0, 2.0, 0.2], [38, 2.3, -1]], 0xff5d24, 9, 0.09, 0.12);
conveyorPath([[39, 1.5, 0], [41.5, 1.5, 2], [44, 1.6, 5]], 0.95, M.darkSteel);
conveyorPath([[47, 1.3, 5], [49, 1.3, 1], [51, 1.4, -2]], 1.05, M.green);
addFlow([[39, 2.0, -1], [41.5, 2.0, 2], [44, 2.0, 5], [47, 1.8, 5], [49, 1.7, 1], [51, 1.7, -2]], 0x35a778, 14, 0.08, 0.14);
addPipe([[28.5, 2.2, 2.0], [28.5, 1.8, 5.0], [28.5, 1.3, 8.5]], 0.18, M.refractory);
addFlow([[28.5, 2.2, 2.0], [28.5, 1.8, 5.0], [28.5, 1.2, 8.5]], 0x8c8176, 9, 0.08, 0.14); // separate slag route
addFlow([[38, 2.0, -1], [39.2, 2.1, -4], [39, 2.0, -8]], 0x9b9b9b, 5, 0.06, 0.1);
facility('OPSIONAL: NICKEL MATTE 70–78% Ni', 40, 6.1, -13);
facility('AREA PENGIRIMAN NPI', 51, 6.4, 5);
makeTruck(53, 16.8, 0.9, true, true, 2);
addBox(root, 51, 0.5, 3.5, 10, 0.18, 4.0, M.darkSteel);
for (let i = 0; i < 5; i++) addBox(root, 48 + i * 1.4, 1.0, 3.5, 1.1, 0.9, 1.4, M.yellow);
facility('AREA PENYIMPANAN PRODUK', 51, 7.1, -10);
facility('AREA TERAK', 28, 5.4, 15);
addLabel('CALCINE PANAS 800–900 °C', 21.3, 4.5, 4.0, '#f3b878');
addLabel('NPI 13,4% Ni', 51, 3.5, -1.2, '#9be0bb');

// SUPPORT FACILITIES — separated from the heavy process line and connected by an access road.
addBox(root, 0, 0.025, -28.25, 116, 0.16, 7.2, M.concrete);
road(0, -24.15, 116, 2.1);
building(-52, -28.3, 8.2, 3.6, 4.6, 0x82949a, 0x4d626d);
facility('ADMINISTRATION', -52, 4.7, -28.3);
building(-41, -28.3, 8.2, 3.6, 4.6, 0x6d8994, 0x405a66);
facility('MAIN CONTROL ROOM', -41, 4.7, -28.3);
building(-30, -28.3, 8.2, 3.4, 4.6, 0x87989b, 0x50646c);
facility('LABORATORY', -30, 4.5, -28.3);
building(-19, -28.3, 8.2, 3.5, 4.6, 0x758891, 0x40545e);
facility('MAINTENANCE WORKSHOP', -19, 4.6, -28.3);
building(-8, -28.3, 8.2, 3.3, 4.6, 0x71828b, 0x3d5059);
facility('ELECTRICAL SUBSTATION', -8, 4.4, -28.3);
building(3, -28.3, 8.2, 3.5, 4.6, 0x7b8c91, 0x4a5b62);
facility('RAW MATERIAL WAREHOUSE', 3, 4.6, -28.3);
building(14, -28.3, 8.2, 3.5, 4.6, 0x665f53, 0x383e40);
facility('COAL STORAGE', 14, 4.6, -28.3);
stockpile(14, -28.3, 4.2, 2.7, M.coal, 17);
facility('WATER TREATMENT PLANT', 25, 4.9, -28.3);
addCylinder(root, 23.4, 1.0, -28.3, 1.25, 1.25, 1.8, M.blueLight, null, 24);
addCylinder(root, 26.5, 1.0, -28.3, 1.25, 1.25, 1.8, M.blue, null, 24);
addPipe([[23.4, 1.2, -28.3], [25, 1.6, -28.3], [26.5, 1.2, -28.3]], 0.09, M.blueLight);
facility('WASTEWATER TREATMENT', 36, 4.9, -28.3);
addCylinder(root, 34.4, 0.9, -28.3, 1.15, 1.15, 1.6, M.steel, null, 24);
addCylinder(root, 37.5, 0.9, -28.3, 1.15, 1.15, 1.6, M.steel, null, 24);
addPipe([[34.4, 1.1, -28.3], [36, 1.5, -28.3], [37.5, 1.1, -28.3]], 0.09, M.blueLight);
facility('EMPLOYEE PARKING', 48, 4.4, -28.3);
addBox(root, 48, 0.18, -28.3, 9.2, 0.08, 4.4, M.road);
for (let i = 0; i < 5; i++) {
  addBox(root, 44.3 + i * 1.8, 0.24, -28.3, 0.08, 0.025, 3.8, M.roadLine);
  addBox(root, 44.8 + i * 1.8, 0.42, -28.3, 0.9, 0.36, 1.45, i % 2 ? M.blue : M.white);
}
addBox(root, 48, 0.12, -31.2, 9.2, 0.08, 1.0, M.green);
facility('EMERGENCY ASSEMBLY POINT', 48, 2.0, -31.2);

// EXPANDED INDUSTRIAL SITE — perimeter, logistics, utilities and realistic surroundings.
const siteSteel = mat(0x52636b, 0.58, 0.62);
const siteConcrete = mat(0x899596, 0.92, 0.12);
const siteGrass = mat(0x667d61, 0.98, 0.02);
const siteTreeGreen = mat(0x426b4d, 0.96, 0.02);
const siteTreeLight = mat(0x66875a, 0.96, 0.02);
const siteWater = new THREE.MeshStandardMaterial({ color: 0x4c91a6, roughness: 0.22, metalness: 0.18, transparent: true, opacity: 0.82 });
const siteRoof = new THREE.MeshStandardMaterial({ color: 0x91a4aa, roughness: 0.62, metalness: 0.28, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });

function fenceLineX(x1, x2, z) {
  addBox(root, (x1 + x2) / 2, 0.12, z, x2 - x1, 0.22, 0.24, siteConcrete);
  for (const y of [0.38, 1.35, 2.42]) addBeam(root, [x1, y, z], [x2, y, z], 0.045, siteSteel);
  for (let x = x1; x <= x2 + 0.01; x += 3.2) addCylinder(root, x, 1.28, z, 0.065, 0.065, 2.55, siteSteel, null, 8);
  for (let x = x1 + 0.6; x < x2; x += 1.05) addBeam(root, [x, 0.28, z], [x, 2.36, z], 0.014, siteSteel);
  for (let x = x1 + 1.6; x < x2 - 1.4; x += 3.2) {
    addBeam(root, [x, 0.38, z], [x + 1.5, 2.36, z], 0.012, siteSteel);
    addBeam(root, [x + 1.5, 0.38, z], [x, 2.36, z], 0.012, siteSteel);
  }
}
function fenceLineZ(x, z1, z2) {
  addBox(root, x, 0.12, (z1 + z2) / 2, 0.24, 0.22, z2 - z1, siteConcrete);
  for (const y of [0.38, 1.35, 2.42]) addBeam(root, [x, y, z1], [x, y, z2], 0.045, siteSteel);
  for (let z = z1; z <= z2 + 0.01; z += 3.2) addCylinder(root, x, 1.28, z, 0.065, 0.065, 2.55, siteSteel, null, 8);
  for (let z = z1 + 0.6; z < z2; z += 1.05) addBeam(root, [x, 0.28, z], [x, 2.36, z], 0.014, siteSteel);
  for (let z = z1 + 1.6; z < z2 - 1.4; z += 3.2) {
    addBeam(root, [x, 0.38, z], [x, 2.36, z + 1.5], 0.012, siteSteel);
    addBeam(root, [x, 0.38, z + 1.5], [x, 2.36, z], 0.012, siteSteel);
  }
}
function siteTree(x, z, scale = 1) {
  addCylinder(root, x, 0.95 * scale, z, 0.18 * scale, 0.24 * scale, 1.9 * scale, siteTreeGreen, null, 8);
  addSphere(root, x, 2.05 * scale, z, 1.05 * scale, 1.3 * scale, 1.0 * scale, siteTreeGreen);
  addSphere(root, x - 0.52 * scale, 1.85 * scale, z + 0.18 * scale, 0.72 * scale, 0.85 * scale, 0.7 * scale, siteTreeLight);
  addSphere(root, x + 0.48 * scale, 2.0 * scale, z - 0.22 * scale, 0.72 * scale, 0.92 * scale, 0.72 * scale, siteTreeGreen);
}
function siteLamp(x, z, height = 6.2) {
  addCylinder(root, x, 0.2, z, 0.16, 0.16, 0.4, siteSteel, null, 12);
  addBeam(root, [x, 0.35, z], [x, height, z], 0.075, siteSteel);
  addBeam(root, [x, height, z], [x + 0.7, height + 0.2, z], 0.055, siteSteel);
  const lamp = addSphere(root, x + 0.72, height + 0.18, z, 0.28, 0.12, 0.22, M.white);
  lamp.material = new THREE.MeshBasicMaterial({ color: 0xffe8b2 });
}
function processCanopy(cx, cz, width, depth, height) {
  const frame = mat(0x53636a, 0.48, 0.72);
  const xPosts = [];
  for (let x = -width / 2; x <= width / 2 + 0.01; x += 8) xPosts.push(x);
  if (xPosts[xPosts.length - 1] < width / 2 - 0.1) xPosts.push(width / 2);
  for (const dx of xPosts) {
    for (const dz of [-depth / 2, depth / 2]) {
      addBeam(root, [cx + dx, 0.2, cz + dz], [cx + dx, height, cz + dz], 0.14, frame);
      addBeam(root, [cx + dx, height, cz + dz], [cx + dx, height - 0.55, cz], 0.09, frame);
    }
    addBeam(root, [cx + dx, height, cz - depth / 2], [cx + dx, height, cz + depth / 2], 0.10, frame);
  }
  for (const dz of [-depth / 2, 0, depth / 2]) {
    addBeam(root, [cx - width / 2, height, cz + dz], [cx + width / 2, height, cz + dz], 0.10, frame);
  }
  for (let dz = -depth / 2 + 1.0; dz < depth / 2; dz += 2.8) {
    addBox(root, cx, height + 0.06, cz + dz, width - 0.2, 0.10, 1.55, siteRoof);
  }
  for (let dx = -width / 2 + 4; dx < width / 2; dx += 4) {
    addBeam(root, [cx + dx, height - 0.12, cz - depth / 2], [cx + dx, height - 0.12, cz + depth / 2], 0.045, frame);
  }
}
function addHydrant(x, z) {
  addCylinder(root, x, 0.52, z, 0.17, 0.17, 1.0, M.red, null, 12);
  addCylinder(root, x, 1.05, z, 0.25, 0.25, 0.18, M.red, null, 12);
  for (const side of [-1, 1]) addCylinder(root, x + side * 0.22, 0.75, z, 0.11, 0.11, 0.2, M.red, [0, 0, Math.PI / 2], 10);
}

// Perimeter fence and ring road; the front fence has a central vehicle entrance.
fenceLineX(-72, -6, 42);
fenceLineX(6, 72, 42);
fenceLineX(-72, 72, -42);
fenceLineZ(-72, -42, 42);
fenceLineZ(72, -42, 42);
road(0, 47, 142, 5.0);
road(0, -47, 142, 5.0);
addBox(root, -75, 0.13, 0, 5.0, 0.06, 84, M.road);
addBox(root, 75, 0.13, 0, 5.0, 0.06, 84, M.road);
for (let z = -39; z <= 39; z += 8) {
  addBox(root, -75, 0.17, z, 0.12, 0.018, 2.2, M.roadLine);
  addBox(root, 75, 0.17, z, 0.12, 0.018, 2.2, M.roadLine);
}
addBox(root, 0, 0.14, 34.0, 8.8, 0.07, 26.0, M.road);
addBox(root, -4.0, 0.18, 34.0, 0.12, 0.018, 25.0, M.white);
addBox(root, 4.0, 0.18, 34.0, 0.12, 0.018, 25.0, M.white);
for (let z = 23; z < 45; z += 4.5) addBox(root, 0, 0.185, z, 0.14, 0.02, 2.1, M.roadLine);

// Main gate, security office, access-control barrier and plant sign.
building(-10.2, 38.2, 5.8, 3.2, 4.8, 0x7e9299, 0x34464f);
addBox(root, -11.55, 1.85, 35.76, 1.5, 1.15, 0.08, M.glass);
addBox(root, -9.0, 1.85, 35.76, 1.1, 1.15, 0.08, M.glass);
addBox(root, -10.2, 1.0, 35.73, 0.8, 1.8, 0.08, M.darkSteel);
facility('POS KEAMANAN / SECURITY GATE', -10.2, 4.8, 35.5);
for (const x of [-7.0, 7.0]) {
  addBox(root, x, 2.9, 42.0, 0.7, 5.8, 0.8, siteSteel);
  addBox(root, x, 5.9, 42.0, 0.95, 0.35, 1.0, M.yellow);
}
addBox(root, 0, 5.55, 42.0, 14.7, 0.85, 0.65, M.darkSteel);
addBox(root, 0, 5.58, 41.63, 13.7, 0.52, 0.08, M.blue);
facility('NICKEL LATERITE PROCESSING PLANT', 0, 7.1, 41.0);
const gateBarrier = new THREE.Group();
gateBarrier.position.set(-5.3, 2.25, 41.0);
root.add(gateBarrier);
addCylinder(gateBarrier, 0, -1.0, 0, 0.3, 0.3, 2.0, M.darkSteel, null, 12);
addBox(gateBarrier, 2.4, 0, 0, 4.8, 0.16, 0.16, M.white, [0, 0, -0.45]);
for (let i = 0; i < 5; i++) addBox(gateBarrier, 0.55 + i * 0.82, 0, -0.06, 0.34, 0.18, 0.19, M.red, [0, 0, -0.45]);
for (let x = -5.2; x <= 5.2; x += 2.6) addCylinder(root, x, 0.55, 38.8, 0.22, 0.22, 1.1, M.yellow, null, 10);

// Truck weighbridge, scale kiosk and lane guidance.
addBox(root, 0, 0.25, 29.5, 5.4, 0.34, 9.2, M.darkSteel);
addBox(root, 0, 0.44, 29.5, 4.9, 0.08, 8.7, M.steel);
for (const x of [-2.25, 2.25]) addBox(root, x, 0.52, 29.5, 0.12, 0.08, 8.0, M.yellow);
building(5.7, 30.0, 3.8, 2.6, 3.6, 0x82979d, 0x415762);
addBox(root, 5.7, 1.55, 28.13, 1.3, 0.9, 0.08, M.glass);
facility('JEMBATAN TIMBANG / WEIGHBRIDGE', 0, 3.0, 24.8);

// Process shelters: open steel frames with translucent roof panels keep machinery visible.
processCanopy(-3.0, 1.0, 50, 13.5, 9.0);
processCanopy(35.0, 2.0, 25.0, 17.0, 12.0);
facility('CRUSHING & DRYING PROCESS SHED', -3.0, 10.2, 8.8);
facility('SMELTING & CASTING PROCESS SHED', 35.0, 13.1, 10.5);

// Elevated pipe rack and service lines behind the process equipment.
for (const x of [-3, 5, 13, 21]) {
  for (const z of [-18.0, -15.8]) addBeam(root, [x, 0.2, z], [x, 5.9, z], 0.13, siteSteel);
  addBeam(root, [x, 5.9, -18.0], [x, 5.9, -15.8], 0.11, siteSteel);
}
for (const y of [4.9, 5.35, 5.8]) {
  const pipeColor = y < 5.1 ? M.blue : (y < 5.6 ? M.yellowDark : M.steel);
  addPipe([[-3, y, -16.9], [4, y + 0.12, -16.9], [13, y + 0.12, -16.9], [21, y, -16.9]], 0.13, pipeColor);
}

// Utility yard: cooling-water cells, fuel storage, firewater tank and fire pump house.
addBox(root, 56.5, 0.16, -15.0, 15.5, 0.28, 10.5, siteConcrete);
for (const x of [51.5, 56.5, 61.5]) {
  addCylinder(root, x, 1.65, -15.0, 1.45, 1.15, 3.0, M.white, null, 24);
  addCylinder(root, x, 3.18, -15.0, 1.5, 1.5, 0.22, M.darkSteel, null, 24);
  addCylinder(root, x, 3.38, -15.0, 0.95, 0.95, 0.18, M.blue, null, 24);
  for (let blade = 0; blade < 4; blade++) {
    const angle = blade * Math.PI / 2;
    addBox(root, x + Math.cos(angle) * 0.48, 3.55, -15.0 + Math.sin(angle) * 0.48, 0.95, 0.06, 0.16, M.steel, [0, -angle, 0]);
  }
}
facility('COOLING WATER TOWER CELLS', 56.5, 5.2, -15.0);

addBox(root, 60.5, 0.18, -34.0, 13.8, 0.34, 8.4, siteConcrete);
for (const x of [56.2, 61.0, 65.8]) {
  addCylinder(root, x, 2.45, -34.0, 1.75, 1.75, 4.35, M.white, null, 32);
  addCylinder(root, x, 4.7, -34.0, 1.78, 1.78, 0.18, M.darkSteel, null, 32);
  addCylinder(root, x, 4.86, -34.0, 1.45, 1.45, 0.14, M.steel, null, 32);
  addBeam(root, [x + 1.25, 0.35, -34.0], [x + 1.25, 4.0, -34.0], 0.055, M.yellow);
}
addBox(root, 60.5, 0.55, -38.1, 14.0, 0.9, 0.22, M.yellow);
addBox(root, 60.5, 0.55, -29.9, 14.0, 0.9, 0.22, M.yellow);
addBox(root, 53.6, 0.55, -34.0, 0.22, 0.9, 8.2, M.yellow);
addBox(root, 67.4, 0.55, -34.0, 0.22, 0.9, 8.2, M.yellow);
facility('FUEL STORAGE TANK FARM', 60.5, 6.0, -34.0);

addCylinder(root, 60.0, 2.6, -26.0, 2.2, 2.2, 4.8, M.blue, null, 32);
addCylinder(root, 60.0, 5.05, -26.0, 2.15, 2.15, 0.22, M.darkSteel, null, 32);
facility('FIREWATER TANK', 60.0, 6.4, -22.8);
building(35.8, -34.0, 6.5, 3.2, 5.0, 0x718891, 0x3c515c);
facility('FIRE PUMP HOUSE', 35.8, 5.0, -38.2);

// Electrical transformer yard with busbars and transformer cooling fins.
addBox(root, -62.0, 0.14, -15.8, 12.0, 0.22, 8.0, siteConcrete);
for (const x of [-65.5, -61.5, -57.5]) {
  addBox(root, x, 1.1, -15.8, 2.4, 1.8, 2.0, M.yellowDark);
  for (let fin = -3; fin <= 3; fin++) addBox(root, x + fin * 0.22, 1.15, -14.65, 0.08, 1.35, 0.12, M.steel);
  for (const z of [-16.5, -15.3]) {
    addCylinder(root, x, 2.35, z, 0.18, 0.18, 0.85, M.white, null, 10);
    addCylinder(root, x, 2.85, z, 0.24, 0.24, 0.16, M.steel, null, 10);
  }
}
for (const x of [-67.2, -56.8]) addBeam(root, [x, 4.0, -19.3], [x, 4.0, -12.3], 0.08, siteSteel);
addBeam(root, [-67.2, 4.0, -15.8], [-56.8, 4.0, -15.8], 0.08, siteSteel);
facility('TRANSFORMER & SWITCHYARD', -62.0, 5.0, -20.2);

// Fire station, first-aid point and maintenance laydown yard.
building(-47.5, -14.2, 7.8, 3.8, 6.0, 0x9a9d91, 0x48565b);
addBox(root, -49.5, 1.3, -17.25, 1.5, 2.0, 0.12, M.red);
addBox(root, -47.0, 1.3, -17.25, 1.5, 2.0, 0.12, M.white);
facility('FIRE STATION / FIRST AID', -47.5, 5.3, -14.2);
addBox(root, -30.0, 0.16, -14.0, 12.0, 0.25, 7.0, siteConcrete);
for (let i = 0; i < 5; i++) addCylinder(root, -34.5 + i * 2.0, 0.85, -14.0, 0.42, 0.42, 1.25, M.darkSteel, [Math.PI / 2, 0, 0], 16);
facility('MAINTENANCE LAYDOWN / SPARE PARTS', -30.0, 3.4, -18.0);

// Stormwater retention pond and drainage channel.
addMesh(root, new THREE.CircleGeometry(5.0, 40), siteWater, [-61.0, 0.18, 1.0], [-Math.PI / 2, 0, 0], false);
const pondRim = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.24, 8, 48), siteConcrete);
pondRim.rotation.x = Math.PI / 2;
pondRim.position.set(-61.0, 0.23, 1.0);
root.add(pondRim);
addPipe([[-56.0, 0.55, 1.0], [-52.0, 0.55, 1.0], [-48.0, 0.55, -2.0]], 0.16, M.blue);
facility('STORMWATER RETENTION POND', -61.0, 3.8, 7.0);
addBox(root, 0, 0.09, -39.5, 128, 0.12, 0.38, M.blueLight);
addBox(root, -68.0, 0.09, 0, 0.38, 0.12, 72, M.blueLight);
addBox(root, 68.0, 0.09, 0, 0.38, 0.12, 72, M.blueLight);

// Perimeter lighting, fire hydrants, landscaping and distant industrial site context.
for (let x = -60; x <= 60; x += 20) {
  siteLamp(x, 35.0, 6.4);
  siteLamp(x, -35.0, 6.4);
}
for (let z = -30; z <= 30; z += 15) {
  siteLamp(-67.0, z, 5.8);
  siteLamp(67.0, z, 5.8);
}
for (const x of [-55, -35, -15, 15, 35, 55]) addHydrant(x, 20.0);
for (const x of [-54, -30, -6, 18, 42, 60]) addHydrant(x, -20.0);
for (const [x, z, s] of [
  [-78, -36, 1.05], [-78, -24, 0.9], [-78, -10, 1.1], [-78, 8, 0.95], [-78, 27, 1.05],
  [78, -35, 1.0], [78, -18, 0.9], [78, 1, 1.05], [78, 20, 0.95], [78, 36, 1.0]
]) siteTree(x, z, s);
addSphere(root, -72, -0.3, -47, 5.0, 0.65, 2.5, siteGrass);
addSphere(root, 72, -0.3, 47, 5.0, 0.65, 2.5, siteGrass);
addSphere(root, 72, -0.3, -47, 5.0, 0.65, 2.5, siteGrass);

// Extra process context cards are kept factual to the supplied flowsheet.
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let playing = false;
let speed = 1;
let elapsed = 0;
let labelsVisible = true;
let facilityLabelsVisible = true;
let flowVisible = true;
let zonesVisible = true;

function showEquipment(info) {
  if (!info) return;
  document.getElementById('detailName').textContent = info.name;
  document.getElementById('detailDescription').textContent = info.description;
  document.getElementById('detailTemperature').textContent = info.temperature;
  document.getElementById('detailCapacity').textContent = info.capacity;
  document.getElementById('detailNote').textContent = info.note || '';
  document.getElementById('equipmentDetails').classList.add('visible');
  document.getElementById('detailStage').textContent = ['ORE PREPARATION', 'DRYING & CALCINING', 'SMELTING & REFINING'][info.stage] || 'PROCESS UNIT';
}
renderer.domElement.addEventListener('pointerdown', event => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickables, true);
  if (!hits.length) return;
  let object = hits[0].object;
  while (object && !object.userData.info) object = object.parent;
  if (object?.userData.info) showEquipment(object.userData.info);
});
document.getElementById('closeDetails').addEventListener('click', () => document.getElementById('equipmentDetails').classList.remove('visible'));

function setPlaying(value) {
  playing = value;
  document.getElementById('playButton').classList.toggle('active', value);
  document.getElementById('playButton').textContent = value ? 'Ⅱ  PAUSE' : '▶  PLAY';
  document.getElementById('simStatus').textContent = value ? 'SIMULATION RUNNING' : 'SIMULATION PAUSED';
  document.getElementById('simDot').classList.toggle('running', value);
}
document.getElementById('playButton').addEventListener('click', () => setPlaying(!playing));
document.getElementById('resetButton').addEventListener('click', () => {
  elapsed = 0; setPlaying(false); focusPlant();
});
document.getElementById('speedControl').addEventListener('input', event => {
  speed = Number(event.target.value);
  document.getElementById('speedReadout').textContent = speed.toFixed(1) + '×';
});
document.getElementById('labelsControl').addEventListener('change', event => {
  labelsVisible = event.target.checked;
  labelGroup.visible = labelsVisible;
});
document.getElementById('facilityControl').addEventListener('change', event => {
  facilityLabelsVisible = event.target.checked;
  facilityLabelGroup.visible = facilityLabelsVisible;
});
document.getElementById('flowControl').addEventListener('change', event => {
  flowVisible = event.target.checked;
  flowGroup.visible = flowVisible;
});
document.getElementById('zonesControl').addEventListener('change', event => {
  zonesVisible = event.target.checked;
  zoneObjects.forEach(object => object.visible = zonesVisible);
});
function focusAt(x, z, distance = 26) {
  controls.target.set(x, 0.8, z);
  camera.position.set(x + distance * 0.78, distance * 0.72, z + distance);
  controls.update();
}
function focusPlant() {
  exitWalkMode();
  camera.up.set(0, 1, 0);
  controls.minDistance = 13;
  controls.maxDistance = 170;
  controls.maxPolarAngle = Math.PI * 0.485;
  document.querySelectorAll('.quick-view').forEach(button => button.classList.remove('active'));
  document.querySelectorAll('[data-focus]').forEach(b => b.classList.remove('selected'));
  document.getElementById('focusPlant').classList.add('selected');
  focusAt(3, 0, 82);
}
document.getElementById('focusPlant').addEventListener('click', focusPlant);
document.querySelectorAll('[data-focus]').forEach(button => {
  button.addEventListener('click', () => {
    const stage = button.dataset.focus;
    document.querySelectorAll('[data-focus]').forEach(b => b.classList.toggle('selected', b === button));
    if (stage === 'ore') focusAt(-29, 1, 26);
    if (stage === 'dry') focusAt(2, 1, 22);
    if (stage === 'calcine') focusAt(14, -1, 22);
    if (stage === 'smelt') focusAt(27, 1, 22);
    if (stage === 'refine') focusAt(37, -1, 20);
    if (stage === 'cast') focusAt(47, 4, 20);
  });
});
document.getElementById('resetView').addEventListener('click', focusPlant);

function exitWalkMode() {
  if (walkControls.isLocked) walkControls.unlock();
  controls.enabled = true;
}
function setCameraPreset(mode) {
  exitWalkMode();
  document.querySelectorAll('.quick-view').forEach(button => button.classList.remove('active'));
  camera.up.set(0, 1, 0);
  controls.minDistance = 13;
  controls.maxDistance = 170;
  if (mode === 'top') {
    camera.up.set(0, 0, -1);
    controls.maxPolarAngle = Math.PI / 2 - 0.002;
    controls.target.set(0, 0, 0);
    camera.position.set(0, 88, 0.01);
  } else {
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.target.set(0, 1, 0);
    if (mode === 'iso') camera.position.set(68, 62, 72);
  }
  controls.update();
  const button = document.getElementById(mode === 'top' ? 'topView' : 'isoView');
  if (button) button.classList.add('active');
}
document.getElementById('topView').addEventListener('click', () => setCameraPreset('top'));
document.getElementById('isoView').addEventListener('click', () => setCameraPreset('iso'));
document.getElementById('walkView').addEventListener('click', () => {
  exitWalkMode();
  camera.up.set(0, 1, 0);
  camera.position.set(-49, 2.25, 17);
  camera.lookAt(-25, 2.0, 1);
  controls.enabled = false;
  try {
    walkControls.lock();
  } catch (error) {
    controls.enabled = true;
    console.warn('First-person mode is unavailable in this browser context.', error);
  }
});
document.getElementById('fullScreen').addEventListener('click', async () => {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  } catch (error) {
    console.warn('Fullscreen is unavailable.', error);
  }
});
document.addEventListener('fullscreenchange', () => {
  document.getElementById('fullScreen').textContent = document.fullscreenElement ? 'EXIT FULLSCREEN' : 'FULLSCREEN';
});
setPlaying(true);

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (playing) elapsed += dt * speed;
  animated.forEach(item => {
    if (item.type === 'drum' && playing) item.obj.rotation.x += dt * item.rate * speed;
    if (item.type === 'belt' && playing) item.texture.offset.y += dt * 0.9 * speed * item.direction;
    if (item.type === 'apron' && playing) item.objects.forEach(roller => roller.rotation.z += dt * 1.7 * speed);
    if (item.type === 'crusherJaw' && playing) {
      const pulse = Math.sin(elapsed * 13) * 0.055;
      item.left.rotation.z = item.baseLeft + pulse;
      item.right.rotation.z = item.baseRight - pulse;
    }
    if (item.type === 'roller' && playing) item.obj.rotation.x -= dt * 1.2 * speed;
    if (item.type === 'rollers' && playing) item.objects.forEach(roller => roller.rotation.x += dt * 1.25 * speed);
    if (item.type === 'vibrate' && playing) item.obj.position.y = 1.55 + Math.sin(elapsed * 18) * 0.045;
    if (item.type === 'truckRoute' && playing) {
      item.progress = (item.progress + dt * item.speed * speed) % 1;
      const position = item.route.getPointAt(item.progress);
      const tangent = item.route.getTangentAt(item.progress).normalize();
      item.obj.position.copy(position);
      item.obj.rotation.y = Math.atan2(tangent.z, -tangent.x);

      // Roll each wheel according to actual truck travel distance.
      // Local +Z is the axle direction; the truck's front points along local -X.
      const travelSpeed = item.route.getLength() * item.speed * speed;
      if (item.wheels) {
        item.wheels.forEach(wheel => {
          wheel.pivot.rotation.z += (travelSpeed / wheel.radius) * dt;
        });
      }

      if (item.bedPivot && item.unloadStart >= 0) {
        const unloading = item.progress >= item.unloadStart && item.progress <= item.unloadEnd;
        const phase = unloading ? (item.progress - item.unloadStart) / (item.unloadEnd - item.unloadStart) : 0;
        item.bedPivot.rotation.z = unloading ? Math.sin(phase * Math.PI) * 0.52 : 0;
      }
    }
    if (item.type === 'hot') item.obj.material.emissiveIntensity = playing ? 2.6 + Math.sin(elapsed * 7) * 0.75 : 1.7;
    if (item.type === 'pulse') item.obj.material.emissiveIntensity = playing ? 2.3 + Math.sin(elapsed * 8) * 0.9 : 1.3;
    if (item.type === 'converter' && playing) item.obj.rotation.z = -0.16 + Math.sin(elapsed * 0.7) * 0.06;
    if (item.type === 'mold' && playing) item.obj.position.x = item.baseX + Math.sin(elapsed * 0.8) * 0.08;
    if (item.type === 'smoke') {
      item.obj.position.y = 10.0 + ((elapsed * 0.55 + item.phase) % 5.0);
      item.obj.material.opacity = 0.1 + 0.08 * Math.sin(elapsed * 2 + item.phase);
    }
  });
  flowParticles.forEach(p => {
    const t = (elapsed * p.speed + p.offset) % 1;
    p.mesh.position.copy(p.curve.getPointAt(t));
    p.mesh.scale.setScalar(playing ? 1 : 0.78);
  });
  if (walkMode) {
    const walkSpeed = dt * (walkKeys.sprint ? 13 : 7);
    if (walkKeys.forward) walkControls.moveForward(walkSpeed);
    if (walkKeys.backward) walkControls.moveForward(-walkSpeed);
    if (walkKeys.left) walkControls.moveRight(-walkSpeed);
    if (walkKeys.right) walkControls.moveRight(walkSpeed);
    camera.position.y = 2.25;
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -76, 76);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -46, 46);
  } else {
    controls.update();
  }
  renderer.render(scene, camera);
}
function resize() {
  const width = Math.max(1, host.clientWidth);
  const height = Math.max(1, host.clientHeight);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}
window.addEventListener('resize', resize);
resize();
document.getElementById('loading').classList.add('hidden');
animate();
