// A balcony of the thirties: a thin white slab with rounded ends and a ship's rail of steel tubes. y = 0 is the top of the slab. solid: the lower half is a rendered parapet.
export const meta = { id: 'bcnm_tube', name: 'Tubular balcony', size: { w: 3, d: .9, h: .95, solid: 0 } };
import { sheet } from '../rail.js';
export function build(k, detail, { w, d, h, solid }) {
  const r = Math.min(d * .8, w / 2 - .05), a = w / 2, n = detail ? 2 : 5, path = [[-a, 0], [-a, d - r]]; for (let i = 1; i <= n; i++) { const t = i / n * Math.PI / 2; path.push([-a + r - r * Math.cos(t), d - r + r * Math.sin(t)]); } path.push(...path.slice().reverse().map(([x, z]) => [-x, z]).filter(([x], i) => i || x > a - r + .01)); const I = 0x2b2d2e;
  const slab = k.put(k.plate(path.map(([x, z]) => [x, -z]), .16, 0xffffff), { at: [0, -.08, 0], rot: [-Math.PI / 2, 0, 0] }); const out = { trim: [slab], iron: [] }, H = solid ? .55 : 0, ys = solid ? [h, h - .2] : detail ? [h, .4] : [h, h - .22, h - .44, h - .66];
  for (let i = 0; i + 1 < path.length; i++) { const [x0, z0] = path[i], [x1, z1] = path[i + 1], L = Math.hypot(x1 - x0, z1 - z0); if (L < .02) continue; for (const y of ys) out.iron.push(k.bar([x0, y, z0], [x1, y, z1], y === h ? .024 : .014, I, detail ? 3 : 4)); if (solid) (out.wall ??= []).push(k.box(L + .03, H, .08, 0xffffff, (x0 + x1) / 2, H / 2, (z0 + z1) / 2, 0, -Math.atan2(z1 - z0, x1 - x0))); }
  if (detail && !solid) { out.iron = []; out.rail = path.slice(1).map((p, i) => [path[i], p]).filter(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]) >= .02).map(([p, q]) => sheet(k, p, q, [[0, 0], [h, 0]], h, Math.abs(q[0] - p[0]) > w - 2 * r - .05 && w - 2 * r > .5 ? 1.3 : 0, 'tube', Math.abs(q[0] - p[0]) < .2)); return out; }
  const posts = Math.max(2, Math.round((w - 2 * r) / 1.3) + 1); for (let i = 0; i < posts; i++) out.iron.push(k.bar([(i / (posts - 1) - .5) * (w - 2 * r), H, d], [(i / (posts - 1) - .5) * (w - 2 * r), h, d], .016, I, 3)); return out;
}
