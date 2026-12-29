import { yard, oblong, turner } from './_port_kit.js';

const YAW = 0.1113,
  toMap = turner(YAW),
  /** In metres of the quay: x across it towards the shipyard, z along it to its head. */
  MARKET = oblong(0, 0, 30.2, 25.5),
  STORE = oblong(6, 29.2, 28, 52.8),
  ICE = oblong(-1, 55.6, 29.6, 80.4),
  HALL = oblong(-13.1, 93.9, 28.4, 177.8);

export const meta = {
  id: 'llotja_peix',
  name: 'Llotja de Peix i Moll dels Pescadors',
  about: 'The trawlers sell here every working afternoon by a Dutch auction: the price falls until somebody stops it.',
  kind: 'landmark',
  at: [41.3743944, 2.18543346],
  covers: [oblong(-1, -1, 33, 82).map(toMap), oblong(-15, 84, 30, 180).map(toMap)],
  solid: [MARKET, STORE, ICE, HALL].map(L => L.map(toMap)),
  hides: [[oblong(1, 1, 29, 24).map(toMap), 7.8], [oblong(-12, 95, 27, 176).map(toMap), 5]],
};

export function build(k, detail) {
  const { THREE, box, cyl, prism, put, paint, hash } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add } = Y,
    RED = 0x7c2f33,
    BLUE = 0x2b4f96,
    WHITE = 0xd9d6cc,
    Q = Math.PI / 2;
  /** Two storeys of windows and gates on a side of a block. */
  const side = (at, ry, len, h, wall, { gates = true, stripe = 0 } = {}) => {
    const n = Math.round(len / 4);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * len) / n;
      if (stripe && i % 4 === 2) add('plain', box(len / n + 0.1, h + 0.3, 0.3, stripe, x, h / 2, 0.02), at, ry);
      add('room', box(2, 1.3, 0.12, 0x36444a, x, h - 2.4, 0.03 + (stripe && i % 4 === 2 ? 0.16 : 0)), at, ry);
      if (!far) add('paint', box(2.2, 0.1, 0.3, WHITE, x, h - 3.1, 0.12), box(0.06, 1.3, 0.1, WHITE, x, h - 2.4, 0.1), at, ry);
      if (!gates) continue;
      const open = hash(i, Math.round(len)) > 0.6;
      add(open ? 'room' : 'metal', box(2.8, 3, 0.12, open ? 0x5a5140 : 0xa3a8a7, x, 1.5, 0.04), at, ry);
      if (!far && !open) for (let y = 0.4; y < 3; y += 0.4) add('metal', box(2.8, 0.03, 0.05, 0x7c8180, x, y, 0.11), at, ry);
      if (i % 2) add('glow', box(0.5, 0.14, 0.2, 0xffe6be, x, 3.5, 0.2), at, ry);
    }
    if (gates) add('metal', box(len, 0.14, 1.9, 0x8f9493, len / 2, 3.85, 0.9), at, ry);
  };
  const block = ([[x0, z0], , [x1, z1]], h, wall, options) => {
    add('plain', prism(oblong(x0, z0, x1, z1), 0, h, wall), prism(oblong(x0 - 0.2, z0 - 0.2, x1 + 0.2, z1 + 0.2), h, h + 0.45, 0xb9b5aa));
    side([x0, 0, z1], 0, x1 - x0, h, wall, options);
    side([x1, 0, z1], Q, z1 - z0, h, wall, options);
    side([x1, 0, z0], 2 * Q, x1 - x0, h, wall, options);
    side([x0, 0, z0], -Q, z1 - z0, h, wall, options);
  };
  block(MARKET, 8.8, RED, { stripe: BLUE });
  block(STORE, 6.4, WHITE, {});
  block(ICE, 10.4, 0xcfa79a, {});
  Y.solar(2, 2, 28, 23.6, 9.1, { rows: far ? 4 : 13, tilt: 0.05 });
  Y.solar(8, 31, 26, 51, 6.7, { rows: far ? 3 : 10, tilt: 0.05 });
  Y.plant(18, 58, 28, 78, 10.8, far ? 3 : 9, 61);

  const [[hx0, hz0], , [hx1, hz1]] = HALL,
    bay = (hx1 - hx0) / 3;
  add('brick', prism(HALL, 0, 5.6, 0xa9785a));
  for (let i = 0; i < 3; i++) add('roof', put(k.roof(hz1 - hz0 + 0.8, bay + 0.1, 2.1, [0xa06b4c, 0xaa7655, 0x986548][i]), { at: [hx0 + (i + 0.5) * bay, 5.5, (hz0 + hz1) / 2], rot: [0, Q, 0] }));
  const arcade = (at, ry, len) => {
    const n = Math.round(len / 5.2);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * len) / n,
        g = new THREE.Shape([[-1.7, 0], [1.7, 0], [1.7, 2.8], ...Array.from({ length: far ? 3 : 7 }, (_, j) => [Math.cos(((j + 1) / (far ? 4 : 8)) * Math.PI) * 1.7, 2.8 + Math.sin(((j + 1) / (far ? 4 : 8)) * Math.PI) * 1.1]), [-1.7, 2.8]].map(p => new THREE.Vector2(...p)));
      add(hash(i, 71) > 0.5 ? 'room' : 'timber', paint(new THREE.ShapeGeometry(g), hash(i, 71) > 0.5 ? 0x35342f : 0x4d6170, x, 0, 0.04), at, ry);
      add('brick', box(0.7, 5.6, 0.36, 0xb58a69, x + len / n / 2, 2.8, 0.1), at, ry);
      if (i % 3 === 0) add('glow', box(0.4, 0.16, 0.3, 0xffe2b4, x, 4.7, 0.2), at, ry);
    }
    add('brick', box(len, 0.3, 0.5, 0xb58a69, len / 2, 5.5, 0.16), at, ry);
  };
  arcade([hx0, 0, hz1], 0, hx1 - hx0);
  arcade([hx1, 0, hz1], Q, hz1 - hz0);
  arcade([hx1, 0, hz0], 2 * Q, hx1 - hx0);
  arcade([hx0, 0, hz0], -Q, hz1 - hz0);

  for (let i = 0; i < (far ? 6 : 26); i++) {
    const z = 4 + i * (far ? 28 : 6.4),
      r = q => hash(i, q);
    if (z > 170) break;
    const x = 33.6 + r(1) * 2.6 - (z > 90 ? 2 : 0),
      hex = [0x2f7f8c, 0xc8612c, 0x3b6b3f, 0x2c5b9a, 0xb9b4a4][Math.floor(r(2) * 5)];
    add('matte', box(1.8 + r(3) * 1.6, 0.5 + r(4) * 0.9, 1.4, hex, x, 0.45, z));
    if (!far) {
      add('cloth', put(paint(new THREE.IcosahedronGeometry(1, 1), [0x2c7d6c, 0xb85a2c, 0x32508a][Math.floor(r(5) * 3)]), { scale: [1.4, 0.55, 1.1], at: [x, 0.3, z + 2.4] }));
      for (let j = 0; j < 4; j++) add('matte', box(0.62, 0.24, 0.42, 0xdfe2df, x - 1.4, 0.12 + j * 0.25, z + 0.5));
    }
  }
  return Y.place(YAW);
}
