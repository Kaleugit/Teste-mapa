// pathfinding.js — A* para grid XZ

/**
 * @param {number[][]} grid - mapa 2D (0=walkable based on type)
 * @param {{x:number, z:number}} start
 * @param {{x:number, z:number}} end
 * @param {Set<number>} walkable - tile types that are walkable
 * @param {Set<string>} [blocked] - optional set of "x,z" keys blocked by furniture/obstacles
 * @returns {{x:number, z:number}[]} path array or empty if no path
 */
export function findPath(grid, start, end, walkable, blocked = null) {
  const rows = grid.length;
  const cols = grid[0].length;

  const key = (x, z) => `${x},${z}`;

  const isWalkable = (x, z) => {
    if (x < 0 || z < 0 || x >= cols || z >= rows) return false;
    if (blocked && blocked.has(key(x, z))) return false;
    return walkable.has(grid[z][x]);
  };

  if (!isWalkable(end.x, end.z)) return [];

  const openSet = new Map();
  const closedSet = new Set();
  const cameFrom = new Map();
  const gScore = new Map();
  const fScore = new Map();

  const startKey = key(start.x, start.z);
  const endKey = key(end.x, end.z);

  gScore.set(startKey, 0);
  fScore.set(startKey, heuristic(start, end));
  openSet.set(startKey, { x: start.x, z: start.z });

  const neighbors = [
    { dx: 1, dz: 0 }, { dx: -1, dz: 0 },
    { dx: 0, dz: 1 }, { dx: 0, dz: -1 },
  ];

  while (openSet.size > 0) {
    // Find node with lowest fScore in openSet
    let currentKey = null;
    let lowestF = Infinity;
    for (const [k] of openSet) {
      const f = fScore.get(k) ?? Infinity;
      if (f < lowestF) {
        lowestF = f;
        currentKey = k;
      }
    }

    if (currentKey === endKey) {
      return reconstructPath(cameFrom, currentKey);
    }

    const current = openSet.get(currentKey);
    openSet.delete(currentKey);
    closedSet.add(currentKey);

    for (const { dx, dz } of neighbors) {
      const nx = current.x + dx;
      const nz = current.z + dz;
      const nKey = key(nx, nz);

      if (closedSet.has(nKey) || !isWalkable(nx, nz)) continue;

      const tentativeG = (gScore.get(currentKey) ?? Infinity) + 1;

      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        cameFrom.set(nKey, currentKey);
        gScore.set(nKey, tentativeG);
        fScore.set(nKey, tentativeG + heuristic({ x: nx, z: nz }, end));
        if (!openSet.has(nKey)) {
          openSet.set(nKey, { x: nx, z: nz });
        }
      }
    }
  }

  return []; // no path found
}

function heuristic(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.z - b.z);
}

function reconstructPath(cameFrom, currentKey) {
  const path = [];
  let k = currentKey;
  while (k) {
    const [x, z] = k.split(',').map(Number);
    path.unshift({ x, z });
    k = cameFrom.get(k) ?? null;
  }
  return path;
}
