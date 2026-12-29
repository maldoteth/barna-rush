// Casa Golferichs, "El Xalet", Joan Rubió i Bellver 1900-01: a villa of rubble, brick and terracotta tracery under roofs that reach far out, with its garden and gate on Gran Via.
// Walls, roofs, corner bay and gate measured in the laser scan of the ICGC (LiDAR Territorial, CC BY 4.0). Own frame: x runs along Gran Via to the north-east, z towards the street.
import * as M from '../monument.js';
const world = (x, z) => [(x + z) * Math.SQRT1_2, (z - x) * Math.SQRT1_2], RING = [world(-.2, 14.1), world(14.8, 14.1), world(14.8, -2.4), world(-2.4, -2.4), world(-2.4, 2.9), world(-.2, 2.9)];
const LAMPS = [[3, 18, 15], [11, 18, 15], [-6, 12, 14], [-6, 2, 14], [-14, 11, 12]].map(([x, z, r]) => [world(x, z)[0], .3, world(x, z)[1], r + 4]), RUBBLE = { course: .27, length: .4, joint: .022, relief: 1.7, vary: .55 };
export const meta = {
  id: 'casa_golferichs', name: 'Casa Golferichs',
  about: 'Neighbours fought for more than ten years to save this villa from demolition; today it is their civic centre.',
  kind: 'landmark',
  at: [41.38088, 2.15624],
  covers: [RING],
  solid: [RING, [world(-20, 14.2), world(-.2, 14.2), world(-.2, 13.7), world(-20, 13.7)]],
};

const RUB = 0x94806a, BRICK = 0x7d5a45, DARK = 0x5f4335, TERRA = 0xa65c3f, STONE = 0xc9bda6, PALE = 0xd2c8b6, WOOD = 0x4d3023, OAK = 0x8a4f2a, ROOF = 0x96604a, BLUE = 0x5a7fae, LEAF = 0x4c7a55, IRON = 0x232426, GLASS = 0x2a3236;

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
  const grow = (r, d) => r.map(([x, z], i) => { const [a, b] = r[(i + r.length - 1) % r.length], [c, e] = r[(i + 1) % r.length], l = Math.hypot(x - a, z - b), m = Math.hypot(c - x, e - z), n = [-(z - b) / l, (x - a) / l], o = [-(e - z) / m, (c - x) / m], q = d / (1 + n[0] * o[0] + n[1] * o[1]); return [x + (n[0] + o[0]) * q, z + (n[1] + o[1]) * q]; });
  const band = (slot, r, y, R, Y, hex) => r.forEach((p, i) => { const j = (i + 1) % r.length, q = r[j], P = R[i], Q = R[j]; quad(slot, [p[0], y, p[1]], [q[0], y, q[1]], [Q[0], Y, Q[1]], [P[0], Y, P[1]], hex); });
  const course = (r, y, h, d, hex = STONE) => { const o = grow(r, d); band('stone', r, y, o, y + h * .35, hex); band('stone', o, y + h * .35, o, y + h * .8, hex); band('stone', o, y + h * .8, r, y + h, hex); };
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
  /** a statue h metres tall, facing z; wings for angels. Many of them, so the coarser bodies */
  const figure = (h, x, y, z, hex = PALE, wings = false) => {
    if (far || mid && !wings) return bx('stone', h * .28, h, h * .25, hex, x, y, z);
    const n = Math.round((F[0] + x * 3 + F[1] + y + F[2] * 2) * 10), g = wings ? M.figure('angel', ['stand', 'offer', 'hold'][Math.abs(n) % 3], { h, level: mid || F[1] + y > 28 ? 1 : 2 }) : M.figure(['woman', 'veiled', 'apostle', 'bishop'][Math.abs(n) % 4], ['stand', 'hold', 'pray', 'offer'][Math.abs(n >> 2) % 4], { h, level: mid || F[1] + y > 20 ? 1 : 2 });
    for (const q of [g].flat(9)) { const N = q.attributes.normal.array, U = q.attributes.uv.array; for (let i = 0; i < N.length; i += 3) if (!(Math.hypot(N[i], N[i + 1], N[i + 2]) > .1)) { N[i] = N[i + 2] = 0; N[i + 1] = 1; } for (let i = 0; i < U.length; i++) if (!(Math.abs(U[i]) < 1e6)) U[i] = 0; } // the coarsest bodies have a few empty corners
    M.tint(g, hex); M.put(g, { at: [x, y, z] }); const [X, Y, Z, c, s] = F; M.put(g, { at: [X, Y, Z], rot: [0, Math.atan2(s, c), 0] }); (S['=stone'] ||= []).push(g);
  };
  const rect = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]], ring = (r, n = far ? 5 : 12) => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos(i / n * TAU), r * Math.sin(i / n * TAU)]);
  const wall = (pts, holes, hex = RUB, slot = 'ashlar', t = .45) => add(slot, k.plate(pts, far ? .05 : t, hex, far ? [] : holes).translate(0, 0, far ? 0 : -t / 2));
  /** glazed ceramic leaves set among the arches */
  const leaves = (x, y, z, s = .16) => { if (far || mid) return; for (let i = 0; i < 6; i++) { const a = i * 1.05 + x, X = x + Math.cos(a) * s * .5, Y = y + Math.sin(a) * s * .5; tri('plain', [X - s * .3, Y - s * .2, z], [X + s * .3, Y - s * .2, z], [X + Math.cos(a) * s * .5, Y + Math.sin(a) * s * .6, z + .07], LEAF, .8 + hash(i, x * 9 | 0) * .4); } };
  const slats = (x, y, w, h, z, hex = WOOD) => { if (far) return; bx('metal', w, h, .05, hex, x, y, z); if (!mid) for (let i = 1; i < h / .12; i++) bx('metal', w - .1, .025, .025, 0x6b4630, x, y + i * .12, z + .03); };
  const blockRow = (x0, x1, y, h, z, hex = BRICK) => { bx('brick', x1 - x0, h, .12, hex, (x0 + x1) / 2, y, z + .06); };
  /** n pointed lights under rolls of moulded brick, terracotta tracery in the heads, stone columns between them */
  const lights = (h, x, y, w, H, n = 1, o = {}) => {
    const g = w / n, a = g - .14, top = a * .866; for (let i = 0; i < n; i++) {
      const X = x + (i - (n - 1) / 2) * g, HH = o.tall && i === (n - 1) / 2 ? H + o.tall : H, S = HH - top; h.push(arch(a, HH, 'pointed').map(([p, q]) => [p + X, q + y])); pane(arch(a, HH, 'pointed'), X, y, -.34); for (let j = 0; j < 3; j++) strip('brick', line(a + j * .2, HH + j * .16, 'pointed'), .1, 0, .05 + j * .045, j % 2 ? DARK : BRICK, X, y);
      if (far) continue; bx('stone', a, .1, .14, TERRA, X, y + S - .06, -.2); if (!mid) { const r = a * .19; for (const [p, q] of [[0, .52], [-.23, .2], [.23, .2]]) strip('stone', ring(r), .06, -.28, -.1, TERRA, X + p * a, y + S + q * a + .04); strip('stone', line(a - .02, HH, 'pointed').slice(1, -1), -.09, -.28, -.08, TERRA, X, y); leaves(X, y + S + .1, 0, .2); }
      if (o.shut) slats(X, y, a, S - .08, -.24); else bars(a, S, X, y, -.28, 2, 3, WOOD); if (i) shaft(.085, S - .02, X - g / 2, y, .02);
    }
    if (o.sill !== 0) { blockRow(x - w / 2 - .25, x + w / 2 + .25, y - .16, .16, .06); if (o.rail) { blockRow(x - w / 2 - .1, x + w / 2 + .1, y - .85, .12, 0); if (!far && !mid) for (let i = 0; i < w / .2; i++) bx('brick', .1, .57, .1, BRICK, x - w / 2 + (i + .5) * .2, y - .73, .04); } }
  };
  /** openings under the eaves: plain pairs between brick piers, with a pierced parapet */
  const attic = (h, x0, x1, y, n, H = 1.6) => { const g = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * g; for (const e of [-1, 1]) { const X = x + e * g * .2; h.push(rect(X, y, g * .33, H)); pane(rect(0, 0, g * .33, H), X, y, -.3); bars(g * .33, H, X, y, -.26, 2, 2, WOOD); } blockRow(x - g * .4, x + g * .4, y + H, .14, 0); if (!far && !mid) for (let j = 0; j < 7; j++) bx('brick', .09, .5, .1, BRICK, x - g * .36 + j * g * .12, y - .6, .04); } for (let i = 0; i <= n; i++) bx('brick', .3, H + .95, .16, BRICK, x0 + i * g, y - .7, .08); blockRow(x0, x1, y - .14, .13, .02); blockRow(x0, x1, y - .8, .16, .04); };
  /** a roof with a wide eave: outline points and heights; tiles above, boards below, blue glazed edge */
  const plane = (a, b, c, d, t = .16) => { const lo = p => [p[0], p[1] - t, p[2]]; quad('roof', a, b, c, d, ROOF); quad('metal', lo(d), lo(c), lo(b), lo(a), WOOD); quad('plain', lo(a), lo(b), b, a, BLUE); if (far || mid) return; const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .24), mix = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u); for (let i = 0; i <= n; i++) { const p = mix(a, b, i / n), q = mix(d, c, i / n), w = mix(b, a, 0).map((v, j) => (v - a[j]) / n * .3), up = .09; const P = [p.map((v, j) => v - w[j]), [p[0], p[1] + up, p[2]], p.map((v, j) => v + w[j])], Q = [q.map((v, j) => v - w[j]), [q[0], q[1] + up, q[2]], q.map((v, j) => v + w[j])]; if (Math.hypot(...p.map((v, j) => v - q[j])) < .3) continue; quad('roof', P[0], P[1], Q[1], Q[0], ROOF, .82 + hash(i, a[0] * 7 | 0) * .3); quad('roof', P[1], P[2], Q[2], Q[1], ROOF, .82 + hash(i, a[2] * 7 | 0) * .3); } };
  /** timber bracket under an eave, reaching out along z */
  const bracket = (x, y, z, out = 1.2) => { if (far) return; bx('metal', .14, .2, out + .2, WOOD, x, y, z + out / 2); quad('metal', [x - .06, y - .9, z], [x + .06, y - .9, z], [x + .06, y, z + out * .8], [x - .06, y, z + out * .8], WOOD); quad('metal', [x + .06, y - .9, z], [x + .06, y - .7, z], [x + .06, y, z + out * .6], [x + .06, y, z + out * .8], WOOD); quad('metal', [x - .06, y - .7, z], [x - .06, y - .9, z], [x - .06, y, z + out * .8], [x - .06, y, z + out * .6], WOOD); };

  on(0, 0, 0, PI / 4, () => {
    // ---------- Gran Via
    on(0, 0, 14.1, 0, () => { const h = [];
      lights(h, 3, 1.55, 2, 3.3, 2, { shut: 1 }); lights(h, 7.6, 1.55, 2.75, 3.25, 3, { shut: 1 }); lights(h, 12.2, 1.5, 2.1, 3.2, 2, { shut: 1 }); lights(h, 4.35, 6.6, 1.05, 3.1, 1, { shut: 1, rail: 1 }); lights(h, 8.1, 6.5, 2, 2.95, 2, { shut: 1, rail: 1 }); lights(h, 5.2, 11.05, 3.3, 2.05, 3, { tall: .85, rail: 1 }); lights(h, .55, 11.6, .6, 1.5, 1, { sill: 0 }); lights(h, 1.75, 11.6, .6, 1.5, 1, { sill: 0 }); attic(h, 8.6, 11.3, 11.6, 1, 1.75);
      wall([[-.2, 0], [14.8, 0], [14.8, 9.6], [11.4, 9.6], [11.4, 14.5], [10.6, 14.6], [5.2, 17.55], [0, 14.5], [-.2, 14.4]], h); bx('stone', 15.1, 1.35, .16, 0xb9b8b4, 7.3, 0, .06); bx('ashlar', 15, 1.2, .4, RUB, 7.3, -1.2, -.2); blockRow(-.2, 14.8, 5.75, .14, 0); blockRow(3, 11.4, 10.05, .12, 0);
      for (const y of [1.4, 2.6, 3.8, 5, 7, 8.2, 9.4, 11, 12.2, 13.4]) for (const x of y > 9.4 ? [11.25] : [14.65]) bx('brick', .32, .62, .08, BRICK, x, y, .02);
      // the light bay with its own small roof at the far end
      on(13, 0, 0, 0, () => { bx('brick', 3.1, .9, .7, BRICK, 0, 6.05, .35); bx('stone', 3.3, .12, .85, STONE, 0, 5.95, .38); for (let i = 0; i < 4; i++) { bx('metal', .16, 2.25, .6, WOOD, -1.45 + i * .965, 6.95, .35); if (i < 3) { slats(-.97 + i * .965, 7, .42, 2, .55); quad('window', [-1.4 + i * .965, 7, .45], [-.5 + i * .965, 7, .45], [-.5 + i * .965, 9.1, .45], [-1.4 + i * .965, 9.1, .45], GLASS); } } bx('metal', 3.1, .25, .7, WOOD, 0, 9.1, .35); plane([-1.9, 9.6, 1.35], [1.8, 9.6, 1.35], [1.8, 11.3, -2.6], [-1.6, 11.3, -2.6]); for (const x of [-1.3, 0, 1.3]) bracket(x, 9.35, .65, .55); });
      for (const x of [2.2, 8.2]) { bracket(x, 14.35, 0, 1.3); } for (const x of [-.1, 11.2]) bracket(x, 14.2, 0, 1.3); bracket(5.2, 17.1, 0, 1.4);
    });
    // ---------- the garden side
    on(-.2, 0, 8.5, -PI / 2, () => { const h = []; // x runs from the back of the house to the street
      h.push(arch(1.7, 3).map(([a, b]) => [a - 3.4, b + .4])); pane(arch(1.7, 3), -3.4, .4, -.4, 0x1c1714); strip('stone', line(1.7, 3), .95, 0, .12, PALE, -3.4, .4); if (!far) { for (let j = 0; j < 3; j++) strip('brick', line(1.7, 3), .09, -.12, .14 + j * .02, DARK, -3.4, .4); for (let i = 1; i < 12; i++) { const a = i / 12 * PI, c = Math.cos(a), s = Math.sin(a); quad('stone', [-3.4 + c * .86 - s * .012, 2.55 + s * .86 + c * .012, .124], [-3.4 + c * .86 + s * .012, 2.55 + s * .86 - c * .012, .124], [-3.4 + c * 1.78 + s * .012, 2.55 + s * 1.78 - c * .012, .124], [-3.4 + c * 1.78 - s * .012, 2.55 + s * 1.78 + c * .012, .124], 0x8c8272); } } bx('stone', 3, .2, 1.2, STONE, -3.4, 0, .6); bx('stone', 2.4, .2, .8, STONE, -3.4, .2, .4);
      lights(h, .3, 1.5, 1.15, 2.9, 1); lights(h, 3.6, 1.5, 1.9, 2.9, 2); lights(h, -3.4, 6.6, 2.1, 3, 2, { shut: 1, rail: 1 }); lights(h, .2, 6.6, 1.05, 3, 1, { shut: 1, rail: 1 }); attic(h, -5.4, 5.2, 11.6, 5, 1.75);
      wall([[-5.6, 0], [5.6, 0], [5.6, 14.4], [-5.6, 14.4]], h); bx('ashlar', 11.2, 1.2, .4, RUB, 0, -1.2, -.2); blockRow(-5.6, 5.6, 5.75, .14, 0); for (let i = 0; i < 6; i++) bracket(-5 + i * 2, 14.2, 0, 1.3);
    });
    on(-2.4, 0, .25, -PI / 2, () => { const h = []; lights(h, 0, 1.6, 2.9, 3.1, 2); lights(h, .4, 6.6, 1.15, 3.3, 1, { rail: 1 }); h.push(rect(0, 11.8, 4.2, 1.75)); pane(rect(0, 0, 4.2, 1.75), 0, 11.8, -.3); bars(4.2, 1.75, 0, 11.8, -.26, 3, 1, WOOD); wall([[-2.65, 0], [2.65, 0], [2.65, 14.4], [0, 15.9], [-2.65, 14.4]], h); bx('ashlar', 5.3, 1.2, .4, RUB, 0, -1.2, -.2); blockRow(-2.65, 2.65, 5.75, .14, 0); blockRow(-2.65, 2.65, 10.6, .14, 0); blockRow(-2.65, 2.65, 11.6, .14, .02); if (!far && !mid) for (let i = 0; i < 20; i++) bx('brick', .1, .86, .1, BRICK, -2.5 + i * .263, 10.74, .04); for (const x of [-2.4, 0, 2.4]) bracket(x, x ? 14.2 : 15.6, 0, 1.2); });
    on(-1.3, 0, 2.9, 0, () => wall(rect(0, 0, 2.2, 14.4), [])); on(6.2, 0, -2.4, PI, () => { const h = []; for (const x of [-6, -2, 2, 6]) { lights(h, x, 1.6, 1.1, 2.9, 1, { shut: 1 }); lights(h, x, 6.6, 1.1, 2.9, 1, { shut: 1 }); } wall([[-8.6, 0], [8.6, 0], [8.6, 14.4], [-8.6, 14.4]], h); }); on(11.4, 0, 5.85, PI / 2, () => wall([[-8.25, 0], [8.25, 0], [8.25, 14.4], [-8.25, 14.4]], [], BRICK, 'brick')); on(14.8, 0, 5.85, PI / 2, () => wall(rect(0, 0, 16.5, 9.6), [], BRICK, 'brick'));

    // ---------- the glazed bay that hangs on the corner
    { const X = -1, Z = 14.9, sides_ = [[[-1, 13.05], -PI / 2, 3.7], [[1, 14.9], 0, 4]];
      const T = (y, d, hex, h) => { bx('stone', 4.2 + d * 2, h, 4 + d * 2, hex, X + 2, y, Z - 1.95); }; T(5.85, .1, STONE, .2); T(6.05, .03, STONE, .08); if (!far) for (let i = 0; i < 4; i++) { const f = i / 4; bx('stone', 4 - f * 1.6, .28, 3.8 - f * 1.6, i % 2 ? STONE : PALE, X + 2 + f * .82, 5.6 - i * .27, Z - 1.95 - f * .82); }
      for (const [[x, z], a, w] of sides_) on(x, 0, z, a, () => {
        for (const e of [-1.2, 0, 1.2]) for (let i = 0; i < 3; i++) if (!far) bx('stone', .26, .3, .75 - i * .2, PALE, e, 5.55 - i * .32, -.35 - i * .1);
        blockRow(-w / 2, w / 2, 6.1, .14, -.05); blockRow(-w / 2, w / 2, 6.82, .14, -.05); bx('brick', w, .6, .1, DARK, 0, 6.24, -.12); if (!far && !mid) for (let i = 0; i < w / .28; i++) { bx('brick', .11, .58, .12, BRICK, -w / 2 + (i + .5) * .28, 6.24, -.02); if (i % 2) bx('stone', .12, .4, .05, TERRA, -w / 2 + (i + 1) * .28, 6.32, -.04); }
        const n = 3, g = w / n; quad('window', [-w / 2, 6.95, -.16], [w / 2, 6.95, -.16], [w / 2, 9.7, -.16], [-w / 2, 9.7, -.16], GLASS); for (let i = 0; i < n; i++) { const c = -w / 2 + (i + .5) * g; bars(g - .2, 2.2, c, 6.95, -.12, 3, 4, WOOD); add('brick', k.plate([[c - g / 2, 9.15], [c + g / 2, 9.15], [c + g / 2, 9.7], [c, 11.15], [c - g / 2, 9.7]], .2, BRICK, far ? [] : [arch(g - .3, .75, 'segment').map(([p, q]) => [p + c, q + 9.16])]).translate(0, 0, -.1)); if (far) continue; for (let j = 0; j < 2; j++) strip('brick', line(g - .2 + j * .2, 1.35 + j * .17, 'pointed').slice(1, -1), .09, 0, .07 + j * .05, j ? DARK : BRICK, c, 9.15); for (const [p, q] of [[0, .36], [-.17, .12], [.17, .12]]) strip('stone', ring(.12), .05, .01, .09, TERRA, c + p, 9.95 + q); strip('stone', [[g / 2, 9.75], [0, 11.25]], .1, -.12, .16, TERRA, c); strip('stone', [[0, 11.25], [-g / 2, 9.75]], .1, -.12, .16, TERRA, c); leaves(c, 11.2, .08, .3); leaves(c - g * .3, 10.4, .12, .24); leaves(c + g * .3, 10.4, .12, .24); }
        for (let i = 0; i <= n; i++) shaft(.13, 2.25, -w / 2 + i * g, 6.95, .02); });
      bx('brick', 3.9, .5, 3.6, DARK, X + 2.05, 9.6, Z - 1.9); bx('stone', 3.9, .1, 3.6, TERRA, X + 2.05, 10.1, Z - 1.9); }

    // ---------- the roofs: steep in the middle, flattening out to the wide eaves
    { const E = [[-1.9, 14.3], [0, 14.6], [5.2, 17.8], [10.5, 14.75], [12.7, 14.35]], f = 15.6, b = 1; for (let i = 0; i < 2; i++) { const [p, q] = [E[i], E[i + 1]], r = i ? b : -3.7, s = i ? -3.7 : -3.7; plane([p[0], p[1], s], [p[0], p[1], f], [q[0], q[1], f], [q[0], q[1], i ? r : s]); const [u, v] = [E[4 - i], E[3 - i]]; plane([u[0], u[1], f], [u[0], u[1], s], [v[0], v[1], i ? r : s], [v[0], v[1], f]); }
      plane([10.5, 14.75, -3.7], [0, 14.6, -3.7], [5.2, 17.8, 1], [5.2, 17.8, 1]); if (!far) { for (const e of [0, 1]) { const P = e ? [[5.2, 17.8], [10.5, 14.75], [12.7, 14.35]] : [[-1.9, 14.3], [0, 14.6], [5.2, 17.8]]; strip('metal', P.slice().reverse().map(([x, y]) => [x, y - .3]), .2, 15.46, 15.6, WOOD); strip('plain', P.slice().reverse().map(([x, y]) => [x, y - .1]), .12, 15.5, 15.64, BLUE); } }
      const w = [[-3.8, 14.45], [.2, 16.2], [4, 14.45]]; plane([-3.8, w[2][1], w[2][0]], [1.8, w[2][1], w[2][0]], [2.7, 16.2, .2], [-3.8, 16.2, .2]); plane([1.8, w[0][1], w[0][0]], [-3.8, w[0][1], w[0][0]], [-3.8, 16.2, .2], [2.7, 16.2, .2]); on(-3.8, 0, .1, -PI / 2, () => { strip('metal', [[4, 14.15], [0, 15.9]], .22, -.1, .05, WOOD); strip('metal', [[0, 15.9], [-4, 14.15]], .22, -.1, .05, WOOD); strip('plain', [[4, 14.37], [0, 16.12]], .12, -.04, .09, BLUE); strip('plain', [[0, 16.12], [-4, 14.37]], .12, -.04, .09, BLUE); }); }

    // ---------- the gate under its own little roof, garden wall and wrought iron
    on(-4.35, 0, 13.9, 0, () => { for (const e of [-1, 1]) bx('brick', .62, 3.9, .7, BRICK, e * 1.2, 0, 0); if (!far) for (const s of [1, -1]) on(0, 0, s > 0 ? .35 : -.35, s > 0 ? 0 : PI, () => { add('brick', k.plate([[-1.5, 2.3], [1.5, 2.3], [1.5, 4], [0, 5.1], [-1.5, 4]], .2, BRICK, [arch(1.75, 1.75, 'pointed').map(([a, b]) => [a, b + 2.3])]).translate(0, 0, -.1)); for (let j = 0; j < 3; j++) strip('brick', line(1.75 + j * .2, 4.05 + j * .15, 'pointed'), .1, 0, .04 + j * .04, j % 2 ? DARK : BRICK); }); else bx('brick', 3, 1.7, .6, BRICK, 0, 2.6, 0);
      add('metal', k.plate(arch(1.75, 4.05, 'pointed'), .12, OAK)); if (!far) for (const s of [-1, 1]) { bx('metal', .05, 3.9, .16, WOOD, 0, 0, 0); for (const y of [.15, 1.5, 2]) bx('metal', .8, .09, .17, 0x74411f, s * .43, y, 0); for (let i = 0; i < 5; i++) { bx('metal', .02, 1.25, .16, WOOD, s * (.12 + i * .15), .25, 0); if (i < 4) quad('window', [s * (.18 + i * .16) - .035, 2.2, .075], [s * (.18 + i * .16) + .035, 2.2, .075], [s * (.18 + i * .16) + .035, 3.35 - i * .22, .075], [s * (.18 + i * .16) - .035, 3.35 - i * .22, .075], 0x1b1a18); } bx('metal', .34, .85, .2, IRON, .45, 1, .02); }
      plane([-2.75, 4.05, -1.15], [-2.75, 4.05, 1.15], [0, 5.6, 1.15], [0, 5.6, -1.15]); plane([2.75, 4.05, 1.15], [2.75, 4.05, -1.15], [0, 5.6, -1.15], [0, 5.6, 1.15]); for (const z of [-1.15, 1.1]) { strip('metal', [[2.75, 3.75], [0, 5.3]], .24, z - .02, z + .06, WOOD); strip('metal', [[0, 5.3], [-2.75, 3.75]], .24, z - .02, z + .06, WOOD); strip('plain', [[2.75, 3.98], [0, 5.52]], .1, z, z + .1, BLUE); strip('plain', [[0, 5.52], [-2.75, 3.98]], .1, z, z + .1, BLUE); } for (const x of [-1.9, 1.9]) bx('metal', .16, .2, 2.3, WOOD, x, 4.2, 0);
    });
    for (const [a, b] of [[-20, -5.9], [-2.85, -.2]]) { const w = b - a, c = (a + b) / 2; bx('ashlar', w, 2.75, .45, RUB, c, -1, 13.9); bx('brick', w, .16, .6, DARK, c, 1.75, 13.9); if (far) { bx('metal', w, 1.3, .04, 0x3c3d3f, c, 2.1, 13.95); continue; } for (const y of [2, 2.75, 3.25]) bx('metal', w, .05, .05, IRON, c, y, 13.95 + (y < 2.5 ? .16 : .05)); if (mid) continue; for (let i = 0, n = Math.round(w / .2); i < n; i++) { const x = a + (i + .5) * w / n, p = [[1.9, 13.95], [2.15, 14.14], [2.5, 14.1], [2.9, 13.98], [3.45, 13.96], [3.58, 14.06], [3.48, 14.14]]; for (let j = 0; j < p.length - 1; j++) { const [y, z] = p[j], [Y, Z] = p[j + 1]; quad('metal', [x - .018, y, z + .018], [x + .018, y, z + .018], [x + .018, Y, Z + .018], [x - .018, Y, Z + .018], IRON); quad('metal', [x + .018, y, z - .018], [x - .018, y, z - .018], [x - .018, Y, Z - .018], [x + .018, Y, Z - .018], IRON); quad('metal', [x + .018, y, z + .018], [x + .018, y, z - .018], [x + .018, Y, Z - .018], [x + .018, Y, Z + .018], IRON); } } }
  });
  // ---------- hand over to the masons' kit: stones that weather, with floodlight at night
  const flood = { color: 0xffd39a, power: .38, lamps: LAMPS }, look = { color: 0xffffff, flood }, KIND = { brick: ['brick', { ...look, color2: 0xdccfc4 }, 1], stone: ['montjuic', { ...look, color2: 0xe4d8c6 }, 0], ashlar: ['montjuic', { ...look, ...RUBBLE, color2: 0xe4d8c6 }, 1], roof: ['tile', { ...look, color2: 0xd8c4b8 }, 1], plain: ['ceramic', { ...look, color2: 0xe6e2da }, 0], gold: ['ceramic', { ...look, color2: 0xe6e2da }, 0], metal: ['iron', { ...look, color2: 0xd8b8a0 }, 0] }, lit = {};
  for (const slot in S) {
    if (slot[0] === '=') { mason.add(M.stone(KIND.stone[0], KIND.stone[1]), S[slot]); continue; }
    const name = slot.replace('+', ''); let list = S[slot]; if (!slot.endsWith('+')) { const g = new THREE.BufferGeometry(); for (const [a, key] of [['position', 'p'], ['normal', 'n'], ['color', 'c']]) g.setAttribute(a, new THREE.Float32BufferAttribute(S[slot][key], 3)); list = [g]; }
    if (!KIND[name]) { (lit[name] ||= []).push(...list); continue; }
    const [kind, o, blocks] = KIND[name]; for (const g of list) { const q = M.own(g, { blocks }); mason.add(M.stone(kind, o), mason.near && blocks && slot !== 'roof' ? M.fine(q, 1.7) : q); }
  }
  return { ...await mason.done(), parts: lit };
}
