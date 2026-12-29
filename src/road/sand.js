// The shape of the beaches. The map gives them as flat triangles (numbers 22 to 25 of a tile's row in ground.json); here they are cut finer towards the water and bent down into it.
// A long sum, so cells-worker.js does it beside the game. No three.js here. How sand looks is in beach.js.
import { Grid } from '../grid.js';
export const WATER = -1.7; // how high the water stands
export const FALL = 22, TOP = .02;
/** How high the sand lies, d metres up the beach from the water's edge. */
export const sandHeight = d => { const t = Math.min(1, Math.max(0, d) / FALL); return WATER + .012 + (TOP - WATER - .012) * (1 - (1 - t) ** 2.2); };

/** Edges that belong to one triangle only, as [x, z, x, z]. */
function rim(v, I) { const m = new Map(), key = i => Math.round(v[i * 2] * 50) + ',' + Math.round(v[i * 2 + 1] * 50); for (let i = 0; i < I.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const p = I[i + a], q = I[i + b], A = key(p), B = key(q); if (A === B) continue; const k = A < B ? A + '|' + B : B + '|' + A; m.set(k, m.has(k) ? null : [v[p * 2], v[p * 2 + 1], v[q * 2], v[q * 2 + 1]]); } return [...m.values()].filter(Boolean); }
export const off = (x, z, s) => { const dx = s[2] - s[0], dz = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1e-9))); return Math.hypot(s[0] + dx * t - x, s[1] + dz * t - z); };

/** All sand of the map in world metres. ground.json keeps it tile by tile: numbers 22 to 25 of a tile's row are first point, points, first index, indices. */
export function sandOf(gp) {
  const V = gp.get('v'), J = gp.get('i'), v = [], I = [], T = gp.head.tile; for (const t of gp.head.tiles) { const [vo, vn, io, ii] = t.slice(22, 26), n = v.length / 2; if (!ii) continue; for (let i = vo; i < vo + vn; i++) v.push((V[i * 2] - 2000) / 100 + t[0] * T, (V[i * 2 + 1] - 2000) / 100 + t[1] * T); for (let i = io; i < io + ii; i++) I.push(J[i] + n); } return { v, I };
}

/** The water's edge of a whole map: flat list x, z, x, z. Slow; tools/cells.mjs gives every cell its part. */
export function shoreOf(gp) {
  const { v, I } = sandOf(gp), shore = []; if (!I.length) return shore; const wet = new Grid(16), sea = rim(gp.get('river.v'), gp.get('river.i')); for (const s of sea) wet.add(s, s[0], s[1], s[2], s[3]);
  for (const s of rim(v, I)) { const n = Math.max(1, Math.ceil(Math.hypot(s[2] - s[0], s[3] - s[1]) / 8)); for (let i = 0; i < n; i++) { const c = [0, 1].flatMap(k => [s[0] + (s[2] - s[0]) * (i + k) / n, s[1] + (s[3] - s[1]) * (i + k) / n]), x = (c[0] + c[2]) / 2, z = (c[1] + c[3]) / 2; if (wet.near(x, z, 1.2).some(q => off(x, z, q) < 1.2)) shore.push(...c); } } return shore;
}
/**
 * Cuts triangles until no edge is longer than its place allows. Whether an edge is cut depends on that edge alone, so neighbours always agree.
 * P: flat list x, z that new corners are added to; D: what dist(x, z) says of each corner; least: edges up to this length are left alone; most(d): the longest edge at distance d. -> flat list of corner numbers
 */
export function finer(P, D, todo, dist, least, most) {
  const mids = new Map(), done = [];
  const cut = (a, b) => { const k = a < b ? a * 4194304 + b : b * 4194304 + a; if (mids.has(k)) return mids.get(k); const L = Math.hypot(P[a * 2] - P[b * 2], P[a * 2 + 1] - P[b * 2 + 1]), x = (P[a * 2] + P[b * 2]) / 2, z = (P[a * 2 + 1] + P[b * 2 + 1]) / 2, d = L > least ? dist(x, z) : 0; let m = -1; if (L > least && L > Math.max(least, most(Math.min(d, D[a], D[b])))) { m = P.length / 2; P.push(x, z); D.push(d); } mids.set(k, m); return m; };
  while (todo.length) { const next = []; for (const [a, b, c] of todo) { const p = cut(a, b), q = cut(b, c), r = cut(c, a), n = (p >= 0) + (q >= 0) + (r >= 0); if (!n) done.push(a, b, c); else if (n === 3) next.push([a, p, r], [p, b, q], [r, q, c], [p, q, r]); else { const [A, B, C, x, y] = n === 1 ? (p >= 0 ? [a, b, c, p] : q >= 0 ? [b, c, a, q] : [c, a, b, r]) : p < 0 ? [a, b, c, q, r] : q < 0 ? [b, c, a, r, p] : [c, a, b, p, q]; if (n === 1) next.push([A, x, C], [x, B, C]); else next.push([A, B, x], [A, x, y], [y, x, C]); } } todo = next; if (P.length > 1.2e6) { for (const t of todo) done.push(...t); break; } } return done;
}
/** Triangles wound so that they look up. */
export const upward = (P, done) => { for (let i = 0; i < done.length; i += 3) { const [a, b, c] = [done[i], done[i + 1], done[i + 2]], up = (P[b * 2 + 1] - P[a * 2 + 1]) * (P[c * 2] - P[a * 2]) - (P[b * 2] - P[a * 2]) * (P[c * 2 + 1] - P[a * 2 + 1]); if (up < 0) { done[i + 1] = c; done[i + 2] = b; } } return done; };
/** In blocks of 256 m, so that a beach behind you costs nothing: [{ index, box }]. */
export function inBlocks(P, pos, done) {
  const blocks = new Map(), n = pos.length / 3; for (let i = 0; i < done.length; i += 3) { const k = Math.floor(P[done[i] * 2] / 256) + ',' + Math.floor(P[done[i] * 2 + 1] / 256); if (!blocks.has(k)) blocks.set(k, []); blocks.get(k).push(done[i], done[i + 1], done[i + 2]); }
  return [...blocks.values()].map(L => { const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const i of L) for (let k = 0; k < 3; k++) { const q = pos[i * 3 + k]; if (q < box[k]) box[k] = q; if (q > box[k + 3]) box[k + 3] = q; } return { index: n > 65535 ? Uint32Array.from(L) : Uint16Array.from(L), box }; });
}
/** Works out the beaches of one cell, or returns null where it has none: { pos, nor, ad, blocks: [{ index, box }] }. The cell's shore reaches 70 m past its rim, so that neighbours bend their sand alike. */
export function sandShape(gp) {
  const { v, I } = sandOf(gp); if (!I.length) return null; const shore = gp.get('shore'), G = new Grid(16); for (let i = 0; i < shore.length; i += 4) { const c = shore.subarray(i, i + 4); G.add(c, c[0], c[1], c[2], c[3]); }
  const dist = (x, z) => { for (const r of [16, 64]) { let d = 1e9; for (const s of G.near(x, z, r)) d = Math.min(d, off(x, z, s)); if (d < r) return d; } return 64; };
  const P = Array.from(v), D = []; for (let i = 0; i < P.length; i += 2) D.push(dist(P[i], P[i + 1])); const n0 = P.length / 2, own = new Map(), id = Array.from({ length: n0 }, (_, i) => { const k = Math.round(P[i * 2] * 50) + ',' + Math.round(P[i * 2 + 1] * 50); if (!own.has(k)) own.set(k, i); return own.get(k); });
  const todo = []; for (let i = 0; i < I.length; i += 3) { const t = [id[I[i]], id[I[i + 1]], id[I[i + 2]]]; if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) todo.push(t); }
  const done = finer(P, D, todo, dist, 2.4, d => Math.min(40, (d - 4) * .55)), height = sandHeight;
  const n = P.length / 2, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), ad = new Float32Array(n); for (let i = 0; i < n; i++) { const x = P[i * 2], z = P[i * 2 + 1]; pos[i * 3] = x; pos[i * 3 + 1] = height(D[i]); pos[i * 3 + 2] = z; ad[i] = D[i]; const h = .5, near = D[i] < FALL + 1, sx = near ? (height(dist(x + h, z)) - height(dist(x - h, z))) / (2 * h) : 0, sz = near ? (height(dist(x, z + h)) - height(dist(x, z - h))) / (2 * h) : 0, l = Math.hypot(sx, 1, sz); nor[i * 3] = -sx / l; nor[i * 3 + 1] = 1 / l; nor[i * 3 + 2] = -sz / l; }
  return { pos, nor, ad, blocks: inBlocks(P, pos, upward(P, done)) };
}
