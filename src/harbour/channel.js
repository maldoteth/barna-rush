/** Clear the original street-level bridge over the fairway. Its road graph and collision edges still guide traffic. */
export function openChannel(geometry, ox = 0, oz = 0) {
  const p = geometry.attributes.position;
  const indices = geometry.index?.array;
  const count = indices?.length ?? p.count;
  const keep = [];
  for (let i = 0; i < count; i += 3) {
    const a = indices ? indices[i] : i;
    const b = indices ? indices[i + 1] : i + 1;
    const c = indices ? indices[i + 2] : i + 2;
    const x = ox - 949.1 + (p.getX(a) + p.getX(b) + p.getX(c)) / 3;
    const z = oz - 2452.4 + (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3;
    if (Math.abs(.901 * x + .434 * z) < 86 && Math.abs(.901 * z - .434 * x) < 11) continue;
    keep.push(a, b, c);
  }
  if (keep.length !== count) geometry.setIndex(keep);
  return geometry;
}
