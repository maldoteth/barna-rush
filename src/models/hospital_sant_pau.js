// Hospital de la Santa Creu i Sant Pau, the entrance pavilion, Lluís Domènech i Montaner 1905-10: two brick arms open to the city round a clock tower.
// Heights and outline measured in the laser scan of the ICGC (LiDAR Territorial, CC BY 4.0). y = 0 is the street at the gates; the front door lies 3.8 m higher.
import * as M from '../monument.js';
const X0 = 2.2, R2 = Math.SQRT1_2, both = l => [l, l.map(([x, z]) => [2 * X0 - x, z]).reverse()];
/** a place on the western arm: s metres along it towards the street corner, t metres out from the middle axis */
const arm = (s, t) => [-(s + t) * R2, (s - t) * R2];
const WING = [[-6.1, -36.5], [-8.5, -36.6], arm(2.8, 32), arm(2.8, 30.2), arm(13.7, 30.2), arm(13.7, 49.8), arm(2.8, 49.8), arm(2.8, 44.6), [-13.8, -49.4], [-6.1, -49.4]];
const MAIN = [[-5.8, -32.6], [10.2, -32.6], [10.2, -53.2], [-5.8, -53.2]];
/** the first pavilions of the garden lie to both sides of x = PX */
const PX = 2.3, PAV = [[-66.8, -82.2], [-36.4, -82.2], [-36.4, -85.6], [-22.4, -86], [-22.4, -75], [-20.8, -72], [-20.8, -67], [-24, -65.2], [-29, -65.6], [-31, -67.4], [-36.4, -67.4], [-36.4, -71.2], [-66.8, -71.2]], PAVS = [PAV, PAV.map(([x, z]) => [2 * PX - x, z]).reverse()];
const FENCE = [[-31, -11.4], [-9, 9.6], [-6, 10.2], [-6, 10.8], [-9.4, 10.6], [-31.4, -10.9]];
export const meta = {
  id: 'hospital_sant_pau', name: 'Hospital de Sant Pau',
  about: 'Domènech turned the whole hospital 45 degrees against the Eixample grid, to catch the sun and the wind from the sea.',
  kind: 'landmark',
  at: [41.4115, 2.1743],
  covers: [...both(WING), MAIN, ...PAVS],
  solid: [...both(WING), MAIN, ...PAVS, ...both(FENCE), ...both([[-6, 10], [-.4, 10], [-.4, 10.7], [-6, 10.7]])],
};

const BRICK = 0x94705a, DARK = 0x7c5a47, STONE = 0xc4b494, PALE = 0xd4c8ae, TILE = 0x9c6350, CREAM = 0xd2bc8c, PLINTH = 0xac9d80, GOLD = 0xb58f4c, IRON = 0x24262a, GLASS = 0x26343c, FRAME = 0x5a6c5c, BLUE = 0x5f86ac, GRASS = 0x62663f;
const DOOR = 3.8, EAVES = 22.9, MAIN_EAVES = 27.9, RIDGE = 32.5, TX = 2.25, TZ = -37.15;

export async function build(k, detail) {
  await M.figures(); const mason = M.mason(meta.id, detail);
  const { THREE, hash } = k, far = detail === 1, mid = detail === 2, S = {}, col = new THREE.Color(), PI = Math.PI, TAU = PI * 2;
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

  const rect4 = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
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
  /** a field of small glazed stones; f(u, v) gives the colour, u and v from 0 to 1 */
  const mosaic = (w, h, x, y, z, f, d = .16) => { if (mid) d *= 3; const nx = far ? 1 : Math.max(2, Math.round(w / d)), ny = far ? 1 : Math.max(2, Math.round(h / d)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = x - w / 2 + w * i / nx, b = a + w / nx, c = y + h * j / ny, e = c + h / ny, hex = f((i + .5) / nx, (j + .5) / ny); if (hex !== null) quad('plain', [a, c, z], [b, c, z], [b, e, z], [a, e, z], hex, .86 + hash(i + x * 7, j) * .2); } };

  /** arched windows of the ground floor: stone arch on little columns */
  const lowArch = (holes, x, w = 2.1, y = 6.3, h = 4.1) => { holes.push(arch(w, h).map(([a, b]) => [a + x, b + y])); strip('stone', line(w, h), .3, 0, .14, STONE, x, y); strip('stone', line(w + .6, h + .3), .12, 0, .24, PALE, x, y); pane(arch(w, h), x, y, -.42); bars(w - .06, h - w / 2, x, y, -.36, 2, 3); bx('stone', w + 1, .22, .4, STONE, x, y - .22, .1); };
  /** the windows of the main floor with their three-lobed head of white and blue glazed tiles */
  const shell = (holes, x, w = 2, y = 12.6) => {
    holes.push([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + 2.5], [x - w / 2, y + 2.5]]); pane([[-w / 2, 0], [w / 2, 0], [w / 2, 2.5], [-w / 2, 2.5]], x, y, -.4); bars(w, 2.5, x, y, -.34, 2, 2);
    bx('stone', w + .7, .24, .34, STONE, x, y - .24, .08); bx('stone', .16, 2.5, .3, STONE, x, y, -.1); for (const e of [-1, 1]) { bx('stone', .2, 2.7, .22, STONE, x + e * (w / 2 + .1), y, .06); turn('stone', [[.1, 0], [.12, .8], [.17, .9], [.02, 1.5]], 6, PALE, x + e * (w / 2 + .3), y + 2.5, .14); }
    const lobe = u => { const c = Math.abs(u - .5) * 2; return c < .42 ? .62 + .38 * Math.sqrt(Math.max(0, 1 - (c / .42) ** 2)) : .62 * Math.sqrt(Math.max(.02, 1 - ((c - .5) / .5) ** 2)); };
    mosaic(w + .3, 1.35, x, y + 2.55, .08, (u, v) => v > lobe(u) ? null : v > lobe(u) - .14 ? STONE : Math.hypot((u - .5) * 1.6, v - .42) < .2 ? BLUE : (Math.floor(u * 12) + Math.floor(v * 8)) % 3 ? 0xdfe2e0 : 0x9fb6cc, .2);
  };
  /** three small windows with pointed stone heads under the eaves */
  const three = (holes, x, y = 18.7) => { for (const i of [-1, 0, 1]) { const X = x + i * .8, p = arch(.56, 1.75, 'pointed', far ? 2 : 3); holes.push(p.map(([a, b]) => [a + X, b + y])); pane(p, X, y, -.36); strip('stone', [...p.slice(1), p[0]], .13, 0, .13, STONE, X, y); } if (!far) for (const i of [-1.5, -.5, .5, 1.5]) bx('stone', .13, 1.35, .16, PALE, x + i * .8, y, .1); bx('stone', 2.8, .2, .3, STONE, x, y - .2, .06); };
  /** a wall cut into one cell for each opening, so that the shade of a window stays at that window; only what can be seen from outside */
  const wall = (w, y0, y1, holes, hex = BRICK) => {
    if (far || mid) return quad('brick', [-w / 2, y0, 0], [w / 2, y0, 0], [w / 2, y1, 0], [-w / 2, y1, 0], hex);
    const split = (list, a, lo, hi) => { const L = list.map(h => [Math.min(...h.map(p => p[a])), Math.max(...h.map(p => p[a])), [h]]).sort((p, q) => p[0] - q[0]), G = []; for (const q of L) { const g = G.at(-1); if (g && q[0] < g[1] + .02) { g[1] = Math.max(g[1], q[1]); g[2].push(...q[2]); } else G.push(q); } return G.map((g, n) => [n ? (G[n - 1][1] + g[0]) / 2 : lo, n < G.length - 1 ? (g[1] + G[n + 1][0]) / 2 : hi, g[2]]); };
    if (!holes.length) return quad('brick', [-w / 2, y0, 0], [w / 2, y0, 0], [w / 2, y1, 0], [-w / 2, y1, 0], hex);
    for (const [b, t, row] of split(holes, 1, y0, y1)) for (const [l, r, cell] of split(row, 0, -w / 2, w / 2)) {
      const V = q => q.map(p => new THREE.Vector2(...p)), O = [[l, b], [r, b], [r, t], [l, t]], H = cell.map(h => THREE.ShapeUtils.area(V(h)) > 0 ? h.slice().reverse() : h), P = [O, ...H].flat();
      for (const [u, v, q] of THREE.ShapeUtils.triangulateShape(V(O), H.map(V))) { const c = (P[v][0] - P[u][0]) * (P[q][1] - P[u][1]) - (P[v][1] - P[u][1]) * (P[q][0] - P[u][0]) > 0; tri('brick', [...P[u], 0], [...P[c ? v : q], 0], [...P[c ? q : v], 0], hex); }
      for (const h of H) h.forEach((p, n) => { const q = h[(n + 1) % h.length]; quad('brick', [...p, 0], [...p, -.5], [...q, -.5], [...q, 0], hex); });
    }
  };
  /** corbel table under the eaves: brick teeth on a stone ledge */
  const teeth = (w, y) => { bx('stone', w, .2, .24, STONE, 0, y - 1.35, .04); bx('brick', w, .3, .5, DARK, 0, y - .35, .2); if (!far && !mid) for (let i = 0, n = Math.round(w / .74); i < n; i++) { const x = -w / 2 + (i + .5) * w / n; bx('brick', .24, .8, .34, i % 2 ? BRICK : DARK, x, y - 1.15, .16); bx('gold', .16, .16, .04, GOLD, x, y - .85, .35); } };

  // ---------- the two arms
  for (const e of [-1, 1]) {
    const at = p => e < 0 ? p : [2 * X0 - p[0], p[1]], q = (s, t) => at(arm(s, t)), mid = q(8, 40), core = q(-8, 38.3), hall = at([-9, -43]);
    const r = turned(WING.map(at)); band('ashlar', grow(r, .3), -1, grow(r, .3), 5.7, PLINTH); band('stone', grow(r, .3), 5.7, r, 6, STONE); course(r, 11.7, .32, .16);
    const long = (a, b, c, n) => front(a, b, c, w => { const h = [], g = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * g; for (const o of g > 5 ? [-1.35, 1.35] : [0]) lowArch(h, x + o); shell(h, x); three(h, x); if (!far && g > 5) for (const o of [0, g / 2]) mosaic(.7, .7, x + o, 10.4, .05, (u, v) => Math.abs(Math.hypot(u - .5, v - .5) - .33) < .14 ? PALE : null, .1); } wall(w, 5.9, EAVES, h); teeth(w, EAVES); });
    long(at([-8.5, -36.6]), q(2.8, 32), core, 4); long(q(2.8, 44.6), at([-13.8, -49.4]), core, 5); long(at([-6.1, -49.4]), at([-13.8, -49.4]), hall, 2); long(at([-6.1, -36.5]), at([-8.5, -36.6]), hall, 1);
    long(q(13.7, 30.2), q(13.7, 49.8), mid, 4); long(q(2.8, 44.6), q(2.8, 49.8), mid, 1); front(q(2.8, 30.2), q(2.8, 32), mid, w => wall(w, 5.9, EAVES, []));
    // the end gables: blind brick, the mosaic with the hospital's history under stone canopies, the tablet with the arms on top
    for (const [t, i] of [[30.2, 1], [49.8, -1]]) front(q(2.8, t), q(13.7, t), mid, w => {
      const h = []; for (const x of [-2.9, 2.9]) { lowArch(h, x, 1.7); shell(h, x, 1.7); } three(h, 0); wall(w, 5.9, EAVES, h);
      mosaic(3, 3.2, 0, 7, .07, (u, v) => { const m = Math.hypot((u - .5) * 1.3, v - .62); return v < .12 || v > .93 ? GOLD : m < .17 ? 0xc99a78 : m < .24 ? GOLD : v < .5 && Math.abs(u - .5) < .3 ? [0x8a4238, 0x4a6a8c, 0xc8bfa4][Math.floor(u * 9) % 3] : v > .55 ? 0xc9a94e : 0x6f8a5c; }, .15);
      strip('stone', line(3.2, 3.5, 'segment'), .22, 0, .4, STONE, 0, 6.9); for (const x of [-1.8, 1.8]) { shaft(.14, 3, x, 7, .3); turn('stone', [[.2, 0], [.24, .3], [.02, 1.2]], 6, PALE, x, 10, .3); }
      const y = 27.2, a = w / 2 + .15, z = -.5, out = [[-a, EAVES], [a, EAVES], [a, EAVES + .7], [2, y - .7], [1.2, y], [-1.2, y], [-2, y - .7], [-a, EAVES + .7]];
      add('brick', k.plate([[-a, EAVES - .05], ...out.slice(1)], .6, BRICK).translate(0, 0, -.3)); add('stone', k.plate([[-1.15, y - 1.6], [1.15, y - 1.6], [1.15, y + 1.5], [-1.15, y + 1.5]], .8, STONE, [], .06).translate(0, 0, -.15));
      strip('stone', [[a, EAVES + .65], [2, y - .75], [1.15, y]], .28, z, .3, PALE); strip('stone', [[-1.15, y], [-2, y - .75], [-a, EAVES + .65]], .28, z, .3, PALE);
      if (!far) { mosaic(1.7, 2.1, 0, y - 1.2, .27, (u, v) => { const c = Math.abs(u - .5) * 2, s = v < .5 ? Math.sqrt(v / .5) * .85 : .85; return c > s ? null : v > .78 ? GOLD : Math.floor(u * 7) % 2 ? 0xb79a5c : 0x9d8a66; }, .1); }
      void i;
    });
    // roofs: tiles, a lit step, the pale top with its skylights
    const path = [at([-6.1, -43]), at([-11.15, -43]), q(3, 38.3)], roof = (pts, prof) => {
      const nor = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], f = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; }, n = i ? f(a, p) : f(p, b), m = i < pts.length - 1 ? f(p, b) : n, d = 1 + n[0] * m[0] + n[1] * m[1]; return [(n[0] + m[0]) / d, (n[1] + m[1]) / d]; });
      for (let i = 0; i < pts.length - 1; i++) for (const w of [-1, 1]) for (let j = 0; j < prof.length - 1; j++) { const [d, y, slot, hex] = prof[j], [D, Y] = prof[j + 1], P = (g, v, h) => [pts[g][0] + nor[g][0] * v * w, h, pts[g][1] + nor[g][1] * v * w], c = [P(i, d, y), P(i + 1, d, y), P(i + 1, D, Y), P(i, D, Y)]; quad(slot, ...(w < 0 ? c.slice().reverse() : c), hex); }
    };
    const PROF = [[6.45, EAVES - .1, 'stone', STONE], [6.95, EAVES, 'roof', TILE], [2.85, 24.85, 'stone', PALE], [2.85, 25.05, 'window', GLASS], [2.75, 25.75, 'gold', GOLD], [3, 25.85, 'roof', CREAM], [0, 27.15, 'roof', CREAM]];
    roof(path, PROF); roof([q(8.25, 30.6), q(8.25, 49.5)], PROF.map(([d, ...o]) => [d < 6 ? d : d - .95, ...o]));
    const pot = (p, y = 26.62) => { turn('brick', [[.42, 0], [.42, 1.1]], 6, DARK, p[0], y, p[1]); turn('gold', [[.5, 1.1], [.5, 1.3], [.36, 1.6], [.46, 1.7], [0, 1.7]], 6, GOLD, p[0], y, p[1]); };
    for (const p of [[-7.9, -43.2], [-13.7, -40.6], [-18.7, -35.7], [-23.3, -31], [-28, -26.3], [-29.2, -17.8], [-33.6, -22.4], [-38.2, -26.9]]) pot(at(p));
    if (!far) for (let s = -15; s < 2; s += 2.9) { for (const d of [-1.5, 1.5]) { const p = q(s, 38.3 + d); front(q(s - .8, 38.3 + d), q(s + .8, 38.3 + d), q(s, 38.3), w => { const y = 26.56; quad('window', [-w / 2, y - .42, .8], [w / 2, y - .42, .8], [w / 2, y + .32, -.9], [-w / 2, y + .32, -.9], 0x33434d); }); void p; } for (const d of [-2.95, 2.95]) { const p = q(s, 38.3 + d); turn('brick', [[.2, 0], [.2, 1.3], [.27, 1.4], [0, 1.5]], 4, BRICK, p[0], 24.75, p[1]); } }
  }

  // ---------- the middle: foot, back and flanks, then the front with its three bays
  const m = turned(MAIN), [x0, x1, z0, z1] = [-5.8, 10.2, -53.2, -32.6]; band('ashlar', grow(m, .25), -1, grow(m, .25), DOOR, PLINTH);
  for (const [a, b] of [[[x0, z0], [x0, z1]], [[x1, z0], [x1, z1]]]) front(a, b, [X0, -43], w => { wall(w, DOOR, MAIN_EAVES, []); on(0, 0, 0, 0, () => teeth(w, MAIN_EAVES)); });
  front([x0, z0], [x1, z0], [X0, -43], w => { const h = []; for (const x of [-5, 0, 5]) { lowArch(h, x, 2.6, DOOR + .2, 5.4); h.push(arch(2.4, 4).map(([a, b]) => [a + x, b + 13])); pane(arch(2.4, 4), x, 13, -.4); bars(2.3, 2.8, x, 13, -.34, 3, 3); strip('stone', line(2.4, 4), .3, 0, .16, STONE, x, 13); three(h, x, 21); } wall(w, DOOR, MAIN_EAVES, h); bx('stone', w, .4, .4, STONE, 0, 11.6, .1); tri('brick', [-w / 2, MAIN_EAVES, 0], [w / 2, MAIN_EAVES, 0], [0, RIDGE, 0], BRICK); });
  quad('roof', [x1 + .5, MAIN_EAVES - .2, z1 + .35], [x1 + .5, MAIN_EAVES - .2, z0 - .35], [X0, RIDGE + .12, z0 - .35], [X0, RIDGE + .12, z1 + .35], TILE); quad('roof', [x0 - .5, MAIN_EAVES - .2, z0 - .35], [x0 - .5, MAIN_EAVES - .2, z1 + .35], [X0, RIDGE + .12, z1 + .35], [X0, RIDGE + .12, z0 - .35], TILE);

  on(X0, 0, z1, 0, () => {
    const h = [], hole = (p, x, y) => h.push(p.map(([a, b]) => [a + x, b + y]));
    for (const [x, w, d] of [[0, 4.2, 6.6], [-5.35, 2.7, 5.7], [5.35, 2.7, 5.7]]) {
      // porch arch, three rolls deep, on clustered columns
      hole(arch(w, d), x, DOOR + .02); pane(arch(w, d), x, DOOR + .02, -.46, 0x1c262c); bars(w, d - w / 2, x, DOOR + .02, -.4, x ? 2 : 4, 2, IRON);
      for (let i = 0; i < 3; i++) { strip('stone', line(w + i * .36, d + i * .18), .18, 0, .2 + i * .22, i % 2 ? PALE : STONE, x, DOOR); if (!far) for (const e of [-1, 1]) shaft(.1, 3.2, x + e * (w / 2 + .1 + i * .19), DOOR, .28 + i * .22); }
      // tracery of the main floor: lights with round heads, trefoils above
      const n = x ? 2 : 4, W = x ? 2.3 : 3.9, H = 4.3; hole(arch(W, H), x, 12.9); pane(arch(W, H), x, 12.9, -.44, 0x2e4a5a); for (const g of [0, 1]) strip('stone', line(W + g * .5, H + g * .25), .25, 0, .16 + g * .14, g ? PALE : STONE, x, 12.9);
      if (!far) { const g = W / n; for (let i = 0; i < n; i++) { const X = x - W / 2 + (i + .5) * g; strip('stone', line(g - .16, 2.6), .1, -.36, -.12, PALE, X, 12.9); if (i) shaft(.08, 2.1, x - W / 2 + i * g, 12.9, -.2); } for (let i = 0; i < n - 1; i += 2) { const X = x - W / 2 + (i + 1) * g; for (let a = 0; a < 3; a++) { const b = a * TAU / 3 + PI / 2, o = Array.from({ length: 9 }, (_, j) => [.2 * Math.cos(j / 8 * TAU), .2 * Math.sin(j / 8 * TAU)]); strip('stone', o, .08, -.34, -.12, PALE, X + Math.cos(b) * .25, 16 + Math.sin(b) * .25); } } }
      // upper windows
      const uy = x ? 22.9 : 25.2, uw = x ? 2.6 : 4.2, uh = x ? 3.5 : 3.6; hole(arch(uw, uh), x, uy); pane(arch(uw, uh), x, uy, -.44, 0x2e4a5a); bars(uw, uh - uw / 2, x, uy, -.38, x ? 4 : 7, 2); if (!far) for (let i = 1; i < (x ? 4 : 7); i++) { const X = -uw / 2 + uw * i / (x ? 4 : 7); bx('metal', .06, Math.sqrt(Math.max(.01, uw * uw / 4 - X * X)), .06, FRAME, x + X, uy + uh - uw / 2, -.38); }
      strip('stone', line(uw, uh), .22, 0, .14, STONE, x, uy); strip('stone', line(uw + .44, uh + .22), .2, 0, .3, PALE, x, uy);
    }
    add('brick', k.plate([[-8, DOOR], [8, DOOR], [8, MAIN_EAVES], [0, RIDGE], [-8, MAIN_EAVES]], .5, BRICK, far || mid ? [] : h).translate(0, 0, -.25));
    // balcony over the porch
    bx('stone', 16.2, .35, 1.3, STONE, 0, 11.2, .5); bx('stone', 16.2, .16, .28, PALE, 0, 12.4, 1); if (!far) for (let i = 0; i < 46; i++) bx('stone', .12, .85, .14, PALE, -7.9 + i * .351, 11.55, 1);
    // saints and virtues on gold, the arms of the hospital between two winged healers
    for (const x of [-5.35, 5.35]) { mosaic(3.3, 3.3, x, 18.95, .04, (u, v) => (Math.floor(u * 20) + Math.floor(v * 20)) % 5 ? 0xd2a648 : 0xb98a34, .2); for (const i of [-1.1, 0, 1.1]) { figure(2.5, x + i, 19.1, .3); bx('stone', .8, .2, .6, STONE, x + i, 21.9, .25); turn('stone', [[.36, 0], [.3, .25], [.02, .7]], 6, PALE, x + i, 22.1, .28); } bx('stone', 3.5, .25, .6, STONE, x, 18.7, .25); }
    mosaic(4, 4, 0, 19.1, .05, (u, v) => Math.hypot(u - .5, v - .5) > .5 ? null : hash(Math.floor(u * 25), Math.floor(v * 25)) > .86 ? GOLD : 0x46688e, .2); strip('stone', Array.from({ length: far ? 9 : 25 }, (_, i, n = far ? 8 : 24) => [2 * Math.cos(i / n * TAU), 2 * Math.sin(i / n * TAU)]), .3, 0, .34, PALE, 0, 21.1);
    add('stone', k.plate([[-.85, 20.7], [0, 19.5], [.85, 20.7], [.85, 22.2], [-.85, 22.2]], .3, 0xc9ab66, [], .05).translate(0, 0, .25)); if (!far) for (const i of [-.5, 0, .5]) bx('gold', .16, 1.4, .08, GOLD, i, 20.7, .42); for (const i of [-.6, -.2, .2, .6]) bx('gold', .2, .45, .3, GOLD, i, 22.25, .25); figure(2.5, -1.35, 19.6, .35, PALE, true); figure(2.5, 1.35, 19.6, .35, PALE, true);
    bx('stone', 4.8, .2, .5, STONE, 0, 24.9, .2); bx('stone', 4.8, .12, .2, PALE, 0, 24.65, .4); if (!far) for (let i = 0; i < 12; i++) bx('stone', .14, .85, .12, PALE, -2.1 + i * .382, 23.75, .3); bx('stone', 4.8, .18, .5, STONE, 0, 23.55, .2); bx('stone', 16, .3, .36, STONE, 0, 18.35, .1);
    // piers with figures under canopies
    for (const x of [-7.65, -3.2, 3.2, 7.65]) {
      const top = Math.abs(x) > 5 ? MAIN_EAVES : 30.6; bx('brick', .9, top - 18.6, .5, BRICK, x, 18.6, .2); bx('stone', 1, 3.4, .9, STONE, x, DOOR, .4); shaft(.26, 3.1, x, 7.2, .75); figure(1.9, x, 10.35, .8); turn('stone', [[.46, 0], [.4, .3], [.12, 1], [.02, 1.5]], 6, PALE, x, 12.45, .8);
      bx('brick', .7, 5.6, .3, BRICK, x, 12.9, .12); figure(1.9, x, 22.3, .75); bx('stone', .8, .35, .9, STONE, x, 21.95, .5); turn('stone', [[.45, 0], [.38, .3], [.1, 1], [.02, 1.6]], 6, PALE, x, 24.5, .7);
    }
    // stepped teeth up the gable, stone coping
    for (const e of [-1, 1]) { strip('stone', e > 0 ? [[8.3, MAIN_EAVES - .3], [0, RIDGE]] : [[0, RIDGE], [-8.3, MAIN_EAVES - .3]], .25, -.4, .5, STONE); if (!far) for (let i = 1; i < 16; i++) { const f = i / 16; bx('brick', .24, .7, .3, i % 2 ? DARK : BRICK, e * 8 * (1 - f), MAIN_EAVES - .95 + (RIDGE - MAIN_EAVES) * f, .15); bx('gold', .16, .16, .04, GOLD, e * 8 * (1 - f), MAIN_EAVES - .7 + (RIDGE - MAIN_EAVES) * f, .32); } }
  });
  // the four brick chimneys with their gold crowns
  for (const z of [-43.8, -48.4]) turn('gold', [[.5, 32], [.5, 33.3], [.62, 33.4], [.4, 33.9], [0, 33.9]], 6, GOLD, X0, 0, z); bx('stone', .9, .3, .3, STONE, X0, 34.2, -52.9); bx('stone', .3, 2.4, .3, STONE, X0, 32.5, -52.9);
  for (const x of [-5.1, 9.55]) for (const z of [-33.15, -40.1]) { turn('brick', [[flat(.45, 4), 26.5], [flat(.45, 4), 30.9]], 4, BRICK, x, 0, z); turn('gold', [[flat(.5, 4), 30.9], [flat(.55, 4), 31.1], [flat(.55, 4), 32], [flat(.42, 4), 32.1], [0, 32.1]], 4, CREAM, x, 0, z); if (!far) for (const a of [-1, 0, 1]) for (const b of [-1, 1]) turn('gold', [[.05, 0], [.05, .7], [.1, .8], [0, .95]], 4, GOLD, x + a * .35, 32, z + b * .35); }

  // ---------- the clock tower
  on(TX, 0, TZ, 0, () => {
    const box = (r, y, h, hex = BRICK, slot = 'brick') => turn(slot, [[flat(r, 4), y], [flat(r, 4), y + h]], 4, hex), ledge = (r, y, h, d, n = 4) => turn('stone', [[flat(r, n), y], [flat(r + d, n), y + h * .35], [flat(r + d, n), y + h * .8], [flat(r, n), y + h]], n, STONE);
    box(3.4, 26, 7.5); ledge(3.4, 33.2, .55, .22); for (let f = 0; f < 4; f++) on(0, 0, 0, f * PI / 2, () => {
      // the bell floor: seven narrow arches between brick corners
      const h = []; for (let i = -3; i <= 3; i++) { const p = arch(.55, 2.7, 'round', far ? 3 : 6); h.push(p.map(([a, b]) => [a + i * .72, b + 34.1])); if (!far) { strip('stone', line(.55, 2.7), .08, 0, .08, PALE, i * .72, 34.1); } }
      if (!far) for (let i = -3; i < 3; i++) shaft(.08, 2.3, (i + .5) * .72, 34.1, 3.44); on(0, 0, 3.4, 0, () => wall(6.8, 33.7, 37.4, h)); if (!far) for (let i = 0; i < 13; i++) bx('gold', .22, .3, .12, i % 2 ? GOLD : CREAM, -3.1 + i * .517, 37.05, 3.45); for (let i = 0; i < 9; i++) if (!far) bx('stone', .2, .5, .3, STONE, -3.2 + i * .8, 32.75, 3.5);
      // open gable of stone over the bells
      strip('stone', [[3, 38.6], [0, 41.2]], .32, 2.5, 2.9, PALE); strip('stone', [[0, 41.2], [-3, 38.6]], .32, 2.5, 2.9, PALE); strip('stone', line(4.4, 2.6), .25, 2.6, 2.85, STONE, 0, 38); for (const x of [-.55, .55]) shaft(.13, 2.6, x, 38, 2.6); bx('stone', 5.4, .2, .3, STONE, 0, 40, 2.6);
      const v = [[2.9, 38.1, 2.9], [1.45, 42.8, 1.45], [.6, 42.8, 1.45], [2.3, 38.1, 2.9]]; quad('stone', v[3], v[0], v[1], v[2], STONE); quad('stone', [-2.9, 38.1, 2.9], [-2.3, 38.1, 2.9], [-.6, 42.8, 1.45], [-1.45, 42.8, 1.45], STONE);
      // corner canopy with its figure
      on(3.25, 38, 3.25, PI / 4, () => { turn('stone', [[.55, 0], [.55, .35], [.4, .5]], 8, STONE); figure(1.7, 0, .5, .1); turn('stone', [[.5, 2.2], [.62, 2.4], [.55, 3.1], [.62, 3.2], [0, 3.2]], 8, PALE); for (const x of [-.4, .4]) { shaft(.07, 1.8, x, .45, -.1); turn('stone', [[.12, 3.2], [.02, 3.75]], 4, PALE, x); } });
    });
    for (let i = 0; i < 4; i++) figure(i ? 0 : 3, 0, 32.7, i ? 0 : 3.9, PALE, true); ledge(3.4, 37.45, .6, .3); box(3.3, 37.9, .1, STONE, 'stone'); quad('stone', [-3.3, 38, 3.3], [3.3, 38, 3.3], [3.3, 38, -3.3], [-3.3, 38, -3.3], STONE);
    // the lantern: four dials, slender piers above, the needle
    turn('brick', [[flat(1.35, 8), 41.6], [flat(1.35, 8), 46.2]], 8, 0xa08468); ledge(1.35, 42.8, .35, .18, 8); ledge(1.35, 46.1, .4, .2, 8);
    for (let f = 0; f < 4; f++) on(0, 0, 0, f * PI / 2, () => {
      const n = far ? 10 : 28, ring = r => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos(i / n * TAU), r * Math.sin(i / n * TAU)]), y = 44.6, z = 1.52; ring(1).slice(0, n).forEach((p, i, l) => { const q = l[(i + 1) % n]; tri('glow', [0, y, z], [p[0], y + p[1], z], [q[0], y + q[1], z], 0xe8e6da); }); strip('stone', ring(1), .22, 1.3, 1.7, PALE, 0, y);
      if (!far) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; tri('metal', [.68 * Math.cos(a) , y + .68 * Math.sin(a), z + .02], [.92 * Math.cos(a - .05), y + .92 * Math.sin(a - .05), z + .02], [.92 * Math.cos(a + .05), y + .92 * Math.sin(a + .05), z + .02], 0x2c4a78); } tri('metal', [-.05, y, z + .03], [.05, y, z + .03], [.42, y + .34, z + .03], IRON); tri('metal', [-.04, y + .02, z + .04], [0, y - .04, z + .04], [-.62, y + .5, z + .04], IRON); tri('metal', [0, y - .04, z + .04], [.04, y + .02, z + .04], [-.62, y + .5, z + .04], IRON); }
    });
    turn('stone', [[flat(.95, 8), 46.3], [flat(.9, 8), 49.4]], 8, 0xa8977a); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, r = flat(1.35, 8); shaft(.15, 2.9, r * Math.sin(a), 46.4, r * Math.cos(a)); turn('stone', [[.16, 0], [.02, .75]], 4, PALE, r * Math.sin(a), 49.6, r * Math.cos(a)); }
    ledge(1.35, 49.2, .4, .15, 8); turn('stone', [[flat(1.4, 8), 49.55], [flat(.6, 8), 49.7]], 8, STONE); turn('stone', [[.36, 49.6], [.34, 52]], 6, 0xa8977a);
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; shaft(.09, 2.4, .62 * Math.sin(a), 49.65, .62 * Math.cos(a)); shaft(.06, 2.2, .4 * Math.sin(a), 52.4, .4 * Math.cos(a)); } ledge(.62, 51.95, .45, .2, 8); turn('stone', [[.26, 52.3], [.24, 54.5]], 6, 0xa8977a);
    turn('gold', [[.42, 54.5], [.5, 54.7], [.4, 55]], 8, GOLD); turn('stone', [[.34, 55], [.24, 56.6], [.27, 56.7], [.15, 57.9]], 8, PALE); turn('metal', [[.04, 57.9], [.42, 58.2], [.05, 58.45], [.035, 61.1]], 6, IRON); for (const d of [.75, -.75]) bx('metal', .06, .5, .06, IRON, d, 60, 0); bx('metal', 1.5, .07, .07, IRON, 0, 60.2, 0); bx('metal', .4, .06, .06, IRON, 0, 61, 0);
    for (const e of [0, PI]) on(0, 60.25, 0, e, () => { for (let i = 0; i < 12; i++) { const r = i % 2 ? .3 : .44, q = i % 2 ? .44 : .3, a = i / 12 * TAU, b = (i + 1) / 12 * TAU; tri('gold', [0, 0, .12], [r * Math.cos(a), r * Math.sin(a), .03], [q * Math.cos(b), q * Math.sin(b), .03], GOLD); } });
  });

  // ---------- the forecourt: lawns rising to the arms, the wide stairs
  const lift = z => { const f = Math.min(1, Math.max(0, (-2 - z) / 24)); return DOOR * f * f * (3 - 2 * f) + .06; }, edge = z => z < -11.7 ? -43.2 - z : -8 - (10 - z) * 1.06;
  for (const e of [-1, 1]) for (let z = 6; z > -36; z -= 2) { const p = (x, Z) => [e < 0 ? x : 2 * X0 - x, lift(Z), Z], a = [p(edge(z), z), p(-5.6, z), p(-5.6, z - 2), p(Math.min(-5.6, edge(z - 2)), z - 2)]; quad('stone', ...(e < 0 ? a : a.reverse()), z > -4 ? 0xb4ab98 : GRASS); }
  for (let i = 0, n = 22; i < n; i++) bx('stone', 15, .19, 7.6 - i * .02 + (n - i) * .35, 0xb9b2a2, X0, (DOOR / n) * i - .02, -29.2 + (n - i) * .35 / 2); bx('stone', 15, .2, 4, 0xb9b2a2, X0, DOOR - .2, -30.8);
  // two date palms
  for (const x of [-10.2, 14.4]) on(x, lift(-20), -20, 0, () => { turn('stone', [[.42, 0], [.34, 1], [.3, 11.5], [.45, 12]], 8, 0x6d5c48); for (let i = 0, n = far ? 9 : 34; i < n; i++) on(0, 12, 0, i * 2.4, () => { const up = 1.6 - (i % 7) * .42; let o = [0, 0]; for (let j = 1; j <= 5; j++) { const f = j / 5, q = [3.4 * f, up * f * 2.2 - 2.6 * f * f], w = .42 * Math.sin(Math.min(1, f * 1.05) * PI) + .1, v = .42 * Math.sin((f - .2) * PI) + .1; for (const s of [-1, 1]) { const a = [0, o[1], o[0]], b = [0, q[1], q[0]], c = [s * w, q[1] - .25, q[0]], d = [s * v, o[1] - .25, o[0]]; quad('stone', ...(s > 0 ? [a, d, c, b] : [a, b, c, d]), i % 3 ? 0x5a6c3c : 0x6d7a45); } o = q; } }); });

  // ---------- the gates: two round brick towers, pairs of columns, iron between them
  const twin = (x, z, h = 5.4) => { bx('stone', 2, .9, 1.5, PLINTH, x, -.3, z); for (const d of [-.6, .6]) turn('brick', [[.36, .6], [.36, h - 1.6]], 10, BRICK, x + d, 0, z); bx('stone', 2.1, .3, 1.3, STONE, x, h - 1.65, z); turn('brick', [[1, h - 1.4], [.7, h - .4]], 4, BRICK, x, 0, z); add('stone', k.plate([[0, -.6], [.6, 0], [0, .6], [-.6, 0]], .3, PALE, [], .04).translate(x, h - .9, z + .75)); turn('stone', [[.7, h - .4], [1, h - .1], [.9, h + .1], [.3, h + .15], [.36, h + .6], [0, h + .95]], 8, STONE, x, 0, z); };
  const rail = (a, b, h = 2.9) => front(a, b, [X0, -20], w => { bx('stone', w, .55, .5, PLINTH, 0, -.3, 0); for (const y of [.5, h - .5]) bx('metal', w, .07, .06, IRON, 0, y, 0); if (far) return; for (let i = 0, n = Math.round(w / .3); i < n; i++) { const x = -w / 2 + (i + .5) * w / n; bx('metal', .035, h - (i % 2 ? .35 : 0), .035, IRON, x, .2, 0); tri('metal', [x - .06, h + (i % 2 ? -.15 : .2), 0], [x + .06, h + (i % 2 ? -.15 : .2), 0], [x, h + (i % 2 ? .1 : .5), 0], IRON); } });
  /** a leaf of the gate, its curves swinging down to the middle */
  const leaf = (x, w, z) => on(x, 0, z, 0, () => { bx('metal', w, .5, .05, IRON, 0, .15, 0); if (far) return; for (let i = 0; i <= 22; i++) { const u = i / 11 - 1, h = 2.2 + .9 * u * u; bx('metal', .035, h, .035, IRON, u * w / 2, .2, 0); ball('metal', .07, u * w / 2, h + .25, 0, IRON, 4); } for (const e of [-1, 1]) for (const [r, y] of [[.9, .7], [.6, 1.2], [.35, 1.8]]) { const p = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI * 1.5, q = r * w / 4 * (1 - i / 20); return [e * (w / 4 - q * Math.cos(a)), y + q * Math.sin(a) * .8]; }); strip('metal', p, .05, -.04, .05, IRON); } });
  for (const e of [-1, 1]) {
    const at = x => e < 0 ? x : 2 * X0 - x; twin(at(-1.4), 10.3); leaf(at(-4.05), 3.3, 10.3);
    const p = at(-7.8), z = 10.6; turn('stone', [[1.75, -.4], [1.75, .5], [1.5, .8], [1.42, 1]], 24, PLINTH, p, 0, z); turn('brick', [[1.38, 1], [1.38, 4.1]], 24, BRICK, p, 0, z); turn('stone', [[1.4, 1.35], [1.5, 1.45], [1.5, 1.8], [1.4, 1.9]], 24, 0xc8a767, p, 0, z); turn('stone', [[1.4, 4.1], [1.46, 4.5], [1.78, 4.75], [1.72, 5], [1.2, 5.15]], 24, STONE, p, 0, z); turn('brick', [[1.2, 5.15], [.85, 6.2], [.72, 7.1]], 16, BRICK, p, 0, z); ball('stone', .5, p, 6.7, z + .75, PALE, 12);
    on(p, 3, z + 1.42, 0, () => { for (let a = 0; a < 4; a++) strip('gold', Array.from({ length: far ? 5 : 11 }, (_, i, n = far ? 4 : 10) => [.2 * Math.cos(i / n * TAU), .2 * Math.sin(i / n * TAU)]), .07, -.06, .06, CREAM, .3 * Math.cos(a * PI / 2), .3 * Math.sin(a * PI / 2)); });
    if (e < 0) { // the saint in his four-columned house with the ceramic dome
      turn('stone', [[.9, 7.05], [.95, 7.3], [0, 7.3]], 8, STONE, p, 0, z); figure(2.1, p, 7.3, z, 0xa99a7e); for (const a of [-1, 1]) for (const b of [-1, 1]) shaft(.11, 2.3, p + a * .55, 7.3, z + b * .55); turn('stone', [[.95, 9.6], [.98, 9.9], [.9, 10]], 8, STONE, p, 0, z);
      turn('plain', [[.88, 10], [.86, 10.5], [.72, 11.1], [.45, 11.7], [.12, 12.15]], far ? 6 : 20, 0xd9d8cf, p, 0, z); if (!far) for (let i = 0; i < 90; i++) { const v = hash(i, 3), a = hash(i, 9) * TAU, y = 10.1 + v * 1.7, r = (.9 - .5 * v * v - .02) * 1.03; on(p, y, z, a, () => quad('plain', [-.07, 0, r], [.07, 0, r], [.07, .16, r - .03], [-.07, .16, r - .03], i % 3 ? BLUE : GOLD)); }
      turn('stone', [[.14, 12.1], [.18, 12.3], [.05, 12.4], [.05, 13]], 6, STONE, p, 0, z); bx('stone', .45, .12, .12, STONE, p, 12.65, z);
    } else { // the twisted column with the cross
      turn('stone', [[.72, 7.1], [.78, 7.3], [.5, 7.5]], 4, STONE, p, 0, z); for (const a of [-1, 1]) for (const b of [-1, 1]) { bx('stone', .22, 2.6, .22, 0xb08a72, p + a * .55, 7.3, z + b * .55); turn('stone', [[.18, 9.9], [.02, 10.6]], 4, PALE, p + a * .55, 0, z + b * .55); }
      turn('stone', Array.from({ length: far ? 3 : 25 }, (_, i, n = far ? 2 : 24) => [.3 - .08 * i / n, 7.4 + 4.8 * i / n]), 14, STONE, p, 0, z, (a, h) => 1 + .16 * Math.sin(a * 3 + h * 5)); turn('stone', [[.24, 12.2], [.4, 12.5], [.2, 12.7]], 8, PALE, p, 0, z); bx('stone', .16, 1.6, .16, PALE, p, 12.7, z); bx('stone', 1, .16, .16, PALE, p, 13.5, z); for (const [a, b] of [[-.5, 13.58], [.5, 13.58], [0, 14.25]]) ball('stone', .15, p + a, b, z, PALE, 6);
    }
    const g = [[-9.3, 9.4], [-14.7, 4.2], [-20.1, -1], [-25.5, -6.2], [-31, -11.4]].map(([x, y]) => [at(x), y]); for (let i = 0; i < 4; i++) { rail(g[i], g[i + 1]); if (i) { const [x, y] = g[i]; bx('stone', .9, .8, .9, PLINTH, x, -.3, y); turn('brick', [[.36, .5], [.36, 3.1]], 10, BRICK, x, 0, y); turn('stone', [[.4, 3.1], [.62, 3.4], [.55, 3.6], [.3, 3.7], [.3, 4], [0, 4.2]], 8, STONE, x, 0, y); } }
  }

  // ---------- the first two pavilions behind, Sant Salvador and its mirror image: domed day room, portal with the patron, tiled turret, the long ward
  for (const e of [-1, 1]) {
    const X = x => e < 0 ? x : 2 * PX - x, box4 = (x0, x1, z0, z1) => turned([[X(x0), z0], [X(x1), z0], [X(x1), z1], [X(x0), z1]]), Z = -76.6, mid4 = [X(-46), Z], G = 6.6, tile = (i, j) => [0xa9843c, 0xb8933f, 0x97703a, 0x8f5a38][(i + j) % 6 === 0 ? 3 : (i * 2 + j) % 3];
    const ward = box4(-62, -35.5, -81.5, -71.8), head = box4(-36, -22.9, -85.3, -67.7), end = box4(-66.6, -61.8, -80.6, -72.7), top = e < 0 ? 16.6 : 12.6; for (const r of [ward, head, end]) { band('ashlar', grow(r, .2), 0, grow(r, .2), G - .3, PLINTH); band('stone', grow(r, .2), G - .3, r, G, STONE); }
    const side = (a, b, inside, y1, xs, o = {}) => front(a, b, inside, w => { const h = []; if (!far) for (const x of xs) { for (const [y, H] of [[7.5, 2.3], [10.9, 2.5]]) if (y + H < y1 - .4) { h.push(arch(1.15, H).map(([p, q]) => [p + x, q + y])); pane(arch(1.15, H), x, y, -.3); bars(1.1, H - .55, x, y, -.26, 2, 2); strip('stone', line(1.15, H), .2, 0, .1, STONE, x, y); bx('stone', 1.6, .16, .26, STONE, x, y - .16, .06); } } wall(w, G - .05, y1, h); bx('stone', w, .22, .16, STONE, 0, 10.2, .04); if (o.pierced) { bx('stone', w, .7, .14, 0xb79a72, 0, 12.9, .05); if (!far && !mid) for (let i = 0; i < w / .8; i++) strip('stone', Array.from({ length: 7 }, (_, j) => [.22 * Math.cos(j / 6 * TAU), .22 * Math.sin(j / 6 * TAU)]), .07, .1, .18, PALE, -w / 2 + (i + .5) * .8, 13.25); bx('stone', w + .3, .2, .4, STONE, 0, 13.6, .06); } else bx('brick', w, .4, .5, DARK, 0, y1 - .4, .2); });
    for (const z of [-81.5, -71.8]) { side([X(-62), z], [X(-35.5), z], mid4, 15.6, [-10.6, -6.8, -3, 3.4, 7, 10.6]); front([X(-48.4), z], [X(-43.6), z], mid4, w => { add('brick', k.plate([[-w / 2, 14.6], [w / 2, 14.6], [w / 2, 16.4], [0, 19.4], [-w / 2, 16.4]], .6, BRICK).translate(0, 0, -.1)); strip('stone', [[w / 2, 16.4], [0, 19.4]], .22, -.45, .3, PALE); strip('stone', [[0, 19.4], [-w / 2, 16.4]], .22, -.45, .3, PALE); if (!far) turn('stone', [[.32, 19.2], [.22, 20], [.36, 20.3], [.05, 21]], 6, PALE, 0, 0, -.1); if (!far) { pane(arch(1.5, 1.6), 0, 15.9, .23); strip('stone', line(1.5, 1.6), .16, .2, .34, STONE, 0, 15.9); } }); side([X(-36), z < Z ? -85.3 : -67.7], [X(-22.9), z < Z ? -85.3 : -67.7], [X(-30), Z], 13.7, [-3.6, 0], { pierced: 1 }); }
    side([X(-36), -85.3], [X(-36), -81.5], mid4, 13.7, []); side([X(-36), -71.8], [X(-36), -67.7], mid4, 13.7, []); front([X(-66.6), -80.6], [X(-66.6), -72.7], mid4, w => { const h = []; if (!far) for (const x of [-2.4, 0, 2.4]) { h.push(arch(1.1, 2.6).map(([p, q]) => [p + x, q + 8.4])); pane(arch(1.1, 2.6), x, 8.4, -.3); } wall(w, G - .05, top, h); bx('stone', w + .3, .25, .4, STONE, 0, top - .1, .05); }); for (const z of [-80.6, -72.7]) front([X(-66.6), z], [X(-61.8), z], mid4, w => wall(w, G - .05, top, []));
    const lid4 = (r, y, hex) => { const [a, b, c, d] = r.map(([x, z]) => [x, y, z]), up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0; quad('stone', ...(up ? [a, b, c, d] : [d, c, b, a]), hex); }; lid4(head, 13.7, 0xa0705a); lid4(end, top, 0xa0705a);
    // the ward's roof, hipped towards the garden, with its row of chimneys
    { const E0 = 15.55, R = 19.15, a = X(-62.2), b = X(-31.8), c = X(-27.6), P = (x, y, z) => [x, y, z], f = (...q) => { const [u, v, w] = q, ny = (v[2] - u[2]) * (w[0] - u[0]) - (v[0] - u[0]) * (w[2] - u[2]); quad('roof', ...(ny > 0 ? q : q.slice().reverse()), 0x8d4e3e); }; f(P(a, E0, -82.1), P(c, E0, -82.1), P(b, R, Z), P(a, R, Z)); f(P(a, E0, -71.1), P(c, E0, -71.1), P(b, R, Z), P(a, R, Z)); f(P(c, E0, -82.1), P(c, E0, -71.1), P(b, R, Z), P(b, R, Z)); front([a, -82.1], [a, -71.1], mid4, w => { tri('brick', [-w / 2, E0, 0], [w / 2, E0, 0], [0, R, 0], BRICK); quad('brick', [-w / 2, top, 0], [w / 2, top, 0], [w / 2, E0, 0], [-w / 2, E0, 0], BRICK); }); front([c + (e < 0 ? .1 : -.1), -81.6], [c + (e < 0 ? .1 : -.1), -71.6], mid4, w => quad('brick', [-w / 2, 13.6, 0], [w / 2, 13.6, 0], [w / 2, E0, 0], [-w / 2, E0, 0], BRICK)); for (const z of [-81.6, -71.6]) front([X(-36), z], [c, z], [X(-33), Z], w => quad('brick', [-w / 2, 13.6, 0], [w / 2, 13.6, 0], [w / 2, E0, 0], [-w / 2, E0, 0], BRICK)); if (!far) for (const x of [-57, -52, -42.5, -38, -33]) { turn('brick', [[.45, 18.4], [.45, 19.8]], 6, DARK, X(x), 0, Z); turn('gold', [[.5, 19.8], [.55, 20], [.4, 20.4], [0, 20.5]], 6, GOLD, X(x), 0, Z); } }
    // front towards the garden: door, name, the patron under a canopy
    front([X(-22.9), -85.3], [X(-22.9), -67.7], mid4, w => {
      const h = [], s = e < 0 ? 1 : -1, x = s * 3.5; if (!far) { h.push(rect4(0, G, 1.9, 2.8), rect4(x, 7.4, 1.7, 2.2)); pane(rect4(0, 0, 1.9, 2.8), 0, G, -.3); bars(1.9, 2.8, 0, G, -.26, 2, 2); pane(rect4(0, 0, 1.7, 2.2), x, 7.4, -.3); bars(1.7, 2.2, x, 7.4, -.26, 2, 2); h.push(arch(.9, 1.3).map(([p, q]) => [p + x, q + 10.2])); pane(arch(.9, 1.3), x, 10.2, -.3); strip('stone', line(.9, 1.3), .18, 0, .12, STONE, x, 10.2); strip('stone', line(2.5, 2.4), .3, 0, .3, STONE, 0, 9.9); pane(arch(1.4, 1.2), 0, 10.3, .04); strip('stone', line(1.4, 1.2), .16, 0, .2, PALE, 0, 10.3); }
      wall(w, G - .05, 13.7, h); bx('stone', 3.1, .55, .3, PALE, 0, 9.5, .1); for (const q of [-1.5, 1.5]) { bx('stone', .5, 4.2, .4, STONE, q, 9.5, .15); turn('stone', [[.34, 13.6], [.26, 14.3], [.04, 15.6]], 6, PALE, q, 0, .3); } bx('stone', w, .7, .14, 0xb79a72, 0, 12.9, .05); bx('stone', w + .2, .2, .4, STONE, 0, 13.6, .06);
      bx('stone', 1.6, .4, 1, STONE, 0, 12.5, .4); figure(2.2, 0, 12.9, .45); for (const q of [-.6, .6]) shaft(.09, 2.5, q, 12.9, .75); turn('stone', [[.85, 15.4], [.9, 15.7], [.6, 16], [.4, 16.7], [.1, 17.5], [.18, 17.6], [0, 18]], 6, PALE, 0, 0, .4); add('stone', k.plate([[-1.5, 13.7], [1.5, 13.7], [1, 15.2], [0, 16.4], [-1, 15.2]], .3, STONE).translate(0, 0, -.1)); if (!far) for (let i = 0; i < 6; i++) bx('stone', 3.4 + i * .3, .34, .5 + i * .35, 0xb9b2a2, 0, G - .34 * (i + 1), .4 + i * .17);
    });
    on(X(-25.4), 0, -70, 0, () => { // the day room under its dome of gold and brown tiles
      const n = 12, r = 4.2, s = 2 * r * Math.tan(PI / n); turn('ashlar', [[4.5, 0], [4.5, G]], 24, PLINTH); turn('brick', [[4.05, G], [4.05, 15.6]], n, BRICK); for (let i = 0; i < n; i++) on(0, 0, 0, i * TAU / n, () => { on(0, 0, 4, 0, () => { if (!far) { for (const [y, H, t] of [[7.2, 2.1, 0], [10.2, 2, 1]]) { const p = t ? arch(s - .75, H, 'segment') : rect4(0, 0, s - .75, H); pane(p, 0, y, .1); bars(s - .75, t ? H * .72 : H, 0, y, .13, 2, 1, 0x4a6a5c); } bx('stone', s, .6, .2, STONE, 0, 9.4, .1); quad('gold', [-s / 2, 12.55, .12], [s / 2, 12.55, .12], [s / 2, 13, .12], [-s / 2, 13, .12], 0x8fa3b0); bx('stone', s, .45, .3, 0xb79a72, 0, 13, .08); for (const q of [-.42, .42]) { pane(arch(.55, 1.3), q, 13.7, .1, 0x241f1c); strip('brick', line(.55, 1.3), .13, .06, .22, 0xa9735a, q, 13.7); } } bx('brick', s, .3, .4, DARK, 0, 15.3, .1); });
        if (!far) on(0, 0, 0, PI / n, () => { turn('brick', [[.33, 0], [.33, 13.4], [.27, 13.5], [.27, 15]], 8, BRICK, 0, 0, 4.4); bx('stone', .7, .22, .7, STONE, 0, 9.5, 4.4); if (far) return; for (const q of [-1, 1]) { const A = [0, 14.9, 4.45], B = [q * .35, 15.5, 4.75], C = [0, 16.6, 4.6], D = [0, 15.7, 5.3]; tri('gold', ...(q > 0 ? [A, B, D] : [B, A, D]), 0x4e8a6c); tri('gold', ...(q > 0 ? [B, C, D] : [C, B, D]), 0x5a9677); } }); });
      const D = [[4.35, 15.7], [4.05, 16.3], [3.5, 17], [2.75, 17.75], [1.9, 18.45], [1.1, 18.95]], N = far ? 7 : mid ? 12 : 30; if (far) D.splice(1, 1), D.splice(2, 1); for (let j = 0; j < D.length - 1; j++) { const q = far || mid ? 1 : 3; for (let m = 0; m < q; m++) { const f = (a, t) => D[j][a] + (D[j + 1][a] - D[j][a]) * t, [r0, y0, r1, y1] = [f(0, m / q), f(1, m / q), f(0, (m + 1) / q), f(1, (m + 1) / q)]; for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU, P = (R, y, t) => [R * Math.sin(t), y, R * Math.cos(t)]; quad('gold', P(r0, y0, a), P(r0, y0, b), P(r1, y1, b), P(r1, y1, a), tile(i, j * 3 + m), .9 + hash(i, j * 3 + m) * .2); } } } turn('stone', [[1.25, 18.8], [1.35, 19.1], [1.1, 19.5], [0, 19.6]], 10, STONE);
    });
    on(X(-23.7), 0, -84.6, 0, () => { // the turret
      const blue = (y0, y1) => { const n = far ? 6 : 16; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, P = (y, t) => [1.24 * Math.sin(t), y, 1.24 * Math.cos(t)]; quad('gold', P(y0, a), P(y0, b), P(y1, b), P(y1, a), i % 4 === 1 ? 0x7f9cbc : 0xd6dadb); } }; turn('brick', [[1.25, 0], [1.25, 13.2]], 16, BRICK); turn('stone', [[1.25, 13.1], [1.4, 13.25], [1.25, 13.4]], 16, STONE); blue(13.4, 14.2); turn('stone', [[1.24, 14.2], [1.38, 14.3], [1.2, 14.45], [.75, 14.45], [.75, 17.2], [1.2, 17.2], [1.38, 17.35], [1.24, 17.45]], 12, PALE); if (!far) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; shaft(.13, 2.75, 1.1 * Math.sin(a), 14.45, 1.1 * Math.cos(a)); } blue(17.45, 18.6); turn('stone', [[1.24, 18.6], [1.45, 18.8], [1.4, 19.2], [1.2, 19.3]], 12, STONE); turn('gold', [[1.2, 19.2], [1.15, 19.8], [.95, 20.6], [.66, 21.3]], 14, 0x94452f); turn('stone', [[.62, 21.2], [.7, 21.4], [.5, 21.5], [.5, 22.1], [.62, 22.2], [0, 22.3]], 8, PALE); if (!far) for (const a of [-1.2, 0, 1.2, 3]) on(0, 0, 0, a, () => { pane(arch(.34, 1.3, 'pointed'), 0, 9.2, 1.27, 0x1d1a18); strip('stone', line(.34, 1.3, 'pointed'), .12, 1.2, 1.34, STONE, 0, 9.2); });
    });
  }

  // ---------- hand over to the masons' kit: stones that weather, with floodlight at night
  const flood = { color: 0xffd39a, power: .38, lamps: [[2, .5, 2, 30], [-14, 3, -12, 26], [18, 3, -12, 26], [2, 4.5, -26, 34], [2, 34, -30, 26], [-40, .5, -6, 24], [44, .5, -6, 24]] }, look = { color: 0xffffff, flood }, KIND = { brick: ['brick', { ...look, color2: 0xdccfc4 }, 1], stone: ['montjuic', { ...look, color2: 0xe4d8c6 }, 0], ashlar: ['montjuic', { ...look, color2: 0xe4d8c6 }, 1], roof: ['tile', { ...look, color2: 0xd8c4b8 }, 1], plain: ['ceramic', { ...look, color2: 0xe6e2da }, 0], gold: ['ceramic', { ...look, color2: 0xe6e2da }, 0], metal: ['iron', { ...look, color2: 0xd8b8a0 }, 0] }, lit = {};
  for (const slot in S) {
    if (slot[0] === '=') { mason.add(M.stone(KIND.stone[0], KIND.stone[1]), S[slot]); continue; }
    const name = slot.replace('+', ''); let list = S[slot]; if (!slot.endsWith('+')) { const g = new THREE.BufferGeometry(); for (const [a, key] of [['position', 'p'], ['normal', 'n'], ['color', 'c']]) g.setAttribute(a, new THREE.Float32BufferAttribute(S[slot][key], 3)); list = [g]; }
    if (!KIND[name]) { (lit[name] ||= []).push(...list); continue; }
    const [kind, o, blocks] = KIND[name]; for (const g of list) { const q = M.own(g, { blocks }); mason.add(M.stone(kind, o), mason.near && blocks && slot !== 'roof' ? M.fine(q, 6) : q); }
  }
  return { ...await mason.done(), parts: lit };
}
