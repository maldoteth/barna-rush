import { heightOf } from './land-grid.js';
import { BLOCK, TILE, SPAN, FINE, NEAR, WIDE, WORLD, GROUP, OUT, CLOSE, REACHES, OPEN, SECTORS } from './seen-grid.js';

const UNIT = 16, NONE = -32768, PAD = 8, RAYS = 2048, ROOFS = 768, TURN = Math.PI * 2, ALL = -1;
let land = null;
const blocks = new Map(), built = new Map(), roofs = new Map(), ready = new Set(), things = new Map();

/** The points of a shape as true places, three numbers each. */
function placed({ p, q, at, k, step = 3, matrix: m, lift, lies, base }) {
  const src = p || q, n = src.length / step, out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const o = i * step, x = p ? src[o] : at[0] + src[o] * k[0], y = p ? src[o + 1] : at[1] + src[o + 1] * k[1], z = p ? src[o + 2] : at[2] + src[o + 2] * k[2];
    const X = m[0] * x + m[4] * y + m[8] * z + m[12], Z = m[2] * x + m[6] * y + m[10] * z + m[14];
    out[i * 3] = X; out[i * 3 + 1] = m[1] * x + m[5] * y + m[9] * z + m[13] + (base ? base[i * 2] : lies ? heightOf(land, X, Z) : lift); out[i * 3 + 2] = Z;
  }
  return out;
}

/** Calls each(column, row) for every square of `size` metres that a triangle touches. */
function squares(ax, az, bx, bz, cx, cz, size, each) {
  const i0 = Math.floor(Math.min(ax, bx, cx) / size), i1 = Math.floor(Math.max(ax, bx, cx) / size), j0 = Math.floor(Math.min(az, bz, cz) / size), j1 = Math.floor(Math.max(az, bz, cz) / size);
  if (i0 === i1 || j0 === j1) { for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) each(i, j); return; }
  const way = Math.sign((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) || 1, edge = (x0, z0, x1, z1) => { const nx = -(z1 - z0) * way, nz = (x1 - x0) * way; return [nx, nz, nx * x0 + nz * z0]; }, E = [edge(ax, az, bx, bz), edge(bx, bz, cx, cz), edge(cx, cz, ax, az)];
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) if (E.every(([nx, nz, d]) => nx * (nx > 0 ? i + 1 : i) * size + nz * (nz > 0 ? j + 1 : j) * size >= d - 1e-6)) each(i, j);
}

/** What a thing takes up seen from above: for each square the height of its top, in groups of GROUP by GROUP squares with the height of the tallest. */
function columns(P, ix, size) {
  const span = size === FINE ? NEAR : size === TILE ? SPAN : WORLD, wide = span / GROUP, HALF = 8192, groups = new Map(), n = ix ? ix.length : P.length / 3; let count = 0;
  for (let t = 0; t < n; t += 3) {
    const a = (ix ? ix[t] : t) * 3, b = (ix ? ix[t + 1] : t + 1) * 3, c = (ix ? ix[t + 2] : t + 2) * 3, y = Math.max(P[a + 1], P[b + 1], P[c + 1]) + .3;
    squares(P[a], P[a + 2], P[b], P[b + 2], P[c], P[c + 2], size, (i, j) => { const k = ((i >> 3) + HALF) * HALF * 2 + (j >> 3) + HALF; let g = groups.get(k); if (!g) groups.set(k, g = { i: i >> 3, j: j >> 3, y: -1e9, top: new Map() }); if (y > g.y) g.y = y; const q = (j & 7) << 3 | i & 7, v = g.top.get(q); if (v === undefined) count++; if (v === undefined || v < y) g.top.set(q, y); });
  }
  const m = groups.size, all = { size, group: new Uint32Array(m), crest: new Float32Array(m), from: new Uint32Array(m + 1), I: new Int16Array(m), J: new Int16Array(m), at: new Uint32Array(count), high: new Float32Array(count) }; let o = 0, e = 0;
  for (const g of groups.values()) { all.I[e] = g.i; all.J[e] = g.j; all.group[e] = (g.j & wide - 1) * wide + (g.i & wide - 1); all.crest[e] = g.y; all.from[e++] = o; for (const [q, y] of g.top) { all.at[o] = (g.j * GROUP + (q >> 3) & span - 1) * span + (g.i * GROUP + (q & 7) & span - 1); all.high[o++] = y; } } all.from[e] = o; return all;
}

/** Roofs of one piece of the town, a dot a metre. What stands on nothing (a house over a passage) hides nothing below it. */
function raster(P, ix, raisedFloors = []) {
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let i = 0; i < P.length; i += 3) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]); }
  x0 = Math.floor(x0); z0 = Math.floor(z0); const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(z1) - z0 + 1, under = new Float32Array(w * h).fill(1e9), over = new Float32Array(w * h).fill(-1e9), low = new Float32Array(w * h).fill(-1e9), high = new Float32Array(w * h).fill(-1e9);
  const pass = (up, put) => {
    for (let t = 0; t < ix.length; t += 3) {
      const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3, ax = P[a] - x0, ay = P[a + 1], az = P[a + 2] - z0, ux = P[b] - x0 - ax, uy = P[b + 1] - ay, uz = P[b + 2] - z0 - az, vx = P[c] - x0 - ax, vy = P[c + 1] - ay, vz = P[c + 2] - z0 - az;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 1e-9 || (up ? ny < l * .2 : ny > -l * .5)) continue;
      const i0 = Math.max(0, Math.floor(ax + Math.min(0, ux, vx))), i1 = Math.min(w - 1, Math.floor(ax + Math.max(0, ux, vx))), j0 = Math.max(0, Math.floor(az + Math.min(0, uz, vz))), j1 = Math.min(h - 1, Math.floor(az + Math.max(0, uz, vz)));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i + .5 - ax, z = j + .5 - az, q = (uz * x - ux * z) / ny, p = (vx * z - vz * x) / ny; if (p < -1e-6 || q < -1e-6 || p + q > 1 + 1e-6) continue; put(j * w + i, ay + uy * p + vy * q); }
    }
  };
  const below = (k, y) => { if (y < under[k]) under[k] = y; if (y > over[k]) over[k] = y; }; pass(false, below); for (const [y, ring] of raisedFloors) fill(ring, x0, z0, w, h, k => below(k, y));
  pass(true, (k, y) => { if (y < under[k] + .1) { if (y > low[k]) low[k] = y; } else if (y > high[k]) high[k] = y; });
  const top = new Int16Array(w * h); for (let k = 0; k < top.length; k++) { const free = under[k] === 1e9, y = free ? low[k] : low[k] >= under[k] - 1.1 && over[k] < under[k] + 1 ? Math.max(high[k], low[k]) : low[k]; top[k] = y < -1e8 ? NONE : Math.floor(y * UNIT); }
  return { x0, z0, w, h, top };
}

/** Calls put(dot) for each dot whose middle lies in a ring of x, z. */
function fill(R, x0, z0, w, h, put) {
  const n = R.length / 2; let lo = 1e9, hi = -1e9; for (let i = 1; i < R.length; i += 2) { lo = Math.min(lo, R[i]); hi = Math.max(hi, R[i]); }
  for (let j = Math.max(0, Math.floor(lo - z0)); j <= Math.min(h - 1, Math.floor(hi - z0)); j++) { const z = j + z0 + .5, X = []; for (let a = 0, b = n - 1; a < n; b = a++) { const za = R[a * 2 + 1], zb = R[b * 2 + 1]; if (za > z !== zb > z) X.push(R[a * 2] + (R[b * 2] - R[a * 2]) * (z - za) / (zb - za) - x0); } X.sort((p, q) => p - q); for (let e = 0; e + 1 < X.length; e += 2) for (let i = Math.max(0, Math.ceil(X[e] - .5)); i <= Math.min(w - 1, Math.floor(X[e + 1] - .5)); i++) put(j * w + i); }
}

const touching = r => { const L = []; for (let i = Math.floor((r.x0 - PAD) / BLOCK); i <= Math.floor((r.x0 + r.w + PAD) / BLOCK); i++) for (let j = Math.floor((r.z0 - PAD) / BLOCK); j <= Math.floor((r.z0 + r.h + PAD) / BLOCK); j++) L.push([i, j]); return L; };
/** A square of the town whose roofs came or went. Without them it hides nothing until it is drawn again. */
function stale(r, gone) { for (const [i, j] of touching(r)) { const k = i + ',' + j, b = blocks.get(k) || { i, j, solid: null }; b.stale = true; if (gone) b.solid = null; blocks.set(k, b); } }

/** The least of the 2 r + 1 dots round each dot, along one line of the picture and then across. */
function shrink(src, w, r, tmp, out, n) {
  for (let y = 0; y < w; y++) for (let x = r; x < w - r; x++) { const o = y * w + x; let m = src[o]; for (let d = 1; d <= r; d++) { const a = src[o - d], b = src[o + d]; if (a < m) m = a; if (b < m) m = b; } tmp[o] = m; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y + PAD) * w + x + PAD; let m = tmp[o]; for (let d = 1; d <= r; d++) { const a = tmp[o - d * w], b = tmp[o + d * w]; if (a < m) m = a; if (b < m) m = b; } out[y * n + x] = m; }
}
const side = BLOCK + PAD * 2, board = new Int16Array(side * side), spare = new Int16Array(side * side);
/** Draws a square of the town anew: the roofs and that picture shrunk by each of REACHES. */
function draw(b) {
  const x0 = b.i * BLOCK - PAD, z0 = b.j * BLOCK - PAD; board.fill(NONE); let any = false;
  for (const r of roofs.values()) {
    const a0 = Math.max(0, r.x0 - x0), a1 = Math.min(side, r.x0 + r.w - x0), c0 = Math.max(0, r.z0 - z0), c1 = Math.min(side, r.z0 + r.h - z0); if (a0 >= a1 || c0 >= c1) continue; any = true;
    for (let y = c0; y < c1; y++) for (let x = a0, o = (y + z0 - r.z0) * r.w + a0 + x0 - r.x0, k = y * side + a0; x < a1; x++, o++, k++) if (r.top[o] > board[k]) board[k] = r.top[o];
  }
  b.stale = false; if (!any) { b.solid = null; return; }
  b.solid = REACHES.map((r, k) => { const out = b.solid?.[k] || new Int16Array(BLOCK * BLOCK); shrink(board, side, Math.ceil(r + .5), spare, out, BLOCK); return out; });
}

const coarse = new Float32Array(SPAN * SPAN), row = new Float32Array(SPAN * SPAN), close = new Float32Array(NEAR * NEAR), rise = new Float32Array(RAYS), BIG = 1 << 22, sheet = span => ({ free: new Float32Array((span / GROUP) ** 2), span }), lots = sheet(SPAN), yards = sheet(NEAR), far = new Float32Array(WORLD * WORLD), when = new Uint32Array(WORLD * WORLD), farther = new Float32Array((WORLD / GROUP) ** 2), whenever = new Uint32Array((WORLD / GROUP) ** 2); let turn = 0, lid = null;
/** Each square takes the least of the nine round it: what stands at the rim of a square, or a little behind a wall, counts as open. */
function spread(a, out, n) {
  const e = n - 1; for (let j = 0; j < n; j++) { const o = j * n; for (let i = 0; i < n; i++) { const x = a[o + (i - 1 & e)], y = a[o + i], z = a[o + (i + 1 & e)]; row[o + i] = x < y ? x < z ? x : z : y < z ? y : z; } }
  for (let j = 0; j < n; j++) { const o = j * n, u = (j - 1 & e) * n, d = (j + 1 & e) * n; for (let i = 0; i < n; i++) { const x = row[u + i], y = row[o + i], z = row[d + i]; out[o + i] = x < y ? x < z ? x : z : y < z ? y : z; } }
}
/** The least of each group of squares. */
function gather(a, { free, span }) { const n = span / GROUP; free.fill(1e9); for (let j = 0; j < span; j++) for (let i = 0; i < span; i++) { const v = a[j * span + i], g = (j >> 3) * n + (i >> 3); if (v < free[g]) free[g] = v; } }

/** Limits blocking walls on slopes where the ground can leave a gap below a distant building. */
function roofRange(x, z) {
  if (!land) return 80;
  let lo = Infinity, hi = -Infinity;
  for (let i = -150; i <= 150; i += 30) for (let j = -150; j <= 150; j += 30) {
    const y = heightOf(land, x + i, z + j);
    lo = Math.min(lo, y); hi = Math.max(hi, y);
    if (hi - lo > 15) return 80;
  }
  return ROOFS;
}

/** From some eyes: for each square the height above which something in it can be seen from any of them, and for each direction how high the roofs stand. Rays part in two as they go out, so that they stay about as close together as the squares are wide; one that looks over everything in the window has seen enough. */
function look({ x: mx, z: mz, places, reach, near }, free, fine) {
  if (lid === null) { lid = 0; for (const q of things.values()) for (const y of (q.tile || q.wide).crest) if (y > lid) lid = y; lid += 30; }
  const level = REACHES.indexOf(reach), drop = OPEN(reach), W = 6, bx = Math.floor(mx / BLOCK) - W / 2, bz = Math.floor(mz / BLOCK) - W / 2, roof = new Array(W * W).fill(null), rim = CLOSE + TILE, limit = roofRange(mx, mz); coarse.fill(1e9); close.fill(1e9); rise.fill(1e9);
  for (const b of blocks.values()) { const i = b.i - bx, j = b.j - bz; if (b.solid && i >= 0 && j >= 0 && i < W && j < W) roof[j * W + i] = b.solid[level]; }
  for (const [x, eye, z] of places) {
    const run = (n, k, t, end, e, inside) => {
      const an = (k + .5) / n * TURN, dx = Math.cos(an), dz = Math.sin(an), out = Math.min(end, OUT / Math.max(Math.abs(dx), Math.abs(dz))); let up = false;
      for (; t < out;) {
        const X = x + dx * t, Z = z + dz * t, v = eye + t * e; if (e > 0 && v > lid) { up = true; break; } if (t < 360 && Math.abs(X - mx) < rim && Math.abs(Z - mz) < rim) { const q = ((Z / FINE + BIG | 0) & NEAR - 1) * NEAR + ((X / FINE + BIG | 0) & NEAR - 1); if (v < close[q]) close[q] = v; } if (t > CLOSE - 32) { const q = ((Z / TILE + BIG | 0) & SPAN - 1) * SPAN + ((X / TILE + BIG | 0) & SPAN - 1); if (v < coarse[q]) coarse[q] = v; }
        if (t < limit) { const fx = (X + BIG | 0) - BIG, fz = (Z + BIG | 0) - BIG, s = roof[((fz >> 9) - bz) * W + (fx >> 9) - bx]; if (s) { const h = s[(fz & 511) * BLOCK + (fx & 511)] / UNIT - drop; if (inside) { if (h <= eye) inside = false; } else if (h > eye && t > near && h > eye + e * t) e = (h - eye) / t; } else inside = false; }
        t += t < 96 ? 1 : t < 400 ? 2 : 6;
      }
      if (up || n === RAYS) { const w = RAYS / n; for (let r = k * w; r < k * w + w; r++) if (e < rise[r]) rise[r] = e; } else { run(n * 2, k * 2, t, n === RAYS / 4 ? 400 : 1e9, e, inside); run(n * 2, k * 2 + 1, t, n === RAYS / 4 ? 400 : 1e9, e, inside); }
    };
    for (let k = 0; k < RAYS / 4; k++) run(RAYS / 4, k, 0, 96, -1e6, true);
  }
  spread(close, fine, NEAR); spread(coarse, free, SPAN); const n = TILE / FINE, i0 = Math.ceil((mx - CLOSE) / TILE), i1 = Math.floor((mx + CLOSE) / TILE), j0 = Math.ceil((mz - CLOSE) / TILE), j1 = Math.floor((mz + CLOSE) / TILE);
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { let m = 1e9; for (let c = 0; c < n; c++) { const o = (j * n + c & NEAR - 1) * NEAR; for (let a = 0; a < n; a++) { const v = fine[o + (i * n + a & NEAR - 1)]; if (v < m) m = v; } } free[(j & SPAN - 1) * SPAN + (i & SPAN - 1)] = m; }
  gather(free, lots); gather(fine, yards);
}
/** The same height for a wide square of `size` metres, near or far. */
function beyond(i, j, size, { x, y, z, spare }) {
  const x0 = i * size - x, z0 = j * size - z, x1 = x0 + size, z1 = z0 + size, rim = Math.max(Math.abs(x0), Math.abs(x1), Math.abs(z0), Math.abs(z1)), g = TILE * GROUP, wide = SPAN / GROUP;
  if (rim <= OUT - 16) { let m = 1e9; const n = size / g; for (let c = j * n; c < j * n + n; c++) for (let a = i * n; a < i * n + n; a++) { const v = lots.free[(c & wide - 1) * wide + (a & wide - 1)]; if (v < m) m = v; } return m; }
  const nx = Math.max(x0, -x1, 0), nz = Math.max(z0, -z1, 0), t0 = Math.hypot(nx, nz) - spare, t1 = Math.hypot(Math.max(-x0, x1), Math.max(-z0, z1)) + spare; if (t0 < ROOFS) return -1e9;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, mid = Math.atan2(cz, cx), half = Math.asin(Math.min(1, size * .7072 / Math.hypot(cx, cz))) + spare / t0, a0 = Math.floor((mid - half) / TURN * RAYS) - 1, a1 = Math.ceil((mid + half) / TURN * RAYS) + 1; let m = 1e9;
  for (let a = a0; a <= a1; a++) { const e = rise[a & RAYS - 1], v = y + e * (e < 0 ? t1 : t0); if (v < m) m = v; } return m;
}

/** In which of SECTORS directions a square of this size shows itself, as bits. */
function facing(x, z, size, eye) { const dx = x + size / 2 - eye.x, dz = z + size / 2 - eye.z, d = Math.hypot(dx, dz), r = size * .72 + eye.spare + 1; if (d < r * 1.5) return ALL; const a = Math.atan2(dz, dx) / TURN * SECTORS, w = Math.asin(r / d) / TURN * SECTORS; let bits = 0; for (let k = Math.floor(a - w); k <= Math.floor(a + w); k++) bits |= 1 << (k & SECTORS - 1); return bits; }
const built3 = new Map();
/** Do loaded cells cover this part of the horizon? */
const inTown = (i, j) => { const k = i * 8192 + j; let v = built3.get(k); if (v === undefined) { v = true; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (!ready.has(i + a + '_' + (j + b))) v = false; built3.set(k, v); } return v; };
/** From which directions anything of a thing can be seen: of each group of squares the first that stands high enough speaks for all of it; close by each speaks for itself. */
function sides(q, free, groups, eye, town) {
  const { group, crest, from, at, high, I, J, size } = q, span = size === FINE ? NEAR : SPAN, wide = size * GROUP; let bits = 0;
  for (let g = 0; g < group.length; g++) {
    if (crest[g] < groups[group[g]] || town && inTown(Math.floor(I[g] * wide / BLOCK), Math.floor(J[g] * wide / BLOCK))) continue; const x = I[g] * wide, z = J[g] * wide, all = facing(x, z, wide, eye), one = all !== ALL; if ((bits | all) === bits) continue;
    for (let k = from[g]; k < from[g + 1]; k++) if (high[k] >= free[at[k]]) { if (one) { bits |= all; break; } bits |= facing(x + (at[k] & GROUP - 1) * size, z + (Math.floor(at[k] / span) & GROUP - 1) * size, size, eye); } if (bits === ALL) return bits;
  } return bits;
}
function wideSides(q, eye, town) {
  const { group, crest, from, at, high, I, J } = q; let bits = 0;
  for (let g = 0; g < group.length; g++) {
    const w = group[g]; if (whenever[w] !== turn) { whenever[w] = turn; farther[w] = beyond(I[g], J[g], WIDE * GROUP, eye); } if (crest[g] < farther[w]) continue;
    for (let k = from[g]; k < from[g + 1]; k++) { const a = at[k], i = I[g] * GROUP + (a & GROUP - 1), j = J[g] * GROUP + (Math.floor(a / WORLD) & GROUP - 1); if (town && inTown(Math.floor(i * WIDE / BLOCK), Math.floor(j * WIDE / BLOCK))) continue; if (when[a] !== turn) { when[a] = turn; far[a] = beyond(i, j, WIDE, eye); } if (high[k] >= far[a]) { bits |= facing(i * WIDE, j * WIDE, WIDE, eye); if (bits === ALL) return bits; } }
  } return bits;
}
/** For each thing, by its number, the directions in which it can be seen. */
function sight(eye, free, fine, count) {
  const out = new Int32Array(count).fill(ALL), within = (q, r) => q.x0 >= eye.x - r && q.x1 <= eye.x + r && q.z0 >= eye.z - r && q.z1 <= eye.z + r; turn++; built3.clear();
  for (const [id, q] of things) out[id] = q.fine && within(q, CLOSE - TILE) ? sides(q.fine, fine, yards.free, eye) : q.tile ? within(q, OUT - TILE * 4) ? sides(q.tile, free, lots.free, eye, q.town) : ALL : wideSides(q.wide, eye, q.town);
  return out;
}

/** Round things that stand about, as flat squares: x, top, z, how wide. */
function spots(S) { const P = new Float32Array(S.length / 4 * 12), ix = new Uint32Array(S.length / 4 * 6); for (let i = 0, o = 0, e = 0; i < S.length; i += 4, o += 12, e += 6) { const x = S[i], y = S[i + 1], z = S[i + 2], r = S[i + 3], v = o / 3; P.set([x - r, y, z - r, x + r, y, z - r, x + r, y, z + r, x - r, y, z + r], o); ix.set([v, v + 1, v + 2, v, v + 2, v + 3], e); } return [P, ix]; }
function know(m) {
  let P, ix = m.ix; if (m.box) { const [x0, , z0, x1, y, z1] = m.box; P = [x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1]; ix = [0, 1, 2, 0, 2, 3]; } else if (m.spots) [P, ix] = spots(m.spots); else P = placed(m); if (!P.length) return;
  const q = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, town: m.town }; for (let i = 0; i < P.length; i += 3) { q.x0 = Math.min(q.x0, P[i]); q.x1 = Math.max(q.x1, P[i]); q.z0 = Math.min(q.z0, P[i + 2]); q.z1 = Math.max(q.z1, P[i + 2]); }
  const big = Math.max(q.x1 - q.x0, q.z1 - q.z0); if (big > 900) q.wide = columns(P, ix, WIDE); else { q.tile = columns(P, ix, TILE); if (big < 80) q.fine = columns(P, ix, FINE); } things.set(m.id, q); lid = null;
  if (m.base) { built.set(m.id, raster(P, ix, m.raisedFloors)); }
}

self.onmessage = ({ data: m }) => {
  if (m.land) land = m.land;
  else if (m.stand) { ready.add(m.key); for (const id of m.stand) { const r = built.get(id); if (r) { built.delete(id); roofs.set(id, r); stale(r, false); } } }
  else if (m.leave) { ready.delete(m.key); for (const id of m.leave) { const r = roofs.get(id); if (r) { roofs.delete(id); built.set(id, r); stale(r, true); } } }
  else if (m.forget !== undefined) { things.delete(m.forget); lid = null; built.delete(m.forget); const r = roofs.get(m.forget); if (r) { roofs.delete(m.forget); stale(r, true); } }
  else if (m.eye) {
    const t = performance.now(), { x, z } = m.eye, late = [...blocks.values()].filter(b => b.stale).sort((a, b) => Math.hypot((a.i + .5) * BLOCK - x, (a.j + .5) * BLOCK - z) - Math.hypot((b.i + .5) * BLOCK - x, (b.j + .5) * BLOCK - z)); let n = 0; for (const b of late) { if (n && performance.now() - t > 6) break; draw(b); n++; }
    for (const [k, b] of blocks) if (Math.max(Math.abs(b.i * BLOCK - x), Math.abs(b.j * BLOCK - z)) > 3000 && !b.solid) blocks.delete(k);
    const [free, fine] = m.maps || [new Float32Array(SPAN * SPAN), new Float32Array(NEAR * NEAR)], t1 = performance.now(); look(m.eye, free, fine); const t2 = performance.now(), out = sight(m.eye, free, fine, m.count), t3 = performance.now(); self.postMessage({ eye: m.eye, turn: m.turn, maps: [free, fine], sight: out, more: late.length > n, ms: [t1 - t, t2 - t1, t3 - t2] }, [free.buffer, fine.buffer, out.buffer]);
  } else know(m);
};
