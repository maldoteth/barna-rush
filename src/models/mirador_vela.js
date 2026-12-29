import { yard } from './_port_kit.js';
import { clump } from './_norrsken_leaves.js';

/** In metres of the map from meta.at. The climb: at each stage the edge by the hotel, the edge by the sea, and how high its floor lies. */
const CLIMB = [
    [[-9.5, 7.6], [-8.5, -2.4], 0.12],
    [[-4, 7.3], [-2, -0.6], 1.7],
    [[0.5, 7.2], [4, 0.9], 1.7],
    [[2.5, 9], [9.5, 4], 2.6],
    [[-1, 15.5], [11.4, 14], 4.4],
    [[-3.6, 21], [11.8, 21], 4.6],
    [[0, 24.6], [11.6, 25], 5.6],
    [[-4, 31], [9, 32], 7.4],
    [[-15, 50], [0, 50], 7.8],
    [[-24, 76], [-11, 80], 8.4],
    [[-41, 112], [-27, 114], 8.8],
    [[-61, 155], [-47, 157], 9],
    [[-75, 188], [-60, 195], 9.1],
  ],
  /** The heap of concrete cubes that keeps the sea off. */
  HEAP = [[0, -15], [15, -20], [38, -65], [43, -82], [61, -82], [65, -65], [51, -30], [38, 5], [30, 30], [23, 50], [8, 65], [0, 50], [13, 25], [13, 1]],
  WALK = [...CLIMB.map(s => s[0]), ...CLIMB.map(s => s[1]).reverse()];

export const meta = {
  id: 'mirador_vela',
  name: 'Mirador Vela',
  about: 'A hundred and sixty-one triangles of concrete, some with sea fennel growing out of them, make this wall below the sail hotel.',
  kind: 'landmark',
  at: [41.369262, 2.19100644],
  solid: [WALK, HEAP],
};

export function build(k, detail) {
  const { THREE, box, prism, put, hash, paint } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add, bar } = Y,
    FLOOR = 0xa7a298,
    PALE = 0xd4cdbd,
    mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  for (let i = 0; i < CLIMB.length - 1; i++) {
    const [w0, e0, y0] = CLIMB[i],
      [w1, e1, y1] = CLIMB[i + 1],
      n = y1 - y0 > 0.5 ? Math.round((y1 - y0) / (far ? 0.6 : 0.17)) : far ? 1 : 3;
    for (let j = 0; j < n; j++) {
      const a = j / n,
        b = (j + 1) / n;
      add('stone', prism([mix(w0, w1, a), mix(e0, e1, a), mix(e0, e1, b), mix(w0, w1, b)], 0, y0 + (y1 - y0) * b, j % 2 ? FLOOR : 0xb1aca1));
    }
  }

  const slopes = (a, b, y0, y1, h, d, hex) => {
    const g = new THREE.BufferGeometry(),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      nx = (-(b[1] - a[1]) / l) * d,
      nz = ((b[0] - a[0]) / l) * d,
      q = [[a[0], a[1], y0], [b[0], b[1], y1], [b[0] + nx, b[1] + nz, y1], [a[0] + nx, a[1] + nz, y0]],
      v = [];
    const face = (...L) => (d < 0 ? L : [...L].reverse()).forEach((p, i, F) => i > 1 && v.push(...F[0], ...F[i], ...F[i - 1])),
      lo = p => [p[0], 0, p[1]],
      hi = p => [p[0], p[2] + h, p[1]];
    face(lo(q[0]), hi(q[0]), hi(q[1]), lo(q[1]));
    face(lo(q[2]), hi(q[2]), hi(q[3]), lo(q[3]));
    face(hi(q[0]), hi(q[3]), hi(q[2]), hi(q[1]));
    face(lo(q[3]), hi(q[3]), hi(q[0]), lo(q[0]));
    face(lo(q[1]), hi(q[1]), hi(q[2]), lo(q[2]));
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    return paint(g, hex);
  };
  const E = CLIMB.map(s => s[1]),
    W = CLIMB.map(s => s[0]);
  for (let i = 0; i < E.length - 1; i++) {
    add('plain', slopes(E[i], E[i + 1], CLIMB[i][2], CLIMB[i + 1][2], i < 2 ? 1 : i < 8 ? 2 : 1.1, -0.55, PALE));
    const y = (CLIMB[i][2] + CLIMB[i + 1][2]) / 2 + (i < 2 ? 1 : i < 8 ? 2 : 1.1);
    if (Math.abs(CLIMB[i][2] - CLIMB[i + 1][2]) < 0.5) add('metal', bar(E[i], E[i + 1], y + 0.35, 0.05, 0.05, 0x9aa1a2));
  }
  add('plain', box(3.2, 5.6, 3.2, PALE, 10.4, 2.8, 1.6));
  Y.rail([[8.9, 0.1], [11.9, 0.1], [11.9, 3.1], [8.9, 3.1], [8.9, 0.1]], 5.6, 0x9aa1a2, { wires: 3 });

  /** One triangle of the wall: a plate that stands out of a dark ground, smaller all round. */
  const plate = (P, out, hex) => {
    const c = [0, 1, 2].map(i => (P[0][i] + P[1][i] + P[2][i]) / 3),
      In = P.map(p => {
        const l = Math.hypot(...p.map((v, i) => v - c[i]));
        return p.map((v, i) => v + ((c[i] - v) * 0.34) / l + out[i] * 0.22);
      }),
      v = [...In.flat()];
    if (!far) P.forEach((p, i) => v.push(...p, ...P[(i + 1) % 3], ...In[(i + 1) % 3], ...p, ...In[(i + 1) % 3], ...In[i]));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    return paint(g, hex);
  };
  const TONES = [0xcdc1ab, 0xc6baa4, 0xd3c8b3, 0xbfb29b];
  let count = 0;
  for (let i = 0; i < W.length - 1; i++) {
    const a = W[i],
      b = W[i + 1],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      out = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l],
      n = Math.max(1, Math.round(l / 4.6)),
      high = i === 0 ? 0.5 : 1.05,
      top = t => CLIMB[i][2] + (CLIMB[i + 1][2] - CLIMB[i][2]) * t + (i === 0 ? high * t + 0.1 : high),
      at = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
    const two = top(0.5) > 3.6;
    for (let j = 0; j < n; j++) {
      const t0 = j / n,
        t1 = (j + 1) / n,
        tm = (t0 + t1) / 2,
        rim = q => (q === 0 || q === 1 ? 0.5 : 0.42 + 0.16 * hash(i * 9 + Math.round(q * n), 5)),
        A = at(t0, 0.02),
        B = at(t1, 0.02),
        C = at(t1, top(t1)),
        D = at(t0, top(t0)),
        T = [];
      if (two) {
        const M = at(t0, top(t0) * rim(t0)),
          N = at(t1, top(t1) * rim(t1)),
          F = at(tm, 0.02),
          G = at(tm, top(tm));
        if ((i + j) % 2) T.push([A, F, M], [F, N, M], [F, B, N], [M, N, G], [M, G, D], [N, C, G]);
        else T.push([A, F, M], [F, B, N], [M, F, G], [F, N, G], [M, G, D], [N, C, G]);
      } else if (j % 2) T.push([A, B, D], [B, C, D]);
      else T.push([A, B, C], [A, C, D]);
      add('plain', put(k.plate([[0, 0], [l / n, 0], [l / n, top(t1)], [0, top(t0)]], 0.02, 0x6f6658), { at: at(t0, 0), rot: [0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0] }));
      for (const p of T) {
        const s = count++;
        add('plain', plate(p, out, TONES[Math.floor(hash(s, 3) * 4)]));
        if (hash(s, 9) > 0.8 && top(tm) > 2.4)
          for (let q = 0; q < (far ? 1 : 3); q++) {
            const u = 0.2 + 0.4 * hash(s, q + 11),
              v = 0.2 + 0.35 * hash(s, q + 15),
              c = [0, 1, 2].map(m => p[0][m] * (1 - u - v) + p[1][m] * u + p[2][m] * v + out[m] * 0.16);
            add('leaf', clump(k, c, 0.32 + 0.2 * hash(s, q), 0.4, far ? 8 : 26, far ? 0.6 : 0.22, [0x5d7a38, 0x7a8f4a, 0x4b6a35]));
          }
      }
      const foot = at(tm, 0.1);
      add('glow', box(0.5, 0.06, 0.18, 0xffc987, foot[0] + out[0] * 0.5, 0.06, foot[2] + out[2] * 0.5));
    }
    if (top(0) > 2) add('metal', k.rod([a[0], top(0) + 0.35, a[1]], [b[0], top(1) + 0.35, b[1]], 0.03, 0x9aa1a2, 0.03, 4));
  }

  const inside = (R, x, z) => {
    let c = false;
    for (let i = 0, j = R.length - 1; i < R.length; j = i++) if (R[i][1] > z !== R[j][1] > z && x < ((R[j][0] - R[i][0]) * (z - R[i][1])) / (R[j][1] - R[i][1]) + R[i][0]) c = !c;
    return c;
  };
  for (let x = -4, i = 0; x < 68; x += 2.75)
    for (let z = -84; z < 66; z += 2.75, i++) {
      const h = q => hash(i, q);
      if (!inside(HEAP, x, z)) continue;
      const e = 2.2 + h(1) * 0.5;
      add('plain', put(box(e, e, e, [0xb7b0a1, 0xaaa496, 0xc2bbac, 0x9f9a8d][Math.floor(h(2) * 4)]), { at: [x + (h(3) - 0.5) * 1.6, 0.1 + h(4) * 1.5, z + (h(5) - 0.5) * 1.6], rot: [(h(6) - 0.5) * 1.2, h(7) * 3, (h(8) - 0.5) * 1.2] }));
    }
  for (const i of [7, 8, 9, 10, 11]) {
    const p = mix(CLIMB[i][0], CLIMB[i][1], 0.9);
    add('metal', k.cyl(0.05, 0.09, 6, 0xa9afb0, far ? 4 : 7, p[0], CLIMB[i][2] + 3, p[1]));
    add('glow', box(0.6, 0.1, 0.3, 0xffe9c4, p[0] - 0.4, CLIMB[i][2] + 6, p[1]));
  }
  return Y.place(0);
}
