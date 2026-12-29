import { clump } from './_norrsken_leaves.js';

const oblong = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
/** The terrace of FIKA on the beach side, with a way through before its door. */
const DECK = { x0: 24, x1: 46.6, z0: -4.4, z1: -0.1, gap: [29.2, 33.6] },
  TABLES = [26.1, 28.1, 35, 37.6, 40.2, 42.8, 45.4],
  /** The low wall along the promenade, in lengths with ways through between them. */
  WALL = [
    [-60, -47],
    [-43, -31],
    [-27, -15],
    [-11, 1],
    [5, 17],
  ];
/** What stops a bicycle or a walker round the house: outlines in metres of the house. */
export const STANDING = [
  ...WALL.map(([a, b]) => oblong(a, -26.9, b, -26.4)),
  oblong(DECK.x0, DECK.z0 - 0.2, DECK.gap[0], DECK.z0 + 0.3),
  oblong(DECK.gap[1], DECK.z0 - 0.2, DECK.x1, DECK.z0 + 0.3),
  ...TABLES.map(x => oblong(x - 0.5, -2.8, x + 0.5, -1.8)),
];

/** What lies and stands on the ground round the house. lay(outline, height, colour): a flat piece that follows the ground. */
export function ground(k, { add, lay, far }) {
  const { box, cyl, put } = k;
  lay(oblong(-57, 27.5, 79, 32.6), 0.012, 0xb9ae9c);
  lay(oblong(-95, -7.4, 101, -4.5), 0.006, 0x9d968b);

  lay(oblong(DECK.x0, DECK.z0, DECK.x1, DECK.z1), 0.02, 0x7a5a42);
  const plank = 0.145;
  if (!far) for (let z = DECK.z0 + plank; z < DECK.z1; z += plank) lay(oblong(DECK.x0, z - 0.006, DECK.x1, z + 0.006), 0.024, 0x2e211a);
  const leaves = (x, z, y, r, h) => add('matte', clump(k, [x, y, z], r, h, far ? 14 : 64, far ? 0.6 : 0.2, [0x4e6a34, 0x5b7a3c, 0x446030]));
  for (const [a, b] of [
    [DECK.x0, DECK.gap[0]],
    [DECK.gap[1], DECK.x1],
  ]) {
    add('timber', box(b - a, 0.52, 0.42, 0x8a6a4e, (a + b) / 2, 0.26, DECK.z0 + 0.05));
    for (let x = a + 0.35; x < b; x += 0.62) leaves(x, DECK.z0 + 0.05, 0.42, 0.34, 0.5);
  }
  TABLES.forEach((x, i) => {
    add('metal', cyl(0.03, 0.03, 2.5, 0x4a4a48, 8, x, 1.25, -2.3));
    add('cloth', put(box(2.5, 0.05, 2.5, 0xe6e0d2), { at: [x, 2.52, -2.3], rot: [0, 0, 0] }), box(2.52, 0.16, 0.03, 0xdcd5c5, x, 2.43, -1.05), box(2.52, 0.16, 0.03, 0xdcd5c5, x, 2.43, -3.55));
    if (far) return;
    add('paint', cyl(0.42, 0.42, 0.03, 0x2c2b29, 20, x, 0.74, -2.3), cyl(0.26, 0.26, 0.03, 0x2c2b29, 14, x, 0.015, -2.3));
    for (let c = 0; c < 4; c++) {
      const a = (c / 4) * Math.PI * 2 + 0.6 + i,
        at = { at: [x + Math.cos(a) * 0.82, 0, -2.3 + Math.sin(a) * 0.82], rot: [0, -a, 0] },
        hex = 0x5b4636;
      add('timber', put(box(0.42, 0.035, 0.42, hex, 0, 0.45, 0), at), put(box(0.03, 0.36, 0.42, hex, 0.21, 0.68, 0), at));
      add('paint', ...[-0.18, 0.18].flatMap(u => [-0.18, 0.18].map(w => put(cyl(0.014, 0.014, 0.45, 0x2c2b29, 5, u, 0.225, w), at))));
    }
  });

  for (const [a, b] of WALL) add('stone', box(b - a, 0.46, 0.5, 0xb7ae9e, (a + b) / 2, 0.23, -26.65), box(b - a + 0.06, 0.06, 0.58, 0xcac2b2, (a + b) / 2, 0.47, -26.65));
}
