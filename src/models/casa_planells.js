// Casa Planells, Josep Maria Jujol 1923-24: a tiny wedge of a plot on Avinguda Diagonal, and a front that rolls round the corner like a wave.
// Slabs, bays and floors measured in the laser scan of the ICGC (LiDAR Territorial, CC BY 4.0). x east, z south, metres from meta.at.
import * as M from '../monument.js';
const RING = [[-5.1, -3.1], [-2.1, -6], [5.4, 1.5], [5.5, 3.4], [2.2, 4.5], [1.1, 5.7], [.1, 5.2], [-3.3, 6.3], [-4.4, 2.3], [-1.1, 1.3], [-1.6, -.2]];
const BODY = [[-1.3, -6.3], [5.3, .3], [5.95, 1.2], [6.1, 2.1], [5.75, 2.9], [4.9, 3.6], [-3.2, 6.25], [-4.4, 2.3], [-5.5, -2.3]], LAMPS = [[12, .3, 3, 13], [3, .3, 13, 13], [7, .3, -8, 13]];
export const meta = {
  id: 'casa_planells', name: 'Casa Planells',
  about: 'Jujol, who made the benches of Park Güell with Gaudí, fitted this house onto a corner of barely a hundred square metres.',
  kind: 'landmark',
  at: [41.40059, 2.17457],
  covers: [RING],
  solid: [BODY],
};

const OCHRE = 0xc7a05e, SHADE = 0xb8904f, PALE = 0xcdbf9e, BROWN = 0x3f2a22, BLIND = 0x7b4433, GLASS = 0x2a353c, IRON = 0x25231f, STONE = 0xa79a84, FLOOR = 0x9a6a50;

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
  /** a statue h metres tall, facing z; wings for angels. Many of them, so the coarser bodies */
  const figure = (h, x, y, z, hex = PALE, wings = false) => {
    if (far || mid && !wings) return bx('stone', h * .28, h, h * .25, hex, x, y, z);
    const n = Math.round((F[0] + x * 3 + F[1] + y + F[2] * 2) * 10), g = wings ? M.figure('angel', ['stand', 'offer', 'hold'][Math.abs(n) % 3], { h, level: mid || F[1] + y > 28 ? 1 : 2 }) : M.figure(['woman', 'veiled', 'apostle', 'bishop'][Math.abs(n) % 4], ['stand', 'hold', 'pray', 'offer'][Math.abs(n >> 2) % 4], { h, level: mid || F[1] + y > 20 ? 1 : 2 });
    for (const q of [g].flat(9)) { const N = q.attributes.normal.array, U = q.attributes.uv.array; for (let i = 0; i < N.length; i += 3) if (!(Math.hypot(N[i], N[i + 1], N[i + 2]) > .1)) { N[i] = N[i + 2] = 0; N[i + 1] = 1; } for (let i = 0; i < U.length; i++) if (!(Math.abs(U[i]) < 1e6)) U[i] = 0; } // the coarsest bodies have a few empty corners
    M.tint(g, hex); M.put(g, { at: [x, y, z] }); const [X, Y, Z, c, s] = F; M.put(g, { at: [X, Y, Z], rot: [0, Math.atan2(s, c), 0] }); (S['=stone'] ||= []).push(g);
  };
  // ---------- curves on the ground
  /** smooth line through points */
  const smooth = (p, n = far ? 1 : mid ? 2 : 5) => p.flatMap((b, i) => { if (i === p.length - 1) return [b]; const a = p[Math.max(0, i - 1)], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; return Array.from({ length: n }, (_, j) => { const t = j / n, f = m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); return [f(0), f(1)]; }); });
  const lid = (slot, r, y, hex, up = true) => { for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(r.map(p => new THREE.Vector2(...p)), [])) { const t = [a, b, c].map(i => [r[i][0], y, r[i][1]]), s = (r[b][0] - r[a][0]) * (r[c][1] - r[a][1]) - (r[b][1] - r[a][1]) * (r[c][0] - r[a][0]); tri(slot, ...((s > 0) === up ? [t[0], t[2], t[1]] : t), hex); } };
  /** only the outward part of a ring: the first n points are the free edge, the rest lies inside the house */
  const edge = (slot, line, y, line2, Y, hex) => { for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], c = line2[i + 1], d = line2[i]; quad(slot, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [d[0], Y, d[1]], hex); } };
  const out = (line, d) => line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; });
  /** walks along a line: f(point) every step */
  const walk = (line, step, f) => { let s = 0, next = step / 2; for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (next <= s + l) { const t = (next - s) / l; f([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); next += step; } s += l; } return s; };
  const at = (line, d) => { for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l; } return line.at(-1); };
  const len = line => line.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - line[i][0], p[1] - line[i][1]), 0);

  // free edges from the west end on the Diagonal round the corner to Carrer de Sicília
  const inner = [[3.5, -1], [-2, 3]];
  const WAVE = smooth([[-3, 6.25], [-1.6, 6.45], [0, 6.9], [1.6, 6.85], [3, 6.3], [4.3, 5.65], [5.8, 5.3], [7.2, 4.85], [8.25, 3.9], [8.7, 2.6], [8.55, 1.3], [7.8, .3], [6.7, .1], [5.6, .55]]);
  const BAY = smooth([[-3, 6.25], [-1.7, 6.3], [-.6, 6.75], [.8, 6.95], [2.2, 6.75], [3.1, 6.1], [3.45, 5.2], [3.5, 4.1]]);
  const ROOF = smooth([[-3.3, 6.75], [0, 5.75], [4.6, 4.3], [6.2, 3.75], [7.1, 2.95], [7.25, 2.1], [6.8, 1.35], [5.9, .5], [4.5, -.95], [3.4, -1.85]]);
  const CORNER = smooth([[3.5, 4.1], [4.9, 3.6], [5.75, 2.9], [6.1, 2.1], [5.95, 1.2], [5.3, .3]]);

  // ---------- the flat walls
  const soft = (w, h, r = .28, n = far ? 1 : mid ? 2 : 5) => [[1, 0], [1, 1], [0, 1], [0, 0]].flatMap(([a, b], q) => Array.from({ length: n + 1 }, (_, i) => { const t = (q - 1 + i / n) * PI / 2, R = Math.min(r, w / 2, h / 2); return [(a ? 1 : -1) * (w / 2 - R) + R * Math.cos(t), (b ? h - R : R) + R * Math.sin(t)]; }));
  const swell = (p, d) => p.map(([x, y], i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x + (b[1] - a[1]) / l * d, y - (b[0] - a[0]) / l * d]; });
  /** opening with a rounded, hand-smoothed edge; shutters, glass or a grille behind it */
  const hole = (holes, x, y, w, h, o = {}) => {
    const p = soft(w, h, o.r ?? .28), q = swell(p, o.soft ?? .13); if (far) return pane(p, x, y, .03, BROWN); holes.push(q.map(([a, b]) => [a + x, b + y])); const z = [0, -.05, -.3], L = [q, swell(p, (o.soft ?? .13) * .35), p];
    for (let j = 0; j < 2; j++) p.forEach((_, i) => { const e = (i + 1) % p.length, [a, b] = [L[j][i], L[j][e]], [c, d] = [L[j + 1][i], L[j + 1][e]]; quad('render', [x + a[0], y + a[1], z[j]], [x + b[0], y + b[1], z[j]], [x + d[0], y + d[1], z[j + 1]], [x + c[0], y + c[1], z[j + 1]], j ? SHADE : OCHRE); });
    pane(p, x, y, -.32, GLASS); if (o.blind) { slats(x, y + h * (1 - o.blind), w * .96, h * o.blind, -.27); } if (o.open) for (const e of [-1, 1]) on(x + e * w / 2, 0, .02, -e * .5, () => slats(e * w * .24, y + .05, w * .46, h - .1, .02)); if (o.net) net(x, y, w, h, -.24); else bars(w * .94, h * .96, x, y + h * .02, -.29, w > 1.2 ? 4 : 2, h > 1.6 ? 3 : 2, BROWN);
  };
  const slats = (x, y, w, h, z) => { bx('metal', w, h, .04, BROWN, x, y, z); if (far || mid) return; const n = Math.round(h / .11); for (let i = 0; i < n; i++) { const Y = y + (i + .15) * h / n; quad('metal', [x - w / 2 + .05, Y, z + .05], [x + w / 2 - .05, Y, z + .05], [x + w / 2 - .05, Y + h / n * .7, z + .022], [x - w / 2 + .05, Y + h / n * .7, z + .022], 0x4d342a); } };
  const net = (x, y, w, h, z) => { if (mid) return; for (let i = -Math.ceil(h / .2); i < w / .2; i++) for (const e of [0, 1]) { let a = i * .2, b = a + h, c = 0, d = h; if (a < 0) { c = -a; a = 0; } if (b > w) { d = h - (b - w); b = w; } if (b - a < .05) continue; const X = v => x + (e ? w / 2 - v : v - w / 2); const P = [[X(a) - .012, y + c, z], [X(a) + .012, y + c, z], [X(b) + .012, y + d, z], [X(b) - .012, y + d, z]]; quad('metal', ...P, IRON); } };
  const slot = (x, y, w, h) => { if (!far) pane(soft(w, h, .12, 3), x, y, .012, 0x3a2716); }, gem = (x, y) => { if (!far) pane([[0, -.24], [.22, 0], [0, .24], [-.22, 0]], x, y, .012, 0x3a2716); };
  const wall = (pts, h) => { add('render', k.plate(pts, far ? .05 : .4, OCHRE, h).translate(0, 0, far ? 0 : -.2)); };

  on(2.5, 0, -2.5, 3 * PI / 4, () => { // Carrer de Sicília; x runs from the corner to the neighbour
    const h = [], C = [-1.75, .7, 2.75, 4.25];
    for (const [i, x] of C.entries()) { const w = [.8, 1.1, .85, .85][i]; hole(h, x, 22.2, w, 1.15, { r: .04, soft: .02, blind: 1 }); hole(h, x, 18.35, w, 1.45, { r: .04, soft: .02, blind: i % 3 ? .9 : 1 }); }
    for (const [x, y, H] of [[-1.75, 13.9, 3], [-1.75, 9.9, 3.5], [-1.75, 5.6, 3.7], [2.75, 14.1, 3], [4.3, 14.3, 2.5], [2.8, 10.2, 3.1], [4.35, 10.4, 3], [2.85, 5.9, 3.2], [4.4, 6.1, 3.1]]) hole(h, x, y, .82, H, { r: .16, blind: x < 0 ? .85 : .42, open: x > 0 && y < 13 });
    hole(h, -.35, 2.95, 1.7, 1.85, { r: .5, blind: 1 }); hole(h, 2.45, 2.95, 1.85, 1.9, { r: .55, blind: .75 }); hole(h, 4.65, 3.05, .85, 1.6, { r: .3, blind: 1 }); hole(h, -3.1, .55, 1.15, 1.85, { r: .5, net: 1 }); hole(h, -.35, .45, 1.35, 1.9, { r: .5, net: 1 }); hole(h, 2.45, .2, 1.4, 2.15, { r: .5, net: 1 }); hole(h, 4.7, .05, .85, 2.1, { r: .3, blind: 1 });
    wall([[-4, 0], [5.45, 0], [5.45, 24.4], [-2.75, 24.4], [-2.75, 21], [-4, 21]], h); bx('render', 9.4, 1, .4, SHADE, .72, -1, -.2); bx('render', 8.2, .1, .1, OCHRE, 1.35, 21.6, .03); gem(-2.9, 4.1); gem(-2.7, 8); for (const [x, y] of [[-1.6, 5], [4.75, 5.05], [4.8, 2.6]]) slot(x, y, .28, .42); for (const x of [-.3, 2.5]) slot(x, 2.62, .5, .16);
    // the square bay: three lights of glass between bands of render, a terrace on its roof
    const w = 2.95, x = .75, z = .72; for (const [y, H] of [[5.05, 1], [9.05, 1.3], [12.6, 1.35], [16.3, 1.4]]) { bx('render', w, H, z, OCHRE, x, y, z / 2); if (H < 1.36 && !far) on(0, 0, z, 0, () => slot(x + .1, y + H * .4, .6, .2)); } bx('render', w + .1, .1, z + .05, SHADE, x, 17.7, z / 2);
    for (const [y, H] of [[6.05, 3], [10.35, 2.25], [13.95, 2.35]]) { on(x, y, z - .06, 0, () => { quad('window', [-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, H, 0], [-w / 2, H, 0], GLASS); bars(w, H, 0, 0, .03, 4, 2, BROWN); if (H > 2.8) slats(0, 1.35, w - .1, .7, .05); }); for (const e of [-1, 1]) on(x + e * (w / 2 - .04), y, z / 2, e * PI / 2, () => { quad('window', [-z / 2, 0, 0], [z / 2, 0, 0], [z / 2, H, 0], [-z / 2, H, 0], GLASS); bars(z, H, 0, 0, .03, 1, 2, BROWN); }); }
    on(0, 17.75, 0, 0, () => { net(x, 0, w, .9, z); for (const y of [0, .9]) bx('metal', w, .03, .03, IRON, x, y, z); for (const e of [-1, 1]) on(x + e * w / 2, 0, z / 2, e * PI / 2, () => { net(0, 0, z, .9, 0); bx('metal', z, .03, .03, IRON, 0, .9, 0); }); });
  });

  on(4.9 * .3156, 0, 4.9 * .9489, 18.4 * PI / 180, () => { // Avinguda Diagonal: mostly behind the balconies
    const h = []; hole(h, -3.9, .15, 1.15, 2.6, { r: .5, net: 1 }); hole(h, -2.2, .9, .3, 1, { r: .14 }); hole(h, 1.4, .5, 1.3, 1.75, { r: .55, net: 1 }); for (const x of [-2.8, -.2, 1.9]) hole(h, x, 3, 1.35, 1.9, { r: .2, open: 1 }); for (const x of [-3.4, -.9, 1.7]) hole(h, x, 17.85, .95, 2.15, { r: .05, soft: .02, blind: x < 0 ? 1 : .5 }); for (const y of [9.75, 13.75]) hole(h, 2.3, y, .9, 2.3, { r: .05, soft: .02, blind: .6 });
    wall([[-5, 0], [3.4, 0], [3.4, 21], [-5, 21]], h); bx('render', 8.4, 1, .4, SHADE, -.8, -1, -.2); gem(-3, 3.1); if (!far) strip('render', soft(1, 1.5, .4).slice(0, -1), .12, 0, .1, OCHRE, -.75, .5);
  });
  // the rounded corner, open at the foot: one stone column carries it
  edge('render', CORNER, 2.7, CORNER, 21, OCHRE); { const deep = out(CORNER, -.9); edge('window', deep, 0, deep, 2.7, GLASS); lid('render', [...CORNER, ...deep.slice().reverse()], 2.7, SHADE, false); turn('stone', [[.34, 0], [.34, .25], [.2, .4], [.18, 2.1], [.3, 2.45], [.34, 2.7]], 10, STONE, 5.9, 0, 2.15); lid('stone', [...CORNER, [2.5, 1.5]], .04, STONE); for (const p of [CORNER[0], CORNER.at(-1)]) turn('render', [[.34, -.5], [.3, .8], [.26, 2], [.36, 2.75]], 10, OCHRE, p[0], 0, p[1]); }
  /** glass that follows a line between two heights, with posts and roller blinds */
  const lights = (line, y, H, step, blind) => { const n = Math.max(2, Math.round(len(line) / step)), L = len(line), P = Array.from({ length: n + 1 }, (_, i) => at(line, L * i / n)); edge('window', P, y, P, y + H, GLASS); for (let i = 0; i <= n; i++) { const [a, b] = P[i]; bx('metal', .11, H, .11, BROWN, a, y, b); if (i === n) break; const c = P[i + 1], l = Math.hypot(c[0] - a, c[1] - b); on((a + c[0]) / 2, y, (b + c[1]) / 2, Math.atan2(-(c[1] - b), c[0] - a), () => { const q = blind * (.75 + hash(i, y) * .4); if (blind) { bx('metal', l - .08, H * q, .04, BLIND, 0, H * (1 - q), .05); if (!far && !mid) for (let j = 1; j < H * q / .13; j++) bx('metal', l - .1, .02, .02, 0x5d3024, 0, H - j * .13, .08); } if (!far && !mid) { bx('metal', .05, H, .05, BROWN, 0, 0, .03); for (const v of [0, H * .3, H - .06]) bx('metal', l, .06, .06, BROWN, 0, v, .03); } }); } };
  for (const y of [9.7, 13.7]) lights(smooth([[4.3, 3.95], [5.3, 3.8], [6.05, 3.2], [6.45, 2.3], [6.2, 1.4], [5.5, .5]], 2), y, 2.55, .75, 0), edge('render', out(CORNER, .3), y + 2.5, out(CORNER, .3), y + 2.7, OCHRE); lights(out(CORNER, .32), 2.95, 2, .75, 0); edge('render', out(CORNER, .4), 2.72, out(CORNER, .4), 2.95, OCHRE); lid('render', [...out(CORNER, .4), [3, 1]], 2.95, OCHRE); lid('render', [...out(CORNER, .4), [3, 1]], 2.72, SHADE, false);

  // ---------- the wave: a glazed gallery on the first floor, three balconies above it
  /** slab with a soft belly and a pale lip; its floor at y */
  const slab = (line, y, h = .55, lip = true) => { const a = out(line, -1.25), b = out(line, -.55), c = out(line, -.12); lid('render', [...a, ...inner], y - h, SHADE, false); edge('render', a, y - h, b, y - h * .82, SHADE); edge('render', b, y - h * .82, c, y - h * .4, OCHRE); edge('render', c, y - h * .4, line, y - .13, OCHRE); edge(lip ? 'stone' : 'render', line, y - .13, out(line, .04), y - .02, lip ? PALE : OCHRE); edge(lip ? 'stone' : 'render', out(line, .04), y - .02, out(line, -.05), y + .05, lip ? PALE : OCHRE); lid('stone', [...out(line, -.05), ...inner], y + .05, FLOOR); };
  const fence = (line, y, H = 1) => { if (far) return; const q = out(line, -.1), L = len(q); for (const v of [.06, H]) { const a = out(q, .015), b = out(q, -.015); edge('metal', a, y + v, a, y + v + .035, IRON); edge('metal', b, y + v, a, y + v, IRON); edge('metal', a, y + v + .035, b, y + v + .035, IRON); } if (mid) return; const n = Math.round(L / .19); for (let i = 0; i < n; i++) for (const e of [-1, 1]) for (let j = 0; j < 4; j++) { const s = L * (i + .5) / n + e * j * .21, t = s + e * .21; if (Math.min(s, t) < 0 || Math.max(s, t) > L) continue; const a = at(q, s), b = at(q, t), Y = y + .06 + j * H / 4, Z = Y + H / 4, w = .022; const P = [[a[0], Y - w, a[1]], [b[0], Z - w, b[1]], [b[0], Z + w, b[1]], [a[0], Y + w, a[1]]]; quad('metal', ...P, IRON); quad('metal', P[1], P[0], P[3], P[2], IRON); } };
  slab(WAVE, 5.35, .75, false); edge('render', WAVE, 5.3, out(WAVE, -.03), 6.2, OCHRE); lid('render', [...WAVE, ...inner], 6.2, OCHRE); lights(out(WAVE, -.09), 6.2, 2.4, 1, .62); edge('render', WAVE, 8.6, WAVE, 9.55, OCHRE); lid('render', [...WAVE, ...inner], 8.6, SHADE, false);
  if (!far) for (const y of [5.75, 9.1]) { const n = 5, L = len(WAVE); for (let i = 0; i < n; i++) { const s = L * (i + .8) / (n + .5), a = at(WAVE, s - .24), b = at(WAVE, s + .24), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; on(m[0], y, m[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => { const p = soft(.5, .16, .08, 3); pane(p, 0, 0, .03, 0x3a2716); }); } }
  for (const y of [9.6, 13.6, 17.7]) { if (y > 10) slab(WAVE, y, .6); else { edge('stone', WAVE, y - .06, out(WAVE, .05), y + .04, PALE); lid('stone', [...out(WAVE, .05), ...inner], y + .05, FLOOR); } fence(WAVE, y); }
  for (const y of [9.65, 13.65]) { edge('render', BAY, y, BAY, y + 1.05, OCHRE); lights(out(BAY.slice(0, Math.round(BAY.length * .9)), -.06), y + 1.05, 1.75, .85, .5); edge('render', BAY, y + 2.8, BAY, y + 4, OCHRE); lid('render', [...BAY, [-2, 4]], y + 2.8, SHADE, false); }

  // ---------- the roof edge swings out once more; behind it the set-back top floor
  { const a = out(ROOF, -1), b = out(ROOF, -.75), c = out(ROOF, -.35); lid('render', [...a, [1, -3], [-3.4, 3]], 19.95, SHADE, false); edge('render', a, 19.95, b, 20.45, OCHRE); edge('render', b, 20.45, c, 20.8, OCHRE); edge('render', c, 20.8, ROOF, 20.92, OCHRE); edge('render', ROOF, 20.92, ROOF, 21.35, OCHRE); edge('render', ROOF, 21.35, out(ROOF, -.25), 21.42, OCHRE); lid('stone', [...out(ROOF, -.25), [1, -3], [-3.4, 3]], 21.3, FLOOR); if (!far) { const r = out(ROOF, -.4); for (const v of [21.7, 22]) { edge('metal', out(r, .015), v, out(r, .015), v + .035, 0x6f6a62); edge('metal', out(r, -.015), v + .035, out(r, .015), v + .035, 0x6f6a62); } walk(r, 1.1, ([x, z]) => bx('metal', .03, .7, .03, 0x6f6a62, x, 21.35, z)); } }
  { const top = [[-1.3, -6.3], [4.45, -.55], [-4, 1.95], [-5.5, -2.3]], t = turned(top); t.forEach((p, i) => { const q = t[(i + 1) % t.length]; if (Math.abs(p[0] - q[0] - (p[1] - q[1])) < .3) return; quad('render', [p[0], 21, p[1]], [q[0], 21, q[1]], [q[0], 24.4, q[1]], [p[0], 24.4, p[1]], OCHRE); }); lid('stone', top, 24.25, FLOOR); }
  quad('render', [-5.5, 0, -2.3], [-3.2, 0, 6.25], [-3.2, 21, 6.25], [-5.5, 21, -2.3], SHADE); quad('render', [-1.3, 0, -6.3], [-5.5, 0, -2.3], [-5.5, 24.4, -2.3], [-1.3, 24.4, -6.3], SHADE); for (const P of [[[-4.4, 21, 2], [-3.2, 21, 6.25], [-3.2, 21.4, 6.25], [-4.4, 25.6, 2]]]) { quad('render', ...P, OCHRE); quad('render', P[1], P[0], P[3], P[2], OCHRE); }
  for (const [x, z, h] of [[-3, -1.5, 26], [-2.2, -3.4, 25.7]]) { bx('render', .7, h - 24.2, .5, OCHRE, x, 24.2, z); turn('metal', [[.1, h], [.1, h + .8], [.2, h + .85], [.02, h + 1.05]], 8, 0x55524c, x, 0, z); }
  // ---------- hand over to the masons' kit: stones that weather, with floodlight at night
  const flood = { color: 0xffd39a, power: .38, lamps: LAMPS }, look = { color: 0xffffff, flood }, KIND = { brick: ['brick', { ...look, color2: 0xdccfc4 }, 1], stone: ['montjuic', { ...look, color2: 0xe4d8c6 }, 0], ashlar: ['montjuic', { ...look, color2: 0xe4d8c6 }, 1], roof: ['tile', { ...look, color2: 0xd8c4b8 }, 1], plain: ['ceramic', { ...look, color2: 0xe6e2da }, 0], gold: ['ceramic', { ...look, color2: 0xe6e2da }, 0], render: ['render', { ...look, color2: 0xe6dcc8 }, 0], metal: ['iron', { ...look, color2: 0xd8b8a0 }, 0] }, lit = {};
  for (const slot in S) {
    if (slot[0] === '=') { mason.add(M.stone(KIND.stone[0], KIND.stone[1]), S[slot]); continue; }
    const name = slot.replace('+', ''); let list = S[slot]; if (!slot.endsWith('+')) { const g = new THREE.BufferGeometry(); for (const [a, key] of [['position', 'p'], ['normal', 'n'], ['color', 'c']]) g.setAttribute(a, new THREE.Float32BufferAttribute(S[slot][key], 3)); list = [g]; }
    if (!KIND[name]) { (lit[name] ||= []).push(...list); continue; }
    const [kind, o, blocks] = KIND[name]; for (const g of list) { const q = M.own(g, { blocks }); mason.add(M.stone(kind, o), mason.near && (blocks || name === 'render') && slot !== 'roof' ? M.fine(q, 1.7) : q); }
  }
  return { ...await mason.done(), parts: lit };
}
