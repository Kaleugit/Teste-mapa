// world.js — Mapa hardcoded + funções de criação de objetos 3D
import * as THREE from 'three';

// Tile types
export const TILE = {
  GRASS: 0,
  PATH: 1,
  WATER: 2,
  TREE: 3,
  HOUSE: 4,
  STONE: 5,
  FLOWER: 6,
  BUSH: 7,
  HILL: 8,
  HOUSE_WALL: 9,
  HOUSE_DOOR: 10,
  FADE: 11,
  FENCE: 12,
  POOL: 13,
  HOUSE2: 14,
  HOUSE3: 15,
};

// Walkable tile types
export const WALKABLE = new Set([TILE.GRASS, TILE.PATH, TILE.FLOWER, TILE.HOUSE_DOOR]);

// 35x35 raw grid — trimmed below to 33x33 (removes 2 empty rows/cols)
// Structure: fade 0-1, fence row 2, interior 3-31, fence row 32, fade 33-34
const _RAW_MAP = [
  [11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11], //  0
  [11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11], //  1
  [11,11,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,11,11], //  2
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], //  3
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], //  4
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], //  5
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], //  6
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], //  7
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], //  8
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, 9, 9, 9, 9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], //  9
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, 9,15, 9, 9, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 10
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 9, 9, 9, 9, 9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 11
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 9, 9, 9, 9, 9, 9, 9, 1, 0, 0, 3, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0,12,11,11], // 12
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 9, 9, 4, 9, 9, 9, 9, 1, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 13
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 9, 9, 9, 9, 1, 9, 9, 1, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 14
  [11,11,12, 0, 0, 0, 0, 0, 0, 3, 0, 0, 6, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 15
  [11,11,12, 0, 0, 0, 0, 0, 9, 9, 9, 9, 9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 16
  [11,11,12, 0, 0, 0, 0, 0, 9,14, 9, 9, 9, 0, 0, 0, 0,13,13,13,13,13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 17
  [11,11,12, 0, 0, 0, 0, 0, 9, 9, 9, 1, 9, 0, 0, 0, 0,13,13,13,13,13, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 18
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0,13,13,13,13,13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 19
  [11,11,12, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 6, 0,13,13,13,13,13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 20
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0,13,13,13,13,13, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0,12,11,11], // 21
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 22
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 23
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 24
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 25
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 26
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 27
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 28
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 29
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 30
  [11,11,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,12,11,11], // 31
  [11,11,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,11,11], // 32
  [11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11], // 33
  [11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11], // 34
];

// Trim 2 empty rows (30,31) and 2 empty cols (30,31) from raw grid → 33×33 public MAP
export const MAP = [
  ..._RAW_MAP.slice(0, 30),
  ..._RAW_MAP.slice(32),
].map(row => [...row.slice(0, 30), ...row.slice(32)]);

export const MAP_SIZE = MAP.length;

// Seeded random for deterministic variation
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Simple noise function for terrain height variation
function simpleNoise(x, z) {
  return (Math.sin(x * 1.7 + z * 0.3) * 0.5 + Math.cos(z * 2.1 + x * 0.7) * 0.3) * 0.05;
}

// --- Tile creation functions ---

// Continuous noise for smooth grass color blending
function grassNoise(x, z) {
  return (Math.sin(x * 0.8 + z * 0.6) * 0.5 +
          Math.cos(x * 0.5 - z * 0.9) * 0.3 +
          Math.sin((x + z) * 1.2) * 0.2) * 0.5 + 0.5; // 0..1
}

function createGrassTile(x, z) {
  const group = new THREE.Group();
  const h = 0.2;
  const geo = new THREE.BoxGeometry(1.01, h, 1.01); // slight overlap to hide seams
  // Smooth color based on continuous noise
  const t = grassNoise(x, z);
  const darkGreen = new THREE.Color(0x4a9e2f);
  const lightGreen = new THREE.Color(0x6db33f);
  const baseColor = darkGreen.clone().lerp(lightGreen, t);
  const mat = new THREE.MeshLambertMaterial({ color: baseColor });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, h / 2, z);
  mesh.receiveShadow = true;
  group.add(mesh);
  return group;
}

function createPathTile(x, z) {
  const group = new THREE.Group();
  // Base
  const baseGeo = new THREE.BoxGeometry(1, 0.15, 1);
  const baseMat = new THREE.MeshLambertMaterial({ color: 0xc8a97e, flatShading: true });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.set(x, 0.075, z);
  base.receiveShadow = true;
  group.add(base);

  // Small stones on path
  const rng = seededRandom(x * 53 + z * 89);
  const stoneCount = 2 + Math.floor(rng() * 3);
  for (let i = 0; i < stoneCount; i++) {
    const r = 0.06 + rng() * 0.08;
    const stoneGeo = new THREE.CylinderGeometry(r, r * 1.2, 0.04, 5);
    const shade = 0.6 + rng() * 0.2;
    const stoneColor = new THREE.Color().setRGB(shade * 0.69, shade * 0.59, shade * 0.43);
    const stoneMat = new THREE.MeshLambertMaterial({ color: stoneColor, flatShading: true });
    const stone = new THREE.Mesh(stoneGeo, stoneMat);
    stone.position.set(
      x + (rng() - 0.5) * 0.6,
      0.16,
      z + (rng() - 0.5) * 0.6,
    );
    stone.rotation.y = rng() * Math.PI;
    stone.receiveShadow = true;
    stone.castShadow = true;
    group.add(stone);
  }
  return group;
}

function createDoorTile(x, z) {
  return createGrassTile(x, z);
}

function createWaterGround(x, z) {
  const group = new THREE.Group();
  const groundGeo = new THREE.BoxGeometry(1, 0.05, 1);
  const groundMat = new THREE.MeshLambertMaterial({ color: 0x3a6b8a, flatShading: true });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.set(x, 0.025, z);
  group.add(ground);
  return group;
}

// Build a single unified water surface from all water tiles
function buildWaterSurface(scene) {
  // Collect all water + pool tile positions
  const waterTiles = [];
  const poolSet = new Set();
  for (let z = 0; z < MAP.length; z++) {
    for (let x = 0; x < MAP[z].length; x++) {
      if (MAP[z][x] === TILE.WATER || MAP[z][x] === TILE.POOL) {
        waterTiles.push({ x, z });
        if (MAP[z][x] === TILE.POOL) poolSet.add(`${x},${z}`);
      }
    }
  }
  if (waterTiles.length === 0) return null;

  // Find bounding box of water tiles with padding for smooth edges
  const pad = 0.3;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const t of waterTiles) {
    minX = Math.min(minX, t.x - 0.5);
    maxX = Math.max(maxX, t.x + 0.5);
    minZ = Math.min(minZ, t.z - 0.5);
    maxZ = Math.max(maxZ, t.z + 0.5);
  }
  minX -= pad; maxX += pad;
  minZ -= pad; maxZ += pad;

  const width = maxX - minX;
  const depth = maxZ - minZ;
  const segsX = Math.ceil(width * 10);
  const segsZ = Math.ceil(depth * 10);

  const waterGeo = new THREE.PlaneGeometry(width, depth, segsX, segsZ);
  const posAttr = waterGeo.attributes.position;

  // For each vertex, compute distance to nearest water tile edge
  // and use it to fade opacity via vertex alpha
  const colors = new Float32Array(posAttr.count * 4);
  const baseColor = new THREE.Color(0x5ba3d9);

  for (let i = 0; i < posAttr.count; i++) {
    const lx = posAttr.getX(i);
    const ly = posAttr.getY(i);
    const wx = lx + minX + width / 2;
    const wz = ly + minZ + depth / 2;

    let minDist = Infinity;
    for (const t of waterTiles) {
      const dx = Math.max(0, Math.abs(wx - t.x) - 0.5);
      const dz = Math.max(0, Math.abs(wz - t.z) - 0.5);
      const d = Math.sqrt(dx * dx + dz * dz);
      minDist = Math.min(minDist, d);
    }

    const alpha = 1.0 - Math.min(1.0, minDist / pad);
    const smoothAlpha = alpha * alpha * (3 - 2 * alpha);

    colors[i * 4 + 0] = baseColor.r;
    colors[i * 4 + 1] = baseColor.g;
    colors[i * 4 + 2] = baseColor.b;
    colors[i * 4 + 3] = smoothAlpha * 0.85;
  }

  waterGeo.setAttribute('color', new THREE.BufferAttribute(colors, 4));

  const waterMat = new THREE.MeshPhongMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 1.0,
    shininess: 200,
    depthWrite: false,
  });

  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(minX + width / 2, 0.1, minZ + depth / 2);
  water.receiveShadow = true;
  water.userData.isWater = true;
  water.userData.baseY = 0.1;
  water.userData.waterTiles = waterTiles;
  scene.add(water);

  // Add ground below each water tile
  for (const t of waterTiles) {
    scene.add(createWaterGround(t.x, t.z));
  }

  // --- Water details ---
  const waterSet = new Set(waterTiles.map(t => `${t.x},${t.z}`));
  const isWater = (tx, tz) => waterSet.has(`${tx},${tz}`);
  const rng = seededRandom(42);

  // Lily pads (on interior water tiles, skip pool)
  for (const t of waterTiles) {
    if (poolSet.has(`${t.x},${t.z}`)) continue;
    if (rng() > 0.25) continue; // 25% chance per tile
    const padGroup = new THREE.Group();
    const padGeo = new THREE.CylinderGeometry(0.08 + rng() * 0.04, 0.08 + rng() * 0.04, 0.008, 6);
    const padMat = new THREE.MeshLambertMaterial({ color: 0x3a8a3a, flatShading: true });
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(0, 0, 0);
    padGroup.add(pad);
    // Flower on some lily pads
    if (rng() > 0.5) {
      const petalColors = [0xff88aa, 0xffffff, 0xffccdd];
      const petal = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.025, 0),
        new THREE.MeshLambertMaterial({ color: petalColors[Math.floor(rng() * 3)], flatShading: true }),
      );
      petal.position.y = 0.015;
      petal.scale.y = 0.5;
      padGroup.add(petal);
      // Center
      const center = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.01, 5),
        new THREE.MeshLambertMaterial({ color: 0xffdd44, flatShading: true }),
      );
      center.position.y = 0.02;
      padGroup.add(center);
    }
    padGroup.position.set(
      t.x + (rng() - 0.5) * 0.6,
      0.115,
      t.z + (rng() - 0.5) * 0.6,
    );
    padGroup.userData.isLilyPad = true;
    padGroup.userData.baseY = 0.115;
    padGroup.userData.phase = rng() * Math.PI * 2;
    scene.add(padGroup);
  }

  // Reeds at water edges (skip pool)
  for (const t of waterTiles) {
    if (poolSet.has(`${t.x},${t.z}`)) continue;
    let isEdge = false;
    for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      if (!isWater(t.x + dx, t.z + dz)) { isEdge = true; break; }
    }
    if (!isEdge || rng() > 0.4) continue;
    const reedCount = 2 + Math.floor(rng() * 3);
    for (let i = 0; i < reedCount; i++) {
      const reedH = 0.15 + rng() * 0.2;
      const reed = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.01, reedH, 4),
        new THREE.MeshLambertMaterial({ color: 0x5a8a3a, flatShading: true }),
      );
      reed.position.set(
        t.x + (rng() - 0.5) * 0.8,
        0.1 + reedH / 2,
        t.z + (rng() - 0.5) * 0.8,
      );
      reed.rotation.x = (rng() - 0.5) * 0.15;
      reed.rotation.z = (rng() - 0.5) * 0.15;
      scene.add(reed);
      // Reed top tuft
      if (rng() > 0.4) {
        const tuft = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.015, 0),
          new THREE.MeshLambertMaterial({ color: 0x8a7a5a, flatShading: true }),
        );
        tuft.position.set(reed.position.x, 0.1 + reedH + 0.01, reed.position.z);
        tuft.scale.set(0.8, 1.2, 0.8);
        scene.add(tuft);
      }
    }
  }

  // Small rocks at water edge (skip pool)
  for (const t of waterTiles) {
    if (poolSet.has(`${t.x},${t.z}`)) continue;
    let isEdge = false;
    for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      if (!isWater(t.x + dx, t.z + dz)) { isEdge = true; break; }
    }
    if (!isEdge || rng() > 0.3) continue;
    const rockCount = 1 + Math.floor(rng() * 2);
    for (let i = 0; i < rockCount; i++) {
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.03 + rng() * 0.03, 0),
        new THREE.MeshLambertMaterial({ color: 0x7a7a6a, flatShading: true }),
      );
      rock.position.set(
        t.x + (rng() - 0.5) * 0.9,
        0.12,
        t.z + (rng() - 0.5) * 0.9,
      );
      rock.rotation.set(rng(), rng(), rng());
      scene.add(rock);
    }
  }

  return water;
}

// Export water tile check for fishing
export function isWaterTile(tx, tz) {
  if (tx < 0 || tz < 0 || tx >= MAP_SIZE || tz >= MAP_SIZE) return false;
  return MAP[tz][tx] === TILE.WATER;
}

// Find nearest walkable tile adjacent to a water tile
export function findFishingSpot(waterX, waterZ) {
  for (const [dx, dz] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]]) {
    const nx = waterX + dx;
    const nz = waterZ + dz;
    if (nx >= 0 && nz >= 0 && nx < MAP_SIZE && nz < MAP_SIZE && WALKABLE.has(MAP[nz][nx])) {
      return { x: nx, z: nz };
    }
  }
  return null;
}

function createTree(x, z) {
  const group = new THREE.Group();
  group.add(createGrassTile(x, z));

  const rng = seededRandom(x * 41 + z * 73);
  const treeGroup = new THREE.Group();

  const trunkH = 0.5 + rng() * 0.4;
  const trunkGeo = new THREE.CylinderGeometry(0.08, 0.12, trunkH, 5);
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6B3F1F, flatShading: true });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 0.2 + trunkH / 2;
  trunk.castShadow = true;
  treeGroup.add(trunk);

  const colors = [0x2d6e2d, 0x3a8f3a, 0x1f5c1f];
  const layers = 2 + Math.floor(rng() * 2);
  const baseY = 0.2 + trunkH * 0.5;
  for (let i = 0; i < layers; i++) {
    const radius = 0.35 - i * 0.07 + rng() * 0.08;
    const height = 0.5 + rng() * 0.2;
    const coneGeo = new THREE.ConeGeometry(radius, height, 6);
    const coneMat = new THREE.MeshLambertMaterial({
      color: colors[i % colors.length],
      flatShading: true,
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.y = baseY + i * 0.3 + height / 2;
    cone.position.x = (rng() - 0.5) * 0.05;
    cone.position.z = (rng() - 0.5) * 0.05;
    cone.castShadow = true;
    treeGroup.add(cone);
  }

  treeGroup.position.set(x, 0, z);
  group.add(treeGroup);
  return group;
}

function createHouse(x, z) {
  const group = new THREE.Group();
  const m = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const g = (c) => new THREE.MeshBasicMaterial({ color: c });
  const Y = 0.2;

  // Grass for wider footprint (skip tiles with own ground renderer)
  for (let dx = -1; dx <= 4; dx++) {
    for (const dz of [-1, 0, 1]) {
      const tx = x + dx, tz = z + dz;
      if (tx >= 0 && tz >= 0 && tx < MAP_SIZE && tz < MAP_SIZE) {
        const t = MAP[tz][tx];
        if (t !== TILE.HOUSE_WALL && t !== TILE.HOUSE && t !== TILE.HOUSE2 && t !== TILE.HOUSE3) continue;
      }
      group.add(createGrassTile(tx, tz));
    }
  }

  const h = new THREE.Group();
  const cx = x + 1.0, cz = z;
  const wallW = 4.0, wallD = 2.0;
  const floor1H = 1.3, floor2H = 1.3;
  const wallH = floor1H + floor2H;
  const frontZ = cz + wallD / 2 + 0.01;
  const backZ = cz - wallD / 2 - 0.01;

  // === MAIN WALLS — clean white-blue ===
  const wallColor = 0xE0E4EC;
  const walls = new THREE.Mesh(new THREE.BoxGeometry(wallW, wallH, wallD), m(wallColor));
  walls.position.set(cx, Y + wallH / 2, cz);
  walls.castShadow = true;
  walls.receiveShadow = true;
  h.add(walls);

  // Foundation
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.06, 0.15, wallD + 0.06), m(0x888888));
  foundation.position.set(cx, Y + 0.075, cz);
  h.add(foundation);

  // Floor separator band
  const floorBand = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.04, 0.06, wallD + 0.04), m(0xC8CCD4));
  floorBand.position.set(cx, Y + floor1H, cz);
  h.add(floorBand);

  // Top cornice
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.06, 0.06, wallD + 0.06), m(0xC8CCD4));
  cornice.position.set(cx, Y + wallH + 0.03, cz);
  h.add(cornice);

  // Corner pillars
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, wallH + 0.1, 0.08), m(0xD0D4DC));
      pillar.position.set(cx + sx * (wallW / 2 - 0.02), Y + wallH / 2, cz + sz * (wallD / 2 - 0.02));
      pillar.castShadow = true;
      h.add(pillar);
    }
  }

  // === ROOF — ceramic tile, bege ===
  const tileColor = 0xD4B896;
  const tileDark = 0xC4A886;
  // Roof overhang base
  const roofBase = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.3, 0.06, wallD + 0.3), m(tileDark));
  roofBase.position.set(cx, Y + wallH + 0.09, cz);
  roofBase.castShadow = true;
  h.add(roofBase);
  // Main roof pyramid (4-sided)
  const roofGeo = new THREE.ConeGeometry(1.8, 0.8, 4);
  const roofMesh = new THREE.Mesh(roofGeo, m(tileColor));
  roofMesh.position.set(cx, Y + wallH + 0.12 + 0.4, cz);
  roofMesh.rotation.y = Math.PI / 4;
  roofMesh.castShadow = true;
  h.add(roofMesh);
  // Tile row lines on roof
  for (let i = 0; i < 5; i++) {
    const ringR = 1.7 - i * 0.3;
    const ringY = Y + wallH + 0.15 + i * 0.15;
    const ring = new THREE.Mesh(new THREE.ConeGeometry(ringR, 0.008, 4), m(i % 2 === 0 ? tileDark : tileColor));
    ring.position.set(cx, ringY, cz);
    ring.rotation.y = Math.PI / 4;
    h.add(ring);
  }
  // Ridge cap
  const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.08), m(tileDark));
  ridgeCap.position.set(cx, Y + wallH + 0.94, cz);
  h.add(ridgeCap);

  // ============================================
  // === GROUND FLOOR — FRONT: door + 2 windows
  // ============================================

  // Front door (centered)
  const doorW = 0.5, doorH = 1.0;
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.1, doorH + 0.08, 0.06), m(0x333333));
  doorFrame.position.set(cx, Y + doorH / 2 + 0.15, frontZ);
  h.add(doorFrame);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.04), m(0x444444));
  doorPanel.position.set(cx, Y + doorH / 2 + 0.15, frontZ + 0.01);
  h.add(doorPanel);
  // Door glass insert
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.08, doorH - 0.25, 0.02), m(0x111118));
  doorGlass.position.set(cx, Y + doorH / 2 + 0.25, frontZ + 0.025);
  h.add(doorGlass);
  // Door handle
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.03), m(0xCCAA44));
  doorHandle.position.set(cx + 0.18, Y + 0.6, frontZ + 0.04);
  h.add(doorHandle);
  // Door step
  const doorStep = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.3, 0.05, 0.2), m(0x999999));
  doorStep.position.set(cx, Y + 0.025, frontZ + 0.1);
  h.add(doorStep);

  // Two black glass windows (ground floor) — aligned with upper balconies
  const metalDark = 0x3a3a40;
  for (const side of [-1, 1]) {
    const winX = cx + side * 1.1;
    const winW = 0.55, winH = 0.5;
    const winY = Y + 0.45 + winH / 2;
    // Outer frame
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.08, winH + 0.08, 0.05), m(metalDark));
    wFrame.position.set(winX, winY, frontZ);
    h.add(wFrame);
    // Black glass — 4 panes
    for (const qx of [-1, 1]) {
      for (const qy of [-1, 1]) {
        const pane = new THREE.Mesh(new THREE.BoxGeometry(winW / 2 - 0.02, winH / 2 - 0.02, 0.03), m(0x0a0a14));
        pane.position.set(winX + qx * (winW / 4), winY + qy * (winH / 4), frontZ + 0.01);
        h.add(pane);
      }
    }
    // Cross frame — vertical bar
    const wDiv = new THREE.Mesh(new THREE.BoxGeometry(0.03, winH + 0.02, 0.04), m(metalDark));
    wDiv.position.set(winX, winY, frontZ + 0.02);
    h.add(wDiv);
    // Cross frame — horizontal bar
    const wHDiv = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.02, 0.03, 0.04), m(metalDark));
    wHDiv.position.set(winX, winY, frontZ + 0.02);
    h.add(wHDiv);
    // Sill
    const wSill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.14, 0.035, 0.08), m(0x888888));
    wSill.position.set(winX, winY - winH / 2 - 0.05, frontZ + 0.02);
    h.add(wSill);
  }

  // ============================================
  // === UPPER FLOOR — FRONT: 2 balconies
  // ============================================
  const f2Y = Y + floor1H;

  for (const side of [-1, 1]) {
    const balcX = cx + side * 1.1;

    // Balcony French door (porta-balcão)
    const bdW = 0.7, bdH = 1.0;
    const bdY = f2Y + bdH / 2 + 0.1;
    // Frame
    const bdFrame = new THREE.Mesh(new THREE.BoxGeometry(bdW + 0.08, bdH + 0.08, 0.05), m(0x333333));
    bdFrame.position.set(balcX, bdY, frontZ);
    h.add(bdFrame);
    // Two glass panels
    for (const ps of [-1, 1]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(bdW / 2 - 0.03, bdH, 0.03), m(0x0a0a14));
      panel.position.set(balcX + ps * (bdW / 4), bdY, frontZ + 0.01);
      h.add(panel);
    }
    // Center divider
    const bdDiv = new THREE.Mesh(new THREE.BoxGeometry(0.025, bdH, 0.04), m(0x333333));
    bdDiv.position.set(balcX, bdY, frontZ + 0.02);
    h.add(bdDiv);
    // Horizontal dividers on each panel
    for (const ps of [-1, 1]) {
      const hdiv = new THREE.Mesh(new THREE.BoxGeometry(bdW / 2 - 0.03, 0.02, 0.035), m(0x333333));
      hdiv.position.set(balcX + ps * (bdW / 4), bdY + 0.15, frontZ + 0.02);
      h.add(hdiv);
    }

    // Balcony platform
    const bpW = 1.0, bpD = 0.45;
    const bpFloor = new THREE.Mesh(new THREE.BoxGeometry(bpW, 0.06, bpD), m(0x888888));
    bpFloor.position.set(balcX, f2Y + 0.03, frontZ + bpD / 2);
    bpFloor.castShadow = true;
    h.add(bpFloor);
    // Platform bottom trim
    const bpTrim = new THREE.Mesh(new THREE.BoxGeometry(bpW + 0.02, 0.02, bpD + 0.02), m(0x777777));
    bpTrim.position.set(balcX, f2Y - 0.01, frontZ + bpD / 2);
    h.add(bpTrim);

    // Railing — front bar
    const railH = 0.35;
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(bpW, 0.025, 0.025), m(0x555555));
    railTop.position.set(balcX, f2Y + railH, frontZ + bpD);
    h.add(railTop);
    // Railing — bottom bar
    const railBot = new THREE.Mesh(new THREE.BoxGeometry(bpW, 0.02, 0.02), m(0x555555));
    railBot.position.set(balcX, f2Y + 0.08, frontZ + bpD);
    h.add(railBot);
    // Railing — vertical balusters
    const balusterCount = 8;
    for (let i = 0; i <= balusterCount; i++) {
      const bx = balcX - bpW / 2 + (bpW / balusterCount) * i;
      const baluster = new THREE.Mesh(new THREE.BoxGeometry(0.012, railH - 0.04, 0.012), m(0x666666));
      baluster.position.set(bx, f2Y + railH / 2 + 0.02, frontZ + bpD);
      h.add(baluster);
    }
    // Side railings
    for (const rs of [-1, 1]) {
      const sRailTop = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, bpD), m(0x555555));
      sRailTop.position.set(balcX + rs * (bpW / 2), f2Y + railH, frontZ + bpD / 2);
      h.add(sRailTop);
      const sRailBot = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, bpD), m(0x555555));
      sRailBot.position.set(balcX + rs * (bpW / 2), f2Y + 0.08, frontZ + bpD / 2);
      h.add(sRailBot);
      // Side balusters
      for (let i = 1; i < 4; i++) {
        const sz = frontZ + (bpD / 4) * i;
        const sb = new THREE.Mesh(new THREE.BoxGeometry(0.012, railH - 0.04, 0.012), m(0x666666));
        sb.position.set(balcX + rs * (bpW / 2), f2Y + railH / 2 + 0.02, sz);
        h.add(sb);
      }
    }
  }

  // === SIDE WINDOWS (both floors, ±X faces) ===
  for (const sx of [-1, 1]) {
    const sideX = cx + sx * (wallW / 2 + 0.01);
    for (let floor = 0; floor < 2; floor++) {
      const fY = Y + floor * floor1H;
      const swW = 0.5, swH = 0.55;
      const swY = fY + swH / 2 + 0.4;
      const swFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, swH + 0.06, swW + 0.06), m(0x333333));
      swFrame.position.set(sideX, swY, cz);
      h.add(swFrame);
      const swGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, swH, swW), m(0x0a0a14));
      swGlass.position.set(sideX + sx * 0.01, swY, cz);
      h.add(swGlass);
    }
  }

  // === BACK WINDOWS (both floors) ===
  for (let floor = 0; floor < 2; floor++) {
    const fY = Y + floor * floor1H;
    for (const side of [-1, 1]) {
      const bwW = 0.45, bwH = 0.5;
      const bwY = fY + bwH / 2 + 0.4;
      const bwFrame = new THREE.Mesh(new THREE.BoxGeometry(bwW + 0.06, bwH + 0.06, 0.05), m(0x333333));
      bwFrame.position.set(cx + side * 0.8, bwY, backZ);
      h.add(bwFrame);
      const bwGlass = new THREE.Mesh(new THREE.BoxGeometry(bwW, bwH, 0.03), m(0x0a0a14));
      bwGlass.position.set(cx + side * 0.8, bwY, backZ - 0.01);
      h.add(bwGlass);
    }
  }

  // === ARANDELAS (wall sconces) — between door/windows and between balconies ===
  // Positions: between door and each window (ground floor) + between balconies (upper floor)
  const arandelaPositions = [
    // Ground floor: between door and windows
    { ax: cx + 0.55, ay: Y + 0.9 },
    { ax: cx - 0.55, ay: Y + 0.9 },
    // Upper floor: between balconies (center)
    { ax: cx, ay: Y + floor1H + 0.9 },
  ];
  for (const { ax, ay } of arandelaPositions) {
    // Wall bracket
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.05), m(0x444444));
    bracket.position.set(ax, ay + 0.03, frontZ + 0.025);
    h.add(bracket);
    // Sconce body (half-cylinder shape approximated with box)
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.04), m(0x3a3a3a));
    body.position.set(ax, ay, frontZ + 0.05);
    h.add(body);
    // Sconce top cap
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.015, 0.045), m(0x333333));
    cap.position.set(ax, ay + 0.055, frontZ + 0.05);
    h.add(cap);
    // Glass / light glow
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.02), g(0xFFEEBB));
    light.position.set(ax, ay, frontZ + 0.065);
    h.add(light);
    // Warm glow underneath
    const glowBelow = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.015, 0.03), g(0xFFDD88));
    glowBelow.position.set(ax, ay - 0.055, frontZ + 0.05);
    h.add(glowBelow);
  }

  // === HOUSE NUMBER ===
  const numPlate = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.015), m(0xeeeeee));
  numPlate.position.set(cx - 0.38, Y + 0.85, frontZ + 0.01);
  h.add(numPlate);
  const numText = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.02), m(0x222222));
  numText.position.set(cx - 0.38, Y + 0.85, frontZ + 0.02);
  h.add(numText);

  // Rotate house to face the isometric camera
  const pivot = new THREE.Group();
  pivot.position.set(cx, 0, cz);
  h.position.set(-cx, 0, -cz);
  pivot.add(h);
  pivot.rotation.y = Math.PI / 4;
  group.add(pivot);
  return group;
}

function createHouse2(x, z) {
  const group = new THREE.Group();
  const m = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const g = (c) => new THREE.MeshBasicMaterial({ color: c });
  const Y = 0.2;

  // Grass for wider footprint (skip tiles with own ground renderer)
  for (let dx = -1; dx <= 3; dx++) {
    for (const dz of [-1, 0, 1]) {
      const tx = x + dx, tz = z + dz;
      if (tx >= 0 && tz >= 0 && tx < MAP_SIZE && tz < MAP_SIZE) {
        const t = MAP[tz][tx];
        if (t !== TILE.HOUSE_WALL && t !== TILE.HOUSE && t !== TILE.HOUSE2 && t !== TILE.HOUSE3) continue;
      }
      group.add(createGrassTile(tx, tz));
    }
  }

  const h = new THREE.Group();
  const cx = x + 1.0, cz = z;
  const wallW = 2.8, wallD = 2.0;
  const floor1H = 1.2, floor2H = 1.2;
  const wallH = floor1H + floor2H;
  const frontZ = cz + wallD / 2 + 0.01;
  const backZ = cz - wallD / 2 - 0.01;

  // Colors — cimento queimado
  const cement = 0xB0A8A0;
  const cementDark = 0x908880;
  const cementLight = 0xC0B8B0;
  const metalFrame = 0x3a3a40;

  // === MAIN BOX ===
  const walls = new THREE.Mesh(new THREE.BoxGeometry(wallW, wallH, wallD), m(cement));
  walls.position.set(cx, Y + wallH / 2, cz);
  walls.castShadow = true;
  walls.receiveShadow = true;
  h.add(walls);

  // Foundation
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.06, 0.12, wallD + 0.06), m(cementDark));
  foundation.position.set(cx, Y + 0.06, cz);
  h.add(foundation);

  // Floor separator line
  const floorLine = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.02, 0.04, wallD + 0.02), m(cementDark));
  floorLine.position.set(cx, Y + floor1H, cz);
  h.add(floorLine);

  // Top cornice
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.04, 0.05, wallD + 0.04), m(cementDark));
  cornice.position.set(cx, Y + wallH + 0.025, cz);
  h.add(cornice);

  // === ROOF — triangular (two-slope / gable) full depth ===
  const roofH = 0.8;
  const roofOverhang = 0.15;
  const roofColor = 0x6E635A;
  const roofLight = 0x7A6F64;
  // Ridge beam (top)
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, wallD + roofOverhang * 2), m(cementDark));
  ridge.position.set(cx, Y + wallH + roofH, cz);
  h.add(ridge);
  // Two roof slopes built from stacked narrowing boxes
  const roofSteps = 12;
  for (let i = 0; i < roofSteps; i++) {
    const t = i / roofSteps;
    const stepW = wallW + roofOverhang * 2 - t * (wallW + roofOverhang * 2);
    if (stepW <= 0) continue;
    const stepH = roofH / roofSteps;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(stepW, stepH, wallD + roofOverhang * 2),
      m(i % 2 === 0 ? roofColor : roofLight),
    );
    step.position.set(cx, Y + wallH + 0.05 + stepH / 2 + i * stepH, cz);
    step.castShadow = true;
    h.add(step);
  }
  // Gable walls (triangular fill on front and back faces)
  for (const fz of [frontZ, backZ]) {
    for (let i = 0; i < 12; i++) {
      const t = i / 12;
      const bw = wallW * (1 - t);
      const stepH = roofH / 12;
      const block = new THREE.Mesh(new THREE.BoxGeometry(bw, stepH, 0.06), m(cement));
      block.position.set(cx, Y + wallH + stepH / 2 + i * stepH, fz);
      h.add(block);
    }
  }

  // ============================================
  // === UPPER FLOOR — BRISE-SOLEIL
  // ============================================
  const f2Y = Y + floor1H;
  const nicheW = 1.8, nicheH = 0.85;
  const nicheDepth = 0.12;

  const niche = new THREE.Mesh(new THREE.BoxGeometry(nicheW, nicheH, nicheDepth), m(cementDark));
  niche.position.set(cx, f2Y + 0.15 + nicheH / 2, frontZ - nicheDepth / 2 + 0.01);
  h.add(niche);

  const slatCount = 11;
  const slatSpacing = nicheW / (slatCount + 1);
  for (let i = 1; i <= slatCount; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, nicheH - 0.06, 0.02),
      m(0xF0F0F0),
    );
    slat.position.set(
      cx - nicheW / 2 + i * slatSpacing,
      f2Y + 0.15 + nicheH / 2,
      frontZ + 0.01,
    );
    slat.castShadow = true;
    h.add(slat);
  }
  const nicheFrameTop = new THREE.Mesh(new THREE.BoxGeometry(nicheW + 0.06, 0.04, 0.06), m(cementDark));
  nicheFrameTop.position.set(cx, f2Y + 0.15 + nicheH + 0.02, frontZ);
  h.add(nicheFrameTop);
  const nicheFrameBot = new THREE.Mesh(new THREE.BoxGeometry(nicheW + 0.06, 0.04, 0.06), m(cementDark));
  nicheFrameBot.position.set(cx, f2Y + 0.13, frontZ);
  h.add(nicheFrameBot);

  // ============================================
  // === LOWER FLOOR — DOOR (left) + GLASS WINDOW (right)
  // ============================================

  // Door on left side
  const doorX = cx - wallW / 4 - 0.1;
  const doorW = 0.45, doorH = 1.0;
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.08, doorH + 0.06, 0.05), m(metalFrame));
  doorFrame.position.set(doorX, Y + doorH / 2 + 0.12, frontZ);
  h.add(doorFrame);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.04), m(0x444444));
  doorPanel.position.set(doorX, Y + doorH / 2 + 0.12, frontZ + 0.01);
  h.add(doorPanel);
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.1, doorH - 0.3, 0.02), m(0x111118));
  doorGlass.position.set(doorX, Y + doorH / 2 + 0.22, frontZ + 0.025);
  h.add(doorGlass);
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.03), m(0xCCAA44));
  doorHandle.position.set(doorX + 0.16, Y + 0.58, frontZ + 0.04);
  h.add(doorHandle);
  const doorStep = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.2, 0.04, 0.12), m(0x777777));
  doorStep.position.set(doorX, Y + 0.02, frontZ + 0.06);
  h.add(doorStep);

  // Glass window on right side
  const glassX = cx + wallW / 4 + 0.1;
  const glassW = 0.9, glassH = 0.8;
  const glassY = Y + 0.25 + glassH / 2;
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(glassW + 0.08, glassH + 0.08, 0.05), m(metalFrame));
  winFrame.position.set(glassX, glassY, frontZ);
  h.add(winFrame);
  // Dark glass panes (4 quadrants)
  for (const qx of [-1, 1]) {
    for (const qy of [-1, 1]) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(glassW / 2 - 0.02, glassH / 2 - 0.02, 0.03), m(0x0a0a14));
      pane.position.set(glassX + qx * (glassW / 4), glassY + qy * (glassH / 4), frontZ + 0.01);
      h.add(pane);
    }
  }
  // Cross frame
  const vdiv = new THREE.Mesh(new THREE.BoxGeometry(0.025, glassH, 0.04), m(metalFrame));
  vdiv.position.set(glassX, glassY, frontZ + 0.02);
  h.add(vdiv);
  const hdiv = new THREE.Mesh(new THREE.BoxGeometry(glassW, 0.025, 0.04), m(metalFrame));
  hdiv.position.set(glassX, glassY, frontZ + 0.02);
  h.add(hdiv);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(glassW + 0.1, 0.03, 0.06), m(0x777777));
  sill.position.set(glassX, Y + 0.23, frontZ + 0.02);
  h.add(sill);

  // === SIDE WINDOWS ===
  for (const sx of [-1, 1]) {
    const sideX = cx + sx * (wallW / 2 + 0.01);
    for (let floor = 0; floor < 2; floor++) {
      const fY = Y + floor * floor1H;
      const swW = 0.4, swH = 0.5;
      const swY = fY + swH / 2 + 0.35;
      const swFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, swH + 0.06, swW + 0.06), m(metalFrame));
      swFrame.position.set(sideX, swY, cz);
      h.add(swFrame);
      const swGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, swH, swW), m(0x0a0a14));
      swGlass.position.set(sideX + sx * 0.01, swY, cz);
      h.add(swGlass);
    }
  }

  // === BACK WINDOWS ===
  for (let floor = 0; floor < 2; floor++) {
    const fY = Y + floor * floor1H;
    const bwW = 0.5, bwH = 0.5;
    const bwY = fY + bwH / 2 + 0.35;
    const bwFrame = new THREE.Mesh(new THREE.BoxGeometry(bwW + 0.06, bwH + 0.06, 0.05), m(metalFrame));
    bwFrame.position.set(cx, bwY, backZ);
    h.add(bwFrame);
    const bwGlass = new THREE.Mesh(new THREE.BoxGeometry(bwW, bwH, 0.03), m(0x0a0a14));
    bwGlass.position.set(cx, bwY, backZ - 0.01);
    h.add(bwGlass);
  }

  // Rotate — PI/4 + 15 degrees toward existing house
  const pivot = new THREE.Group();
  pivot.position.set(cx, 0, cz);
  h.position.set(-cx, 0, -cz);
  pivot.add(h);
  pivot.rotation.y = Math.PI / 4 + (15 * Math.PI / 180);
  group.add(pivot);
  return group;
}

function createHouse3(x, z) {
  const group = new THREE.Group();
  const m = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const g = (c) => new THREE.MeshBasicMaterial({ color: c });
  const Y = 0.2;

  // Grass for wider footprint (skip tiles with own ground renderer)
  for (let dx = -1; dx <= 3; dx++) {
    for (const dz of [-1, 0, 1]) {
      const tx = x + dx, tz = z + dz;
      if (tx >= 0 && tz >= 0 && tx < MAP_SIZE && tz < MAP_SIZE) {
        const t = MAP[tz][tx];
        if (t !== TILE.HOUSE_WALL && t !== TILE.HOUSE && t !== TILE.HOUSE2 && t !== TILE.HOUSE3) continue;
      }
      group.add(createGrassTile(tx, tz));
    }
  }

  const h = new THREE.Group();
  const cx = x + 1.0, cz = z;
  const wallW = 2.8, wallD = 2.0;
  const floor1H = 1.2, floor2H = 1.2;
  const wallH = floor1H + floor2H;
  const frontZ = cz + wallD / 2 + 0.01;
  const backZ = cz - wallD / 2 - 0.01;

  // Colors — peach stucco
  const peach = 0xE2A882;
  const peachDark = 0xC8906A;
  const peachLight = 0xF0BFA0;
  const cream = 0xF5ECD8;
  const metalFrame = 0x3a3a40;
  const clayTile = 0xB85C38;
  const clayTileDark = 0xA04E2E;

  // === MAIN WALLS — peach stucco ===
  const walls = new THREE.Mesh(new THREE.BoxGeometry(wallW, wallH, wallD), m(peach));
  walls.position.set(cx, Y + wallH / 2, cz);
  walls.castShadow = true;
  walls.receiveShadow = true;
  h.add(walls);

  // Foundation
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.06, 0.12, wallD + 0.06), m(0x887766));
  foundation.position.set(cx, Y + 0.06, cz);
  h.add(foundation);

  // Floor separator band
  const floorBand = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.02, 0.04, wallD + 0.02), m(peachDark));
  floorBand.position.set(cx, Y + floor1H, cz);
  h.add(floorBand);

  // Top cornice
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.04, 0.05, wallD + 0.04), m(cream));
  cornice.position.set(cx, Y + wallH + 0.025, cz);
  h.add(cornice);

  // === ROOF — Spanish clay tiles (mission style) ===
  const roofH = 0.75;
  const roofOverhang = 0.18;
  // Roof base overhang
  const roofBase = new THREE.Mesh(new THREE.BoxGeometry(wallW + roofOverhang * 2, 0.05, wallD + roofOverhang * 2), m(clayTileDark));
  roofBase.position.set(cx, Y + wallH + 0.075, cz);
  roofBase.castShadow = true;
  h.add(roofBase);
  // Two-slope roof
  const roofSteps = 10;
  for (let i = 0; i < roofSteps; i++) {
    const t = i / roofSteps;
    const stepW = (wallW + roofOverhang * 2) * (1 - t);
    if (stepW <= 0) continue;
    const stepH = roofH / roofSteps;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(stepW, stepH, wallD + roofOverhang * 2),
      m(i % 2 === 0 ? clayTile : clayTileDark),
    );
    step.position.set(cx, Y + wallH + 0.1 + stepH / 2 + i * stepH, cz);
    step.castShadow = true;
    h.add(step);
  }
  // Ridge
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, wallD + roofOverhang * 2), m(clayTileDark));
  ridge.position.set(cx, Y + wallH + roofH + 0.08, cz);
  h.add(ridge);
  // Gable fill (front and back)
  for (const fz of [frontZ, backZ]) {
    for (let i = 0; i < 10; i++) {
      const t = i / 10;
      const bw = wallW * (1 - t);
      const stepH = roofH / 10;
      const block = new THREE.Mesh(new THREE.BoxGeometry(bw, stepH, 0.06), m(peach));
      block.position.set(cx, Y + wallH + stepH / 2 + i * stepH, fz);
      h.add(block);
    }
  }

  // === DECORATIVE GABLE — striped pattern (orange + cream) on upper left ===
  const gableDecW = 0.9, gableDecH = 0.5;
  const gableDecX = cx - wallW / 4;
  const gableDecY = Y + wallH - 0.25;
  // Background
  const gableBg = new THREE.Mesh(new THREE.BoxGeometry(gableDecW, gableDecH, 0.04), m(cream));
  gableBg.position.set(gableDecX, gableDecY - gableDecH / 2, frontZ + 0.01);
  h.add(gableBg);
  // Horizontal stripes (alternating orange and cream)
  const stripeCount = 7;
  for (let i = 0; i < stripeCount; i++) {
    const stripeColor = i % 2 === 0 ? 0xE07830 : cream;
    const stripeH = gableDecH / stripeCount;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(gableDecW - 0.04, stripeH - 0.005, 0.02), m(stripeColor));
    stripe.position.set(gableDecX, gableDecY - gableDecH + stripeH / 2 + i * stripeH, frontZ + 0.03);
    h.add(stripe);
  }
  // Frame around striped panel
  const gableFrameT = new THREE.Mesh(new THREE.BoxGeometry(gableDecW + 0.04, 0.03, 0.05), m(peachDark));
  gableFrameT.position.set(gableDecX, gableDecY + 0.015, frontZ + 0.02);
  h.add(gableFrameT);
  const gableFrameB = new THREE.Mesh(new THREE.BoxGeometry(gableDecW + 0.04, 0.03, 0.05), m(peachDark));
  gableFrameB.position.set(gableDecX, gableDecY - gableDecH - 0.015, frontZ + 0.02);
  h.add(gableFrameB);

  // === UPPER FLOOR ===
  const f2Y = Y + floor1H;

  // Window with flower box (right side, upper)
  const uwX = cx + wallW / 4;
  const uwW = 0.6, uwH = 0.7;
  const uwY = f2Y + 0.2 + uwH / 2;
  // Upper window — 4 glass panes with frame (no z-fighting)
  const uwFrameOuter = new THREE.Mesh(new THREE.BoxGeometry(uwW + 0.08, uwH + 0.08, 0.06), m(cream));
  uwFrameOuter.position.set(uwX, uwY, frontZ - 0.01);
  h.add(uwFrameOuter);
  const uwPaneW = uwW / 2 - 0.02, uwPaneH = uwH / 2 - 0.02;
  for (const qx of [-1, 1]) {
    for (const qy of [-1, 1]) {
      const pane = new THREE.Mesh(
        new THREE.BoxGeometry(uwPaneW, uwPaneH, 0.06),
        new THREE.MeshBasicMaterial({ color: 0xA8D4E6 }),
      );
      pane.position.set(uwX + qx * (uwW / 4), uwY + qy * (uwH / 4), frontZ);
      h.add(pane);
    }
  }
  const uwVdiv = new THREE.Mesh(new THREE.BoxGeometry(0.03, uwH + 0.08, 0.07), m(cream));
  uwVdiv.position.set(uwX, uwY, frontZ);
  h.add(uwVdiv);
  const uwHdiv = new THREE.Mesh(new THREE.BoxGeometry(uwW + 0.08, 0.03, 0.07), m(cream));
  uwHdiv.position.set(uwX, uwY, frontZ);
  h.add(uwHdiv);
  // Flower box under window
  const fboxW = uwW + 0.1;
  const fbox = new THREE.Mesh(new THREE.BoxGeometry(fboxW, 0.08, 0.1), m(0x6B4226));
  fbox.position.set(uwX, f2Y + 0.16, frontZ + 0.05);
  h.add(fbox);
  // Flowers in box
  const flowerColors = [0xFF6B9D, 0xFFD93D, 0xFF8A65, 0xC084FC, 0xFF6B9D];
  for (let i = 0; i < 5; i++) {
    const flower = new THREE.Mesh(new THREE.IcosahedronGeometry(0.025, 0), m(flowerColors[i]));
    flower.position.set(uwX - fboxW / 2 + 0.08 + i * (fboxW - 0.16) / 4, f2Y + 0.24, frontZ + 0.05);
    h.add(flower);
  }
  // Green leaves
  for (let i = 0; i < 4; i++) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.02), m(0x4A9E2F));
    leaf.position.set(uwX - fboxW / 2 + 0.1 + i * (fboxW - 0.2) / 3, f2Y + 0.21, frontZ + 0.06);
    h.add(leaf);
  }

  // === LOWER FLOOR — arched entrance with metal gate (left) + window (right) ===

  // Arched entrance (left side)
  const archX = cx - wallW / 4 - 0.05;
  const archW = 0.55, archH = 1.05;
  // Arch frame
  const archFrame = new THREE.Mesh(new THREE.BoxGeometry(archW + 0.1, archH + 0.06, 0.06), m(cream));
  archFrame.position.set(archX, Y + archH / 2 + 0.1, frontZ);
  h.add(archFrame);
  // Arch top (rounded — approximation with smaller boxes)
  const archTopR = archW / 2;
  for (let a = 0; a <= 8; a++) {
    const angle = (a / 8) * Math.PI;
    const ax = Math.cos(angle) * archTopR;
    const ay = Math.sin(angle) * archTopR;
    const archBlock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.07), m(cream));
    archBlock.position.set(archX + ax, Y + archH + 0.1 + ay - archTopR, frontZ);
    h.add(archBlock);
  }
  // Dark recessed interior
  const archInterior = new THREE.Mesh(new THREE.BoxGeometry(archW - 0.04, archH - 0.1, 0.08), m(0x2a2420));
  archInterior.position.set(archX, Y + archH / 2 + 0.08, frontZ - 0.02);
  h.add(archInterior);
  // Ornamental metal gate bars (vertical)
  for (let i = 0; i < 5; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, archH - 0.2, 6), m(0x444444));
    bar.position.set(archX - archW / 2 + 0.08 + i * (archW - 0.16) / 4, Y + archH / 2 + 0.08, frontZ + 0.01);
    h.add(bar);
  }
  // Gate horizontal bars
  for (const gy of [0.3, 0.6, 0.9]) {
    const hbar = new THREE.Mesh(new THREE.BoxGeometry(archW - 0.08, 0.012, 0.015), m(0x444444));
    hbar.position.set(archX, Y + gy, frontZ + 0.01);
    h.add(hbar);
  }
  // Ornamental scroll at top of gate
  const scroll = new THREE.Mesh(new THREE.BoxGeometry(archW - 0.12, 0.04, 0.02), m(0x555555));
  scroll.position.set(archX, Y + archH, frontZ + 0.015);
  h.add(scroll);
  for (const ss of [-1, 0, 1]) {
    const curl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.02, 0), m(0x555555));
    curl.position.set(archX + ss * 0.12, Y + archH + 0.02, frontZ + 0.02);
    h.add(curl);
  }

  // Gate latch / trinco
  const latchPlate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.015), m(0x555555));
  latchPlate.position.set(archX + 0.15, Y + 0.55, frontZ + 0.025);
  h.add(latchPlate);
  const latchHandle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.015, 0.025), m(0x666666));
  latchHandle.position.set(archX + 0.15, Y + 0.56, frontZ + 0.04);
  h.add(latchHandle);
  const latchBolt = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.04, 0.01), m(0x444444));
  latchBolt.position.set(archX + 0.15, Y + 0.53, frontZ + 0.035);
  h.add(latchBolt);

  // Welcome mat — in front of arch door, inside rotated group
  const matY = 0.22;
  const matZ = frontZ + 0.25;
  const matBase = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.35), m(0x6B4226));
  matBase.position.set(archX, matY, matZ);
  h.add(matBase);
  const matBorder = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.031, 0.31), m(0x8B6B4A));
  matBorder.position.set(archX, matY + 0.002, matZ);
  h.add(matBorder);
  const matInner = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.032, 0.22), m(0x5A3A1E));
  matInner.position.set(archX, matY + 0.004, matZ);
  h.add(matInner);
  const matStripe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.033, 0.03), m(0x9E7E5A));
  matStripe.position.set(archX, matY + 0.006, matZ);
  h.add(matStripe);

  // Window (right side, lower)
  const lwX = cx + wallW / 4 + 0.05;
  const lwW = 0.6, lwH = 0.65;
  const lwY = Y + 0.3 + lwH / 2;
  // Lower window — 4 glass panes with frame (no z-fighting)
  const lwFrameOuter = new THREE.Mesh(new THREE.BoxGeometry(lwW + 0.08, lwH + 0.08, 0.06), m(cream));
  lwFrameOuter.position.set(lwX, lwY, frontZ - 0.01);
  h.add(lwFrameOuter);
  const lwPaneW = lwW / 2 - 0.02, lwPaneH = lwH / 2 - 0.02;
  for (const qx of [-1, 1]) {
    for (const qy of [-1, 1]) {
      const pane = new THREE.Mesh(
        new THREE.BoxGeometry(lwPaneW, lwPaneH, 0.06),
        new THREE.MeshBasicMaterial({ color: 0xA8D4E6 }),
      );
      pane.position.set(lwX + qx * (lwW / 4), lwY + qy * (lwH / 4), frontZ);
      h.add(pane);
    }
  }
  const lwVdiv = new THREE.Mesh(new THREE.BoxGeometry(0.03, lwH + 0.08, 0.07), m(cream));
  lwVdiv.position.set(lwX, lwY, frontZ);
  h.add(lwVdiv);
  const lwHdiv = new THREE.Mesh(new THREE.BoxGeometry(lwW + 0.08, 0.03, 0.07), m(cream));
  lwHdiv.position.set(lwX, lwY, frontZ);
  h.add(lwHdiv);
  // Sill
  const lwSill = new THREE.Mesh(new THREE.BoxGeometry(lwW + 0.12, 0.03, 0.08), m(cream));
  lwSill.position.set(lwX, Y + 0.28, frontZ + 0.02);
  h.add(lwSill);

  // === COLONIAL WALL LANTERNS ===
  const lanternPositions = [
    // Ground floor — flanking arch and window
    { lx: cx - 0.15, ly: Y + 0.95 },
    { lx: cx + wallW / 4 - 0.45, ly: Y + 0.95 },
  ];
  for (const { lx, ly } of lanternPositions) {
    // Bracket
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.08), m(0x3a3020));
    bracket.position.set(lx, ly + 0.04, frontZ + 0.04);
    h.add(bracket);
    // Lantern body
    const lanternBody = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.06), m(0x3a3020));
    lanternBody.position.set(lx, ly, frontZ + 0.08);
    h.add(lanternBody);
    // Lantern cap
    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.04, 4), m(0x3a3020));
    lanternCap.position.set(lx, ly + 0.07, frontZ + 0.08);
    h.add(lanternCap);
    // Glass glow
    const lanternGlow = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.04), g(0xFFEEAA));
    lanternGlow.position.set(lx, ly, frontZ + 0.085);
    h.add(lanternGlow);
  }

  // === SIDE WINDOWS ===
  for (const sx of [-1, 1]) {
    const sideX = cx + sx * (wallW / 2 + 0.01);
    for (let floor = 0; floor < 2; floor++) {
      const fY = Y + floor * floor1H;
      const swW = 0.4, swH = 0.5;
      const swY = fY + swH / 2 + 0.35;
      const swFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, swH + 0.06, swW + 0.06), m(cream));
      swFrame.position.set(sideX, swY, cz);
      h.add(swFrame);
      const swGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, swH - 0.04, swW - 0.04), new THREE.MeshBasicMaterial({ color: 0xA8D4E6 }));
      swGlass.position.set(sideX, swY, cz);
      h.add(swGlass);
    }
  }

  // === BACK WINDOWS ===
  for (let floor = 0; floor < 2; floor++) {
    const fY = Y + floor * floor1H;
    const bwW = 0.5, bwH = 0.5;
    const bwY = fY + bwH / 2 + 0.35;
    const bwFrame = new THREE.Mesh(new THREE.BoxGeometry(bwW + 0.06, bwH + 0.06, 0.05), m(cream));
    bwFrame.position.set(cx, bwY, backZ);
    h.add(bwFrame);
    const bwGlass = new THREE.Mesh(new THREE.BoxGeometry(bwW - 0.04, bwH - 0.04, 0.06), new THREE.MeshBasicMaterial({ color: 0xA8D4E6 }));
    bwGlass.position.set(cx, bwY, backZ - 0.01);
    h.add(bwGlass);
  }

  // Rotate — PI/4 - 15 degrees (mirrored from house2, inclined toward center)
  const pivot = new THREE.Group();
  pivot.position.set(cx, 0, cz);
  h.position.set(-cx, 0, -cz);
  pivot.add(h);
  pivot.rotation.y = Math.PI / 4 - (15 * Math.PI / 180);
  group.add(pivot);


  return group;
}

function createStone(x, z) {
  const group = new THREE.Group();
  group.add(createGrassTile(x, z));

  const rng = seededRandom(x * 59 + z * 101);
  const stoneCount = 1 + Math.floor(rng() * 2);

  for (let i = 0; i < stoneCount; i++) {
    const r = 0.15 + rng() * 0.15;
    const h = 0.2 + rng() * 0.3;
    const geo = new THREE.DodecahedronGeometry(r, 0);
    const shade = 0.45 + rng() * 0.2;
    const mat = new THREE.MeshLambertMaterial({
      color: new THREE.Color(shade, shade, shade),
      flatShading: true,
    });
    const stone = new THREE.Mesh(geo, mat);
    stone.position.set(
      x + (rng() - 0.5) * 0.3,
      0.2 + h / 2,
      z + (rng() - 0.5) * 0.3,
    );
    stone.rotation.set(rng() * 0.5, rng() * Math.PI, rng() * 0.5);
    stone.scale.y = h / r;
    stone.castShadow = true;
    group.add(stone);
  }
  return group;
}

function createFlower(x, z) {
  const group = new THREE.Group();
  group.add(createGrassTile(x, z));

  const rng = seededRandom(x * 37 + z * 83);
  const flowerColors = [0xff6b9d, 0xffd93d, 0xc084fc, 0xff8a65, 0xef5350];
  const count = 3 + Math.floor(rng() * 4);

  for (let i = 0; i < count; i++) {
    const flowerGroup = new THREE.Group();

    const stemGeo = new THREE.CylinderGeometry(0.01, 0.015, 0.15, 4);
    const stemMat = new THREE.MeshLambertMaterial({ color: 0x4a9e2f, flatShading: true });
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.y = 0.075;
    flowerGroup.add(stem);

    const petalGeo = new THREE.IcosahedronGeometry(0.04, 0);
    const petalMat = new THREE.MeshLambertMaterial({
      color: flowerColors[Math.floor(rng() * flowerColors.length)],
      flatShading: true,
    });
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.position.y = 0.17;
    flowerGroup.add(petal);

    flowerGroup.position.set(
      x + (rng() - 0.5) * 0.7,
      0.2,
      z + (rng() - 0.5) * 0.7,
    );
    group.add(flowerGroup);
  }
  return group;
}

function createBush(x, z) {
  const group = new THREE.Group();
  group.add(createGrassTile(x, z));

  const rng = seededRandom(x * 43 + z * 79);
  const bushCount = 2 + Math.floor(rng() * 2);
  const bushColors = [0x2d6e2d, 0x3a8f3a, 0x267326];

  for (let i = 0; i < bushCount; i++) {
    const r = 0.12 + rng() * 0.12;
    const geo = new THREE.IcosahedronGeometry(r, 0);
    const mat = new THREE.MeshLambertMaterial({
      color: bushColors[Math.floor(rng() * bushColors.length)],
      flatShading: true,
    });
    const bush = new THREE.Mesh(geo, mat);
    bush.position.set(
      x + (rng() - 0.5) * 0.4,
      0.2 + r * 0.7,
      z + (rng() - 0.5) * 0.4,
    );
    bush.scale.y = 0.7;
    bush.castShadow = true;
    group.add(bush);
  }
  return group;
}

function createHill(x, z) {
  const group = new THREE.Group();

  const baseGeo = new THREE.BoxGeometry(1, 0.2, 1);
  const baseMat = new THREE.MeshLambertMaterial({ color: 0x4a9e2f, flatShading: true });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.set(x, 0.1, z);
  base.receiveShadow = true;
  group.add(base);

  const rng = seededRandom(x * 71 + z * 107);

  const coneCount = 1 + Math.floor(rng() * 2);
  for (let i = 0; i < coneCount; i++) {
    const r = 0.3 + rng() * 0.3;
    const h = 0.6 + rng() * 0.8;
    const faces = 4 + Math.floor(rng() * 3);
    const coneGeo = new THREE.ConeGeometry(r, h, faces);
    const shade = 0.35 + rng() * 0.15;
    const coneMat = new THREE.MeshLambertMaterial({
      color: new THREE.Color().setRGB(shade * 0.7, shade, shade * 0.6),
      flatShading: true,
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(
      x + (rng() - 0.5) * 0.3,
      0.2 + h / 2,
      z + (rng() - 0.5) * 0.3,
    );
    cone.castShadow = true;
    group.add(cone);
  }

  return group;
}

function createFenceTile(x, z) {
  const group = new THREE.Group();
  group.add(createGrassTile(x, z));
  const rng = seededRandom(x * 67 + z * 113);
  const m = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });

  // Determine fence direction based on position on border
  // Row 2 or 32 = horizontal (top/bottom edge), Col 2 or 32 = vertical (left/right edge)
  const isTopBottom = (z === 2 || z === MAP_SIZE - 3);
  const isLeftRight = (x === 2 || x === MAP_SIZE - 3);
  const isCorner = isTopBottom && isLeftRight;

  // Fence posts — placed along the fence direction
  if (isCorner) {
    // Single corner post
    const postH = 0.38;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, postH, 0.07), m(0x8B6B4A));
    post.position.set(x, 0.2 + postH / 2, z);
    post.castShadow = true;
    group.add(post);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.09), m(0x6B4F3A));
    cap.position.set(x, 0.2 + postH + 0.015, z);
    group.add(cap);
  } else {
    for (let i = 0; i < 2; i++) {
      const postH = 0.35 + rng() * 0.05;
      const px = isTopBottom ? x - 0.3 + i * 0.6 : x;
      const pz = isLeftRight ? z - 0.3 + i * 0.6 : z;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, postH, 0.06), m(0x8B6B4A));
      post.position.set(px, 0.2 + postH / 2, pz);
      post.castShadow = true;
      group.add(post);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.08), m(0x6B4F3A));
      cap.position.set(px, 0.2 + postH + 0.015, pz);
      group.add(cap);
    }
  }
  // Horizontal rails — only in the fence direction
  for (const rh of [0.15, 0.3]) {
    if (isTopBottom || isCorner) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.03, 0.025), m(0x9E7E5A));
      rail.position.set(x, 0.2 + rh, z);
      rail.castShadow = true;
      group.add(rail);
    }
    if (isLeftRight || isCorner) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.03, 0.98), m(0x9E7E5A));
      rail.position.set(x, 0.2 + rh, z);
      rail.castShadow = true;
      group.add(rail);
    }
  }

  // Detailed tree (every other fence tile)
  if ((x + z) % 2 === 0) {
    const treeGroup = new THREE.Group();
    const trunkH = 0.7 + rng() * 0.3;
    const trunkR = 0.06 + rng() * 0.04;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(trunkR * 0.7, trunkR, trunkH, 6),
      m(0x5C3A1E),
    );
    trunk.position.y = 0.2 + trunkH / 2;
    trunk.castShadow = true;
    treeGroup.add(trunk);
    // Bark detail rings
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.CylinderGeometry(trunkR + 0.005, trunkR + 0.008, 0.02, 6),
        m(0x4A2E16),
      );
      ring.position.y = 0.2 + 0.15 + i * (trunkH / 4);
      treeGroup.add(ring);
    }
    // Canopy layers (lush, multiple spheres)
    const canopyColors = [0x1B5E20, 0x2E7D32, 0x388E3C, 0x256B28];
    const canopyBase = 0.2 + trunkH * 0.6;
    const layerCount = 3 + Math.floor(rng() * 2);
    for (let i = 0; i < layerCount; i++) {
      const r = 0.25 + rng() * 0.15 - i * 0.04;
      const canopy = new THREE.Mesh(
        new THREE.IcosahedronGeometry(r, 1),
        m(canopyColors[Math.floor(rng() * canopyColors.length)]),
      );
      canopy.position.set(
        (rng() - 0.5) * 0.12,
        canopyBase + i * 0.18,
        (rng() - 0.5) * 0.12,
      );
      canopy.scale.y = 0.8;
      canopy.castShadow = true;
      treeGroup.add(canopy);
    }
    // Some exposed roots
    for (let i = 0; i < 2; i++) {
      const angle = rng() * Math.PI * 2;
      const root = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.02, 0.15, 4),
        m(0x5C3A1E),
      );
      root.position.set(Math.cos(angle) * 0.1, 0.22, Math.sin(angle) * 0.1);
      root.rotation.z = angle + Math.PI / 2;
      root.rotation.x = 0.8;
      treeGroup.add(root);
    }
    treeGroup.position.set(x, 0, z);
    group.add(treeGroup);
  }
  return group;
}

function createFadeTile(x, z) {
  const group = new THREE.Group();
  const rng = seededRandom(x * 47 + z * 89);

  // Outer ring (row/col 0,34) = more transparent; inner ring (row/col 1,33) = less
  const isOuterEdge = (x === 0 || x === MAP_SIZE - 1 || z === 0 || z === MAP_SIZE - 1);
  const opacity = isOuterEdge ? 0.15 : 0.45;

  const h = 0.2;
  const baseColor = new THREE.Color(rng() > 0.5 ? 0x6db33f : 0x4a9e2f);
  const mat = new THREE.MeshLambertMaterial({
    color: baseColor,
    flatShading: true,
    transparent: true,
    opacity,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, h, 1), mat);
  mesh.position.set(x, h / 2, z);
  mesh.receiveShadow = true;
  group.add(mesh);
  return group;
}

// --- Build the world ---

const creators = {
  [TILE.GRASS]: createGrassTile,
  [TILE.PATH]: createPathTile,
  [TILE.TREE]: createTree,
  [TILE.HOUSE]: createHouse,
  [TILE.STONE]: createStone,
  [TILE.FLOWER]: createFlower,
  [TILE.BUSH]: createBush,
  [TILE.HILL]: createHill,
  [TILE.HOUSE_WALL]: createGrassTile,
  [TILE.HOUSE_DOOR]: createDoorTile,
  [TILE.HOUSE2]: createHouse2,
  [TILE.HOUSE3]: createHouse3,
  [TILE.FENCE]: createFenceTile,
  [TILE.FADE]: createFadeTile,
};

export function buildWorld(scene) {
  const waterMeshes = [];

  // Build non-water tiles
  for (let z = 0; z < MAP.length; z++) {
    for (let x = 0; x < MAP[z].length; x++) {
      const type = MAP[z][x];
      if (type === TILE.WATER || type === TILE.POOL) continue; // handled separately
      const creator = creators[type];
      if (creator) {
        scene.add(creator(x, z));
      }
    }
  }

  // Build unified water surface
  const waterMesh = buildWaterSurface(scene);
  if (waterMesh) {
    waterMeshes.push(waterMesh);
  }

  // Build pool features (coping, deck, ladder)
  buildPool(scene);

  return { waterMeshes };
}

function buildPool(scene) {
  const m = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });

  // Pool bounds
  const px1 = 17, pz1 = 17, px2 = 21, pz2 = 21;
  const poolY = 0.2;
  const copingH = 0.06;
  const copingW = 0.12;
  const copingColor = 0xD0CCC0;
  const deckColor = 0xC8C0B0;
  const poolFloorColor = 0x6BAFCF;

  // Pool floor (visible through water)
  const poolFloor = new THREE.Mesh(
    new THREE.BoxGeometry(px2 - px1 + 1, 0.02, pz2 - pz1 + 1),
    m(poolFloorColor),
  );
  poolFloor.position.set((px1 + px2) / 2, 0.02, (pz1 + pz2) / 2);
  scene.add(poolFloor);

  // Pool inner walls (below water)
  const poolDepth = 0.12;
  const innerW = px2 - px1 + 1;
  const innerD = pz2 - pz1 + 1;
  const wallMat = m(0x88C8E0);
  // Front/back inner walls
  for (const sz of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(innerW, poolDepth, 0.02), wallMat);
    wall.position.set((px1 + px2) / 2, 0.02 + poolDepth / 2, (pz1 + pz2) / 2 + sz * (innerD / 2));
    scene.add(wall);
  }
  // Left/right inner walls
  for (const sx of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.02, poolDepth, innerD), wallMat);
    wall.position.set((px1 + px2) / 2 + sx * (innerW / 2), 0.02 + poolDepth / 2, (pz1 + pz2) / 2);
    scene.add(wall);
  }

  // Coping stones (pool edge) — individual stones around perimeter
  // Top edge (z = pz1 - 0.5)
  for (let x = px1; x <= px2; x++) {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.95, copingH, copingW), m(copingColor));
    stone.position.set(x, poolY + copingH / 2, pz1 - 0.5);
    stone.castShadow = true;
    scene.add(stone);
  }
  // Bottom edge (z = pz2 + 0.5)
  for (let x = px1; x <= px2; x++) {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.95, copingH, copingW), m(copingColor));
    stone.position.set(x, poolY + copingH / 2, pz2 + 0.5);
    stone.castShadow = true;
    scene.add(stone);
  }
  // Left edge (x = px1 - 0.5)
  for (let z = pz1; z <= pz2; z++) {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(copingW, copingH, 0.95), m(copingColor));
    stone.position.set(px1 - 0.5, poolY + copingH / 2, z);
    stone.castShadow = true;
    scene.add(stone);
  }
  // Right edge (x = px2 + 0.5)
  for (let z = pz1; z <= pz2; z++) {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(copingW, copingH, 0.95), m(copingColor));
    stone.position.set(px2 + 0.5, poolY + copingH / 2, z);
    stone.castShadow = true;
    scene.add(stone);
  }
  // Corner coping pieces
  for (const [cx, cz] of [[px1 - 0.5, pz1 - 0.5],[px2 + 0.5, pz1 - 0.5],[px1 - 0.5, pz2 + 0.5],[px2 + 0.5, pz2 + 0.5]]) {
    const corner = new THREE.Mesh(new THREE.BoxGeometry(copingW, copingH, copingW), m(copingColor));
    corner.position.set(cx, poolY + copingH / 2, cz);
    scene.add(corner);
  }

  // Deck stones (1 tile border around the pool)
  for (let z = pz1 - 1; z <= pz2 + 1; z++) {
    for (let x = px1 - 1; x <= px2 + 1; x++) {
      if (x >= px1 && x <= px2 && z >= pz1 && z <= pz2) continue;
      const deckTile = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.96), m(deckColor));
      deckTile.position.set(x, poolY + 0.04, z);
      deckTile.receiveShadow = true;
      scene.add(deckTile);
      const gapH = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.006, 0.015), m(0xAAA898));
      gapH.position.set(x, poolY + 0.085, z - 0.48);
      scene.add(gapH);
      const gapV = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.006, 0.98), m(0xAAA898));
      gapV.position.set(x - 0.48, poolY + 0.085, z);
      scene.add(gapV);
    }
  }

  // Chrome ladder — northwest face (left/west edge, near north corner)
  // West edge is at x = px1 - 0.5 = 16.5, ladder at z = 17
  const chrome = new THREE.MeshPhongMaterial({ color: 0xE8E8E8, shininess: 300, flatShading: true });
  const chromeDark = new THREE.MeshPhongMaterial({ color: 0xCCCCCC, shininess: 250, flatShading: true });
  const copingTop = poolY + copingH;
  const ladderZ = 17.5;
  const edgeX = px1 - 0.5; // 16.5
  const railSpacing = 0.18;
  const railR = 0.02;
  const handleH = 0.4;
  const poolBottom = 0.02;

  // Build as a single group, then position
  const ladderGroup = new THREE.Group();

  for (const side of [-1, 1]) {
    const rz = side * railSpacing;
    // Vertical rail going down into pool
    const vH = copingTop - poolBottom;
    const vRail = new THREE.Mesh(new THREE.CylinderGeometry(railR, railR, vH, 8), chrome);
    vRail.position.set(0.3, poolBottom + vH / 2, rz);
    ladderGroup.add(vRail);
    // Horizontal bar extending over coping toward deck
    const hBar = new THREE.Mesh(new THREE.CylinderGeometry(railR, railR, 0.35, 8), chrome);
    hBar.position.set(0.125, copingTop, rz);
    hBar.rotation.z = Math.PI / 2;
    ladderGroup.add(hBar);
  }

  // 4 rungs
  for (let i = 0; i < 4; i++) {
    const ry = poolBottom + 0.06 + i * ((copingTop - poolBottom - 0.1) / 3);
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, railSpacing * 2, 8), chromeDark);
    rung.position.set(0.3, ry, 0);
    rung.rotation.x = Math.PI / 2;
    ladderGroup.add(rung);
  }

  ladderGroup.position.set(edgeX, 0, ladderZ);
  scene.add(ladderGroup);

  // ============ FLAMINGO FLOAT ============
  // Pool water surface around y ≈ poolY+copingH. Float sits on top.
  const waterY = poolY + copingH;
  const pink = 0xff99bb;
  const pinkMat = m(pink);
  const beakMat = m(0xffaa55);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

  const flamingo = new THREE.Group();
  // Ring body (torus laid flat)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.12, 8, 14), pinkMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, waterY + 0.06, 0);
  flamingo.add(ring);
  // Tail (small upturned bit)
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.12), pinkMat);
  tail.position.set(-0.42, waterY + 0.16, 0.08);
  tail.rotation.z = 0.4;
  flamingo.add(tail);
  // Neck base
  const neckBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.18, 6), pinkMat);
  neckBase.position.set(0.32, waterY + 0.18, -0.05);
  neckBase.rotation.z = -0.3;
  flamingo.add(neckBase);
  // Neck upper (bent forward)
  const neckUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.3, 6), pinkMat);
  neckUpper.position.set(0.42, waterY + 0.4, -0.12);
  neckUpper.rotation.z = -0.5;
  flamingo.add(neckUpper);
  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), pinkMat);
  head.position.set(0.52, waterY + 0.58, -0.16);
  flamingo.add(head);
  // Beak (cone tilted down-forward)
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 4), beakMat);
  beak.rotation.z = -Math.PI / 2;
  beak.rotation.y = -0.2;
  beak.position.set(0.65, waterY + 0.55, -0.18);
  flamingo.add(beak);
  // Black beak tip (small cone)
  const beakTip = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.06, 4), m(0x222222));
  beakTip.rotation.z = -Math.PI / 2;
  beakTip.rotation.y = -0.2;
  beakTip.position.set(0.72, waterY + 0.53, -0.19);
  flamingo.add(beakTip);
  // Eye
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 4, 3), eyeMat);
  eye.position.set(0.56, waterY + 0.62, -0.23);
  flamingo.add(eye);
  // Small wing detail (slight darker pink patch on ring side)
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.16), m(0xff7799));
  wing.position.set(0.0, waterY + 0.13, 0.2);
  wing.rotation.y = 0.3;
  flamingo.add(wing);

  flamingo.position.set(19, 0, 19);
  flamingo.rotation.y = -0.4;
  scene.add(flamingo);
}

// Pool deck area (1 tile border around pool 17-21)
function isPoolDeck(tx, tz) {
  const px1 = 17, pz1 = 17, px2 = 21, pz2 = 21;
  if (tx >= px1 - 1 && tx <= px2 + 1 && tz >= pz1 - 1 && tz <= pz2 + 1) {
    if (tx >= px1 && tx <= px2 && tz >= pz1 && tz <= pz2) return false; // pool interior
    return true;
  }
  return false;
}

export function getTileHeight(x, z) {
  if (x < 0 || z < 0 || x >= MAP_SIZE || z >= MAP_SIZE) return 0.2;
  const type = MAP[z][x];
  if (type === TILE.WATER || type === TILE.POOL) return 0.15;
  if (isPoolDeck(x, z)) return 0.28;
  return 0.2 + simpleNoise(x, z);
}

// ========== INTERIOR ==========

export const DOOR_POS = { x: 14, z: 14 };
export const INTERIOR_SPAWN = { x: 4, z: 6 };
export const VILLAGE_SPAWN = { x: 14, z: 15 };

export const DOOR_POS_H2 = { x: 11, z: 18 };
export const INTERIOR2_SPAWN = { x: 4, z: 6 };
export const VILLAGE_SPAWN_H2 = { x: 11, z: 19 };

export const DOOR_POS_H3 = { x: 17, z: 12 };
export const INTERIOR3_GROUND_SPAWN = { x: 4, z: 6 };
export const INTERIOR3_UPPER_SPAWN = { x: 2, z: 2 };
export const VILLAGE_SPAWN_H3 = { x: 17, z: 13 };

export const INTERIOR_TILE = {
  WALL: 0,
  FLOOR: 1,
  KITCHEN: 2,
  BATHROOM: 3,
  EXIT: 4,
  STAIRS_UP: 5,
};

export const INTERIOR_MAP = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 1, 1, 1, 0, 2, 2, 2, 0],
  [0, 1, 1, 1, 1, 1, 2, 2, 2, 0],
  [0, 1, 1, 1, 1, 0, 0, 0, 0, 0],
  [0, 5, 1, 1, 1, 1, 0, 3, 3, 0],
  [0, 1, 1, 1, 1, 1, 1, 3, 3, 0],
  [0, 1, 1, 1, 1, 1, 0, 3, 3, 0],
  [0, 0, 0, 0, 4, 0, 0, 0, 0, 0],
];

export const INTERIOR_COLS = INTERIOR_MAP[0].length;
export const INTERIOR_ROWS = INTERIOR_MAP.length;
export const INTERIOR_WALKABLE = new Set([
  INTERIOR_TILE.FLOOR,
  INTERIOR_TILE.KITCHEN,
  INTERIOR_TILE.BATHROOM,
  INTERIOR_TILE.EXIT,
  INTERIOR_TILE.STAIRS_UP,
]);

export const INTERIOR_UPPER_TILE = {
  WALL: 0,
  FLOOR: 1,
  STAIRS_DOWN: 2,
};

export const INTERIOR_UPPER_MAP = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 2, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

export const INTERIOR_UPPER_COLS = INTERIOR_UPPER_MAP[0].length;
export const INTERIOR_UPPER_ROWS = INTERIOR_UPPER_MAP.length;
export const INTERIOR_UPPER_WALKABLE = new Set([
  INTERIOR_UPPER_TILE.FLOOR,
  INTERIOR_UPPER_TILE.STAIRS_DOWN,
]);
export const INTERIOR_UPPER_SPAWN = { x: 2, z: 4 };

export function buildInterior(parent) {
  const wallH = 0.5;
  const floorH = 0.05;
  const Y = 0.2; // base Y

  // Helper to add a mesh
  function add(mesh, shadow = true) {
    if (shadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }
  function box(w, h, d, color) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function cyl(rt, rb, h, segs, color) {
    return new THREE.Mesh(
      new THREE.CylinderGeometry(rt, rb, h, segs),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function ico(r, color) {
    return new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 0),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function glow(w, h, d, color) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ color }),
    );
  }

  // ============ FLOORS & WALLS ============
  for (let z = 0; z < INTERIOR_ROWS; z++) {
    for (let x = 0; x < INTERIOR_COLS; x++) {
      const type = INTERIOR_MAP[z][x];
      if (type === INTERIOR_TILE.WALL) {
        // Wall with baseboard
        const wall = box(1, wallH, 1, 0xd9cfc0);
        wall.position.set(x, Y + wallH / 2, z);
        add(wall);
        // Baseboard trim (darker strip at bottom)
        const trim = box(1.01, 0.03, 1.01, 0xa08060);
        trim.position.set(x, Y + 0.015, z);
        add(trim, false);
      } else {
        let color = 0xC4956A;
        if (type === INTERIOR_TILE.KITCHEN) color = 0xD4C5A0;
        if (type === INTERIOR_TILE.BATHROOM) color = 0xE0E0E0;
        if (type === INTERIOR_TILE.EXIT) color = 0x8B5E3C;
        if (type === INTERIOR_TILE.STAIRS_UP) color = 0xB08860;
        const floor = box(1, floorH, 1, color);
        floor.position.set(x, Y + floorH / 2, z);
        add(floor, false);
        // Floor plank lines for wood
        if (type === INTERIOR_TILE.FLOOR) {
          for (const lz of [-0.25, 0, 0.25]) {
            const line = box(0.95, 0.002, 0.02, 0xA07848);
            line.position.set(x, Y + floorH + 0.001, z + lz);
            add(line, false);
          }
        }
        // Tile grout for kitchen/bathroom
        if (type === INTERIOR_TILE.KITCHEN || type === INTERIOR_TILE.BATHROOM) {
          for (const lx of [-0.25, 0.25]) {
            const vl = box(0.015, 0.002, 0.95, 0xbbbbbb);
            vl.position.set(x + lx, Y + floorH + 0.001, z);
            add(vl, false);
          }
          for (const lz of [-0.25, 0.25]) {
            const hl = box(0.95, 0.002, 0.015, 0xbbbbbb);
            hl.position.set(x, Y + floorH + 0.001, z + lz);
            add(hl, false);
          }
        }
      }
    }
  }

  // ============ LIVING ROOM ============

  // --- Large rug (inside the L, under the coffee table) ---
  const rug = box(2.6, 0.012, 2.0, 0x8b2020);
  rug.position.set(2.5, Y + floorH + 0.006, 1.9);
  add(rug, false);
  const rugBorder = box(2.4, 0.013, 1.8, 0xc4793c);
  rugBorder.position.set(2.5, Y + floorH + 0.007, 1.9);
  add(rugBorder, false);
  const rugInner = box(2.0, 0.014, 1.4, 0x8b2020);
  rugInner.position.set(2.5, Y + floorH + 0.008, 1.9);
  add(rugInner, false);
  const rugCenter = box(0.5, 0.015, 0.5, 0xd4a855);
  rugCenter.position.set(2.5, Y + floorH + 0.009, 1.9);
  add(rugCenter, false);

  // --- L-shaped couch (NW corner, brown leather) ---
  const couchColor = 0x6B4A30;
  const couchBackColor = 0x4a3520;
  const couchCushionColor = 0x8B6B4A;
  const couchTrimColor = 0x3a2a15;
  // North leg seat (along north wall)
  const couchSeatN = box(3.0, 0.18, 0.6, couchColor);
  couchSeatN.position.set(2.0, Y + 0.24, 1.1);
  add(couchSeatN);
  // West leg seat (along west wall)
  const couchSeatW = box(0.6, 0.18, 2.0, couchColor);
  couchSeatW.position.set(1.1, Y + 0.24, 1.5);
  add(couchSeatW);
  // North backrest
  const couchBackN = box(3.0, 0.3, 0.1, couchBackColor);
  couchBackN.position.set(2.0, Y + 0.38, 0.75);
  add(couchBackN);
  // West backrest
  const couchBackW = box(0.1, 0.3, 2.0, couchBackColor);
  couchBackW.position.set(0.75, Y + 0.38, 1.5);
  add(couchBackW);
  // NW corner finish: filler block where backs meet (seals the seam)
  const cornerBackFill = box(0.1, 0.32, 0.1, couchBackColor);
  cornerBackFill.position.set(0.75, Y + 0.39, 0.75);
  add(cornerBackFill);
  // NW corner accent: raised cushion block softening the angle
  const cornerAccent = box(0.6, 0.1, 0.6, couchCushionColor);
  cornerAccent.position.set(1.1, Y + 0.38, 1.1);
  add(cornerAccent);
  // Top trim along backrests (decorative piping)
  const trimN = box(3.0, 0.04, 0.12, couchTrimColor);
  trimN.position.set(2.0, Y + 0.55, 0.77);
  add(trimN, false);
  const trimW = box(0.12, 0.04, 2.0, couchTrimColor);
  trimW.position.set(0.77, Y + 0.55, 1.5);
  add(trimW, false);
  const trimCorner = box(0.12, 0.04, 0.12, couchTrimColor);
  trimCorner.position.set(0.77, Y + 0.55, 0.77);
  add(trimCorner, false);
  // Armrest east (end of north leg)
  const armE = box(0.1, 0.22, 0.6, couchBackColor);
  armE.position.set(3.55, Y + 0.26, 1.1);
  add(armE);
  // Armrest south (end of west leg)
  const armS = box(0.6, 0.22, 0.1, couchBackColor);
  armS.position.set(1.1, Y + 0.26, 2.55);
  add(armS);
  // Cushions on north leg (start past NW corner accent, end before east armrest)
  for (const cx of [1.85, 2.5, 3.15]) {
    const cushion = box(0.55, 0.06, 0.45, couchCushionColor);
    cushion.position.set(cx, Y + 0.36, 1.1);
    add(cushion);
  }
  // Cushions on west leg (start past NW corner accent, end before south armrest)
  for (const cz of [1.7, 2.2]) {
    const cushion = box(0.45, 0.06, 0.45, couchCushionColor);
    cushion.position.set(1.1, Y + 0.36, cz);
    add(cushion);
  }

  // --- Coffee table (center of L, bigger) ---
  const tTop = box(0.9, 0.04, 0.55, 0x8B6B4A);
  tTop.position.set(2.5, Y + 0.3, 1.9);
  add(tTop);
  for (const dx of [-0.38, 0.38]) {
    for (const dz of [-0.2, 0.2]) {
      const tLeg = box(0.04, 0.1, 0.04, 0x6B4A30);
      tLeg.position.set(2.5 + dx, Y + 0.25, 1.9 + dz);
      add(tLeg);
    }
  }
  // Books on table
  const book1 = box(0.15, 0.04, 0.1, 0x993333);
  book1.position.set(2.3, Y + 0.34, 1.85);
  add(book1);
  const book2 = box(0.12, 0.03, 0.09, 0x336699);
  book2.position.set(2.35, Y + 0.37, 1.87);
  book2.rotation.y = 0.3;
  add(book2);
  // Mug on table
  const mug = cyl(0.03, 0.035, 0.06, 6, 0xeeeeee);
  mug.position.set(2.75, Y + 0.35, 1.95);
  add(mug);
  const mugH = box(0.015, 0.035, 0.03, 0xeeeeee);
  mugH.position.set(2.78, Y + 0.35, 1.95);
  add(mugH, false);

  // --- TV stand + TV (shifted 1 tile west, rotated 45° left to face NW) ---
  const tvGroup = new THREE.Group();
  tvGroup.position.set(2.8, Y, 3.15);
  tvGroup.rotation.y = 0;
  parent.add(tvGroup);
  const tvStand = box(1.0, 0.2, 0.3, 0x4a3520);
  tvStand.position.set(0, 0.15, 0);
  tvStand.castShadow = true; tvStand.receiveShadow = true;
  tvGroup.add(tvStand);
  const tvFrame = box(0.8, 0.45, 0.04, 0x111111);
  tvFrame.position.set(0, 0.5, -0.03);
  tvFrame.castShadow = true; tvFrame.receiveShadow = true;
  tvGroup.add(tvFrame);
  const tvScreen = glow(0.72, 0.38, 0.01, 0x223355);
  tvScreen.position.set(0, 0.5, -0.07);
  tvGroup.add(tvScreen);

  // --- Floor lamp (against west wall, between sofa and stairs) ---
  const lampPole = cyl(0.02, 0.02, 0.35, 5, 0x444444);
  lampPole.position.set(0.8, Y + 0.4, 3.0);
  add(lampPole);
  const lampBase = cyl(0.08, 0.1, 0.03, 6, 0x333333);
  lampBase.position.set(0.8, Y + 0.22, 3.0);
  add(lampBase);
  const shadeGeo = new THREE.ConeGeometry(0.12, 0.15, 6);
  const shadeMat = new THREE.MeshLambertMaterial({ color: 0xf5e6c8, flatShading: true, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(shadeGeo, shadeMat);
  shade.position.set(0.8, Y + 0.6, 3.0);
  shade.rotation.x = Math.PI;
  add(shade);
  const lampGlow = glow(0.06, 0.06, 0.06, 0xfff5dd);
  lampGlow.position.set(0.8, Y + 0.56, 3.0);
  add(lampGlow, false);
  const lampLight = new THREE.PointLight(0xffe8c0, 1.5, 5);
  lampLight.position.set(0.8, Y + 0.6, 3.0);
  parent.add(lampLight);

  // --- Secondary floor lamp (north wall, east of sofa) ---
  const lamp2Pole = cyl(0.02, 0.02, 0.35, 5, 0x444444);
  lamp2Pole.position.set(4.0, Y + 0.4, 0.8);
  add(lamp2Pole);
  const lamp2Base = cyl(0.08, 0.1, 0.03, 6, 0x333333);
  lamp2Base.position.set(4.0, Y + 0.22, 0.8);
  add(lamp2Base);
  const shade2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.15, 6),
    new THREE.MeshLambertMaterial({ color: 0xf5e6c8, flatShading: true, side: THREE.DoubleSide }),
  );
  shade2.position.set(4.0, Y + 0.6, 0.8);
  shade2.rotation.x = Math.PI;
  add(shade2);
  const lamp2Glow = glow(0.06, 0.06, 0.06, 0xfff5dd);
  lamp2Glow.position.set(4.0, Y + 0.56, 0.8);
  add(lamp2Glow, false);
  const lamp2Light = new THREE.PointLight(0xffe8c0, 1.5, 5);
  lamp2Light.position.set(4.0, Y + 0.6, 0.8);
  parent.add(lamp2Light);

  // --- Wall art / Paintings ---
  // Large painting on north wall, raised to clear sofa back
  const paintingYL = Y + wallH * 0.78;
  const frameL = box(0.6, 0.35, 0.03, 0x5a3a1a);
  frameL.position.set(2.5, paintingYL, 0.52);
  add(frameL);
  const canvasL = box(0.5, 0.27, 0.02, 0x4488aa);
  canvasL.position.set(2.5, paintingYL, 0.51);
  add(canvasL, false);
  const mtn1 = new THREE.Mesh(
    new THREE.ConeGeometry(0.09, 0.11, 3),
    new THREE.MeshBasicMaterial({ color: 0x557755 }),
  );
  mtn1.position.set(2.4, paintingYL - 0.04, 0.505);
  add(mtn1, false);
  const mtn2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.07, 0.09, 3),
    new THREE.MeshBasicMaterial({ color: 0x668866 }),
  );
  mtn2.position.set(2.6, paintingYL - 0.055, 0.505);
  add(mtn2, false);

  // Small painting on east wall (thin in x, facing west)
  const frameS = box(0.03, 0.25, 0.3, 0x8B6B4A);
  frameS.position.set(4.48, Y + wallH * 0.7, 1.0);
  add(frameS);
  const canvasS = box(0.02, 0.17, 0.22, 0xcc8844);
  canvasS.position.set(4.47, Y + wallH * 0.7, 1.0);
  add(canvasS, false);

  // --- Potted plant (SW corner of sala/corridor) ---
  const pot1 = cyl(0.08, 0.1, 0.12, 6, 0xb05030);
  pot1.position.set(1.2, Y + 0.28, 6.3);
  add(pot1);
  const soil1 = cyl(0.075, 0.075, 0.02, 6, 0x3a2a1a);
  soil1.position.set(1.2, Y + 0.35, 6.3);
  add(soil1, false);
  for (let i = 0; i < 5; i++) {
    const leaf = ico(0.06, [0x2d6e2d, 0x3a8f3a, 0x228833][i % 3]);
    const angle = (i / 5) * Math.PI * 2;
    leaf.position.set(
      1.2 + Math.cos(angle) * 0.08,
      Y + 0.42 + i * 0.03,
      6.3 + Math.sin(angle) * 0.08,
    );
    leaf.scale.set(1, 0.6, 1);
    add(leaf);
  }

  // --- Bookshelf (against west wall, south of stairs) ---
  const shelfColor = 0x6B4A30;
  const shelfBack = box(0.08, 0.4, 0.5, shelfColor);
  shelfBack.position.set(0.55, Y + 0.42, 5.3);
  add(shelfBack);
  for (const sy of [0.25, 0.38, 0.51]) {
    const shelf = box(0.25, 0.02, 0.5, shelfColor);
    shelf.position.set(0.65, Y + sy, 5.3);
    add(shelf);
  }
  const bookColors = [0xcc3333, 0x3366cc, 0x33aa55, 0xddaa33, 0x8844aa, 0xdd6633];
  for (let row = 0; row < 3; row++) {
    const by = Y + 0.27 + row * 0.13;
    const numBooks = 3 + Math.floor(Math.random() * 2);
    for (let b = 0; b < numBooks; b++) {
      const bh = 0.08 + Math.random() * 0.03;
      const bk = box(0.06, bh, 0.03 + Math.random() * 0.02, bookColors[(row * 3 + b) % bookColors.length]);
      bk.position.set(0.65, by + bh / 2, 5.1 + b * 0.1);
      add(bk);
    }
  }

  // ============ KITCHEN ============

  // --- Counter + stove ---
  const counter = box(1.4, 0.38, 0.5, 0xdddddd);
  counter.position.set(7.5, Y + 0.24, 1.2);
  add(counter);
  // Counter top (darker)
  const counterTop = box(1.42, 0.03, 0.52, 0x666666);
  counterTop.position.set(7.5, Y + 0.44, 1.2);
  add(counterTop);
  // Burners
  for (const dx of [-0.25, 0.25]) {
    for (const dz of [-0.08, 0.08]) {
      const burner = cyl(0.06, 0.06, 0.015, 8, 0x222222);
      burner.position.set(7.5 + dx, Y + 0.46, 1.2 + dz);
      add(burner, false);
    }
  }
  // Pan on burner
  const pan = cyl(0.07, 0.08, 0.03, 8, 0x444444);
  pan.position.set(7.25, Y + 0.48, 1.12);
  add(pan);
  const panHandle = box(0.02, 0.015, 0.12, 0x333333);
  panHandle.position.set(7.25, Y + 0.48, 1.0);
  add(panHandle, false);

  // --- Fridge ---
  const fridgeBody = box(0.45, 0.75, 0.4, 0xf0f0f0);
  fridgeBody.position.set(6.3, Y + 0.58, 1.2);
  add(fridgeBody);
  // Fridge line (door separator)
  const fridgeLine = box(0.46, 0.008, 0.02, 0xcccccc);
  fridgeLine.position.set(6.3, Y + 0.7, 1.4);
  add(fridgeLine, false);
  // Handles
  for (const hy of [0.5, 0.8]) {
    const fh = box(0.03, 0.1, 0.02, 0xaaaaaa);
    fh.position.set(6.3, Y + hy, 1.42);
    add(fh, false);
  }

  // --- Kitchen table with chairs ---
  const kTable = box(0.7, 0.04, 0.5, 0x9B7B5A);
  kTable.position.set(7.5, Y + 0.3, 2.2);
  add(kTable);
  for (const dx of [-0.28, 0.28]) {
    for (const dz of [-0.18, 0.18]) {
      const kLeg = box(0.04, 0.1, 0.04, 0x7B5B3A);
      kLeg.position.set(7.5 + dx, Y + 0.25, 2.2 + dz);
      add(kLeg);
    }
  }
  // Plates on kitchen table
  const plate1 = cyl(0.06, 0.06, 0.01, 8, 0xffffff);
  plate1.position.set(7.35, Y + 0.33, 2.15);
  add(plate1, false);
  const plate2 = cyl(0.06, 0.06, 0.01, 8, 0xffffff);
  plate2.position.set(7.65, Y + 0.33, 2.25);
  add(plate2, false);
  // Glass
  const glass = cyl(0.025, 0.02, 0.06, 6, 0xaaddff);
  glass.position.set(7.7, Y + 0.35, 2.1);
  add(glass);

  // Chairs
  for (const dz of [-0.35, 0.35]) {
    const chairSeat = box(0.25, 0.03, 0.25, 0x8B6B4A);
    chairSeat.position.set(7.5, Y + 0.22, 2.2 + dz);
    add(chairSeat);
    for (const clx of [-0.09, 0.09]) {
      for (const clz of [-0.09, 0.09]) {
        const cLeg = box(0.025, 0.06, 0.025, 0x6B4A30);
        cLeg.position.set(7.5 + clx, Y + 0.19, 2.2 + dz + clz);
        add(cLeg);
      }
    }
    // Chair back
    const chairBack = box(0.25, 0.18, 0.03, 0x8B6B4A);
    chairBack.position.set(7.5, Y + 0.33, 2.2 + dz + (dz > 0 ? 0.12 : -0.12));
    add(chairBack);
  }

  // --- Kitchen wall art ---
  const kFrame = box(0.25, 0.2, 0.03, 0xaa8855);
  kFrame.position.set(8.45, Y + wallH * 0.7, 1.8);
  kFrame.rotation.y = Math.PI / 2;
  add(kFrame);
  const kCanvas = box(0.18, 0.14, 0.02, 0xffcc66);
  kCanvas.position.set(8.44, Y + wallH * 0.7, 1.8);
  kCanvas.rotation.y = Math.PI / 2;
  add(kCanvas, false);

  // --- Kitchen plant (small herb pot) ---
  const herbPot = cyl(0.04, 0.05, 0.06, 6, 0xcc7744);
  herbPot.position.set(8.1, Y + 0.46, 1.15);
  add(herbPot);
  for (let i = 0; i < 3; i++) {
    const herb = ico(0.03, 0x44aa44);
    herb.position.set(8.1 + (i - 1) * 0.03, Y + 0.52 + i * 0.02, 1.15);
    add(herb);
  }

  // ============ BATHROOM ============

  // --- Toilet (against north wall, facing south) ---
  const toiletTank = box(0.28, 0.22, 0.12, 0xf0f0f0);
  toiletTank.position.set(8.2, Y + 0.38, 3.58);
  add(toiletTank);
  const toiletBowl = box(0.3, 0.18, 0.35, 0xf5f5f5);
  toiletBowl.position.set(8.2, Y + 0.31, 3.80);
  add(toiletBowl);
  const toiletLid = box(0.26, 0.02, 0.2, 0xf8f8f8);
  toiletLid.position.set(8.2, Y + 0.41, 3.85);
  add(toiletLid);
  const flush = cyl(0.02, 0.02, 0.015, 6, 0xcccccc);
  flush.position.set(8.2, Y + 0.5, 3.58);
  add(flush, false);

  // --- Sink ---
  // Vanity cabinet
  const vanity = box(0.45, 0.3, 0.3, 0xdddddd);
  vanity.position.set(7.2, Y + 0.37, 4.15);
  add(vanity);
  // Sink basin
  const basin = box(0.3, 0.04, 0.2, 0xeeeeff);
  basin.position.set(7.2, Y + 0.53, 4.15);
  add(basin);
  // Faucet
  const faucetBase = cyl(0.015, 0.02, 0.08, 5, 0xcccccc);
  faucetBase.position.set(7.2, Y + 0.58, 4.03);
  add(faucetBase);
  const faucetSpout = box(0.015, 0.015, 0.06, 0xbbbbbb);
  faucetSpout.position.set(7.2, Y + 0.62, 4.08);
  add(faucetSpout, false);

  // --- Mirror above sink ---
  const mirrorFrame = box(0.35, 0.3, 0.02, 0xcccccc);
  mirrorFrame.position.set(7.2, Y + wallH * 0.7, 3.52);
  add(mirrorFrame);
  const mirror = glow(0.3, 0.25, 0.01, 0x99bbdd);
  mirror.position.set(7.2, Y + wallH * 0.7, 3.53);
  add(mirror, false);

  // --- Towel rack ---
  const rack = box(0.3, 0.02, 0.02, 0xaaaaaa);
  rack.position.set(8.45, Y + 0.38, 4.3);
  rack.rotation.y = Math.PI / 2;
  add(rack, false);
  // Towel
  const towel = box(0.25, 0.15, 0.02, 0x66aacc);
  towel.position.set(8.44, Y + 0.3, 4.3);
  towel.rotation.y = Math.PI / 2;
  add(towel, false);

  // --- Bath mat ---
  const bathMat = box(0.4, 0.008, 0.3, 0x88bbaa);
  bathMat.position.set(7.5, Y + floorH + 0.004, 4.5);
  add(bathMat, false);

  // --- Small plant in bathroom ---
  const bPot = cyl(0.03, 0.04, 0.05, 6, 0xeeeeee);
  bPot.position.set(7.2, Y + 0.58, 4.28);
  add(bPot);
  const bPlant = ico(0.04, 0x33aa55);
  bPlant.position.set(7.2, Y + 0.64, 4.28);
  bPlant.scale.set(1, 0.7, 1);
  add(bPlant);

  // ============ SHOWER BOX (south wall) ============
  const showerGlassMat = new THREE.MeshLambertMaterial({
    color: 0xbbddee, flatShading: true, transparent: true, opacity: 0.28,
  });
  // Raised tile tray
  const showerTray = box(1.8, 0.04, 1.2, 0xc8ccd0);
  showerTray.position.set(7.5, Y + floorH + 0.02, 5.9);
  add(showerTray, false);
  for (const gx of [7.0, 7.5, 8.0]) {
    const gl = box(0.012, 0.002, 1.18, 0x888888);
    gl.position.set(gx, Y + floorH + 0.042, 5.9);
    add(gl, false);
  }
  for (const gz of [5.4, 5.9, 6.4]) {
    const gl = box(1.78, 0.002, 0.012, 0x888888);
    gl.position.set(7.5, Y + floorH + 0.042, gz);
    add(gl, false);
  }
  // Drain
  const showerDrain = cyl(0.04, 0.04, 0.008, 8, 0x666666);
  showerDrain.position.set(7.5, Y + floorH + 0.046, 5.9);
  add(showerDrain, false);
  // Glass walls (N + W; S uses bathroom south wall, E uses bathroom east wall)
  const glassN = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 0.03), showerGlassMat);
  glassN.position.set(7.5, Y + 0.275, 5.3);
  add(glassN, false);
  const glassW = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.45, 1.2), showerGlassMat);
  glassW.position.set(6.6, Y + 0.275, 5.9);
  add(glassW, false);
  // Metal top rails + NW corner post
  const railN = box(1.8, 0.02, 0.05, 0xbbbbbb);
  railN.position.set(7.5, Y + wallH - 0.01, 5.3);
  add(railN, false);
  const railW = box(0.05, 0.02, 1.2, 0xbbbbbb);
  railW.position.set(6.6, Y + wallH - 0.01, 5.9);
  add(railW, false);
  const showerPost = box(0.05, 0.5, 0.05, 0xbbbbbb);
  showerPost.position.set(6.6, Y + wallH / 2, 5.3);
  add(showerPost, false);
  // Wall-mounted shower head (on south wall)
  const showerHeadBase = cyl(0.04, 0.04, 0.04, 6, 0xbbbbbb);
  showerHeadBase.rotation.x = Math.PI / 2;
  showerHeadBase.position.set(7.5, Y + wallH * 0.82, 6.47);
  add(showerHeadBase, false);
  const showerHead = cyl(0.09, 0.09, 0.025, 8, 0xaaaaaa);
  showerHead.rotation.x = Math.PI / 2;
  showerHead.position.set(7.5, Y + wallH * 0.82, 6.42);
  add(showerHead);
  // Water stream (glow)
  const waterStream = glow(0.1, 0.25, 0.08, 0xbbddff);
  waterStream.position.set(7.5, Y + wallH * 0.55, 6.4);
  add(waterStream, false);
  // Mixer / faucet control
  const showerMixer = cyl(0.028, 0.028, 0.03, 8, 0xcccccc);
  showerMixer.rotation.x = Math.PI / 2;
  showerMixer.position.set(7.5, Y + 0.4, 6.47);
  add(showerMixer, false);
  const showerKnob = box(0.06, 0.015, 0.03, 0xdddddd);
  showerKnob.position.set(7.5, Y + 0.43, 6.455);
  add(showerKnob, false);

  // ============ CORRIDOR ============

  // --- Hall runner rug ---
  const hallRug = box(2.0, 0.008, 0.5, 0x996633);
  hallRug.position.set(4.5, Y + floorH + 0.004, 6);
  add(hallRug, false);
  const hallRugStripe = box(1.8, 0.009, 0.1, 0xcc9944);
  hallRugStripe.position.set(4.5, Y + floorH + 0.005, 6);
  add(hallRugStripe, false);

  // --- Coat hooks near exit ---
  for (const dz of [-0.15, 0, 0.15]) {
    const hook = box(0.02, 0.04, 0.02, 0x888888);
    hook.position.set(0.52, Y + 0.4, 6.5 + dz);
    add(hook, false);
  }

  // --- Umbrella stand ---
  const umbrellaCan = cyl(0.05, 0.06, 0.14, 6, 0x555555);
  umbrellaCan.position.set(3.5, Y + 0.29, 6.6);
  add(umbrellaCan);
  // Umbrella
  const umbrellaStick = cyl(0.008, 0.008, 0.25, 4, 0x444444);
  umbrellaStick.position.set(3.52, Y + 0.42, 6.6);
  umbrellaStick.rotation.z = 0.15;
  add(umbrellaStick);
  const umbrellaTop = ico(0.04, 0xdd4444);
  umbrellaTop.position.set(3.55, Y + 0.56, 6.6);
  umbrellaTop.scale.set(1.5, 0.4, 1.5);
  add(umbrellaTop);

  // ============ EXIT DOOR ============
  const exitDoorFrame = box(0.7, 0.45, 0.1, 0x5a3a1a);
  exitDoorFrame.position.set(4, Y + 0.45, 7.0);
  add(exitDoorFrame);
  const exitDoor = box(0.55, 0.4, 0.06, 0x8B5E3C);
  exitDoor.position.set(4, Y + 0.42, 7.0);
  add(exitDoor);
  // Door knob
  const knob = cyl(0.02, 0.02, 0.02, 6, 0xddcc00);
  knob.position.set(4.2, Y + 0.4, 6.95);
  knob.rotation.z = Math.PI / 2;
  add(knob, false);

  // ============ CEILING LIGHTS ============
  // Living room
  const ceilLamp1 = cyl(0.15, 0.1, 0.04, 6, 0xf5e6c8);
  ceilLamp1.position.set(2.5, Y + wallH - 0.02, 2.0);
  add(ceilLamp1, false);
  const ceilGlow1 = glow(0.1, 0.02, 0.1, 0xfff8e0);
  ceilGlow1.position.set(2.5, Y + wallH - 0.05, 2.0);
  add(ceilGlow1, false);

  // Kitchen
  const ceilLamp2 = box(0.3, 0.02, 0.08, 0xeeeeee);
  ceilLamp2.position.set(7.5, Y + wallH - 0.02, 2.0);
  add(ceilLamp2, false);
  const ceilGlow2 = glow(0.25, 0.01, 0.06, 0xffffff);
  ceilGlow2.position.set(7.5, Y + wallH - 0.04, 2.0);
  add(ceilGlow2, false);

  // Bathroom
  const ceilLamp3 = cyl(0.06, 0.06, 0.02, 6, 0xeeeeee);
  ceilLamp3.position.set(7.8, Y + wallH - 0.02, 4.5);
  add(ceilLamp3, false);
  const ceilGlow3 = glow(0.04, 0.01, 0.04, 0xeeeeff);
  ceilGlow3.position.set(7.8, Y + wallH - 0.04, 4.5);
  add(ceilGlow3, false);

  // ============ STAIRS (UP) ============
  // Encostada na parede oeste: low east → high west
  for (let z = 0; z < INTERIOR_ROWS; z++) {
    for (let x = 0; x < INTERIOR_COLS; x++) {
      if (INTERIOR_MAP[z][x] !== INTERIOR_TILE.STAIRS_UP) continue;
      const steps = 5;
      for (let i = 0; i < steps; i++) {
        const step = box(0.18, 0.08, 0.9, 0x8b5e3c);
        step.position.set(x + 0.35 - i * 0.18, Y + floorH + 0.04 + i * 0.06, z);
        add(step);
      }
      for (const sz of [-0.42, 0.42]) {
        const rail = box(0.9, 0.25, 0.04, 0x5a3a1a);
        rail.position.set(x, Y + 0.3, z + sz);
        add(rail);
      }
    }
  }

  // Brighten kitchen: layer tag (for HemisphereLight) + emissive on materials
  parent.traverse(obj => {
    if (obj.isMesh && obj.position.x >= 5.5 && obj.position.x <= 9.5 &&
        obj.position.z >= -0.5 && obj.position.z <= 3.5) {
      const gp = obj.geometry?.parameters;
      const isWall = gp && gp.width === 1 && gp.depth === 1 && gp.height === 0.5;
      const isTrim = gp && gp.width === 1.01 && gp.depth === 1.01 && gp.height === 0.03;
      // Walls and baseboards: keep the house's original color/look
      if (isWall || isTrim) return;
      obj.layers.enable(1);
      const isFloor = gp && gp.width === 1 && gp.depth === 1 && gp.height === 0.05;
      if (isFloor && obj.material && obj.material.color) {
        obj.material.color.setHex(0xf0f0f0);
      }
      if (obj.material && obj.material.emissive) {
        obj.material.emissive.setHex(isFloor ? 0x333333 : 0x555555);
      }
    }
  });
}

export function buildInteriorUpper(parent) {
  const wallH = 0.5;
  const floorH = 0.05;
  const Y = 0.2;

  function add(mesh, shadow = true) {
    if (shadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }
  function box(w, h, d, color) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function cyl(rt, rb, h, segs, color) {
    return new THREE.Mesh(
      new THREE.CylinderGeometry(rt, rb, h, segs),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function glow(w, h, d, color) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ color }),
    );
  }

  for (let z = 0; z < INTERIOR_UPPER_ROWS; z++) {
    for (let x = 0; x < INTERIOR_UPPER_COLS; x++) {
      const type = INTERIOR_UPPER_MAP[z][x];
      if (type === INTERIOR_UPPER_TILE.WALL) {
        const wall = box(1, wallH, 1, 0xe8e4dc);
        wall.position.set(x, Y + wallH / 2, z);
        add(wall);
        const trim = box(1.01, 0.03, 1.01, 0xa8a090);
        trim.position.set(x, Y + 0.015, z);
        add(trim, false);
      } else {
        let color = 0x7a7a80; // rubber gym floor (medium gray)
        if (type === INTERIOR_UPPER_TILE.STAIRS_DOWN) color = 0xB08860;
        const floor = box(1, floorH, 1, color);
        floor.position.set(x, Y + floorH / 2, z);
        add(floor, false);
        // Subtle tile grid on rubber floor
        if (type === INTERIOR_UPPER_TILE.FLOOR) {
          for (const lx of [-0.5, 0.5]) {
            const gl = box(0.01, 0.002, 1.0, 0x5a5a60);
            gl.position.set(x + lx, Y + floorH + 0.001, z);
            add(gl, false);
          }
        }
      }
    }
  }

  // Stairs down geometry: high east (upper floor level) → low west (descending into wall)
  for (let z = 0; z < INTERIOR_UPPER_ROWS; z++) {
    for (let x = 0; x < INTERIOR_UPPER_COLS; x++) {
      if (INTERIOR_UPPER_MAP[z][x] !== INTERIOR_UPPER_TILE.STAIRS_DOWN) continue;
      const steps = 5;
      for (let i = 0; i < steps; i++) {
        const step = box(0.18, 0.08, 0.9, 0x8b5e3c);
        step.position.set(x - 0.37 + i * 0.18, Y + floorH + 0.04 + i * 0.06, z);
        add(step);
      }
      for (const sz of [-0.42, 0.42]) {
        const rail = box(0.9, 0.25, 0.04, 0x5a3a1a);
        rail.position.set(x, Y + 0.3, z + sz);
        add(rail);
      }
    }
  }

  // ============ CEILING LIGHTS (invisible fixtures, lighting only) ============
  for (const [lx, lz] of [[2.5, 2], [5.0, 2], [7.0, 2], [2.5, 5], [5.0, 5], [7.0, 5]]) {
    const pl = new THREE.PointLight(0xffffff, 1.1, 5);
    pl.position.set(lx, Y + wallH - 0.1, lz);
    parent.add(pl);
  }
  // Hemisphere boost (cool-white ambient feel)
  const gymHemi = new THREE.HemisphereLight(0xffffff, 0xbbbbc2, 0.9);
  gymHemi.position.set(4.5, 2.0, 3.5);
  parent.add(gymHemi);

  // ============ TREADMILLS (north wall, console toward north) ============
  function buildTreadmill(cx, cz) {
    const deck = box(0.7, 0.08, 1.3, 0x1e1e1e);
    deck.position.set(cx, Y + 0.04, cz + 0.2);
    add(deck);
    // Belt surface
    const belt = box(0.55, 0.005, 1.2, 0x0a0a0a);
    belt.position.set(cx, Y + 0.085, cz + 0.2);
    add(belt, false);
    // Side rails
    for (const sx of [-0.35, 0.35]) {
      const rail = box(0.06, 0.05, 1.35, 0x666666);
      rail.position.set(cx + sx, Y + 0.085, cz + 0.2);
      add(rail);
    }
    // Upright console panel
    const upright = box(0.65, 0.5, 0.06, 0x333333);
    upright.position.set(cx, Y + 0.33, cz - 0.5);
    add(upright);
    // Screen
    const screen = glow(0.32, 0.2, 0.02, 0x2a5580);
    screen.position.set(cx, Y + 0.48, cz - 0.465);
    add(screen, false);
    // Control panel buttons
    const panel = box(0.45, 0.06, 0.12, 0x444444);
    panel.position.set(cx, Y + 0.33, cz - 0.42);
    add(panel);
    for (const bx of [-0.12, 0, 0.12]) {
      const btn = box(0.04, 0.02, 0.04, 0xdddddd);
      btn.position.set(cx + bx, Y + 0.36, cz - 0.38);
      add(btn, false);
    }
    // Handlebars
    for (const sx of [-0.33, 0.33]) {
      const bar = cyl(0.018, 0.018, 0.35, 5, 0x888888);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(cx + sx, Y + 0.3, cz - 0.3);
      add(bar);
    }
  }
  buildTreadmill(2.5, 1.3);
  buildTreadmill(4.5, 1.3);

  // ============ WEIGHT MACHINE STATION (center) ============
  {
    const cx = 3.5, cz = 3.5;
    // Matte rubber mat under station (fosco)
    const wmMat = box(1.9, 0.012, 1.9, 0x16161a);
    wmMat.position.set(cx, Y + floorH + 0.006, cz);
    add(wmMat, false);
    const wmMatInner = box(1.75, 0.014, 1.75, 0x24242a);
    wmMatInner.position.set(cx, Y + floorH + 0.009, cz);
    add(wmMatInner, false);
    // Border stripe
    const wmMatStripe = box(1.6, 0.015, 1.6, 0x1a1a1e);
    wmMatStripe.position.set(cx, Y + floorH + 0.012, cz);
    add(wmMatStripe, false);
    // Back posts
    for (const sx of [-0.65, 0.65]) {
      const post = box(0.08, 0.9, 0.08, 0x555560);
      post.position.set(cx + sx, Y + 0.5, cz - 0.7);
      add(post);
    }
    // Front posts (to hold overhead beam)
    for (const sx of [-0.45, 0.45]) {
      const post = box(0.06, 0.9, 0.06, 0x555560);
      post.position.set(cx + sx, Y + 0.5, cz + 0.35);
      add(post);
    }
    // Top connector beam (back)
    const topBack = box(1.4, 0.08, 0.1, 0x555560);
    topBack.position.set(cx, Y + 0.92, cz - 0.7);
    add(topBack);
    // Top connector beam (front)
    const topFront = box(1.0, 0.08, 0.08, 0x555560);
    topFront.position.set(cx, Y + 0.92, cz + 0.35);
    add(topFront);
    // Overhead joining rails (N-S)
    for (const sx of [-0.45, 0.45]) {
      const sideBeam = box(0.06, 0.06, 1.12, 0x555560);
      sideBeam.position.set(cx + sx, Y + 0.92, cz - 0.18);
      add(sideBeam, false);
    }
    // Weight stack housing
    const stackFrame = box(0.5, 0.82, 0.4, 0x2a2a2e);
    stackFrame.position.set(cx, Y + 0.46, cz - 0.55);
    add(stackFrame);
    // Visible weight plates stacked
    for (let i = 0; i < 6; i++) {
      const plate = box(0.42, 0.1, 0.32, i === 0 ? 0xcc3333 : 0x1a1a1e);
      plate.position.set(cx, Y + 0.12 + i * 0.1, cz - 0.55);
      add(plate, false);
    }
    // Seat
    const seat = box(0.42, 0.08, 0.35, 0x882222);
    seat.position.set(cx, Y + 0.35, cz + 0.1);
    add(seat);
    // Backrest
    const backrest = box(0.4, 0.5, 0.08, 0x882222);
    backrest.position.set(cx, Y + 0.55, cz - 0.06);
    add(backrest);
    // Knee/arm pad
    const kneePad = box(0.45, 0.08, 0.12, 0x661a1a);
    kneePad.position.set(cx, Y + 0.5, cz + 0.32);
    add(kneePad);
    // Lat pulldown bar (hanging from front of overhead)
    const latBar = box(0.9, 0.04, 0.04, 0x888888);
    latBar.position.set(cx, Y + 0.75, cz + 0.35);
    add(latBar);
    // Cable from bar to top
    const cable = cyl(0.008, 0.008, 0.13, 4, 0xaaaaaa);
    cable.position.set(cx, Y + 0.84, cz + 0.35);
    add(cable, false);
    // Cable along back going to pulley
    const cableBack = cyl(0.008, 0.008, 0.7, 4, 0xaaaaaa);
    cableBack.position.set(cx, Y + 0.88, cz - 0.18);
    cableBack.rotation.x = Math.PI / 2;
    add(cableBack, false);
  }

  // ============ DUMBBELL RACK (east wall, north half) ============
  {
    const cx = 7.6, cz = 1.5;
    const frameBase = box(0.7, 0.04, 1.7, 0x444448);
    frameBase.position.set(cx, Y + 0.02, cz);
    add(frameBase);
    // Two tiers of dumbbells
    for (let tier = 0; tier < 2; tier++) {
      const ty = Y + 0.18 + tier * 0.18;
      const shelf = box(0.55, 0.04, 1.6, 0x333338);
      shelf.position.set(cx + tier * 0.04, ty - 0.03, cz);
      add(shelf);
      for (let i = 0; i < 4; i++) {
        const dz = -0.6 + i * 0.4;
        const w = tier === 0 ? 0.085 : 0.06;
        const bar = cyl(0.015, 0.015, 0.32, 5, 0x999999);
        bar.rotation.z = Math.PI / 2;
        bar.position.set(cx, ty + 0.06, cz + dz);
        add(bar);
        for (const sx of [-0.14, 0.14]) {
          const head = cyl(w, w, 0.08, 6, 0x1a1a1e);
          head.rotation.z = Math.PI / 2;
          head.position.set(cx + sx, ty + 0.06, cz + dz);
          add(head);
        }
      }
    }
    // End posts
    for (const sz of [-0.85, 0.85]) {
      const post = cyl(0.028, 0.028, 0.5, 5, 0x555560);
      post.position.set(cx, Y + 0.27, cz + sz);
      add(post);
    }
    // Top rail
    const topRail = box(0.04, 0.025, 1.7, 0x555560);
    topRail.position.set(cx + 0.1, Y + 0.5, cz);
    add(topRail, false);
  }

  // ============ BARBELL RACK (east wall, south half) ============
  {
    const cx = 7.6, cz = 3.8;
    // Base rails (front/back)
    for (const sx of [-0.25, 0.25]) {
      const baseRail = box(0.06, 0.04, 1.5, 0x555560);
      baseRail.position.set(cx + sx, Y + 0.02, cz);
      add(baseRail);
    }
    // Uprights (4)
    for (const sx of [-0.25, 0.25]) {
      for (const sz of [-0.7, 0.7]) {
        const up = cyl(0.028, 0.028, 1.1, 5, 0x555560);
        up.position.set(cx + sx, Y + 0.57, cz + sz);
        add(up);
      }
    }
    // Top connectors
    for (const sz of [-0.7, 0.7]) {
      const top = box(0.6, 0.04, 0.04, 0x555560);
      top.position.set(cx, Y + 1.1, cz + sz);
      add(top, false);
    }
    // J-hooks
    for (let i = 0; i < 2; i++) {
      const y = Y + 0.55 + i * 0.3;
      for (const sx of [-0.25, 0.25]) {
        const hook = box(0.05, 0.06, 0.1, 0x2a2a2e);
        hook.position.set(cx + sx, y, cz - 0.68);
        add(hook);
      }
    }
    // Olympic bar resting on upper hooks
    const bar = cyl(0.018, 0.018, 1.4, 6, 0xaaaaaa);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(cx, Y + 0.88, cz - 0.68);
    add(bar);
    // Plates on bar ends
    for (const sx of [-0.55, 0.55]) {
      const p1 = cyl(0.15, 0.15, 0.05, 10, 0x1a1a1e);
      p1.rotation.z = Math.PI / 2;
      p1.position.set(cx + sx, Y + 0.88, cz - 0.68);
      add(p1);
      const p2 = cyl(0.12, 0.12, 0.04, 10, 0xcc3333);
      p2.rotation.z = Math.PI / 2;
      p2.position.set(cx + sx * 0.88, Y + 0.88, cz - 0.68);
      add(p2);
    }
    // Standing plate (leaning)
    const standingPlate = cyl(0.18, 0.18, 0.04, 10, 0x1a1a1e);
    standingPlate.position.set(cx + 0.38, Y + 0.2, cz + 0.75);
    standingPlate.rotation.x = 0.2;
    add(standingPlate);
  }

  // ============ EXERCISE BIKE (right of treadmills) ============
  {
    const cx = 6.0, cz = 1.3;
    // Base stabilizers (wide T-feet)
    const baseF = box(0.5, 0.07, 0.14, 0x222226);
    baseF.position.set(cx, Y + 0.035, cz - 0.55);
    add(baseF);
    const baseB = box(0.5, 0.07, 0.14, 0x222226);
    baseB.position.set(cx, Y + 0.035, cz + 0.55);
    add(baseB);
    // Leveler pads (4 corners)
    for (const sz of [-0.58, 0.58]) {
      for (const sx of [-0.22, 0.22]) {
        const lev = cyl(0.03, 0.035, 0.015, 6, 0x1a1a1e);
        lev.position.set(cx + sx, Y + 0.008, cz + sz);
        add(lev, false);
      }
    }
    // Connecting spine (low)
    const spine = box(0.08, 0.06, 1.12, 0x333336);
    spine.position.set(cx, Y + 0.04, cz);
    add(spine);
    // Angled main frame tube (from flywheel up to seat post)
    const mainFrame = cyl(0.045, 0.045, 0.6, 6, 0x55555a);
    mainFrame.rotation.x = -0.5;
    mainFrame.position.set(cx, Y + 0.4, cz + 0.05);
    add(mainFrame);
    // Seat post tube (vertical)
    const seatTube = cyl(0.045, 0.045, 0.55, 6, 0x55555a);
    seatTube.position.set(cx, Y + 0.5, cz + 0.25);
    add(seatTube);
    // Handlebar post tube (vertical)
    const hbTube = cyl(0.045, 0.045, 0.6, 6, 0x55555a);
    hbTube.position.set(cx, Y + 0.55, cz - 0.3);
    add(hbTube);
    // Flywheel housing — solid sealed cover (dark, no blades visible)
    const flyHousing = cyl(0.22, 0.22, 0.16, 16, 0x1e1e22);
    flyHousing.rotation.z = Math.PI / 2;
    flyHousing.position.set(cx, Y + 0.28, cz - 0.42);
    add(flyHousing);
    // Housing trim ring
    const flyTrim = cyl(0.23, 0.23, 0.04, 16, 0x44444a);
    flyTrim.rotation.z = Math.PI / 2;
    flyTrim.position.set(cx, Y + 0.28, cz - 0.32);
    add(flyTrim, false);
    // Hub cap (center of flywheel, both sides)
    for (const sx of [-0.085, 0.085]) {
      const hub = cyl(0.05, 0.05, 0.03, 8, 0x6a6a70);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(cx + sx, Y + 0.28, cz - 0.42);
      add(hub, false);
    }
    // Crank + pedal arms
    const crankShaft = cyl(0.02, 0.02, 0.22, 6, 0x44444a);
    crankShaft.rotation.z = Math.PI / 2;
    crankShaft.position.set(cx, Y + 0.2, cz - 0.42);
    add(crankShaft, false);
    // Pedal arms extending outward (offset in opposite directions)
    for (let s = 0; s < 2; s++) {
      const sx = s === 0 ? -0.14 : 0.14;
      const dz = s === 0 ? -0.08 : 0.08;
      const arm = box(0.035, 0.18, 0.025, 0x2a2a2e);
      arm.position.set(cx + sx, Y + 0.12, cz - 0.42);
      add(arm);
      const pedal = box(0.11, 0.03, 0.07, 0x16161a);
      pedal.position.set(cx + sx, Y + 0.04, cz - 0.42 + dz);
      add(pedal);
      // Foot strap
      const strap = box(0.1, 0.012, 0.025, 0x8a6a4a);
      strap.position.set(cx + sx, Y + 0.07, cz - 0.42 + dz);
      add(strap, false);
    }
    // Seat (contoured, racing style)
    const seat = box(0.26, 0.08, 0.17, 0x16161a);
    seat.position.set(cx, Y + 0.82, cz + 0.25);
    add(seat);
    const seatNose = box(0.08, 0.07, 0.08, 0x16161a);
    seatNose.position.set(cx, Y + 0.82, cz + 0.14);
    add(seatNose);
    const seatRail = cyl(0.02, 0.02, 0.13, 5, 0x55555a);
    seatRail.rotation.z = Math.PI / 2;
    seatRail.position.set(cx, Y + 0.77, cz + 0.25);
    add(seatRail, false);
    // Handlebars (swept drops)
    const hbMain = box(0.52, 0.04, 0.04, 0x888890);
    hbMain.position.set(cx, Y + 0.86, cz - 0.25);
    add(hbMain);
    for (const sx of [-0.25, 0.25]) {
      const horn = cyl(0.025, 0.025, 0.18, 6, 0x888890);
      horn.position.set(cx + sx, Y + 0.8, cz - 0.18);
      add(horn, false);
    }
    // Grips
    for (const sx of [-0.24, 0.24]) {
      const grip = cyl(0.03, 0.03, 0.09, 5, 0x16161a);
      grip.rotation.z = Math.PI / 2;
      grip.position.set(cx + sx, Y + 0.86, cz - 0.25);
      add(grip, false);
    }
    // Heart rate sensors on grips
    for (const sx of [-0.24, 0.24]) {
      const hrSensor = box(0.025, 0.01, 0.06, 0xcccccc);
      hrSensor.position.set(cx + sx, Y + 0.88, cz - 0.25);
      add(hrSensor, false);
    }
    // Console bracket
    const consoleBracket = box(0.16, 0.04, 0.08, 0x55555a);
    consoleBracket.position.set(cx, Y + 0.96, cz - 0.24);
    add(consoleBracket, false);
    // Multi-function console
    const consoleBody = box(0.34, 0.24, 0.08, 0x222226);
    consoleBody.position.set(cx, Y + 1.08, cz - 0.24);
    add(consoleBody);
    // Main display
    const mainScreen = glow(0.26, 0.14, 0.02, 0x334455);
    mainScreen.position.set(cx, Y + 1.12, cz - 0.275);
    add(mainScreen, false);
    // Metric readouts (3 small segments)
    for (let k = 0; k < 3; k++) {
      const seg = glow(0.06, 0.02, 0.01, 0x55ccaa);
      seg.position.set(cx - 0.09 + k * 0.09, Y + 1.14, cz - 0.28);
      add(seg, false);
    }
    // Button row below screen
    for (let k = 0; k < 5; k++) {
      const btn = box(0.035, 0.02, 0.02, 0x888888);
      btn.position.set(cx - 0.12 + k * 0.06, Y + 1.0, cz - 0.28);
      add(btn, false);
    }
    // Emergency stop (red, off-center)
    const estop = cyl(0.02, 0.02, 0.02, 8, 0xcc2222);
    estop.rotation.x = Math.PI / 2;
    estop.position.set(cx + 0.12, Y + 1.0, cz - 0.29);
    add(estop, false);
    // Resistance knob on frame
    const resistKnob = cyl(0.04, 0.045, 0.045, 8, 0xaa2222);
    resistKnob.position.set(cx, Y + 0.72, cz - 0.3);
    add(resistKnob);
    const knobIndicator = box(0.065, 0.008, 0.008, 0xffffff);
    knobIndicator.position.set(cx, Y + 0.75, cz - 0.3);
    add(knobIndicator, false);
    // Tablet/phone holder on top of console
    const tabletShelf = box(0.26, 0.015, 0.08, 0x333336);
    tabletShelf.position.set(cx, Y + 1.22, cz - 0.24);
    add(tabletShelf, false);
    const tabletLip = box(0.26, 0.03, 0.012, 0x55555a);
    tabletLip.position.set(cx, Y + 1.24, cz - 0.2);
    add(tabletLip, false);
    // Bottle holder
    const bottleHolder = box(0.12, 0.16, 0.1, 0x2a2a2e);
    bottleHolder.position.set(cx + 0.2, Y + 0.48, cz - 0.32);
    add(bottleHolder);
    const bikeBottle = cyl(0.045, 0.05, 0.2, 8, 0x2a7744);
    bikeBottle.position.set(cx + 0.2, Y + 0.62, cz - 0.32);
    add(bikeBottle);
    const bikeBottleCap = cyl(0.035, 0.035, 0.03, 6, 0x16161a);
    bikeBottleCap.position.set(cx + 0.2, Y + 0.74, cz - 0.32);
    add(bikeBottleCap, false);
    // Logo decal on main frame
    const decal = box(0.12, 0.03, 0.005, 0xddddaa);
    decal.position.set(cx, Y + 0.5, cz - 0.05);
    decal.rotation.x = -0.5;
    add(decal, false);
  }

  // ============ YOGA / STRETCH AREA (south) ============
  const matColors = [0x8844aa, 0x4488cc];
  const matPositions = [[2.2, 5.5], [3.7, 5.5]];
  for (let i = 0; i < 2; i++) {
    const [mx, mz] = matPositions[i];
    const mat = box(1.3, 0.015, 0.55, matColors[i]);
    mat.position.set(mx, Y + floorH + 0.007, mz);
    add(mat, false);
    const matInner = box(1.2, 0.018, 0.45, matColors[i] & 0x7f7f7f);
    matInner.position.set(mx, Y + floorH + 0.01, mz);
    add(matInner, false);
  }
  // Foam roller
  const roller = cyl(0.07, 0.07, 0.45, 10, 0x88ccaa);
  roller.rotation.z = Math.PI / 2;
  roller.position.set(1.6, Y + 0.11, 5.5);
  add(roller);
  // Yoga ball
  const yogaBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 8),
    new THREE.MeshLambertMaterial({ color: 0x99bbdd, flatShading: true }),
  );
  yogaBall.position.set(1.4, Y + 0.27, 6.3);
  add(yogaBall);
  // Stack of rolled towels
  for (let i = 0; i < 3; i++) {
    const towel = cyl(0.05, 0.05, 0.3, 6, [0xffffff, 0xbbddee, 0xffccbb][i]);
    towel.rotation.z = Math.PI / 2;
    towel.position.set(3.0, Y + 0.09 + i * 0.08, 6.3);
    add(towel);
  }

  // ============ WATER COOLER / BEBEDOURO (NW corner) ============
  {
    const cx = 1.3, cz = 1.3;
    // Main tower body
    const bodyCooler = box(0.38, 0.7, 0.32, 0xeeeae2);
    bodyCooler.position.set(cx, Y + 0.35, cz);
    add(bodyCooler);
    // Side accent panels
    for (const sx of [-0.2, 0.2]) {
      const accent = box(0.02, 0.6, 0.28, 0xb8b4ac);
      accent.position.set(cx + sx, Y + 0.4, cz);
      add(accent, false);
    }
    // Top cap
    const topCap = box(0.42, 0.04, 0.36, 0xa8a49c);
    topCap.position.set(cx, Y + 0.72, cz);
    add(topCap, false);
    // Bottle collar / gasket
    const gasket = cyl(0.1, 0.11, 0.05, 10, 0x888888);
    gasket.position.set(cx, Y + 0.77, cz);
    add(gasket, false);
    // Bottle neck
    const wbNeck = cyl(0.08, 0.11, 0.08, 10, 0xe6f0f5);
    wbNeck.position.set(cx, Y + 0.84, cz);
    add(wbNeck, false);
    // Bottle body (tinted light)
    const wbBody = cyl(0.17, 0.17, 0.32, 14, 0xd4e4ea);
    wbBody.position.set(cx, Y + 1.04, cz);
    add(wbBody);
    // Visible water inside bottle
    const waterInside = cyl(0.15, 0.15, 0.26, 14, 0xaaccdd);
    waterInside.position.set(cx, Y + 1.0, cz);
    add(waterInside, false);
    // Bottle label
    const label = cyl(0.171, 0.171, 0.08, 14, 0x2a7744);
    label.position.set(cx, Y + 1.02, cz);
    add(label, false);
    // Button panel
    const btnPanel = box(0.24, 0.09, 0.02, 0x2a2a2e);
    btnPanel.position.set(cx, Y + 0.48, cz - 0.17);
    add(btnPanel, false);
    // Cold button (cyan)
    const coldBtn = box(0.055, 0.035, 0.015, 0x5599bb);
    coldBtn.position.set(cx - 0.06, Y + 0.48, cz - 0.185);
    add(coldBtn, false);
    // Hot button (red)
    const hotBtn = box(0.055, 0.035, 0.015, 0xcc4433);
    hotBtn.position.set(cx + 0.06, Y + 0.48, cz - 0.185);
    add(hotBtn, false);
    // LED indicators
    const led1 = glow(0.015, 0.015, 0.01, 0x33ff66);
    led1.position.set(cx - 0.08, Y + 0.55, cz - 0.185);
    add(led1, false);
    const led2 = glow(0.015, 0.015, 0.01, 0xff6633);
    led2.position.set(cx + 0.08, Y + 0.55, cz - 0.185);
    add(led2, false);
    // Spigot lever (front-facing)
    const spigot = cyl(0.018, 0.022, 0.05, 8, 0x888888);
    spigot.rotation.x = Math.PI / 2;
    spigot.position.set(cx, Y + 0.4, cz - 0.19);
    add(spigot, false);
    const spigotLever = box(0.04, 0.025, 0.025, 0x333336);
    spigotLever.position.set(cx, Y + 0.38, cz - 0.22);
    add(spigotLever, false);
    // Drip tray
    const tray = box(0.3, 0.04, 0.09, 0xaaaaaa);
    tray.position.set(cx, Y + 0.25, cz - 0.2);
    add(tray);
    const trayGrate = box(0.28, 0.006, 0.08, 0x555560);
    trayGrate.position.set(cx, Y + 0.272, cz - 0.2);
    add(trayGrate, false);
    for (const gx of [-0.08, 0, 0.08]) {
      const grateLine = box(0.005, 0.008, 0.08, 0x222226);
      grateLine.position.set(cx + gx, Y + 0.275, cz - 0.2);
      add(grateLine, false);
    }
    // Small paper cup dispenser on side
    const cupDispenser = cyl(0.04, 0.04, 0.25, 6, 0xddddda);
    cupDispenser.position.set(cx + 0.23, Y + 0.55, cz);
    add(cupDispenser, false);
  }

  // ============ PLANT DECORATION ============
  function gymPlant(px, pz, potColor = 0xbb6633) {
    const pot = cyl(0.1, 0.13, 0.18, 6, potColor);
    pot.position.set(px, Y + 0.14, pz);
    add(pot);
    const soil = cyl(0.095, 0.095, 0.02, 6, 0x3a2a1a);
    soil.position.set(px, Y + 0.24, pz);
    add(soil, false);
    const leafColors = [0x2d6e2d, 0x3a8f3a, 0x228833, 0x1a7a2a];
    for (let i = 0; i < 7; i++) {
      const leaf = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.08, 0),
        new THREE.MeshLambertMaterial({ color: leafColors[i % 4], flatShading: true }),
      );
      const a = (i / 7) * Math.PI * 2 + i * 0.3;
      leaf.position.set(
        px + Math.cos(a) * (0.06 + i * 0.012),
        Y + 0.28 + i * 0.045,
        pz + Math.sin(a) * (0.06 + i * 0.012),
      );
      leaf.scale.set(1, 0.55, 1);
      add(leaf);
    }
  }
  gymPlant(8.3, 1.3, 0x8a6a4a);   // NE corner (behind dumbbells)
  gymPlant(1.3, 6.3, 0x997755);   // SW corner
  gymPlant(8.3, 6.3, 0xbb6633);   // SE corner
  // Small hanging-style plant on mid-east area
  gymPlant(6.3, 3.5, 0xcc8855);

  // ============ WALL MIRROR (west wall, between stairs and north) ============
  {
    const mirrorFrame = box(0.03, 0.38, 1.2, 0x888888);
    mirrorFrame.position.set(0.52, Y + 0.3, 2.3);
    add(mirrorFrame, false);
    const mirror = glow(0.015, 0.34, 1.1, 0xccddee);
    mirror.position.set(0.535, Y + 0.3, 2.3);
    add(mirror, false);
  }
}

// ============================================================
// HOUSE 2 INTERIOR — rooms only (sala+cozinha, banheiro, quarto)
// ============================================================
export const INTERIOR2_TILE = {
  WALL: 0,
  SALA: 1,
  KITCHEN: 2,
  BATHROOM: 3,
  BEDROOM: 4,
  EXIT: 5,
  STAIRS_UP: 6,
};

export const INTERIOR2_MAP = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 6, 1, 1, 1, 1, 2, 2, 0],
  [0, 1, 1, 1, 1, 1, 1, 2, 2, 0],
  [0, 1, 1, 1, 1, 1, 1, 2, 2, 0],
  [0, 1, 1, 1, 1, 1, 4, 4, 4, 0],
  [0, 3, 3, 0, 1, 1, 4, 4, 4, 0],
  [0, 3, 3, 0, 1, 1, 4, 4, 4, 0],
  [0, 0, 0, 0, 5, 0, 0, 0, 0, 0],
];

export const INTERIOR2_COLS = INTERIOR2_MAP[0].length;
export const INTERIOR2_ROWS = INTERIOR2_MAP.length;
export const INTERIOR2_WALKABLE = new Set([
  INTERIOR2_TILE.SALA,
  INTERIOR2_TILE.KITCHEN,
  INTERIOR2_TILE.BATHROOM,
  INTERIOR2_TILE.BEDROOM,
  INTERIOR2_TILE.EXIT,
  INTERIOR2_TILE.STAIRS_UP,
]);

export const INTERIOR2_UPPER_TILE = {
  WALL: 0,
  BEDROOM: 1,
  STAIRS_DOWN: 2,
};

export const INTERIOR2_UPPER_MAP = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 2, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

export const INTERIOR2_UPPER_COLS = INTERIOR2_UPPER_MAP[0].length;
export const INTERIOR2_UPPER_ROWS = INTERIOR2_UPPER_MAP.length;
export const INTERIOR2_UPPER_WALKABLE = new Set([
  INTERIOR2_UPPER_TILE.BEDROOM,
  INTERIOR2_UPPER_TILE.STAIRS_DOWN,
]);
export const INTERIOR2_UPPER_SPAWN = { x: 2, z: 2 };

export function buildInterior2(parent) {
  const wallH = 0.5;
  const floorH = 0.05;
  const Y = 0.2;

  function add(mesh, shadow = true) {
    if (shadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }
  function box(w, h, d, color) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function cyl(rt, rb, h, segs, color) {
    return new THREE.Mesh(
      new THREE.CylinderGeometry(rt, rb, h, segs),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function glow(w, h, d, color) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ color }),
    );
  }

  // Floors + walls
  for (let z = 0; z < INTERIOR2_ROWS; z++) {
    for (let x = 0; x < INTERIOR2_COLS; x++) {
      const type = INTERIOR2_MAP[z][x];
      if (type === INTERIOR2_TILE.WALL) {
        const wall = box(1, wallH, 1, 0xcec0b0);
        wall.position.set(x, Y + wallH / 2, z);
        add(wall);
        const trim = box(1.01, 0.03, 1.01, 0x9a7b5a);
        trim.position.set(x, Y + 0.015, z);
        add(trim, false);
      } else {
        let color = 0xbcb8b0; // cimento queimado claro
        if (type === INTERIOR2_TILE.KITCHEN) color = 0xD4C5A0;
        if (type === INTERIOR2_TILE.BATHROOM) color = 0xE4E8EC;
        if (type === INTERIOR2_TILE.BEDROOM) color = 0xbcb8b0;
        if (type === INTERIOR2_TILE.EXIT) color = 0x8B5E3C;
        if (type === INTERIOR2_TILE.STAIRS_UP) color = 0xB08860;
        const floor = box(1, floorH, 1, color);
        floor.position.set(x, Y + floorH / 2, z);
        add(floor, false);
        // Subtle cement score line pattern
        if (type === INTERIOR2_TILE.SALA || type === INTERIOR2_TILE.BEDROOM) {
          const scoreH = box(0.98, 0.002, 0.008, 0xa8a4a0);
          scoreH.position.set(x, Y + floorH + 0.001, z - 0.5);
          add(scoreH, false);
          const scoreV = box(0.008, 0.002, 0.98, 0xa8a4a0);
          scoreV.position.set(x - 0.5, Y + floorH + 0.001, z);
          add(scoreV, false);
        }
        if (type === INTERIOR2_TILE.KITCHEN || type === INTERIOR2_TILE.BATHROOM) {
          for (const lx of [-0.25, 0.25]) {
            const vl = box(0.015, 0.002, 0.95, 0xbbbbbb);
            vl.position.set(x + lx, Y + floorH + 0.001, z);
            add(vl, false);
          }
          for (const lz of [-0.25, 0.25]) {
            const hl = box(0.95, 0.002, 0.015, 0xbbbbbb);
            hl.position.set(x, Y + floorH + 0.001, z + lz);
            add(hl, false);
          }
        }
      }
    }
  }

  // Ambient lights per room (rooms-only pass)
  // Cozy yellow focal light for sala (open plan with kitchen)
  const salaLight = new THREE.PointLight(0xffe8b0, 1.3, 6);
  salaLight.position.set(2.5, Y + 0.5, 2.5);
  parent.add(salaLight);

  // Stairs (STAIRS_UP tile: low south → high north)
  for (let z = 0; z < INTERIOR2_ROWS; z++) {
    for (let x = 0; x < INTERIOR2_COLS; x++) {
      if (INTERIOR2_MAP[z][x] !== INTERIOR2_TILE.STAIRS_UP) continue;
      const steps = 5;
      for (let i = 0; i < steps; i++) {
        const step = box(0.9, 0.08, 0.18, 0x8b5e3c);
        step.position.set(x, Y + floorH + 0.04 + i * 0.06, z + 0.35 - i * 0.18);
        add(step);
      }
      for (const sx of [-0.42, 0.42]) {
        const rail = box(0.04, 0.25, 0.9, 0x5a3a1a);
        rail.position.set(x + sx, Y + 0.3, z);
        add(rail);
      }
    }
  }

  // ============ SALA (simple/poor) ============
  // Worn rug
  const rug2 = box(2.0, 0.01, 1.6, 0x7a4a30);
  rug2.position.set(2.3, Y + floorH + 0.005, 2.3);
  add(rug2, false);
  const rugInner2 = box(1.7, 0.012, 1.3, 0x5a2a18);
  rugInner2.position.set(2.3, Y + floorH + 0.007, 2.3);
  add(rugInner2, false);
  const rugStain = box(0.25, 0.013, 0.18, 0x3a1a08);
  rugStain.position.set(2.6, Y + floorH + 0.009, 2.0);
  rugStain.rotation.y = 0.3;
  add(rugStain, false);

  // Small old sofa (west wall, facing east)
  {
    const couchColor = 0x6a5a4a;
    const couchCushion = 0x8a7a5a;
    const armColor = 0x4a3a2a;
    const seat = box(0.7, 0.18, 1.4, couchColor);
    seat.position.set(1.3, Y + 0.24, 2.3);
    add(seat);
    const back = box(0.18, 0.32, 1.4, couchColor);
    back.position.set(1.05, Y + 0.4, 2.3);
    add(back);
    for (const sz of [-0.68, 0.68]) {
      const arm = box(0.7, 0.22, 0.1, armColor);
      arm.position.set(1.3, Y + 0.26, 2.3 + sz);
      add(arm);
    }
    // Mismatched lumpy cushions
    const cushionOffsets = [[-0.48, 0.02], [0, -0.05], [0.48, 0.04]];
    const cushionColors = [0x8a7a5a, 0x7a6a4a, 0x9a8a6a];
    for (let i = 0; i < 3; i++) {
      const [dz, dy] = cushionOffsets[i];
      const cush = box(0.5, 0.08, 0.44, cushionColors[i]);
      cush.position.set(1.3, Y + 0.36 + dy, 2.3 + dz);
      cush.rotation.y = (i - 1) * 0.08;
      add(cush);
    }
    // Visible patch (stitched repair)
    const patch = box(0.12, 0.04, 0.18, 0x9b6a3a);
    patch.position.set(1.35, Y + 0.41, 1.85);
    add(patch, false);
  }

  // Coffee table (scratched wood)
  const tTop2 = box(0.75, 0.04, 0.45, 0x7a5a3a);
  tTop2.position.set(2.5, Y + 0.28, 2.3);
  add(tTop2);
  for (const sx of [-0.18, 0.1]) {
    const scratch = box(0.22, 0.002, 0.008, 0x3a2a1a);
    scratch.position.set(2.5 + sx, Y + 0.302, 2.3);
    scratch.rotation.y = 0.2;
    add(scratch, false);
  }
  for (const dx of [-0.32, 0.32]) {
    for (const dz of [-0.18, 0.18]) {
      const tLeg = box(0.04, 0.24, 0.04, 0x5a3a1a);
      tLeg.position.set(2.5 + dx, Y + 0.14, 2.3 + dz);
      add(tLeg);
    }
  }
  // Mug and can
  const mug2 = cyl(0.03, 0.035, 0.06, 6, 0xddd4c0);
  mug2.position.set(2.6, Y + 0.33, 2.35);
  add(mug2);
  const beerCan = cyl(0.03, 0.03, 0.09, 8, 0x88aa44);
  beerCan.position.set(2.35, Y + 0.345, 2.2);
  beerCan.rotation.z = 1.3;
  add(beerCan);
  // Ashtray
  const ashtray = cyl(0.06, 0.06, 0.015, 6, 0x555555);
  ashtray.position.set(2.68, Y + 0.31, 2.15);
  add(ashtray);

  // CRT TV + stand (east side, facing west)
  {
    const cx = 3.8, cz = 2.3;
    // TV stand (simple wooden box)
    const tvStand = box(0.45, 0.4, 0.7, 0x6a4a2a);
    tvStand.position.set(cx, Y + 0.25, cz);
    add(tvStand);
    // Shelf line (detail)
    const shelfLine = box(0.46, 0.02, 0.72, 0x4a3a1a);
    shelfLine.position.set(cx, Y + 0.3, cz);
    add(shelfLine, false);
    // CRT TV body (deep box)
    const tvBody = box(0.55, 0.52, 0.65, 0x3a3a38);
    tvBody.position.set(cx, Y + 0.71, cz);
    add(tvBody);
    // Screen bezel (front-west face)
    const tvBezel = box(0.06, 0.42, 0.55, 0x222222);
    tvBezel.position.set(cx - 0.28, Y + 0.71, cz);
    add(tvBezel);
    // Screen (slightly recessed, greenish CRT glow)
    const tvScreen2 = glow(0.01, 0.3, 0.42, 0x445566);
    tvScreen2.position.set(cx - 0.32, Y + 0.71, cz);
    add(tvScreen2, false);
    // Side knobs
    for (const dy of [-0.14, -0.02, 0.1]) {
      const knob = cyl(0.02, 0.02, 0.025, 6, 0x888888);
      knob.rotation.z = Math.PI / 2;
      knob.position.set(cx - 0.28, Y + 0.71 + dy, cz + 0.22);
      add(knob, false);
    }
    // Antenna base
    const antBase = box(0.08, 0.04, 0.08, 0x222222);
    antBase.position.set(cx, Y + 0.99, cz);
    add(antBase);
    for (const ang of [-0.6, 0.6]) {
      const ant = cyl(0.008, 0.008, 0.35, 4, 0xbbbbbb);
      ant.position.set(cx, Y + 1.16, cz);
      ant.rotation.z = ang;
      add(ant, false);
    }
    // VHS tapes on stand base
    for (let i = 0; i < 3; i++) {
      const vhs = box(0.22, 0.03, 0.14, [0x6a5a30, 0x4a3a20, 0x5a4a20][i]);
      vhs.position.set(cx, Y + 0.08 + i * 0.033, cz + (i - 1) * 0.08);
      vhs.rotation.y = (i - 1) * 0.1;
      add(vhs);
    }
  }


  // ============ KITCHEN (small, 2 tiles wide) ============
  // Counter along north wall, spans x=6.6 to 8.4
  {
    const counter = box(1.8, 0.4, 0.5, 0xaa9878);
    counter.position.set(7.5, Y + 0.22, 1.3);
    add(counter);
    const counterTop = box(1.84, 0.04, 0.52, 0xc8b898);
    counterTop.position.set(7.5, Y + 0.44, 1.3);
    add(counterTop, false);
    // Drawer/cabinet fronts (2 below counter)
    for (let i = 0; i < 2; i++) {
      const drawerFace = box(0.8, 0.32, 0.02, 0x8a6848);
      drawerFace.position.set(7.05 + i * 0.9, Y + 0.22, 1.04);
      add(drawerFace);
      const handle = box(0.14, 0.015, 0.02, 0x777777);
      handle.position.set(7.05 + i * 0.9, Y + 0.28, 1.02);
      add(handle, false);
    }
  }
  // Sink (inset into counter, west side)
  {
    const sinkBorder = box(0.6, 0.04, 0.4, 0x888888);
    sinkBorder.position.set(6.95, Y + 0.46, 1.3);
    add(sinkBorder);
    const sinkBasin = box(0.52, 0.04, 0.34, 0x4a4a4a);
    sinkBasin.position.set(6.95, Y + 0.45, 1.3);
    add(sinkBasin, false);
    const faucet = cyl(0.015, 0.02, 0.14, 5, 0x999999);
    faucet.position.set(6.95, Y + 0.53, 1.12);
    add(faucet);
    const spout = box(0.015, 0.015, 0.12, 0x888888);
    spout.position.set(6.95, Y + 0.58, 1.2);
    add(spout, false);
    // Dirty dish in sink
    const dish = cyl(0.1, 0.1, 0.015, 8, 0xddd0b8);
    dish.position.set(6.85, Y + 0.47, 1.35);
    add(dish);
  }
  // Simple gas stove (east side of counter)
  {
    const sx0 = 7.95;
    const stove = box(0.65, 0.05, 0.45, 0x333333);
    stove.position.set(sx0, Y + 0.47, 1.3);
    add(stove);
    for (const bx of [-0.14, 0.14]) {
      for (const bz of [-0.09, 0.09]) {
        const burner = cyl(0.075, 0.075, 0.015, 8, 0x1a1a1a);
        burner.position.set(sx0 + bx, Y + 0.5, 1.3 + bz);
        add(burner);
        const grate = box(0.14, 0.015, 0.02, 0x444444);
        grate.position.set(sx0 + bx, Y + 0.51, 1.3 + bz);
        add(grate, false);
      }
    }
    for (let i = 0; i < 4; i++) {
      const knob = cyl(0.018, 0.018, 0.015, 5, 0xaaaaaa);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(sx0 - 0.19 + i * 0.125, Y + 0.45, 1.08);
      add(knob, false);
    }
    // Old kettle on one burner
    const kettleBody = cyl(0.08, 0.08, 0.1, 8, 0xcccccc);
    kettleBody.position.set(sx0 + 0.15, Y + 0.55, 1.39);
    add(kettleBody);
    const kettleSpout = cyl(0.015, 0.015, 0.05, 4, 0xbbbbbb);
    kettleSpout.rotation.z = 1.2;
    kettleSpout.position.set(sx0 + 0.22, Y + 0.59, 1.39);
    add(kettleSpout, false);
    const kettleHandle = box(0.06, 0.03, 0.008, 0x444444);
    kettleHandle.position.set(sx0 + 0.15, Y + 0.63, 1.39);
    add(kettleHandle, false);
  }
  // Upper cabinet above stove only (no cabinet above sink)
  {
    const upCabStove = box(0.7, 0.3, 0.32, 0x8a6848);
    upCabStove.position.set(7.95, Y + wallH * 0.78, 1.2);
    add(upCabStove);
    for (const dx of [-0.2, 0.2]) {
      const h = box(0.08, 0.012, 0.012, 0x666666);
      h.position.set(7.95 + dx, Y + wallH * 0.78, 1.04);
      add(h, false);
    }
  }
  // Old fridge (SE of kitchen)
  {
    const fridge = box(0.6, 1.1, 0.5, 0xd0c8b0);
    fridge.position.set(8.2, Y + 0.55, 2.6);
    add(fridge);
    // Split (freezer top, main bottom)
    const split = box(0.62, 0.008, 0.52, 0xa09878);
    split.position.set(8.2, Y + 0.83, 2.6);
    add(split, false);
    // Handles
    for (const sy of [0.95, 0.5]) {
      const fh = box(0.015, 0.18, 0.015, 0x777777);
      fh.position.set(8.0, Y + sy, 2.35);
      add(fh);
    }
    // Rust stain
    const rust = box(0.1, 0.12, 0.005, 0x6a3a1a);
    rust.position.set(8.22, Y + 0.3, 2.35);
    add(rust, false);
    // Magnet
    const magnet = box(0.06, 0.06, 0.005, 0xcc4422);
    magnet.position.set(8.22, Y + 0.9, 2.37);
    add(magnet, false);
  }
  // Small dining table + 2 chairs (moved to sala after kitchen shrink)
  {
    const tcx = 5.0, tcz = 2.5;
    const kTop = box(0.8, 0.04, 0.6, 0x8a6a4a);
    kTop.position.set(tcx, Y + 0.33, tcz);
    add(kTop);
    for (const dx of [-0.35, 0.35]) {
      for (const dz of [-0.25, 0.25]) {
        const kLeg = box(0.04, 0.28, 0.04, 0x6a4a2a);
        kLeg.position.set(tcx + dx, Y + 0.17, tcz + dz);
        add(kLeg);
      }
    }
    for (const chair of [{cx: tcx, cz: tcz + 0.55, backOffset: 0.14}, {cx: tcx, cz: tcz - 0.55, backOffset: -0.14}]) {
      const seatC = box(0.3, 0.04, 0.3, 0x6a4a2a);
      seatC.position.set(chair.cx, Y + 0.23, chair.cz);
      add(seatC);
      for (const dx of [-0.12, 0.12]) {
        for (const dz of [-0.12, 0.12]) {
          const cLeg = box(0.03, 0.22, 0.03, 0x5a3a1a);
          cLeg.position.set(chair.cx + dx, Y + 0.12, chair.cz + dz);
          add(cLeg);
        }
      }
      const backC = box(0.3, 0.28, 0.04, 0x6a4a2a);
      backC.position.set(chair.cx, Y + 0.4, chair.cz + chair.backOffset);
      add(backC);
    }
    const plate = cyl(0.1, 0.1, 0.012, 8, 0xddd0b8);
    plate.position.set(tcx, Y + 0.36, tcz);
    add(plate);
    const cup = cyl(0.03, 0.035, 0.05, 6, 0xeee0c0);
    cup.position.set(tcx + 0.2, Y + 0.36, tcz + 0.15);
    add(cup);
  }

  // Kitchen overhead light (no fixture)
  {
    const kLight = new THREE.PointLight(0xffeec0, 1.0, 5);
    kLight.position.set(7.5, Y + 0.5, 2.0);
    parent.add(kLight);
  }

  // ============ BATHROOM (small, simple) ============
  // Toilet (west wall, south of sink, facing east)
  {
    const tank = box(0.12, 0.22, 0.28, 0xe8e4d4);
    tank.position.set(0.56, Y + 0.38, 5.3);
    add(tank);
    const bowl = box(0.35, 0.18, 0.3, 0xeeeadc);
    bowl.position.set(0.8, Y + 0.31, 5.3);
    add(bowl);
    const lid = box(0.2, 0.02, 0.26, 0xf0ecde);
    lid.position.set(0.85, Y + 0.41, 5.3);
    add(lid);
    const flush2 = cyl(0.02, 0.02, 0.015, 6, 0xbbbbbb);
    flush2.position.set(0.56, Y + 0.5, 5.3);
    add(flush2, false);
  }
  // Small wall sink (against west wall, below mirror)
  {
    const bSinkTop = box(0.35, 0.04, 0.3, 0xd8d0c0);
    bSinkTop.position.set(0.77, Y + 0.42, 4.7);
    add(bSinkTop);
    const bSinkBasin = box(0.28, 0.03, 0.22, 0x888888);
    bSinkBasin.position.set(0.77, Y + 0.41, 4.7);
    add(bSinkBasin, false);
    const pipe = cyl(0.022, 0.022, 0.14, 5, 0x888888);
    pipe.position.set(0.77, Y + 0.29, 4.7);
    add(pipe, false);
    // Faucet on west side (against wall)
    const bFaucet = cyl(0.014, 0.014, 0.09, 5, 0xaaaaaa);
    bFaucet.position.set(0.62, Y + 0.465, 4.7);
    add(bFaucet);
    const bSpout = box(0.1, 0.013, 0.013, 0x999999);
    bSpout.position.set(0.7, Y + 0.495, 4.7);
    add(bSpout, false);
    // Soap on counter
    const soap = box(0.05, 0.025, 0.08, 0xcc8866);
    soap.position.set(0.8, Y + 0.445, 4.82);
    add(soap, false);
    // Toothbrush cup
    const tbCup = cyl(0.025, 0.028, 0.05, 5, 0xaaccdd);
    tbCup.position.set(0.82, Y + 0.455, 4.58);
    add(tbCup, false);
  }
  // Small mirror above sink (raised, on west wall)
  {
    const mFrame = box(0.02, 0.22, 0.26, 0x6a4a2a);
    mFrame.position.set(0.52, Y + 0.55, 4.7);
    add(mFrame, false);
    const mGlass = glow(0.01, 0.18, 0.22, 0x8899aa);
    mGlass.position.set(0.535, Y + 0.55, 4.7);
    add(mGlass, false);
  }
  // Simple shower with plastic curtain (south half of bathroom)
  {
    // Curtain rod
    const rod = cyl(0.015, 0.015, 2.0, 5, 0x888888);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(1.5, Y + wallH - 0.05, 5.8);
    add(rod, false);
    // Plastic curtain (simple, frayed)
    const curtain = box(1.9, 0.4, 0.03, 0xccc8b8);
    curtain.position.set(1.5, Y + 0.25, 5.8);
    add(curtain);
    // Horizontal stripe on curtain (cheap pattern)
    const stripe1 = box(1.92, 0.02, 0.032, 0x99aabb);
    stripe1.position.set(1.5, Y + 0.35, 5.8);
    add(stripe1, false);
    const stripe2 = box(1.92, 0.02, 0.032, 0x99aabb);
    stripe2.position.set(1.5, Y + 0.15, 5.8);
    add(stripe2, false);
    // Shower head on west wall
    const shHead = cyl(0.06, 0.06, 0.02, 8, 0x888888);
    shHead.rotation.z = Math.PI / 2;
    shHead.position.set(0.56, Y + wallH * 0.82, 6.3);
    add(shHead);
    // Pipe
    const shPipe = cyl(0.012, 0.012, 0.15, 4, 0x888888);
    shPipe.position.set(0.56, Y + wallH * 0.68, 6.3);
    add(shPipe, false);
    // Floor drain
    const drainB = cyl(0.04, 0.04, 0.008, 6, 0x555555);
    drainB.position.set(1.5, Y + floorH + 0.005, 6.3);
    add(drainB, false);
  }
  // Bathroom overhead light (no fixture)
  {
    const bLight = new THREE.PointLight(0xffeec0, 0.85, 4);
    bLight.position.set(1.5, Y + 0.45, 5.5);
    parent.add(bLight);
  }

  // ============ BEDROOM (expanded north to z=4, single bed on east wall) ============
  {
    // Single bed frame (aligned N-S along x=8, z=5-6)
    const bedFrame = box(0.9, 0.08, 1.7, 0x6a4a2a);
    bedFrame.position.set(8.05, Y + 0.09, 5.6);
    add(bedFrame);
    for (const dx of [-0.4, 0.4]) {
      for (const dz of [-0.8, 0.8]) {
        const bLeg = box(0.06, 0.12, 0.06, 0x4a3010);
        bLeg.position.set(8.05 + dx, Y + 0.06, 5.6 + dz);
        add(bLeg);
      }
    }
    // Mattress
    const mat = box(0.85, 0.12, 1.65, 0xe8e0c8);
    mat.position.set(8.05, Y + 0.19, 5.6);
    add(mat);
    // Pillow (worn)
    const pillow = box(0.75, 0.06, 0.28, 0xd4c8a8);
    pillow.position.set(8.05, Y + 0.28, 4.95);
    pillow.rotation.y = 0.04;
    add(pillow);
    // Wrinkled blanket (uneven coverage)
    const blanket = box(0.82, 0.05, 1.0, 0x6a4a4a);
    blanket.position.set(8.05, Y + 0.27, 5.9);
    blanket.rotation.y = 0.02;
    add(blanket);
    const blanketFold = box(0.6, 0.03, 0.2, 0x5a3a3a);
    blanketFold.position.set(8.05, Y + 0.3, 5.55);
    add(blanketFold, false);
    // Simple headboard
    const headboard = box(0.9, 0.42, 0.05, 0x4a3010);
    headboard.position.set(8.05, Y + 0.3, 4.73);
    add(headboard);

    // Nightstand (west/left of bed, near pillow)
    const nsX = 7.425;
    const ns = box(0.35, 0.4, 0.3, 0x7a5a3a);
    ns.position.set(nsX, Y + 0.25, 5.15);
    add(ns);
    const nsDrawer = box(0.32, 0.14, 0.01, 0x4a3010);
    nsDrawer.position.set(nsX, Y + 0.32, 5.0);
    add(nsDrawer, false);
    const nsHandle = box(0.08, 0.012, 0.015, 0x666666);
    nsHandle.position.set(nsX, Y + 0.32, 4.99);
    add(nsHandle, false);
    // Nightstand lamp (cheap, simple)
    const lampBase2 = cyl(0.045, 0.055, 0.04, 6, 0x333333);
    lampBase2.position.set(nsX, Y + 0.47, 5.15);
    add(lampBase2);
    const lampStick = cyl(0.01, 0.01, 0.18, 5, 0x444444);
    lampStick.position.set(nsX, Y + 0.58, 5.15);
    add(lampStick, false);
    const lampShade = cyl(0.045, 0.09, 0.1, 6, 0xd8b870);
    lampShade.position.set(nsX, Y + 0.72, 5.15);
    add(lampShade);
    const nsLight = new THREE.PointLight(0xffcc88, 0.9, 3);
    nsLight.position.set(nsX, Y + 0.75, 5.15);
    parent.add(nsLight);
    // Book
    const bedBook = box(0.12, 0.03, 0.08, 0x884422);
    bedBook.position.set(nsX - 0.08, Y + 0.465, 5.2);
    add(bedBook, false);

    // Small wardrobe — against north wall (new expanded area), east side
    const wardrobe = box(0.55, 0.9, 0.5, 0x6a4a2a);
    wardrobe.position.set(8.0, Y + 0.45, 4.3);
    add(wardrobe);
    // Door seam on south face
    const wardSeam = box(0.52, 0.82, 0.01, 0x3a2010);
    wardSeam.position.set(8.0, Y + 0.45, 4.53);
    add(wardSeam, false);
    for (const sx of [-0.12, 0.12]) {
      const wh = box(0.018, 0.06, 0.018, 0x333333);
      wh.position.set(8.0 + sx, Y + 0.45, 4.57);
      add(wh, false);
    }

    // Clothes pile on floor (poor vibe)
    const clothes1 = box(0.3, 0.05, 0.22, 0x6a7a8a);
    clothes1.position.set(6.4, Y + 0.055, 6.2);
    clothes1.rotation.y = 0.3;
    add(clothes1);
    const clothes2 = box(0.25, 0.04, 0.24, 0x8a4a4a);
    clothes2.position.set(6.5, Y + 0.085, 6.1);
    clothes2.rotation.y = -0.2;
    add(clothes2);
    const sock = box(0.1, 0.02, 0.04, 0xddddcc);
    sock.position.set(6.2, Y + 0.04, 6.35);
    add(sock, false);

    // Simple small window / painting on south wall
    const photoFrame = box(0.22, 0.18, 0.01, 0x5a3a1a);
    photoFrame.position.set(7.1, Y + wallH * 0.75, 6.48);
    add(photoFrame, false);
    const photo = box(0.18, 0.14, 0.005, 0xd8c8a8);
    photo.position.set(7.1, Y + wallH * 0.75, 6.475);
    add(photo, false);
  }

  // ============ INNER DIVIDING WALLS ============
  function innerWallEW(cx, cz) {
    const w = box(1.0, wallH, 0.15, 0xcec0b0);
    w.position.set(cx, Y + wallH / 2, cz);
    add(w);
    const t = box(1.02, 0.03, 0.17, 0x9a7b5a);
    t.position.set(cx, Y + 0.015, cz);
    add(t, false);
  }
  // Bathroom-sala divider at z=4.5 (solid at x=1, door opening at x=2)
  innerWallEW(1, 4.5);
  // Kitchen-bedroom divider at z=3.5 (solid at x=7,8; bedroom opens to sala at x=6)
  innerWallEW(7, 3.5);
  innerWallEW(8, 3.5);

  // Brighten kitchen: layer tag + emissive on materials
  parent.traverse(obj => {
    if (obj.isMesh && obj.position.x >= 6.5 && obj.position.x <= 9.5 &&
        obj.position.z >= -0.5 && obj.position.z <= 3.5) {
      const gp = obj.geometry?.parameters;
      const isWall = gp && gp.width === 1 && gp.depth === 1 && gp.height === 0.5;
      const isTrim = gp && gp.width === 1.01 && gp.depth === 1.01 && gp.height === 0.03;
      // Walls and baseboards: keep the house's original color/look
      if (isWall || isTrim) return;
      obj.layers.enable(1);
      const isFloor = gp && gp.width === 1 && gp.depth === 1 && gp.height === 0.05;
      if (isFloor && obj.material && obj.material.color) {
        obj.material.color.setHex(0xf0f0f0);
      }
      if (obj.material && obj.material.emissive) {
        obj.material.emissive.setHex(isFloor ? 0x333333 : 0x555555);
      }
    }
  });
}

export function buildInterior2Upper(parent) {
  const wallH = 0.5;
  const floorH = 0.05;
  const Y = 0.2;

  function add(mesh, shadow = true) {
    if (shadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }
  function box(w, h, d, color) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function cyl(rt, rb, h, segs, color) {
    return new THREE.Mesh(
      new THREE.CylinderGeometry(rt, rb, h, segs),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }

  for (let z = 0; z < INTERIOR2_UPPER_ROWS; z++) {
    for (let x = 0; x < INTERIOR2_UPPER_COLS; x++) {
      const type = INTERIOR2_UPPER_MAP[z][x];
      if (type === INTERIOR2_UPPER_TILE.WALL) {
        const wall = box(1, wallH, 1, 0xb8a890);
        wall.position.set(x, Y + wallH / 2, z);
        add(wall);
        const trim = box(1.01, 0.03, 1.01, 0x7a5a3a);
        trim.position.set(x, Y + 0.015, z);
        add(trim, false);
      } else {
        let color = 0x6a5a3a; // worn wood floor (deposito)
        if (type === INTERIOR2_UPPER_TILE.STAIRS_DOWN) color = 0xB08860;
        const floor = box(1, floorH, 1, color);
        floor.position.set(x, Y + floorH / 2, z);
        add(floor, false);
        // Wood plank lines for deposito floor
        if (type === INTERIOR2_UPPER_TILE.BEDROOM) {
          for (const lz of [-0.25, 0, 0.25]) {
            const plank = box(0.95, 0.002, 0.015, 0x4a3a20);
            plank.position.set(x, Y + floorH + 0.001, z + lz);
            add(plank, false);
          }
        }
      }
    }
  }

  // Stairs down geometry: high south (upper floor level) → low north (descending)
  for (let z = 0; z < INTERIOR2_UPPER_ROWS; z++) {
    for (let x = 0; x < INTERIOR2_UPPER_COLS; x++) {
      if (INTERIOR2_UPPER_MAP[z][x] !== INTERIOR2_UPPER_TILE.STAIRS_DOWN) continue;
      const steps = 5;
      for (let i = 0; i < steps; i++) {
        const step = box(0.9, 0.08, 0.18, 0x8b5e3c);
        step.position.set(x, Y + floorH + 0.04 + i * 0.06, z - 0.37 + i * 0.18);
        add(step);
      }
      for (const sx of [-0.42, 0.42]) {
        const rail = box(0.04, 0.25, 0.9, 0x5a3a1a);
        rail.position.set(x + sx, Y + 0.3, z);
        add(rail);
      }
    }
  }

  // ============ DEPOSITO (storage room, abandoned stuff) ============

  // Stacked cardboard boxes (SW area — tall stack)
  {
    const cx = 2, cz = 3;
    for (let i = 0; i < 3; i++) {
      const size = 0.7 - i * 0.05;
      const bx = box(size, 0.55, size * 0.9, [0xb08850, 0xa07840, 0xb89060][i]);
      bx.position.set(cx + (i - 1) * 0.03, Y + 0.28 + i * 0.55, cz + (i - 1) * 0.02);
      bx.rotation.y = (i - 1) * 0.08;
      add(bx);
      // Tape cross on top
      const tape1 = box(size + 0.02, 0.005, 0.05, 0x5a3a20);
      tape1.position.set(cx + (i - 1) * 0.03, Y + 0.555 + i * 0.55, cz + (i - 1) * 0.02);
      tape1.rotation.y = (i - 1) * 0.08;
      add(tape1, false);
      const tape2 = box(0.05, 0.005, size * 0.9 + 0.02, 0x5a3a20);
      tape2.position.set(cx + (i - 1) * 0.03, Y + 0.555 + i * 0.55, cz + (i - 1) * 0.02);
      tape2.rotation.y = (i - 1) * 0.08;
      add(tape2, false);
    }
    // Label scrawl on front box
    const label = box(0.3, 0.08, 0.005, 0xeeeacc);
    label.position.set(cx, Y + 0.32, cz - 0.35);
    add(label, false);
  }

  // Scattered single boxes around the room
  const boxData = [
    [3.2, 1.5, 0.5, 0.4, 0xa07840, 0.2],
    [4.2, 2.3, 0.6, 0.48, 0xb08850, -0.15],
    [3.5, 5, 0.55, 0.42, 0x9a7030, 0.35],
    [5.2, 1.4, 0.5, 0.4, 0xa88048, -0.1],
    [5.8, 4, 0.6, 0.45, 0xb08850, 0.25],
    [7.3, 2.6, 0.7, 0.52, 0xa07840, -0.3],
    [7.5, 5, 0.55, 0.4, 0x9e7838, 0.15],
    [4.8, 5.8, 0.5, 0.38, 0xa88048, 0.4],
  ];
  for (const [bxp, bzp, size, height, color, rot] of boxData) {
    const b = box(size, height, size * 0.9, color);
    b.position.set(bxp, Y + height / 2 + floorH, bzp);
    b.rotation.y = rot;
    add(b);
    // Tape
    const tp1 = box(size + 0.01, 0.004, 0.04, 0x5a3a20);
    tp1.position.set(bxp, Y + height + floorH + 0.003, bzp);
    tp1.rotation.y = rot;
    add(tp1, false);
  }

  // Small boxes stacked on big box
  {
    const bigBx = box(0.75, 0.55, 0.65, 0x9e7838);
    bigBx.position.set(6, 1.8, 0);  // placeholder, overridden below
    bigBx.position.set(6, Y + 0.275 + floorH, 1.8);
    add(bigBx);
    const smallBx = box(0.4, 0.3, 0.3, 0xb08850);
    smallBx.position.set(5.9, Y + 0.55 + floorH + 0.15, 1.75);
    smallBx.rotation.y = 0.2;
    add(smallBx);
    const smallBx2 = box(0.35, 0.28, 0.3, 0xa88048);
    smallBx2.position.set(6.15, Y + 0.55 + floorH + 0.14, 1.9);
    smallBx2.rotation.y = -0.3;
    add(smallBx2);
  }

  // Old wooden trunk with leather straps
  {
    const trunkBody = box(1.0, 0.4, 0.55, 0x4a3010);
    trunkBody.position.set(4.5, Y + 0.2, 3.5);
    add(trunkBody);
    const trunkLid = box(1.02, 0.1, 0.57, 0x3a2008);
    trunkLid.position.set(4.5, Y + 0.45, 3.5);
    trunkLid.rotation.x = -0.08;
    add(trunkLid);
    // Leather straps
    for (const sx of [-0.3, 0.3]) {
      const strap = box(0.06, 0.5, 0.02, 0x6a4a20);
      strap.position.set(4.5 + sx, Y + 0.25, 3.22);
      add(strap, false);
      const buckle = box(0.08, 0.04, 0.015, 0x888888);
      buckle.position.set(4.5 + sx, Y + 0.24, 3.22);
      add(buckle, false);
    }
    // Front clasp
    const clasp = box(0.08, 0.05, 0.015, 0x888888);
    clasp.position.set(4.5, Y + 0.42, 3.22);
    add(clasp, false);
    const lock = box(0.03, 0.04, 0.02, 0x555555);
    lock.position.set(4.5, Y + 0.4, 3.21);
    add(lock, false);
  }

  // Broken chair (tilted on its side)
  {
    const chairSeat = box(0.38, 0.04, 0.38, 0x5a3a1a);
    chairSeat.position.set(6.8, Y + 0.18, 4);
    chairSeat.rotation.z = 0.5;
    chairSeat.rotation.y = 0.6;
    add(chairSeat);
    // 3 legs, 1 missing/broken
    for (let i = 0; i < 3; i++) {
      const leg = box(0.035, 0.28, 0.035, 0x4a2a10);
      const angle = i * 0.4 + 0.2;
      leg.position.set(6.8 + Math.cos(angle) * 0.15, Y + 0.15, 4 + Math.sin(angle) * 0.15);
      leg.rotation.z = 0.3 + i * 0.1;
      leg.rotation.x = (Math.random() - 0.5) * 0.3;
      add(leg);
    }
    // Broken leg piece on floor
    const brokenPiece = box(0.035, 0.16, 0.035, 0x4a2a10);
    brokenPiece.position.set(7.0, Y + 0.04, 4.25);
    brokenPiece.rotation.z = Math.PI / 2;
    add(brokenPiece);
    // Tilted backrest
    const chairBack = box(0.36, 0.28, 0.04, 0x5a3a1a);
    chairBack.position.set(6.95, Y + 0.32, 3.8);
    chairBack.rotation.z = 0.5;
    chairBack.rotation.y = 0.6;
    add(chairBack);
  }

  // Sheet-covered mystery furniture (NE area)
  {
    const lumpBase = box(1.0, 0.5, 0.75, 0xc8c0a8);
    lumpBase.position.set(7.5, Y + 0.27, 1.8);
    add(lumpBase);
    // Sheet drape bottom extension
    const drapeBottom = box(1.06, 0.1, 0.78, 0xb8b098);
    drapeBottom.position.set(7.5, Y + 0.07, 1.8);
    add(drapeBottom, false);
    // Sheet fold on top
    const fold1 = box(0.3, 0.08, 0.3, 0xccc4ac);
    fold1.position.set(7.25, Y + 0.52, 1.7);
    fold1.rotation.y = 0.3;
    add(fold1);
    const fold2 = box(0.2, 0.05, 0.2, 0xc0b8a0);
    fold2.position.set(7.72, Y + 0.52, 1.95);
    fold2.rotation.y = -0.4;
    add(fold2, false);
    // Dust accumulation (tint)
    const dust = box(0.9, 0.005, 0.65, 0x9a9080);
    dust.position.set(7.5, Y + 0.523, 1.8);
    add(dust, false);
  }

  // Rolled-up old rug with ropes
  {
    const rolledRug = cyl(0.11, 0.11, 1.3, 10, 0x7a3a1a);
    rolledRug.rotation.z = Math.PI / 2;
    rolledRug.position.set(4, Y + 0.16, 1.5);
    add(rolledRug);
    // Inner pattern visible on edge
    const innerEdge1 = cyl(0.112, 0.112, 0.02, 10, 0x6a2a10);
    innerEdge1.rotation.z = Math.PI / 2;
    innerEdge1.position.set(4.65, Y + 0.16, 1.5);
    add(innerEdge1, false);
    const innerEdge2 = cyl(0.112, 0.112, 0.02, 10, 0x6a2a10);
    innerEdge2.rotation.z = Math.PI / 2;
    innerEdge2.position.set(3.35, Y + 0.16, 1.5);
    add(innerEdge2, false);
    // Ropes tying it
    for (const sx of [-0.45, 0.45]) {
      const rope = cyl(0.018, 0.018, 0.25, 4, 0x6a4a1a);
      rope.position.set(4 + sx, Y + 0.16, 1.5);
      add(rope, false);
    }
  }

  // Dusty dresser with one drawer pulled out
  {
    const dresser = box(0.9, 0.8, 0.5, 0x4a3010);
    dresser.position.set(2, Y + 0.45, 5.5);
    add(dresser);
    // Closed drawer fronts
    for (let i = 0; i < 3; i++) {
      const drawer = box(0.85, 0.22, 0.02, 0x3a2008);
      drawer.position.set(2, Y + 0.2 + i * 0.25, 5.25);
      add(drawer);
      const hnd = box(0.12, 0.02, 0.02, 0x777777);
      hnd.position.set(2, Y + 0.2 + i * 0.25, 5.23);
      add(hnd, false);
    }
    // Top drawer pulled out
    const openDrawer = box(0.85, 0.22, 0.3, 0x3a2008);
    openDrawer.position.set(2, Y + 0.7, 5.05);
    add(openDrawer);
    // Clothes overflowing
    const hangingCloth = box(0.4, 0.04, 0.15, 0x888899);
    hangingCloth.position.set(2, Y + 0.82, 4.95);
    add(hangingCloth);
    const clothPiece = box(0.25, 0.03, 0.1, 0xaa7766);
    clothPiece.position.set(2.15, Y + 0.83, 4.92);
    clothPiece.rotation.y = 0.4;
    add(clothPiece, false);
    // Dust on top
    const dresserDust = box(0.88, 0.004, 0.48, 0x6a5a40);
    dresserDust.position.set(2, Y + 0.855, 5.5);
    add(dresserDust, false);
  }

  // Junk pile (scattered objects near dresser)
  {
    // Old bottle lying down
    const bottle1 = cyl(0.03, 0.038, 0.18, 6, 0x446644);
    bottle1.position.set(1.3, Y + 0.08, 5.6);
    bottle1.rotation.z = Math.PI / 2;
    bottle1.rotation.y = 0.4;
    add(bottle1);
    // Old book
    const junkBook = box(0.15, 0.04, 0.1, 0x884422);
    junkBook.position.set(1.4, Y + 0.07, 5.2);
    junkBook.rotation.y = 0.4;
    add(junkBook);
    const junkBook2 = box(0.13, 0.03, 0.09, 0x553322);
    junkBook2.position.set(1.45, Y + 0.1, 5.22);
    junkBook2.rotation.y = 0.7;
    add(junkBook2);
    // Rusty can
    const can = cyl(0.04, 0.04, 0.08, 8, 0x887755);
    can.position.set(1.55, Y + 0.09, 5.85);
    can.rotation.z = Math.PI / 2;
    can.rotation.y = 1.1;
    add(can);
    // Broken plate piece
    const plateBreak = box(0.14, 0.015, 0.1, 0xccc0a8);
    plateBreak.position.set(1.2, Y + 0.055, 5.4);
    plateBreak.rotation.y = 0.6;
    add(plateBreak, false);
  }

  // Old broom leaning against wall
  {
    const broomHandle = cyl(0.02, 0.02, 0.9, 5, 0x8a6a3a);
    broomHandle.position.set(5.3, Y + 0.45, 5.6);
    broomHandle.rotation.z = 0.25;
    add(broomHandle);
    const broomHead = box(0.14, 0.06, 0.1, 0xaa8850);
    broomHead.position.set(5.1, Y + 0.06, 5.6);
    add(broomHead);
    // Bristles
    for (let i = 0; i < 5; i++) {
      const bristle = box(0.015, 0.04, 0.015, 0x7a5a30);
      bristle.position.set(5.04 + i * 0.03, Y + 0.023, 5.55 + (i % 2) * 0.04);
      add(bristle, false);
    }
  }

  // Picture frames leaning against wall (SW)
  {
    const pFrame1 = box(0.04, 0.4, 0.3, 0x6a4a2a);
    pFrame1.position.set(1.1, Y + 0.22, 2.5);
    pFrame1.rotation.z = 0.15;
    add(pFrame1);
    const pCanvas1 = box(0.02, 0.34, 0.24, 0x8a6a4a);
    pCanvas1.position.set(1.12, Y + 0.22, 2.5);
    pCanvas1.rotation.z = 0.15;
    add(pCanvas1, false);
    const pFrame2 = box(0.04, 0.35, 0.25, 0x5a3a1a);
    pFrame2.position.set(1.15, Y + 0.2, 2.15);
    pFrame2.rotation.z = 0.2;
    pFrame2.rotation.y = 0.3;
    add(pFrame2);
  }

  // Cobweb hint — dim yellowish ambient (no bulb fixture)
  const depositoLight = new THREE.PointLight(0xddc088, 0.65, 6);
  depositoLight.position.set(4.5, Y + wallH - 0.1, 3.5);
  parent.add(depositoLight);
}

// ============================================================
// HOUSE 3 INTERIOR — two floors (ground: sala + cozinha grande;
//                     upper: quarto grande + banheiro)
// ============================================================
export const INTERIOR3_GROUND_TILE = {
  WALL: 0,
  SALA: 1,
  KITCHEN: 2,
  STAIRS_UP: 3,
  EXIT: 4,
};

export const INTERIOR3_GROUND_MAP = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 3, 1, 1, 2, 2, 2, 2, 0],
  [0, 1, 1, 1, 1, 2, 2, 2, 2, 0],
  [0, 1, 1, 1, 1, 2, 2, 2, 2, 0],
  [0, 1, 1, 1, 1, 2, 2, 2, 2, 0],
  [0, 1, 1, 1, 1, 2, 2, 2, 2, 0],
  [0, 1, 1, 1, 1, 2, 2, 2, 2, 0],
  [0, 0, 0, 0, 4, 0, 0, 0, 0, 0],
];

export const INTERIOR3_UPPER_TILE = {
  WALL: 0,
  BEDROOM: 1,
  BATHROOM: 2,
  STAIRS_DOWN: 3,
};

export const INTERIOR3_UPPER_MAP = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 3, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 0, 0, 0],
  [0, 1, 1, 1, 1, 1, 1, 2, 2, 0],
  [0, 1, 1, 1, 0, 0, 0, 2, 2, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

export const INTERIOR3_GROUND_COLS = INTERIOR3_GROUND_MAP[0].length;
export const INTERIOR3_GROUND_ROWS = INTERIOR3_GROUND_MAP.length;
export const INTERIOR3_UPPER_COLS = INTERIOR3_UPPER_MAP[0].length;
export const INTERIOR3_UPPER_ROWS = INTERIOR3_UPPER_MAP.length;

export const INTERIOR3_GROUND_WALKABLE = new Set([
  INTERIOR3_GROUND_TILE.SALA,
  INTERIOR3_GROUND_TILE.KITCHEN,
  INTERIOR3_GROUND_TILE.STAIRS_UP,
  INTERIOR3_GROUND_TILE.EXIT,
]);

export const INTERIOR3_UPPER_WALKABLE = new Set([
  INTERIOR3_UPPER_TILE.BEDROOM,
  INTERIOR3_UPPER_TILE.BATHROOM,
  INTERIOR3_UPPER_TILE.STAIRS_DOWN,
]);

function buildInterior3Common(parent, map, colors, stairsTile, stairsInverted = false) {
  const wallH = 0.5;
  const floorH = 0.05;
  const Y = 0.2;

  function add(mesh, shadow = true) {
    if (shadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }
  function box(w, h, d, color) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }

  const rows = map.length, cols = map[0].length;
  for (let z = 0; z < rows; z++) {
    for (let x = 0; x < cols; x++) {
      const type = map[z][x];
      if (type === 0) {
        const wall = box(1, wallH, 1, 0xd6c8b4);
        wall.position.set(x, Y + wallH / 2, z);
        add(wall);
        const trim = box(1.01, 0.03, 1.01, 0x9a7b5a);
        trim.position.set(x, Y + 0.015, z);
        add(trim, false);
      } else {
        const color = colors[type] ?? 0xC4956A;
        const floor = box(1, floorH, 1, color);
        floor.position.set(x, Y + floorH / 2, z);
        add(floor, false);
      }
    }
  }

  // Stairs visual: stepped geometry on stairs tile
  //  - Ground (inverted=false): low south → high north (going up to the wall)
  //  - Upper  (inverted=true):  high south → low north (descending into the hole)
  for (let z = 0; z < rows; z++) {
    for (let x = 0; x < cols; x++) {
      if (map[z][x] !== stairsTile) continue;
      const steps = 5;
      for (let i = 0; i < steps; i++) {
        const step = box(0.9, 0.08, 0.18, 0x8b5e3c);
        const dz = stairsInverted ? (-0.37 + i * 0.18) : (0.35 - i * 0.18);
        step.position.set(x, Y + floorH + 0.04 + i * 0.06, z + dz);
        add(step);
      }
      const rail = box(0.04, 0.25, 0.9, 0x5a3a1a);
      rail.position.set(x + 0.42, Y + 0.3, z);
      add(rail);
      const rail2 = box(0.04, 0.25, 0.9, 0x5a3a1a);
      rail2.position.set(x - 0.42, Y + 0.3, z);
      add(rail2);
    }
  }
}

export function buildInterior3Ground(parent) {
  const colors = {
    [INTERIOR3_GROUND_TILE.SALA]: 0xC4956A,
    [INTERIOR3_GROUND_TILE.KITCHEN]: 0xD4C5A0,
    [INTERIOR3_GROUND_TILE.STAIRS_UP]: 0xB08860,
    [INTERIOR3_GROUND_TILE.EXIT]: 0x8B5E3C,
  };
  buildInterior3Common(parent, INTERIOR3_GROUND_MAP, colors, INTERIOR3_GROUND_TILE.STAIRS_UP);

  const wallH = 0.5;
  const floorH = 0.05;
  const Y = 0.2;

  function add(mesh, shadow = true) {
    if (shadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }
  function box(w, h, d, color) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function cyl(rt, rb, h, segs, color) {
    return new THREE.Mesh(
      new THREE.CylinderGeometry(rt, rb, h, segs),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function ico(r, color) {
    return new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 0),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function glow(w, h, d, color) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ color }),
    );
  }

  // Floor textures: plank lines for sala, grout for kitchen
  for (let z = 0; z < INTERIOR3_GROUND_ROWS; z++) {
    for (let x = 0; x < INTERIOR3_GROUND_COLS; x++) {
      const t = INTERIOR3_GROUND_MAP[z][x];
      if (t === INTERIOR3_GROUND_TILE.SALA) {
        for (const lz of [-0.25, 0, 0.25]) {
          const line = box(0.95, 0.002, 0.02, 0xA07848);
          line.position.set(x, Y + floorH + 0.001, z + lz);
          add(line, false);
        }
      } else if (t === INTERIOR3_GROUND_TILE.KITCHEN) {
        for (const lx of [-0.25, 0.25]) {
          const vl = box(0.015, 0.002, 0.95, 0xbbbbbb);
          vl.position.set(x + lx, Y + floorH + 0.001, z);
          add(vl, false);
        }
        for (const lz of [-0.25, 0.25]) {
          const hl = box(0.95, 0.002, 0.015, 0xbbbbbb);
          hl.position.set(x, Y + floorH + 0.001, z + lz);
          add(hl, false);
        }
      }
    }
  }

  // ============ SALA (shifted +1 z; luxury decor added) ============

  // Rug
  const rug = box(2.8, 0.012, 2.2, 0x8b2020);
  rug.position.set(2.5, Y + floorH + 0.006, 4.3);
  add(rug, false);
  const rugBorder = box(2.6, 0.013, 2.0, 0xc4793c);
  rugBorder.position.set(2.5, Y + floorH + 0.007, 4.3);
  add(rugBorder, false);
  const rugInner = box(2.2, 0.014, 1.6, 0x8b2020);
  rugInner.position.set(2.5, Y + floorH + 0.008, 4.3);
  add(rugInner, false);
  const rugCenter = box(0.5, 0.015, 0.5, 0xd4a855);
  rugCenter.position.set(2.5, Y + floorH + 0.009, 4.3);
  add(rugCenter, false);

  // Couch
  const couchColor = 0x3a4f7a;
  const couchSeat = box(1.8, 0.18, 0.6, couchColor);
  couchSeat.position.set(2.5, Y + 0.24, 3.25);
  add(couchSeat);
  const couchBack = box(1.8, 0.3, 0.1, 0x2d3d5e);
  couchBack.position.set(2.5, Y + 0.38, 2.9);
  add(couchBack);
  for (const s of [-1, 1]) {
    const arm = box(0.1, 0.22, 0.6, 0x2d3d5e);
    arm.position.set(2.5 + s * 0.9, Y + 0.26, 3.25);
    add(arm);
  }
  for (const dx of [-0.4, 0.0, 0.4]) {
    const cushion = box(0.35, 0.06, 0.45, 0x4a6090);
    cushion.position.set(2.5 + dx, Y + 0.36, 3.22);
    add(cushion);
  }
  // Coffee table
  const tTop = box(0.7, 0.04, 0.4, 0x8B6B4A);
  tTop.position.set(2.5, Y + 0.3, 4.3);
  add(tTop);
  for (const dx of [-0.28, 0.28]) {
    for (const dz of [-0.15, 0.15]) {
      const tLeg = box(0.04, 0.1, 0.04, 0x6B4A30);
      tLeg.position.set(2.5 + dx, Y + 0.25, 4.3 + dz);
      add(tLeg);
    }
  }
  const book1 = box(0.15, 0.04, 0.1, 0x993333);
  book1.position.set(2.3, Y + 0.34, 4.25);
  add(book1);
  const book2 = box(0.12, 0.03, 0.09, 0x336699);
  book2.position.set(2.35, Y + 0.37, 4.27);
  book2.rotation.y = 0.3;
  add(book2);
  const mug = cyl(0.03, 0.035, 0.06, 6, 0xeeeeee);
  mug.position.set(2.7, Y + 0.35, 4.35);
  add(mug);
  const mugH = box(0.015, 0.035, 0.03, 0xeeeeee);
  mugH.position.set(2.73, Y + 0.35, 4.35);
  add(mugH, false);

  // TV stand + TV
  const tvStand = box(1.0, 0.2, 0.3, 0x4a3520);
  tvStand.position.set(2.5, Y + 0.15, 5.35);
  add(tvStand);
  const tvFrame = box(0.8, 0.45, 0.04, 0x111111);
  tvFrame.position.set(2.5, Y + 0.5, 5.35);
  add(tvFrame);
  const tvScreen = glow(0.72, 0.38, 0.01, 0x223355);
  tvScreen.position.set(2.5, Y + 0.5, 5.33);
  add(tvScreen, false);

  // Floor lamp (decorative only, no point light)
  const lampPole = cyl(0.02, 0.02, 0.35, 5, 0x444444);
  lampPole.position.set(1.15, Y + 0.4, 3.15);
  add(lampPole);
  const lampBase = cyl(0.08, 0.1, 0.03, 6, 0x333333);
  lampBase.position.set(1.15, Y + 0.22, 3.15);
  add(lampBase);
  const shadeGeo = new THREE.ConeGeometry(0.12, 0.15, 6);
  const shadeMat = new THREE.MeshLambertMaterial({ color: 0xf5e6c8, flatShading: true, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(shadeGeo, shadeMat);
  shade.position.set(1.15, Y + 0.6, 3.15);
  shade.rotation.x = Math.PI;
  add(shade);
  const lampGlow = glow(0.06, 0.06, 0.06, 0xfff5dd);
  lampGlow.position.set(1.15, Y + 0.56, 3.15);
  add(lampGlow, false);
  // Cozy yellow focal light from floor lamp
  const lampLight = new THREE.PointLight(0xffe8c0, 1.5, 5);
  lampLight.position.set(1.15, Y + 0.6, 3.15);
  parent.add(lampLight);

  // Potted plant
  const pot1 = cyl(0.08, 0.1, 0.12, 6, 0xb05030);
  pot1.position.set(4.15, Y + 0.28, 3.15);
  add(pot1);
  const soil1 = cyl(0.075, 0.075, 0.02, 6, 0x3a2a1a);
  soil1.position.set(4.15, Y + 0.35, 3.15);
  add(soil1, false);
  for (let i = 0; i < 5; i++) {
    const leaf = ico(0.06, [0x2d6e2d, 0x3a8f3a, 0x228833][i % 3]);
    const angle = (i / 5) * Math.PI * 2;
    leaf.position.set(
      4.15 + Math.cos(angle) * 0.08,
      Y + 0.42 + i * 0.03,
      3.15 + Math.sin(angle) * 0.08,
    );
    leaf.scale.set(1, 0.6, 1);
    add(leaf);
  }

  // Bookshelf against west wall
  const shelfColor = 0x6B4A30;
  const shelfBack = box(0.08, 0.4, 0.5, shelfColor);
  shelfBack.position.set(0.55, Y + 0.42, 4.5);
  add(shelfBack);
  for (const sy of [0.25, 0.38, 0.51]) {
    const shelf = box(0.25, 0.02, 0.5, shelfColor);
    shelf.position.set(0.65, Y + sy, 4.5);
    add(shelf);
  }
  const bookColors = [0xcc3333, 0x3366cc, 0x33aa55, 0xddaa33, 0x8844aa, 0xdd6633];
  for (let row = 0; row < 3; row++) {
    const by = Y + 0.27 + row * 0.13;
    const numBooks = 3 + Math.floor(Math.random() * 2);
    for (let b = 0; b < numBooks; b++) {
      const bh = 0.08 + Math.random() * 0.03;
      const bk = box(0.06, bh, 0.03 + Math.random() * 0.02, bookColors[(row * 3 + b) % bookColors.length]);
      bk.position.set(0.65, by + bh / 2, 4.3 + b * 0.1);
      add(bk);
    }
  }


  // ============ LUXURY DECOR ============

  // Marble statue on pedestal (west of TV)
  const STX = 1.5, STZ = 5.35;
  const pedestal = box(0.3, 0.5, 0.3, 0xf0f0f0);
  pedestal.position.set(STX, Y + 0.25, STZ);
  add(pedestal);
  const pedTop = box(0.34, 0.03, 0.34, 0xd4d4d4);
  pedTop.position.set(STX, Y + 0.515, STZ);
  add(pedTop);
  const statueBase = cyl(0.1, 0.12, 0.04, 8, 0xcccccc);
  statueBase.position.set(STX, Y + 0.55, STZ);
  add(statueBase);
  const statueBody = cyl(0.07, 0.09, 0.22, 8, 0xe8e8e8);
  statueBody.position.set(STX, Y + 0.68, STZ);
  add(statueBody);
  const statueHead = ico(0.07, 0xe8e8e8);
  statueHead.position.set(STX, Y + 0.83, STZ);
  statueHead.scale.set(1, 1.1, 1);
  add(statueHead);

  // Bronze bust on top of bookshelf
  const bustBase = cyl(0.08, 0.1, 0.03, 8, 0x6b4020);
  bustBase.position.set(0.65, Y + 0.645, 4.5);
  add(bustBase);
  const bustHead = ico(0.07, 0x8b6020);
  bustHead.position.set(0.65, Y + 0.74, 4.5);
  bustHead.scale.set(1, 1.2, 1);
  add(bustHead);

  // Large floor vase with luxury flowers
  const floorVaseBody = cyl(0.08, 0.11, 0.3, 8, 0x3a1a1a);
  floorVaseBody.position.set(3.85, Y + 0.15, 3.9);
  add(floorVaseBody);
  const floorVaseNeck = cyl(0.06, 0.08, 0.08, 8, 0x3a1a1a);
  floorVaseNeck.position.set(3.85, Y + 0.34, 3.9);
  add(floorVaseNeck);
  const floorVaseRim = cyl(0.09, 0.08, 0.03, 8, 0xd4af37);
  floorVaseRim.position.set(3.85, Y + 0.39, 3.9);
  add(floorVaseRim);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const r = 0.05;
    const flower = ico(0.035, [0xff6b6b, 0xffe66d, 0xff9f5a, 0xffc0cb, 0xe55b9b][i]);
    flower.position.set(
      3.85 + Math.cos(angle) * r,
      Y + 0.48 + i * 0.01,
      3.9 + Math.sin(angle) * r,
    );
    add(flower, false);
  }

  // Cozy warm fill over the coffee table area
  const salaLight = new THREE.PointLight(0xffe8b0, 1.2, 6);
  salaLight.position.set(2.5, Y + 0.5, 4.3);
  parent.add(salaLight);

  // Crystal chandelier over coffee table
  const chandChain = cyl(0.015, 0.015, 0.1, 4, 0x444444);
  chandChain.position.set(2.5, Y + wallH - 0.05, 4.3);
  add(chandChain, false);
  const chandBody = cyl(0.11, 0.15, 0.08, 8, 0xd4af37);
  chandBody.position.set(2.5, Y + wallH - 0.14, 4.3);
  add(chandBody, false);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const cr = ico(0.025, 0xffffff);
    cr.position.set(
      2.5 + Math.cos(angle) * 0.13,
      Y + wallH - 0.22,
      4.3 + Math.sin(angle) * 0.13,
    );
    add(cr, false);
  }
  const chandGlow = glow(0.14, 0.04, 0.14, 0xfff8cc);
  chandGlow.position.set(2.5, Y + wallH - 0.16, 4.3);
  add(chandGlow, false);

  // ============ KITCHEN (similar to house1) ============

  // Counter + stove along north wall
  // Counter pushed right to fit larger fridge (contains sink on west end + stove on east)
  const counter = box(2.4, 0.38, 0.5, 0xdddddd);
  counter.position.set(6.85, Y + 0.24, 1.2);
  add(counter);
  const counterTop = box(2.42, 0.03, 0.52, 0x666666);
  counterTop.position.set(6.85, Y + 0.44, 1.2);
  add(counterTop);

  // Stove (4 burners) at east portion of counter
  for (const dx of [-0.25, 0.25]) {
    for (const dz of [-0.08, 0.08]) {
      const burner = cyl(0.06, 0.06, 0.015, 8, 0x222222);
      burner.position.set(7.5 + dx, Y + 0.46, 1.2 + dz);
      add(burner, false);
    }
  }
  const pan = cyl(0.07, 0.08, 0.03, 8, 0x444444);
  pan.position.set(7.25, Y + 0.48, 1.12);
  add(pan);
  const panHandle = box(0.02, 0.015, 0.12, 0x333333);
  panHandle.position.set(7.25, Y + 0.48, 1.0);
  add(panHandle, false);

  // Sink at west portion of counter (inset basin + faucet)
  const sinkX = 5.95, sinkZ = 1.2;
  const sinkRim = box(0.6, 0.015, 0.42, 0xbbbbbb);
  sinkRim.position.set(sinkX, Y + 0.455, sinkZ);
  add(sinkRim);
  // Inner basin (recessed darker metal)
  const sinkInner = box(0.5, 0.02, 0.32, 0x444444);
  sinkInner.position.set(sinkX, Y + 0.44, sinkZ);
  add(sinkInner, false);
  // Drain
  const drain = cyl(0.025, 0.025, 0.005, 8, 0x222222);
  drain.position.set(sinkX, Y + 0.448, sinkZ);
  add(drain, false);
  // Faucet vertical body
  const faucetBody = cyl(0.025, 0.03, 0.13, 8, 0xcccccc);
  faucetBody.position.set(sinkX, Y + 0.53, sinkZ - 0.17);
  add(faucetBody);
  // Horizontal spout arm
  const faucetArm = box(0.035, 0.03, 0.2, 0xcccccc);
  faucetArm.position.set(sinkX, Y + 0.6, sinkZ - 0.07);
  add(faucetArm);
  // Spout tip pointing down
  const faucetTip = cyl(0.015, 0.015, 0.04, 6, 0xbbbbbb);
  faucetTip.position.set(sinkX, Y + 0.565, sinkZ + 0.03);
  add(faucetTip);
  // Single-lever handle
  const faucetHandle = box(0.08, 0.02, 0.025, 0xdddddd);
  faucetHandle.position.set(sinkX + 0.06, Y + 0.6, sinkZ - 0.17);
  add(faucetHandle);

  // Larger American-style fridge
  const fridgeX = 5.0, fridgeW = 0.65, fridgeH = 1.05, fridgeD = 0.55;
  const fridgeBody = box(fridgeW, fridgeH, fridgeD, 0xf0f0f0);
  fridgeBody.position.set(fridgeX, Y + fridgeH / 2, 1.2);
  add(fridgeBody);
  // Door seam (horizontal freezer/fridge split)
  const fridgeLine = box(fridgeW + 0.01, 0.008, 0.02, 0xcccccc);
  fridgeLine.position.set(fridgeX, Y + 0.72, 1.2 + fridgeD / 2 - 0.01);
  add(fridgeLine, false);
  // Large handles (upper + lower)
  for (const hy of [0.55, 0.9]) {
    const fh = box(0.03, 0.14, 0.02, 0xaaaaaa);
    fh.position.set(fridgeX, Y + hy, 1.2 + fridgeD / 2 + 0.015);
    add(fh, false);
  }
  // Bottom trim
  const fridgeBase = box(fridgeW + 0.02, 0.04, fridgeD + 0.02, 0xcccccc);
  fridgeBase.position.set(fridgeX, Y + 0.02, 1.2);
  add(fridgeBase, false);

  // Large luxury dining table with 6 high-back chairs
  const tX = 6.5, tZ = 3.5;
  const tW = 0.9, tL = 2.0;

  // Dark mahogany top
  const dineTop = box(tW, 0.06, tL, 0x4a2a15);
  dineTop.position.set(tX, Y + 0.42, tZ);
  add(dineTop);
  // Gold trim around edge
  const trimN = box(tW + 0.04, 0.02, 0.03, 0xd4af37);
  trimN.position.set(tX, Y + 0.41, tZ - tL / 2);
  add(trimN, false);
  const trimS = box(tW + 0.04, 0.02, 0.03, 0xd4af37);
  trimS.position.set(tX, Y + 0.41, tZ + tL / 2);
  add(trimS, false);
  const trimW = box(0.03, 0.02, tL + 0.04, 0xd4af37);
  trimW.position.set(tX - tW / 2, Y + 0.41, tZ);
  add(trimW, false);
  const trimE = box(0.03, 0.02, tL + 0.04, 0xd4af37);
  trimE.position.set(tX + tW / 2, Y + 0.41, tZ);
  add(trimE, false);

  // Turned ornate legs (4) with bulge, cap and foot
  for (const lx of [-tW / 2 + 0.1, tW / 2 - 0.1]) {
    for (const lz of [-tL / 2 + 0.15, tL / 2 - 0.15]) {
      const legMain = cyl(0.04, 0.05, 0.35, 6, 0x3a2010);
      legMain.position.set(tX + lx, Y + 0.215, tZ + lz);
      add(legMain);
      const legBulge = cyl(0.065, 0.065, 0.05, 8, 0x4a2a10);
      legBulge.position.set(tX + lx, Y + 0.215, tZ + lz);
      add(legBulge, false);
      const legCap = cyl(0.06, 0.05, 0.03, 6, 0x3a2010);
      legCap.position.set(tX + lx, Y + 0.375, tZ + lz);
      add(legCap, false);
      const legFoot = cyl(0.055, 0.065, 0.04, 6, 0x2a1808);
      legFoot.position.set(tX + lx, Y + 0.04, tZ + lz);
      add(legFoot);
    }
  }

  // Velvet red runner down the center with gold end trims
  const runner = box(0.3, 0.005, 1.7, 0x6b1a2a);
  runner.position.set(tX, Y + 0.452, tZ);
  add(runner, false);
  for (const rt of [-0.85, 0.85]) {
    const rTrim = box(0.32, 0.006, 0.04, 0xd4af37);
    rTrim.position.set(tX, Y + 0.453, tZ + rt);
    add(rTrim, false);
  }

  // Golden candelabra centerpiece (5 candles)
  const candBase = cyl(0.08, 0.1, 0.04, 8, 0xd4af37);
  candBase.position.set(tX, Y + 0.475, tZ);
  add(candBase);
  const candStem = cyl(0.02, 0.02, 0.2, 6, 0xd4af37);
  candStem.position.set(tX, Y + 0.595, tZ);
  add(candStem);
  const candCrown = cyl(0.05, 0.08, 0.03, 8, 0xd4af37);
  candCrown.position.set(tX, Y + 0.705, tZ);
  add(candCrown);
  for (const dz of [-0.1, -0.05, 0, 0.05, 0.1]) {
    const candle = cyl(0.01, 0.01, 0.1, 6, 0xf5e6c8);
    candle.position.set(tX, Y + 0.77, tZ + dz);
    add(candle, false);
    const flame = ico(0.015, 0xffcc44);
    flame.position.set(tX, Y + 0.84, tZ + dz);
    flame.scale.set(1, 1.5, 1);
    add(flame, false);
  }

  // 6 Place settings (charger + plate + wine glass)
  for (const pSide of [-1, 1]) {
    for (const pz of [-0.7, 0, 0.7]) {
      const px = tX + pSide * 0.3;
      const pzW = tZ + pz;
      const charger = cyl(0.075, 0.075, 0.008, 12, 0xd4af37);
      charger.position.set(px, Y + 0.455, pzW);
      add(charger, false);
      const dinnerPlate = cyl(0.06, 0.06, 0.008, 12, 0xffffff);
      dinnerPlate.position.set(px, Y + 0.463, pzW);
      add(dinnerPlate, false);
      const wineStem = cyl(0.005, 0.005, 0.08, 6, 0xeeeeee);
      wineStem.position.set(px + pSide * -0.1, Y + 0.495, pzW - 0.08);
      add(wineStem, false);
      const wineBowl = cyl(0.022, 0.018, 0.04, 6, 0x8b1a2a);
      wineBowl.position.set(px + pSide * -0.1, Y + 0.555, pzW - 0.08);
      add(wineBowl, false);
    }
  }

  // 6 Luxury high-back chairs (3 per long side)
  for (const cSide of [-1, 1]) {
    for (const cz of [-0.7, 0, 0.7]) {
      const cX = tX + cSide * (tW / 2 + 0.25);
      const cZ = tZ + cz;
      // Wood seat base
      const seatBase = box(0.32, 0.04, 0.32, 0x3a2010);
      seatBase.position.set(cX, Y + 0.22, cZ);
      add(seatBase);
      // Velvet cushion
      const seatCush = box(0.3, 0.05, 0.3, 0x4a2030);
      seatCush.position.set(cX, Y + 0.265, cZ);
      add(seatCush);
      // Tapered legs
      for (const clx of [-0.12, 0.12]) {
        for (const clz of [-0.12, 0.12]) {
          const leg = cyl(0.018, 0.025, 0.2, 6, 0x2a1808);
          leg.position.set(cX + clx, Y + 0.1, cZ + clz);
          add(leg);
        }
      }
      // High back on outer side
      const backX = cX + cSide * 0.17;
      const back = box(0.04, 0.55, 0.3, 0x3a2010);
      back.position.set(backX, Y + 0.52, cZ);
      add(back);
      // Velvet back cushion (inner side)
      const backCush = box(0.02, 0.32, 0.24, 0x4a2030);
      backCush.position.set(backX - cSide * 0.025, Y + 0.48, cZ);
      add(backCush);
      // Gold trim on top of back
      const backTop = box(0.06, 0.03, 0.32, 0xd4af37);
      backTop.position.set(backX, Y + 0.81, cZ);
      add(backTop, false);
      // Decorative finial
      const finial = ico(0.028, 0xd4af37);
      finial.position.set(backX, Y + 0.85, cZ);
      add(finial);
    }
  }

  // Kitchen wall art on east wall
  const kFrame = box(0.25, 0.2, 0.03, 0xaa8855);
  kFrame.position.set(8.45, Y + wallH * 0.7, 2.5);
  kFrame.rotation.y = Math.PI / 2;
  add(kFrame);
  const kCanvas = box(0.18, 0.14, 0.02, 0xffcc66);
  kCanvas.position.set(8.44, Y + wallH * 0.7, 2.5);
  kCanvas.rotation.y = Math.PI / 2;
  add(kCanvas, false);

  // Herb pot on counter
  const herbPot = cyl(0.04, 0.05, 0.06, 6, 0xcc7744);
  herbPot.position.set(7.9, Y + 0.46, 1.15);
  add(herbPot);
  for (let i = 0; i < 3; i++) {
    const herb = ico(0.03, 0x44aa44);
    herb.position.set(7.9 + (i - 1) * 0.03, Y + 0.52 + i * 0.02, 1.15);
    add(herb);
  }

  // Pantry (dispensa) against south wall (rotated: long side along x, facing north)
  const pantryX = 7, pantryZ = 6.2;
  const pantryBody = box(1.3, 1.3, 0.6, 0x9B7B5A);
  pantryBody.position.set(pantryX, Y + 0.65, pantryZ);
  add(pantryBody);
  // Top trim
  const pantryTop = box(1.35, 0.05, 0.65, 0x6B4A30);
  pantryTop.position.set(pantryX, Y + 1.325, pantryZ);
  add(pantryTop);
  // Double doors on north face (facing kitchen)
  const pantryDoorL = box(0.62, 1.2, 0.01, 0x7B5B3A);
  pantryDoorL.position.set(pantryX - 0.32, Y + 0.65, pantryZ - 0.31);
  add(pantryDoorL, false);
  const pantryDoorR = box(0.62, 1.2, 0.01, 0x7B5B3A);
  pantryDoorR.position.set(pantryX + 0.32, Y + 0.65, pantryZ - 0.31);
  add(pantryDoorR, false);
  // Handles (horizontal, near where doors meet)
  for (const hx of [-0.05, 0.05]) {
    const ph = cyl(0.012, 0.012, 0.1, 6, 0xd4af37);
    ph.position.set(pantryX + hx, Y + 0.65, pantryZ - 0.32);
    ph.rotation.z = Math.PI / 2;
    add(ph, false);
  }
  // Shelf hints
  for (const sy of [0.3, 0.65, 1.0]) {
    const shelfLine = box(1.32, 0.01, 0.62, 0x6B4A30);
    shelfLine.position.set(pantryX, Y + sy, pantryZ);
    add(shelfLine, false);
  }

  // Brighten kitchen: layer tag + emissive on materials
  parent.traverse(obj => {
    if (obj.isMesh && obj.position.x >= 4.5 && obj.position.x <= 9.5 &&
        obj.position.z >= -0.5 && obj.position.z <= 7.5) {
      const gp = obj.geometry?.parameters;
      const isWall = gp && gp.width === 1 && gp.depth === 1 && gp.height === 0.5;
      const isTrim = gp && gp.width === 1.01 && gp.depth === 1.01 && gp.height === 0.03;
      // Walls and baseboards: keep the house's original color/look
      if (isWall || isTrim) return;
      obj.layers.enable(1);
      const isFloor = gp && gp.width === 1 && gp.depth === 1 && gp.height === 0.05;
      if (isFloor && obj.material && obj.material.color) {
        obj.material.color.setHex(0xf0f0f0);
      }
      if (obj.material && obj.material.emissive) {
        obj.material.emissive.setHex(isFloor ? 0x333333 : 0x555555);
      }
    }
  });
}

export function buildInterior3Upper(parent) {
  const colors = {
    [INTERIOR3_UPPER_TILE.BEDROOM]: 0xC4956A,
    [INTERIOR3_UPPER_TILE.BATHROOM]: 0xE4E8EC,
    [INTERIOR3_UPPER_TILE.STAIRS_DOWN]: 0xB08860,
  };
  buildInterior3Common(parent, INTERIOR3_UPPER_MAP, colors, INTERIOR3_UPPER_TILE.STAIRS_DOWN, true);

  const wallH = 0.5;
  const floorH = 0.05;
  const Y = 0.2;

  function add(mesh, shadow = true) {
    if (shadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }
  function box(w, h, d, color) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function cyl(rt, rb, h, segs, color) {
    return new THREE.Mesh(
      new THREE.CylinderGeometry(rt, rb, h, segs),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function ico(r, color) {
    return new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 0),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
    );
  }
  function glow(w, h, d, color) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ color }),
    );
  }

  // Wood plank lines on bedroom floor
  for (let z = 0; z < INTERIOR3_UPPER_ROWS; z++) {
    for (let x = 0; x < INTERIOR3_UPPER_COLS; x++) {
      if (INTERIOR3_UPPER_MAP[z][x] === INTERIOR3_UPPER_TILE.BEDROOM) {
        for (const lz of [-0.25, 0, 0.25]) {
          const line = box(0.95, 0.002, 0.02, 0xA07848);
          line.position.set(x, Y + floorH + 0.001, z + lz);
          add(line, false);
        }
      }
    }
  }

  // ============ BEDROOM FURNITURE ============

  // Rug (between bed and TV, centered under bed)
  const rug = box(3, 0.01, 2, 0x773333);
  rug.position.set(4.5, Y + floorH + 0.005, 3.5);
  add(rug, false);
  const rugBorder = box(2.8, 0.011, 1.8, 0xc4793c);
  rugBorder.position.set(4.5, Y + floorH + 0.006, 3.5);
  add(rugBorder, false);
  const rugInner = box(2.4, 0.012, 1.4, 0x773333);
  rugInner.position.set(4.5, Y + floorH + 0.007, 3.5);
  add(rugInner, false);
  const rugPattern = box(0.5, 0.013, 0.5, 0xd4a855);
  rugPattern.position.set(4.5, Y + floorH + 0.008, 3.5);
  add(rugPattern, false);

  // Double bed — against north wall (headboard touching wall z=0.5)
  const bedX = 4.5, bedZ = 1.32;
  const bedFrame = box(2.5, 0.12, 1.4, 0x6B4A30);
  bedFrame.position.set(bedX, Y + 0.11, bedZ);
  add(bedFrame);
  const mattress = box(2.3, 0.18, 1.25, 0xeae0d0);
  mattress.position.set(bedX, Y + 0.26, bedZ);
  add(mattress);
  const headboard = box(2.5, 0.65, 0.12, 0x5a3a1a);
  headboard.position.set(bedX, Y + 0.425, bedZ - 0.76);
  add(headboard);
  const hbTrim = box(2.2, 0.08, 0.14, 0x8b6b4a);
  hbTrim.position.set(bedX, Y + 0.68, bedZ - 0.76);
  add(hbTrim, false);
  for (const dx of [-0.55, 0.55]) {
    const pillow = box(0.55, 0.11, 0.28, 0xfafafa);
    pillow.position.set(bedX + dx, Y + 0.4, bedZ - 0.42);
    add(pillow);
  }
  const blanket = box(2.3, 0.03, 0.75, 0x6b2a3a);
  blanket.position.set(bedX, Y + 0.36, bedZ + 0.22);
  add(blanket);

  // Helper to build a cozy bedside lamp + warm point light
  function buildBedLamp(lx, lz) {
    const base = cyl(0.06, 0.08, 0.04, 6, 0x444444);
    base.position.set(lx, Y + 0.32, lz);
    add(base);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.1, 0.12, 6),
      new THREE.MeshLambertMaterial({ color: 0xf5e6c8, flatShading: true, side: THREE.DoubleSide }),
    );
    shade.position.set(lx, Y + 0.43, lz);
    shade.rotation.x = Math.PI;
    add(shade);
    const bulb = glow(0.05, 0.05, 0.05, 0xfff5cc);
    bulb.position.set(lx, Y + 0.4, lz);
    add(bulb, false);
    const light = new THREE.PointLight(0xffd9a0, 1.2, 3.5);
    light.position.set(lx, Y + 0.43, lz);
    parent.add(light);
  }

  // Nightstand + abajur (left of bed)
  const ns1X = bedX - 1.55, nsZ = 0.9;
  const ns1 = box(0.35, 0.3, 0.35, 0x6B4A30);
  ns1.position.set(ns1X, Y + 0.15, nsZ);
  add(ns1);
  buildBedLamp(ns1X, nsZ);

  // Nightstand + abajur (right of bed)
  const ns2X = bedX + 1.55;
  const ns2 = box(0.35, 0.3, 0.35, 0x6B4A30);
  ns2.position.set(ns2X, Y + 0.15, nsZ);
  add(ns2);
  buildBedLamp(ns2X, nsZ);

  // Large TV with stand (facing bed from south)
  const tvX = 4.5, tvZ = 4.5;
  const tvStand = box(2.4, 0.3, 0.4, 0x3a2a20);
  tvStand.position.set(tvX, Y + 0.15, tvZ);
  add(tvStand);
  const tvFrame = box(2.2, 1.0, 0.04, 0x111111);
  tvFrame.position.set(tvX, Y + 0.8, tvZ);
  add(tvFrame);
  const tvScreen = glow(2.05, 0.88, 0.01, 0x2a4570);
  tvScreen.position.set(tvX, Y + 0.8, tvZ - 0.025);
  add(tvScreen, false);

  // Wardrobe against north wall (rotated: width along x, depth toward south)
  const wdX = 7, wdZ = 0.8;
  const wardrobeBody = box(1.2, 1.35, 0.6, 0x6B4A30);
  wardrobeBody.position.set(wdX, Y + 0.675, wdZ);
  add(wardrobeBody);
  const wardrobeTop = box(1.25, 0.05, 0.65, 0x4a3520);
  wardrobeTop.position.set(wdX, Y + 1.375, wdZ);
  add(wardrobeTop);
  // Double doors facing south
  for (const dx of [-0.3, 0.3]) {
    const door = box(0.58, 1.25, 0.01, 0x4a3520);
    door.position.set(wdX + dx, Y + 0.675, wdZ + 0.31);
    add(door, false);
  }
  // Handles (horizontal, near inner edges where doors meet)
  for (const hx of [-0.05, 0.05]) {
    const ph = cyl(0.012, 0.012, 0.1, 6, 0xd4af37);
    ph.position.set(wdX + hx, Y + 0.675, wdZ + 0.32);
    ph.rotation.z = Math.PI / 2;
    add(ph, false);
  }
  // Bronze bust on top of wardrobe (sculpture)
  const bustBase = cyl(0.08, 0.1, 0.03, 8, 0x6b4020);
  bustBase.position.set(wdX, Y + 1.42, wdZ);
  add(bustBase);
  const bustHead = ico(0.08, 0x8b6020);
  bustHead.position.set(wdX, Y + 1.52, wdZ);
  bustHead.scale.set(1, 1.2, 1);
  add(bustHead);

  // Elaborate marble statue on fluted column (against west wall, right of the safe) — classical figure
  const sc1X = 0.75, sc1Z = 3.0;
  // Stepped plinth base
  const plinth1 = box(0.5, 0.06, 0.5, 0xd4d4d4);
  plinth1.position.set(sc1X, Y + 0.03, sc1Z);
  add(plinth1);
  const plinth2 = box(0.42, 0.04, 0.42, 0xe4e4e4);
  plinth2.position.set(sc1X, Y + 0.08, sc1Z);
  add(plinth2);
  // Column base ring
  const colBase = cyl(0.17, 0.18, 0.05, 8, 0xe8e8e8);
  colBase.position.set(sc1X, Y + 0.125, sc1Z);
  add(colBase);
  // Fluted column shaft (main cylinder + 8 flutes for classical look)
  const colShaft = cyl(0.13, 0.13, 0.45, 8, 0xeeeeee);
  colShaft.position.set(sc1X, Y + 0.375, sc1Z);
  add(colShaft);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const flute = cyl(0.012, 0.012, 0.45, 4, 0xc8c8c8);
    flute.position.set(
      sc1X + Math.cos(angle) * 0.125,
      Y + 0.375,
      sc1Z + Math.sin(angle) * 0.125,
    );
    add(flute, false);
  }
  // Column capital
  const capital = cyl(0.18, 0.13, 0.05, 8, 0xe8e8e8);
  capital.position.set(sc1X, Y + 0.625, sc1Z);
  add(capital);
  const capitalTop = box(0.42, 0.04, 0.42, 0xf0f0f0);
  capitalTop.position.set(sc1X, Y + 0.67, sc1Z);
  add(capitalTop);

  // Figure: draped robe base (wider at bottom)
  const robeLower = cyl(0.09, 0.16, 0.22, 8, 0xeaeaea);
  robeLower.position.set(sc1X, Y + 0.8, sc1Z);
  add(robeLower);
  // Robe folds hint (thin rings)
  for (const ry of [0.76, 0.82]) {
    const fold = cyl(0.14, 0.12, 0.01, 8, 0xd8d8d8);
    fold.position.set(sc1X, Y + ry, sc1Z);
    add(fold, false);
  }
  // Torso (tapered)
  const torso = cyl(0.09, 0.06, 0.16, 8, 0xeeeeee);
  torso.position.set(sc1X, Y + 0.99, sc1Z);
  add(torso);
  // Shoulders
  const shoulders = box(0.2, 0.06, 0.1, 0xeeeeee);
  shoulders.position.set(sc1X, Y + 1.08, sc1Z);
  add(shoulders);
  // Left arm (at side)
  const leftArm = cyl(0.025, 0.025, 0.18, 6, 0xeeeeee);
  leftArm.position.set(sc1X - 0.11, Y + 1.0, sc1Z);
  add(leftArm);
  // Right arm (raised, holding golden orb)
  const rightArm = cyl(0.025, 0.025, 0.2, 6, 0xeeeeee);
  rightArm.position.set(sc1X + 0.14, Y + 1.12, sc1Z);
  rightArm.rotation.z = -Math.PI / 4;
  add(rightArm);
  const orb = ico(0.045, 0xd4af37);
  orb.position.set(sc1X + 0.23, Y + 1.22, sc1Z);
  add(orb);
  // Neck
  const neck = cyl(0.035, 0.04, 0.04, 6, 0xeeeeee);
  neck.position.set(sc1X, Y + 1.13, sc1Z);
  add(neck);
  // Head
  const head = ico(0.08, 0xeeeeee);
  head.position.set(sc1X, Y + 1.22, sc1Z);
  head.scale.set(1, 1.15, 1);
  add(head);
  // Hair mass behind head
  const hair = ico(0.07, 0xd0d0d0);
  hair.position.set(sc1X - 0.01, Y + 1.25, sc1Z - 0.03);
  add(hair, false);
  // Golden laurel crown
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const leaf = ico(0.02, 0xd4af37);
    leaf.position.set(
      sc1X + Math.cos(angle) * 0.09,
      Y + 1.27,
      sc1Z + Math.sin(angle) * 0.09,
    );
    leaf.scale.set(1.2, 0.6, 0.8);
    add(leaf, false);
  }

  // Large ornate safe against west wall, north of the statue
  const safeX = 0.9, safeZ = 4;
  const safeW = 0.7, safeH = 1.0, safeD = 0.7;
  // Main iron body
  const safeBody = box(safeW, safeH, safeD, 0x2a2825);
  safeBody.position.set(safeX, Y + safeH / 2, safeZ);
  add(safeBody);
  // Darker recessed panel on front (east face)
  const safeFrontX = safeX + safeW / 2 + 0.005;
  const innerPanel = box(0.01, 0.88, 0.6, 0x1a1815);
  innerPanel.position.set(safeFrontX, Y + safeH / 2, safeZ);
  add(innerPanel, false);
  // Gold trim frame around the front
  const frTop = box(0.015, 0.04, 0.64, 0xd4af37);
  frTop.position.set(safeFrontX + 0.005, Y + safeH - 0.04, safeZ);
  add(frTop, false);
  const frBot = box(0.015, 0.04, 0.64, 0xd4af37);
  frBot.position.set(safeFrontX + 0.005, Y + 0.04, safeZ);
  add(frBot, false);
  const frLeft = box(0.015, 0.92, 0.04, 0xd4af37);
  frLeft.position.set(safeFrontX + 0.005, Y + safeH / 2, safeZ - safeD / 2 + 0.02);
  add(frLeft, false);
  const frRight = box(0.015, 0.92, 0.04, 0xd4af37);
  frRight.position.set(safeFrontX + 0.005, Y + safeH / 2, safeZ + safeD / 2 - 0.02);
  add(frRight, false);
  // Large circular combination dial (brass)
  const dialCY = Y + safeH / 2 + 0.15;
  const dialOuter = cyl(0.12, 0.12, 0.03, 16, 0x8b6a2a);
  dialOuter.position.set(safeFrontX + 0.02, dialCY, safeZ);
  dialOuter.rotation.z = Math.PI / 2;
  add(dialOuter);
  const dialInner = cyl(0.09, 0.09, 0.015, 16, 0xd4af37);
  dialInner.position.set(safeFrontX + 0.03, dialCY, safeZ);
  dialInner.rotation.z = Math.PI / 2;
  add(dialInner);
  const dialHub = cyl(0.02, 0.02, 0.015, 8, 0x4a3a20);
  dialHub.position.set(safeFrontX + 0.035, dialCY, safeZ);
  dialHub.rotation.z = Math.PI / 2;
  add(dialHub, false);
  // Dial ticks
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const tick = box(0.004, 0.012, 0.004, 0x2a1a0a);
    tick.position.set(
      safeFrontX + 0.025,
      dialCY + Math.cos(angle) * 0.095,
      safeZ + Math.sin(angle) * 0.095,
    );
    add(tick, false);
  }
  // Dial pointer mark at top
  const dialPtr = box(0.005, 0.025, 0.006, 0xd4af37);
  dialPtr.position.set(safeFrontX + 0.01, dialCY + 0.14, safeZ);
  add(dialPtr, false);
  // Ornate brass handle (horizontal lever)
  const handleY = Y + safeH / 2 - 0.22;
  const handleHub = cyl(0.035, 0.035, 0.04, 10, 0xd4af37);
  handleHub.position.set(safeFrontX + 0.02, handleY, safeZ);
  handleHub.rotation.z = Math.PI / 2;
  add(handleHub);
  const handleBar = cyl(0.014, 0.014, 0.22, 8, 0xb8962a);
  handleBar.position.set(safeFrontX + 0.04, handleY, safeZ - 0.09);
  handleBar.rotation.x = Math.PI / 2;
  add(handleBar);
  const handleTip = ico(0.028, 0xd4af37);
  handleTip.position.set(safeFrontX + 0.04, handleY, safeZ - 0.2);
  add(handleTip);
  // Nameplate
  const plate = box(0.005, 0.06, 0.24, 0xd4af37);
  plate.position.set(safeFrontX + 0.012, Y + safeH - 0.13, safeZ);
  add(plate, false);
  const plateTxt = box(0.006, 0.02, 0.18, 0x2a1a0a);
  plateTxt.position.set(safeFrontX + 0.016, Y + safeH - 0.13, safeZ);
  add(plateTxt, false);
  // Corner rivets (gold)
  for (const ry of [0.1, safeH - 0.1]) {
    for (const rz of [-safeD / 2 + 0.08, safeD / 2 - 0.08]) {
      const rivet = ico(0.015, 0xd4af37);
      rivet.position.set(safeFrontX + 0.005, Y + ry, safeZ + rz);
      add(rivet, false);
    }
  }
  // Hinges on the right side (visible on north edge)
  for (const hy of [0.2, safeH - 0.2]) {
    const hinge = box(0.02, 0.08, 0.06, 0x6a5a4a);
    hinge.position.set(safeFrontX, Y + hy, safeZ - safeD / 2 + 0.04);
    add(hinge);
  }

  // Cozy ambient fill for the bedroom
  const bedroomLight = new THREE.PointLight(0xffe0b0, 0.9, 8);
  bedroomLight.position.set(4.5, Y + 0.55, 3.5);
  parent.add(bedroomLight);

  // ============ BATHROOM FURNITURE ============

  // Toilet (against east wall)
  const toiletBowl = box(0.3, 0.18, 0.35, 0xf5f5f5);
  toiletBowl.position.set(8.25, Y + 0.31, 5.3);
  add(toiletBowl);
  const toiletTank = box(0.28, 0.22, 0.12, 0xf0f0f0);
  toiletTank.position.set(8.3, Y + 0.38, 5.08);
  add(toiletTank);
  const toiletLid = box(0.26, 0.02, 0.2, 0xf8f8f8);
  toiletLid.position.set(8.25, Y + 0.41, 5.37);
  add(toiletLid);
  const flush = cyl(0.02, 0.02, 0.015, 6, 0xcccccc);
  flush.position.set(8.3, Y + 0.5, 5.08);
  add(flush, false);

  // Sink vanity (against south wall)
  const vanity = box(0.5, 0.3, 0.32, 0xdddddd);
  vanity.position.set(7.3, Y + 0.37, 6.2);
  add(vanity);
  const basin = box(0.38, 0.04, 0.22, 0xeeeeff);
  basin.position.set(7.3, Y + 0.53, 6.2);
  add(basin);
  const faucetBase = cyl(0.015, 0.02, 0.08, 5, 0xcccccc);
  faucetBase.position.set(7.3, Y + 0.58, 6.32);
  add(faucetBase);
  const faucetSpout = box(0.015, 0.015, 0.06, 0xbbbbbb);
  faucetSpout.position.set(7.3, Y + 0.62, 6.27);
  add(faucetSpout, false);

  // Mirror on south wall above sink
  const mirrorFrame = box(0.4, 0.35, 0.02, 0xcccccc);
  mirrorFrame.position.set(7.3, Y + wallH * 0.7, 6.48);
  add(mirrorFrame);
  const mirror = glow(0.35, 0.3, 0.01, 0x99bbdd);
  mirror.position.set(7.3, Y + wallH * 0.7, 6.47);
  add(mirror, false);

  // Bath mat
  const bathMat = box(0.5, 0.008, 0.35, 0x4488aa);
  bathMat.position.set(7.5, Y + floorH + 0.004, 5.7);
  add(bathMat, false);

  // Small plant in bathroom corner
  const bPot = cyl(0.04, 0.06, 0.08, 6, 0xeeeeee);
  bPot.position.set(7.2, Y + 0.59, 6.3);
  add(bPot);
  const bPlant = ico(0.05, 0x33aa55);
  bPlant.position.set(7.2, Y + 0.68, 6.3);
  bPlant.scale.set(1, 0.7, 1);
  add(bPlant);

  // White focal light in bathroom (soft)
  const bathLight = new THREE.PointLight(0xffffff, 0.25, 2);
  bathLight.position.set(7.5, Y + wallH - 0.05, 5.5);
  parent.add(bathLight);
}
