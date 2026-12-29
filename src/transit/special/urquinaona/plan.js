// The measures of the station, in its own frame: x across (+ is the side of track 1, to Trinitat Nova), y above the platform, z along (+ towards the sea and Jaume I).
// Worked out from photographs of December 2026: two cameras solved together, the scale from the gauge of the rails. See docs/TRANSIT.md, "Urquinaona".
export const FRAME = { x: 286.54, z: -107.40, y: 3.07, yaw: -.79024 };
export const EDGE = 3.09, TRACK = 1.595, RAIL = -1.05, BED = -1.24;
export const SEA = 46.5, JOIN = -23.5, HILL = -40.5; // the wall with the tunnel of 1926, the seam between 1926 and 1972, the foot of the stairs at the mountain end
export const WALL = 6.0, WALL72 = 6.35, BAND = 4.6, LIP = 1.92, BANDTOP = 2.30, TUBE = [4.40, 2.32];
/** Beside the part of 1972: how far its wall and its band stand out, and where along the platform the old wall begins. The side of track 2 is a metre wider. */
export const WIDE = { 1: 6.35, '-1': 7.35 }, BAND72 = { 1: 4.95, '-1': 5.85 }, STEP = { 1: -24.6, '-1': -23.8 };
/** Where the bays of 1972 end and the white wall before the stairs begins, and how far out that wall stands. */
export const PLAIN = { 1: -34.6, '-1': -33.0 }, WHITEWALL = { 1: 6.92, '-1': 7.35 };
export const FAR = -88, OUT = SEA + 60; // how far the station builds its tunnels itself
export const UP = 4.23, HALL2 = 3.6, HALL1 = 9.7; // the level above the platforms at the mountain end, the hall of Jonqueres, the main hall

/** The vault of 1926: a flat arch that turns down behind the bands. */
export const vault = x => { x = Math.abs(x); return x < 4.4 ? -2.56 + Math.sqrt(48.5 - x * x) : 2.84 - (x - 4.4) * .8 - (x - 4.4) ** 2 * .42; };
/** The lower ceiling of 1972. */
const LOW = [[0, 3.80], [1.0, 3.79], [1.7, 3.74], [2.4, 3.55], [3.2, 3.24], [3.9, 3.05], [4.5, 2.86], [4.95, 2.67], [5.3, 2.40], [5.55, 2.05], [5.7, 1.7]];
export const low = x => { if (x < -2.4) x = 2.4 + (-x - 2.4) * .77; x = Math.abs(x); for (let i = 1; i < LOW.length; i++) if (x <= LOW[i][0]) { const [a, b] = [LOW[i - 1], LOW[i]], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return 1.7; };
/** The bent wall: how far in from its foot at each height. */
export const BEND = [[0, 0], [0, .93], [.04, 1.28], [.15, 1.58], [.27, 1.88], [.39, 2.14], [.51, 2.28], [.78, 2.37], [1.12, 2.37], [1.36, 2.31]];
export const bend = y => { if (y > 2.28) return .51; for (let i = 1; i < BEND.length; i++) if (y <= BEND[i][1]) { const [a, b] = [BEND[i - 1], BEND[i]], t = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * t; } return .51; };

/** Track centre lines beyond the platforms, [z, x] from OpenStreetMap, eased onto the true lines in the station. */
const WAY = [[[-150, -37], [-120, -21.5], [-93, -13.45], [-84, -9.5], [-79, -7.67], [-74, -5.98], [-67, -3.63], [-60, -2.39], [-55, -2.0], [-48, -1.8], [-42, -TRACK], [120, -TRACK]], [[-150, -33], [-120, -17.6], [-95, -9.84], [-90, -7.74], [-85, -5.78], [-81, -3.91], [-76, -2.2], [-68, .25], [-61, 1.45], [-54, 1.75], [-46, TRACK], [120, TRACK]]];
export const track = (i, z) => { const L = WAY[i]; for (let k = 1; k < L.length; k++) if (z <= L[k][0]) { const a = L[k - 1], b = L[k], p = L[Math.max(0, k - 2)], q = L[Math.min(L.length - 1, k + 1)], w = b[0] - a[0], t = (z - a[0]) / w, ma = (b[1] - p[1]) / (b[0] - p[0]) * w, mb = (q[1] - a[1]) / (q[0] - a[0]) * w, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * ma + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * mb; } return L[L.length - 1][1]; };

/** The two openings in the pavement: the edge over the foot of the steps, the way they climb, half their width, their length. */
export const WELLS = [{ kind: 'square', x: 27.1, y: 13.62, z: -90, yaw: 0, half: 2.12, long: 8.6 }, { kind: 'corner', x: 13.955, y: 7.56, z: 79.776, yaw: 1.7678, half: 1.72, long: 7.25 }];
