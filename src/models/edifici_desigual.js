import { clump } from './_norrsken_leaves.js';
import { draft, toMap } from './_norrsken_draft.js';
import { PANE } from './_norrsken_skin.js';

/** The cube and the wedge-shaped square between it and Norrsken House, in the metres of that house: x along its beach front, z away from the beach. */
const CUBE = [
    [25.8, 44],
    [54, 64.5],
    [33.5, 92.8],
    [5.1, 72.3],
  ],
  FLOORS = 9,
  STOREY = 3.8,
  LOFT = 34.2,
  SIDE = 34.9,
  COLUMNS = 16,
  /** Columns of the open loggias in the top storey. */
  LOGGIAS = [
    [2, 8],
    [14, 15],
  ],
  HEDGE = [
    [30.4, 36.6],
    [39.8, 43.2],
    [49.3, 49.6],
  ],
  ROUND = { x: 56.2, z: 54.2, r: 5.7 },
  /** The light well of the garage at the narrow end of the square. */
  WELL = [
    [49, 37.5],
    [66, 34.2],
    [66.5, 43],
    [56, 45.6],
  ],
  COURT = [
    [-35, 32.6],
    [75.5, 32.6],
    [62, 50],
    [47, 47],
    [30, 35],
    [25, 43],
    [4, 71],
    [-1, 58],
  ];
const hedges = HEDGE.slice(1).map((b, i) => {
  const a = HEDGE[i],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [u, v] = [((b[1] - a[1]) / l) * 0.45, (-(b[0] - a[0]) / l) * 0.45];
  return [
    [a[0] + u, a[1] + v],
    [b[0] + u, b[1] + v],
    [b[0] - u, b[1] - v],
    [a[0] - u, a[1] - v],
  ];
});

export const meta = {
  id: 'edifici_desigual',
  name: 'Edifici Desigual',
  about: 'A plain cube of blue glass beside the long green house: seen from the beach, the two make one sharp gateway to the harbour.',
  kind: 'landmark',
  at: [41.36937365, 2.18878863],
  covers: [CUBE.map(toMap)],
  solid: [...hedges, WELL].map(L => L.map(toMap)),
  hides: [[CUBE.map(toMap), LOFT]],
};

export function build(k, detail) {
  const { THREE, box, cyl, prism, put, hash } = k,
    far = detail > 0,
    { add, lay, wall, bar, finish } = draft(k, far),
    east = [(CUBE[0][0] - CUBE[3][0]) / SIDE, (CUBE[0][1] - CUBE[3][1]) / SIDE],
    south = [(CUBE[2][0] - CUBE[3][0]) / SIDE, (CUBE[2][1] - CUBE[3][1]) / SIDE],
    /** On the roof: metres east and south of the corner towards the town and the beach. */
    at = (u, v) => [CUBE[3][0] + u * east[0] + v * south[0], CUBE[3][1] + u * east[1] + v * south[1]],
    turn = -Math.atan2(east[1], east[0]),
    onRoof = (slot, u, v, y, w, h, d, hex) => {
      const [x, z] = at(u, v);
      add(slot, put(box(w, h, d, hex), { rot: [0, turn, 0], at: [x, y + h / 2, z] }));
    };

  CUBE.forEach((a, i) => {
    const b = CUBE[(i + 1) % 4],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l],
      along = [(a[0] - b[0]) / l, (a[1] - b[1]) / l],
      rows = [0];
    for (let f = 0; f < FLOORS; f++) rows.push(f * STOREY + 2.5, f * STOREY + STOREY);
    rows.push(LOFT + 1.1);
    const top = FLOORS * 2 - 2,
      entrance = i === 1;
    wall(b, a, Array.from({ length: COLUMNS + 1 }, (_, q) => (l * q) / COLUMNS), rows, (q, r) => {
      if (r === top && LOGGIAS.some(([from, to]) => q >= from && q < to)) return null;
      if (r === rows.length - 2) return PANE.white;
      if (entrance && r === 0 && q >= 6 && q < 10) return PANE.door;
      return r % 2 ? PANE.sky : PANE.blue;
    }, i * 100);
    const spot = (u, deep) => [b[0] + along[0] * u - n[0] * deep, b[1] + along[1] * u - n[1] * deep],
      foot = top / 2 * STOREY;
    for (const [from, to] of LOGGIAS) {
      const [u0, u1] = [(l * from) / COLUMNS, (l * to) / COLUMNS],
        deep = 2.4;
      bar('plain', spot(u0, deep), spot(u1, deep), foot + 1.25, 2.5, 0.06, 0xb9c0c0);
      for (const [y, hex] of [[foot + 0.02, 0x9c9a92], [foot + 2.48, 0xeef0ee]]) bar('plain', spot(u0, deep / 2), spot(u1, deep / 2), y, 0.05, deep, hex);
      for (const u of [u0 + 0.03, u1 - 0.03]) bar('plain', spot(u, 0.02), spot(u, deep), foot + 1.25, 2.5, 0.06, 0xe6e9e7);
      bar('clear', spot(u0, 0.12), spot(u1, 0.12), foot + 0.55, 1.05, 0.02, 0xbfd8d2);
      bar('glow', spot(u0 + 0.3, 1.2), spot(u1 - 0.3, 1.2), foot + 2.43, 0.03, 0.08, 0xffd9a8);
      if (to - from > 2) for (let q = from + 2; q < to; q += 2) bar('plain', spot((l * q) / COLUMNS - 0.13, 0.3), spot((l * q) / COLUMNS + 0.13, 0.3), foot + 1.25, 2.5, 0.26, 0xdfe2e0);
    }
    bar('metal', a, b, LOFT + 1.13, 0.09, 0.26, 0xcfd6d6);
    for (let f = 1; f < FLOORS; f++) bar('metal', [a[0] + n[0] * 0.03, a[1] + n[1] * 0.03], [b[0] + n[0] * 0.03, b[1] + n[1] * 0.03], f * STOREY, 0.09, 0.09, 0x9fb6bd);
    if (entrance) {
      const [p, q] = [spot((l * 5.6) / COLUMNS, -1.5), spot((l * 10.4) / COLUMNS, -1.5)];
      bar('metal', p, q, 3.1, 0.16, 3, 0xd6d9d8);
      bar('glow', spot((l * 6) / COLUMNS, -1.4), spot((l * 10) / COLUMNS, -1.4), 3.0, 0.03, 0.12, 0xffe0b4);
    }
  });

  add('stone', prism(CUBE, LOFT, LOFT + 0.2, 0xb4ad9e));
  onRoof('plain', 11, 16, LOFT + 0.2, 10, 1.3, 24, 0xd6cdb8);
  onRoof('metal', 11, 11, LOFT + 1.5, 8, 1.5, 9, 0xaeb2b1);
  onRoof('metal', 11, 23, LOFT + 1.5, 8, 0.9, 8, 0x92979a);
  for (const [u, v, d] of [
    [22, 7, 9.5],
    [21.5, 30, 9.5],
  ])
    onRoof('plain', u, v, LOFT + 0.2, 9, 2.9, d, 0xe9e6dd);
  for (let r = 0; r < 7; r++) onRoof('glass', 22.2, 13.4 + r * 1.75, LOFT + 0.7, 6.6, 0.06, 1.35, 0x1d2f4a);
  onRoof('timber', 30.6, 17.5, LOFT + 0.2, 6.6, 0.08, 31, 0x8b6f54);
  if (!far) {
    for (let j = 0; j < 9; j++) {
      const v = 4 + j * 3.3;
      onRoof('matte', 30.2, v, LOFT + 0.28, 1.5, 0.42, 0.72, 0xe9e6de);
      onRoof('matte', 28.4, v + 1.2, LOFT + 0.28, 0.6, 0.55, 0.6, 0x5a5046);
      const [x, z] = at(33.4, v + 0.5);
      add('matte', clump(k, [x, LOFT + 0.4, z], 0.7, 1.2 + hash(j, 4) * 0.6, 90, 0.18, [0x4e6a34, 0x6a8048, 0x3f5a30]));
    }
    for (let i = 0; i < 9; i++) onRoof('plain', 8 + hash(i, 1) * 6, 7 + i * 2.5, LOFT + 3, 1.6 + hash(i, 2), 0.6 + hash(i, 3) * 0.7, 1.4, [0xc6c7c2, 0xaeb0ab, 0x8d9192][i % 3]);
  }

  const inside = (P, x, z) => {
      let c = false;
      P.forEach(([ax, az], i) => {
        const [bx, bz] = P[(i + 1) % P.length];
        if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) c = !c;
      });
      return c;
    },
    tones = [0xb8a68c, 0xb0a08a, 0xc7b59b, 0xa9977d, 0xdcd0be, 0xa87a5a];
  for (let i = 0; i < 41; i++) {
    const x = -35 + i * 2.72;
    for (let z = 32.75, j = 0; z < 71; j++) {
      const l = 2.6 + 3.4 * hash(i, j),
        t = hash(i + 50, j),
        corners = [
          [x + 0.04, z + 0.03],
          [x + 2.68, z + 0.03],
          [x + 2.68, z + l - 0.03],
          [x + 0.04, z + l - 0.03],
        ];
      if (corners.every(([a, b]) => inside(COURT, a, b) && !inside(WELL, a, b))) lay(corners, 0.012, tones[t < 0.3 ? 0 : t < 0.5 ? 1 : t < 0.66 ? 2 : t < 0.74 ? 3 : t < 0.88 ? 4 : 5]);
      z += l;
    }
  }
  const leaves = (x, z, y, r, h) => add('matte', clump(k, [x, y, z], r, h, far ? 14 : 210, far ? 0.6 : 0.1, [0x4e6a34, 0x5b7a3c, 0x446030]));
  lay([HEDGE[0], HEDGE[1], HEDGE[2], [52, 62.4], CUBE[0]], 0.016, 0x74685a);
  lay(Array.from({ length: 24 }, (_, i) => [ROUND.x + Math.cos((i / 24) * Math.PI * 2) * ROUND.r, ROUND.z + Math.sin((i / 24) * Math.PI * 2) * ROUND.r]), 0.018, 0x776a5b);
  for (let i = 0; i < 2; i++) {
    const [a, b] = [HEDGE[i], HEDGE[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let s = 0.3; s < l; s += 0.75) leaves(a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l, 0, 0.55, 1.35);
  }
  for (let i = 0; i < 26; i++) {
    const a = -2.75 + i * 0.13;
    leaves(ROUND.x + Math.cos(a) * ROUND.r, ROUND.z + Math.sin(a) * ROUND.r, 0, 0.55, 1.35);
  }
  const pergola = [
    [35.2, 47.2],
    [50.4, 58.2],
  ];
  const [p, q] = pergola,
    l = Math.hypot(q[0] - p[0], q[1] - p[1]),
    dir = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
    out = [dir[1], -dir[0]],
    spot = (u, v) => [p[0] + dir[0] * u + out[0] * v, p[1] + dir[1] * u + out[1] * v];
  for (const v of [0.2, 4]) bar('timber', spot(0, v), spot(l, v), 2.95, 0.2, 0.12, 0x6b5442);
  for (let u = 0.1; u < l + 0.1; u += far ? 1.2 : 0.42) bar('timber', spot(u, -0.1), spot(u, 4.4), 3.1, 0.12, far ? 0.4 : 0.09, 0x8a7059);
  for (let u = 0.1; u < l + 0.2; u += l / 4) for (const v of [0.2, 4]) add('timber', cyl(0.07, 0.07, 2.9, 0x6b5442, 6, spot(u, v)[0], 1.45, spot(u, v)[1]));
  for (let i = 0; i < 4; i++) add('glow', cyl(0.12, 0.16, 0.16, 0xffc98a, 10, spot((i + 0.5) * (l / 4), 2.1)[0], 2.6, spot((i + 0.5) * (l / 4), 2.1)[1]));

  lay(WELL, 0.02, 0x23262a);
  WELL.forEach((a, i) => {
    const b = WELL[(i + 1) % WELL.length];
    bar('stone', a, b, 0.5, 1, 0.28, 0xc9bda7);
    bar('metal', a, b, 1.35, 0.05, 0.05, 0x55595b);
  });
  for (let i = 1; i < 8; i++) {
    const t = i / 8,
      mix = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    bar('metal', mix(WELL[0], WELL[1]), mix(WELL[3], WELL[2]), 1.0, 0.16, 0.08, 0x5e6467);
  }
  return finish();
}
