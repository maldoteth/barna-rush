// Mercat de Sant Antoni, Antoni Rovira i Trias and Josep Maria Cornet i Mas 1872-82: a cross of iron halls laid diagonally over one block of the Eixample, with an octagonal drum in the middle.
// Every roof falls one in two, measured in the laser scan of the ICGC (LiDAR Territorial, CC BY 4.0). Eight equal gables: four on the long arms, four in the corners between them.
import * as M from '../monument.js';
const CX = 0, CZ = .45, W = 10.3, ARM = 66.4, COR = 24.5, TAN = Math.tan(Math.PI / 8), at8 = (u, v, i) => { const a = i * Math.PI / 4; return [CX + v * Math.cos(a) + u * Math.sin(a), CZ - v * Math.sin(a) + u * Math.cos(a)]; };
const RING = [0, 2, 4, 6].flatMap(i => [at8(24.9, -W, i), at8(ARM, -W, i), at8(ARM, W, i), at8(24.9, W, i)]), STAIRS = [[[-51.2, -14.7], [-55.5, -19.2], [-50.5, -24], [-46.2, -19.6]], [[-28.9, 40.2], [-32.1, 43.6], [-35.5, 40], [-32.3, 36.9]], [[-15.9, 50.8], [-20.4, 55.2], [-25.1, 50.4], [-20.5, 45.9]], [[14.4, 51.1], [19.3, 46], [23.8, 50.6], [18.8, 55.4]], [[14.9, -49.8], [19.3, -54.3], [24.2, -49.3], [19.7, -44.9]]];
const LAMPS = [0, 2, 4, 6].map(i => { const [x, z] = at8(76, 0, i); return [x, .3, z, 24]; }).concat([1, 3, 5, 7].map(i => { const [x, z] = at8(40, 0, i); return [x, .3, z, 30]; }));
export const meta = {
  id: 'mercat_sant_antoni', name: 'Mercat de Sant Antoni',
  about: 'On Sundays the stalls round this iron market sell old books, comics and picture cards instead of fish.',
  kind: 'landmark',
  at: [41.37863, 2.16205],
  covers: [RING, ...STAIRS],
  solid: [RING, ...STAIRS],
};

const RED = 0x844343, DEEP = 0x673234, STONE = 0xbdae98, GREY = 0x9a9d9a, STEEL = 0x7d8180, GLASS = 0x33424a, TILES = [0x9a5240, 0x8a4a3c, 0x55594f, 0x4b5049], GOLD = 0xc9a04a;
/** fields of the drawn sheet: u0, v0, u1, v1 */
const ORN = [0, 0, .12, 1], LOUV = [.13, .5, .37, 1], BAND = [.38, .88, 1, 1], LACE = [.38, .75, 1, .87], ROSE = [.38, .25, .62, .74], ARMS = [.63, .25, .87, .74];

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
  /** glazing bars: only the three sides one sees */
  const bars = (w, h, x, y, z, nx, ny, hex = FRAME) => {
    if (far || mid) return; const x0 = x - w / 2, x1 = x + w / 2, b = z + .04, c = z - .04;
    for (let i = 0; i <= nx; i++) { const X = x0 + w * i / nx, e = i % nx ? .03 : .05; quad('metal', [X - e, y, b], [X + e, y, b], [X + e, y + h, b], [X - e, y + h, b], hex); quad('metal', [X + e, y, b], [X + e, y, c], [X + e, y + h, c], [X + e, y + h, b], hex); quad('metal', [X - e, y, c], [X - e, y, b], [X - e, y + h, b], [X - e, y + h, c], hex); }
    for (let j = 0; j <= ny; j++) { const Y = y + (h - .06) * j / ny, e = Y + .06; quad('metal', [x0, Y, b], [x1, Y, b], [x1, e, b], [x0, e, b], hex); quad('metal', [x0, e, b], [x1, e, b], [x1, e, c], [x0, e, c], hex); }
  };
  const ball = (slot, r, x, y, z, hex, n = 8) => turn(slot, Array.from({ length: far ? 4 : 7 }, (_, i, m = far ? 3 : 6) => [r * Math.sin(i / m * PI), -r * Math.cos(i / m * PI)]), n, hex, x, y, z);
  /** a statue h metres tall, facing z; wings for angels. Many of them, so the coarser bodies */
  const figure = (h, x, y, z, hex = PALE, wings = false) => {
    if (far || mid && !wings) return bx('stone', h * .28, h, h * .25, hex, x, y, z);
    const n = Math.round((F[0] + x * 3 + F[1] + y + F[2] * 2) * 10), g = wings ? M.figure('angel', ['stand', 'offer', 'hold'][Math.abs(n) % 3], { h, level: mid || F[1] + y > 28 ? 1 : 2 }) : M.figure(['woman', 'veiled', 'apostle', 'bishop'][Math.abs(n) % 4], ['stand', 'hold', 'pray', 'offer'][Math.abs(n >> 2) % 4], { h, level: mid || F[1] + y > 20 ? 1 : 2 });
    for (const q of [g].flat(9)) { const N = q.attributes.normal.array, U = q.attributes.uv.array; for (let i = 0; i < N.length; i += 3) if (!(Math.hypot(N[i], N[i + 1], N[i + 2]) > .1)) { N[i] = N[i + 2] = 0; N[i + 1] = 1; } for (let i = 0; i < U.length; i++) if (!(Math.abs(U[i]) < 1e6)) U[i] = 0; } // the coarsest bodies have a few empty corners
    M.tint(g, hex); M.put(g, { at: [x, y, z] }); const [X, Y, Z, c, s] = F; M.put(g, { at: [X, Y, Z], rot: [0, Math.atan2(s, c), 0] }); (S['=stone'] ||= []).push(g);
  };
  const rect = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]], T = { p: [], n: [], u: [], c: [] };
  /** a flat piece with a field of the drawn sheet on it */
  const card = (a, b, c, d, [u0, v0, u1, v1], m = 1) => { const [X, Y, Z, C, s] = F, p = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n) || 1; for (const [P, u, v] of [[a, u0, v0], [b, u1, v0], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u0, v1]]) { T.p.push(X + P[0] * C + P[2] * s, Y + P[1], Z - P[0] * s + P[2] * C); T.n.push((n[0] * C + n[2] * s) / l, n[1] / l, (n[2] * C - n[0] * s) / l); T.u.push(u, v); T.c.push(m, m, m); } };
  const flatCard = (x, y, w, h, z, f, m) => card([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], f, m);
  /** cast palmette on an edge */
  const palm = (x, y, z, s = .42) => { if (far || mid) return; for (const [a, b] of [[-.5, .55], [0, 1], [.5, .55]]) { const t = [[x + a * s * .5 - s * .14, y, z], [x + a * s * .5 + s * .14, y, z], [x + a * s, y + b * s, z]]; tri('metal', ...t, RED); tri('metal', t[1], t[0], t[2], DEEP); } };
  /** fluted iron column with a bracketed capital */
  const pillar = (x, y0, y1, z = .1, r = .15) => { bx('metal', r * 2.8, .5, r * 2.8, RED, x, y0, z); turn('metal', [[r, y0 + .5], [r, y1 - .55], [r * 1.5, y1 - .4], [r * 1.5, y1 - .3], [r * 1.1, y1 - .2], [r * 2, y1]], 8, RED, x, 0, z); };
  /** n tall lights in painted iron frames, louvres below and glass in the round heads */
  const lights = (x, w, y, H, n, o = {}) => {
    const g = w / n, a = g * .6, S = H - a / 2, b = y - .32; if (far) { flatCard(x, b, w, H + .75, .02, BAND, .8); for (let i = 0; i < n; i++) flatCard(x - w / 2 + (i + .5) * g, y, a, H - .1, .04, LOUV); return; }
    const holes = Array.from({ length: n }, (_, i) => arch(a, H, 'round', mid ? 4 : 8).map(([p, q]) => [p + x - w / 2 + (i + .5) * g, q + y])); add('metal', k.plate(rect(x, b, w, H + .75), .22, RED, holes).translate(0, 0, -.11)); flatCard(x, b + .03, w - .06, .26, .015, BAND);
    for (let i = 0; i <= n; i++) { const e = i % n ? g - a - .1 : (g - a) / 2 - .06, X = x - w / 2 + i * g + (i ? i === n ? -(g - a) / 4 : 0 : (g - a) / 4); if (e > .05) for (const [v, h] of mid ? [[0, S]] : [[0, S / 2 - .05], [S / 2 + .02, S / 2 - .05]]) flatCard(X, y + v, e, h, .015, ORN); }
    for (let i = 0; i < n; i++) { const X = x - w / 2 + (i + .5) * g; flatCard(X, y, a, S - .02, -.2, LOUV); quad('window', [X - a / 2, y + S, -.2], [X + a / 2, y + S, -.2], [X + a / 2, y + H, -.2], [X - a / 2, y + H, -.2], GLASS); if (mid) continue; bx('metal', a, .05, .08, RED, X, y + S - .04, -.14); const m = 9, r0 = a / 2 + .03, r1 = Math.min(g / 2 - .02, a / 2 + .22); for (let j = 0; j < m; j++) { const c = j / m * PI, d = (j + 1) / m * PI, P = (r, t) => [X + r * Math.cos(t), y + S + r * Math.sin(t), .02]; card(P(r0, c), P(r1, c), P(r1, d), P(r0, d), [0, j / m, .12, (j + 1) / m]); } strip('metal', line(a, H), .04, -.02, .05, DEEP, X, y); }
    if (o.lace) flatCard(x, y + H + .16, w - .04, .27, .018, LACE);
  };
  const cornice = (x0, x1, y) => { const w = x1 - x0, x = (x0 + x1) / 2; bx('metal', w, .12, .3, RED, x, y, .08); bx('metal', w, .16, .5, RED, x, y + .12, .16); bx('metal', w, .08, .62, DEEP, x, y + .28, .2); if (!far && !mid) for (let i = 0, n = Math.round(w / .45); i < n; i++) bx('metal', .12, .14, .16, DEEP, x0 + (i + .5) * w / n, y - .06, .16); };
  /** grey panels of the works of 2018 below the old windows */
  const panels = (x0, x1, y, h, z) => { const n = Math.max(1, Math.round((x1 - x0) / 2.2)), g = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * g; flatCard(x, y, g - .08, h, z, LOUV, .82); if (!far) bx('metal', .08, h, .08, STEEL, x0 + i * g, y, z); } };
  /** a slope of patterned tiles between two edges: a-b at the eaves, d-c at the ridge */
  const tiled = (a, b, c, d) => { const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), L = Math.max(Math.hypot(...a.map((v, i) => v - b[i])), Math.hypot(...d.map((v, i) => v - c[i]))), H = Math.max(Math.hypot(...a.map((v, i) => v - d[i])), Math.hypot(...b.map((v, i) => v - c[i]))), n = far ? 1 : Math.max(1, Math.round(L / (mid ? 6 : .8))), m = far ? 1 : Math.max(1, Math.round(H / (mid ? 6 : .6))); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = mix(a, d, j / m), q = mix(b, c, j / m), P = mix(a, d, (j + 1) / m), Q = mix(b, c, (j + 1) / m), dark = (i + j) % 4 === 0 || (i - j + 400) % 4 === 0; quad('roof', mix(p, q, i / n), mix(p, q, (i + 1) / n), mix(P, Q, (i + 1) / n), mix(P, Q, i / n), far || mid ? 0x82513f : TILES[(dark ? 2 : 0) + (hash(i, j) > .5 ? 1 : 0)], .86 + hash(j, i) * .25); } };

  /** one gable, 20.6 m wide: a great arch between two pairs of painted lights on each side */
  const gable = street => {
    const A = 2.95, sp = 7.35, R = 3.05, top = v => 12.3 - Math.abs(v) * .5; add('metal', k.plate([[-W, 7.3], [W, 7.3], [W, top(W)], [0, 12.35], [-W, top(W)]], .25, RED, far ? [] : [[...Array.from({ length: 21 }, (_, i) => [R * Math.cos(i / 20 * PI), sp + R * Math.sin(i / 20 * PI)])]]).translate(0, 0, -.12));
    quad('window', [-A, street ? 0 : 3.1, -.35], [A, street ? 0 : 3.1, -.35], [A, sp, -.35], [-A, sp, -.35], GLASS); { const n = far ? 6 : 18; for (let i = 0; i < n; i++) { const a = i / n * PI, b = (i + 1) / n * PI; tri('window', [0, sp, far ? .03 : -.3], [R * Math.cos(a), sp + R * Math.sin(a), far ? .03 : -.3], [R * Math.cos(b), sp + R * Math.sin(b), far ? .03 : -.3], GLASS); } }
    quad('metal', [-W, 0, -.5], [W, 0, -.5], [W, 7.4, -.5], [-W, 7.4, -.5], DEEP); for (const e of [-1, 1]) bx('metal', .55, 7.3, .3, RED, e * 3.2, street ? 0 : 3, -.2);
    const semi = (r, y = sp, n = far ? 6 : 20) => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos(i / n * PI), y + r * Math.sin(i / n * PI)]); strip('metal', semi(R), .1, -.1, .16, DEEP); strip('metal', semi(R + .42), .12, -.1, .2, RED); if (!far) { const n = 24; for (let i = 0; i < n; i++) { const a = i / n * PI, b = (i + 1) / n * PI, P = (r, t) => [r * Math.cos(t), sp + r * Math.sin(t), .03]; card(P(R + .1, a), P(R + .1, b), P(R + .42, b), P(R + .42, a), [.38 + (i % 4) * .155, .75, .38 + (i % 4 + 1) * .155, .87]); }
      strip('metal', semi(1.75, sp - .05), .09, -.32, -.18, RED); for (const x of [-1.75, 1.75]) bx('metal', .1, sp - 3.2, .14, RED, x, 3.2, -.26); for (const a of [.25, .5, .75]) { const c = Math.cos(a * PI), s = Math.sin(a * PI); strip('metal', [[R * c, sp + R * s], [1.75 * c, sp + 1.75 * s]], .08, -.32, -.2, RED); } strip('metal', Array.from({ length: 17 }, (_, i) => [.62 * Math.cos(i / 16 * TAU), 8.35 + .62 * Math.sin(i / 16 * TAU)]), .07, -.32, -.2, RED); bx('metal', .08, 4.6, .12, RED, 0, 3.2, -.26); for (const y of [3.2, 4.6]) bx('metal', A * 2, .14, .16, RED, 0, y, -.26); if (!mid) for (const e of [-1, 1]) for (let i = 0; i < 4; i++) strip('metal', Array.from({ length: 10 }, (_, j) => { const a = j / 9 * PI * 1.5, r = .34 - i * .05; return [e * (.4 + i * .62 + r * Math.cos(a) * .7), 4.0 + r * Math.sin(a)]; }), .045, -.24, -.18, RED); }
    if (street) { bx('metal', A * 2, .2, .2, RED, 0, 3, -.2); if (!far) { for (const x of [-1.5, 0, 1.5]) bx('metal', .1, 3, .1, DEEP, x, 0, -.25); for (let i = 0; i < 26; i++) if (!mid && (i < 8 || i > 17)) bx('metal', .035, 2.7, .035, DEEP, -2.8 + i * .224, .1, -.05); } }
    for (const e of [-1, 1]) {
      for (const [c, w] of [[4.95, 3.1], [8.55, 3.15]]) { lights(e * c, w, 3.55, 3.05, 2, { lace: 1 }); if (street) { panels(e * c - w / 2, e * c + w / 2, .85, 2.25, -.02); bx('ashlar', w, .85, .4, STONE, e * c, 0, -.05); } bx('metal', w + .3, .16, .2, RED, e * c, 3.08, 0); } for (const x of [3.25, 6.75, 10.2]) { pillar(e * x, street ? 0 : 3, 7.05, .12, x === 3.25 ? .19 : .15); bx('metal', .24, top(x) - 7.6, .16, RED, e * x, 7.55, .1); }
      cornice(e > 0 ? 3.1 : -W - .1, e > 0 ? W + .1 : -3.1, 7.1); flatCard(e * 5.6, 7.75, 1.7, 1.7, .03, ROSE); if (!far && !mid) { strip('metal', Array.from({ length: 21 }, (_, i) => [.8 * Math.cos(i / 20 * TAU), .8 * Math.sin(i / 20 * TAU)]), .1, 0, .09, RED, e * 5.6, 8.6); }
      const s = [[W + .35, top(W + .35) + .02], [0, 12.42]]; strip('metal', e > 0 ? s : s.map(([x, y]) => [-x, y]).reverse(), .3, -.35, .3, RED); if (!far) strip('metal', e > 0 ? s.map(([x, y]) => [x, y - .42]) : s.map(([x, y]) => [-x, y - .42]).reverse(), .1, -.05, .14, DEEP); for (let i = 0; i < 17; i++) { const v = W * (1 - i / 17.5); palm(e * v, top(v) + .28, .12, .5); }
    }
    if (far) bx('metal', 1, 1.4, .15, RED, 0, 12.6, .05); else { bx('metal', .7, .4, .3, RED, 0, 12.4, .02); add('metal', k.plate([[0, 12.6], [.72, 13.32], [0, 14.05], [-.72, 13.32]], .16, RED, [], .03).translate(0, 0, .1)); card([0, 12.72, .2], [.6, 13.32, .2], [0, 13.92, .2], [-.6, 13.32, .2], ARMS); for (const e of [-1, 1]) for (const [x, y] of [[.75, 12.8], [.8, 13.5]]) palm(e * x, y, .1, .5); ball('metal', .16, 0, 14.15, .1, RED, 6); tri('metal', [-.5, 14.42, .1], [0, 14.2, .1], [.5, 14.42, .1], DEEP); tri('metal', [0, 14.2, .1], [-.5, 14.42, .1], [.5, 14.42, .1], DEEP); }
  };

  on(CX, 0, CZ, 0, () => {
    for (let i = 0; i < 8; i++) on(0, 0, 0, i * PI / 4, () => {
      const arm = i % 2 === 0, L = arm ? ARM : COR, y = v => 12.35 - .5 * Math.abs(v), pyr = u => 19.65 - .5 * u; on(0, 0, L, 0, () => gable(arm));
      // roof: a face of the great octagonal pyramid, then the ridge that grows out of it
      for (const e of [-1, 1]) { const p = [e * 24.9 * TAN, pyr(24.9), 24.9], q = [0, 12.35, 14.6], r = [0, pyr(11), 11], s = [e * 11 * TAN, pyr(11), 11]; tiled(...(e > 0 ? [q, p, s, r] : [p, q, r, s])); if (!far) { const o = (P, d) => [P[0], P[1] + d, P[2]]; quad('metal', ...(e > 0 ? [o([p[0] + .12, p[1], p[2]], .08), o([s[0] + .12, s[1], s[2]], .08), o([s[0] - .12, s[1], s[2]], .08), o([p[0] - .12, p[1], p[2]], .08)] : [o([s[0] - .12, s[1], s[2]], .08), o([p[0] - .12, p[1], p[2]], .08), o([p[0] + .12, p[1], p[2]], .08), o([s[0] + .12, s[1], s[2]], .08)]), STEEL); }
        if (arm) { const a = [e * (W + .45), y(W + .45), 24.9], b = [a[0], a[1], L + .1], c = [0, 12.35, L + .1], d = [0, 12.35, 24.9]; tiled(...(e > 0 ? [b, a, d, c] : [a, b, c, d])); const t = [0, 12.35, 14.6], P = [e * W, y(W), 24.9]; tiled(...(e > 0 ? [d, P, t, t] : [P, d, t, t])); }
        else { const P = [e * W, y(W), 24.9], t = [0, 12.35, 14.6], c = [0, 12.35, 24.9]; tiled(...(e > 0 ? [c, P, t, t] : [P, c, t, t])); }
      }
      if (!arm) return on(0, 0, COR + .95, 0, () => { bx('metal', 20.6, 3, 1.9, GREY, 0, 0, 0); panels(-10.3, -2, .08, 2.8, .97); panels(2, 10.3, .08, 2.8, .97); quad('window', [-1.95, .05, .97], [1.95, .05, .97], [1.95, 2.6, .97], [-1.95, 2.6, .97], GLASS); if (!far) for (const x of [-1.9, -.65, .65, 1.9]) bx('metal', .07, 2.6, .07, STEEL, x, 0, 1); });
      // the raised strip along the ridge, louvres on its sides, cells on top
      { const z0 = 19, z1 = 57.5, h = .85, l = z1 - z0; for (const e of [-1, 1]) { const Y = v => 12.35 - v * .5 + h, P = [[e * 4, Y(4), z0], [e * 4, Y(4), z1], [0, Y(0), z1], [0, Y(0), z0]]; quad('metal', ...(e > 0 ? [P[1], P[0], P[3], P[2]] : P), 0x59686f); on(e * 3.95, 0, (z0 + z1) / 2, e * PI / 2, () => panels(-l / 2, l / 2, Y(4) - .72, .68, 0)); if (!far) for (let j = 1; j < 18; j++) { const z = z0 + j * l / 18, w = .04; quad('metal', ...(e > 0 ? [[4, Y(4) + .03, z + w], [4, Y(4) + .03, z - w], [0, Y(0) + .03, z - w], [0, Y(0) + .03, z + w]] : [[-4, Y(4) + .03, z - w], [-4, Y(4) + .03, z + w], [0, Y(0) + .03, z + w], [0, Y(0) + .03, z - w]]), 0x9fa9ab); } } for (const [z, s] of [[z1, 1], [z0, -1]]) on(0, 0, z, s > 0 ? 0 : PI, () => { tri('metal', [-4, 10.4, 0], [4, 10.4, 0], [0, 13.18, 0], STEEL); quad('metal', [-4, 10.4, 0], [0, 12.4, 0], [0, 13.2, 0], [-4, 11.2, 0], STEEL); quad('metal', [0, 12.4, 0], [4, 10.4, 0], [4, 11.2, 0], [0, 13.2, 0], STEEL); }); }
      // the long sides, nine bays each
      for (const e of [-1, 1]) on(e * W, 0, (24.9 + L) / 2, e * PI / 2, () => {
        const w = L - 24.9, n = 9, g = w / n, out = e > 0 ? -1 : 1, xs = u => out * (u - (24.9 + L) / 2); for (let b = 0; b < n; b++) lights(-w / 2 + (b + .5) * g, g - .3, 3.55, 3.05, 3, { lace: 1 }); for (let b = 0; b <= n; b++) { pillar(-w / 2 + b * g, 0, 7.05); palm(-w / 2 + b * g, 7.42, .42, .4); } bx('metal', w, .16, .2, RED, 0, 3.08, 0); cornice(-w / 2, w / 2, 7.1); quad('metal', [-w / 2, 0, -.3], [w / 2, 0, -.3], [w / 2, 7.2, -.3], [-w / 2, 7.2, -.3], DEEP);
        const [a, b] = [xs(57.5), xs(L)].sort((p, q) => p - q), [c, d] = [xs(26.6), xs(57.5)].sort((p, q) => p - q); panels(a, b, .85, 2.2, -.02); bx('ashlar', b - a, .85, .4, STONE, (a + b) / 2, 0, -.05); bx('metal', d - c, 3, 1.9, GREY, (c + d) / 2, 0, .95); const m = xs(54.6); panels(c, d, .08, 2.8, 1.92); bx('metal', 3.6, 2.75, .1, STEEL, m, 0, 1.96); quad('window', [m - 1.7, .05, 2.03], [m + 1.7, .05, 2.03], [m + 1.7, 2.6, 2.03], [m - 1.7, 2.6, 2.03], GLASS);
      });
    });

    // ---------- the drum with its forty lights, the iron crest and the lantern
    for (let i = 0; i < 8; i++) on(0, 0, 0, i * PI / 4, () => {
      const w = 22 * TAN; on(0, 0, 11, 0, () => { bx('metal', w, .8, .3, RED, 0, 13.7, 0); lights(0, w - .4, 14.95, 3.3, 5, { lace: 1 }); quad('metal', [-w / 2, 13.5, -.3], [w / 2, 13.5, -.3], [w / 2, 19.5, -.3], [-w / 2, 19.5, -.3], DEEP); cornice(-w / 2 - .05, w / 2 + .05, 18.95); });
      on(w / 2, 0, 11, PI / 8, () => pillar(0, 13.7, 19, .02, .17));
      const y = u => 24.72 - u * .5, a = 12, t = a * TAN, b = 3.1, q = b * TAN; tiled([-t, y(a), a], [t, y(a), a], [q, y(b), b], [-q, y(b), b]); quad('metal', [-t, y(a) - .12, a], [-t + .8, 19.3, 11], [t - .8, 19.3, 11], [t, y(a) - .12, a], DEEP); quad('metal', [-t, y(a) - .14, a + .01], [t, y(a) - .14, a + .01], [t, y(a) + .02, a + .01], [-t, y(a) + .02, a + .01], RED); if (!far) { const m = 8; for (let j = 0; j < m; j++) if (!mid) for (const o of [-.35, .35]) bx('metal', .1, .3, .75, RED, (j - m / 2 + .5) * t * 2 / m + o, 18.85, 11.5); }
      on(0, y(a), a - .06, 0, () => { flatCard(0, .02, t * 2, .62, 0, LACE); card([t, .02, -.01], [-t, .02, -.01], [-t, .64, -.01], [t, .64, -.01], LACE); bx('metal', t * 2, .05, .06, RED, 0, .62, 0); for (let j = 0; j < 20; j++) palm(-t + (j + .5) * t / 10, .66, 0, .3); });
      on(0, 0, 2.75, 0, () => { const l = 5.5 * TAN; quad('metal', [-l / 2, 22.6, 0], [l / 2, 22.6, 0], [l / 2, 25, 0], [-l / 2, 25, 0], RED); flatCard(0, 23.35, 1.25, 1.25, .03, ROSE); bx('metal', l + .1, .16, .3, RED, 0, 23.1, .06); bx('metal', l + .3, .2, .5, RED, 0, 24.85, .1); for (const x of [-.6, 0, .6]) palm(x, 25.05, .3, .45); }); on(2.75 * TAN, 0, 2.75, PI / 8, () => { bx('metal', .2, 2.4, .2, DEEP, 0, 22.6, 0); palm(0, 25.05, .25, .95); });
      { const l = 3 * TAN; tri('roof', [-l, 25.02, 3], [l, 25.02, 3], [0, 26.4, 0], 0x6b4a3f); }
    });
    turn('metal', [[.55, 26], [.4, 26.5], [.5, 26.7], [.2, 27], [.28, 27.2], [.07, 27.5], [.045, 29]], 8, RED); if (!far) ball('gold', .13, 0, 27.55, 0, GOLD, 8);
  });
  // ---------- stairs to the levels below, and the roofs of the Sunday market
  for (const r of STAIRS) { const t = turned(r); for (let i = 0; i < t.length; i++) { const p = t[i], q = t[(i + 1) % t.length]; front(p, q, [t.reduce((s, v) => s + v[0], 0) / 4, t.reduce((s, v) => s + v[1], 0) / 4], w => panels(-w / 2, w / 2, 0, 3, 0)); } const g = t.slice().reverse(); quad('metal', ...g.map(([x, z]) => [x, 3, z]).reverse(), GREY); }
  for (let i = 1; i < 8; i += 2) on(0, 0, 0, i * PI / 4, () => on(0, 0, 53.5, 0, () => { bx('metal', 40, .16, 5.6, GREY, 0, 2.8, 0); if (!far) for (let j = -3; j <= 3; j++) for (const z of [-2.2, 2.2]) bx('metal', .14, 2.8, .14, STEEL, j * 6.2, 0, z); }));

  // ---------- the drawn sheet: painted scrolls, louvres, pierced iron, rosette, arms of the city
  { const g = new THREE.BufferGeometry(); for (const [name, a, m] of [['position', T.p, 3], ['normal', T.n, 3], ['uv', T.u, 2], ['color', T.c, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, m)); extra.push(k.decal(g, 1024, 1024, paint, { rough: .55, key: 'sant-antoni-sheet' })); }
  function paint(q) {
    const N = 1024, box = ([a, b, c, d], f) => { q.save(); q.beginPath(); q.rect(a * N, (1 - d) * N, (c - a) * N, (d - b) * N); q.clip(); q.translate(a * N, (1 - d) * N); f((c - a) * N, (d - b) * N); q.restore(); }, fill = (c, ...r) => { q.fillStyle = c; q.fillRect(...r); }, arc = (x, y, r, a, b, c, w) => { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.arc(x, y, r, a, b); q.stroke(); }, dot = (x, y, r, c) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); }; fill('#8f3f3f', 0, 0, N, N);
    const Y = '#bf9354', R = '#7a3236', C = '#d8c08c';
    box(ORN, (w, h) => { fill(Y, 0, 0, w, h); fill(R, 0, 0, 10, h); fill(R, w - 10, 0, 10, h); for (let i = 0; i < 12; i++) { const y = (i + .5) * h / 12, e = i % 2 ? 1 : -1; arc(w / 2 + e * 14, y, 26, 0, 5, R, 9); arc(w / 2 - e * 20, y + 22, 13, 1, 6, R, 7); dot(w / 2 + e * 14, y, 9, C); dot(w / 2 - e * 26, y - 20, 6, R); } });
    box(LOUV, (w, h) => { fill('#5c605f', 0, 0, w, h); for (let i = 0; i < 26; i++) { const y = i * h / 26; fill('#c3c6c2', 0, y, w, h / 26 * .52); fill('#8d918e', 0, y + h / 26 * .52, w, h / 26 * .2); } fill('#a4a8a5', 0, 0, 6, h); fill('#a4a8a5', w - 6, 0, 6, h); });
    box(BAND, (w, h) => { fill(Y, 0, 0, w, h); fill(R, 0, 0, w, 9); fill(R, 0, h - 9, w, 9); for (let i = 0; i < 10; i++) { const x = (i + .5) * w / 10; arc(x, h * .62, 24, PI, TAU, R, 9); arc(x + 31, h * .4, 14, 0, PI, R, 7); dot(x, h * .62, 9, R); dot(x + 31, h * .72, 7, C); } });
    box(LACE, (w, h) => { fill('#3a1d1f', 0, 0, w, h); fill('#94433f', 0, 0, w, 14); fill('#94433f', 0, h - 14, w, 14); for (let i = 0; i < 12; i++) { const x = (i + .5) * w / 12; arc(x, h / 2, 24, 0, TAU, '#94433f', 9); arc(x + w / 24, h / 2, 15, 0, TAU, '#94433f', 7); dot(x, h / 2, 9, '#94433f'); } });
    box(ROSE, (w, h) => { q.save(); q.translate(w / 2, h / 2); q.scale(w / 246, h / 246); fill('#8f3f3f', -140, -140, 280, 280); dot(0, 0, 108, '#7c3034'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; dot(Math.cos(a) * 68, Math.sin(a) * 68, 25, '#23191a'); arc(Math.cos(a) * 68, Math.sin(a) * 68, 26, 0, TAU, '#a9544c', 5); } dot(0, 0, 22, '#23191a'); arc(0, 0, 106, 0, TAU, '#a9544c', 9); q.restore(); });
    box(ARMS, (w, h) => { fill('#d9b24a', 0, 0, w, h); for (let i = 0; i < 4; i++) fill('#a8332f', (i * 2 + 1) * w / 9, 0, w / 9, h); fill('#e8e2d2', 0, 0, w / 2, h / 2); fill('#a8332f', w * .19, 0, w * .12, h / 2); fill('#a8332f', 0, h * .19, w / 2, h * .12); fill('#e8e2d2', w / 2, h / 2, w / 2, h / 2); fill('#a8332f', w * .69, h / 2, w * .12, h / 2); fill('#a8332f', w / 2, h * .69, w / 2, h * .12); });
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
