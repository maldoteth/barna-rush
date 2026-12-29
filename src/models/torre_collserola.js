// Torre de Collserola, Norman Foster 1992: a concrete shaft only 4.5 m thick, thirteen three-cornered decks hung on it, a steel mast on top, and guys that hold it all up.
// Level base = the hilltop, 445 m above the sea. The slope falls away under the guys: their footings lie 10 to 27 m below the base.
const GUYS = [[-29, -71], [1.5, -70], [76, 10.4], [59.9, 36.3], [-47, 60.6], [-61.4, 33.7]]; // two footings for each corner, the northern pair as on the aerial photograph
const TRI = (s = 1) => { // three corners and bulging sides, metres from the shaft
  const C = [[-3.7, -17.2], [15.3, 7], [-13.2, 11.2]], P = []; for (let i = 0; i < 3; i++) { const [a, b] = C[i], [c, d] = C[(i + 1) % 3]; for (let j = 0; j < 9; j++) { const t = j / 9, x = a + (c - a) * t, z = b + (d - b) * t, m = Math.sin(t * Math.PI) ** .85 * 4.1, l = Math.hypot(c - a, d - b); P.push([(x + (d - b) / l * m) * s, (z - (c - a) / l * m) * s]); } } return P; };
export const meta = {
  id: 'torre_collserola', name: 'Torre de Collserola',
  about: 'It is 288 metres high, yet its concrete shaft is only four and a half metres thick: three sets of steel guys keep it standing.',
  kind: 'landmark',
  at: [41.417256, 2.114264],
  covers: [TRI(1.06)],
  solid: [TRI(1.02)],
};

export function build(k, detail) {
  const { THREE, hash } = k, far = detail > 0, PI = Math.PI, TAU = PI * 2, extra = [];
  // ---------- a small mesher: triangles straight into arrays, in a frame that moves and turns about y (local +z is a front)
  const S = {}, rgb = new Map(), col = new THREE.Color(); let F = [0, 0, 0, 1, 0];
  const lin = h => { let c = rgb.get(h); if (!c) { col.set(h); rgb.set(h, c = [col.r, col.g, col.b]); } return c; };
  const on = (x, y, z, a, f) => { const o = F, [X, Y, Z, C, s] = o; F = [X + x * C + z * s, Y + y, Z - x * s + z * C, C * Math.cos(a) - s * Math.sin(a), s * Math.cos(a) + C * Math.sin(a)]; f(); F = o; };
  const push = (o, p, n, c, m) => { const [X, Y, Z, C, s] = F; o.p.push(X + p[0] * C + p[2] * s, Y + p[1], Z - p[0] * s + p[2] * C); o.n.push(n[0] * C + n[2] * s, n[1], -n[0] * s + n[2] * C); o.c.push(c[0] * m, c[1] * m, c[2] * m); };
  const nrm = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
  const tri = (slot, a, b, c, hex, m = 1) => { const n = nrm(a, b, c), l = Math.hypot(...n); if (l < 1e-9) return; const N = [n[0] / l, n[1] / l, n[2] / l], q = lin(hex), o = S[slot] ||= { p: [], n: [], c: [] }; push(o, a, N, q, m); push(o, b, N, q, m); push(o, c, N, q, m); };
  const quad = (slot, a, b, c, d, hex, m = 1) => { tri(slot, a, b, c, hex, m); tri(slot, a, c, d, hex, m); };
  /** box on its base y, middle x z; o: sides left out, b back, t top, u under */
  const bx = (slot, w, h, d, hex, x, y, z, o = 'u', m = 1) => { const a = x - w / 2, b = x + w / 2, e = y + h, f = z - d / 2, g = z + d / 2; quad(slot, [a, y, g], [b, y, g], [b, e, g], [a, e, g], hex, m); if (!o.includes('b')) quad(slot, [b, y, f], [a, y, f], [a, e, f], [b, e, f], hex, m); quad(slot, [b, y, g], [b, y, f], [b, e, f], [b, e, g], hex, m); quad(slot, [a, y, f], [a, y, g], [a, e, g], [a, e, f], hex, m); if (!o.includes('t')) quad(slot, [a, e, g], [b, e, g], [b, e, f], [a, e, f], hex, m); if (!o.includes('u')) quad(slot, [a, y, f], [b, y, f], [b, y, g], [a, y, g], hex, m); };
  const area = r => { let s = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; s += p[0] * q[1] - q[0] * p[1]; } return s; };
  const V2 = r => r.map(p => new THREE.Vector2(p[0], p[1]));
  /** level polygon [[x, z], ...] seen from above, y a number or f(x, z) */
  const flat = (slot, ring, y, hex, m = 1, holes = []) => { const r = area(ring) > 0 ? ring : ring.slice().reverse(), all = [...r, ...holes.flat()], h = typeof y === 'function' ? y : () => y; for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(V2(r), holes.map(V2))) { const q = [a, b, c].map(i => [all[i][0], h(...all[i]), all[i][1]]); if (nrm(...q)[1] < 0) q.reverse(); tri(slot, ...q, hex, m); } };
  /** upright sides of a polygon, facing out; y0 and y1 numbers or f(x, z) */
  const sides = (slot, ring, y0, y1, hex, m = 1, open = false) => { const r = open || area(ring) > 0 ? ring : ring.slice().reverse(), u = typeof y0 === 'function' ? y0 : () => y0, v = typeof y1 === 'function' ? y1 : () => y1; for (let i = 0; i < r.length - (open ? 1 : 0); i++) { const [a, b] = r[i], [c, d] = r[(i + 1) % r.length]; quad(slot, [c, u(c, d), d], [a, u(a, b), b], [a, v(a, b), b], [c, v(c, d), d], hex, typeof m === 'number' ? m : m(i)); } };
  /** turned body: prof [[r, y], ...] from below; hex a colour or f(i, j) */
  const turn = (slot, prof, n, hex, x = 0, y = 0, z = 0, a0 = 0, a1 = TAU, flatten = 1) => { const P = (r, a, h) => [x + r * Math.sin(a), y + h, z + r * Math.cos(a) * flatten]; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; for (let j = 0; j < prof.length - 1; j++) { const [r, h] = prof[j], [R, H] = prof[j + 1], c = typeof hex === 'function' ? hex(i, j) : hex; if (r > 1e-6) tri(slot, P(r, a, h), P(r, b, h), P(R, b, H), c); if (R > 1e-6) tri(slot, P(r, a, h), P(R, b, H), P(R, a, H), c); } } };
  /** round bar between two points */
  const limb = (slot, a, b, r, R, hex, n = 4) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, t = d.map(v => v / l), u = Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let e = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]]; const q = Math.hypot(...e); e = e.map(v => v / q); const w = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], P = (p, s, i) => { const g = i / n * TAU + PI / n, c = Math.cos(g) * s, f = Math.sin(g) * s; return [0, 1, 2].map(v => p[v] + e[v] * c + w[v] * f); }; for (let i = 0; i < n; i++) quad(slot, P(a, r, i), P(a, r, i + 1), P(b, R, i + 1), P(b, R, i), hex); };
  const geo = o => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(o.p.length / 3 * 2), 2)); return g; };
  const parts = () => Object.fromEntries(Object.entries(S).map(([s, o]) => [s, [geo(o)]]));
  const CON = 0xb5b4ae, ST = 0xc3c8cb, DK = 0x8d9499, COR = [[-3.7, -17.2], [15.3, 7], [-13.2, 11.2]];
  // shaft, steel tube, lattice mast
  const n = far ? 10 : 24; for (let i = 0; i < 17; i++) turn('plain', [[2.25, i * 5], [2.25, i * 5 + 4.94], [2.2, i * 5 + 4.97], [2.25, i * 5 + 5]], n, i % 2 ? CON : 0xaeada7); turn('plain', [[2.25, 85], [2.25, 205.5], [1.6, 206], [0, 206]], n, CON);
  turn('paint', [[1.5, 205.5], [1.5, 214], [1.75, 214.2], [1.75, 215.4], [1.45, 215.6], [1.35, 228], [1.6, 228.2], [1.6, 229.2], [1.25, 229.4], [1.1, 243], [1.4, 243.2], [1.4, 244], [0, 244]], far ? 8 : 16, 0xd6d9da);
  const J = [[-1, -1], [1, -1], [1, 1], [-1, 1]], q = far ? 7 : 18, at = (i, j) => { const t = i / q, w = .75 - .42 * t, c = J[j % 4]; return [c[0] * w, 244 + 40 * t, c[1] * w]; }; for (let j = 0; j < 4; j++) limb('paint', at(0, j), at(q, j), .13, .08, ST, 4); for (let i = 0; i < q; i++) for (let j = 0; j < 4; j++) { limb('paint', at(i, j), at(i + 1, j + 1), .06, .06, ST, 3); if (!far) limb('paint', at(i, j), at(i, j + 1), .05, .05, ST, 3); } limb('paint', [0, 283.5, 0], [0, 288.4, 0], .14, .05, ST, 6); if (!far) for (let i = 0; i < 12; i++) { const y = 247 + i * 2.9; for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) bx('paint', .5 + Math.abs(z) * .5, 1.5, .5 + Math.abs(x) * .5, 0xdadcdc, x * 1.1, y, z * 1.1, ''); } turn('signal', [[0, -.3], [.3, 0], [0, .3]], 8, 0xff3020, 0, 288.3, 0);

  // thirteen decks between 84 and 152 m
  const D = 13, H = 5.55, R = TRI(1), y0 = 84; for (let i = 0; i < D; i++) { const y = y0 + i * H, s = i === 0 ? .97 : i > 10 ? .9 : 1, r = TRI(s), g = TRI(s * .8), glass = i === 9 || i === 4 || i === 5; flat('plain', r, y + .5, 0xa7a9a7, 1, [TRI(.13).reverse()]); under(r, y, 0x7f8587); sides('paint', r, y, y + .55, ST); if (glass) { sides('glass', TRI(s * .93), y + .5, y + H, 0x33434c); if (!far) TRI(s * .935).forEach(([x, z]) => limb('paint', [x, y + .5, z], [x, y + H, z], .07, .07, ST, 4)); } else if (i < D - 1) sides('plain', g, y + .5, y + H, i % 3 ? 0x8e9495 : 0x767d80);
    for (const h of far ? [1.6, 3.6] : [1.1, 1.7, 2.7, 3.7, 4.6]) { const e = TRI(s * 1.02); for (let j = 0; j < e.length; j++) { const a = e[j], b = e[(j + 1) % e.length]; if (i < D - 1) limb('paint', [a[0], y + h, a[1]], [b[0], y + h, b[1]], h === 1.7 ? .05 : .09, h === 1.7 ? .05 : .09, h > 2 ? ST : 0xd9dcdd, far ? 3 : 4); } } }
  function under(r, y, hex) { for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(V2(r), [])) { const t = [a, b, c].map(i => [r[i][0], y, r[i][1]]); if (nrm(...t)[1] > 0) t.reverse(); tri('plain', ...t, hex); } }
  // upright ribs round the decks, and the three trusses at the corners
  TRI(1.02).forEach(([x, z], i) => { const top = y0 + (D - 2) * H; if (!far || i % 3 === 0) limb('paint', [x, y0, z], [x, top, z], .1, .1, ST, 4); });
  for (const [x, z] of COR) { const l = Math.hypot(x, z), u = [x / l, z / l], v = [-u[1], u[0]], P = (o, s, y) => [x + u[0] * o + v[0] * s, y, z + u[1] * o + v[1] * s], y1 = 152; for (const [o, s] of [[.4, -1.1], [.4, 1.1], [2, 0]]) limb('paint', P(o, s, y0 - 4), P(o * .9, s, y1), .26, .22, 0xdfe2e3, far ? 4 : 7); const m = far ? 8 : 26; for (let i = 0; i < m; i++) { const a = y0 - 4 + (y1 - y0 + 4) * i / m, b = y0 - 4 + (y1 - y0 + 4) * (i + 1) / m, w = i % 2 ? 1 : -1; limb('paint', P(.4, w * 1.1, a), P(2, 0, b), .09, .09, 0xdfe2e3, 3); limb('paint', P(2, 0, a), P(.4, -w * 1.1, b), .09, .09, 0xdfe2e3, 3); limb('paint', P(.4, w * 1.1, a), P(.4, -w * 1.1, b), .09, .09, 0xdfe2e3, 3); }
    // struts from the shaft that carry the lowest deck
    for (const s of [-1, 1]) limb('paint', [u[0] * 2, y0 - 1, u[1] * 2], P(0, s * 1.1, y0 - .3), .3, .22, DK, 5); limb('paint', [u[0] * 2, y0 - 10, u[1] * 2], P(.4, 0, y0 - .5), .32, .26, DK, 5);
    // upper guys from the deck corners to the top of the shaft
    for (const s of [-.8, .8]) limb('metal', P(1, s, 152), [u[0] * 1.6 + v[0] * s * .6, 204, u[1] * 1.6 + v[1] * s * .6], .09, .09, 0x6f7678, 4); }
  // guys to the ground, two bundles from each corner
  GUYS.forEach(([x, z], i) => { const c = COR[Math.floor(i / 2)], l = Math.hypot(...c), h = [-24, -20, -10, -11.5, -27, -22][i], a = Math.atan2(x, z); for (const s of far ? [0] : [-.35, 0, .35]) limb('metal', [c[0] * (1 + 1.6 / l) + s, 81, c[1] * (1 + 1.6 / l)], [x + s * Math.cos(a), h + 2.4, z - s * Math.sin(a)], .11, .11, 0x7c8385, 4); on(x, h, z, a, () => { bx('plain', 3.2, 4, 5, 0xc3c0b6, 0, -2, 1.2); quad('plain', [-1.6, 2, 3.7], [1.6, 2, 3.7], [1.6, 3.2, -1.3], [-1.6, 3.2, -1.3], 0xcfccc2); }); });
  // dishes and aerials on the open decks
  const E = TRI(1.05); for (let i = 1; i < D - 1; i++) { if (i === 9) continue; for (let j = 0; j < 27; j++) { const h = hash(i * 31 + j, 7); if (h > (far ? .3 : .52)) continue; const [x, z] = E[j], a = Math.atan2(x, z), y = y0 + i * H + 1.6 + hash(j, i) * 2, r = .55 + h * 2.1, m = far ? 7 : 14; on(x, y, z, a, () => { if (hash(i, j + 50) > .32) { const c = [[r, 0, .5], [r * .92, 0, .62], [0, 0, .35]]; for (let q = 0; q < m; q++) { const A = q / m * TAU, B = (q + 1) / m * TAU, P = (R, t, d) => [Math.sin(t) * R, Math.cos(t) * R, d]; quad('paint', P(r, B, .15), P(r, A, .15), P(r, A, .75), P(r, B, .75), 0xd7dadb); tri('paint', P(r, B, .75), P(r, A, .75), P(0, 0, .82), 0xe6e8e8); tri('paint', P(r, A, .15), P(r, B, .15), P(0, 0, -.1), 0xaab0b2); } } else for (const q of [-.4, .4]) bx('paint', .28, 2.6, .2, 0xe2e4e4, q, -1.2, .5, ''); }); } }
  // foot: glass hall under a round lawn, and the lift frame on the outside of the shaft
  turn('plain', [[8.5, 0], [8.5, .5], [0, .52]], far ? 12 : 32, 0xb8b5ab); turn('glass', [[5.2, .5], [5.2, 4]], far ? 8 : 24, 0x34444c); turn('paint', [[5.9, 4], [5.9, 4.5], [2.2, 5]], far ? 8 : 24, ST); for (let i = 0; i < 12 && !far; i++) { const a = i / 12 * TAU; limb('paint', [Math.sin(a) * 5.25, .5, Math.cos(a) * 5.25], [Math.sin(a) * 5.25, 4, Math.cos(a) * 5.25], .08, .08, ST, 4); }
  for (const s of [-.9, .9]) limb('paint', [s, 4, 2.75], [s, 84, 2.75], .12, .12, DK, 4); for (let i = 0; i < (far ? 6 : 26); i++) bx('paint', 1.9, .12, .5, DK, 0, 6 + i * (far ? 13 : 3), 2.5, ''); bx('clear', 1.6, 2.4, 1.2, 0x9fb4bc, 0, 26, 3.2, '');
  return { parts: parts(), extra };
}
