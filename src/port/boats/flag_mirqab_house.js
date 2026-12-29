import { mirror, box, cyl, rod, put, ball } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { inlay } from './hull.js';
import { house, vAt, plan } from './house.js';
import { trace, wrap, floor, rim, crown, breadths, petal, panel, pane, side, island } from './flag_form.js';
import { SHEER, W, GLASS, MAIN } from './flag_mirqab_hull.js';
import { script } from './flag_mirqab_name.js';
import { rail } from './outfit.js';

const TEAK = 0x997d5e, CEIL = 0xe4dfd2, WALL = 0xeeece5, F2 = 9, F3 = 11.75, TOP = 15.45;
const A = [[9.42, 14.9], [9.42, 21], [9.38, 29], [9.12, 33.5], [8.75, 36.6], [7.55, 40.1], [6.2, 42.2], [4.6, 43.1], [3.2, 42.4], [2.3, 40.8], [1.75, 39.2]];
const B_AFT = [[9.4, -27], [9.5, -12], [9.5, 12], [9.45, 24], [8.85, 29.3], [7.7, 33.3], [6.2, 35.6], [4.35, 36.9], [2.2, 37.9], [0, 38.2]], B_FORE = [[0, -41.05], [2, -40.75], [3.6, -40.25], [5.4, -38.95], [6.72, -37.6], [7.73, -36], [8.45, -34.2], [8.95, -31.4], [9.2, -29.4], [9.4, -27]];
const C_AFT = [[8.75, -20.6], [8.85, -8], [8.85, 8], [8.75, 17], [8.1, 23.5], [6.95, 28.2], [4.6, 31.4], [2.4, 32.7], [0, 33.1]], C_FORE = [[0, -31.3], [2.3, -30.95], [4.25, -30.1], [6.05, -28.75], [7.15, -27.4], [8.05, -25.7], [8.55, -23.6], [8.75, -20.6]];

/** How far a rim leans in: little along the sides and more where it turns round the stern. */
const IN = (side, back) => p => side + back * Math.max(0, p.nz) ** 1.2;

/** The white superstructure: three storeys, their rounded rims, awnings and windows. */
export function decks(b) {
  const n = k => b.far ? 0 : b.close ? k : Math.round(k * .62), S = trace(A, n(44)), Q = trace(B_AFT, n(64)), N = trace(B_FORE, n(26)), R = trace(C_AFT, n(56)), M = trace(C_FORE, n(26));
  const aLow = curve([[14.9, 8.24], [16.4, 8.42], [40.7, 8.5]]), aHigh = curve([[14.9, 9.92], [40, 9.86], [43, 9.8]]), bLow = curve([[-27, 11.62], [-16, 11.62], [-6, 11.4], [0, 11.45], [38, 11.36]]), bHigh = curve([[-27, 12.95], [-17, 12.92], [-11, 12.82], [11, 12.86], [21, 12.74], [38, 12.66]]);
  sides(b); rim(b, S, { low: aLow, high: aHigh, floor: F2, belly: .05, lean: IN(.15, 1.0) }); rim(b, Q, { low: bLow, high: bHigh, floor: F3, belly: .06, lean: IN(.16, 1.2) });
  const lobe = breadths(S), inside = z => z > 39.2 ? lobe.inner(z) : 0; floor(b, 'teak', S, F2, TEAK, { from: 20, gap: .45, inner: inside }); floor(b, 'gel', S, z => aLow(z) + .04, CEIL, { from: 14.95, gap: .7, down: true, inner: inside }); bridge(b, S);
  floor(b, 'teak', Q, F3, TEAK, { from: -27, gap: .42 }); floor(b, 'gel', Q, z => bLow(z) + .04, CEIL, { from: -27, gap: .8, down: true });
  crown(b, 'gel', N, -27, b.far ? [[.9, 11.82], [1, 12.0], [.86, 12.85], [0, 13.3]] : [[.9, 11.84], [.985, 11.8], [1, 11.95], [.992, 12.1], [.96, 12.34], [.9, 12.62], [.8, 12.9], [.62, 13.13], [.35, 13.27], [0, 13.32]], W); floor(b, 'gel', N, 11.84, CEIL, { gap: .8, down: true });
  b.add('pane', cyl(1.38, 1.38, .05, GLASS, b.far ? 7 : 28, 0, 13.29, -34.56)); b.near('gel', () => cyl(1.46, 1.5, .04, 0xdededa, 32, 0, 13.28, -34.56));
  roof(b, R, M); storeys(b); wings(b); awnings(b); rails(b, S, Q, R); lights(b, S, Q, R);
}

/** Small warm lights in the ceilings of the open decks. */
function lights(b, ...decks) {
  if (b.far) return; [8.54, 11.4, 14.5].forEach((y, i) => { const T = decks[i], step = b.close ? 1 : 3; T.forEach((p, k) => { if (k % step || p.z < (i ? -26 : 16) || k === T.length - 1) return; for (const s of [-1, 1]) b.lamp([s * Math.max(0, p.x - p.nx * 1.15), y - .03, p.z - p.nz * 1.15], .055); }); });
}

/** The full breadth part amidships, where the side of the ship and the house are one white skin that runs out on the blue of the hull. */
function sides(b) {
  const x = [[-2.3, 9.44], [14.9, 9.46], [20.8, 9.5]], l = b.far ? 3 : 12, X = curve(x);
  for (const [za, zb] of [[-2.3, 14.9], [14.9, 20.8]]) b.add('gel', mirror(sheet([8, 9.4, 9.96, 10.02, 11.5].map(level => Array.from({ length: l + 1 }, (_, i) => { const z = mix(za, zb, i / l), y = Math.max(za > 14 ? 9.8 : SHEER(z) - (b.far ? .5 : .1), level); return [level > 10 ? 9.34 : Math.min(9.4, X(z)), y, z]; })), W, true)));
  b.add('gel', mirror(sheet([[[9.34, 9.9, 20.8], [7.7, 9.9, 20.8]], [[9.34, 11.5, 20.8], [7.7, 11.5, 20.8]]], W, true)), mirror(sheet([[[9.34, 10, -2.3], [7.4, 10, -2.3]], [[9.34, 11.5, -2.3], [7.4, 11.5, -2.3]]], W)));
  const w = side(9.35), full = (z0, z1, low, high) => pane(b, w, { z0, z1, low, high, corner: .15, frame: b.close ? .06 : 0, frameSlot: 'gel', frameHex: 0xd9d9d5, hex: GLASS, off: b.far ? .12 : .02 }); full(13.4, 17.2, 10.12, 11.18); full(-.7, 3.16, 10.12, 11.18);
  b.near('gel', () => mirror(box(.03, 1.36, 5.8, 0x9b9fa0, 9.36, 10.72, 8.12))); b.near('chrome', () => Array.from({ length: 11 }, (_, i) => mirror(box(.03, .035, 5.7, 0xc4c8ca, 9.39, 10.12 + i * .12, 8.12)))); for (const s of [-1, 1]) script(b, (u, v) => [s * 9.45, 10.4 + v, 8.12 - s * u], 5.2, { bold: 1.15 });
  if (!b.far) { const tip = Array.from({ length: 15 }, (_, i) => mix(14.9, 21, i / 14)); b.add('gel', mirror(sheet([tip.map(z => [9.42, 8.44 - .22 * Math.max(0, 1 - (z - 14.9) / 1.6) ** 2, z]), tip.map(z => [8.3, 8.4, z])], CEIL, true))); }
}

/** The straight middle of the after deck of the second storey, open for the stairs that come up from the deck below. */
function bridge(b, S) {
  const e = S.at(-1); b.add('gel', mirror([box(e.x - .4, 1.36, .24, W, (e.x + .6) / 2, 9.18, e.z - .12), box(.12, 1.36, 2.2, W, .56, 9.18, e.z - 1.1)]));
  if (b.far) return; const n = 13, y0 = MAIN + 1.1, z0 = 44.7; for (let i = 0; i < n; i++) { const u = (i + .5) / n; b.add('teak', box(.86, .05, .36, TEAK, 0, mix(y0, F2, u), mix(z0, 39.6, u))); } b.add('gel', mirror(rod([.47, y0 - .2, z0 + .2], [.47, F2 - .15, 39.5], .07, W, .07, 6)));
  b.add('chrome', mirror(pipe([[.5, y0 + .9, z0], [.5, F2 + .9, 39.6], [.5, F2 + .9, 38]], .024, 0xd3d7da, 6)), mirror([0, .33, .66, 1].map(u => rod([.5, mix(y0, F2, u), mix(z0, 39.6, u)], [.5, mix(y0, F2, u) + .9, mix(z0, 39.6, u)], .018, 0xd3d7da, .018, 5))));
}

/** The roof of the third storey: the helicopter deck grown into its rounded front, the smooth flanks aft of it and the rim of the sun deck. */
function roof(b, R, M) {
  const c = [0, -20.6], n = M.length - 1, r = 7.85, disc = i => { const a = i / n * Math.PI / 2; return [r * Math.sin(a), c[1] - r * Math.cos(a)]; };
  const prof = b.far ? [[.08, 14.12], [0, 14.4], [.45, 15.7], [1, 16.22]] : [[.35, 14.16], [.06, 14.1], [0, 14.24], [.03, 14.45], [.12, 14.82], [.28, 15.3], [.5, 15.74], [.76, 16.08], [1, 16.22]];
  b.add('gel', mirror(sheet(prof.map(([u, y]) => M.map((p, i) => { const [x, z] = disc(i); return [mix(p.x, x, u), y + (p.z + 30.8) * .035 * (1 - u), mix(p.z, z, u)]; })), W, true))); floor(b, 'gel', M, 14.18, CEIL, { gap: .7, down: true });
  b.add('gel', cyl(7.7, 7.7, .76, W, b.far ? 10 : 36, c[0], 15.83, c[1]));
  b.add('gel', cyl(7.75, 7.75, .03, 0xd6d0c1, b.far ? 10 : 36, c[0], 16.235, c[1])); const ring = (r0, r1, hex, y) => sheet(Array.from({ length: (b.far ? 10 : 36) + 1 }, (_, i, l = b.far ? 10 : 36) => { const a = i / l * Math.PI * 2; return [[Math.cos(a) * r0, y, c[1] + Math.sin(a) * r0], [Math.cos(a) * r1, y, c[1] + Math.sin(a) * r1]]; }), hex, true), y = b.far ? 16.34 : 16.262; b.add('gel', ring(3.95, 4.82, 0x1d5668, y), box(3.95, .012, .72, 0x1d5668, 0, y, c[1] - 1.2), box(3.95, .012, .72, 0x1d5668, 0, y, c[1] + 1.2), box(.62, .012, 1.8, 0x1d5668, 0, y, c[1])); b.near('gel', () => ring(7.7, 7.86, 0xf4f3ee, 16.268));
  const Z = b.far ? [-20.6, -10, -3, 2.9, 15.2, 19.2, 24] : [-20.6, -17, -13.2, -11.4, -9, -7, -4.5, -2.7, -1, 1, 2.9, 5, 7, 9.5, 11.4, 13.5, 15.2, 16.4, 17.6, 19.2, 21, 22.6, 24], w = breadths(R), hump = curve([[-8, 15.95], [-4.5, 16.1], [-2.7, 16.4], [-1, 16.75], [2.9, 17.5], [7, 17.95], [11.4, 18.0], [15.2, 18.2], [16.4, 18.0], [17.6, 17.3], [19.2, 16.7], [22.6, 16.2], [24, 15.98]]), wide = curve([[-20.6, 0], [-13.2, 2.4], [-11.4, 4.75], [-9, 5.5], [-4.5, 5.8], [-1, 5.1], [3, 4.5], [9, 4.2], [16, 4.2], [24, 4.3]]), low = curve([[-20.6, 14.5], [24, 14.45]]);
  const row = z => { const x = w.outer(z), h = hump(z), flat = z < -8 ? 16.2 : null, i = wide(z), up = flat ? flat : Math.max(15.95, h), q = z < -3 ? .35 : 1; return [[x - .9, low(z) + .03], [x - .3, low(z)], [x - .05, low(z) + .06], [x, low(z) + .25], [x - .06, low(z) + .6], [x - .3, low(z) + 1.0], [x - .75, low(z) + 1.32], [mix(x - .75, i + 1.5, .45), mix(15.85, up, .45)], [mix(x - .75, i + 1.5, .8), mix(15.9, up, .86)], [i + 1.35 * q, up - .02], [i + .8 * q, up], [i + .25 * q, up - .16 * q], [i, up - .45 * q], [i, TOP]].filter((_, j) => !b.far || [0, 3, 6, 9, 12, 13].includes(j)).map(([a, y]) => [Math.max(0, a), y, z]); };
  b.add('gel', mirror(sheet(Z.map(row), W))); { const e = row(24); b.add('gel', mirror(sheet([e.slice(b.far ? 2 : 6), e.slice(b.far ? 2 : 6).map(([x, , z]) => [x, TOP, z])], W, false))); }
  const T = trace([[8.03, 23.9], ...C_AFT.slice(5)], b.far ? 0 : b.close ? 40 : 26); rim(b, T, { low: 14.45, high: 15.98, floor: TOP, belly: .04, lean: IN(.45, .55), thick: .3 }); floor(b, 'teak', R, TOP, TEAK, { from: -13, gap: .8, inner: undefined }); floor(b, 'gel', R, 14.52, CEIL, { from: -20.6, gap: .8, down: true });
  for (const s of [-1, 1]) { b.add('metal', put(ball(1, 0x15181b, 0, 0, 0, b.far ? 6 : 22, b.far ? 4 : 10), { at: [s * 5.8, 15.95, 20.5], rot: [.13, 0, 0], scale: [1.68, 1.98, 3.75] })); b.near('gel', () => put(cyl(1, 1.06, .7, W, 36), { at: [s * 5.9, 15.75, 20.7], scale: [1.62, 1, 3.62] })); b.near('gel', () => Array.from({ length: b.close ? 17 : 9 }, (_, i, half = b.close ? 8 : 4) => { const u = (i - half) / (half + .6), k = Math.sqrt(1 - u * u); return pipe(Array.from({ length: 9 }, (_, j) => { const a = j / 8 * Math.PI; return [s * 5.8 + Math.cos(a) * 1.7 * k, 15.95 + Math.sin(a) * 2.02 * k - u * .47, 20.5 + u * 3.75]; }), .045, 0x2c3136, 4); })); }
  b.near('gel', () => mirror(box(.05, .5, 1.1, 0xc9cac6, 7.62, 16.35, 3.1)));
}

const doors = (b, w, list, low, high, port) => { for (const [z0, z1] of list) { inlay(b, w, { z0, z1, low, high, corner: .1, frame: b.close ? .05 : 0, frameSlot: 'gel', frameHex: 0xd5d4ce, hex: 0xe6e4dd, slot: 'gel', off: .02 }); if (port) inlay(b, w, { z0: (z0 + z1) / 2 - .16, z1: (z0 + z1) / 2 + .16, low: high - .75, high: high - .3, round: .5, off: .035 }); } };
function storeys(b) {
  const glass = (w, list, low, high, o = {}) => { for (const [z1, z0] of list) pane(b, w, { z0, z1, low, high, corner: .14, frame: b.close ? .06 : 0, frameSlot: 'gel', frameHex: 0x2a2d30, hex: GLASS, off: b.far ? .1 : .02, ...o }); }, near = f => { if (!b.far) f(); };
  const w1 = side([[8, 8.2], [35.4, 8.25]]); panel(b, [[14.5, 8.2], [35.4, 8.25]], 9.8, 35.4, MAIN, 8.55, WALL); glass(w1, [[26.93, 17.0]], 7.15, 8.2); glass(w1, [[35.07, 32.2]], 6.45, 8.4); near(() => { inlay(b, w1, { z0: 29.3, z1: 29.75, low: 7.65, high: 8.1, round: .5, frame: .05 }); doors(b, w1, [[28.2, 29]], MAIN + .1, 8.3); for (const z of [19.5, 22, 24.5]) b.add('gel', mirror(box(.03, 1.02, .07, 0x2a2d30, 8.25, 7.68, z))); });
  back(b, 35.4, 8.25, MAIN, 8.52, 6); post(b, [[7.6, 38.6], [4.4, 40.6]], MAIN, 8.5, .26, W);
  const w2 = side([[-39, 7.45], [31.7, 7.75]]); panel(b, [[-30, 7.45], [31.7, 7.75]], -30, 31.7, F2, 11.5, WALL); glass(w2, [[31.5, 27.5], [26.36, 22.75]], 9.85, 11.12); near(() => { for (const z of [30.2, 28.9, 25.15, 23.9]) b.add('gel', mirror(box(.03, 1.25, .06, 0x2a2d30, 7.79, 10.48, z))); });
  glass(w2, [[-9.19, -10.39], [-12.0, -13.15], [-16.87, -18.74], [-21.78, -23.61], [-26.7, -28.55]], 10.42, 11.2); near(() => { doors(b, w2, [[-3.5, -2.7], [-5.5, -4.7], [-8.3, -7.5]], 9.1, 11.25); inlay(b, w2, { z0: -6.5, z1: -6.15, low: 10.4, high: 11.15, corner: .12, frame: .04 }); inlay(b, w2, { z0: -24.75, z1: -24.4, low: 10.85, high: 11.2, round: .5, frame: .04 }); });
  back(b, 31.7, 7.75, F2, 11.42, 6, .5); post(b, [[6.7, 34.3], [2.4, 35.3], [4.6, 35.0]], F2, 11.4, .1, 0x2f3336);
  front(b, { front: -39.1, back: -29, half: 7.45, nose: 8.6, square: 2.35 }, 10.7, 11.9, [10.78, 11.84], -32.4, 7);
  const w3 = side([[-31, 7.35], [26, 7.75]]); panel(b, [[-24, 7.35], [26, 7.75]], -24, 26, F3, 14.55, WALL); glass(w3, [[24.31, 14.4]], 12.75, 14.36); near(() => { for (const z of [22.3, 20.3, 18.3, 16.3]) b.add('gel', mirror(box(.03, 1.6, .07, 0x2a2d30, 7.78, 13.55, z))); inlay(b, w3, { z0: 12.6, z1: 13.45, low: 12.75, high: 14.36, corner: .14, frame: .05 }); inlay(b, w3, { z0: -1.35, z1: -1.0, low: 13.85, high: 14.2, round: .5, frame: .04 }); doors(b, w3, [[-3.7, -2.75], [-5.65, -4.8]], 11.9, 14.35); });
  glass(w3, [[-6.55, -7.7], [-12.25, -13.38], [-14.14, -15.27], [-16.91, -18.04], [-19.72, -20.83]], 13.1, 14.12); glass(w3, [[-8.77, -9.29], [-22.63, -23.13]], 13.1, 14.1); bay(b);
  back(b, 26, 7.75, F3, 14.46, 7, .5); post(b, [[6.4, 29.2]], F3, 14.4, .12, 0x2f3336);
  front(b, { front: -29.5, back: -22, half: 7.35, nose: 7.2, square: 2.7 }, 12.6, 14.6, [13.2, 14.4], -23.9, 8);
}
/** The glazed after wall of a storey: tall panes between slim dark frames, a door in the middle. */
function back(b, z, half, y0, y1, panes, recess = 0) {
  b.add('gel', box(half * 2, y1 - y0, .08, WALL, 0, (y0 + y1) / 2, z - .06)); const w = (half - .7) * 2 / panes, h = y1 - y0 - .3; b.add('pane', box((half - .7) * 2, h, .03, GLASS, 0, y0 + .1 + h / 2, z + (b.far ? .1 : .01))); b.near('gel', () => Array.from({ length: panes + 1 }, (_, i) => box(.08, h, .06, 0x2f3336, (i - panes / 2) * w, y0 + .1 + h / 2, z + .03)));
}
function post(b, places, y0, y1, r, hex) { b.near('gel', () => mirror(places.map(([x, z]) => cyl(r, r, y1 - y0, hex, 12, x, (y0 + y1) / 2, z)))); }
/** A rounded front of dark glass with slim posts, white below and above. */
function front(b, shape, y0, y1, [lo, hi], z, posts) { const P = plan(shape), end = vAt(P, z); house(b, { y0, y1, low: shape, high: shape, hex: WALL, bands: [{ from: lo, to: hi, start: 0, end, posts: b.far ? [] : Array.from({ length: posts - 1 }, (_, i) => (i + .5) / (posts - 1) * end), post: .008, hex: GLASS, edge: 0x2a2d30 }] }); }
/** The bay for a tender in the third storey, with its slanting posts and the boat under a cover. */
function bay(b) {
  b.add('gel', mirror(box(.06, 2.3, 10.6, 0x3a3d3f, 7.78, 13.25, 5.8))); if (b.far) return; b.add('gel', mirror([[11.1, 12], [.3, 1.2]].map(([top, foot], i) => put(box(.5, 2.75, .32, W), { at: [8.75, 13.2, i ? .2 : 11.6], rot: [i ? -.2 : .2, 0, 0] }))));
  const T = Array.from({ length: 13 }, (_, i) => i / 12), row = (k, y) => T.map(t => [mix(7.8, 7.85 + .85 * Math.sin(Math.PI * Math.min(1, t * 1.12 + .05)) ** .5, k), y(t), mix(9.8, 1.4, t)]); b.add('cloth', mirror(sheet([row(1, t => 12.72), row(1, t => 13.05 + .22 * Math.sin(t * Math.PI)), row(.85, t => 13.25 + .55 * Math.sin(t * Math.PI)), row(.3, t => 13.35 + .85 * Math.sin(t * Math.PI) ** .8), row(0, t => 13.35 + .85 * Math.sin(t * Math.PI) ** .8)], 0xd9d2bb)));
}

/** The wings of the bridge: smooth lenses hanging at the third deck, each under a roof like a leaf. */
function wings(b) {
  const n = b.far ? 4 : b.close ? 26 : 16, m = b.far ? 2 : b.close ? 12 : 8, z0 = -27.3, z1 = -16.3, span = t => Math.sin(Math.PI * t ** .82) ** .52, rows = Array.from({ length: m + 1 }, (_, j) => { const a = mix(-Math.PI / 2, Math.PI / 2, j / m); return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = span(t) ; return [mix(8.9, 9.1 + 2.1 * s, Math.cos(a) ** .8), 12.62 + (a < 0 ? .78 : .62) * Math.sin(a) * s, mix(z0, z1, t)]; }); });
  b.add('gel', mirror(sheet(rows, W, true))); for (const s of [-1, 1]) b.near('pane', () => put(box(.06, .34, 1.9, GLASS), { at: [s * 10.98, 12.78, -24.2], rot: [0, s * .13, s * .1] }));
  island(b, [[8.2, -28.6], [9.6, -26.9], [10.75, -24.4], [11.1, -22], [10.7, -19.6], [9.4, -17.6], [8.2, -16.9], [8.0, -22]], 14.62, .26, { under: CEIL, dome: .16 }); b.near('chrome', () => mirror(pipe([[9.4, 13.6, -27], [10.7, 13.6, -24.6], [11, 13.6, -22], [10.7, 13.6, -19.3], [9.4, 13.6, -16.4]], .025, 0xd3d7da, 6)));
}

function awnings(b) {
  petal(b, [[7.75, 28.6], [7.45, 31], [6.9, 32.9], [5.6, 34.7], [3.9, 35.3], [2.2, 34.5], [1.0, 32.9]], [[7.7, 25.6], [6.9, 28.2], [5.9, 29.9], [4.6, 31.2], [3.6, 31.9], [2.4, 32.4], [1.1, 32.7]], 14.4, .5, { ribs: 6 });
  petal(b, [[8.85, 32], [8.6, 34.8], [8.0, 37.4], [6.8, 39.9], [4.9, 40.9], [3, 40.1], [1.7, 38.5]], [[9.0, 28.8], [8.3, 31.9], [7.3, 34], [6.0, 35.6], [4.6, 36.7], [3.1, 37.5], [1.8, 37.9]], 11.45, .5, { ribs: 6 });
}

function rails(b, S, Q, R) {
  const low = curve([[-3, SHEER(-3)], [5, 9.98], [15, 9.96], [44, 9.86]]); rail(b, S.filter(p => p.z > 15).map(p => [p.x - p.nx * (IN(.15, 1)(p) + .12), low(p.z), p.z - p.nz * (IN(.15, 1)(p) + .12)]), { h: .42, gap: 1.6, wires: 0, r: .026 }); rail(b, Q.filter(p => p.z > -14).map(p => [p.x - p.nx * (IN(.16, 1.2)(p) + .12), 12.76, p.z - p.nz * (IN(.16, 1.2)(p) + .12)]), { h: .4, gap: 1.7, wires: 0, r: .026 });
  rail(b, trace([[6.5, 25.6], [6.1, 27.6], [4.4, 30.1], [2.3, 31.3], [0, 31.7]], b.far ? 5 : 20).map(p => [p.x, 15.98, p.z]), { h: .62, gap: 1.5, wires: 1, r: .024 });
}
