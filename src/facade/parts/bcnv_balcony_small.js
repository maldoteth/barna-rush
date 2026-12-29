// A small iron balcony of the old town, w wide and d deep; y = 0 is the top of the slab.
// kind: 'plain' upright bars | 'knop' bars with a cast knop in the middle | 'belly' bars that swell outwards. slab: 'stone' moulded | 'tile' iron frame with tiles seen from below. brackets: stone scrolls under it. gap: between bars; wider high up, where nobody can count them
export const meta = { id: 'bcnv_balcony_small', name: 'Small balcony of the old town', size: { w: 1.5, d: .38, h: .95, kind: 'plain', slab: 'stone', brackets: 0, gap: .14 } };
import { sheet } from '../rail.js';
export function build(k, detail, { w, d, h, kind, slab, brackets, gap: g0 }) {
  const I = 0x1b1c1d, iron = [], a = w / 2 - .05, z = d - .045, high = g0 > .18, strips = [],
    bar = (p, q, r) => { // three-sided, all in one geometry: a balcony has fifty of them
      const d = q.map((v, i) => v - p[i]), l = Math.hypot(...d), [x, y, z] = d.map(v => v / l), t = Math.abs(y) > .7 ? [1, 0, 0] : [0, 1, 0], c = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], m = c(t, [x, y, z]), ml = Math.hypot(...m), u = m.map(v => v / ml), w = c([x, y, z], u), at = (o, i) => { const e = i * 2.0944 + .5, cs = Math.cos(e) * r, sn = Math.sin(e) * r; return [o[0] + u[0] * cs + w[0] * sn, o[1] + u[1] * cs + w[1] * sn, o[2] + u[2] * cs + w[2] * sn]; };
      for (let i = 0; i < 3; i++) { const A = at(p, i), B = at(p, i + 1), C = at(q, i + 1), D = at(q, i); strips.push(...A, ...B, ...C, ...A, ...C, ...D); } },
    belly = kind === 'belly', gap = kind === 'plain' ? g0 : g0 + .03;
  const sheets = detail ? [[-a, .01, -a, z], [-a, z, a, z], [a, z, a, .01]].map(([x0, z0, x1, z1]) => sheet(k, [x0, z0], [x1, z1], belly ? [[0, 0], [h * .28, .075], [h, 0]] : [[0, 0], [h, 0]], h, gap, g0 < .16 ? kind : 'plain', x0 === x1)) : null;
  if (!detail) for (const [y, r] of [[h, .018], [.09, .011]]) for (const [p, q] of [[[-a, y, z], [a, y, z]], [[-a, y, .01], [-a, y, z]], [[a, y, z], [a, y, .01]]]) bar(p, q, r);
  const rod = (x, zz, ox, oz, r) => { if (belly) { bar([x, 0, zz], [x + ox * .075, h * .28, zz + oz * .075], r); bar([x + ox * .075, h * .28, zz + oz * .075], [x, h, zz], r); } else bar([x, 0, zz], [x, h, zz], r); if (kind === 'knop' && g0 < .16) bar([x, h * .44, zz], [x, h * .53, zz], .021); };
  const n = Math.max(2, Math.round(a * 2 / gap)), m = Math.max(1, Math.round(d / gap)), r = high ? .0095 : .0088;
  if (!detail) { for (let i = 0; i <= n; i++) rod((i / n * 2 - 1) * a, z, 0, 1, i % n ? r : .014); for (let i = 1; i < m; i++) for (const s of [-1, 1]) rod(s * a, i / m * z, s, 0, r); }
  const irons = () => { if (!strips.length) return; const g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(strips, 3)); g.computeVertexNormals(); iron.push(k.paint(g, I)); };
  if (slab === 'tile') { const o = { iron, rail: sheets }; iron.push(k.box(w, .05, .02, I, 0, -.03, d), k.box(.02, .05, d, I, -w / 2, -.03, d / 2), k.box(.02, .05, d, I, w / 2, -.03, d / 2)); if (!detail) for (const s of [-1, 1]) bar([s * (w / 2 - .12), -.42, .01], [s * (w / 2 - .12), -.04, d - .04], .013); o.trim = k.box(w - .02, .035, d - .01, 0xc8c8c8, 0, -.028, (d - .01) / 2); irons(); return o; }
  // a thin edge, and under it the stone tapers back to the wall on all three sides, black with soot
  const P = detail || high ? [[0, -.05], [.09, -.17]] : [[0, -.055], [.03, -.07], [.045, -.12], [.13, -.17]], T = k.THREE, V = [], quad = (A, B, C, D) => V.push(...A, ...B, ...C, ...A, ...C, ...D), trim = [k.box(w, .055, d, 0xffffff, 0, -.0275, d / 2)];
  for (let i = 0; i + 1 < P.length; i++) { const [e, y0] = P[i], [f, y1] = P[i + 1], x0 = w / 2 - e, x1 = w / 2 - f, z0 = d - e, z1 = d - f; quad([-x1, y1, z1], [x1, y1, z1], [x0, y0, z0], [-x0, y0, z0]); quad([x1, y1, z1], [x1, y1, 0], [x0, y0, 0], [x0, y0, z0]); quad([-x1, y1, 0], [-x1, y1, z1], [-x0, y0, z0], [-x0, y0, 0]); if (i + 2 === P.length) quad([-x1, y1, 0], [x1, y1, 0], [x1, y1, z1], [-x1, y1, z1]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.computeVertexNormals(); trim.push(k.paint(g, 0xc6c4c0));
  for (let i = 0; i < brackets; i++) { const s = d * .82, q = detail ? [[0, 0], [s, 0], [0, -.36]] : [[0, 0], [s, 0], [s, -.09], [s * .6, -.13], [s * .36, -.32], [0, -.4]]; trim.push(k.put(k.plate(q, .11, 0xdedcd8), { at: [(brackets > 1 ? i / (brackets - 1) - .5 : 0) * (w - .34), -.15, 0], rot: [0, -Math.PI / 2, 0] })); }
  irons(); return { iron, trim, rail: sheets };
}
