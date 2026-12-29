import { revolve } from './entrance.js';
export { FRAME, WINDOW, revolve, toWorld, toOwn, turned } from './entrance.js';

/** Width of the house, where its roof line ends on the beach side, and how far each metre inland takes off that end. */
export const DEEP = 27.4,
  TIP = 101,
  SLANT = 0.729;
export const endAt = z => TIP - z * SLANT;

/** Every level by its number: y of the floor, clear height, what the lift calls it; light: how much of the daylight and of the lamps in its light map the eye gets there. */
export const LEVELS = [
  { id: -1, y: -4.3, high: 3.3, light: [1, 0.55], name: 'Inner Flow', text: 'Spa and changing rooms' },
  { id: 0, y: 0, high: 3.55, light: [1.45, 1.4], name: 'Hall', text: 'Reception, FIKA, Inner Flow' },
  { id: 1, y: 4.1, high: 3.3, light: [1.7, 3], name: 'First floor', text: 'Orbit, Earthshot, Enginy' },
  { id: 2, y: 7.9, high: 3.3, light: [1.7, 3], name: 'Second floor', text: 'Remotely, Alinia AI, Cooltra' },
  { id: 3, y: 11.7, high: 3.3, light: [1.7, 3], name: 'Third floor', text: 'Town Hall, Library, Delfos Energy' },
  { id: 4, y: 15.6, high: 3.3, light: [1.7, 1.9], name: 'Norrsken Club', text: 'Skapa, speakeasy, lounge' },
  { id: 5, y: 19.5, high: 2.7, light: [1.5, 2.6], name: 'Rooftop', text: 'Terrace over beach and sea' },
  { id: 8, y: 0, high: 22.2, light: [2.1, 2.4], name: 'Stairwell', hidden: true },
  { id: 9, y: 0, high: 19.1, light: [1.45, 1.4], name: 'Courts', hidden: true },
];
export const level = id => LEVELS.find(q => q.id === id);

const reader = (px, py, k, x0 = 0) => ({ x: v => (v - px) * k + x0, z: v => (v - py) * k });
const W3 = reader(37, 180, 0.0303),
  E3 = reader(-1335, 185, 0.0303),
  W1 = reader(27, 180, 0.0304, 0.3),
  E1 = reader(-1477, 264, 0.0304, 0.3);
const round = v => Math.round(v * 100) / 100;
const spot = (R, x, y) => ({ x: round(R.x(x)), z: round(R.z(y)) });
const area = (R, x0, y0, x1, y1) => ({ x0: round(R.x(x0)), z0: round(R.z(y0)), x1: round(R.x(x1)), z1: round(R.z(y1)) });
const ring = (R, ...P) => P.map(([x, y]) => [round(R.x(x)), round(R.z(y))]);

/** Desks stand back to back in pairs. rows: pairs one behind the other; turn: the row runs along x instead of z; one: only the desks on that side (-1, 1); hedge: a planter at the end nearest the beach (-1) or the city (1). */
const DESK = { wide: 1.12, deep: 0.71 };
export { DESK };
const desks = (R, L) => L.map(([name, x, y, rows, o]) => ({ name, ...spot(R, x, y), rows, ...o }));
/** Rooms with walls. door: [side, place along that side 0..1]; sides are n (beach), s (city), w, e. glass: sides that are glazed. */
const rooms = (R, L) => L.map(([name, kind, box, door, o]) => ({ name, kind, ...area(R, ...box), door, ...o }));
/** Booths: door is the side that opens, curtain: an oak niche with a curtain instead of a glass door. */
const booths = (R, L) => L.map(([name, box, door, curtain]) => ({ name, ...area(R, ...box), door, curtain: !!curtain }));
const boxes = (R, L) => L.map(([kind, ...box]) => ({ kind, ...area(R, ...box) }));
const spots = (R, L) => L.map(([kind, x, y, yaw = 0, o]) => ({ kind, ...spot(R, x, y), yaw, ...o }));

/** The bearing columns, the same on every floor. */
const GRID = [24.6, 33.1, 41.6, 50.2, 58.7, 67.2, 75.7, 84.1, 92.6];
export const COLUMNS = GRID.flatMap(x => [0.75, 9.25, 17.75, 26.3].map(z => ({ x, z, r: 0.3 }))).filter(c => c.x < endAt(c.z) - 0.7 && !(c.x === 33.1 && c.z === 9.25));
export const HALLCOLUMNS = [
  [7.5, 0.75],
  [7.5, 9.25],
  [7.5, 17.75],
  [7.5, 26.3],
  [11.4, 17.75],
  [13.2, 26.3],
].map(([x, z]) => ({ x, z, r: 0.32 }));

/** Three lifts side by side; one steps out towards the city. */
export const LIFTS = [0, 1, 2].map(i => ({ id: i + 1, x: 29.5 + i * 2.58, z: 9.75, w: 2.2, d: 2.05, door: 10.9 }));
/** The great staircase opposite the lifts, and the one of the south end. */
export const STAIRS = { x0: 27.8, z0: 16.25, x1: 32.1, z1: DEEP };
/** The inside of the great staircase: up on the west side to a landing by the window, back on the east side; edge: where the landing of a floor ends, mid: where the flights meet the landing between two floors, gap: the open well between them. */
export const WELL = { x0: 27.9, x1: 32, z0: 16.35, edge: 20.1, mid: 23.5, z1: 27.3, gap: [29.75, 30.15], door: [29.55, 31.95] };
/** The house on the roof where the stairs and the lifts come out, and the opening its stairs climb through. */
export const HEAD = { x0: 27.5, z0: 8.4, x1: 36.6, z1: 16.35, east: 34, south: 25.1, hole: { x0: 27.9, z0: 20.6, x1: 32, z1: 25 } };
/** The set-back front of the club, under the rail of the roof. */
export const SETBACK = 1.25;
export const ESCAPE = ring(E3, [1378, 510], [1625, 525], [1625, 633], [1548, 633], [1548, 738], [1378, 738]);

/** The two courts of the hall, open from the ground to the ceiling under the terrace, behind tall glass at both ends. The bridges run between them. */
export const COURTS = [
  { id: 'beach', ring: ring(W3, [320, 180], [790, 180], [790, 570], [418, 570]) },
  { id: 'city', ring: ring(W3, [440, 680], [800, 680], [800, 1083], [528, 1083]) },
];
export const BRIDGE = area(W3, 632, 570, 795, 680);

const CORE = [
  ['core', 1099, 422, 1222, 460],
  ['core', 1250, 424, 1422, 517],
  ['core', 1099, 718, 1232, 773],
  ['core', 1099, 776, 1232, 872],
  ['core', 1099, 877, 1143, 1083],
];
const SOUTH = [
  ['core', 1337, 462, 1684, 524],
  ['core', 1061, 737, 1109, 980],
  ['core', 1162, 762, 1244, 846],
  ['core', 1248, 738, 1338, 846],
  ['core', 1340, 740, 1450, 792],
  ['core', 1340, 795, 1452, 848],
];
const WASH = {
  ring: ring(E3, [1160, 850], [1509, 850], [1392, 1012], [1343, 1083], [1061, 1083], [1061, 983], [1160, 983]),
  door: ring(E3, [1160, 855], [1160, 884]),
  stalls: area(E3, 1160, 930, 1354, 984),
};

const FIRST = {
  id: 1,
  desks: [
    ...desks(W1, [
      ['P1.01', 861, 312, 5],
      ['P1.01', 997, 293, 4],
      ['P1.02', 861, 912, 5],
      ['D1.02', 1465, 266, 4],
      ['D1.03', 1567, 266, 4],
      ['D1.01', 1469, 462, 4, { hedge: -1 }],
      ['D1.04', 1566, 462, 4, { hedge: -1 }],
    ]),
    ...desks(E1, [
      ['D1.10', 525, 327, 3],
      ['D1.11', 636, 330, 3],
      ['D1.09', 525, 459, 2, { hedge: -1 }],
      ['D1.12', 633, 461, 2, { hedge: -1 }],
      ['D1.08', 525, 637, 4],
      ['D1.13', 620, 641, 4],
      ['D1.15', 811, 307, 2],
      ['D1.19', 919, 308, 2],
      ['D1.16', 838, 452, 3],
      ['D1.17', 836, 649, 3, { hedge: 1 }],
      ['D1.20', 1086, 307, 2],
      ['D1.21', 1193, 307, 2],
      ['D1.22', 1367, 306, 2],
      ['D1.23', 1475, 306, 2],
      ['D1.05', 263, 859, 2, { hedge: -1 }],
      ['D1.06', 371, 860, 2, { hedge: -1 }],
      ['D1.07', 507, 859, 2, { hedge: -1 }],
      ['D1.14', 615, 860, 2, { hedge: -1 }],
      ['D1.18', 804, 860, 2, { hedge: -1 }],
      ['P1.03', 112, 1053, 3],
      ['P1.04', 262, 1053, 3],
      ['P1.05', 392, 1053, 3],
      ['P1.05', 486, 1072, 2],
      ['P1.06', 615, 1054, 3],
      ['P1.07', 745, 1054, 3],
      ['P1.07', 838, 1073, 2],
      ['P1.08', 1204, 478, 4, { turn: true }],
      ['P1.09', 1424, 483, 3, { turn: true }],
      ['P1.10', 1660, 337, 4, { turn: true }],
      ['P1.10', 1591, 463, 2],
    ]),
  ],
  rooms: [
    ...rooms(W1, [
      ['P1.01', 'office', [775, 180, 1068, 462], ['s', 0.42], { glass: 'ws' }],
      ['P1.02', 'office', [770, 716, 925, 1070], ['n', 0.82], { glass: 'wn' }],
      ['Meeting 1.1', 'meet', [1072, 182, 1205, 340], ['e', 0.86], { glass: 'e', table: 'long', turn: true, seats: 8 }],
      ['Meeting 1.2', 'meet', [1072, 345, 1205, 415], ['e', 0.25], { glass: 'e', table: 'sofa', seats: 4 }],
      ['Meeting 1.3', 'meet', [1209, 182, 1277, 285], ['s', 0.75], { glass: 's', table: 'round', seats: 4 }],
      ['Meeting 1.4', 'meet', [1282, 182, 1350, 285], ['s', 0.25], { glass: 's', table: 'round', seats: 4 }],
      ['Earthshot', 'forum', [1207, 742, 1515, 1070], ['n', 0.14], { glass: 'e' }],
    ]),
    ...rooms(E1, [
      ['P1.03', 'office', [37, 947, 193, 1157], ['n', 0.84], { glass: 'n' }],
      ['P1.04', 'office', [195, 947, 330, 1157], ['n', 0.16], { glass: 'n' }],
      ['P1.05', 'office', [333, 947, 545, 1157], ['n', 0.88], { glass: 'n' }],
      ['P1.06', 'office', [547, 947, 685, 1157], ['n', 0.82], { glass: 'n' }],
      ['P1.07', 'office', [688, 947, 893, 1157], ['n', 0.1], { glass: 'n' }],
      ['Call 1.5', 'meet', [928, 443, 975, 505], ['w', 0.5], { glass: 'w', table: 'duo', seats: 2 }],
      ['Call 1.6', 'meet', [928, 507, 975, 574], ['w', 0.5], { glass: 'w', table: 'duo', seats: 2 }],
      ['Call 1.7', 'meet', [928, 577, 975, 641], ['w', 0.5], { glass: 'w', table: 'duo', seats: 2 }],
      ['Call 1.8', 'meet', [928, 643, 975, 718], ['w', 0.5], { glass: 'w', table: 'duo', seats: 2 }],
      ['INAB', 'office', [977, 409, 1087, 718], ['s', 0.72], { glass: 's' }],
      ['P1.08', 'office', [1090, 410, 1318, 538], ['n', 0.94], { glass: 'n' }],
      ['P1.09', 'office', [1322, 410, 1528, 538], ['n', 0.06], { glass: 'n' }],
    ]),
  ],
  booths: [
    ...booths(W1, [
      ['B1.01', [1364, 504, 1401, 540], 's'],
      ['B1.02', [1350, 699, 1411, 740], 'n', 1],
      ['B1.03', [1411, 699, 1472, 740], 'n', 1],
      ['B1.04', [1472, 699, 1533, 740], 'n', 1],
    ]),
    ...booths(E1, [
      ['B1.05', [702, 298, 739, 337], 's'],
      ['B1.06', [702, 429, 739, 462], 'n'],
      ['B1.07', [702, 463, 739, 496], 's'],
      ['B1.08', [702, 577, 739, 612], 'e'],
      ['B1.09', [702, 612, 739, 647], 'e'],
      ['B1.10', [702, 647, 739, 682], 'e'],
      ['B1.11', [702, 682, 739, 718], 'e'],
      ['B1.12', [985, 297, 1020, 333], 's'],
      ['B1.13', [1263, 297, 1302, 333], 's'],
      ['B1.14', [1093, 616, 1128, 667], 'e', 1],
    ]),
  ],
  boxes: [
    ...boxes(W1, [
      ['lockers', 1211, 380, 1296, 412],
      ['lockers', 1222, 451, 1295, 487],
      ['hangers', 1222, 523, 1295, 537],
      ['lockers', 1345, 381, 1383, 502],
      ['storage', 1351, 231, 1387, 284],
      ['storage', 1541, 742, 1580, 860],
    ]),
    ...boxes(E1, [
      ['storage', 865, 827, 893, 944],
      ['print', 1001, 792, 1087, 837],
      ['core', 1090, 541, 1178, 598],
    ]),
  ],
  spots: [
    ...spots(W1, [
      ['sofa', 804, 547, Math.PI / 2],
      ['low', 844, 553],
      ['armchair', 843, 511, Math.PI],
      ['swivel', 804, 696],
      ['swivel', 845, 696],
    ]),
    ...spots(E1, [
      ['pod', 158, 822, Math.PI],
      ['pod', 720, 822, Math.PI],
      ['swivel', -40, 806, 0.5],
      ['swivel', -8, 830, 0.1],
      ['sofa', 1198, 725, -Math.PI / 2],
      ['low', 1156, 722],
    ]),
  ],
  orbit: {
    ...area(E1, 121, 262, 474, 590),
    end: round(E1.z(744)),
    tables: [
      [258, 330],
      [337, 325],
      [258, 387],
      [337, 382],
      [259, 466],
      [259, 530],
    ].map(q => spot(E1, ...q)),
    long: spot(E1, 340, 498),
    kitchen: area(E1, 396, 294, 452, 453),
    store: area(E1, 139, 304, 177, 424),
    collect: area(E1, 125, 467, 188, 555),
    stair: area(E1, 175, 627, 402, 676),
    bar: area(E1, 189, 262, 404, 273),
  },
};

const THIRD = {
  id: 3,
  desks: [
    ...desks(W3, [
      ['P3.01', 899, 303, 5],
      ['P3.01', 1007, 303, 5],
      ['P3.02', 884, 838, 3],
      ['P3.02', 884, 974, 3],
      ['D3.02', 1494, 303, 3],
      ['D3.01', 1602, 475, 3, { hedge: -1 }],
      ['D3.04', 1502, 779, 4, { hedge: -1 }],
      ['D3.05', 1600, 779, 4, { hedge: -1 }],
      ['D3.03', 1308, 980, 4],
      ['L3', 1394, 990, 2, { one: 1 }],
      ['L3', 1496, 953, 3],
      ['L3', 1611, 953, 3],
      ['L3', 1711, 953, 3, { one: -1 }],
      ['D3.23', 1788, 978, 4],
      ['D3.06', 1876, 978, 4],
    ]),
    ...desks(E3, [
      ['D3.07', 690, 250, 3],
      ['D3.08', 690, 378, 2, { hedge: -1 }],
      ['D3.12', 792, 250, 3],
      ['D3.13', 792, 378, 2, { hedge: -1 }],
      ['D3.14', 792, 552, 4, { hedge: -1 }],
      ['D3.17', 976, 240, 2],
      ['D3.18', 1103, 240, 2],
      ['D3.19', 1253, 237, 2],
      ['D3.20', 1369, 237, 2],
      ['D3.21', 1516, 238, 2],
      ['D3.22', 1641, 238, 2],
      ['D3.10', 711, 780, 3, { hedge: -1 }],
      ['D3.15', 813, 782, 3, { hedge: -1 }],
      ['D3.11', 711, 978, 4],
      ['D3.16', 815, 978, 4],
      ['P3.04', 1162, 415, 3, { turn: true }],
      ['P3.03', 1165, 557, 3, { turn: true }],
      ['P3.05', 1606, 397, 2, { turn: true }],
      ['P3.05', 1718, 401, 2, { turn: true }],
    ]),
  ],
  rooms: [
    ...rooms(W3, [
      ['P3.01', 'office', [815, 180, 1097, 462], ['s', 0.38], { glass: 'ws' }],
      ['P3.02', 'office', [815, 716, 952, 1083], ['n', 0.85], { glass: 'wn' }],
      ['Meeting 3.1', 'meet', [1099, 180, 1309, 310], ['s', 0.9], { glass: 's', table: 'long', seats: 10 }],
      ['Meeting 3.2', 'meet', [1313, 180, 1380, 314], ['s', 0.2], { glass: 's', table: 'round', seats: 4 }],
      ['Meeting 3.3', 'meet', [1099, 314, 1250, 420], ['e', 0.15], { glass: 'e', table: 'long', seats: 8 }],
      ['Meeting 3.4', 'meet', [1147, 874, 1247, 975], ['e', 0.82], { glass: 'e', table: 'round', seats: 4 }],
      ['Haven', 'haven', [1147, 978, 1247, 1083], ['e', 0.15], {}],
      ['Bluestar Library', 'library', [1378, 888, 1729, 1083], ['n', 0.06], { glass: 'n' }],
    ]),
    ...rooms(E3, [
      ['Meeting 3.5', 'meet', [981, 328, 1077, 431], ['w', 0.85], { glass: 'w', table: 'round', seats: 4 }],
      ['Meeting 3.6', 'meet', [981, 433, 1077, 531], ['w', 0.82], { glass: 'w', table: 'round', seats: 4 }],
      ['Meeting 3.7', 'meet', [981, 533, 1077, 635], ['w', 0.2], { glass: 'w', table: 'round', seats: 4 }],
      ['P3.04', 'office', [1081, 328, 1250, 475], ['n', 0.1], { glass: 'n' }],
      ['P3.03', 'office', [1081, 482, 1250, 635], ['s', 0.1], { glass: 's' }],
      ['Meeting 3.8', 'meet', [949, 714, 1059, 833], ['w', 0.86], { glass: 'w', table: 'round', seats: 6 }],
      ['Meeting 3.9', 'meet', [949, 835, 1059, 944], ['w', 0.86], { glass: 'w', table: 'round', seats: 6 }],
      ['Meeting 3.10', 'meet', [919, 946, 1059, 1083], ['w', 0.12], { glass: 'w', table: 'round', seats: 7 }],
    ]),
  ],
  booths: [
    ...booths(W3, [
      ['B3.01', [1250, 378, 1285, 420], 'n'],
      ['B3.02', [1285, 378, 1320, 420], 'n'],
      ['B3.03', [1320, 378, 1355, 420], 'n'],
      ['B3.04', [1355, 378, 1390, 420], 'n'],
      ['B3.05', [1390, 378, 1424, 420], 'n'],
      ['B3.06', [1422, 422, 1456, 469], 'e', 1],
      ['B3.07', [1422, 469, 1456, 518], 'e', 1],
      ['B3.08', [1402, 715, 1437, 752], 'n'],
    ]),
    ...booths(E3, [
      ['B3.13', [567, 900, 602, 935], 'n'],
      ['B3.14', [602, 900, 637, 935], 'n'],
      ['B3.15', [861, 227, 900, 264], 's'],
      ['B3.16', [1156, 223, 1189, 262], 's'],
      ['B3.22', [1428, 226, 1460, 264], 's'],
      ['B3.17', [1250, 330, 1292, 392], 'e', 1],
      ['B3.18', [1250, 392, 1292, 455], 'e', 1],
      ['B3.19', [1250, 455, 1292, 513], 'e', 1],
      ['B3.20', [1250, 513, 1292, 571], 'e', 1],
      ['B3.21', [1250, 571, 1292, 634], 'e', 1],
    ]),
  ],
  boxes: [
    ...boxes(W3, [
      ['hangers', 1235, 717, 1332, 731],
      ['lockers', 1235, 771, 1331, 806],
      ['lockers', 1235, 847, 1331, 865],
      ['lockers', 1383, 754, 1419, 851],
      ['storage', 1383, 215, 1413, 286],
      ['storage', 1316, 519, 1422, 541],
    ]),
    ...boxes(E3, [
      ['storage', 609, 715, 631, 847],
      ['storage', 567, 937, 633, 1043],
      ['storage', 865, 341, 900, 411],
      ['lockers', 865, 503, 900, 626],
      ['storage', 897, 951, 917, 1063],
      ['print', 1162, 712, 1246, 760],
      ['core', 1450, 338, 1486, 461],
    ]),
  ],
  spots: [
    ...spots(W3, [
      ['armchair', 876, 492, Math.PI],
      ['armchair', 844, 517, 2.2],
      ['armchair', 844, 557, 1.1],
      ['low', 876, 533],
      ['swivel', 830, 698],
      ['swivel', 875, 698],
      ['swivel', 1345, 700, 0.4],
      ['swivel', 1290, 690, -0.3],
      ['round', 1599, 297, 0, { seats: 4 }],
      ['pod', 1796, 727, Math.PI / 2],
      ['pod', 1872, 727, -Math.PI / 2],
      ['low', 1833, 727],
      ['long', 1839, 827, 0, { seats: 10 }],
    ]),
    ...spots(E3, [
      ['round', 1383, 385, 0, { seats: 5 }],
      ['armchair', 1361, 605, -Math.PI / 2],
      ['armchair', 1361, 648, -Math.PI / 2],
    ]),
  ],
  corner: { name: 'P3.05', ring: ring(E3, [1488, 338], [1783, 324], [1808, 438], [1745, 525], [1684, 525], [1684, 462], [1488, 462]) },
  balcony: ring(E3, [1755, 185], [1998, 185], [1808, 438], [1783, 324]),
  hall: {
    ...area(W3, 1674, 180, 1994, 490),
    end: round(W3.z(651)),
    tables: [
      [1763, 273],
      [1902, 273],
      [1763, 344],
      [1902, 344],
    ].map(q => spot(W3, ...q)),
    from: round(W3.z(397)),
    to: round(W3.z(552)),
  },
  bar: area(W3, 1438, 180, 1669, 196),
};

/** Nobody has shown us a plan of the second floor. Walls, lifts, stairs, washrooms and the landing of the Orbit stairs follow from the floors above and below; the desks are set out in the same way. The companies sit where Remotely says they do. */
const SECOND = {
  id: 2,
  guess: true,
  desks: [
    ...THIRD.desks.filter(d => /^P3.0[12]$|^D3.0[1-5]$|^P3.0[34]$|^D3.1[0156]$/.test(d.name)).map(d => ({ ...d, name: d.name.replace('3.', '2.') })),
    ...desks(E3, [
      ['D2.07', 690, 250, 3],
      ['D2.08', 690, 378, 2, { hedge: -1 }],
      ['Remotely', 976, 246, 2],
      ['Remotely', 1103, 246, 2],
      ['Alinia AI', 1253, 246, 2],
      ['Alinia AI', 1369, 246, 2],
      ['D2.21', 1516, 246, 2],
      ['D2.22', 1641, 246, 2],
      ['D2.12', 792, 250, 3],
      ['D2.13', 792, 378, 2, { hedge: -1 }],
      ['D2.14', 792, 552, 4, { hedge: -1 }],
      ['Cooltra', 1004, 856, 3],
    ]),
  ],
  rooms: [
    ...THIRD.rooms.filter(r => !/Library|Haven|3.[89]$/.test(r.name)).map(r => ({ ...r, name: r.name.replace(/3\./, '2.') })),
    ...rooms(E3, [['Cooltra', 'office', [949, 714, 1059, 944], ['n', 0.2], { glass: 'nw', hinge: -1 }]]),
  ],
  booths: THIRD.booths.filter(b => !/B3.(16|22|13|14)/.test(b.name)).map(b => ({ ...b, name: b.name.replace('3.', '2.') })),
  boxes: THIRD.boxes,
  spots: THIRD.spots.filter(s => s.kind !== 'long'),
  void: { ...area(E1, 121, 420, 474, 590), end: round(E1.z(744)) },
};

export const FLOORS = { 1: FIRST, 2: SECOND, 3: THIRD };
for (const F of Object.values(FLOORS)) {
  F.cores = [...boxes(W3, F.id === 1 ? CORE.filter(c => c[1] !== 1250) : CORE), ...boxes(E3, SOUTH)];
  F.wash = WASH;
}
/** The steps of the Town Hall: eleven rows of seats that climb over the kitchenette to the level of the club, and the oval opening in the floor of the club they climb through. */
const seats = THIRD.hall,
  half = (seats.x1 - seats.x0) / 2 - 0.15;
export const TIERS = {
  rows: 11,
  from: seats.from,
  back: 13.6,
  x: round((seats.x0 + seats.x1) / 2),
  half: round(half),
  bend: seats.z1,
  sea: round(half - 0.5),
  city: round(half + 0.03),
  gate: 0.55,
  aisle: 0.65,
};
/** Half the width of that opening at a depth z. */
export const tierHalf = z => {
  const t = (z - TIERS.bend) / (z < TIERS.bend ? TIERS.sea : TIERS.city);
  return TIERS.half * Math.sqrt(Math.max(0, 1 - t * t));
};
/** The opening as a ring, from the middle of the city side round by the west. */
export const OPENING = Array.from({ length: 72 }, (_, i) => {
  const a = Math.PI / 2 + (i / 72) * Math.PI * 2,
    s = Math.sin(a);
  return [TIERS.x + Math.cos(a) * TIERS.half, TIERS.bend + s * (s < 0 ? TIERS.sea : TIERS.city)];
});
/** The rectangle a group of desks covers, chairs not counted. */
export function reach(d) {
  const long = (d.rows * DESK.wide) / 2,
    half = d.one ? DESK.deep / 2 : DESK.deep;
  return d.turn ? { x0: d.x - long, x1: d.x + long, z0: d.z - half, z1: d.z + half } : { x0: d.x - half, x1: d.x + half, z0: d.z - long, z1: d.z + long };
}

/** Who works where: the company, its floor, its own desks or office, where one stands to talk to them, and where a host of theirs stands. */
export const FIRMS = [
  { id: 'enginy', name: 'Enginy', level: 1, room: 'P1.08', at: spot(E1, 1300, 392), yaw: Math.PI, host: { x: 84.6, z: 4.99 } },
  { id: 'remotely', name: 'Remotely', level: 2, at: spot(E3, 1040, 312), yaw: 0, host: { x: 72.02, z: 2.55 } },
  { id: 'alinia-ai', name: 'Alinia AI', level: 2, at: spot(E3, 1311, 312), yaw: 0, host: { x: 80.15, z: 2.5 } },
  { id: 'cooltra', name: 'Cooltra', level: 2, room: 'Cooltra', where: 'Office on the right, beside the washrooms', at: { x: 69.95, z: 15.35 }, yaw: Math.PI, host: { x: 69.95, z: 16.85 } },
  { id: 'delfos-energy', name: 'Delfos Energy', level: 3, room: 'P3.04', at: spot(E3, 1100, 306), yaw: Math.PI, host: { x: 73.84, z: 4.94 } },
];

/** The ground floor. The way in is the revolving door on the city side; FIKA has a door of its own to the beach. */
export const GROUND = {
  revolve,
  terrace: { x: 31.2, z: 0, w: 2.2 },
  sign: { x: 23.6, z0: 16.6, z1: 26.2 },
  /** The gates of the hall: the line of their middles, how far apart they stand; of each machine the radius of its round post, the height of its rail, and along it from the middle the post, the reader, the hinge of its wings and its end. */
  gates: { x: 24.4, z0: 11.3, z1: 16.1, lanes: 4, step: 1.18, r: 0.085, high: 0.985, post: -0.66, reader: -0.47, hinge: 0.06, end: 0.7 },
  desk: { x0: 24, z0: 8.6, x1: 26.9, z1: 9.5 },
  fika: { x0: 24.6, x1: 36.6, back: 8.35, front: 5.9 },
  studio: {
    x0: 38.4,
    desk: { x: 42.6, z: 13.6 },
    shala: { x: 62, z: 9.2, r: 6.9 },
    cycle: { x0: 71.5, z0: 0.4, x1: 83, z1: 9 },
    zendo: { x: 58.6, z: 20.9, r: 4.1 },
    gym: { x0: 38.6, z0: 0.4, x1: 54.6, z1: 12 },
    stairs: { x0: 46.9, z0: 17.8, x1: 49.5, z1: 24.6 },
  },
};
