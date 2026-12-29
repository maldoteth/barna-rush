/** Four fingers instead of one mitten: pose.js closes all fingers of a hand together, so a person could neither point nor count. Every finger gets its own knuckle and middle joint behind the bones of pose.js. */
import { NB } from '../pose.js';
export const FINGERS = ['index', 'middle', 'ring', 'little'];
/** Bones with these hands: left index knuckle, left index middle, left middle knuckle, ... */
export const HAND_BONES = NB + 16;

/** Gives every point of the fingers to its own finger. points, bones (4 a point), weights (4 a point), triangles of a body and its joints b (b.fing as in the files). Changes `bones`; -> places of the joints for `fingers`, or null for a body without fingers. */
export function splitFingers(points, bones, weights, triangles, b) {
  if (!b.fing) return null;
  const n = points.length / 3, own = new Int32Array(n).fill(-1), heavy = i => { let w = 0, k = 0; for (let j = 0; j < 4; j++) if (weights[i * 4 + j] > w) { w = weights[i * 4 + j]; k = bones[i * 4 + j]; } return k; };
  const same = new Map(), root = Int32Array.from({ length: n }, (_, i) => { const key = `${Math.round(points[i * 3] * 5e3)},${Math.round(points[i * 3 + 1] * 5e3)},${Math.round(points[i * 3 + 2] * 5e3)}`; if (!same.has(key)) same.set(key, i); return same.get(key); });
  const find = i => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
  const tip = Uint8Array.from({ length: n }, (_, i) => { const k = heavy(i); return k === 25 ? 1 : k === 27 ? 2 : 0; });
  for (let i = 0; i < triangles.length; i += 3) for (let k = 0; k < 3; k++) { const p = triangles[i + k], q = triangles[i + (k + 1) % 3]; if (tip[p] && tip[p] === tip[q]) root[find(p)] = find(q); }
  const joints = [];
  for (let side = 0; side < 2; side++) {
    const [knuckle, middle, axis] = b.fing[side], along = i => (points[i * 3 + 2] - knuckle[2]), groups = new Map();
    for (let i = 0; i < n; i++) if (tip[i] === side + 1) { const r = find(i), g = groups.get(r) || { sum: 0, count: 0, points: [] }; g.sum += along(i); g.count++; g.points.push(i); groups.set(r, g); }
    const tubes = [...groups.values()].sort((p, q) => q.count - p.count).slice(0, 4).map(g => ({ ...g, z: g.sum / g.count })).sort((p, q) => p.z - q.z);
    if (tubes.length < 4) return null;
    tubes.forEach((g, f) => { for (const i of g.points) own[i] = f; });
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {
      const k = bones[i * 4 + j];
      if (k !== 24 + side * 2 && k !== 25 + side * 2 || !weights[i * 4 + j]) continue;
      let f = own[i];
      if (f < 0) { const z = along(i); f = 0; for (let q = 1; q < 4; q++) if (Math.abs(tubes[q].z - z) < Math.abs(tubes[f].z - z)) f = q; }
      bones[i * 4 + j] = NB + side * 8 + f * 2 + (k & 1);
    }
    joints.push({ axis, fingers: tubes.map(g => [knuckle, middle].map(p => [p[0], p[1], p[2] + g.z])) });
  }
  return joints;
}

const turn = (u, a) => { const c = Math.cos(a), s = Math.sin(a), t = 1 - c, [x, y, z] = u; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
/** Writes the 16 bones of the fingers into M (HAND_BONES * 12 long) after solve(). curls: [left, right], each four of [knuckle, middle joint] in radians: 0 as a hand hangs, about 1.4 a fist, below 0 stretched. */
export function fingers(M, joints, curls) {
  if (!joints) return;
  joints.forEach(({ axis, fingers: places }, side) => places.forEach((joint, f) => {
    let from = (side ? 13 : 9) * 12;
    joint.forEach((p, k) => {
      const r = turn(axis, curls[side][f][k]), to = (NB + side * 8 + f * 2 + k) * 12;
      for (let row = 0; row < 3; row++) {
        const a = M[from + row * 4], b = M[from + row * 4 + 1], c = M[from + row * 4 + 2];
        const x = a * r[0] + b * r[3] + c * r[6], y = a * r[1] + b * r[4] + c * r[7], z = a * r[2] + b * r[5] + c * r[8];
        M[to + row * 4 + 3] = M[from + row * 4 + 3] + (a - x) * p[0] + (b - y) * p[1] + (c - z) * p[2];
        M[to + row * 4] = x; M[to + row * 4 + 1] = y; M[to + row * 4 + 2] = z;
      }
      from = to;
    });
  }));
}
