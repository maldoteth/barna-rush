// A cell contains its meshes plus a road raster for each tile. Only decode
// what the street builder can take. Never queue a second map in a worker.
export const touches = (x, z, radius, size) => c =>
  Math.max(0, Math.abs(c.x - x) - size / 2) ** 2 +
  Math.max(0, Math.abs(c.z - z) - size / 2) ** 2 < radius * radius;

export function nextCell(live, far, opening, capacity) {
  let nearest = null, distance = Infinity;
  for (const cell of live.values()) {
    if (cell.state === 'here' && --capacity <= 0) return null;
    if (cell.state !== 'asked' || cell.sent || (opening && !opening(cell))) continue;
    const d = far(cell);
    if (d < distance) { nearest = cell; distance = d; }
  }
  return nearest;
}
