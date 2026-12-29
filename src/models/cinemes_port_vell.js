import { yard, oblong, turner, joined } from './_port_kit.js';

const YAW = Math.atan2(0.5132, 0.8584),
  WIDE = 45,
  DEEP = 50,
  toMap = turner(YAW);

/** The porch over the promenade beside the cinema, in metres of the map from meta.at. */
const PORCH = [[34.7, -102.2], [40.7, -79.1], [21.5, -46.8], [-5.9, -1], [-20.6, -9.9]],
  /** The two rows of lamp masts, thick at the foot and thin above, that lead along the promenade. */
  MASTS = Array.from({ length: 11 }, (_, i) => [-24 + i * 6.1, -13 - i * 10.2]);

export const meta = {
  id: 'cinemes_port_vell',
  name: 'Cinemes del Port Vell',
  about: 'A lying slab of dark glass on grey stone, once the harbour’s cinema, closes the red brick square behind the Maremàgnum.',
  kind: 'landmark',
  at: [41.37606007, 2.18337622],
  covers: [oblong(-1, -DEEP - 1, WIDE + 1, 1).map(toMap), PORCH],
  solid: [oblong(0, -DEEP, WIDE, 0).map(toMap)],
  hides: [[oblong(1, -DEEP + 1, WIDE - 1, -1).map(toMap), 10]],
};

export function build(k, detail) {
  const { THREE, box, cyl, prism, put, paint } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add } = Y,
    STONE = 0x9b9c98,
    H = x => 10.4 + (x / WIDE) * 2.2;
  add('stone', prism(oblong(0, -DEEP, WIDE, 0), 0, 4.4, STONE));
  add('plain', prism(oblong(0.6, -DEEP + 0.4, WIDE - 0.6, -0.8), 4.4, 10.2, 0xa8a9a4));
  const quad = (slot, hex, ...L) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([L[0], L[1], L[2], L[0], L[2], L[3]].flat(), 3));
    g.computeVertexNormals();
    add(slot, paint(g, hex));
  };
  quad('glass', 0x1d2527, [0.3, 4.4, -0.3], [WIDE - 0.3, 4.4, -0.3], [WIDE - 0.3, H(WIDE), 0.7], [0.3, H(0), 0.7]);
  for (const [x, s] of [[0.2, -1], [WIDE - 0.2, 1]]) quad('stone', STONE, ...(s > 0 ? [[x, 4.4, -0.3], [x, 4.4, -DEEP], [x, H(x), -DEEP], [x, H(x), 0.7]] : [[x, 4.4, -DEEP], [x, 4.4, -0.3], [x, H(x), 0.7], [x, H(x), -DEEP]]));
  quad('stone', STONE, [WIDE, 4.4, -DEEP], [0, 4.4, -DEEP], [0, H(0), -DEEP], [WIDE, H(WIDE), -DEEP]);
  for (let i = 1; i < 5; i++) {
    const t = i / 5,
      l = Math.hypot(WIDE, (H(WIDE) - H(0)) * t);
    add('metal', put(box(l, 0.07, 0.09, 0xc6cbca), { at: [WIDE / 2, 4.4 + (H(WIDE / 2) - 4.4) * t, -0.27 + t], rot: [0, 0, Math.atan2((H(WIDE) - H(0)) * t, WIDE)] }));
  }
  if (!far) for (let i = 1; i < 15; i++) add('metal', k.rod([i * 3, 4.4, -0.29], [i * 3, H(i * 3), 0.71], 0.02, 0x5d6466, 0.02, 4));
  add('metal', put(box(WIDE + 5, 0.32, DEEP + 4, 0xb9bcb8), { at: [WIDE / 2, H(WIDE / 2) + 0.25, -DEEP / 2 + 0.6], rot: [0, 0, Math.atan2(H(WIDE) - H(0), WIDE)] }));
  add('room', box(26, 2.9, 0.3, 0x3a3227, WIDE / 2 + 2, 1.5, 0));
  add('metal', put(box(30, 0.2, 3.4, 0x8d9291), { at: [WIDE / 2 + 2, 3.5, 1.4], rot: [0.12, 0, 0] }));
  if (!far) for (let i = 0; i < 9; i++) add('metal', box(0.09, 2.9, 0.2, 0x4a4e4e, WIDE / 2 - 10 + i * 3, 1.5, 0.12), cyl(0.06, 0.06, 3.3, 0x9aa09f, 7, WIDE / 2 - 10 + i * 3, 1.65, 2.6));
  add('glow', box(24, 0.05, 0.3, 0xffdca6, WIDE / 2 + 2, 3.3, 1.2));
  add('plain', put(box(WIDE - 3, 0.5, 24, 0xe5e4dd), { at: [WIDE / 2, H(WIDE / 2) + 0.7, -DEEP + 13], rot: [0, 0, 0.049] }));
  Y.solar(4, -21, 20, -5, H(12) + 0.4, { rows: far ? 3 : 8, tilt: 0.05 });
  Y.plant(24, -22, 42, -6, H(33) + 0.4, far ? 3 : 10, 31);
  const house = Y.place(YAW),
    P = yard(k, far),
    y = ([x, z]) => 7.6 + ((x - 34.7) * -0.8584 + (z + 102.2) * -0.5132) * -0.14,
    under = [],
    F = new THREE.BufferGeometry(),
    B = new THREE.BufferGeometry();
  for (let i = 1; i < 4; i++) under.push([PORCH[0], PORCH[i], PORCH[i + 1]]);
  F.setAttribute('position', new THREE.Float32BufferAttribute(under.flatMap(t => [t[0], t[2], t[1]].flatMap(p => [p[0], y(p) + 0.35, p[1]])), 3));
  B.setAttribute('position', new THREE.Float32BufferAttribute(under.flatMap(t => t.flatMap(p => [p[0], y(p), p[1]])), 3));
  for (const g of [F, B]) g.computeVertexNormals();
  P.add('metal', paint(F, 0x8f9694));
  P.add('timber', paint(B, 0x5f5145));
  PORCH.forEach((a, i) => {
    const b = PORCH[(i + 1) % 5];
    P.add('metal', k.rod([a[0], y(a) + 0.18, a[1]], [b[0], y(b) + 0.18, b[1]], 0.24, 0x8c9291, 0.24, 5));
  });
  const mast = (x, z, h) => P.add('metal', cyl(h > 9 ? 0.12 : 0.2, 0.44, h, 0x9ba2a2, far ? 6 : 14, x, h / 2, z));
  for (const [q, n] of [[0.14, 9], [0.86, 8]])
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        a = [PORCH[0][0] + (PORCH[1][0] - PORCH[0][0]) * q, PORCH[0][1] + (PORCH[1][1] - PORCH[0][1]) * q],
        b = [PORCH[4][0] + (PORCH[3][0] - PORCH[4][0]) * q, PORCH[4][1] + (PORCH[3][1] - PORCH[4][1]) * q],
        p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      mast(...p, y(p));
      if (i % 2) P.add('glow', box(0.5, 0.06, 0.5, 0xffd8a4, p[0] + 1.4, y(p) - 0.12, p[1]));
    }
  for (const [x, z] of MASTS) {
    mast(x, z, 11);
    P.add('glow', box(0.34, 0.3, 0.34, 0xffe8c2, x, 11.1, z));
  }
  return joined(k, house, P.place(0));
}
