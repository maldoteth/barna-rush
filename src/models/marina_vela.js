import { yard, oblong, turner } from './_port_kit.js';
import { gabion } from './_port_gabion.js';

const YAW = Math.atan2(0.8989, -0.4382),
  LONG = 400,
  DEEP = 13,
  FLOOR = [0, 3.1, 6.1, 9.1],
  toMap = turner(YAW);
/** The square above the car park, in metres of the mole: x along the mole to the south, z towards the marina. */
const SQUARE = [
    [0, 0],
    [0, 65.7],
    [-84.2, 65.4],
    [-84.6, 1.2],
  ],
  STEPS = 9;

export const meta = {
  id: 'marina_vela',
  name: 'Marina Vela',
  about: 'Baskets of broken stone face this mole for four hundred metres, so it reads as a quarry wall with a promenade on top.',
  kind: 'landmark',
  at: [41.3668192, 2.18954544],
  covers: [oblong(-1, -DEEP - 2, LONG + 6, 4).map(toMap), [[1, -9], [1, 76], [-87, 76], [-87, -9]].map(toMap)],
  solid: [oblong(0, -DEEP, LONG, 0.2).map(toMap), [...SQUARE.slice(0, 3), [-84.6 - STEPS, 65.4], [-84.6 - STEPS, 1.2]].map(toMap)],
  hides: [[oblong(1, -DEEP + 1, LONG - 1, -1.5).map(toMap), 8.6], [[[-2, 2], [-2, 63], [-82, 63], [-82, 3]].map(toMap), 8.6]],
};

export function build(k, detail) {
  const { THREE, box, cyl, prism, put, merge, hash, rbox } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add, bar } = Y,
    PLAIN = 0x9d9a92,
    DARK = 0x4a4a48,
    STEEL = 0x8f9698,
    TOP = FLOOR[3],
    baskets = [];
  /** Two storeys of baskets over an open ground floor; a wall that looks along +z. */
  const mole = (len, at, ry, { seed = 0, masts = false, columns = 5.5 } = {}) => {
    add('plain', box(len, TOP - FLOOR[1], 0.3, DARK, len / 2, (TOP + FLOOR[1]) / 2, -2.2), box(len, FLOOR[1], 0.3, 0x55544f, len / 2, FLOOR[1] / 2, -7), at, ry);
    for (const y of [FLOOR[1], FLOOR[2]]) add('plain', box(len, 0.28, 2.6, PLAIN, len / 2, y, -1.1), at, ry);
    add('plain', box(len, 0.4, 7.2, 0x6f6d67, len / 2, FLOOR[1] - 0.2, -3.6), box(len, 0.62, 2.4, 0xb4b1a7, len / 2, TOP - 0.05, -1.05), at, ry);
    const n = Math.round(len / columns);
    for (let i = 0; i <= n; i++) add('plain', box(0.55, FLOOR[1], 0.7, 0x86847d, (i / n) * len, FLOOR[1] / 2, -0.7), at, ry);
    for (let s = 0; s < 2; s++) {
      const y0 = FLOOR[1 + s] + 0.14,
        y1 = FLOOR[2 + s] - (s ? 0.36 : 0.14);
      for (let x = s ? 0.2 : 1.5, i = 0; x < len - 1; i++) {
        const w = 1.15 + 0.35 * hash(i, 11 + s + seed),
          gap = 1.2 + 0.75 * hash(i, 17 + s + seed);
        baskets.push(put(box(w, y1 - y0, 0.42, 0xffffff, x + w / 2, (y0 + y1) / 2, 0.1), { at, rot: [0, ry, 0] }));
        if (!far && hash(i, 23 + s + seed) > 0.72) add('glow', box(gap * 0.8, 0.06, 0.08, 0xffd9a0, x + w + gap / 2, y1 - 0.12, -1.7), at, ry);
        if (hash(i, 29 + s + seed) > 0.66) add('room', box(gap, y1 - y0 - 0.2, 0.1, 0x39464c, x + w + gap / 2, (y0 + y1) / 2, -1.9), at, ry);
        x += w + gap;
      }
      for (const q of far ? [1] : [0.3, 0.65, 1]) add('metal', box(len, q === 1 ? 0.05 : 0.02, 0.04, STEEL, len / 2, FLOOR[1 + s] + 0.14 + q, -0.25), at, ry);
      if (!far) for (let x = 0.5; x < len; x += 0.7) add('metal', box(0.02, 1, 0.03, STEEL, x, FLOOR[1 + s] + 0.64, -0.25), at, ry);
    }
    for (const q of far ? [1.05] : [0.35, 0.7, 1.05]) add('metal', box(len, q > 1 ? 0.06 : 0.025, 0.05, STEEL, len / 2, TOP + 0.25 + q, 0), at, ry);
    for (let x = 0.4; x < len; x += far ? 10 : 2) add('metal', box(0.05, 1.05, 0.05, STEEL, x, TOP + 0.78, 0), at, ry);
    if (!far) for (let x = 6; x < len; x += 11) add('glow', box(1.5, 0.06, 0.16, 0xffe4bc, x, FLOOR[1] - 0.45, -3), at, ry);
    if (masts)
      for (let x = 24; x < len; x += 52) {
        add('metal', cyl(0.07, 0.15, 13.5, 0xa9afb0, far ? 5 : 8, x, 6.75, 6.8), at, ry);
        add('glow', box(0.5, 0.12, 0.5, 0xffecc8, x, 13.4, 6.8), at, ry);
      }
    for (const x of [len * 0.2, len * 0.62]) if (len > 100) {
      add('paint', box(1.4, 2.4, 0.4, 0xa3211f, x, 1.3, -0.4), box(9, 2.7, 0.2, 0x262a2b, x + 9, 1.5, -0.5), at, ry);
      Y.extra.push(
        k.decal(
          put(k.card(8.4, 2), { at: [x + 9, 1.55, -0.38] }),
          512,
          122,
          (g, w, h) => {
            g.fillStyle = '#262a2b';
            g.fillRect(0, 0, w, h);
            g.fillStyle = '#f2f1ec';
            g.textAlign = 'center';
            g.font = '400 84px "Bodoni 72", "Didot", Georgia, serif';
            g.fillText('MARINA VELA', w / 2, 90, w - 20);
          },
          { key: 'marina-vela', glow: 0.5 }
        )
      );
    }
  };
  mole(LONG, [0, 0, 0], 0, { masts: true });
  add('plain', prism(oblong(0, -DEEP, LONG, -7), 0, TOP - 0.2, 0x8f8c84), prism(oblong(0, -DEEP, LONG, -0.3), TOP - 0.3, TOP, 0xb8996f));
  add('plain', box(LONG, 1.1, 0.5, 0xb7b3a8, LONG / 2, TOP + 0.5, -DEEP + 0.2), box(0.4, 1.1, DEEP, 0xb7b3a8, LONG, TOP + 0.5, -DEEP / 2));
  add('plain', prism([[LONG, -DEEP + 1], [LONG, -3], [LONG + 0.5, -3], [LONG + 0.5, -DEEP + 1]], 0, TOP, PLAIN));
  for (let x = 20; x < LONG; x += 34) {
    add('stone', box(2.4, 0.46, 0.7, 0xc7c3b8, x, TOP + 0.23, -8.6));
    if (!far) add('metal', cyl(0.05, 0.08, 4.4, 0xa9afb0, 7, x + 8, TOP + 2.2, -11.4));
    add('glow', box(0.7, 0.08, 0.24, 0xffe9c4, x + 8, TOP + 4.4, -11.1));
  }

  const Q = Math.PI / 2;
  mole(65.4, [0, 0, 65.6], Q, { seed: 50 });
  mole(84, [-84.3, 0, 65.6], 0, { seed: 90, columns: 6 });
  add('plain', prism([[-0.4, 0.2], [-0.4, 65.3], [-84.4, 65.3], [-84.6, 1.2]], TOP - 0.3, TOP, 0xb4afa3), prism([[-7, 1], [-7, 58.5], [-78, 58.5], [-78, 1.4]], 0, TOP - 0.4, 0x74726c));
  add('plain', prism([[0, -DEEP], [0, 0.5], [-84.6, 1.2], [-84.6, -DEEP]], 0, TOP, 0xb8996f));
  for (let i = 0; i < STEPS; i++) {
    const y = TOP * (1 - (i + 1) / (STEPS + 1));
    add('stone', prism(oblong(-85.4 - i, -DEEP, -84.3 - i, 65.4), 0, y, i % 2 ? 0xa9a498 : 0xbab5a8));
  }

  const house = (x0, z0, x1, z1, h, hex) => add('plain', prism(oblong(x0, z0, x1, z1), TOP, TOP + h, hex));
  house(-49, 27, -20, 36.5, 3.6, 0xe1ded4);
  for (const [a, b, c, d] of [[-34, 36.5, -23, 47], [-37, 14.5, -15, 27]]) {
    add('paint', prism(oblong(a, b, c, d), TOP + 3, TOP + 3.2, 0x2f6688));
    add('room', prism(oblong(a + 0.7, b + 0.7, c - 0.7, d - 0.7), TOP, TOP + 3, 0x3c4748));
    for (const x of [a + 0.3, c - 0.3]) for (const z of [b + 0.3, d - 0.3]) add('metal', box(0.12, 3, 0.12, 0xd2d4d0, x, TOP + 1.5, z));
  }
  for (const [x, z, w, d] of [[-66, 30, 3, 3], [-66, 24, 3, 3], [-12, 45, 6, 3.4], [-8, 36, 8, 4], [-6, 16, 3, 3], [-7, 10, 3, 3], [-70, 8, 7, 2.6]]) {
    add('glass', box(d, 3.3, w, 0x5d9c94, x, TOP + 1.65, z));
    add('plain', box(d + 0.3, 0.3, w + 0.3, 0xd6d5ce, x, TOP + 3.4, z), box(d + 0.3, 0.3, w + 0.3, 0xd6d5ce, x, TOP + 0.15, z));
  }
  const palm = (x, z, h, s) => {
    add('matte', cyl(0.14, 0.2, h, 0x7a6a54, far ? 5 : 8, x, TOP + h / 2, z));
    const V = [],
      n = far ? 9 : 22;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + s,
        up = 1.1 - (i / n) * 1.7,
        l = 1.9 + hash(i, s) * 0.5,
        at = t => [Math.cos(a) * l * t * (1 - 0.2 * t), up * 1.3 * t - 1.5 * t * t, Math.sin(a) * l * t * (1 - 0.2 * t)],
        m = far ? 2 : 6;
      for (let j = 0; j < m; j++) {
        const p = at(j / m),
          q = at((j + 1) / m),
          o = at(Math.min(1.1, (j + 1.8) / m)),
          w = 0.5 * Math.sin(((j + 1.4) / (m + 1.4)) * Math.PI) + 0.08;
        for (const e of [1, -1]) V.push(...p, ...q, o[0] - Math.sin(a) * w * e, o[1] - 0.2, o[2] + Math.cos(a) * w * e);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
    g.computeVertexNormals();
    add('leaf', k.paint(g, 0x5a6c3e), [x, TOP + h, z]);
  };
  for (const [i, [x, z]] of [[-76, 61], [-67, 60], [-64, 54], [-55, 56], [-46, 61], [-43, 55], [-36, 61], [-73, 40], [-66, 30], [-60, 21], [-10, 50], [-16, 22], [-24, 12], [-30, 10]].entries()) palm(x, z, 3.2 + hash(i, 3) * 1.4, i);
  if (!far) for (const [x, z, a] of [[-46, 14, 0.3], [-16, 6, -0.2], [-60, 45, 1.2]]) add('plain', rbox(9, 0.5, 0.8, 0.12, 0xd8d5ca), [x, TOP + 0.25, z], a);
  const ramp = new THREE.Shape([[0, 0], [33, 0], [33, 0.4], [0, TOP]].map(p => new THREE.Vector2(...p))),
    rg = new THREE.ExtrudeGeometry(ramp, { depth: 4, bevelEnabled: false });
  add('plain', k.paint(rg, 0xb1ada2), [-84, 0, 70]);

  Y.extra.push({ geo: merge(baskets), mat: gabion(k) });
  return Y.place(YAW);
}
