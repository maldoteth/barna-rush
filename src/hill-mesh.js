// Triangles for squares of land: as many as the heights have, or as few as a given error in height allows. Runs in horizon-worker.js; no three.js here.
/** Squares along one side of a piece. */
export const SIDE = 32;
const ROW = SIDE + 1, TREE = halves();
export const DRAW = 0, MAY = 1, NEVER = 2;

/** Every triangle that comes from halving a square again and again, large ones first. a and b are the ends of the long side, c the right angle, m the middle of the long side, kids the first of its two halves. */
function halves() {
  const a = [], b = [], c = [], m = [], kids = [], square = [], at = (x, y) => y * ROW + x, add = (A, B, C) => { a.push(A); b.push(B); c.push(C); };
  add(at(0, 0), at(SIDE, SIDE), at(SIDE, 0)); add(at(SIDE, SIDE), at(0, 0), at(0, SIDE));
  for (let i = 0; i < a.length; i++) {
    const ax = a[i] % ROW, ay = Math.floor(a[i] / ROW), bx = b[i] % ROW, by = Math.floor(b[i] / ROW);
    if (Math.abs(ax - bx) === 1) { m.push(-1); kids.push(-1); square.push(Math.min(ay, by) * SIDE + Math.min(ax, bx)); continue; }
    const mid = at((ax + bx) / 2, (ay + by) / 2); m.push(mid); kids.push(a.length); square.push(-1); add(c[i], a[i], mid); add(b[i], c[i], mid);
  }
  return { a: Uint16Array.from(a), b: Uint16Array.from(b), c: Uint16Array.from(c), m: Int16Array.from(m), kids: Int16Array.from(kids), square: Int16Array.from(square), n: a.length };
}

/** heights: ROW x ROW metres. rule: DRAW, MAY (nobody misses it) or NEVER for each square. -> how far off the land would be if a triangle were not halved, and what each triangle covers. */
export function weigh(heights, rule) {
  const off = new Float32Array(ROW * ROW), kind = new Uint8Array(TREE.n), MIXED = 3, both = (p, q) => p === q ? p : p === MIXED || q === MIXED || p === NEVER || q === NEVER ? MIXED : DRAW;
  for (let i = TREE.n - 1; i >= 0; i--) {
    const m = TREE.m[i]; if (m < 0) { kind[i] = rule[TREE.square[i]]; continue; }
    const k = TREE.kids[i]; kind[i] = both(kind[k], kind[k + 1]); let e = kind[i] === MIXED ? Infinity : Math.abs(heights[m] - (heights[TREE.a[i]] + heights[TREE.b[i]]) / 2);
    for (const q of [k, k + 1]) if (TREE.m[q] >= 0) e = Math.max(e, off[TREE.m[q]]); if (e > off[m]) off[m] = e;
  }
  return { off, kind };
}

/** The corners of the triangles, three by three, for an error of at most `most` metres. */
export function pick({ off, kind }, most) {
  const out = [], stack = [1, 0];
  while (stack.length) {
    const i = stack.pop(), m = TREE.m[i]; if (kind[i] === MAY || kind[i] === NEVER) continue;
    if (m >= 0 && off[m] > most) { stack.push(TREE.kids[i] + 1, TREE.kids[i]); continue; }
    out.push(TREE.a[i], TREE.b[i], TREE.c[i]);
  }
  return out;
}

/** Hangs a strip from every edge that lies on the rim of the piece, so that no gap opens where the neighbour is cut more coarsely. P: corners x, y, z; N: normals, four bytes each; I: triangles; name: which of the ROW x ROW places a corner is. */
export function hem(P, N, I, name, deep) {
  const low = new Map(), rim = (p, q) => { const x = p % ROW, y = Math.floor(p / ROW), u = q % ROW, v = Math.floor(q / ROW); return x === u && (x === 0 || x === SIDE) || y === v && (y === 0 || y === SIDE); };
  const under = i => { let k = low.get(i); if (k === undefined) { low.set(i, k = P.length / 3); P.push(P[i * 3], P[i * 3 + 1] - deep, P[i * 3 + 2]); N.push(N[i * 4], N[i * 4 + 1], N[i * 4 + 2], 0); } return k; };
  for (let i = 0, n = I.length; i < n; i += 3) for (let k = 0; k < 3; k++) { const a = I[i + k], b = I[i + (k + 1) % 3]; if (!rim(name[a], name[b])) continue; const c = under(a), d = under(b); I.push(a, c, b, b, c, d); }
}
