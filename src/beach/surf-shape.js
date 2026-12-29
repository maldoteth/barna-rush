import { Grid } from '../grid.js';
import { CELL } from '../pack.js';
import { WATER, sandOf, sandHeight, off, finer, upward, inBlocks } from '../road/sand.js';
import { REACH } from './waves.js';
const SQUARE = 16,
  LAND = 5.4;
/** The longest edge at a distance from the shore. Halved squares have edges of 1, 1.41, 2, 2.83 and 4 m: a limit just above one of these wastes nothing. */
const EDGES = [
    [12, 1.01],
    [21, 1.42],
    [31, 2.01],
    [44, 2.84],
    [1e9, 4.01],
  ],
  most = (d) => EDGES.find(([to]) => Math.abs(d) < to)[1];

/** Is a point inside one of the triangles of the sand? */
function onSand(v, I) {
  const G = new Grid(16);
  for (let i = 0; i < I.length; i += 3) {
    const q = [0, 1, 2].flatMap((k) => [v[I[i + k] * 2], v[I[i + k] * 2 + 1]]);
    G.add(q, Math.min(q[0], q[2], q[4]), Math.min(q[1], q[3], q[5]), Math.max(q[0], q[2], q[4]), Math.max(q[1], q[3], q[5]));
  }
  const side = (x, z, a, b, c, d) => (c - a) * (z - b) - (d - b) * (x - a);
  return (x, z) => {
    for (const q of G.near(x, z, 0.1)) {
      const a = side(x, z, q[0], q[1], q[2], q[3]),
        b = side(x, z, q[2], q[3], q[4], q[5]),
        c = side(x, z, q[4], q[5], q[0], q[1]);
      if ((a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0)) return true;
    }
    return false;
  };
}
/** -> { pos, at, blocks: [{ index, box }] } or null. at: metres out to sea (below nought on the sand), and the way out to sea as x and z. */
export function surfShape(gp, cx, cz) {
  const shore = gp.get('shore');
  if (!shore.length) return null;
  const { v, I } = sandOf(gp),
    sand = onSand(v, I),
    G = new Grid(16);
  for (let i = 0; i < shore.length; i += 4) {
    const c = shore.subarray(i, i + 4);
    G.add(c, c[0], c[1], c[2], c[3]);
  }
  const far = (x, z) => {
      for (const r of [12, 32, 80]) {
        let d = 1e9;
        for (const s of G.near(x, z, r)) d = Math.min(d, off(x, z, s));
        if (d < r) return d;
      }
      return 80;
    },
    out = (x, z) => {
      const d = far(x, z);
      return d < 40 && sand(x, z) ? -d : d;
    };
  const N = CELL / SQUARE,
    X = cx * CELL,
    Z = cz * CELL,
    P = [],
    D = [],
    id = new Map(),
    at = (i, j) => {
      const k = j * (N + 1) + i;
      if (!id.has(k)) {
        id.set(k, P.length / 2);
        const x = X + i * SQUARE,
          z = Z + j * SQUARE;
        P.push(x, z);
        D.push(out(x, z));
      }
      return id.get(k);
    };
  const todo = [];
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const d = out(X + (i + 0.5) * SQUARE, Z + (j + 0.5) * SQUARE),
        r = SQUARE * 0.71;
      if (d > REACH + r || d < -LAND - r) continue;
      const a = at(i, j),
        b = at(i + 1, j),
        c = at(i + 1, j + 1),
        e = at(i, j + 1);
      if ((i + j) & 1) todo.push([a, b, c], [a, c, e]);
      else todo.push([a, b, e], [b, c, e]);
    }
  if (!todo.length) return null;
  const done = finer(P, D, todo, out, 1.01, most),
    kept = [];
  for (let i = 0; i < done.length; i += 3) {
    const [a, b, c] = [D[done[i]], D[done[i + 1]], D[done[i + 2]]];
    if (Math.max(a, b, c) > -LAND && Math.min(a, b, c) < REACH) kept.push(done[i], done[i + 1], done[i + 2]);
  }
  const used = new Map(),
    Q = [],
    E = [],
    J = kept.map((i) => {
      if (!used.has(i)) {
        used.set(i, Q.length / 2);
        Q.push(P[i * 2], P[i * 2 + 1]);
        E.push(D[i]);
      }
      return used.get(i);
    }),
    n = E.length;
  if (!n) return null;
  const pos = new Float32Array(n * 3),
    info = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = Q[i * 2],
      z = Q[i * 2 + 1],
      d = E[i],
      h = 0.8;
    let gx = out(x + h, z) - out(x - h, z),
      gz = out(x, z + h) - out(x, z - h);
    const l = Math.hypot(gx, gz) || 1;
    pos.set([x, d < 0 ? sandHeight(-d) + 0.03 : WATER + 0.02, z], i * 3);
    info.set([d, gx / l, gz / l], i * 3);
  }
  const blocks = inBlocks(Q, pos, upward(Q, J));
  for (const b of blocks) {
    b.box[1] = WATER - 0.3;
    b.box[4] = Math.max(b.box[4], WATER + 1);
  }
  return { pos, at: info, blocks };
}
