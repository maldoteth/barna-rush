// Solid shapes for a small flyer: triangles sorted into a flat grid, asked for the floor below, the nearest touch and the first hit of a ray.

export class Shape {
  /** T: nine numbers a triangle. Then sort() bit by bit, or build() at once. */
  constructor(T, cell) {
    this.T = T; const n = this.n = T.length / 9; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = 0; i < T.length; i += 3) { const x = T[i], y = T[i + 1], z = T[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    Object.assign(this, { x0, y0, z0, x1, y1, z1 }); const w = Math.max(.01, x1 - x0), d = Math.max(.01, z1 - z0); this.c = cell || Math.max(.04, Math.min(6, Math.sqrt(w * d / Math.max(1, n) * 6))); this.W = Math.min(400, Math.floor(w / this.c) + 1); this.H = Math.min(400, Math.floor(d / this.c) + 1); this.c = Math.max(this.c, w / this.W + 1e-6, d / this.H + 1e-6); this.at = new Uint32Array(this.W * this.H + 1); this.list = null;
  }
  /** Calls fn(cell) for each cell the triangle i comes into. */
  cells(i, fn) {
    const T = this.T, o = i * 9, c = this.c, ax = T[o] - this.x0, az = T[o + 2] - this.z0, bx = T[o + 3] - this.x0, bz = T[o + 5] - this.z0, dx = T[o + 6] - this.x0, dz = T[o + 8] - this.z0, W = this.W, H = this.H;
    const i0 = Math.max(0, Math.floor(Math.min(ax, bx, dx) / c)), i1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, dx) / c)), j0 = Math.max(0, Math.floor(Math.min(az, bz, dz) / c)), j1 = Math.min(H - 1, Math.floor(Math.max(az, bz, dz) / c)); if ((i1 - i0) * (j1 - j0) < 2) { for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) fn(j * W + k); return; }
    const E = [ax, az, bx, bz, bx, bz, dx, dz, dx, dz, ax, az], h = c / 2 * 1.0001; // apart if one side of the triangle has the whole cell beyond it
    const area = (bx - ax) * (dz - az) - (bz - az) * (dx - ax), s = area < 0 ? -1 : 1;
    cell: for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) { const x = (k + .5) * c, z = (j + .5) * c; let out = false; for (let e = 0; e < 12; e += 4) { const ex = E[e + 2] - E[e], ez = E[e + 3] - E[e + 1], q = ((x - E[e]) * -ez + (z - E[e + 1]) * ex) * s; if (q < -h * (Math.abs(ex) + Math.abs(ez))) { out = true; break; } } if (!out) fn(j * W + k); }
  }
  *sort() { // counted first, then filled in, so that it all lies in two plain lists
    const at = this.at, n = this.n; for (let i = 0; i < n; i++) { this.cells(i, k => at[k + 1]++); if (i % 1500 === 1499) yield; } for (let i = 1; i < at.length; i++) at[i] += at[i - 1]; const L = new Uint32Array(at[at.length - 1]), put = at.slice(0, -1); for (let i = 0; i < n; i++) { this.cells(i, k => { L[put[k]++] = i; }); if (i % 1500 === 1499) yield; } this.list = L; this.seen = new Uint32Array(n); this.k = 0; return this;
  }
  build() { for (const _ of this.sort()); return this; }
  /** The highest place at x, z that is not above y: writes y and the slope into out and gives true. */
  floor(x, z, y, out) {
    const i = Math.floor((x - this.x0) / this.c), j = Math.floor((z - this.z0) / this.c); if (i < 0 || j < 0 || i >= this.W || j >= this.H || !this.list) return false; const T = this.T, k = j * this.W + i; let best = out.y, hit = false;
    for (let q = this.at[k]; q < this.at[k + 1]; q++) { const o = this.list[q] * 9, ax = T[o], az = T[o + 2], e1x = T[o + 3] - ax, e1z = T[o + 5] - az, e2x = T[o + 6] - ax, e2z = T[o + 8] - az, D = e1x * e2z - e1z * e2x; if (Math.abs(D) < 1e-9) continue; const px = x - ax, pz = z - az, u = (px * e2z - pz * e2x) / D, v = (e1x * pz - e1z * px) / D; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue; const e1y = T[o + 4] - T[o + 1], e2y = T[o + 7] - T[o + 1], h = T[o + 1] + u * e1y + v * e2y; if (h <= y && h > best) { best = h; hit = true; out.s = Math.abs(D) / (Math.hypot(e1y * e2z - e1z * e2y, D, e1x * e2y - e1y * e2x) || 1); } }
    if (hit) out.y = best; return hit;
  }
  /** Pushes the ball at p with radius r out of what it touches: up to three touches, the deepest first. Adds to out: how deep, and the direction. */
  push(p, r, out) {
    if (!this.list || p.x < this.x0 - r || p.x > this.x1 + r || p.y < this.y0 - r || p.y > this.y1 + r || p.z < this.z0 - r || p.z > this.z1 + r) return false; const T = this.T, c = this.c; let any = false;
    for (let turn = 0; turn < 3; turn++) { let bd = r * r, bx = 0, by = 0, bz = 0; const tick = ++this.k, i0 = Math.max(0, Math.floor((p.x - r - this.x0) / c)), i1 = Math.min(this.W - 1, Math.floor((p.x + r - this.x0) / c)), j0 = Math.max(0, Math.floor((p.z - r - this.z0) / c)), j1 = Math.min(this.H - 1, Math.floor((p.z + r - this.z0) / c));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * this.W + i; for (let q = this.at[k]; q < this.at[k + 1]; q++) { const t = this.list[q]; if (this.seen[t] === tick) continue; this.seen[t] = tick; const o = t * 9, y0 = T[o + 1], y1 = T[o + 4], y2 = T[o + 7]; if (Math.min(y0, y1, y2) > p.y + r || Math.max(y0, y1, y2) < p.y - r) continue; near(T, o, p.x, p.y, p.z); const dx = p.x - N[0], dy = p.y - N[1], dz = p.z - N[2], d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; bx = dx; by = dy; bz = dz; } } }
      if (bd >= r * r - 1e-9) break; const d = Math.sqrt(bd); if (d < 1e-6) break; const m = r - d; bx /= d; by /= d; bz /= d; p.x += bx * m; p.y += by * m; p.z += bz * m; if (m > out.d) { out.d = m; out.x = bx; out.y = by; out.z = bz; } any = true; }
    return any;
  }
  /** The first hit along a ray (d of length 1) nearer than out.t: writes t and the direction the surface faces. */
  ray(ox, oy, oz, dx, dy, dz, out) {
    if (!this.list) return false; let t0 = 0, t1 = out.t; for (const [o, d, a, b] of [[ox, dx, this.x0, this.x1], [oy, dy, this.y0, this.y1], [oz, dz, this.z0, this.z1]]) { if (Math.abs(d) < 1e-9) { if (o < a - .001 || o > b + .001) return false; continue; } let p = (a - .001 - o) / d, q = (b + .001 - o) / d; if (p > q) [p, q] = [q, p]; if (p > t0) t0 = p; if (q < t1) t1 = q; if (t0 > t1) return false; }
    const c = this.c, T = this.T, tick = ++this.k; let x = ox + dx * t0 - this.x0, z = oz + dz * t0 - this.z0, i = Math.min(this.W - 1, Math.max(0, Math.floor(x / c))), j = Math.min(this.H - 1, Math.max(0, Math.floor(z / c))); const si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1, di = Math.abs(dx) < 1e-9 ? 1e9 : c / Math.abs(dx), dj = Math.abs(dz) < 1e-9 ? 1e9 : c / Math.abs(dz); let ti = Math.abs(dx) < 1e-9 ? 1e9 : t0 + ((i + (dx > 0 ? 1 : 0)) * c - x) / dx, tj = Math.abs(dz) < 1e-9 ? 1e9 : t0 + ((j + (dz > 0 ? 1 : 0)) * c - z) / dz, hit = false;
    for (;;) { const k = j * this.W + i; for (let q = this.at[k]; q < this.at[k + 1]; q++) { const t = this.list[q]; if (this.seen[t] === tick) continue; this.seen[t] = tick; const o = t * 9, ax = T[o], ay = T[o + 1], az = T[o + 2], ux = T[o + 3] - ax, uy = T[o + 4] - ay, uz = T[o + 5] - az, vx = T[o + 6] - ax, vy = T[o + 7] - ay, vz = T[o + 8] - az, px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx, D = ux * px + uy * py + uz * pz; if (Math.abs(D) < 1e-10) continue; const sx = ox - ax, sy = oy - ay, sz = oz - az, u = (sx * px + sy * py + sz * pz) / D; if (u < 0 || u > 1) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (dx * qx + dy * qy + dz * qz) / D; if (v < 0 || u + v > 1) continue; const h = (vx * qx + vy * qy + vz * qz) / D; if (h > 1e-4 && h < out.t) { out.t = h; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) * (nx * dx + ny * dy + nz * dz > 0 ? -1 : 1) || 1; out.x = nx / l; out.y = ny / l; out.z = nz / l; hit = true; } }
      const next = Math.min(ti, tj); if (next > t1 || (hit && out.t < next)) return hit; if (ti < tj) { i += si; ti += di; if (i < 0 || i >= this.W) return hit; } else { j += sj; tj += dj; if (j < 0 || j >= this.H) return hit; } }
  }
}
const N = [0, 0, 0];
/** The point of triangle o that is nearest to x, y, z, written into N (Ericson, Real-Time Collision Detection 5.1.5). */
function near(T, o, x, y, z) {
  const ax = T[o], ay = T[o + 1], az = T[o + 2], bx = T[o + 3] - ax, by = T[o + 4] - ay, bz = T[o + 5] - az, cx = T[o + 6] - ax, cy = T[o + 7] - ay, cz = T[o + 8] - az, px = x - ax, py = y - ay, pz = z - az, set = (u, v) => { N[0] = ax + bx * u + cx * v; N[1] = ay + by * u + cy * v; N[2] = az + bz * u + cz * v; };
  const d1 = bx * px + by * py + bz * pz, d2 = cx * px + cy * py + cz * pz; if (d1 <= 0 && d2 <= 0) return set(0, 0); const qx = px - bx, qy = py - by, qz = pz - bz, d3 = bx * qx + by * qy + bz * qz, d4 = cx * qx + cy * qy + cz * qz; if (d3 >= 0 && d4 <= d3) return set(1, 0); const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return set(d1 / (d1 - d3 || 1), 0);
  const rx = px - cx, ry = py - cy, rz = pz - cz, d5 = bx * rx + by * ry + bz * rz, d6 = cx * rx + cy * ry + cz * rz; if (d6 >= 0 && d5 <= d6) return set(0, 1); const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return set(0, d2 / (d2 - d6 || 1)); const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6 || 1); return set(1 - w, w); } const m = 1 / (va + vb + vc || 1); set(vb * m, vc * m);
}

/** A shape out of several lists of triangles, sorted a little at a time. */
export function* shapeOf(lists, cell) { let T = lists[0]; if (lists.length > 1) { T = new Float32Array(lists.reduce((s, a) => s + a.length, 0)); let o = 0; for (const a of lists) { T.set(a, o); o += a.length; } yield; } const s = new Shape(T, cell); yield; yield* s.sort(); return s; }
