/** Where the outline of a car touches a wall, a post or another vehicle. An outline is { x, z, fx, fz, hl, hw }: centre, unit forward vector, half length and half width in metres. Every function gives null, or { nx, nz: the way out for the outline, depth: metres, x, z: the point of contact, side: how far it would have to move to its right to be clear, below nought to its left, thin: a sign or a lamp post }. No three.js. */
const THIN = .25, FLAT = .2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/** A wall from x1, z1 to x2, z2. The outline is pushed back to the side its middle is on. */
export function wallTouch(o, x1, z1, x2, z2) {
  const { fx, fz, hl, hw } = o, a = x1 - o.x, b = z1 - o.z, c = x2 - o.x, d = z2 - o.z;
  const u1 = a * fx + b * fz, v1 = b * fx - a * fz, u2 = c * fx + d * fz, v2 = d * fx - c * fz;
  if (Math.min(u1, u2) > hl || Math.max(u1, u2) < -hl || Math.min(v1, v2) > hw || Math.max(v1, v2) < -hw) return null;
  const du = u2 - u1, dv = v2 - v1, l = Math.hypot(du, dv);
  if (l < 1e-3) return null;
  let nu = -dv / l, nv = du / l, off = u1 * nu + v1 * nv;
  if (off > 0) { nu = -nu; nv = -nv; off = -off; }
  let depth = hl * Math.abs(nu) + hw * Math.abs(nv) + off;
  if (depth <= 0) return null;
  const inside = t => [clamp(u1 + du * t, -hl, hl), clamp(v1 + dv * t, -hw, hw)];
  const corner = [nu > 0 ? -hl : hl, nv > 0 ? -hw : hw], t = clamp(((corner[0] - u1) * du + (corner[1] - v1) * dv) / (l * l), 0, 1);
  let at = inside(t); const left = hw - Math.min(v1, v2), right = hw + Math.max(v1, v2), side = left < right ? -left : right;
  for (const [n, p, q, h] of [[[-1, 0], u1, u2, hl], [[0, -1], v1, v2, hw]]) for (const s of [1, -1]) {
    const m = h - Math.min(p * s, q * s);
    if (m < depth) { depth = m; nu = n[0] * s; nv = n[1] * s; at = inside(p * s < q * s ? 0 : 1); }
  }
  const nose = Math.abs(nu) > Math.abs(nv), slant = Math.min(Math.abs(nu), Math.abs(nv)) / FLAT;
  if (slant < 1) { const [p, d, h] = nose ? [v1, dv, hw] : [u1, du, hl], cut = s => Math.abs(d) < 1e-6 ? .5 : clamp((s * h - p) / d, 0, 1), mid = inside((cut(-1) + cut(1)) / 2); at = at.map((q, i) => mid[i] + (q - mid[i]) * slant); }
  return { nx: nu * fx - nv * fz, nz: nu * fz + nv * fx, depth, side, x: o.x + at[0] * fx - at[1] * fz, z: o.z + at[0] * fz + at[1] * fx };
}

/** A post or a tree of radius r at x, z. */
export function postTouch(o, x, z, r) {
  const { fx, fz, hl, hw } = o, a = x - o.x, b = z - o.z, u = a * fx + b * fz, v = b * fx - a * fz;
  if (Math.abs(u) > hl + r || Math.abs(v) > hw + r) return null;
  const pu = clamp(u, -hl, hl), pv = clamp(v, -hw, hw), du = pu - u, dv = pv - v, d = Math.hypot(du, dv);
  let nu, nv, depth;
  if (d > 1e-6) { if (d >= r) return null; nu = du / d; nv = dv / d; depth = r - d; }
  else if (hl - Math.abs(u) < hw - Math.abs(v)) { nu = u > 0 ? -1 : 1; nv = 0; depth = hl - Math.abs(u) + r; }
  else { nu = 0; nv = v > 0 ? -1 : 1; depth = hw - Math.abs(v) + r; }
  return { nx: nu * fx - nv * fz, nz: nu * fz + nv * fx, depth, thin: r < THIN, radius: r, side: (v > 0 ? -1 : 1) * (hw + r - Math.abs(v)), x: o.x + pu * fx - pv * fz, z: o.z + pu * fz + pv * fx };
}

const corners = o => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => [o.x + o.fx * o.hl * a - o.fz * o.hw * b, o.z + o.fz * o.hl * a + o.fx * o.hw * b]);
const holds = (o, x, z) => Math.abs((x - o.x) * o.fx + (z - o.z) * o.fz) <= o.hl + .02 && Math.abs((z - o.z) * o.fx - (x - o.x) * o.fz) <= o.hw + .02;

/** Another vehicle p. */
export function carTouch(o, p) {
  const dx = o.x - p.x, dz = o.z - p.z, far = o.hl + o.hw + p.hl + p.hw;
  if (Math.abs(dx) > far || Math.abs(dz) > far) return null;
  const c = Math.abs(o.fx * p.fx + o.fz * p.fz), s = Math.abs(o.fx * p.fz - o.fz * p.fx);
  const across = dz * o.fx - dx * o.fz, side = (across < 0 ? -1 : 1) * (o.hw + p.hl * s + p.hw * c - Math.abs(across)); let depth = Infinity, nx = 0, nz = 0;
  for (const [ax, az, r] of [[o.fx, o.fz, o.hl + p.hl * c + p.hw * s], [-o.fz, o.fx, o.hw + p.hl * s + p.hw * c], [p.fx, p.fz, p.hl + o.hl * c + o.hw * s], [-p.fz, p.fx, p.hw + o.hl * s + o.hw * c]]) {
    const d = dx * ax + dz * az, m = r - Math.abs(d);
    if (m <= 0) return null;
    if (m < depth) { depth = m; const k = d < 0 ? -1 : 1; nx = ax * k; nz = az * k; }
  }
  let x = 0, z = 0, n = 0;
  for (const [a, b] of [...corners(o).filter(q => holds(p, ...q)), ...corners(p).filter(q => holds(o, ...q))]) { x += a; z += b; n++; }
  return { nx, nz, depth, side, x: n ? x / n : (o.x + p.x) / 2, z: n ? z / n : (o.z + p.z) / 2 };
}
