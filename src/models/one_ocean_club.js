import { yard, oblong, turner } from './_port_kit.js';
import { sheets } from './_port_lattice.js';

const YAW = -0.2967,
  TOP = 5.7,
  DECK = 0.42,
  toMap = turner(YAW);
/** The deck over the water, its two notches, and the rooms on it, in metres of the house: x along the front to the entrance court, z towards the pontoons. */
const PLAN = [
    [0, 0],
    [14, 0],
    [14, 15],
    [27.4, 15],
    [27.4, 45.6],
    [-9.2, 45.6],
    [-9.2, 20.7],
    [0, 20.7],
  ],
  ROOF = [
    [0, 0],
    [14, 0],
    [14, 15],
    [27.4, 15],
    [27.4, 45.6],
    [11.1, 45.6],
    [11.1, 38.6],
    [-9.2, 38.6],
    [-9.2, 20.7],
    [0, 20.7],
  ],
  ROOMS = [oblong(0.9, 0.9, 12.6, 14.2), oblong(-6.4, 22.4, 26, 36.2), oblong(12.2, 36.2, 26.2, 45.2)];

export const meta = {
  id: 'one_ocean_club',
  name: 'OneOcean Club',
  about: 'A white skin with thousands of round holes shades this clubhouse of the yacht harbour, which stands on piles above the water.',
  kind: 'landmark',
  at: [41.37996780, 2.18597816],
  covers: [PLAN.map(toMap)],
  solid: [...ROOMS.map(L => L.map(toMap)), oblong(-9.2, 20.6, -8.9, 38.6).map(toMap), oblong(27.1, 15, 27.4, 45.6).map(toMap)],
};

export function build(k, detail) {
  const { THREE, box, cyl, prism, put, paint, card, hash } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add, bar, rail, parasol, table, planter } = Y,
    L = sheets(k),
    WHITE = 0xe8e5dd,
    WOOD = 0x8f7152,
    CONCRETE = 0xb9b5aa;

  add('plain', prism(PLAN, -0.95, DECK - 0.06, CONCRETE));
  add('timber', prism(oblong(-8.9, 38.6, 11, 45.3), DECK - 0.06, DECK, 0xa39a8b));
  add('stone', prism(ROOF, DECK - 0.06, DECK - 0.01, 0xc7c2b6));
  for (const [x, z] of [
    [-8, 24], [-8, 32], [-8, 40], [-8, 45], [-1, 45], [6, 45], [13, 45], [20, 45], [26.4, 45], [1, 2], [1, 9], [1, 16], [26.4, 37], [26.4, 29],
  ])
    add('plain', cyl(0.45, 0.45, 3.4, 0x9a968b, far ? 6 : 12, x, -2.5, z));

  const S = [
    [[0, 14.4], [0, 0]].reverse(),
    [[14, 0], [0, 0]],
    [[14, 15], [14, 0]],
    [[-9.2, 20.7], [-9.2, 39.4]],
    [[27.4, 45.6], [27.4, 15]],
    [[11.1, 38.6], [11.1, 45.6]],
  ];
  for (const [a, b] of S) {
    L.upright(a, b, DECK - 0.05, TOP);
    add('paint', bar(a, b, DECK - 0.02, 0.12, 0.16, WHITE), bar(a, b, TOP - 0.02, 0.14, 0.2, WHITE));
    add('paint', bar(a, b, TOP + 0.04, 0.06, 0.3, WHITE));
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(l / 3.7)),
      inward = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = a[0] + (b[0] - a[0]) * t + inward[0] * 0.12,
        z = a[1] + (b[1] - a[1]) * t + inward[1] * 0.12;
      add('paint', box(0.1, TOP - DECK, 0.1, WHITE, x, (TOP + DECK) / 2, z));
    }
  }

  const over = (x0, z0, x1, z1) => {
    L.sheet([x0, TOP, z1], [x1, TOP, z1], [x1, TOP, z0], [x0, TOP, z0]);
    const n = Math.max(1, Math.round((x1 - x0) / 1.85));
    for (let i = 0; i <= n; i++) add('paint', box(0.09, 0.22, z1 - z0, WHITE, x0 + ((x1 - x0) * i) / n, TOP - 0.12, (z0 + z1) / 2));
    for (const z of [z0 + 0.05, z1 - 0.05]) add('paint', box(x1 - x0, 0.24, 0.1, WHITE, (x0 + x1) / 2, TOP - 0.12, z));
  };
  over(0, 14.2, 14, 22.4);
  over(14, 15, 27.4, 22.4);
  over(-9.2, 20.7, 0, 22.4);
  over(-9.2, 22.4, -6.4, 38.6);
  over(-6.4, 36.2, 12.2, 38.6);

  /** Broad laths, cream, that one sees from the houses above. */
  const laths = (x0, z0, x1, z1) => {
    add('plain', prism(oblong(x0, z0, x1, z1), TOP - 0.5, TOP, 0xcfc4ae));
    if (!far) for (let x = x0 + 0.5; x < x1; x += 1) add('plain', box(0.07, 0.05, z1 - z0, 0xb3a78f, x, TOP + 0.02, (z0 + z1) / 2));
  };
  laths(0.1, 0.1, 13.9, 14.2);
  laths(-6.4, 22.4, 27.2, 36.2);
  laths(12.2, 36.2, 27.2, 45.5);
  add('plain', box(8, 0.3, 13, 0xe4e1d8, 7, TOP + 0.1, 7.4), box(16, 0.3, 14, 0xe4e1d8, 9.6, TOP + 0.1, 29.6));
  Y.solar(2.2, 23.6, 15.6, 28.8, TOP + 0.2, { rows: 3 });
  Y.solar(2.2, 30, 15.6, 35.2, TOP + 0.2, { rows: 3 });
  Y.solar(4.4, 3.4, 8.6, 6.2, TOP + 0.2, { rows: 2 });
  add('plain', box(7.4, 0.5, 9.4, 0xd8d6cd, 22, TOP + 0.25, 28));
  Y.plant(19.4, 24.6, 24.6, 31, TOP + 0.45, 7, 3);

  /** A room behind glass: warm walls, a lit ceiling, white tables. x0..x1, z0..z1; glazed: which sides are glass, n e s w. */
  const room = ([[x0, z0], [x1], [, z1]], glazed, wood = '') => {
    const H = TOP - 0.55,
      sides = { n: [[x1, z0], [x0, z0]], e: [[x1, z1], [x1, z0]], s: [[x0, z1], [x1, z1]], w: [[x0, z0], [x0, z1]] };
    add('timber', prism(oblong(x0, z0, x1, z1), DECK - 0.01, DECK + 0.03, 0x8d6a48));
    add('plain', prism(oblong(x0, z0, x1, z1), H - 0.08, H, 0xd9d3c4));
    for (const [side, [a, b]] of Object.entries(sides)) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        mid = (DECK + H) / 2;
      if (wood.includes(side)) add('timber', bar(a, b, mid, H - DECK, 0.12, WOOD));
      else if (glazed.includes(side)) {
        add('clear', bar(a, b, mid, H - DECK, 0.03, 0xa9c4c0));
        const n = Math.max(1, Math.round(l / (far ? 5.4 : 1.8)));
        for (let i = 0; i <= n; i++) add('metal', box(0.07, H - DECK, 0.07, 0x4b4e4d, a[0] + ((b[0] - a[0]) * i) / n, mid, a[1] + ((b[1] - a[1]) * i) / n));
        add('metal', bar(a, b, DECK + 0.06, 0.1, 0.1, 0x4b4e4d), bar(a, b, 3.05, 0.06, 0.08, 0x4b4e4d));
      } else add('plain', bar(a, b, mid, H - DECK, 0.12, 0xd6cfc0));
    }
    const nx = Math.max(2, Math.round((x1 - x0) / (far ? 6.5 : 3.4))),
      nz = Math.max(1, Math.round((z1 - z0) / (far ? 6.5 : 3.4)));
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) add('glow', box(far ? 2.6 : 1.1, 0.04, far ? 0.5 : 0.22, 0xffd6a0, x0 + ((i + 0.5) / nx) * (x1 - x0), H - 0.1, z0 + ((j + 0.5) / nz) * (z1 - z0)));
  };
  room(ROOMS[0], 'es', 'nw');
  room(ROOMS[1], 'nwse');
  room(ROOMS[2], 'e', 'w');
  add('timber', box(9, 3.1, 4.2, 0x84694c, 13.5, DECK + 1.55, 29.4), box(5.2, 3.1, 3.4, 0x7a6046, 22.4, DECK + 1.55, 27.4));

  for (const [x, z, w, d] of [
    [13.5, 31.55, 8.8, 0.05],
    [8.95, 29.4, 0.05, 4],
    [18.05, 29.4, 0.05, 4],
    [22.4, 29.15, 5, 0.05],
    [13.5, 27.25, 8.8, 0.05],
    [6.6, 1.2, 9, 0.05],
  ])
    add('glow', box(w, 2.5, d, 0x7a5530, x, DECK + 1.6, z));
  const COURT = 21.1;
  add('timber', box(6.4, TOP - DECK - 0.3, 0.16, WOOD, 23.6, (TOP + DECK) / 2 - 0.15, COURT), box(4.2, TOP - DECK - 0.3, 0.16, WOOD, 11.4, (TOP + DECK) / 2 - 0.15, COURT + 0.5));
  if (!far) for (let i = 0; i < 40; i++) add('timber', box(0.012, TOP - DECK - 0.3, 0.02, 0x5b452f, 20.5 + i * 0.16, (TOP + DECK) / 2 - 0.15, COURT - 0.09));
  add('timber', box(16.3, TOP - DECK - 0.1, 0.14, WOOD, 19.25, (TOP + DECK) / 2, 45.62));
  if (!far) for (let i = 1; i < 62; i++) add('timber', box(0.014, TOP - DECK - 0.1, 0.02, 0x5b452f, 11.1 + i * 0.263, (TOP + DECK) / 2, 45.7));
  if (!far) add('timber', box(16.3, 0.02, 0.02, 0x4d3a28, 19.25, 3.3, 45.7));
  for (const x of [14.2, 18.6, 23, 27.2]) add('paint', box(0.13, TOP - DECK, 0.13, WHITE, x, (TOP + DECK) / 2, 15.1));
  for (const x of [-9, -4.5, 0, 4.6, 9.2]) add('paint', box(0.13, TOP - DECK, 0.13, WHITE, x, (TOP + DECK) / 2, 38.5));
  for (const x of [-9, -4.6, -0.1]) add('paint', box(0.13, TOP - DECK, 0.13, WHITE, x, (TOP + DECK) / 2, 20.8));

  const badge = (x, y, z, ry, size) => {
    const ring = new THREE.TorusGeometry(size, size * 0.055, 6, far ? 20 : 40);
    ring.scale(0.42, 1, 1);
    add('glow', put(paint(ring, 0xfff0d4), { at: [x, y, z], rot: [0, ry, 0] }));
    const name = k.decal(
      put(card(size * 2.6, size * 0.82), { at: [x, y - size * 1.55, z], rot: [0, ry, 0] }),
      512,
      160,
      (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = '#f7f1e4';
        g.textAlign = 'center';
        g.font = '500 82px Georgia, serif';
        g.fillText('OneOcean Club', w / 2, 86, w - 10);
        g.font = '500 34px Georgia, serif';
        g.fillText('BARCELONA', w / 2, 138);
      },
      { clear: 1, glow: 1, key: 'one-ocean-club' }
    );
    Y.extra.push(name);
  };
  badge(24, 3.7, COURT - 0.16, Math.PI, 0.95);
  badge(23.6, 3.7, 45.76, 0, 1.05);

  rail(
    [
      [-9, 39.6],
      [-9, 45.4],
      [11, 45.4],
    ],
    DECK,
    0xb9bcba,
    { glass: true, step: 2.4 }
  );
  for (let i = 0; i < 5; i++) for (const z of [40.3, 43.6]) {
    parasol(-7.2 + i * 3.9, z, DECK, 3.75, 0xf0ede4, { h: 2.75 });
    Y.lamp(-7.2 + i * 3.9 + 0.4, DECK + 2.5, z);
  }
  for (let i = 0; i < 10; i++) for (const z of [39.8, 41.9, 44.1]) table(-7.9 + i * 1.98, z, DECK, hash(i, z) * 0.5, { chair: 0xdedbd2, top: 0xf6f4ee });
  if (!far) for (let i = 0; i < 9; i++) for (const z of [24, 34]) table(-5 + i * 2.2 + (z > 30 ? 0.6 : 0), z, DECK + 0.03, 0.2 * i, { chair: 0xd8c7a4, top: 0xf6f4ee });

  for (const [x, z, w] of [
    [1.6, -3, 4.6],
    [6, -2.6, 4.6],
    [10.4, -2.4, 4.6],
    [2.2, -6.9, 4.2],
  ])
    parasol(x, z, 0.12, w, 0xf0ede4, { h: 2.7 });
  if (!far) for (let i = 0; i < 6; i++) table(0.4 + i * 2.1, -2.9 - (i % 2) * 0.9, 0.12, i, { chair: 0xdedbd2 });
  planter([-1, -5], [12.6, -5.2], 0.12, 0x5a3f2f, { h: 0.7, tall: 0.7 });
  if (!far) for (const x of [15.4, 17, 18.6, 20.2]) add('metal', cyl(0.06, 0.06, 0.9, 0x3b3d3d, 8, x, 0.57, 12.2 - (x - 15) * 0.18));
  Y.extra.push(L.done());
  return Y.place(YAW);
}
