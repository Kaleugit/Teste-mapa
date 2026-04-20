// game.js — Loop principal, câmera, input, personagem, raycaster
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import {
  buildWorld, MAP, MAP_SIZE, WALKABLE, getTileHeight, TILE,
  INTERIOR_MAP, INTERIOR_COLS, INTERIOR_ROWS, INTERIOR_WALKABLE, INTERIOR_TILE,
  INTERIOR_UPPER_MAP, INTERIOR_UPPER_COLS, INTERIOR_UPPER_ROWS, INTERIOR_UPPER_WALKABLE, INTERIOR_UPPER_TILE,
  buildInterior, buildInteriorUpper, DOOR_POS, INTERIOR_SPAWN, INTERIOR_UPPER_SPAWN, VILLAGE_SPAWN,
  INTERIOR2_MAP, INTERIOR2_COLS, INTERIOR2_ROWS, INTERIOR2_WALKABLE, INTERIOR2_TILE,
  INTERIOR2_UPPER_MAP, INTERIOR2_UPPER_COLS, INTERIOR2_UPPER_ROWS, INTERIOR2_UPPER_WALKABLE, INTERIOR2_UPPER_TILE,
  buildInterior2, buildInterior2Upper,
  DOOR_POS_H2, INTERIOR2_SPAWN, INTERIOR2_UPPER_SPAWN, VILLAGE_SPAWN_H2,
  INTERIOR3_GROUND_MAP, INTERIOR3_GROUND_COLS, INTERIOR3_GROUND_ROWS, INTERIOR3_GROUND_WALKABLE, INTERIOR3_GROUND_TILE,
  INTERIOR3_UPPER_MAP, INTERIOR3_UPPER_COLS, INTERIOR3_UPPER_ROWS, INTERIOR3_UPPER_WALKABLE, INTERIOR3_UPPER_TILE,
  buildInterior3Ground, buildInterior3Upper,
  DOOR_POS_H3, INTERIOR3_GROUND_SPAWN, INTERIOR3_UPPER_SPAWN, VILLAGE_SPAWN_H3,
  isWaterTile, findFishingSpot,
} from './world.js';
import { findPath } from './pathfinding.js';

// --- Scene setup ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

// --- Scene state ---
let currentScene = 'village';
let transitioning = false;

// --- Camera (Orthographic Isometric) ---
const frustumSize = 12;
const aspect = window.innerWidth / window.innerHeight;
const camera = new THREE.OrthographicCamera(
  -frustumSize * aspect / 2, frustumSize * aspect / 2,
  frustumSize / 2, -frustumSize / 2,
  0.1, 100,
);

const isoDist = 20;
const isoAngleH = Math.PI / 4;
const isoAngleV = Math.atan(1 / Math.sqrt(2));
camera.position.set(
  isoDist * Math.cos(isoAngleV) * Math.sin(isoAngleH),
  isoDist * Math.sin(isoAngleV),
  isoDist * Math.cos(isoAngleV) * Math.cos(isoAngleH),
);
camera.lookAt(0, 0, 0);

let zoomLevel = frustumSize;
const ZOOM_MIN = 3;
const ZOOM_MAX = 25;

// --- Renderer ---
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

// --- Post-processing ---
const composer = new EffectComposer(renderer);
composer.setPixelRatio(window.devicePixelRatio);
composer.setSize(window.innerWidth, window.innerHeight);
composer.addPass(new RenderPass(scene, camera));

const fxaaPass = new ShaderPass(FXAAShader);
fxaaPass.uniforms['resolution'].value.set(
  1 / (window.innerWidth * window.devicePixelRatio),
  1 / (window.innerHeight * window.devicePixelRatio),
);
composer.addPass(fxaaPass);

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0xffffff, 2.0);
scene.add(ambientLight);

const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(10, 20, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -20;
sun.shadow.camera.right = 20;
sun.shadow.camera.top = 20;
sun.shadow.camera.bottom = -20;
sun.shadow.camera.near = 0.1;
sun.shadow.camera.far = 50;
sun.shadow.bias = -0.001;
scene.add(sun);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x88bb66, 1.0);
scene.add(hemiLight);

// Kitchen-only ambient (layer 1): bright white, affects only meshes tagged with layer 1
const kitchenAmbient = new THREE.HemisphereLight(0xffffff, 0xffffff, 4.0);
kitchenAmbient.layers.set(1);
kitchenAmbient.visible = false;
scene.add(kitchenAmbient);


// --- World groups ---
const villageGroup = new THREE.Group();
const interiorGroup = new THREE.Group();
const interiorUpperGroup = new THREE.Group();
const interior2Group = new THREE.Group();
const interior2UpperGroup = new THREE.Group();
const interior3GroundGroup = new THREE.Group();
const interior3UpperGroup = new THREE.Group();
scene.add(villageGroup);
scene.add(interiorGroup);
scene.add(interiorUpperGroup);
scene.add(interior2Group);
scene.add(interior2UpperGroup);
scene.add(interior3GroundGroup);
scene.add(interior3UpperGroup);
interiorGroup.visible = false;
interiorUpperGroup.visible = false;
interior2Group.visible = false;
interior2UpperGroup.visible = false;
interior3GroundGroup.visible = false;
interior3UpperGroup.visible = false;

const { waterMeshes } = buildWorld(villageGroup);
buildInterior(interiorGroup);
buildInteriorUpper(interiorUpperGroup);
buildInterior2(interior2Group);
buildInterior2Upper(interior2UpperGroup);
buildInterior3Ground(interior3GroundGroup);
buildInterior3Upper(interior3UpperGroup);

// ==== Furniture obstacle detection (tile-based blocking) ====
// Traverses a scene group and marks tiles whose centers fall inside any
// non-flat, non-ceiling, non-wall mesh AABB. Walls and floor-level meshes
// are skipped so they don't over-block.
function computeFurnitureObstacles(group, cols, rows) {
  group.updateMatrixWorld(true);
  const blocked = new Set();
  const bbox = new THREE.Box3();

  group.traverse(obj => {
    if (!obj.isMesh) return;
    const gp = obj.geometry?.parameters;
    if (!gp) return;
    // Skip very thin XZ meshes (curtains, plates, screens)
    if (gp.width !== undefined && gp.depth !== undefined) {
      const minXZ = Math.min(gp.width, gp.depth);
      if (minXZ < 0.035) return;
    }
    // Skip regular wall tiles (exact 1×0.5×1)
    if (gp.width === 1 && gp.height === 0.5 && gp.depth === 1) return;
    // Skip wall/floor trims by trademark dimensions
    if (gp.width === 1.01 && gp.height === 0.03) return;
    if (gp.width === 1.02 && gp.height === 0.03) return;
    // Skip ceiling-mounted items (lamps, beams)
    if (obj.position.y > 0.55) return;

    bbox.setFromObject(obj);
    if (!isFinite(bbox.min.x) || !isFinite(bbox.max.x)) return;
    // Skip floor-level items (rugs, score lines, floor plates)
    if (bbox.max.y < 0.28) return;

    const xMin = Math.max(0, Math.floor(bbox.min.x));
    const xMax = Math.min(cols - 1, Math.ceil(bbox.max.x));
    const zMin = Math.max(0, Math.floor(bbox.min.z));
    const zMax = Math.min(rows - 1, Math.ceil(bbox.max.z));

    for (let tz = zMin; tz <= zMax; tz++) {
      for (let tx = xMin; tx <= xMax; tx++) {
        // Block tile if mesh AABB overlaps its square by > 0.2 units in both axes
        const ox = Math.min(bbox.max.x, tx + 0.5) - Math.max(bbox.min.x, tx - 0.5);
        const oz = Math.min(bbox.max.z, tz + 0.5) - Math.max(bbox.min.z, tz - 0.5);
        if (ox > 0.2 && oz > 0.2) {
          blocked.add(`${tx},${tz}`);
        }
      }
    }
  });
  return blocked;
}

function removeExemptTiles(blocked, map, exemptTypes) {
  for (let z = 0; z < map.length; z++) {
    for (let x = 0; x < map[0].length; x++) {
      if (exemptTypes.has(map[z][x])) {
        blocked.delete(`${x},${z}`);
      }
    }
  }
}

const sceneObstacles = {};

sceneObstacles.house1 = computeFurnitureObstacles(interiorGroup, INTERIOR_COLS, INTERIOR_ROWS);
removeExemptTiles(sceneObstacles.house1, INTERIOR_MAP,
  new Set([INTERIOR_TILE.EXIT, INTERIOR_TILE.STAIRS_UP]));

sceneObstacles.house1_upper = computeFurnitureObstacles(interiorUpperGroup, INTERIOR_UPPER_COLS, INTERIOR_UPPER_ROWS);
removeExemptTiles(sceneObstacles.house1_upper, INTERIOR_UPPER_MAP,
  new Set([INTERIOR_UPPER_TILE.STAIRS_DOWN]));

sceneObstacles.house2_ground = computeFurnitureObstacles(interior2Group, INTERIOR2_COLS, INTERIOR2_ROWS);
removeExemptTiles(sceneObstacles.house2_ground, INTERIOR2_MAP,
  new Set([INTERIOR2_TILE.EXIT, INTERIOR2_TILE.STAIRS_UP]));
// Manual blocks: outside-the-room side of inner dividing walls
['1,4', '7,3', '8,3'].forEach(k => sceneObstacles.house2_ground.add(k));

sceneObstacles.house2_upper = computeFurnitureObstacles(interior2UpperGroup, INTERIOR2_UPPER_COLS, INTERIOR2_UPPER_ROWS);
removeExemptTiles(sceneObstacles.house2_upper, INTERIOR2_UPPER_MAP,
  new Set([INTERIOR2_UPPER_TILE.STAIRS_DOWN]));

sceneObstacles.house3_ground = computeFurnitureObstacles(interior3GroundGroup, INTERIOR3_GROUND_COLS, INTERIOR3_GROUND_ROWS);
removeExemptTiles(sceneObstacles.house3_ground, INTERIOR3_GROUND_MAP,
  new Set([INTERIOR3_GROUND_TILE.EXIT, INTERIOR3_GROUND_TILE.STAIRS_UP]));

sceneObstacles.house3_upper = computeFurnitureObstacles(interior3UpperGroup, INTERIOR3_UPPER_COLS, INTERIOR3_UPPER_ROWS);
removeExemptTiles(sceneObstacles.house3_upper, INTERIOR3_UPPER_MAP,
  new Set([INTERIOR3_UPPER_TILE.STAIRS_DOWN]));

// Ensure spawn tiles are never blocked
sceneObstacles.house1.delete(`${INTERIOR_SPAWN.x},${INTERIOR_SPAWN.z}`);
sceneObstacles.house1_upper.delete(`${INTERIOR_UPPER_SPAWN.x},${INTERIOR_UPPER_SPAWN.z}`);
sceneObstacles.house2_ground.delete(`${INTERIOR2_SPAWN.x},${INTERIOR2_SPAWN.z}`);
sceneObstacles.house2_upper.delete(`${INTERIOR2_UPPER_SPAWN.x},${INTERIOR2_UPPER_SPAWN.z}`);
sceneObstacles.house3_ground.delete(`${INTERIOR3_GROUND_SPAWN.x},${INTERIOR3_GROUND_SPAWN.z}`);
sceneObstacles.house3_upper.delete(`${INTERIOR3_UPPER_SPAWN.x},${INTERIOR3_UPPER_SPAWN.z}`);

// --- Debug grid overlay (toggle with G key) ---
const gridGroup = new THREE.Group();
gridGroup.visible = false;
villageGroup.add(gridGroup);
{
  const S = MAP_SIZE;
  const gridMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 });
  for (let i = 0; i <= S; i++) {
    const hGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.5, 0.35, i - 0.5),
      new THREE.Vector3(S - 0.5, 0.35, i - 0.5),
    ]);
    gridGroup.add(new THREE.Line(hGeo, gridMat));
    const vGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(i - 0.5, 0.35, -0.5),
      new THREE.Vector3(i - 0.5, 0.35, S - 0.5),
    ]);
    gridGroup.add(new THREE.Line(vGeo, gridMat));
  }
  // Label every tile with x,z coordinates
  for (let z = 0; z < S; z++) {
    for (let x = 0; x < S; x++) {
      if (MAP[z][x] === 11 || MAP[z][x] === 12) continue;
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 32;
      const cx = c.getContext('2d');
      cx.fillStyle = '#fff';
      cx.font = 'bold 14px monospace';
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillText(`${x},${z}`, 32, 16);
      const tex = new THREE.CanvasTexture(c);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.6 });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(0.7, 0.35, 1);
      sprite.position.set(x, 0.5, z);
      gridGroup.add(sprite);
    }
  }
  // House labels (follow same grid toggle)
  const houseLabels = [
    { tile: TILE.HOUSE, name: 'house1' },
    { tile: TILE.HOUSE2, name: 'house2' },
    { tile: TILE.HOUSE3, name: 'house3' },
  ];
  for (const { tile, name } of houseLabels) {
    for (let z = 0; z < S; z++) {
      for (let x = 0; x < S; x++) {
        if (MAP[z][x] !== tile) continue;
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 64;
        const cx = c.getContext('2d');
        cx.fillStyle = 'rgba(0,0,0,0.75)';
        cx.fillRect(0, 0, c.width, c.height);
        cx.strokeStyle = '#ffcc33';
        cx.lineWidth = 3;
        cx.strokeRect(1.5, 1.5, c.width - 3, c.height - 3);
        cx.fillStyle = '#ffcc33';
        cx.font = 'bold 36px monospace';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText(name, c.width / 2, c.height / 2);
        const tex = new THREE.CanvasTexture(c);
        const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
        const sprite = new THREE.Sprite(mat);
        sprite.scale.set(2.2, 0.55, 1);
        sprite.position.set(x, 4.2, z);
        sprite.renderOrder = 999;
        gridGroup.add(sprite);
      }
    }
  }
}
function toggleGrid() {
  gridGroup.visible = !gridGroup.visible;
  document.getElementById('grid-toggle').classList.toggle('active', gridGroup.visible);
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'g' || e.key === 'G') toggleGrid();
});
window.addEventListener('toggle-grid', toggleGrid);

const WALK_SPEED = 3;

// --- Fishing system ---
const FISH_TYPES = [
  { name: 'Sardinha', emoji: '>', color: 0xaabbcc, minW: 0.1, maxW: 0.3 },
  { name: 'Tilapia', emoji: '>', color: 0x88aa66, minW: 0.3, maxW: 0.8 },
  { name: 'Truta', emoji: '>', color: 0xcc8866, minW: 0.5, maxW: 1.5 },
  { name: 'Carpa', emoji: '>', color: 0xddaa44, minW: 1.0, maxW: 3.0 },
  { name: 'Dourado', emoji: '>', color: 0xffcc33, minW: 2.0, maxW: 5.0 },
  { name: 'Peixe-espada', emoji: '>', color: 0x6688bb, minW: 3.0, maxW: 8.0 },
  { name: 'Peixe Lendario!', emoji: '>', color: 0xff44ff, minW: 8.0, maxW: 15.0 },
];
const FISH_WEIGHTS = [0.30, 0.25, 0.18, 0.12, 0.08, 0.05, 0.02]; // probability weights

let fishingState = 'idle'; // idle, walking, casting, waiting, bite, caught
let fishingTarget = null; // {waterX, waterZ, spotX, spotZ}
let fishingTimer = 0;
let caughtFish = null;
let fishCount = 0;

// Fishing rod visual
const rodGroup = new THREE.Group();
// Rod pole
const rodPole = new THREE.Mesh(
  new THREE.CylinderGeometry(0.005, 0.008, 0.5, 4),
  new THREE.MeshLambertMaterial({ color: 0x6B4226, flatShading: true }),
);
rodPole.position.set(0.15, 0.45, 0.1);
rodPole.rotation.x = -0.5;
rodPole.rotation.z = 0.2;
rodGroup.add(rodPole);
// Rod tip
const rodTip = new THREE.Mesh(
  new THREE.CylinderGeometry(0.002, 0.005, 0.15, 4),
  new THREE.MeshLambertMaterial({ color: 0x8B6B4A, flatShading: true }),
);
rodTip.position.set(0.2, 0.65, 0.2);
rodTip.rotation.x = -0.4;
rodTip.rotation.z = 0.2;
rodGroup.add(rodTip);
rodGroup.visible = false;
// Will be added to character later

// Bobber (in water, separate from character)
const bobberGroup = new THREE.Group();
const bobberBody = new THREE.Mesh(
  new THREE.CylinderGeometry(0.015, 0.02, 0.04, 6),
  new THREE.MeshLambertMaterial({ color: 0xff3333, flatShading: true }),
);
bobberBody.position.y = 0.02;
bobberGroup.add(bobberBody);
const bobberTop = new THREE.Mesh(
  new THREE.CylinderGeometry(0.003, 0.003, 0.03, 4),
  new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }),
);
bobberTop.position.y = 0.045;
bobberGroup.add(bobberTop);
bobberGroup.visible = false;
scene.add(bobberGroup);

// Fishing line (from rod tip to bobber)
const lineGeo = new THREE.BufferGeometry();
const linePositions = new Float32Array(6);
lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
const lineMat = new THREE.LineBasicMaterial({ color: 0xcccccc });
const fishingLine = new THREE.Line(lineGeo, lineMat);
fishingLine.visible = false;
scene.add(fishingLine);

// Splash particles
const splashParticles = [];
function spawnSplash(wx, wz) {
  for (let i = 0; i < 6; i++) {
    const splash = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.015, 0),
      new THREE.MeshBasicMaterial({ color: 0xaaddff, transparent: true, opacity: 0.8 }),
    );
    splash.position.set(wx, 0.15, wz);
    splash.userData.vx = (Math.random() - 0.5) * 0.8;
    splash.userData.vy = 0.8 + Math.random() * 0.5;
    splash.userData.vz = (Math.random() - 0.5) * 0.8;
    splash.userData.life = 0.5 + Math.random() * 0.3;
    scene.add(splash);
    splashParticles.push(splash);
  }
}

function updateSplash(delta) {
  for (let i = splashParticles.length - 1; i >= 0; i--) {
    const s = splashParticles[i];
    s.userData.life -= delta;
    if (s.userData.life <= 0) {
      scene.remove(s);
      splashParticles.splice(i, 1);
      continue;
    }
    s.position.x += s.userData.vx * delta;
    s.position.y += s.userData.vy * delta;
    s.position.z += s.userData.vz * delta;
    s.userData.vy -= 2.5 * delta; // gravity
    s.material.opacity = Math.max(0, s.userData.life);
  }
}

function pickFish() {
  let r = Math.random();
  for (let i = 0; i < FISH_WEIGHTS.length; i++) {
    r -= FISH_WEIGHTS[i];
    if (r <= 0) {
      const f = FISH_TYPES[i];
      const w = f.minW + Math.random() * (f.maxW - f.minW);
      return { name: f.name, weight: w.toFixed(1), color: f.color };
    }
  }
  return { name: 'Sardinha', weight: '0.2', color: 0xaabbcc };
}

function startFishing(waterX, waterZ, spotX, spotZ) {
  fishingTarget = { waterX, waterZ, spotX, spotZ };
  fishingState = 'walking';
}

function showFishNotification(fish) {
  const el = document.getElementById('fish-notification');
  document.getElementById('fish-name').textContent = fish.name;
  document.getElementById('fish-weight').textContent = `${fish.weight} kg`;
  el.classList.add('show');
  fishCount++;
}

document.getElementById('fish-notification').addEventListener('click', () => {
  document.getElementById('fish-notification').classList.remove('show');
  fishingState = 'idle';
  fishingTarget = null;
  rodGroup.visible = false;
  bobberGroup.visible = false;
  fishingLine.visible = false;
});

// --- Ground plane for raycasting ---
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.2);

// --- Character ---
const character = createCharacter();
const startX = 12;
const startZ = 16;
character.position.set(startX, getTileHeight(startX, startZ), startZ);
scene.add(character);

// Camera target (follows character with lerp)
const cameraTarget = new THREE.Vector3().copy(character.position);

function createCharacter() {
  const group = new THREE.Group();
  const skin = 0xffcc99;
  const mat = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });

  // ---- SHOES ----
  const shoeColor = 0x222222;
  const soleColor = 0x444444;
  for (const side of [-1, 1]) {
    // Sole
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.13), mat(soleColor));
    sole.position.set(side * 0.06, 0.012, 0.01);
    sole.castShadow = true;
    sole.name = side === -1 ? 'leftShoe' : 'rightShoe';
    group.add(sole);
    // Upper shoe
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.04, 0.11), mat(shoeColor));
    upper.position.set(side * 0.06, 0.04, 0.005);
    upper.castShadow = true;
    upper.name = side === -1 ? 'leftShoeUp' : 'rightShoeUp';
    group.add(upper);
    // Toe cap (slightly lighter)
    const toe = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.03), mat(0x333333));
    toe.position.set(side * 0.06, 0.035, 0.06);
    toe.name = side === -1 ? 'leftToe' : 'rightToe';
    group.add(toe);
    // Lace detail
    const lace = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.005, 0.04), mat(0xeeeeee));
    lace.position.set(side * 0.06, 0.06, 0.01);
    lace.name = side === -1 ? 'leftLace' : 'rightLace';
    group.add(lace);
  }

  // ---- LEGS (jeans) ----
  const jeansColor = 0x3a5585;
  const legGeo = new THREE.BoxGeometry(0.08, 0.16, 0.09);
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(legGeo, mat(jeansColor));
    leg.position.set(side * 0.06, 0.14, 0);
    leg.castShadow = true;
    leg.name = side === -1 ? 'leftLeg' : 'rightLeg';
    group.add(leg);
  }
  // Belt
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.02, 0.16), mat(0x553322));
  belt.position.y = 0.225;
  group.add(belt);
  // Belt buckle
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.01), mat(0xccaa44));
  buckle.position.set(0, 0.225, 0.08);
  group.add(buckle);

  // ---- TORSO (t-shirt with details) ----
  // Main shirt
  const shirtColor = 0x3377bb;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.15), mat(shirtColor));
  torso.position.y = 0.34;
  torso.castShadow = true;
  group.add(torso);
  // Collar (V-neck)
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.02), mat(0x2a6099));
  collar.position.set(0, 0.45, 0.075);
  group.add(collar);
  // Shirt stripe (horizontal)
  const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.155), mat(0x55aadd));
  stripe1.position.y = 0.35;
  group.add(stripe1);
  const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.015, 0.155), mat(0xffffff));
  stripe2.position.y = 0.32;
  group.add(stripe2);
  // Pocket (small square on chest)
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.005), mat(0x2a6099));
  pocket.position.set(-0.05, 0.38, 0.078);
  group.add(pocket);
  // Pocket top line
  const pocketLine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.004, 0.005), mat(0x55aadd));
  pocketLine.position.set(-0.05, 0.4, 0.079);
  group.add(pocketLine);

  // ---- SLEEVES (short sleeves) ----
  for (const side of [-1, 1]) {
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), mat(shirtColor));
    sleeve.position.set(side * 0.14, 0.4, 0);
    sleeve.castShadow = true;
    group.add(sleeve);
    // Sleeve hem
    const hem = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.015, 0.082), mat(0x2a6099));
    hem.position.set(side * 0.14, 0.36, 0);
    group.add(hem);
  }

  // ---- ARMS (skin, below sleeves) ----
  const armGeo = new THREE.BoxGeometry(0.06, 0.15, 0.06);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(armGeo, mat(skin));
    arm.position.set(side * 0.14, 0.28, 0);
    arm.castShadow = true;
    arm.name = side === -1 ? 'leftArm' : 'rightArm';
    group.add(arm);
  }

  // ---- HANDS ----
  for (const side of [-1, 1]) {
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.05), mat(skin));
    hand.position.set(side * 0.14, 0.2, 0);
    hand.name = side === -1 ? 'leftHand' : 'rightHand';
    group.add(hand);
  }

  // ---- NECK ----
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.08), mat(skin));
  neck.position.y = 0.47;
  group.add(neck);

  // ---- HEAD ----
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), mat(skin));
  head.position.y = 0.58;
  head.castShadow = true;
  group.add(head);

  // ---- CAP ----
  const hairColor = 0x3a2216;
  const capColor = 0xcc2222;
  const capTop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.22), mat(capColor));
  capTop.position.y = 0.71;
  capTop.castShadow = true;
  group.add(capTop);
  // Cap brim
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.1), mat(capColor));
  brim.position.set(0, 0.68, 0.13);
  brim.castShadow = true;
  group.add(brim);
  // Cap logo (small white square)
  const logo = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.005), mat(0xffffff));
  logo.position.set(0, 0.71, 0.115);
  group.add(logo);
  // Cap button on top
  const capBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.015, 6),
    mat(0xaa1111),
  );
  capBtn.position.y = 0.745;
  group.add(capBtn);

  // ---- FACE DETAILS ----
  // Eyes (with whites and pupils)
  for (const side of [-1, 1]) {
    // Eye white
    const eyeWhite = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 0.01), mat(0xffffff));
    eyeWhite.position.set(side * 0.055, 0.6, 0.1);
    group.add(eyeWhite);
    // Pupil
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.012), mat(0x2a1a0a));
    pupil.position.set(side * 0.055, 0.6, 0.105);
    group.add(pupil);
    // Eye glint
    const glint = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.008, 0.005),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    );
    glint.position.set(side * 0.045, 0.61, 0.112);
    group.add(glint);
    // Eyebrow
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.01), mat(hairColor));
    brow.position.set(side * 0.055, 0.625, 0.1);
    brow.rotation.z = side * -0.1;
    group.add(brow);
  }
  // Nose
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), mat(0xeebb88));
  nose.position.set(0, 0.57, 0.11);
  group.add(nose);
  // Mouth (smile)
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.01), mat(0xcc7766));
  mouth.position.set(0, 0.535, 0.1);
  group.add(mouth);
  // Ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.03), mat(skin));
    ear.position.set(side * 0.11, 0.58, 0);
    group.add(ear);
  }

  // ---- WATCH (left wrist) ----
  const watchBand = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.02, 0.065), mat(0x333333));
  watchBand.position.set(-0.14, 0.215, 0);
  group.add(watchBand);
  const watchFace = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 0.035), mat(0x222222));
  watchFace.position.set(-0.14, 0.225, 0);
  group.add(watchFace);
  const watchScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.005, 0.025),
    new THREE.MeshBasicMaterial({ color: 0x44ddaa }),
  );
  watchScreen.position.set(-0.14, 0.238, 0);
  group.add(watchScreen);

  // Fishing rod (attached to character, toggled visible)
  group.add(rodGroup);

  return group;
}

// --- Path highlight ---
let highlightMesh = null;
function createHighlight() {
  const geo = new THREE.BoxGeometry(0.9, 0.05, 0.9);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffff00,
    transparent: true,
    opacity: 0.4,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.25;
  mesh.visible = false;
  scene.add(mesh);
  return mesh;
}
highlightMesh = createHighlight();

// --- Movement state ---
let currentPath = [];
let pathIndex = 0;
let isMoving = false;

// --- Fade transition ---
const fadeOverlay = document.getElementById('fade-overlay');

function fadeOut() {
  return new Promise(resolve => {
    fadeOverlay.classList.add('active');
    setTimeout(resolve, 600);
  });
}

function fadeIn() {
  return new Promise(resolve => {
    fadeOverlay.classList.remove('active');
    setTimeout(resolve, 600);
  });
}

function hideAllInteriors() {
  interiorGroup.visible = false;
  interiorUpperGroup.visible = false;
  interior2Group.visible = false;
  interior2UpperGroup.visible = false;
  interior3GroundGroup.visible = false;
  interior3UpperGroup.visible = false;
}

async function enterHouse(houseId) {
  if (transitioning) return;
  transitioning = true;
  currentPath = [];
  isMoving = false;
  highlightMesh.visible = false;

  await fadeOut();

  // house2 / house3 enter their ground floor scene
  if (houseId === 'house2') currentScene = 'house2_ground';
  else if (houseId === 'house3') currentScene = 'house3_ground';
  else currentScene = houseId;
  villageGroup.visible = false;
  hideAllInteriors();
  if (houseId === 'house1') interiorGroup.visible = true;
  else if (houseId === 'house2') interior2Group.visible = true;
  else if (houseId === 'house3') interior3GroundGroup.visible = true;
  sun.visible = false;
  hemiLight.visible = false;
  kitchenAmbient.visible = true;
  ambientLight.intensity = 2.5;

  let spawn;
  if (houseId === 'house2') spawn = INTERIOR2_SPAWN;
  else if (houseId === 'house3') spawn = INTERIOR3_GROUND_SPAWN;
  else spawn = INTERIOR_SPAWN;
  character.position.set(spawn.x, 0.25, spawn.z);
  cameraTarget.set(spawn.x, 0.25, spawn.z);

  zoomLevel = 6;
  updateCameraFrustum();

  await fadeIn();
  transitioning = false;
}

async function exitHouse() {
  if (transitioning) return;
  const fromScene = currentScene;
  transitioning = true;
  currentPath = [];
  isMoving = false;
  highlightMesh.visible = false;

  await fadeOut();

  currentScene = 'village';
  villageGroup.visible = true;
  hideAllInteriors();
  sun.visible = true;
  hemiLight.visible = true;
  kitchenAmbient.visible = false;
  ambientLight.intensity = 2.0;

  let spawn;
  if (fromScene === 'house2_ground' || fromScene === 'house2_upper') spawn = VILLAGE_SPAWN_H2;
  else if (fromScene === 'house3_ground' || fromScene === 'house3_upper') spawn = VILLAGE_SPAWN_H3;
  else spawn = VILLAGE_SPAWN;
  const sx = spawn.x;
  const sz = spawn.z;
  character.position.set(sx, getTileHeight(sx, sz), sz);
  cameraTarget.set(sx, getTileHeight(sx, sz), sz);

  zoomLevel = 12;
  updateCameraFrustum();

  await fadeIn();
  transitioning = false;
}

async function goToFloor(targetScene) {
  if (transitioning) return;
  transitioning = true;
  currentPath = [];
  isMoving = false;
  highlightMesh.visible = false;

  await fadeOut();

  currentScene = targetScene;
  hideAllInteriors();
  if (targetScene === 'house1') interiorGroup.visible = true;
  else if (targetScene === 'house1_upper') interiorUpperGroup.visible = true;
  else if (targetScene === 'house2_ground') interior2Group.visible = true;
  else if (targetScene === 'house2_upper') interior2UpperGroup.visible = true;
  else if (targetScene === 'house3_ground') interior3GroundGroup.visible = true;
  else if (targetScene === 'house3_upper') interior3UpperGroup.visible = true;

  // Stairs emerge one tile south of the stairs position
  let spawn;
  if (targetScene === 'house1_upper') spawn = INTERIOR_UPPER_SPAWN;
  else if (targetScene === 'house1') spawn = { x: 2, z: 4 };
  else if (targetScene === 'house2_upper') spawn = INTERIOR2_UPPER_SPAWN;
  else if (targetScene === 'house3_upper') spawn = INTERIOR3_UPPER_SPAWN;
  else spawn = { x: 2, z: 2 };
  character.position.set(spawn.x, 0.25, spawn.z);
  cameraTarget.set(spawn.x, 0.25, spawn.z);

  await fadeIn();
  transitioning = false;
}

// --- Raycaster ---
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener('click', (event) => {
  if (transitioning) return;

  // Catch fish on click during bite
  if (fishingState === 'bite') {
    fishingState = 'caught';
    caughtFish = pickFish();
    spawnSplash(fishingTarget.waterX, fishingTarget.waterZ);
    spawnSplash(fishingTarget.waterX, fishingTarget.waterZ);
    bobberGroup.visible = false;
    fishingLine.visible = false;
    showFishNotification(caughtFish);
    rodGroup.visible = false;
    return;
  }

  // Ignore clicks during caught state (notification handles it)
  if (fishingState === 'caught') return;

  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);

  const intersection = new THREE.Vector3();
  raycaster.ray.intersectPlane(groundPlane, intersection);

  if (intersection) {
    const tileX = Math.round(intersection.x);
    const tileZ = Math.round(intersection.z);

    let map, cols, rows, walkable;
    if (currentScene === 'village') {
      map = MAP; cols = MAP_SIZE; rows = MAP_SIZE; walkable = WALKABLE;
    } else if (currentScene === 'house1_upper') {
      map = INTERIOR_UPPER_MAP; cols = INTERIOR_UPPER_COLS; rows = INTERIOR_UPPER_ROWS; walkable = INTERIOR_UPPER_WALKABLE;
    } else if (currentScene === 'house2_ground') {
      map = INTERIOR2_MAP; cols = INTERIOR2_COLS; rows = INTERIOR2_ROWS; walkable = INTERIOR2_WALKABLE;
    } else if (currentScene === 'house2_upper') {
      map = INTERIOR2_UPPER_MAP; cols = INTERIOR2_UPPER_COLS; rows = INTERIOR2_UPPER_ROWS; walkable = INTERIOR2_UPPER_WALKABLE;
    } else if (currentScene === 'house3_ground') {
      map = INTERIOR3_GROUND_MAP; cols = INTERIOR3_GROUND_COLS; rows = INTERIOR3_GROUND_ROWS; walkable = INTERIOR3_GROUND_WALKABLE;
    } else if (currentScene === 'house3_upper') {
      map = INTERIOR3_UPPER_MAP; cols = INTERIOR3_UPPER_COLS; rows = INTERIOR3_UPPER_ROWS; walkable = INTERIOR3_UPPER_WALKABLE;
    } else {
      map = INTERIOR_MAP; cols = INTERIOR_COLS; rows = INTERIOR_ROWS; walkable = INTERIOR_WALKABLE;
    }

    // Cancel fishing if clicking elsewhere while fishing
    if (fishingState === 'waiting' || fishingState === 'casting') {
      fishingState = 'idle';
      fishingTarget = null;
      rodGroup.visible = false;
      bobberGroup.visible = false;
      fishingLine.visible = false;
    }

    // Click on water tile → start fishing
    if (currentScene === 'village' && isWaterTile(tileX, tileZ)) {
      const spot = findFishingSpot(tileX, tileZ);
      if (spot) {
        const charX = Math.round(character.position.x);
        const charZ = Math.round(character.position.z);
        const path = findPath(MAP, { x: charX, z: charZ }, { x: spot.x, z: spot.z }, WALKABLE);
        if (path.length > 0) {
          currentPath = path.length > 1 ? path : [];
          pathIndex = 1;
          isMoving = path.length > 1;
          startFishing(tileX, tileZ, spot.x, spot.z);
          highlightMesh.position.set(spot.x, 0.25, spot.z);
          highlightMesh.visible = true;
        }
      }
      return;
    }

    if (tileX >= 0 && tileX < cols && tileZ >= 0 && tileZ < rows) {
      const charX = Math.round(character.position.x);
      const charZ = Math.round(character.position.z);

      let targetX = tileX;
      let targetZ = tileZ;

      const obstacles = sceneObstacles[currentScene] || null;
      const path = findPath(map, { x: charX, z: charZ }, { x: targetX, z: targetZ }, walkable, obstacles);

      if (path.length > 1) {
        currentPath = path;
        pathIndex = 1;
        isMoving = true;
        highlightMesh.position.set(targetX, 0.25, targetZ);
        highlightMesh.visible = true;
      }
    }
  }
});

// --- Zoom ---
renderer.domElement.addEventListener('wheel', (event) => {
  event.preventDefault();
  zoomLevel += event.deltaY * 0.05;
  zoomLevel = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoomLevel));
  updateCameraFrustum();
}, { passive: false });

function updateCameraFrustum() {
  const a = window.innerWidth / window.innerHeight;
  camera.left = -zoomLevel * a / 2;
  camera.right = zoomLevel * a / 2;
  camera.top = zoomLevel / 2;
  camera.bottom = -zoomLevel / 2;
  camera.updateProjectionMatrix();
}

// --- Resize ---
window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  composer.setPixelRatio(window.devicePixelRatio);
  composer.setSize(window.innerWidth, window.innerHeight);
  fxaaPass.uniforms['resolution'].value.set(
    1 / (window.innerWidth * window.devicePixelRatio),
    1 / (window.innerHeight * window.devicePixelRatio),
  );
  updateCameraFrustum();
});

// --- Animation loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  const time = clock.getElapsedTime();

  // Move character along path
  const moveSpeed = WALK_SPEED;

  if (isMoving && pathIndex < currentPath.length) {
    const target = currentPath[pathIndex];
    const targetY = currentScene === 'village'
      ? getTileHeight(target.x, target.z)
      : 0.25;
    const targetPos = new THREE.Vector3(target.x, targetY, target.z);

    const dir = new THREE.Vector3().subVectors(targetPos, character.position);
    const dist = dir.length();

    if (dist < 0.05) {
      character.position.copy(targetPos);
      pathIndex++;
      if (pathIndex >= currentPath.length) {
        isMoving = false;
        highlightMesh.visible = false;

        // Check if arrived at door/exit or motorcycle
        const tx = Math.round(character.position.x);
        const tz = Math.round(character.position.z);

        if (currentScene === 'village') {
          // Check fishing arrival
          if (fishingState === 'walking' && fishingTarget &&
            tx === fishingTarget.spotX && tz === fishingTarget.spotZ) {
            fishingState = 'casting';
            fishingTimer = 0;
            rodGroup.visible = true;
            // Face toward water
            const angle = Math.atan2(
              fishingTarget.waterX - character.position.x,
              fishingTarget.waterZ - character.position.z,
            );
            character.rotation.y = angle;
          }
          // Check house door (only when walking)
          else if (tx === DOOR_POS.x && tz === DOOR_POS.z) {
            enterHouse('house1');
          }
          else if (tx === DOOR_POS_H2.x && tz === DOOR_POS_H2.z) {
            enterHouse('house2');
          }
          else if (tx === DOOR_POS_H3.x && tz === DOOR_POS_H3.z) {
            enterHouse('house3');
          }
        } else if (currentScene === 'house1') {
          const tile = INTERIOR_MAP[tz]?.[tx];
          if (tile === INTERIOR_TILE.EXIT) {
            exitHouse();
          } else if (tile === INTERIOR_TILE.STAIRS_UP) {
            goToFloor('house1_upper');
          }
        } else if (currentScene === 'house1_upper') {
          const tile = INTERIOR_UPPER_MAP[tz]?.[tx];
          if (tile === INTERIOR_UPPER_TILE.STAIRS_DOWN) {
            goToFloor('house1');
          }
        } else if (currentScene === 'house2_ground') {
          const tile = INTERIOR2_MAP[tz]?.[tx];
          if (tile === INTERIOR2_TILE.EXIT) {
            exitHouse();
          } else if (tile === INTERIOR2_TILE.STAIRS_UP) {
            goToFloor('house2_upper');
          }
        } else if (currentScene === 'house2_upper') {
          const tile = INTERIOR2_UPPER_MAP[tz]?.[tx];
          if (tile === INTERIOR2_UPPER_TILE.STAIRS_DOWN) {
            goToFloor('house2_ground');
          }
        } else if (currentScene === 'house3_ground') {
          const tile = INTERIOR3_GROUND_MAP[tz]?.[tx];
          if (tile === INTERIOR3_GROUND_TILE.EXIT) {
            exitHouse();
          } else if (tile === INTERIOR3_GROUND_TILE.STAIRS_UP) {
            goToFloor('house3_upper');
          }
        } else if (currentScene === 'house3_upper') {
          const tile = INTERIOR3_UPPER_MAP[tz]?.[tx];
          if (tile === INTERIOR3_UPPER_TILE.STAIRS_DOWN) {
            goToFloor('house3_ground');
          }
        }
      }
    } else {
      dir.normalize();
      const step = Math.min(moveSpeed * delta, dist);
      character.position.add(dir.multiplyScalar(step));

      const angle = Math.atan2(dir.x, dir.z);
      character.rotation.y = angle;
    }

    // Leg + arm + shoe + hand animation
    const swing = Math.sin(time * 12) * 0.3;
    const parts = ['leftLeg', 'rightLeg', 'leftArm', 'rightArm',
      'leftShoe', 'rightShoe', 'leftShoeUp', 'rightShoeUp',
      'leftToe', 'rightToe', 'leftLace', 'rightLace',
      'leftHand', 'rightHand'];
    const p = {};
    for (const name of parts) p[name] = character.getObjectByName(name);
    if (p.leftLeg) p.leftLeg.rotation.x = swing;
    if (p.rightLeg) p.rightLeg.rotation.x = -swing;
    if (p.leftArm) p.leftArm.rotation.x = -swing;
    if (p.rightArm) p.rightArm.rotation.x = swing;
    if (p.leftHand) p.leftHand.rotation.x = -swing;
    if (p.rightHand) p.rightHand.rotation.x = swing;
    // Shoes follow legs
    for (const prefix of ['left', 'right']) {
      const s = prefix === 'left' ? swing : -swing;
      for (const suffix of ['Shoe', 'ShoeUp', 'Toe', 'Lace']) {
        const part = p[prefix + suffix];
        if (part) part.rotation.x = s;
      }
    }
  } else {
    const parts = ['leftLeg', 'rightLeg', 'leftArm', 'rightArm',
      'leftShoe', 'rightShoe', 'leftShoeUp', 'rightShoeUp',
      'leftToe', 'rightToe', 'leftLace', 'rightLace',
      'leftHand', 'rightHand'];
    for (const name of parts) {
      const part = character.getObjectByName(name);
      if (part) part.rotation.x = 0;
    }
  }

  // Highlight pulse
  if (highlightMesh.visible) {
    highlightMesh.material.opacity = 0.25 + Math.sin(time * 4) * 0.15;
  }

  // Water animation (only in village) — multi-layered waves
  if (currentScene === 'village') {
    for (const water of waterMeshes) {
      const pos = water.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const lx = pos.getX(i);
        const ly = pos.getY(i);
        const wave = Math.sin(time * 1.5 + lx * 1.8 + ly * 0.5) * 0.012
                   + Math.cos(time * 1.2 + ly * 2.2 - lx * 0.3) * 0.008
                   + Math.sin(time * 2.5 + lx * 3.5 + ly * 1.5) * 0.005
                   + Math.cos(time * 0.8 + lx * 0.7 - ly * 1.8) * 0.006;
        pos.setZ(i, wave);
      }
      pos.needsUpdate = true;
    }
    // Animate lily pads (bob with water)
    villageGroup.traverse((child) => {
      if (child.userData?.isLilyPad) {
        child.position.y = child.userData.baseY +
          Math.sin(time * 1.2 + child.userData.phase) * 0.008;
        child.rotation.y = Math.sin(time * 0.5 + child.userData.phase) * 0.05;
      }
    });
  }

  // Fishing state machine
  if (fishingState === 'casting') {
    fishingTimer += delta;
    if (fishingTimer > 0.8) {
      // Cast complete → place bobber
      fishingState = 'waiting';
      fishingTimer = 1.5 + Math.random() * 4; // wait 1.5–5.5s
      bobberGroup.position.set(fishingTarget.waterX, 0.12, fishingTarget.waterZ);
      bobberGroup.visible = true;
      fishingLine.visible = true;
      spawnSplash(fishingTarget.waterX, fishingTarget.waterZ);
    }
  } else if (fishingState === 'waiting') {
    fishingTimer -= delta;
    // Bobber bobbing
    bobberGroup.position.y = 0.12 + Math.sin(time * 3) * 0.005;
    // Update fishing line
    const tipWorld = new THREE.Vector3(0.22, 0.7, 0.25);
    tipWorld.applyMatrix4(character.matrixWorld);
    const linePos = fishingLine.geometry.attributes.position;
    linePos.setXYZ(0, tipWorld.x, tipWorld.y, tipWorld.z);
    linePos.setXYZ(1, bobberGroup.position.x, bobberGroup.position.y + 0.04, bobberGroup.position.z);
    linePos.needsUpdate = true;

    if (fishingTimer <= 0) {
      // Fish bite!
      fishingState = 'bite';
      fishingTimer = 2.0; // 2 seconds to click
      spawnSplash(fishingTarget.waterX, fishingTarget.waterZ);
    }
  } else if (fishingState === 'bite') {
    fishingTimer -= delta;
    // Bobber dips aggressively
    bobberGroup.position.y = 0.08 + Math.sin(time * 15) * 0.02;
    // Update line
    const tipWorld = new THREE.Vector3(0.22, 0.7, 0.25);
    tipWorld.applyMatrix4(character.matrixWorld);
    const linePos = fishingLine.geometry.attributes.position;
    linePos.setXYZ(0, tipWorld.x, tipWorld.y, tipWorld.z);
    linePos.setXYZ(1, bobberGroup.position.x, bobberGroup.position.y + 0.04, bobberGroup.position.z);
    linePos.needsUpdate = true;

    if (fishingTimer <= 0) {
      // Missed the fish
      fishingState = 'idle';
      rodGroup.visible = false;
      bobberGroup.visible = false;
      fishingLine.visible = false;
      fishingTarget = null;
      // Fish escaped, no notification needed
    }
  }

  // Update splash particles
  updateSplash(delta);

  // Camera follows character with lerp
  cameraTarget.lerp(character.position, 3 * delta);
  camera.position.set(
    cameraTarget.x + isoDist * Math.cos(isoAngleV) * Math.sin(isoAngleH),
    cameraTarget.y + isoDist * Math.sin(isoAngleV),
    cameraTarget.z + isoDist * Math.cos(isoAngleV) * Math.cos(isoAngleH),
  );
  camera.lookAt(cameraTarget);

  // Sun follows camera target for consistent shadows (village only)
  if (currentScene === 'village') {
    sun.position.set(cameraTarget.x + 10, 20, cameraTarget.z + 10);
    sun.target.position.copy(cameraTarget);
    sun.target.updateMatrixWorld();
  }

  composer.render();
}

animate();
