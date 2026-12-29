import { toWorld } from '../norrsken/entrance.js';

/** The lawns between Norrsken House and the beach, in metres of the house (x along it towards the south, z from the beach side inland), measured from the city's aerial picture of 2020. All are convex. */
const LAWNS = [
  [[-93.4, -25.9], [-85.3, -37.2], [-82.1, -37.8], [-75, -32.3], [-79.7, -25.9]],
  [[-75.6, -25.9], [-72.3, -30.4], [-65.7, -25.9]],
  [[-97.4, -7.5], [-90.1, -18], [-61.1, -18], [-68.3, -7.5]],
  [[-65.7, -7.5], [-58.5, -18], [-30.1, -18], [-37.4, -7.5]],
  [[-34.9, -7.5], [-27.6, -18], [-2.4, -18], [-9.5, -7.5]],
  [[-6.9, -7.5], [-0.1, -18], [10.7, -18], [3.3, -7.5]],
  [[28, -7.3], [28, -17.9], [89.4, -17.9], [89.4, -7.3]],
];
/** Fan palms from the same picture: rows in the lawns, along the steps, on the sand and beside the road behind the house. */
const FANS = `-82.1,-42.2 -84.5,-37.9 -75.2,-37.5 -78,-33.1 -66.9,-31.3 -82.4,-27.3 -69.1,-26.4
-59.4,-24.6 -51.2,-24.8 -43.9,-24.4 -35.3,-24.4 -26.9,-24.5 -19,-24.6 -11.2,-24.7 -3.9,-24.9 5.1,-24.7 13.7,-24.8
-89.1,-16.3 -77.5,-16.2 -65.6,-16.3 -59.4,-16.4 -50.9,-16.3 -43.7,-16.1 -35,-16.3 -26.9,-16.3 -19,-16.4 -11.1,-16.3 -3.4,-16.5 1.4,-16.4 7.8,-16.5
35.5,-16.3 40.6,-16.9 47.8,-16.3 55.1,-16.5 62.6,-16.6 70.7,-16.4 77.1,-15.2 85.8,-16.5
-94,-9.8 -82.7,-8.9 -71.2,-9.5 -59.2,-9.4 -50.9,-9.4 -43.6,-9.5 -26.2,-9.6 -19,-9.6 -11.4,-9.5 -3.4,-9.4 2.4,-9.4
34.8,-9.4 41.2,-9.5 47.9,-9.5 54.5,-9.4 62.3,-9.6 70.6,-9.3 78.1,-9.1 84.7,-7.7
15,-44.4 19.7,-32.1 25,-39.3 29.3,-36.1 29.3,-47.1 34.8,-44.1 -35.4,-36.9 -19.5,-45.5 -18.5,-36.9
-94.7,7.3 -87,13 -79.5,17.8 -71.9,23.3 -64.3,28.8 -57.9,32.6 -49.3,39 -42.6,44.9 -34.4,51.2 -27.1,56.2 -19.2,61.6 -12.2,66.6
-38.5,56.2 -31.7,61.3 -23.9,67.2 -16.4,72.4 60.7,64.4 55.2,72.3 50.2,79.4 44.3,87.1 38.5,93.9`;
/** The grove of date palms towards the harbour mouth. */
const DATES = `-98.7,-16.5 130,38.6 135.7,38.6 141.4,40 127.9,44.3 133.6,45 140,45.7 144.3,44.3 116.4,50.7 122.1,52.1 128.6,52.1 135,52.1 141.4,52.1 112.9,57.1 118.6,57.9 124.3,58.6 130.7,58.6 137.1,59.3 142.9,60 110.7,63.6 116.4,64.3 122.1,65 128.6,65 107.9,70 114.3,70.7 120,71.4 107.9,75.7 99.3,84.3`;

/** The lamps of the square behind the house, which the map lacks. */
const LAMPS = '-27.5,34.8 -11.2,34.8 4.8,34.6 45.4,35 61.8,35.2 -17,42.8 -3.3,52.9';
/** The palms that stand in rows before the house, as [x, z] in its own metres: its panes mirror them (src/models/_norrsken_skin.js). */
export const ROWS = [
  [-8, -11],
  [-15, -17.5],
  [-24, -25.5],
].map(([a, b]) =>
  FANS.trim()
    .split(/\s+/)
    .map(q => q.split(',').map(Number))
    .filter(([, z]) => z < a && z > b)
);
const places = s => s.trim().split(/\s+/).map(q => toWorld(...q.split(',').map(Number)));
export const lamps = () => places(LAMPS).map(([x, z]) => ({ x, z, yaw: 2.66 }));
/** The species groups of place.js for the two. */
export const FAN = 16,
  DATE = 6;
export const lawns = () => LAWNS.map(L => L.map(p => toWorld(...p)));
/** Every palm: { x, z, v }, v as in the map (species group * 10 + size). The ones on the steps are the tallest. */
export const palms = () => [
  ...places(FANS).map(([x, z], i) => ({ x, z, v: FAN * 10 + (i > 6 && i < 17 ? 3 : i % 4 === 1 ? 1 : 2) })),
  ...places(DATES).map(([x, z], i) => ({ x, z, v: DATE * 10 + (i % 3 ? 2 : 1), date: true })),
];
