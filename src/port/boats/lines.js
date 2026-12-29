import { THREE, paint, lerp, clamp } from '../../kit.js';

export const mix = lerp;
export const ease = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/**
 * A smooth line through [[x, y], ...] that never swings past its points (monotone cubic).
 * Before the first and after the last point it stays level. A plain number gives a constant.
 */
export function curve(points) {
  if (typeof points === 'number') return () => points;
  if (typeof points === 'function') return points;
  const n = points.length, X = points.map(p => p[0]), Y = points.map(p => p[1]);
  if (n === 1) return () => Y[0];
  const slope = [], tangent = [];
  for (let i = 0; i < n - 1; i++) slope.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i]));
  tangent.push(slope[0]);
  for (let i = 1; i < n - 1; i++) tangent.push(slope[i - 1] * slope[i] <= 0 ? 0 : 2 * slope[i - 1] * slope[i] / (slope[i - 1] + slope[i]));
  tangent.push(slope[n - 2]);
  return x => {
    if (x <= X[0]) return Y[0];
    if (x >= X[n - 1]) return Y[n - 1];
    let i = 0; while (x > X[i + 1]) i++;
    const h = X[i + 1] - X[i], t = (x - X[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * tangent[i] + (3 * t2 - 2 * t3) * Y[i + 1] + (t3 - t2) * h * tangent[i + 1];
  };
}

function geometry(P, N, hex) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.length / 3 * 2), 2));
  return paint(g, hex);
}

/**
 * A smooth surface through a grid of points rows[i][j] = [x, y, z]. Faces look along (row direction) x (column direction);
 * `flip` turns them round. A point given twice in a row makes a hard edge there. Triangles without area are left out.
 * `wrap`: the last column is the first one again, so the seam is smooth.
 */
export function sheet(rows, hex, flip = false, wrap = false) {
  const n = rows.length, m = rows[0].length, V = rows.flat(), S = new Float32Array(n * m * 3), T = [];
  const triangle = (a, b, c) => {
    const p = V[a], q = V[b], r = V[c], ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    if (x * x + y * y + z * z < 1e-14) return;
    T.push(a, b, c);
    for (const i of [a, b, c]) { S[i * 3] += x; S[i * 3 + 1] += y; S[i * 3 + 2] += z; }
  };
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) {
    const a = i * m + j, b = wrap && j === m - 2 ? i * m : a + 1, c = a + m, d = b + m;
    if (flip) { triangle(a, c, b); triangle(b, c, d); } else { triangle(a, b, c); triangle(b, d, c); }
  }
  const P = new Array(T.length * 3), N = new Array(T.length * 3);
  T.forEach((v, k) => {
    const x = S[v * 3], y = S[v * 3 + 1], z = S[v * 3 + 2], l = Math.sqrt(x * x + y * y + z * z) || 1, p = V[v];
    P[k * 3] = p[0]; P[k * 3 + 1] = p[1]; P[k * 3 + 2] = p[2]; N[k * 3] = x / l; N[k * 3 + 1] = y / l; N[k * 3 + 2] = z / l;
  });
  return geometry(P, N, hex);
}

/** A tube along [[x, y, z], ...]: r is a radius or a function of 0..1 along it. Its ends stay open unless `cap` is set. */
export function pipe(path, r, hex, sides = 5, cap = false) {
  const n = path.length, at = path.map(p => new THREE.Vector3(...p)), radius = typeof r === 'function' ? r : () => r;
  const rows = [], side = new THREE.Vector3(), up = new THREE.Vector3(), along = new THREE.Vector3();
  let last = null;
  for (let i = 0; i < n; i++) {
    along.copy(at[Math.min(n - 1, i + 1)]).sub(at[Math.max(0, i - 1)]).normalize();
    if (!last) side.set(Math.abs(along.y) > .9 ? 1 : 0, Math.abs(along.y) > .9 ? 0 : 1, 0).cross(along).normalize();
    else side.copy(last).addScaledVector(along, -last.dot(along)).normalize();
    last = side.clone(); up.copy(along).cross(side);
    const q = radius(i / Math.max(1, n - 1)), row = [];
    for (let j = 0; j <= sides; j++) { const a = j / sides * Math.PI * 2, c = Math.cos(a) * q, s = Math.sin(a) * q, o = at[i]; row.push([o.x + side.x * c + up.x * s, o.y + side.y * c + up.y * s, o.z + side.z * c + up.z * s]); }
    rows.push(row);
  }
  if (cap) { rows.unshift(rows[0].map(() => path[0])); rows.push(rows[1].map(() => path[n - 1])); }
  return sheet(rows, hex, false, true);
}

export { geometry };
