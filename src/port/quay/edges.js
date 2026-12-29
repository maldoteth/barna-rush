import { gangways, pontoons } from './floor.js';
import { EDGES, MOUNDS, QUAY, STYLES } from './plan.js';

/** Places every step metres along a line, as [x, z, bearing in radians], each in the middle of its step. */
export function* along(line, step, first = step / 2) {
  let left = first;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]],
      length = Math.hypot(b[0] - a[0], b[1] - a[1]),
      dx = (b[0] - a[0]) / length,
      dz = (b[1] - a[1]) / length;
    for (; left < length; left += step) yield [a[0] + dx * left, a[1] + dz * left, Math.atan2(dx, -dz)];
    left -= length;
  }
}
const apart = (x, z, a, b) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z);
};
const styleAt = (x, z) => EDGES.find(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1)?.[4],
  taken = (x, z) => gangways.some(q => apart(x, z, q.a, q.b) < q.w + 0.9) || pontoons.some(q => apart(x, z, q.a, q.b) < q.w + 0.4) || MOUNDS.some(m => m.outer.some((p, i) => i && apart(x, z, m.outer[i - 1], p) < 5));

/** What stands along the quays of a cell: [kind, place]. The water lies on the right of every bank line. */
export function* edges(c) {
  const lines = c.pack.lines('bank'),
    sandy = c.pack.get('bankkind');
  for (let i = 0; i < lines.n; i++) {
    if (sandy[i]) continue;
    const flat = lines.of(i),
      line = Array.from({ length: flat.length / 2 }, (_, k) => [flat[k * 2], flat[k * 2 + 1]]);
    for (const [style, things] of Object.entries(STYLES))
      for (const [kind, [step, back, scale]] of Object.entries(things))
        for (const [x, z, bearing] of along(line, step)) {
          if (styleAt(x, z) !== style || taken(x, z)) continue;
          const water = bearing + Math.PI / 2;
          yield [kind, { x: x - Math.sin(water) * back, z: z + Math.cos(water) * back, y: QUAY + 0.02, yaw: water, scale }];
        }
  }
}
