// Conservatori Municipal de Música, Antoni de Falguera i Sivilla 1916-28: a school of music behind two round towers, whose tops widen on steps of stone.
// Towers, wings and roofs measured in the laser scan of the ICGC (LiDAR Territorial, CC BY 4.0). Own frame: u runs south-east along Carrer del Bruc's block, v south-west; the cut corner faces west.
import * as M from '../monument.js';
const R = Math.SQRT1_2, xz = (u, v) => [(u - v) * R, (u + v) * R], OUT = [[-26.4, -15.3], [24.7, -15.3], [24.7, 16.2], [-10.5, 16.2], [-26.4, -.8]], RING = OUT.map(p => xz(...p));
const LAMPS = [[-27, .3, -14, 22], [-27, .3, 0, 22], [-16, .3, -29, 18], [-8, .3, 22, 20], [6, .3, 34, 20], [23, .3, 22, 20]];
export const meta = {
  id: 'conservatori_municipal', name: 'Conservatori Municipal de Música',
  about: 'Antoni de Falguera, who designed it, was a pupil of Puig i Cadafalch; young musicians have practised behind its towers since 1928.',
  kind: 'landmark',
  at: [41.39579, 2.16803],
  covers: [RING],
  solid: [RING],
};

const BRICK = 0x946049, STONE = 0xc2b08c, PALE = 0xcdbd9b, ROUGH = 0x9d917c, CONE = 0x7a4538, TILE = 0x7c5140, WOOD = 0x3f2f26, GLASS = 0x2b363c, FRAME = 0x54504a, IRON = 0x25262a, CREAM = 0xd6cfb8, BLUE = 0x5f7f9c, GOLD = 0xb98f4a;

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
  /** a field of small glazed stones; f(u, v) gives the colour, u and v from 0 to 1 */
  const mosaic = (w, h, x, y, z, f, d = .16) => { if (mid) d *= 3; const nx = far ? 1 : Math.max(2, Math.round(w / d)), ny = far ? 1 : Math.max(2, Math.round(h / d)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = x - w / 2 + w * i / nx, b = a + w / nx, c = y + h * j / ny, e = c + h / ny, hex = f((i + .5) / nx, (j + .5) / ny); if (hex !== null) quad('plain', [a, c, z], [b, c, z], [b, e, z], [a, e, z], hex, .86 + hash(i + x * 7, j) * .2); } };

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
  const rect = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
  const face = (slot, w, y0, y1, hex, x = 0) => { const n = far || mid ? 1 : Math.ceil(w / 5); for (let i = 0; i < n; i++) quad(slot, [x - w / 2 + w * i / n, y0, 0], [x - w / 2 + w * (i + 1) / n, y0, 0], [x - w / 2 + w * (i + 1) / n, y1, 0], [x - w / 2 + w * i / n, y1, 0], hex); };
  /** small field of painted tiles */
  const majolica = (w, h, x, y, z) => mosaic(w, h, x, y, z, (u, v) => Math.abs(u - .5) > .42 || Math.abs(v - .5) > .4 ? BLUE : Math.hypot((u - .5) * w / h, v - .5) < .26 ? GOLD : (Math.floor(u * 14) + Math.floor(v * 7)) % 3 ? CREAM : 0x9db0ba, .14);
  /** tall gothic window: two lights under one arch, a rosette in the head, on a thin sill */
  const gothic = (h, x, y, w, H, z = 0) => { const p = arch(w, H, 'pointed'); h?.push(p.map(([a, b]) => [a + x, b + y])); pane(p, x, y, z - .34); for (let i = 0; i < 2; i++) strip('stone', line(w + i * .4, H + i * .3, 'pointed'), .2, z, z + .1 + i * .08, i ? PALE : STONE, x, y); bx('stone', w + 1, .2, .4, STONE, x, y - .2, z + .1); if (far || mid) return; const g = w / 2; for (const e of [-1, 1]) strip('stone', line(g - .1, H * .68, 'pointed'), .09, z - .3, z - .1, PALE, x + e * g / 2, y); shaft(.08, H * .5, x, y, z - .18); strip('stone', Array.from({ length: 11 }, (_, i) => [w * .17 * Math.cos(i / 10 * TAU), w * .17 * Math.sin(i / 10 * TAU)]), .08, z - .3, z - .1, PALE, x, y + H * .76); bars(w * .94, H * .5, x, y, z - .3, 4, 3); };
  const round = (h, x, y, w, H, z = 0, hex = STONE) => { h?.push(arch(w, H).map(([a, b]) => [a + x, b + y])); pane(arch(w, H), x, y, z - .32); strip('stone', line(w, H), .34, z, z + .09, hex, x, y); bx('stone', w + .9, .18, .28, hex, x, y - .18, z + .06); bars(w * .94, H - w / 2, x, y, z - .28, 2, 2); };
  /** gallery of n small round-headed lights on colonnettes */
  const gallery = (h, x, y, n, g, H, z = 0) => { for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * g; h?.push(arch(g - .2, H).map(([a, b]) => [a + X, b + y])); pane(arch(g - .2, H), X, y, z - .32); if (!mid) strip('stone', line(g - .2, H), .1, z, z + .1, PALE, X, y); if (i && !far) shaft(.09, H - g / 2, X - g / 2, y, z + .02); } bx('stone', n * g + .5, .18, .32, PALE, x, y - .18, z + .06); };
  /** eaves: stone brackets, dark rafters, the edge of the tiles */
  const eaves = (w, y, out = 1) => { bx('stone', w, .42, .14, PALE, 0, y - 1.05, .04); quad('metal', [-w / 2, y - .3, 0], [w / 2, y - .3, 0], [w / 2, y - .1, out], [-w / 2, y - .1, out], WOOD); quad('roof', [-w / 2, y - .1, out + .01], [w / 2, y - .1, out + .01], [w / 2, y + .06, out + .01], [-w / 2, y + .06, out + .01], TILE); if (far || mid) return; for (let i = 0, n = Math.round(w / 1.05); i < n; i++) { const x = -w / 2 + (i + .5) * w / n; bx('stone', .26, .5, .38, STONE, x, y - 1.08, .18); bx('metal', .2, .24, out - .1, WOOD, x, y - .52, out / 2); } for (let i = 0, n = Math.round(w / .3); i < n; i++) turn('roof', [[.07, 0], [.07, .1]], 5, TILE, -w / 2 + (i + .5) * w / n, y + .02, out - .02); };
  const quoins = (x, y0, y1, s) => { if (far || mid) return; for (let i = 0; i < (y1 - y0) / .62; i++) { const q = i % 2 ? .95 : .55; bx('stone', q, .6, .08, i % 3 ? STONE : PALE, x + s * q / 2, y0 + i * .62, .02); } };
  /** a brick front in the manner of the side streets */
  const side = (w, n, o = {}) => { const h = [], g = w / n, y1 = o.top || 17; if (!far) for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * g; if (o.skip?.(x)) continue; const W = 1.35; h.push(rect(x, 7.3, W, 3), rect(x, 2, W, 2.3)); for (const [y, H] of [[7.3, 3]]) { pane(rect(0, 0, W, H), x, y, -.32); bars(W, H, x, y, -.28, 2, 3); for (const e of [-1, 1]) bx('stone', .4, H + .5, .12, STONE, x + e * (W / 2 + .2), y - .05, .02); bx('stone', W + 1.1, .5, .14, STONE, x, y + H, .03); bx('stone', W + 1.1, .16, .3, PALE, x, y - .2, .08); } majolica(W + .1, .62, x, 6.42, .05); round(h, x, 12.7, 1.15, 2.4); }
    const up = h.filter(p => p[0][1] > 5.6); wall(w, 5.6, y1, up, BRICK); face('ashlar', w, -4, 5.4, ROUGH); bx('stone', w, .32, .3, STONE, 0, 5.4, .06); bx('stone', w, .14, .14, STONE, 0, 11.6, .03); if (!far) for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * g; if (o.skip?.(x)) continue; pane(rect(0, 0, 1.35, 2.3), x, 2, .03); bars(1.35, 2.3, x, 2, .06, 2, 3, IRON); for (const e of [-1, 1]) bx('stone', .34, 2.7, .16, STONE, x + e * .84, 1.8, .06); bx('stone', 2, .4, .18, STONE, x, 4.3, .07); } if (!o.plain) eaves(w + (o.more || 0), y1 + .3); quoins(-w / 2, 5.7, y1 - 1.1, 1); quoins(w / 2, 5.7, y1 - 1.1, -1); };

  const E = OUT.map(p => xz(...p)), mid4 = xz(0, 0);
  front(E[0], E[1], mid4, w => side(w, 12)); front(E[1], E[2], mid4, w => side(w, 7)); front(E[2], E[3], mid4, w => side(w, 8)); front(E[4], E[0], mid4, w => side(w, 3));

  // ---------- the cut corner, all of stone
  on(-20, 0, -7.55, -PI / 2, () => {
    const w = 15.4, h = []; for (const x of [-4.4, 4.4]) gothic(h, x, 3.2, 2.1, 5.4); for (const x of [-4.4, 0, 4.4]) round(h, x, 11.6, 1.05, 2.3); gallery(h, 0, 15.9, 9, 1.12, 1.95); h.push(arch(2.5, 6.8, 'pointed').map(([a, b]) => [a, b + .3]));
    if (far || mid) face('ashlar', w, -1, 20, STONE); else add('ashlar', k.plate([[-w / 2, -1], [w / 2, -1], [w / 2, 20], [-w / 2, 20]], .5, STONE, h).translate(0, 0, -.25));
    pane(arch(2.5, 6.8, 'pointed'), 0, .3, -.4, 0x2a201a); for (let i = 0; i < 4; i++) strip('stone', line(2.5 + i * .4, 6.8 + i * .26, 'pointed'), .2, 0, .14 + i * .1, i % 2 ? STONE : PALE, 0, .3); if (!far) { bx('metal', 2.4, .16, .1, WOOD, 0, 3.4, -.34); for (const e of [-1, 0, 1]) bx('metal', .14, e ? 4.6 : 6.2, .1, WOOD, e * 1.15, .3, -.34); for (const e of [-1, 1]) bx('metal', 1, 2.9, .06, 0x4a3426, e * .58, .35, -.36); for (let i = 0; i < 4; i++) for (const e of [-1, 1]) bx('stone', .5, 3.4 - (3 - i) * .9, .2, STONE, e * (2.35 - i * .55), 6.2 + i * .9, .1); bx('stone', 1.2, .5, .5, PALE, 0, 9.6, .22); }
    for (let i = 0; i < 4; i++) bx('stone', 4.4 + i * .6, .16, 1 + i * .36, ROUGH, 0, .16 * (3 - i) - .3, .5 + i * .18); for (const y of [9.95, 14.6]) bx('stone', w, .2, .26, PALE, 0, y, .05); bx('ashlar', w, 1.4, .2, ROUGH, 0, -.4, .08); eaves(w, 20.35, 1.1); if (!far) for (const x of [-1.4, 0, 1.4]) { const a = [x * .6, 10.4, .2], b = [x * 1.3, 11.4, 2.4], c = .04; quad('metal', [a[0] - c, a[1], a[2]], [a[0] + c, a[1], a[2]], [b[0] + c, b[1], b[2]], [b[0] - c, b[1], b[2]], PALE); quad('metal', [a[0] + c, a[1], a[2]], [a[0] - c, a[1], a[2]], [b[0] - c, b[1], b[2]], [b[0] + c, b[1], b[2]], PALE); }
  });
  quad('roof', [-21.1, 20.4, -15.4], [-21.1, 20.4, .3], [-16.9, 22.6, .3], [-16.9, 22.6, -15.4], TILE); quad('roof', [-12.8, 20.1, .3], [-12.8, 20.1, -15.4], [-16.9, 22.6, -15.4], [-16.9, 22.6, .3], TILE); on(-13.2, 0, -7.55, PI / 2, () => face('brick', 15.6, 16, 20.2, BRICK));

  // ---------- the two round towers
  for (const [x, z, s] of [[-17.7, -17.05, 1], [-17.6, 2, -1]]) on(x, 0, z, 0, () => {
    const r = 2.45, n = 14, a0 = s > 0 ? -2.05 : -1.05; turn('ashlar', [[r + .12, -1], [r + .12, 2.4], [r, 2.6], [r, 9.9]], 28, STONE); turn('ashlar', [[r, 9.9], [r, 20.2]], 28, STONE); for (const y of [2.5, 9.95, 14.6, 20.2]) turn('stone', [[r, y], [r + .16, y + .08], [r + .16, y + .2], [r, y + .28]], 28, PALE);
    on(0, 0, 0, a0, () => { const Z = r + .02; pane(arch(1.5, 4.9, 'pointed'), 0, 3.6, Z + .02); for (let i = 0; i < 2; i++) strip('stone', line(1.5 + i * .4, 4.9 + i * .3, 'pointed'), .2, Z - .3, Z + .12 + i * .08, i ? PALE : STONE, 0, 3.6); if (!far && !mid) { shaft(.08, 3, 0, 3.6, Z + .08); for (const e of [-1, 1]) strip('stone', line(.62, 3.5, 'pointed'), .08, Z, Z + .1, PALE, e * .37, 3.6); strip('stone', Array.from({ length: 9 }, (_, i) => [.26 * Math.cos(i / 8 * TAU), .26 * Math.sin(i / 8 * TAU)]), .08, Z, Z + .1, PALE, 0, 7.45); } pane(arch(.95, 2.1), 0, 11.6, Z + .02); strip('stone', line(.95, 2.1), .32, Z - .2, Z + .1, PALE, 0, 11.6); bx('stone', 1.8, .18, .4, PALE, 0, 11.42, Z - .05); });
    for (const e of [-1, 0, 1]) on(0, 0, 0, a0 + e * .44, () => { pane(arch(.8, 1.9), 0, 15.5, r + .03); strip('stone', line(.8, 1.9), .13, r - .1, r + .13, PALE, 0, 15.5); if (e < 1) on(0, 0, 0, .22, () => shaft(.1, 1.5, 0, 15.5, r + .1)); bx('stone', 1.12, .18, .3, PALE, 0, 15.32, r + .02); });
    // the head: tiles between posts, five steps outwards, a heavy ring, brackets
    turn('gold', [[r - .06, 20.45], [r - .06, 21.6]], 28, CREAM); turn('stone', [[r - .4, 21.6], [r - .4, 24.4]], 20, 0x2a2620); turn('stone', [[r - .3, 21.55], [r + .06, 21.6], [r + .06, 21.8], [r - .4, 21.85]], 28, PALE);
    for (let i = 0; i < n; i++) on(0, 0, 0, i / n * TAU, () => { bx('stone', .34, 2, .5, STONE, 0, 20.4, r - .1); if (!far) for (let j = 0; j < 4; j++) bx('stone', .36 + j * .1, .56, .7 + j * .3, j % 2 ? PALE : STONE, 0, 22.1 + j * .54, r - .1 + j * .14); if (far || mid) return; on(0, 0, 0, PI / n, () => { mosaic(.72, .85, 0, 20.62, r, (u, v) => Math.abs(v - .5) > .38 ? BLUE : (Math.floor(u * 5) + Math.floor(v * 6)) % 2 ? CREAM : 0xa8a07a, .14); }); });
    turn('stone', [[r + .35, 23.9], [r + .85, 24.1], [r + .95, 24.3], [r + .95, 24.75], [r + 1.02, 24.9], [r + 1.02, 25.35], [r + 1.45, 25.45], [r + 1.5, 25.65]], 32, STONE); if (!far && !mid) for (let i = 0; i < 28; i++) on(0, 0, 0, i / 28 * TAU, () => bx('stone', .24, .42, .42, PALE, 0, 24.98, r + 1.18));
    const C = [[r + 1.5, 25.62], [3.2, 25.8], [2.45, 26.2], [1.85, 26.75], [1.35, 27.6], [.9, 28.8], [.52, 30.4]], N = far ? 8 : mid ? 14 : 32; for (let j = 0; j < C.length - 1; j++) { const m = far || mid ? 1 : 4; for (let q = 0; q < m; q++) for (let i = 0; i < N; i++) { const f = (a, t) => C[j][a] + (C[j + 1][a] - C[j][a]) * t, P = (t, i_) => { const b = i_ / N * TAU; return [f(0, t) * Math.sin(b), f(1, t), f(0, t) * Math.cos(b)]; }; quad('roof', P(q / m, i), P(q / m, i + 1), P((q + 1) / m, i + 1), P((q + 1) / m, i), CONE, .85 + hash(i, j * 4 + q) * .28); } }
    turn('gold', [[.56, 30.2], [.66, 30.5], [.55, 30.9], [.62, 31.2], [.36, 31.6], [.42, 31.9], [.2, 32.1]], 10, 0x4c5a4a); turn('stone', [[.2, 32], [.52, 32.2], [.58, 32.6], [.4, 32.95], [.1, 33]], 8, CREAM); turn('metal', [[.06, 33], [.05, 33.4], [.17, 33.55], [.05, 33.7], [.015, 34.9]], 6, IRON);
  });

  // ---------- roofs of the wings: outer slope, inner slope, flat court between
  { const r = turned(RING), o = grow(r, 1), t = grow(r, -3.6), i = grow(r, -7.4); band('roof', o, 17.34, t, 19.75, TILE); band('roof', t, 19.75, i, 16.9, TILE); if (!far && !mid) r.forEach((_, n) => { const m = (n + 1) % r.length, L = Math.hypot(t[m][0] - t[n][0], t[m][1] - t[n][1]); for (let j = 1; j < L / .55; j++) { const f = j / (L / .55), a = [t[n][0] + (t[m][0] - t[n][0]) * f, t[n][1] + (t[m][1] - t[n][1]) * f], l = Math.hypot(o[m][0] - o[n][0], o[m][1] - o[n][1]), d = [(o[m][0] - o[n][0]) / l, (o[m][1] - o[n][1]) / l], nr = [d[1], -d[0]], s = Math.sign((o[n][0] - t[n][0]) * nr[0] + (o[n][1] - t[n][1]) * nr[1]), b = [a[0] + nr[0] * s * 4.6, a[1] + nr[1] * s * 4.6], w = [d[0] * .09, d[1] * .09]; quad('roof', [b[0] - w[0], 17.42, b[1] - w[1]], [b[0] + w[0], 17.42, b[1] + w[1]], [a[0] + w[0], 19.84, a[1] + w[1]], [a[0] - w[0], 19.84, a[1] - w[1]], TILE, .8 + hash(j, n) * .35); quad('roof', [b[0] + w[0], 17.42, b[1] + w[1]], [b[0] - w[0], 17.42, b[1] - w[1]], [a[0] - w[0], 19.84, a[1] - w[1]], [a[0] + w[0], 19.84, a[1] + w[1]], TILE, .8 + hash(j, n) * .35); } });
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(i.map(p => new THREE.Vector2(...p)), [])) { const P = [a, b, c].map(q => [i[q][0], 16.9, i[q][1]]), s = (i[b][0] - i[a][0]) * (i[c][1] - i[a][1]) - (i[b][1] - i[a][1]) * (i[c][0] - i[a][0]); tri('stone', ...(s > 0 ? [P[0], P[2], P[1]] : P), 0x9b8f7f); } }
  // two square pavilions above the eaves, with a little gallery under a steep hat
  for (const [u, v] of [[-17.1, -12], [21.1, 6.7]]) on(...[xz(u, v)].map(p => [p[0], 0, p[1]])[0], -PI / 4, () => {
    for (let i = 0; i < 4; i++) on(0, 0, 0, i * PI / 2, () => { on(0, 0, 3.62, 0, () => { const h = []; gallery(h, 0, 18.6, 4, 1.1, 1.45); wall(7.24, 16.4, 21, h, BRICK); eaves(7.3, 21.35, .95); quoins(-3.62, 17.2, 20, 1); quoins(3.62, 17.2, 20, -1); }); const Q = [[4.6, 21.3], [3.1, 21.75], [1.8, 23.3], [.75, 25.2], [.1, 27.6]]; for (let j = 0; j < 4; j++) { const [a, y] = Q[j], [b, Y] = Q[j + 1]; quad('roof', [-a, y, a], [a, y, a], [b, Y, b], [-b, Y, b], CONE); } }); turn('gold', [[.2, 27.4], [.3, 27.7], [.1, 28]], 8, 0x4c5a4a); turn('metal', [[.04, 28], [.015, 29]], 4, IRON);
  });
  // the hall in the middle, higher than the wings
  { const P = (u, y, v) => { const [x, z] = xz(u, v); return [x, y, z]; }, [a, b, c, d, m] = [2.1, 15.6, -5.9, 7, 8.85]; for (const [p, q] of [[[a, c], [a, d]], [[b, c], [b, d]]]) front(xz(...p), xz(...q), xz(m, .5), w => face('brick', w, 16.8, 19.6, BRICK)); for (const v of [c, d]) front(xz(a, v), xz(b, v), xz(m, .5), w => { face('brick', w, 16.8, 19.6, BRICK); tri('brick', [-w / 2, 19.6, 0], [w / 2, 19.6, 0], [0, 24.6, 0], BRICK); if (!far) { strip('stone', [[w / 2 + .1, 19.7], [0, 24.7]], .22, -.4, .12, PALE); strip('stone', [[0, 24.7], [-w / 2 - .1, 19.7]], .22, -.4, .12, PALE); pane(arch(3, 2.2), 0, 19.8, .04); } }); quad('roof', P(a - .4, 19.4, d), P(m, 24.15, d), P(m, 24.15, c), P(a - .4, 19.4, c), TILE); quad('roof', P(b + .4, 19.4, c), P(m, 24.15, c), P(m, 24.15, d), P(b + .4, 19.4, d), TILE); }
  // ---------- hand over to the masons' kit: stones that weather, with floodlight at night
  const flood = { color: 0xffd39a, power: .38, lamps: LAMPS }, look = { color: 0xffffff, flood }, KIND = { brick: ['brick', { ...look, color2: 0xdccfc4 }, 1], stone: ['montjuic', { ...look, color2: 0xe4d8c6 }, 0], ashlar: ['montjuic', { ...look, color2: 0xe4d8c6 }, 1], roof: ['tile', { ...look, color2: 0xd8c4b8 }, 1], plain: ['ceramic', { ...look, color2: 0xe6e2da }, 0], gold: ['ceramic', { ...look, color2: 0xe6e2da }, 0], metal: ['iron', { ...look, color2: 0xd8b8a0 }, 0] }, lit = {};
  for (const slot in S) {
    if (slot[0] === '=') { mason.add(M.stone(KIND.stone[0], KIND.stone[1]), S[slot]); continue; }
    const name = slot.replace('+', ''); let list = S[slot]; if (!slot.endsWith('+')) { const g = new THREE.BufferGeometry(); for (const [a, key] of [['position', 'p'], ['normal', 'n'], ['color', 'c']]) g.setAttribute(a, new THREE.Float32BufferAttribute(S[slot][key], 3)); list = [g]; }
    if (!KIND[name]) { (lit[name] ||= []).push(...list); continue; }
    const [kind, o, blocks] = KIND[name]; for (const g of list) { const q = M.own(g, { blocks }); mason.add(M.stone(kind, o), mason.near && blocks && slot !== 'roof' ? M.fine(q, 1.7) : q); }
  }
  return { ...await mason.done(), parts: lit };
}
