import { MODULE as M, PANE, ROWS } from './_norrsken_skin.js';
import { draft, toMap } from './_norrsken_draft.js';
import { ground, STANDING } from './_norrsken_ground.js';
import { roof } from './_norrsken_roof.js';

const DEEP = 27.4,
  WEST = -95.1,
  EAST = 101,
  JOINT = 23.5375,
  BACK = { beach: 1.25, city: 0.45 },
  /** Where the uppermost storey ends: towards the city beach as built, towards the south as the club has it inside. */
  CLUB = { x0: -78, x1: 92 },
  NOTCH = { south: [10.3, 16.6], north: [10.5, 22.1] };
const southAt = z => EAST - z * 0.729,
  northAt = z => (z < 10.5 ? WEST + z * 1.4 : -80.4 + ((z - 10.5) * 23.4) / 16.9);
const BODY = [
  [WEST, 0],
  [EAST, 0],
  [southAt(DEEP), DEEP],
  [-57, DEEP],
];
/** What hides whatever stands behind it: outlines inside the walls and their height. Not in it: the open corners, the stairs in the gaps and the hall behind the glass by the door. */
const HIDES = [
  [[[-69, 1.9], [9, 1.9], [9, 26], [-56, 26], [-69, 17.5]], 19.4],
  [[[9, 1.9], [44, 1.9], [44, 12], [9, 12]], 19.4],
  [[[44, 1.9], [83, 1.9], [81.5, 26], [44, 26]], 19.4],
  [[[-86, 1], [-69, 1], [-69, 10], [-79.8, 10]], 15.4],
  [[[83, 1], [92, 1], [92, 7], [83, 10]], 15.4],
];

export const meta = {
  id: 'norrsken_house',
  name: 'Norrsken House Barcelona',
  about: 'Ricardo Bofill drew it in 2013 as a clothes maker’s head office; its green glass pales storey by storey towards the sky.',
  kind: 'landmark',
  at: [41.36937365, 2.18878863],
  covers: [BODY.map(toMap)],
  solid: STANDING.map(L => L.map(toMap)),
  hides: HIDES.map(([L, high]) => [L.map(toMap), high]),
};

export function build(k, detail) {
  const { cyl, prism, put, box } = k,
    far = detail > 0,
    { add, lay, tilt, wall, bar, finish } = draft(k, far);
  const cut = (...w) => w.reduce((L, q) => [...L, L.at(-1) + q], [0]);
  const LOW = ROWS.slice(0, 9),
    HIGH = ROWS.slice(8);

  /** What stands in row r of an ordinary column of the long sides. j: columns from the pillar beside the hall, positive towards the south. */
  const long = (j, r, beach) => {
    if (j <= -1 && j >= -7) return r < 7 ? PANE.hall : PANE.pale;
    const loggia = (j >= 33 && j <= 35) || (j >= -55 && j <= -53);
    if (loggia && (r === 4 || r === 6)) return null;
    if (loggia && r === 5) return PANE.milk;
    if (r === 3) return PANE.green;
    if (r === 7) return PANE.pale;
    if (r > 3) return j % 4 === 0 ? PANE.pale : PANE.office;
    if (j % 2 === 0) return PANE.low;
    return r === 0 && beach && [3, 11, 19, 27, -19, -25, -29, -37, -39, -45, -47].includes(j) ? PANE.door : PANE.office;
  };
  /** The joints of a long side between two places, and which column lies between them. */
  const joints = (x0, x1) => {
    const X = [x0];
    for (let j = Math.ceil((x0 - JOINT) / M + 1e-6); JOINT + j * M < x1 - 1e-3; j++) X.push(JOINT + j * M);
    return [...X, x1];
  };
  const column = (a, b) => Math.floor(((a + b) / 2 - JOINT) / M);
  const side = (x0, x1, z, rows, of, beach) => {
    const X = joints(x0, x1),
      n = X.length - 1;
    if (beach)
      wall([x1, z], [x0, z], X.map((_, i) => x1 - X[n - i]), rows, (i, r) => of(column(X[n - i], X[n - i - 1]), r), -(x1 - JOINT - M));
    else wall([x0, z], [x1, z], X.map(x => x - x0), rows, (i, r) => of(column(X[i], X[i + 1]), r), x0 - JOINT);
  };
  side(WEST, EAST, 0, LOW, (j, r) => long(j, r, true), true);
  side(-57, southAt(DEEP), DEEP, LOW, (j, r) => long(j, r, false), false);

  /** The slanting ends: panes in threes from floor to floor, an open corner with a column at the point. plan: p a panel, l the open corner, w a window. */
  const end = (a, b, plan) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      own = plan.reduce((t, [, w]) => t + w, 0);
    wall(a, b, cut(...plan.map(([, w]) => (w * l) / own)), LOW, (i, r) => {
      const [what] = plan[i];
      if (r === 3) return PANE.green;
      if (r === 7) return PANE.pale;
      if (what === 'p') return r < 3 ? PANE.low : PANE.pale;
      if (what === 'l' && r > 3) return r === 5 ? PANE.milk : null;
      return PANE.office;
    });
  };
  const P = [['p', 1]],
    W = Array(3).fill(['w', 1]),
    L = Array(3).fill(['l', 1]),
    [n0, n1] = NOTCH.south;
  end([southAt(n0), n0], [EAST, 0], [['p', 0.5], ...['w'].map(q => [q, 1]), ...P, ...L, ['p', 0.6]]);
  end([southAt(DEEP), DEEP], [southAt(n1), n1], [['p', 0.65], ...W, ...P, ['w', 1], ['p', 0.65]]);
  end([WEST, 0], [-80.4, 10.5], [['p', 0.85], ...L, ...P, ...W, ['p', 0.65]]);
  end([-64.4, 22.1], [-57, DEEP], [['p', 0.65], ...W, ['p', 0.65]]);
  const flat = (a, b, tone) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(l / M));
    wall(a, b, Array.from({ length: n + 1 }, (_, i) => (l * i) / n), LOW, tone ?? ((i, r) => (r < 3 ? PANE.low : r === 3 ? PANE.green : PANE.pale)));
  };
  flat([84, n0], [southAt(n0), n0]);
  flat([southAt(n1), n1], [84, n1]);
  flat([84, n1], [84, n0], () => PANE.dark);
  flat([-80.4, 10.5], [-70, 10.5]);
  flat([-70, 10.5], [-70, 18.1], () => PANE.dark);
  flat([-70, 18.1], [-64.4, 22.1]);

  const top = [
    [CLUB.x0, BACK.beach],
    [CLUB.x1, BACK.beach],
    [CLUB.x1, 8.3],
    [southAt(8.3) - 0.6, 8.3],
    [southAt(DEEP - BACK.city) - 0.6, DEEP - BACK.city],
    [-58, DEEP - BACK.city],
  ];
  side(CLUB.x0, CLUB.x1, BACK.beach, HIGH, (j, r) => (r ? PANE.white : PANE.office), true);
  side(-58, top[4][0], DEEP - BACK.city, HIGH, (j, r) => (r ? PANE.white : PANE.office), false);
  const crown = (a, b, solid) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(l / M));
    wall(a, b, Array.from({ length: n + 1 }, (_, i) => (l * i) / n), HIGH, (i, r) => (r || solid ? PANE.white : PANE.office));
  };
  crown(top[4], top[3]);
  crown([CLUB.x1, 8.3], [CLUB.x1, BACK.beach]);
  crown(top[0], [-70.5, 10.5]);
  crown([-70.5, 10.5], [-70, 18.1], true);
  crown([-70, 18.1], top[5]);
  crown([84.2, n0], [84.2, n1]);

  const STEEL = 0x8f8d86,
    CONCRETE = 0xb9b4a8,
    ring = [...BODY.slice(0, 2), [southAt(n0), n0], [84, n0], [84, n1], [southAt(n1), n1], ...BODY.slice(2), [-64.4, 22.1], [-70, 18.1], [-70, 10.5], [-80.4, 10.5]];
  const grown = [
    [-79, BACK.beach],
    [southAt(1.25) - 0.4, BACK.beach],
    [southAt(26.6) - 0.4, DEEP - BACK.city],
    [-58, DEEP - BACK.city],
    [-64, 21.6],
    [-70, 18.1],
    [-70, 10.5],
    [-70.5, 10.5],
  ];
  add('stone', prism(ring, 15.56, 15.62, 0xa9a69c));
  add('stone', prism(grown, 19.2, 19.5, 0xc9c5ba));
  for (const [a, b] of [
    [ring[0], ring[1]],
    [ring[1], ring[2]],
    [ring[5], ring[6]],
    [ring[6], ring[7]],
    [ring[7], ring[8]],
    [ring[11], ring[0]],
  ])
    bar('metal', a, b, 15.64, 0.1, 0.34, 0x4a4b49);
  const kerb = [
    [grown[0], grown[1]],
    [grown[1], grown[2]],
    [grown[2], grown[3]],
    [grown[3], grown[4]],
    [grown[7], grown[0]],
  ];
  for (const [a, b] of kerb) {
    bar('metal', a, b, 19.56, 0.12, 0.3, 0xd2d5d0);
    bar('clear', a, b, 20.16, 0.95, 0.024, 0xbfd8d2);
    bar('metal', a, b, 20.64, 0.03, 0.05, STEEL);
  }

  /** The open corners at both points: floors, a round pillar, glass before one's knees, and walls behind. */
  const corner = (floor, walls, [px, pz], sill) => {
    for (const y of [7.9, 11.7]) {
      add('plain', prism(floor, y - 0.35, y + 0.02, 0x8a8172), prism(floor, y + 2.42, y + 2.54, 0x7b6d52));
      add('plain', cyl(0.32, 0.32, 2.5, CONCRETE, far ? 8 : 18, px, y + 1.25, pz));
      bar('clear', ...sill, y + 0.56, 1.05, 0.024, 0xbfd8d2);
      if (!far) bar('metal', ...sill, y + 1.1, 0.03, 0.04, STEEL);
    }
    for (const [a, b] of walls) bar('plain', a, b, 10.8, 6, 0.16, 0x9b9486);
  };
  corner(
    [
      [92.4, 0.06],
      [EAST - 0.4, 0.06],
      [southAt(7.4) - 0.2, 7.4],
      [92.4, 7.4],
    ],
    [
      [[92.4, 0.1], [92.4, 7.4]],
      [[92.4, 7.4], [southAt(7.4) - 0.2, 7.4]],
    ],
    [95.6, 2.4],
    [[JOINT + 33 * M, 0.07], [JOINT + 36 * M, 0.07]]
  );
  corner(
    [
      [WEST + 0.6, 0.06],
      [-86.6, 5.9],
      [-86.6, 0.06],
    ],
    [[[-86.6, 0.1], [-86.6, 5.9]]],
    [-90.2, 1.5],
    [[JOINT - 55 * M, 0.07], [JOINT - 52 * M, 0.07]]
  );
  for (const [x, z] of [
    [95.6, 2.7],
    [93.4, 6.6],
  ])
    add('plain', cyl(0.3, 0.3, 3.6, CONCRETE, far ? 8 : 18, x, 17.4, z));
  /** The stairs in the open, in a gap at each end: landings, flights between them and rails. */
  const escape = (plan, [ax, az], [bx, bz], out) => {
    for (const y of [2, 4.1, 6, 7.9, 9.8, 11.7, 13.7, 15.6]) {
      add('plain', prism(plan, y - 0.16, y, 0xb4afa4));
      bar('metal', ...out, y + 1.02, 0.05, 0.05, STEEL);
      if (!far) for (let i = 1; i < 5; i++) bar('metal', ...out, y + i * 0.2, 0.014, 0.014, STEEL);
    }
    if (!far)
      for (let i = 0; i < 8; i++) {
        const y0 = [0, 2, 4.1, 6, 7.9, 9.8, 11.7, 13.7][i],
          y1 = [2, 4.1, 6, 7.9, 9.8, 11.7, 13.7, 15.6][i];
        for (let n = 0; n < 9; n++) add('plain', box(0.3, 0.16, 1.1, 0xa39e93, ax + ((bx - ax) * ((i % 2 ? 8 - n : n) + 0.5)) / 9, y0 + ((y1 - y0) * (n + 0.5)) / 9, i % 2 ? az : bz));
      }
  };
  escape(
    [
      [84, n0 + 0.1],
      [89.2, n0 + 0.1],
      [86.4, n1 - 0.1],
      [84, n1 - 0.1],
    ],
    [85, 12],
    [88, 14.6],
    [[89.3, n0 + 0.1], [86.5, n1 - 0.1]]
  );
  escape(
    [
      [-75.6, 10.6],
      [-70.1, 10.6],
      [-70.1, 14.5],
    ],
    [-74, 11.3],
    [-71, 12.6],
    [[-75.8, 10.6], [-70.1, 14.6]]
  );

  for (const [a, b] of [
    [ring[0], ring[1]],
    [ring[1], ring[2]],
    [ring[5], ring[6]],
    [ring[6], ring[7]],
    [ring[7], ring[8]],
    [ring[11], ring[0]],
  ])
    bar('stone', a, b, 0.03, 0.12, 0.12, 0x6f6d68);
  add('paint', box(6.9, 3.4, 0.5, 0xe9e8e3, -13.6, 1.7, -0.1), box(5.4, 2.55, 0.06, 0x23282a, -13.6, 1.28, -0.36));
  for (let i = 0; i <= 4; i++) add('metal', box(0.07, 2.55, 0.08, 0xb9bab6, -16.3 + i * 1.35, 1.28, -0.4));

  roof(k, { add, tilt, far, R: 19.5, southAt });
  ground(k, { add, lay, far });

  const letters = k.decal(
    put(k.card(7.4, 1.5), { rot: [0, Math.PI, 0], at: [37.35, 14.72, -0.1] }),
    1024,
    208,
    (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f4f5f1';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '600 178px Helvetica, Arial, sans-serif';
      g.fillText('casa del mar', w / 2, h * 0.54, w - 12);
    },
    { clear: 1, glow: 1, key: 'norrsken-beach' }
  );
  return finish(letters);
}
