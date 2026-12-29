import { clump } from './_norrsken_leaves.js';

/** The roof of the house in its own metres, on the terrace at height R: decks, frames, sun panels, plant rooms. Places agree with the fifth floor of the inside (tools/norrsken/roof.mjs); the part north of x = 1.2 follows the city's aerial picture. */
export function roof(k, { add, tilt, far, R, southAt }) {
  const { box, cyl, prism, rod, hash } = k,
    oblong = (x0, z0, x1, z1) => [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ],
    WHITE = 0xe2dfd6,
    TIMBER = 0xb0702f,
    BROWN = 0x7c4a35,
    PALE = 0xc9c8c1,
    beam = (slot, x0, z0, x1, z1, y, w, h, hex) => add(slot, box(Math.abs(x1 - x0) + w, h, Math.abs(z1 - z0) + w, hex, (x0 + x1) / 2, y, (z0 + z1) / 2)),
    post = (slot, x, z, h, r, hex) => add(slot, box(r * 2, h, r * 2, hex, x, R + h / 2, z));

  for (const [x0, z0, x1, z1, hex] of [
    [6.4, 2.8, 27, 8.4, 0x6b4a37],
    [-31.5, 4.6, -9.6, 26, 0x5f463a],
    [37.2, 21.4, 47.6, 25, 0x80776a],
  ])
    add('timber', prism(oblong(x0, z0, x1, z1), R, R + 0.03, hex));
  for (let i = 1; i < 3; i++) add('timber', prism(oblong(37.2, 21.4 + i * 1.15, 47.6, 25), R, R + 0.42 * i, 0x80776a));

  const canopy = (x0, x1, z0, z1, h) => {
    const y = R + h,
      n = Math.round((x1 - x0) / 2.15),
      w = (x1 - x0) / n;
    add('metal', box(x1 - x0, 0.05, z1 - z0, 0x9fa4a4, (x0 + x1) / 2, y, (z0 + z1) / 2));
    for (const z of [z0 + 0.7, z1 - 1.4]) {
      add('metal', box(x1 - x0, 0.26, 0.16, 0xaeb2b1, (x0 + x1) / 2, y - 0.14, z));
      for (let x = x0 + 2.4; x < x1; x += 8.5) add('plain', cyl(0.27, 0.27, h, 0xcfc9bd, far ? 8 : 16, x, R + h / 2, z));
    }
    if (!far) for (let i = 0; i <= n; i++) add('metal', box(0.06, 0.1, z1 - z0 + 0.7, 0xaeb2b1, x0 + i * w, y - 0.06, (z0 + z1) / 2));
    for (let i = 0; i < n; i++) for (let z = z0 + 0.1; z < z1 - 1.4; z += 1.75) tilt([x0 + i * w + 0.08, y + 0.2, z + 1.55], [x0 + (i + 1) * w - 0.08, y + 0.2, z + 1.55], [x0 + (i + 1) * w - 0.08, y + 0.62, z], [x0 + i * w + 0.08, y + 0.62, z]);
  };
  canopy(-9.5, 34.4, 8.6, 19.2, 3.75);
  canopy(55, 74, 9, 19, 3.6);
  canopy(-58.5, -39.4, 9, 19, 3.6);

  const room = (x0, z0, x1, z1, h, hex) => add('metal', box(x1 - x0, h, z1 - z0, hex, (x0 + x1) / 2, R + h / 2, (z0 + z1) / 2)),
    fence = (x0, z0, x1, z1, h, hex) => {
      for (const [a, b, c, d] of [
        [x0, z0, x1, z0],
        [x1, z0, x1, z1],
        [x0, z1, x1, z1],
        [x0, z0, x0, z1],
      ])
        beam('metal', a, b, c, d, R + h / 2, 0.08, h, hex);
    };
  room(27.5, 8.4, 36.6, 16.35, 2.95, WHITE);
  room(27.5, 16.35, 34, 25.1, 2.95, WHITE);
  room(81, 11.6, 87.6, 17.8, 2.7, WHITE);
  fence(49.2, 8.5, 76.4, 24.4, 2.35, PALE);
  fence(-59.5, 8.2, -32, 24.6, 2.35, PALE);
  fence(-73, 3.4, -61.2, 13.6, 2.35, PALE);
  room(-70.5, 5.2, -64, 9.4, 1.9, 0xb4b4ae);
  room(-66.5, 14.6, -61.5, 20.5, 2.6, WHITE);
  const machine = (x, z, w, d, h) => {
    room(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, 0xcfd1cd);
    if (!far) for (let i = 0; i < Math.round(d / 1.2); i++) for (const s of w > 2 ? [-0.6, 0.6] : [0]) add('matte', cyl(0.44, 0.44, 0.04, 0x26282a, 14, x + s, R + h + 0.02, z - d / 2 + 0.6 + i * 1.2));
  };
  machine(52, 14, 2.4, 6.4, 1.9);
  machine(-34.6, 14.6, 2.4, 10.6, 1.7);
  machine(66, 21.6, 5, 2.4, 1.6);
  machine(-51, 21.8, 6, 2.6, 1.5);
  machine(3, 22.6, 5, 2.6, 1.4);
  machine(18, 23, 7, 2.2, 1.3);
  if (!far) for (const [x0, x1, z] of [[-9, 26.8, 20.6], [-9, 26.8, 21], [57, 75, 22.9]]) add('metal', rod([x0, R + 0.7, z], [x1, R + 0.7, z], 0.14, 0xc4c8c8));

  for (let i = 0; i <= 6; i++) {
    const x = 6.4 + (i * 20.6) / 6;
    for (const z of [3.9, 8.1]) post('timber', x, z, 2.72, 0.1, TIMBER);
    beam('timber', x, 3.45, x, 8.3, R + 2.84, 0.16, 0.24, TIMBER);
  }
  for (const z of [3.4, 3.9, 8.1]) beam('timber', 6.1, z, 27.3, z, R + 2.62, 0.14, 0.24, TIMBER);
  add('cloth', box(20.6, 0.02, 4.6, 0xd8c7a6, 16.7, R + 3, 5.8));
  for (let i = 0; i <= 5; i++) {
    const x = -31.4 + i * 4.36;
    for (const z of [8.6, 13.6, 18.6, 23.6]) post('paint', x, z, 2.7, 0.08, WHITE);
    beam('paint', x, 8.4, x, 24, R + 2.78, 0.14, 0.2, WHITE);
  }
  for (let i = 0; i < 7; i++) beam('paint', -31.6, 8.6 + i * 2.5, -9.4, 8.6 + i * 2.5, R + 2.6, 0.12, 0.18, WHITE);
  for (const [x0, x1, z0, z1] of [
    [37.2, 47.6, 3.6, 21.2],
    [81.6, 92.6, 3.6, 10.6],
  ]) {
    const nx = x1 > 60 ? 3 : 2,
      nz = x1 > 60 ? 1 : 3;
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j <= nz; j++) {
        const x = x0 + ((x1 - x0) * i) / nx,
          z = z0 + ((z1 - z0) * j) / nz;
        if (x < southAt(z) - 1) post('paint', x, z, 2.9, 0.055, BROWN);
      }
    for (let i = 0; i <= nx; i++) beam('paint', x0 + ((x1 - x0) * i) / nx, z0, x0 + ((x1 - x0) * i) / nx, z1, R + 2.98, 0.1, 0.16, BROWN);
    for (let j = 0; j <= nz; j++) beam('paint', x0, z0 + ((z1 - z0) * j) / nz, Math.min(x1, southAt(z1) - 1), z0 + ((z1 - z0) * j) / nz, R + 2.98, 0.1, 0.16, BROWN);
  }
  add('cloth', box(4.8, 0.03, 11.6, 0xd9cbb2, 39.6, R + 3.12, 9.4), box(4.8, 0.03, 15.8, 0xd9cbb2, 45.2, R + 3.12, 13.2), box(7, 0.03, 6.8, 0xe9e2d3, 85.4, R + 3.12, 7.1));
  beam('timber', 1.2, 1.5, 1.2, 26.4, R + 1.15, 0.06, 2.3, 0x9a8762);
  for (const [x0, x1] of [
    [50.2, 60],
    [62, 72],
    [-57, -46],
    [-44, -34],
  ])
    add('timber', box(x1 - x0, 0.55, 1.6, 0x8c5b3f, (x0 + x1) / 2, R + 0.27, 5.8));
  add('timber', box(0.95, 0.7, 9.4, 0x8c5b3f, 47.9, R + 0.35, 12.9), box(20.6, 0.8, 0.4, 0x9a5f3d, 16.7, R + 0.4, 8));

  const bush = (x, y, z, r, h, hex, flower) => add('matte', clump(k, [x, y, z], r, h, far ? 16 : 80, far ? 0.8 : 0.3, flower ? [hex, hex, flower] : [hex]));
  const hedge = (x0, x1, z, y, h, hex, flower, step = 1.15) => {
    for (let x = x0 + 0.5; x < x1; x += step) bush(x, y, z + (hash(Math.round(x * 3), 1) - 0.5) * 0.3, 0.72, h * (0.8 + 0.5 * hash(Math.round(x * 5), 2)), hex, flower);
  };
  hedge(50.2, 72, 5.8, R + 0.45, 0.9, 0x5d7a3c);
  hedge(-57, -34, 5.8, R + 0.45, 0.9, 0x5d7a3c);
  hedge(6.6, 27, 8, R + 0.7, 0.55, 0x4d6e36);
  hedge(50, 76, 8.2, R + 1.1, 1.3, 0x55703a, 0xa0388c, 2.1);
  hedge(-59, -33, 7.9, R + 1.1, 1.3, 0x55703a, 0xa0388c, 2.1);
  for (let z = 8.8; z < 17.4; z += 1.1) bush(47.9, R + 0.6, z, 0.7, 0.8, 0x567a3e);
  for (const [x, z] of [[61, 5.7], [74.2, 5.7], [80, 20], [78.4, 23.6], [-20, 8.2], [-28, 8.2]]) bush(x, R + 1.1, z, 1, 1.9, 0x71835a);

  if (far) return;
  const table = (x, z, chairs, hex) => {
    add('paint', cyl(0.4, 0.4, 0.035, 0xf0ede4, 20, x, R + 0.74, z), cyl(0.035, 0.035, 0.72, hex, 6, x, R + 0.36, z), cyl(0.24, 0.24, 0.02, hex, 12, x, R + 0.02, z));
    for (let i = 0; i < chairs; i++) {
      const a = (i / chairs) * Math.PI * 2 + x,
        u = Math.cos(a),
        v = Math.sin(a),
        seat = (w, h, d, dx, dy) => k.put(box(w, h, d, hex, dx, dy, 0), { at: [x + u * 0.78, R, z + v * 0.78], rot: [0, -a, 0] });
      add('paint', seat(0.42, 0.03, 0.44, 0, 0.45), seat(0.03, 0.36, 0.44, 0.21, 0.68), seat(0.03, 0.45, 0.03, -0.18, 0.22), seat(0.03, 0.45, 0.4, 0.19, 0.22));
    }
  };
  for (const [x, z, hex] of [
    [38.8, 6.2, 0xc7683c], [41.4, 7.4, 0xc7683c], [44.4, 6, 0xb23a34], [39, 9.8, 0xb23a34], [44.8, 10, 0xc7683c], [39.2, 14.4, 0xc7683c], [42.4, 12.6, 0xb23a34], [44.8, 15.6, 0xb23a34], [40.2, 18.2, 0xb23a34], [44, 19, 0xc7683c],
    [83.2, 5.2, 0xc7683c], [86.4, 4.9, 0xb23a34], [89.6, 5.3, 0xc7683c], [83.4, 8.4, 0xb23a34], [87, 8.2, 0xc7683c], [90.4, 8.3, 0xb23a34], [94.2, 4.4, 0xc7683c],
    [-28, 5.8, 0xe8e5dc], [-24, 6.4, 0xe8e5dc], [-19, 5.8, 0xe8e5dc], [-14.4, 6.2, 0xe8e5dc],
  ])
    table(x, z, 4, hex);
  for (let i = 0; i < 6; i++) for (const d of [-1.12, 1.12]) add('cloth', box(0.7, 0.42, 1.2, 0x5b6b4a, 6.4 + (i + 0.5) * 3.433 + d, R + 0.24, 4.55), box(0.18, 0.72, 1.2, 0x5b6b4a, 6.4 + (i + 0.5) * 3.433 + d * 1.36, R + 0.4, 4.55));
  const bulbs = (a, b, n, h) => {
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      add('glow', cyl(0.045, 0.06, 0.1, 0xffcf8a, 6, a[0] + (b[0] - a[0]) * t, R + h - Math.sin(t * Math.PI) * 0.22, a[1] + (b[1] - a[1]) * t));
    }
  };
  for (let i = 0; i < 9; i++) bulbs([37.2, 4.6 + i * 2], [47.6, 5.2 + i * 2], 8, 2.75);
  for (let i = 0; i < 6; i++) bulbs([6.4 + i * 3.433, 3.9], [9.83 + i * 3.433, 3.9], 4, 2.4);
  for (let i = 0; i < 4; i++) bulbs([-31, 10 + i * 4], [-10, 10 + i * 4], 12, 2.5);
  for (let i = 0; i < 4; i++) bulbs([81.6, 4.4 + i * 1.8], [91.6 - i * 0.6, 4.8 + i * 1.7], 8, 2.75);
  for (let i = 0; i < 46; i++) add('paint', box(1.05, 0.09, 0.14, 0x9e2f2c, -76 + i * 3.8, R + 0.05, 1.95), box(1.05, 0.09, 0.14, 0xe6e4dd, -74.1 + i * 3.8, R + 0.05, 1.95));
}
