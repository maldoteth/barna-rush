// Casa Terrades, "Casa de les Punxes", Josep Puig i Cadafalch 1903-05: brick castle on an island between Diagonal, Rosselló and Bruc.
// Towers, gables and floors measured in the laser scan of the ICGC (LiDAR Territorial, CC BY 4.0). Each front is drawn flat, u metres along it and d metres out from the origin.
import * as M from '../monument.js';
const RING = [[-29.2, 5.9], [-31.8, 8.7], [-29.3, 11.9], [-23.7, 17.6], [-20.6, 20.6], [-17.5, 19.4], [21.1, 6.6], [23.7, 6.5], [25.3, 3.6], [26.9, -5.8], [27.8, -8.4], [25.2, -11.3], [18.4, -18], [15.6, -20.1], [-2.6, -20.3], [-5.2, -17.9]];
export const meta = {
  id: 'casa_terrades', name: 'Casa de les Punxes',
  about: 'It looks like one castle but was built as three separate houses, one for each of the three Terradas sisters.',
  kind: 'landmark',
  at: [41.39802, 2.16402],
  covers: [RING],
  solid: [RING],
};

const BRICK = 0x8f6b55, DARK = 0x6f4c3a, PLINTH = 0xa39378, STONE = 0xc9bb9e, PALE = 0xd9cfb8, GLASS = 0x2b3739, FRAME = 0x33473c, SHUTTER = 0x3f5340, IRON = 0x232426, GOLD = 0xb98f3e, CONE = 0x82483a, GREEN = 0x4a6350, ROOF = 0x6e4a3a, FLOOR = 0x9c6a54;
const LAMPS = [[-34, .4, 24, 26], [-14, .4, 27, 26], [4, .4, 21, 26], [22, .4, 14, 26], [35, .4, -8, 26], [8, .4, -31, 26], [-20, .4, -14, 26], [-36, .4, 2, 26], [-17, 21, 14, 14]];
/** the six towers: x, z, compass angle their stone windows look to */
const SMALL = [[-28.9, 8.5, -1.25], [-2.3, -17.9, 3.55], [15.8, -18, 2.75], [25, -9, 1.9], [22.5, 3.3, .95]], MAIN = [-20.55, 16.8];
/** the fronts: direction in degrees, wall plane, ends, gables [middle, half width, height, tablet or 0] */
const FRONTS = [
  { a: 341.6, d: 12.75, u: [-23, 19], g: [[-19.4, 2.4, 25.3], [-15, 2.3, 25.3], [-10.4, 2.1, 25.3], [-2, 4.7, 27.2, 2.7], [6.7, 2.05, 25.3], [11.2, 2.15, 25.3], [15.6, 2.2, 25.3]], bays: [[-14.6, 0], [-1.95, 3.9], [11.4, 0]], win: [-19, -17.2, -10.4, -6.4, 3.6, 6.7, 15.6], pic: 0 },
  { a: 135, d: 16.3, u: [-9.5, 24.5], g: [[-6.6, 2, 24.5], [-1.9, 2, 24.5], [7.55, 4.4, 27.7, 3.4], [17, 2, 24.5], [21.9, 2, 24.5]], bays: [], win: [-6.6, -1.9, 3.3, 7.55, 11.8, 17, 21.9], pic: 1 },
  { a: 180, d: 20.3, u: [-14, 0], g: [[-12.4, 1.1, 23.5], [-7, 3.9, 25.8, 2.8], [-1.5, 1.1, 23.5]], bays: [], win: [-12.4, -9.1, -4.9, -1.5], pic: 2 },
  { a: 224.6, d: 25.6, u: [-9.6, -.9], g: [[-5.15, 3.6, 25.2, 2.5]], bays: [], win: [-7.4, -2.9], pic: 3 },
  { a: 284.3, d: 24.6, u: [4.4, 13], g: [[8.5, 3.3, 25.1, 2.7]], bays: [], win: [6.4, 10.7], pic: 4 },
  { a: 42.1, d: 28.4, u: [-13.6, -5.4], g: [[-10.1, 3, 25.1, 2.3]], bays: [[-10.3, 4.6]], win: [], pic: 5 },
];

export async function build(k, detail) {
  await M.figures(); const mason = M.mason(meta.id, detail);
  const { THREE, hash } = k, far = detail === 1, mid = detail === 2, S = {}, col = new THREE.Color(), PI = Math.PI, TAU = PI * 2, extra = [];
  // ---------- a small mesher with a frame that moves: x to the right along a wall, y up, z out of the wall
  let F = [0, 0, 0, 1, 0];
  const on = (x, y, z, a, f) => { const o = F, [X, Y, Z, c, s] = o; F = [X + x * c + z * s, Y + y, Z - x * s + z * c, c * Math.cos(a) - s * Math.sin(a), s * Math.cos(a) + c * Math.sin(a)]; f(); F = o; };
  const tri = (slot, a, b, c, hex, m = 1) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
    if (l < 1e-9) return;
    const o = S[slot] ||= { p: [], n: [], c: [] }, [X, Y, Z, C, s] = F; col.set(hex);
    for (const q of [a, b, c]) { o.p.push(X + q[0] * C + q[2] * s, Y + q[1], Z - q[0] * s + q[2] * C); o.n.push((n[0] * C + n[2] * s) / l, n[1] / l, (n[2] * C - n[0] * s) / l); o.c.push(col.r * m, col.g * m, col.b * m); }
  };
  const quad = (slot, a, b, c, d, hex, m) => { tri(slot, a, b, c, hex, m); tri(slot, a, c, d, hex, m); };
  /** box standing on y */
  const bx = (slot, w, h, d, hex, x, y, z) => {
    if (far && Math.max(w, d) * h < 1.5 || mid && Math.max(w, d) * h < .5) return;
    const a = x - w / 2, b = x + w / 2, e = y + h, f = z - d / 2, g = z + d / 2;
    quad(slot, [a, y, g], [b, y, g], [b, e, g], [a, e, g], hex); quad(slot, [b, y, f], [a, y, f], [a, e, f], [b, e, f], hex); quad(slot, [b, y, g], [b, y, f], [b, e, f], [b, e, g], hex);
    quad(slot, [a, y, f], [a, y, g], [a, e, g], [a, e, f], hex); quad(slot, [a, e, g], [b, e, g], [b, e, f], [a, e, f], hex); quad(slot, [a, y, f], [b, y, f], [b, y, g], [a, y, g], hex);
  };
  /** turned body: [[r, y], ...] from below, n sides; twist and folds bend the radius */
  const turn = (slot, prof, n, hex, x = 0, y = 0, z = 0, bend = null) => {
    if (far) { if (Math.max(...prof.map(p => p[0])) < .33) return; n = Math.min(n, 4); if (prof.length > 4) prof = [prof[0], prof[prof.length >> 1], prof.at(-1)]; }
    if (mid) { if (Math.max(...prof.map(p => p[0])) < .2) return; n = n > 12 ? 10 : n > 6 ? 6 : 4; if (prof.length > 6) prof = prof.filter((p, i) => i % 2 === 0 || i === prof.length - 1); }
    const P = ([r, h], i, j) => { const a = (i + .5) / n * TAU, q = r * (bend ? bend(a, h, j) : 1); return [x + q * Math.sin(a), y + h, z + q * Math.cos(a)]; };
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) quad(slot, P(prof[j], i, j), P(prof[j], i + 1, j), P(prof[j + 1], i + 1, j + 1), P(prof[j + 1], i, j + 1), hex);
  };
  const flat = (r, n) => r / Math.cos(PI / n); // radius of the corners for a half width across the flats
  const add = (slot, g) => { const [X, Y, Z, c, s] = F; k.put(g, { at: [X, Y, Z], rot: [0, Math.atan2(s, c), 0] }); (S[slot + '+'] ||= []).push(g); };
  // ---------- outlines on the ground, turned so that walls face outwards
  const area = r => r.reduce((t, [x, z], i) => { const [X, Z] = r[(i + 1) % r.length]; return t + x * Z - X * z; }, 0), turned = r => area(r) > 0 ? r.slice().reverse() : r;
  /** stands on the wall between two ground points, x = 0 in its middle, z out of the wall; inside: a point behind it */
  const front = (p, q, inside, f) => { const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; let nx = -(q[1] - p[1]), nz = q[0] - p[0]; const l = Math.hypot(nx, nz); if (nx * (mx - inside[0]) + nz * (mz - inside[1]) < 0) { nx = -nx; nz = -nz; } on(mx, 0, mz, Math.atan2(nx, nz), () => f(l)); };

  // ---------- parts of a front
  const arch = (w, h, rise = 'round', n = far ? 3 : mid ? 4 : 8) => k.archPts(w, h, rise, n), line = (w, h, rise) => { const p = arch(w, h, rise); return [...p.slice(1), p[0]]; };
  /** a moulding along a line on the wall: wid metres outwards, standing from z0 to z1 */
  const strip = (slot, pts, wid, z0, z1, hex, x = 0, y = 0) => {
    if (far || mid && wid < .24) return;
    const n = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], u = b[0] - a[0], v = b[1] - a[1], l = Math.hypot(u, v) || 1; return [v / l, -u / l]; });
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], a = [x + p[0], y + p[1]], b = [x + q[0], y + q[1]], A = [a[0] + n[i][0] * wid, a[1] + n[i][1] * wid], B = [b[0] + n[i + 1][0] * wid, b[1] + n[i + 1][1] * wid];
      quad(slot, [...a, z1], [...A, z1], [...B, z1], [...b, z1], hex); if (far) continue; quad(slot, [...A, z1], [...A, z0], [...B, z0], [...B, z1], hex); if (!mid) quad(slot, [...a, z0], [...a, z1], [...b, z1], [...b, z0], hex);
    }
  };
  const pane = (pts, x, y, z, hex = GLASS) => { if (mid) z = Math.max(z, .03); if (far) { const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), a = x + Math.min(...X), b = x + Math.max(...X), c = y + Math.min(...Y), e = y + Math.max(...Y) - (b - a) * .1; return quad('window', [a, c, .03], [b, c, .03], [b, e, .03], [a, e, .03], hex); } const c = pts.reduce((t, p) => [t[0] + p[0] / pts.length, t[1] + p[1] / pts.length], [0, 0]); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; tri('window', [x + c[0], y + c[1], z], [x + p[0], y + p[1], z], [x + q[0], y + q[1], z], hex); }); };
  /** glazing bars: only the three sides one sees */
  const bars = (w, h, x, y, z, nx, ny, hex = FRAME) => {
    if (far || mid) return; const x0 = x - w / 2, x1 = x + w / 2, b = z + .04, c = z - .04;
    for (let i = 0; i <= nx; i++) { const X = x0 + w * i / nx, e = i % nx ? .03 : .05; quad('metal', [X - e, y, b], [X + e, y, b], [X + e, y + h, b], [X - e, y + h, b], hex); quad('metal', [X + e, y, b], [X + e, y, c], [X + e, y + h, c], [X + e, y + h, b], hex); quad('metal', [X - e, y, c], [X - e, y, b], [X - e, y + h, b], [X - e, y + h, c], hex); }
    for (let j = 0; j <= ny; j++) { const Y = y + (h - .06) * j / ny, e = Y + .06; quad('metal', [x0, Y, b], [x1, Y, b], [x1, e, b], [x0, e, b], hex); quad('metal', [x0, e, b], [x1, e, b], [x1, e, c], [x0, e, c], hex); }
  };
  const shaft = (r, h, x, y, z, hex = PALE) => turn('stone', [[r * 1.5, 0], [r * 1.5, h * .05], [r, h * .1], [r, h * .82], [r * 1.35, h * .87], [r * 1.8, h]], 6, hex, x, y, z);
  const ball = (slot, r, x, y, z, hex, n = 8) => turn(slot, Array.from({ length: far ? 4 : 7 }, (_, i, m = far ? 3 : 6) => [r * Math.sin(i / m * PI), -r * Math.cos(i / m * PI)]), n, hex, x, y, z);
  /** a statue h metres tall, facing z; wings for angels. Many of them, so the coarser bodies */
  const figure = (h, x, y, z, hex = PALE, wings = false) => {
    if (far || mid && !wings) return bx('stone', h * .28, h, h * .25, hex, x, y, z);
    const n = Math.round((F[0] + x * 3 + F[1] + y + F[2] * 2) * 10), g = wings ? M.figure('angel', ['stand', 'offer', 'hold'][Math.abs(n) % 3], { h, level: mid || F[1] + y > 28 ? 1 : 2 }) : M.figure(['woman', 'veiled', 'apostle', 'bishop'][Math.abs(n) % 4], ['stand', 'hold', 'pray', 'offer'][Math.abs(n >> 2) % 4], { h, level: mid || F[1] + y > 20 ? 1 : 2 });
    for (const q of [g].flat(9)) { const N = q.attributes.normal.array, U = q.attributes.uv.array; for (let i = 0; i < N.length; i += 3) if (!(Math.hypot(N[i], N[i + 1], N[i + 2]) > .1)) { N[i] = N[i + 2] = 0; N[i + 1] = 1; } for (let i = 0; i < U.length; i++) if (!(Math.abs(U[i]) < 1e6)) U[i] = 0; } // the coarsest bodies have a few empty corners
    M.tint(g, hex); M.put(g, { at: [x, y, z] }); const [X, Y, Z, c, s] = F; M.put(g, { at: [X, Y, Z], rot: [0, Math.atan2(s, c), 0] }); (S['=stone'] ||= []).push(g);
  };
  // ---------- what this house is made of
  const wall = (pts, holes, hex = BRICK, slot = 'brick', t = .5) => { if (!far && !mid) return add(slot, k.plate(pts, t, hex, holes).translate(0, 0, -t / 2)); add(slot, k.plate(pts, .05, hex)); };
  const rect = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]], glass = (x, y, w, h, z = -.32) => pane(rect(0, 0, w, h), x, y, z);
  /** carved flowers: a field of small uneven buds */
  const carve = (w, h, x, y, z, hex = PALE, d = .27) => {
    bx('stone', w, h, .12, hex, x, y, z - .06); if (far || mid) return; const nx = Math.max(1, Math.round(w / d)), ny = Math.max(1, Math.round(h / d));
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const q = hash(i * 3 + x * 11, j * 5 + y * 7); if (q < .16) continue; const X = Math.max(x - w / 2 + d * .4, Math.min(x + w / 2 - d * .4, x - w / 2 + (i + .5 + (j % 2 - .5) * .5) * w / nx + (q - .5) * d * .7)), Y = y + (j + .5) * h / ny + (hash(j, i + x) - .5) * d * .6, r = d * (.36 + q * .36), t = .05 + q * .13, m = .74 + q * .34, c = q * 3, P = Array.from({ length: 5 }, (_, n) => [X + r * Math.cos(c + n * TAU / 5), Y + r * Math.sin(c + n * TAU / 5), z]); for (let n = 0; n < 5; n++) tri('stone', P[n], P[(n + 1) % 5], [X, Y, z + t], hex, m); }
  };
  /** a crocketed stone pinnacle */
  const pin = (x, y, z, h = 1.8) => turn('stone', [[.13, 0], [.13, .25], [.2, .32], [.11, .42], [.19, .56], [.1, .68], [.15, .8], [.06, .92], [.09, .97], [0, 1]].map(([r, v]) => [r * h * .62, v * h]), 6, PALE, x, y, z);
  /** wrought iron spike with its balls and leaves */
  const spike = (x, y, z, h = 3.4) => { turn('metal', [[.05, 0], [.04, h * .5], [.012, h]], 4, IRON, x, y, z); if (far) return; ball('metal', .14, x, y + h * .5, z, IRON, 6); for (const v of [.18, .3, .4]) for (let i = 0; i < 4; i++) on(x, y + h * v, z, i * PI / 2, () => strip('metal', [[.03, -.12], [.2, 0], [.03, .12]], .03, -.015, .015, IRON)); };
  const clamp = (x, y) => { if (far) return; bx('metal', .07, 1.5, .06, IRON, x, y, .04); for (const e of [-1, 1]) bx('metal', .34, .07, .06, IRON, x, y + .35 + (e + 1) * .35, .05); ball('metal', .1, x, y + 1.5, .07, IRON, 6); };
  /** thin iron bar, open at both ends */
  const post = (w, h, hex, x, y, z) => { const a = w / 2; for (const [p, q] of [[[-a, a], [a, a]], [[a, a], [a, -a]], [[-a, -a], [-a, a]]]) quad('metal', [x + p[0], y, z + p[1]], [x + q[0], y, z + q[1]], [x + q[0], y + h, z + q[1]], [x + p[0], y + h, z + p[1]], hex); };
  /** iron balcony on a thin slab */
  const balcony = (x, y, w, z = .75, h = 1) => { bx('metal', w, .1, z, IRON, x, y - .1, z / 2); if (far || mid) return; const n = Math.round(w / .22); for (let i = 0; i <= n; i++) post(.025, h, IRON, x - w / 2 + w * i / n, y, z); for (const e of [-1, 1]) for (let i = 1; i < z / .19; i++) post(.025, h, IRON, x + e * w / 2, y, i * .19); for (const v of [.08, h * .55, h]) { bx('metal', w, .045, .045, IRON, x, y + v, z); for (const e of [-1, 1]) bx('metal', .04, .045, z, IRON, x + e * w / 2, y + v, z / 2); } };
  /** plain window: pale lintel, green shutters folded into the reveal */
  const window_ = (holes, x, y, w, h, o = {}) => { holes.push(rect(x, y, w, h)); glass(x, y, w, h); bars(w, h, x, y, -.27, 2, 2); bx('stone', w + .55, .36, .12, PALE, x, y + h, .02); if (!far && !o.bare) for (const e of [-1, 1]) for (let i = 0; i < 2; i++) bx('metal', .05, h - .06, .3, SHUTTER, x + e * (w / 2 - .04 - i * .07), y + .03, .02 + i * .1); if (o.balcony) balcony(x, y, w + (o.balcony > 1 ? 1.1 : .35), o.balcony > 1 ? .8 : .3); else bx('stone', w + .3, .14, .2, STONE, x, y - .14, .05); };
  /** row of n low arches on stone columns, fourth floor */
  const arcade = (holes, x, y, n, g, h = 1.75) => { for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * g; holes.push(arch(g - .16, h, 'segment').map(([a, b]) => [a + X, b + y])); pane(arch(g - .16, h, 'segment'), X, y, -.36); bars(g - .2, h - .3, X, y, -.32, 2, 1); if (!far) strip('brick', line(g - .16, h, 'segment').slice(1, -1), .3, 0, .05, 0x9d7a63, X, y); if (i && !far) shaft(.1, h - .28, X - g / 2, y, -.06); } bx('stone', n * g + .5, .16, .26, STONE, x, y - .16, .06); };
  /** the best floor: a window in carved stone between columns, on its balcony */
  const noble = (holes, x, y, w = 1.35, h = 2.75) => { holes.push(rect(x, y, w, h)); glass(x, y, w, h); bars(w, h, x, y, -.27, 2, 3); for (const e of [-1, 1]) { bx('stone', .3, h, .18, STONE, x + e * (w / 2 + .15), y, .06); shaft(.1, h - .1, x + e * (w / 2 + .2), y, .26); } bx('stone', w + 1.1, .22, .5, STONE, x, y + h, .16); carve(w + .7, .62, x, y + h + .22, .22); for (const e of [-1, 1]) pin(x + e * (w / 2 + .38), y + h + .2, .22, 1); balcony(x, y, w + 1.5, .85, .95); };
  /** glazed bay in white stone, w wide, standing z in front of the wall: three floors of lights over carved parapets */
  const bay = (w, n, top = true) => {
    for (const [y, h] of [[5.3, 4], [9.4, 3.9], [13.35, 3.7]]) {
      carve(w, 1.05, 0, y, .1); bx('stone', w + .16, .14, .34, STONE, 0, y - .1, 0); bx('stone', w + .06, .1, .24, PALE, 0, y + 1.05, 0); glass(0, y + 1.1, w, h - 1.7, -.06); carve(w, .5, 0, y + h - .55, .08, PALE, .16);
      for (let i = 0; i <= n; i++) { bx('stone', .15, h - 1.6, .2, PALE, -w / 2 + w * i / n, y + 1.1, .02); if (i < n && !far) { const X = -w / 2 + w * (i + .5) / n; for (const e of [-1, 1]) bx('metal', .05, h - 1.7, .05, FRAME, X + e * (w / n / 2 - .1), y + 1.1, -.02); bx('metal', w / n - .1, .05, .05, FRAME, X, y + h - 1.25, -.02); } }
    }
    if (top) { bx('stone', w + .24, .16, .4, STONE, 0, 17, 0); carve(w, .8, 0, 17.15, .06); bx('stone', w + .1, .1, .2, PALE, 0, 17.95, 0); for (let i = 0; i <= n; i++) pin(-w / 2 + w * i / n, 17.95, 0, i % n ? 1.45 : 1.9); }
  };

  // ---------- the six fronts
  const pics = [];
  for (const f of FRONTS) on(0, 0, 0, -f.a * PI / 180, () => {
    const [u0, u1] = f.u, h = [], low = []; on(0, 0, f.d, 0, () => {
      const top = [[u1, 5.3], [u1, 20.9]]; for (const [m, w, y, t] of [...f.g].reverse()) { const b = t ? (y - 20.9) * (t / 2) / w : 0; top.push([Math.min(u1, m + w), 20.9]); if (t) top.push([m + t / 2, y - b], [m - t / 2, y - b]); else top.push([m, y]); top.push([Math.max(u0, m - w), 20.9]); } top.push([u0, 20.9], [u0, 5.3]);
      const bayed = x => f.bays.some(([m, w]) => Math.abs(x - m) < (w || 3.2) / 2 + .7);
      for (const x of f.win) if (!bayed(x)) { const s = f.pic === 2 && (x < -12 || x > -2); if (s) { noble(h, x, 6, .75, 1.6); window_(h, x, 10.3, .85, 1.5, { bare: 1 }); window_(h, x, 13.8, .85, 1.5, { bare: 1 }); window_(h, x, 17.6, .8, 1.3, { bare: 1 }); } else { noble(h, x, 5.45); window_(h, x, 9.65, 1.25, 2.6, { balcony: 2 }); window_(h, x, 13.45, 1.2, 2.3, { balcony: 1 }); } }
      for (const [m, w, y, t] of f.g) {
        const covered = bayed(m); if (!covered && w > 1.5) arcade(h, m, 17.95, t ? (w > 4 ? 5 : w > 3.4 ? 5 : 4) : 3, t ? 1.15 : 1);
        if (covered && t) for (const e of [-1, 1]) window_(h, m + e * .85, 18.1, 1, 1.5, { bare: 1 });
        if (t) { // the picture in glazed tiles between two stone posts, above the attic window
          const X = m, pw = t - .3, y0 = y - t * .98, z = .12; holesTop(h, X, 21.35, Math.min(t - .3, 2.4)); pics.push([f.pic, [X, y0, z], pw, y + .3 - y0, F.slice()]); bx('stone', t + .5, .24, .4, STONE, X, y0 - .24, .06); bx('stone', t + .3, .16, .5, STONE, X, y + .3, -.02); bx('brick', t - .1, y + .3 - y0, .3, DARK, X, y0, -.1); for (const e of [-1, 1]) { bx('stone', .2, y + .3 - y0, .46, PALE, X + e * t / 2, y0, .06); ball('stone', .2, X + e * t / 2, y - t / 2 * .95, .3, PALE, 6); if (w > 3) clamp(X + e * (t / 2 + .55), y0 - 1.9); }
        } else if (!far && w > 1.5) { const n = 16, o = Array.from({ length: n + 1 }, (_, i) => [.42 * Math.cos(i / n * TAU), .28 * Math.sin(i / n * TAU)]); strip('stone', o, .1, 0, .1, PALE, m, 22.3); pane(o.slice(1), m, 22.3, .02, 0x3a3430); carve(.5, .34, m, 22.13, .05, STONE, .14); }
        const b = t ? (y - 20.9) * (t / 2) / w : 0; for (const e of [-1, 1]) { const p = [[m + e * w, 20.95], [m + e * t / 2 || m, y - b]]; strip('stone', e > 0 ? p : p.reverse(), .26, -.55, .16, PALE); }
        if (!t) { spike(m, y + .1, -.2); } for (const e of [-1, 1]) { const x = m + e * w; if (x < u0 + .4 || x > u1 - .4) continue; if (t) { pin(x, 21, .1, 1.7); bx('stone', .3, 1.7, .3, PALE, x, 19.3, .06); if (w > 3.5) { const X = m + e * (w + t / 2) / 2; pin(X, (20.9 + y - b) / 2 + .1, 0, 1.4); bx('stone', .2, 1.3, .24, PALE, X, (20.9 + y - b) / 2 - 1.2, .06); } } else { ball('stone', .24, x, 21, .16, PALE, 7); } }
        // the roof behind the gable, hipped at the back
        const L = t ? (w > 4 ? 9 : 5.5) : 4, z0 = -.35, R = (e, a) => { const P = [[m + e * w, 20.85, z0], [m, y - (t ? .15 : .1), z0], [m, y - (t ? .15 : .1), -L + w * .5], [m + e * w, 20.85, -L]]; quad('roof', ...(e > 0 ? [P[0], P[3], P[2], P[1]] : P), ROOF, a); }; R(1, 1); R(-1, .95); tri('roof', [m + w, 20.85, -L], [m - w, 20.85, -L], [m, y - .1, -L + w * .5], ROOF);
      }
      wall(top.reverse().filter((p, i, l) => !i || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > .02), h);
      if (!far) for (let i = 0; i < f.win.length - 1; i++) { const x = (f.win[i] + f.win[i + 1]) / 2; if (!bayed(x)) clamp(x, 15.4); }
      bx('stone', u1 - u0, .2, .3, STONE, (u0 + u1) / 2, 5.25, .06); bx('stone', u1 - u0, .1, .5, PALE, (u0 + u1) / 2, 20.95, -.25);
      // ground floor: rough stone, round arches on short thick columns
      const n = Math.max(2, Math.round((u1 - u0) / 3.1)), g = (u1 - u0) / n; for (let i = 0; i < n; i++) { const x = u0 + (i + .5) * g, w = g - .75; low.push(arch(w, 4.1).map(([a, b]) => [a + x, b + .03])); pane(arch(w, 4.1), x, .03, -.6); bars(w, 4.1 - w / 2, x, .03, -.55, 3, 2, IRON); if (!far) { strip('stone', line(w, 4.1), .34, 0, .1, STONE, x, .03); for (const e of [-1, 1]) turn('stone', [[.3, 0], [.3, .3], [.2, .4], [.2, 1.9], [.32, 2.2], [.32, 2.45]], 8, STONE, x + e * (w / 2 + .1), 0, .12); } }
      wall(rect((u0 + u1) / 2, 0, u1 - u0, 5.25), low, PLINTH, 'ashlar', .7); bx('stone', u1 - u0, 1.2, .6, PLINTH, (u0 + u1) / 2, -1.2, -.25);
      // glazed bays: square, or pointed like the bow of a ship
      for (const [m, w] of f.bays) if (w) on(m, 0, .95, 0, () => { bay(w, w > 4.2 ? 5 : 4); for (const e of [-1, 1]) on(e * w / 2, 0, -.48, e * PI / 2, () => bay(.9, 1)); for (const y of [5.2, 17]) bx('stone', w + .2, .16, 1.15, STONE, 0, y, -.5); for (let i = 0; i < 4; i++) bx('stone', .4, .8 - i * .0, .9, STONE, -w / 2 + .3 + i * (w - .6) / 3, 4.45, -.5); });
        else { const s = 1.75, q = 1.75; for (const e of [-1, 1]) on(m + e * s / 2, 0, q / 2, e * PI / 4, () => bay(Math.hypot(s, q), 3)); pin(m, 17.95, q, 2.4); for (let i = 0; i < 6; i++) { const r = s * (1 - i / 6), y = 5.2 - i * .3; tri('stone', [m - r, y, 0], [m, y - .3, 0], [m, y, r], STONE, .8); tri('stone', [m, y, r], [m, y - .3, 0], [m + r, y, 0], STONE, .8); } tri('stone', [m - s, 17.2, 0], [m, 17.2, q], [m + s, 17.2, 0], STONE); }
    });
  });
  function holesTop(h, x, y, w) { const n = w > 2 ? 3 : 2, g = w / n; h.push(rect(x, y, w, 1.15)); for (let i = 0; i < n; i++) { glass(x - w / 2 + (i + .5) * g, y, g, 1.15); bars(g - .1, 1.15, x - w / 2 + (i + .5) * g, y, -.27, 2, 1); if (i) shaft(.07, 1.1, x - w / 2 + i * g, y, 0); } bx('stone', w + .5, .14, .22, STONE, x, y - .14, .04); }

  // ---------- round towers: brick with a column of carved windows, a ring of arches, the pointed roof
  const arc = (slot, r, y0, y1, a0, a1, hex) => { const n = Math.max(1, Math.round((a1 - a0) / (far ? .8 : mid ? .35 : .13))); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, P = (t, y) => [r * Math.sin(t), y, r * Math.cos(t)]; quad(slot, P(a, y0), P(b, y0), P(b, y1), P(a, y1), hex); } };
  const lerp = (p, y) => { for (let i = 1; i < p.length; i++) if (y <= p[i][1]) { const [r, a] = p[i - 1], [R, b] = p[i], f = (y - a) / (b - a); return r + (R - r) * f; } return p.at(-1)[0]; };
  /** glazed tiles in rows that overlap, each with its own tone; c(row height, angle) gives the colour */
  const tiled = (prof, n, c) => { const y0 = prof[0][1], y1 = prof.at(-1)[1], m = far ? prof.length - 1 : Math.round((y1 - y0) / (mid ? 1.2 : .26)); if (far) n = 7; if (mid) n = 14; for (let j = 0; j < m; j++) { const a = far ? prof[j][1] : y0 + (y1 - y0) * j / m, b = far ? prof[j + 1][1] : y0 + (y1 - y0) * (j + 1) / m, r = lerp(prof, a) + (far ? 0 : .035), R = lerp(prof, b), q = far ? n : r > 1.1 ? n : r > .45 ? n >> 1 : 8; for (let i = 0; i < q; i++) { const s = TAU / q, t = (i + (j % 2) / 2) * s, P = (x, y, v) => [x * Math.sin(v), y, x * Math.cos(v)]; quad('plain', P(r, a, t), P(r, a, t + s), P(R, b, t + s), P(R, b, t), c(b, t), .8 + hash(i * 3 + j, j * 7) * .34); } } };
  const stack = (r, a, w, list) => on(r * Math.sin(a), 0, r * Math.cos(a), a, () => { for (const [y, h, n] of list) { const z = -.12; glass(0, y, w, h, z - .12); for (let i = 0; i <= n; i++) bx('stone', .15, h, .34, PALE, -w / 2 + w * i / n, y, z + .05); bars(w, h, 0, y, z - .06, n * 2, 2); carve(w + .16, .95, 0, y - 1, z + .24); bx('stone', w + .3, .13, .4, STONE, 0, y - .1, z + .1); carve(w + .1, .4, 0, y + h, z + .2, PALE, .16); } });
  for (const [x, z, a] of SMALL) on(x, 0, z, 0, () => {
    const r = 2.55, w = 1.5, s = Math.asin(w / 2 / r); arc('ashlar', r + .12, -1.2, 5.3, 0, TAU, PLINTH); turn('stone', [[r + .12, 5.2], [r + .28, 5.3], [r + .28, 5.42], [r, 5.5]], 32, STONE);
    for (let i = 0; i < 5; i++) { const t = a + (i - 2) * .62; on((r + .1) * Math.sin(t), 0, (r + .1) * Math.cos(t), t, () => { pane(arch(1.15, 3.7), 0, .1, .06); bars(1.1, 3.1, 0, .1, .08, 2, 2, IRON); strip('stone', line(1.15, 3.7), .24, -.1, .16, STONE, 0, .1); }); }
    arc('brick', r, 5.3, 20.4, a + s, a - s + TAU, BRICK); arc('brick', r - .35, 5.3, 20.4, a - s, a + s, DARK); stack(r, a, w, [[6.6, 2.4, 2], [10.4, 2.3, 2], [14.2, 2.2, 2], [17.6, 1.9, 2]]);
    for (const t of [a + 1.5, a - 1.5]) for (const y of [10, 13.6, 17.7]) on((r - .06) * Math.sin(t), 0, (r - .06) * Math.cos(t), t, () => { glass(0, y, .8, 1.5, .07); bars(.8, 1.5, 0, y, .09, 2, 2); bx('stone', 1.3, .28, .16, PALE, 0, y + 1.5, .08); bx('stone', 1, .1, .18, STONE, 0, y - .1, .08); });
    turn('stone', [[r, 20.2], [r + .16, 20.35], [r + .1, 20.5], [r + .1, 21.2], [r + .22, 21.3], [r + .22, 21.42], [r - .1, 21.45]], 32, PALE); const n = far ? 6 : 12, R = r * Math.cos(PI / n) + .02, W = 2 * R * Math.tan(PI / n) + .02;
    for (let i = 0; i < n; i++) on(0, 0, 0, a + i * TAU / n, () => on(0, 0, R, 0, () => { if (!far) carve(W, .66, 0, 20.52, .16, PALE, .2); const o = arch(.86, 1.75, 'round'); wall(rect(0, 21.4, W, 2.35), [o.map(([p, q]) => [p, q + 21.5])], BRICK, 'brick', .3); pane(o, 0, 21.5, -.22); bars(.8, 1.35, 0, 21.5, -.18, 2, 1); if (!far) strip('brick', line(.86, 1.75), .14, 0, .04, 0x9d7a63, 0, 21.5); }));
    turn('brick', [[r, 23.4], [r + .3, 23.75]], 32, DARK); if (!far) for (let i = 0; i < 40; i++) on(0, 0, 0, i / 40 * TAU, () => bx('roof', .2, .14, .3, 0x6a3a2c, 0, 23.72, r + .28));
    tiled([[2.86, 23.8], [2.38, 24.5], [1.92, 25.5], [1.55, 26.5], [1.2, 28], [.8, 29.8], [.5, 31.2], [.26, 32.2], [.13, 33]], 36, y => y > 31.2 ? GREEN : CONE); turn('metal', [[.2, 32.9], [.22, 33.1], [.1, 33.3]], 8, GREEN); spike(0, 33.2, 0, 4.4);
  });
  on(MAIN[0], 0, MAIN[1], 0, () => { // the great tower at the corner
    const r = 3, a = .35, w = 2.3, s = Math.asin(w / 2 / r); arc('ashlar', r + .14, -1.2, 5.3, 0, TAU, PLINTH); turn('stone', [[r + .14, 5.2], [r + .3, 5.3], [r + .3, 5.42], [r, 5.5]], 36, STONE);
    for (let i = 0; i < 5; i++) { const t = a - .2 + (i - 2) * .66; on((r + .1) * Math.sin(t), 0, (r + .1) * Math.cos(t), t, () => { pane(arch(1.4, 4), 0, .1, .08); bars(1.3, 3.3, 0, .1, .1, 2, 2, IRON); strip('stone', line(1.4, 4), .26, -.1, .2, STONE, 0, .1); }); }
    arc('brick', r, 5.3, 21, a + s, a - s + TAU, BRICK); arc('brick', r - .4, 5.3, 21, a - s, a + s, DARK); stack(r, a, w, [[6.6, 2.5, 3], [10.4, 2.4, 3], [14.2, 2.2, 3], [17.6, 1.9, 3]]); on(r * Math.sin(a), 0, r * Math.cos(a), a, () => carve(w + .3, .9, 0, 19.9, .1));
    turn('stone', [[r, 20.7], [r + .3, 20.9], [r + .24, 21.05], [r + .2, 22.3], [r + .34, 22.4], [r + .34, 22.55], [r - .6, 22.6]], 36, PALE); if (!far) for (let i = 0; i < 18; i++) on(0, 0, 0, i / 18 * TAU, () => carve(1.12, 1.15, 0, 21.1, r + .22));
    const n = 14; turn('window', [[r - .55, 22.5], [r - .55, 25.6]], 28, GLASS); for (let i = 0; i < n; i++) on(0, 0, 0, (i + .5) / n * TAU, () => {
      shaft(.16, 2.5, 0, 22.55, r - .05, STONE); if (far) return; bx('metal', .07, 2.6, .07, FRAME, 0, 22.55, r - .5); on(0, 0, 0, PI / n, () => { bx('metal', .06, 2.6, .06, FRAME, 0, 22.55, r - .5); strip('brick', [[.5, 25], [0, 26.1], [-.5, 25]], .16, r - .3, r - .05, DARK); });
      for (let j = 0; j < 9; j++) { const f = j / 9; bx('brick', .3, .29, .5 + f * .35, j % 2 ? BRICK : DARK, 0, 25.05 + j * .28, r - .15 + f * f * 1.05); } on(0, 0, 0, PI / n, () => strip('brick', line(1.45, .72, 'segment').slice(1, -1), .3, r + .55, r + 1.05, BRICK, 0, 26.6));
    });
    turn('brick', [[r - .4, 25], [r - .1, 26], [r + .5, 26.9], [r + 1.25, 27.55], [r + 1.25, 27.7]], 36, DARK); if (!far) for (let i = 0; i < 64; i++) on(0, 0, 0, i / 64 * TAU, () => bx('roof', .24, .15, .4, 0x5d372b, 0, 27.6, r + 1.2));
    const lozenge = (y, t) => { const q = ((t / TAU * 6) % 1 + 1) % 1, v = (y - 28.6) / 3; return y > 31.6 ? 0x3a3a38 : Math.abs(Math.abs(q - .5) * 2 + Math.abs(v - .5) * 2 - .85) < .15 ? GREEN : Math.abs(q - .5) * 2 + Math.abs(v - .5) * 2 < .25 ? 0x3c3432 : CONE; };
    tiled([[4.38, 27.7], [3.55, 28.2], [2.8, 29], [2.28, 30], [1.95, 31], [1.75, 32.2]], 48, lozenge);
    const o = 8, R = 1.5; turn('stone', [[1.7, 32.1], [1.85, 32.3], [1.7, 32.5], [1.7, 33.3], [1.8, 33.45], [1.45, 33.5]], 24, PALE); for (let i = 0; i < o; i++) on(0, 0, 0, i / o * TAU, () => { carve(1.25, .8, 0, 32.5, 1.72, PALE, .17); glass(0, 33.45, 1, 1.9, 1.3); bars(1, 1.9, 0, 33.45, 1.34, 2, 1); strip('stone', line(.95, 2, 'segment'), .22, 1.2, 1.52, PALE, 0, 33.45); on(0, 0, 0, PI / o, () => { bx('stone', .26, 2.4, .26, PALE, 0, 33.4, R + .06); pin(0, 35.5, R + .1, 2.1); }); pin(0, 35.6, R, 1.5); });
    turn('stone', [[1.3, 33.4], [1.3, 33.5], [0, 33.5]], 16, STONE); turn('stone', [[1.62, 35.4], [1.7, 35.6], [1.62, 35.9], [1.1, 36]], 16, PALE); tiled([[1.2, 35.8], [.98, 36.5], [.74, 37.4], [.5, 38.5], [.28, 39.4], [.13, 40]], 24, y => y > 38.3 ? GREEN : CONE); turn('metal', [[.2, 39.9], [.24, 40.2], [.08, 40.4]], 8, GREEN); spike(0, 40.3, 0, 4.4); if (!far) for (let i = 0; i < 5; i++) ball('metal', .17 - i * .02, 0, 41 + i * .55, 0, IRON, 6);
  });

  // ---------- terrace and what stands on it
  { const t = THREE.ShapeUtils.triangulateShape(RING.map(p => new THREE.Vector2(...p)), []); for (const [a, b, c] of t) { const P = [a, b, c].map(i => [RING[i][0] * .985, 20.75, RING[i][1] * .985]), s = (RING[b][0] - RING[a][0]) * (RING[c][1] - RING[a][1]) - (RING[b][1] - RING[a][1]) * (RING[c][0] - RING[a][0]); tri('plain', ...(s > 0 ? [P[0], P[2], P[1]] : P), FLOOR); } }
  on(0, 0, 0, 18.4 * PI / 180, () => { for (const [x, z, w, d, y, hex] of [[-2.5, 2.4, 10, 7, 25, 0xb9b4aa], [-13.4, 3, 6.4, 8, 24, 0xb5aa9a], [15.4, .8, 5, 8.6, 24, 0xb5aa9a], [1.4, .1, 3, 3.2, 27, 0xa88a74]]) { bx('plain', w, y - 20.7, d, hex, x, 20.7, z); bx('plain', w + .3, .15, d + .3, 0x8f8a80, x, y, z); } });

  // ---------- the glazed pictures: one canvas, six fields
  if (pics.length) {
    const g = new THREE.BufferGeometry(), p = [], n = [], uv = [], c = []; for (const [i, [x, y, z], w, h, [X, Y, Z, C, s]] of pics) { const u = i % 3 / 3, v = i < 3 ? .5 : 0, e = .004; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const lx = x + (a - .5) * w, lz = z; p.push(X + lx * C + lz * s, Y + y + b * h, Z - lx * s + lz * C); n.push(s, 0, C); uv.push(u + e + a * (1 / 3 - 2 * e), v + e + b * (.5 - 2 * e)); c.push(1, 1, 1); } }
    for (const [name, a, m] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', c, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, m));
    extra.push(k.decal(g, far ? 384 : 1536, far ? 256 : 1024, paint, { rough: .25, shiny: true, key: 'punxes-tiles' + detail }));
  }
  function paint(q, W, H) {
    q.scale(W / 1536, H / 1024); const dot = (x, y, r, f) => { q.fillStyle = f; q.beginPath(); q.ellipse(x, y, r, r, 0, 0, TAU); q.fill(); }, poly = (f, ...l) => { q.fillStyle = f; q.beginPath(); for (let i = 0; i < l.length; i += 2) q[i ? 'lineTo' : 'moveTo'](l[i], l[i + 1]); q.closePath(); q.fill(); q.strokeStyle = '#1c1a18'; q.lineWidth = 4; q.stroke(); }, path = (f, w, ...l) => { q.strokeStyle = f; q.lineWidth = w; q.lineCap = q.lineJoin = 'round'; q.beginPath(); for (let i = 0; i < l.length; i += 2) q[i ? 'lineTo' : 'moveTo'](l[i], l[i + 1]); q.stroke(); };
    const leaves = (y0, y1, fruit) => { for (let i = 0; i < 210; i++) { const x = hash(i, 1) * 512, y = y0 + hash(i, 2) * (y1 - y0); q.save(); q.translate(x, y); q.rotate(hash(i, 3) * 6); q.fillStyle = ['#35563f', '#4a6d4a', '#6a8a5c'][i % 3]; q.beginPath(); q.ellipse(0, 0, 20, 8, 0, 0, TAU); q.fill(); q.restore(); } for (let i = 0; i < 16; i++) dot(20 + hash(i, 5) * 472, y0 + hash(i, 6) * (y1 - y0), 15, fruit); };
    for (let i = 0; i < 6; i++) {
      q.save(); q.translate(i % 3 * 512, i < 3 ? 0 : 512); q.beginPath(); q.rect(0, 0, 512, 512); q.clip(); q.fillStyle = ['#2c4f95', '#d8c27c', '#d9c987', '#d5cfae', '#5b86b4', '#6f9ac0'][i]; q.fillRect(0, 0, 512, 512);
      if (i === 0) { // Saint George
        for (let a = 0; a < 90; a++) dot(hash(a, 11) * 512, 60 + hash(a, 12) * 170, 9, a % 2 ? '#8fb2dc' : '#3f66b0'); leaves(0, 100, '#d5792c'); poly('#c5bfae', 60, 30, 100, 62, 60, 94, 20, 62); poly('#c7a043', 440, 30, 480, 62, 440, 94, 400, 62); path('#a03a3a', 10, 60, 34, 60, 90); path('#a03a3a', 10, 24, 62, 96, 62); path('#8c2f34', 7, 430, 44, 430, 80); path('#8c2f34', 7, 448, 44, 448, 80);
        dot(120, 250, 70, '#2f6652'); dot(120, 250, 40, '#d3a83a'); path('#2f6652', 52, 60, 300, 120, 370, 240, 372, 330, 352, 420, 300); path('#7b4352', 26, 80, 250, 60, 320, 130, 400, 300, 392, 410, 340); poly('#4c7a40', 320, 222, 440, 214, 500, 250, 440, 300, 330, 292, 380, 262); poly('#3c6a48', 420, 220, 500, 170, 505, 260); for (let a = 0; a < 7; a++) poly('#efe8d8', 330 + a * 12, 240, 338 + a * 12, 240, 334 + a * 12, 254);
        dot(245, 122, 34, '#dcb94e'); poly('#aeb9c4', 214, 160, 276, 160, 290, 240, 250, 262, 206, 240); poly('#aeb9c4', 214, 240, 246, 250, 236, 350, 206, 372, 200, 300); poly('#9ba7b4', 254, 250, 288, 240, 296, 320, 270, 340); poly('#a4b0bc', 210, 164, 150, 178, 140, 150, 206, 146); poly('#a4b0bc', 280, 160, 350, 150, 346, 128, 282, 142); dot(245, 128, 22, '#c4ccd2'); dot(247, 136, 12, '#caa07c'); poly('#c9cdd2', 330, 120, 390, 130, 382, 190, 340, 200, 318, 160); path('#d6dbe0', 10, 170, 130, 370, 76); path('#c08e2c', 8, 206, 236, 290, 236);
        poly('#dfe4e6', 40, 432, 470, 432, 476, 478, 34, 478); q.fillStyle = '#191817'; q.font = 'bold 30px serif'; q.textAlign = 'center'; q.fillText('de Catalunya torneu-nos', 256, 465); poly('#dfe4e6', 16, 380, 150, 396, 144, 428, 14, 414); poly('#dfe4e6', 366, 396, 500, 380, 500, 414, 370, 428); q.fillStyle = '#191817'; q.font = 'bold 24px serif'; q.fillText('Sant Patró', 80, 412); q.fillText('la llibertat', 436, 412);
      } else if (i === 5 || i === 4) { // the angel, and the rising sun
        for (let a = 0; a < 40; a++) path('#cfe0ea', 6, hash(a, 21) * 500, hash(a, 22) * 230, hash(a, 21) * 500 + 40, hash(a, 22) * 230 + 6); const m = i === 5 ? 1 : 0; for (const e of [-1, 1]) for (let a = 0; a < 7; a++) path(m ? '#e6cf9c' : '#e2b44c', 16, 256 + e * 30, 170, 256 + e * (210 - a * 14), 90 + a * 22); dot(256, 110, 46, '#ddb246'); dot(256, 116, 26, '#d2a37c'); poly(m ? '#c07a86' : '#a94f3a', 220, 150, 292, 150, 350, 440, 162, 440); for (let a = 0; a < 6; a++) path(m ? '#e9d5d0' : '#d99a5a', 7, 236 + a * 8, 200, 190 + a * 27, 430); path('#d7b04a', 26, 90, 250, 256, 230, 420, 256); for (let a = 0; a < 40; a++) dot(hash(a, 31) * 512, 440 + hash(a, 32) * 60, 13, a % 3 ? '#4c7350' : '#d9b84a');
      } else { // arms among roses
        leaves(0, 512, i === 1 ? '#c4767e' : i === 2 ? '#a8455a' : '#d592a0'); for (let a = 0; a < 26; a++) { const x = hash(a, 41) * 500, y = hash(a, 42) * 500; dot(x, y, 24, '#cf8a92'); dot(x, y, 9, '#e2c456'); } poly('#2d5ea2', 186, 300, 326, 300, 326, 400, 256, 450, 186, 400); path('#e6e2d2', 12, 210, 350, 302, 350); path('#e6e2d2', 12, 256, 320, 256, 410); q.fillStyle = '#7c5a1c'; q.font = 'bold 84px serif'; q.textAlign = 'center'; q.fillText(['', 'A T', 'R T', 'J T'][i], 256, 210);
      }
      q.strokeStyle = 'rgba(240,236,220,.35)'; q.lineWidth = 1.5; for (let a = 1; a < 16; a++) { q.beginPath(); q.moveTo(a * 32, 0); q.lineTo(a * 32, 512); q.moveTo(0, a * 32); q.lineTo(512, a * 32); q.stroke(); } q.restore();
    }
  }
  // ---------- hand over to the masons' kit: stones that weather, with floodlight at night
  const flood = { color: 0xffd39a, power: .38, lamps: LAMPS }, look = { color: 0xffffff, flood }, KIND = { brick: ['brick', { ...look, color2: 0xdccfc4 }, 1], stone: ['montjuic', { ...look, color2: 0xe4d8c6 }, 0], ashlar: ['montjuic', { ...look, color2: 0xe4d8c6 }, 1], roof: ['tile', { ...look, color2: 0xd8c4b8 }, 1], plain: ['ceramic', { ...look, color2: 0xe6e2da }, 0], gold: ['ceramic', { ...look, color2: 0xe6e2da }, 0], metal: ['iron', { ...look, color2: 0xd8b8a0 }, 0] }, lit = {};
  for (const slot in S) {
    if (slot[0] === '=') { mason.add(M.stone(KIND.stone[0], KIND.stone[1]), S[slot]); continue; }
    const name = slot.replace('+', ''); let list = S[slot]; if (!slot.endsWith('+')) { const g = new THREE.BufferGeometry(); for (const [a, key] of [['position', 'p'], ['normal', 'n'], ['color', 'c']]) g.setAttribute(a, new THREE.Float32BufferAttribute(S[slot][key], 3)); list = [g]; }
    if (!KIND[name]) { (lit[name] ||= []).push(...list); continue; }
    const [kind, o, blocks] = KIND[name]; for (const g of list) { const q = M.own(g, { blocks }); mason.add(M.stone(kind, o), mason.near && blocks && slot !== 'roof' ? M.fine(q, 6) : q); }
  }
  return { ...await mason.also(extra).done(), parts: lit };
}
