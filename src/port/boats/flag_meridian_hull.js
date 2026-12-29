import { mirror, box, cyl, rod, put } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { lines, inlay } from './hull.js';
import { trace, wrap, floor, pane, panel, side, eyelet, toPort } from './flag_form.js';
import { bollard } from './ship.js';
import { rail, name, ensign, strip, chair } from './outfit.js';

export const W = 0xf2f1ec, CREAM = 0xe6e1d5, GLASS = 0x0d1013, TEAK = 0xa38563, STEEL = 0xd3d7da, MAIN = 3.12, DECK = .98;
const UNDER = 0x12161b, BOW = [[-1, .6], [0, 0], [.51, -.75], [1.28, -1.9], [2.36, -3.55], [3.54, -5.45], [4.74, -7.85], [6, -10.3], [6.6, -11.75]], AFT = [[.9, 0], [1.41, -.06], [1.75, -.23], [2.26, -.71], [2.87, -1.49], [3.28, -2.28], [3.85, -3.95]], bow = curve(BOW), aft = curve(AFT), Z0 = -30.8, Z1 = 39.64;
const at = (z, y) => (z - Z0 - bow(y)) / (Z1 + aft(y) - Z0 - bow(y));
/** Upper edge of the hull at z: the knuckle under the white rim, and from amidships aft the long swoosh down to the after deck. */
export const SHEER = curve([[-42.55, 6.6], [-41, 6.5], [-33, 6.47], [-25, 6.4], [-13.7, 6.4], [-6, 6.5], [-.26, 6.55], [5.06, 6.38], [8.23, 6.1], [10.33, 5.81], [12.42, 5.45], [14.4, 4.98], [16.57, 4.43], [18.23, 4.07], [19.67, 3.92], [21, 3.86], [35.7, 3.85]]);
const share = (y, list) => list.map(([z, x]) => [at(z, y), x / 7]).sort((a, b) => a[0] - b[0]);
const SLOT = { from: 3.2, to: 11.63, low: curve([[3.2, 3.91], [11.4, 3.92], [11.63, 4.0]]), high: curve([[3.2, 5.33], [6.1, 5.25], [7.17, 5.11], [9.27, 4.78], [10.73, 4.36], [11.63, 4.02]]) };

export function hull(b) {
  const Z = [-42.5, -40.5, -37.5, -33.4, -28.4, -23.4, -18.4, -13.7, -6, 0, 5, 10.3, 14.4, 18.2, 21, 27, 33, 35.6];
  const h = lines({ z0: Z0, z1: Z1, beam: 14, sheer: Z.map(z => [at(z, SHEER(z)), SHEER(z)]), bow: BOW, aft: AFT, narrow: 1, depth: .8, bilge: 2.2, stem: .015, stations: 30, farStations: 24,
    deck: share(6.45, [[-42.2, .02], [-42, .72], [-40.5, 1.8], [-37.5, 3.15], [-33.4, 4.57], [-28.4, 5.62], [-23.4, 6.28], [-18.4, 6.73], [-8.5, 6.98], [0, 7.03], [14, 7.03], [24, 6.98], [30, 6.88], [33, 6.62], [35.7, 5.72]]),
    water: share(.6, [[-31.6, .02], [-31, .2], [-29, .75], [-25, 1.9], [-20, 3.45], [-15, 4.75], [-10, 5.7], [-4, 6.4], [4, 6.75], [16, 6.85], [32, 6.85], [36.5, 6.8], [39.6, 6.22]]), flare: [[0, 1], [.15, 1.35], [.3, 1.15], [.5, .8], [1, .7]] }, b.far);
  const place = (z, y) => { const t = h.tAt(z, y); return [h.halfAt(t, y), y, z]; }, FORE = -27, STERN = 33, cols = [], n = b.far ? 4 : b.close ? 15 : 9, m = b.far ? 1 : 4, stem = y => Z0 + bow(y), end = y => Z1 + aft(y) - .72;
  for (let i = 0; i <= n; i++) { const u = (i / n) ** 1.5; cols.push({ z: y => mix(stem(y), FORE, u) }); }
  const mid = b.far ? [-14, -4, SLOT.from, SLOT.from, 7.2, 9.3, SLOT.to, 14.4, 16.6, 20, STERN] : [-23, -19, -14, -9, -4, 0, SLOT.from, SLOT.from, 4.6, 6.1, 7.2, 8.2, 9.3, 10.1, 10.8, 11.3, SLOT.to, 12.4, 13.4, 14.4, 15.5, 16.6, 17.5, 18.4, 19.6, 21, 25, 29, STERN]; let seen = 0;
  for (const z of mid) { const edge = z === SLOT.from && ++seen, open = z > SLOT.from && z < SLOT.to || edge === 2; cols.push({ z: () => z, open }); } for (let i = 1; i <= m; i++) cols.push({ z: y => mix(STERN, end(y), i / m) });
  const tall = c => { let y = 6; for (let i = 0; i < 8; i++) y = SHEER(c.z(y)); return y; }, tops = cols.map(tall), lift = z => .55 * Math.max(0, -z / 34) ** 2, strips = (rows, hex, slot = 'gel') => b.add(slot, mirror(sheet(rows.map(r => cols.map((c, i) => { let y = r(c, i); return place(c.z(y), y); })), hex, true)));
  const lo = c => c.open ? SLOT.low(c.z(4)) : 4.62, hi = c => c.open ? SLOT.high(c.z(4)) : 4.62, base = (c, y) => y + lift(c.z(y)), join = (c, i) => Math.min(lo(c), tops[i] - .02);
  strips(b.far ? [() => -.7, c => base(c, .47)] : [() => -.78, () => -.4, () => 0, c => base(c, .47)], UNDER); strips([c => base(c, .47), c => base(c, .61)], W); strips([c => base(c, .61), c => base(c, .8)], UNDER);
  strips((b.far ? [0, 1] : [0, .08, .22, .42, .65, .85, 1]).map(u => (c, i) => mix(base(c, .8), join(c, i), u)), W); strips((b.far ? [0, 1] : [0, .5, 1]).map(u => (c, i) => mix(Math.min(hi(c), tops[i] - .02), tops[i], u)), W);
  { const I = cols.filter(c => c.z(3.8) > 14), at3 = (c, d, y) => { const z = c.z(3.8), p = place(z, SHEER(z)); return [p[0] - d, y ?? p[1], z]; }; b.add('gel', mirror(sheet([I.map(c => at3(c, 0)), I.map(c => at3(c, .26)), I.map(c => at3(c, .28, MAIN))], W, true))); }
  h.place = place; gallery(b); rim(b); ridge(b, h); windows(b, h); fittings(b, h); stern(b, h); return h;
}

/** The side passage of the main deck behind the long opening amidships. */
function gallery(b) {
  const Z = Array.from({ length: (b.far ? 3 : 14) + 1 }, (_, i, l = b.far ? 3 : 14) => mix(SLOT.from, SLOT.to, i / l)); panel(b, 5.95, 0, 28, MAIN, 5.3, 0xeeebe3, { n: 2 }); b.add('gel', mirror(sheet([Z.map(z => [5.95, SLOT.low(z) - .5, z]), Z.map(z => [6.93, SLOT.low(z) - .02, z])], W))); if (b.far) return;
  b.add('gel', [false, true].map(f => mirror(sheet([Z.map(z => [5.9, SLOT.high(z) + .02, z]), Z.map(z => [6.98, SLOT.high(z), z])], 0xd4d1c8, f))), mirror(box(1.05, 1.5, .05, W, 6.45, 4.6, SLOT.from))); b.add('chrome', mirror(pipe([[6.8, 4.12, 3.3], [6.8, 4.12, 11.2]], .028, STEEL, 5)));
}

export const EDGE = [[0, -42.55], [.75, -42.1], [1.8, -40.5], [3.15, -37.5], [4.57, -33.4], [5.62, -28.4], [6.28, -23.4], [6.73, -18.4], [6.98, -8.5], [7.04, 0], [7.04, 14], [6.95, 22], [6.62, 29], [6.15, 32.3], [5.35, 33.8], [4.0, 34.55], [2, 34.95], [0, 35.05]];
/** The white rim of the upper deck: a low bulwark round the foredeck that runs aft over the swoosh and ends in a deep hanging bowl above the after deck. */
function rim(b) {
  const T = b.far ? trace(EDGE, 0) : trace(EDGE, b.close ? 96 : 56), low = curve([[14.4, 4.98], [17.6, 5.19], [20.7, 5.25], [29.7, 5.22], [32.6, 5.36], [35, 5.6]]), a = z => Math.max(0, Math.min(1, (z - 13.6) / 5)), top = curve([[-42.55, 7.1], [-33, 7.22], [-20, 7.09], [-13.8, 7.07], [-13.3, 6.62], [-7.6, 6.6], [-7, 7.05], [0, 6.9], [14, 6.82], [32, 6.74], [35, 6.6]]);
  const L = p => p.z > 14.4 ? low(p.z) : SHEER(p.z), k = (x, y) => p => mix(x, y, a(p.z)), y = (x, q) => p => mix(x(p), q(p), a(p.z)), lean = p => .16 + .5 * a(p.z), up = p => top(p.z);
  wrap(b, 'gel', T, b.far ? [[k(0, 1.3), L], [k(0, .1), y(L, p => 5.6)], [k(0, 0), y(L, () => 5.98)], [lean, up], [p => lean(p) + .3, up], [p => lean(p) + .3, p => p.z > -20 ? 6.05 : 6.9]] : [[k(.02, 2.1), y(p => L(p) - .07, () => 5.23)], [k(.01, 1.0), y(L, p => L(p) + .1)], [k(.005, .42), y(L, p => L(p) + .32)], [k(0, .1), y(L, () => 5.76)], [0, y(p => L(p) + .02, () => 5.95)], [k(.01, .03), y(p => L(p) + .06, () => 6.02)], [p => lean(p) * .85, p => mix(L(p), up(p), .85)], [lean, p => up(p) - .05], [p => lean(p) + .06, up], [p => lean(p) + .26, up], [p => lean(p) + .3, p => up(p) - .05], [p => lean(p) + .3, p => Math.min(up(p) - .06, p.z > -20 ? 6.05 : 6.9)]], W);
  floor(b, 'teak', T, 6.05, TEAK, { from: -21, gap: .4 }); floor(b, 'gel', T, 5.24, CREAM, { from: 14.4, gap: 1.7, down: true }); floor(b, 'gel', T, b.far ? 7.0 : 6.96, 0xe3e0d6, { to: -20.6, gap: .4 });
}

/** The thick rubbing rail with its grey upper side. */
function ridge(b, h) {
  const n = b.far ? 4 : b.close ? 40 : 18, P = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, z = mix(-9.4, 34.7, u), y = mix(2.8, 2.97, u), p = h.place(z, y), k = Math.min(1, i, n - i) ; return [p, k ? 1 : .12]; }), prof = b.far ? [[0, -.16, W], [.22, 0, W], [0, .16, W]] : [[0, -.17], [.15, -.14], [.22, -.03], [.2, .06], [.1, .13], [0, .15]];
  b.add('gel', mirror(sheet(prof.slice(0, 4).map(([d, y]) => P.map(([p, k]) => [p[0] + d * k, p[1] + y * k, p[2]])), W, true))); if (!b.far) b.add('chrome', mirror(sheet(prof.slice(3).map(([d, y]) => P.map(([p, k]) => [p[0] + d * k, p[1] + y * k, p[2]])), 0x9aa7b5, true)));
}

function windows(b, h) {
  const oval = (list, w, low, high, twice = 2) => { for (const z of list) pane(b, h, { z0: z - w, z1: z + w, low, high, corner: w * .98, frame: b.close ? .04 : 0, frameSlot: 'chrome', hex: GLASS, off: b.far ? .05 : .02 }); };
  oval([29.55, 28.9, 24.55, 23.9, 8.45, 7.85, 7.2, 4.6, 4.0, -1.2, -1.85, -2.47, -4.42, -5.05], .2, 1.54, 2.24); oval([-3.03, -3.65, -8.6, -9.27, -18.7, -19.35, -20.4, -21.05], .2, 4.56, 5.3);
  const big = (g, z0, z1) => inlay(g, h, { z0, z1, low: 4.06, high: 5.26, corner: .12, sides: 1, hex: GLASS, frame: b.far ? 0 : .04, frameSlot: 'gel', frameHex: 0xcfcdc6, off: b.far ? .1 : .02 }); const both = z => { pane(b, h, { z0: z - 1.35, z1: z + 1.35, low: 4.08, high: 5.26, corner: .12, hex: GLASS, frame: b.far ? 0 : .04, frameSlot: 'gel', frameHex: 0xcfcdc6 }); };
  both(-15.1); b.group([0, 0, 0], 0, g => { big(g, -1.9, .78); big(g, -7.48, -4.8); }); toPort(b, g => { big(g, -5.4, -2.7); big(g, -11.1, -8.4); }); if (b.far) return;
  for (const z of [-7.31, -7.89, -9.78, -10.37, -12.71, -13.28, -15.42, -16.02, -17.79, -18.37, -20.15, -20.74]) inlay(b, h, { z0: z - .15, z1: z + .15, low: 1.94, high: 2.22, round: .5, frame: .035 });
  const vent = (z0, z1, y) => { const k = 5, w = (z1 - z0) / k; for (let i = 0; i < k; i++) inlay(b, h, { z0: z0 + i * w + .05, z1: z0 + (i + 1) * w - .05, low: y - .05, high: y + .05, round: .4, hex: 0x3a3d40, slot: 'gel', n: 1 }); }; for (const [a, c] of [[27.96, 30.1], [22.8, 25.1], [17.8, 20.1], [7, 9.4]]) vent(a, c, 3.28);
  const R = side(curve([[12, 6.98], [22, 6.9], [26, 6.76]])); for (const [a, c] of [[22.87, 25.23], [17.81, 20.19], [12.72, 15.14]]) for (let i = 0; i < 5; i++) { const w = (c - a) / 5; inlay(b, R, { z0: a + i * w + .05, z1: a + (i + 1) * w - .05, low: 5.9, high: 6.0, round: .4, hex: 0x3a3d40, slot: 'gel', n: 1, off: .03 }); }
  const seam = pts => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; b.add('gel', mirror(pipe([0, .5, 1].map(u => { const c = h.place(mix(p[0], q[0], u), mix(p[1], q[1], u)); return [c[0] + .006, c[1], c[2]]; }), .012, 0x9c9a94, 3))); }); seam([[1.3, 3.24], [2.8, 3.24], [2.8, 5.28], [1.3, 5.28]]); seam([[-.6, .95], [5.7, .95], [5.7, 2.55], [-.6, 2.55]]); seam([[19, .95], [30.6, .95], [30.6, 2.7], [19, 2.7]]);
}

function fittings(b, h) {
  for (const [z, y] of [[33.1, 3.42], [21.03, 3.42], [5.31, 3.4], [-23.45, 4.72], [-26.02, 4.75], [-28.61, 4.77]]) { const t = h.tAt(z, y); eyelet(b, h.at(t, y), h.out(t, y), .17, 2); } if (b.far) return;
  const at2 = (z, y, d) => { const t = h.tAt(z, y), p = h.at(t, y), o = h.out(t, y); return p.map((v, k) => v + o[k] * d); }, grid = (A, d) => [0, .25, .5, .75, 1].map(v => [0, .5, 1].map(u => at2(mix(mix(A[0][0], A[1][0], u), mix(A[3][0], A[2][0], u), v), mix(A[0][1], A[2][1], v), d)));
  b.add('chrome', mirror(sheet(grid([[-30.8, 3.36], [-28.9, 3.36], [-28.1, .3], [-30, .3]], .03), 0xb9bdc0))); b.add('metal', mirror(sheet(grid([[-30.68, 3.26], [-29.02, 3.26], [-28.2, .35], [-29.9, .35]], .05), 0x1a1d20))); { const p = at2(-29.8, 3, .1), q = at2(-29.45, 1.6, .16), l = at2(-30, 1.75, .18), r = at2(-28.9, 1.95, .18); b.add('metal', mirror([rod(p, q, .08, 0x8f9598, .1, 6), rod(l, r, .13, 0x868c8f, .13, 6)])); }
  b.add('pane', mirror(sheet(grid([[-26.97, 6.18], [-26.0, 6.18], [-26.0, 5.46], [-26.97, 5.46]], .02), 0x1b1e20))); { const p = at2(-26.6, 5.36, .3); b.add('gel', mirror(box(.7, .14, 1.35, W, p[0] - .1, p[1], p[2]))); }
  const post = T => T.map(p => [p.x - p.nx * .3, 7.12, p.z - p.nz * .3]), F = post(trace(EDGE.slice(1, 9), 34)).filter(p => p[2] < -21.2); rail(b, F, { h: .86, gap: 2.1, wires: 2, r: .018 }); b.add('gel', rod([0, 7.0, -40.6], [0, 8.9, -41.9], .05, W, .03, 8), rod([.2, 7, -40.4], [0, 7.8, -41.2], .03, W, .03, 6));
  const A = trace([[6.55, 22.5], [6.5, 30], [6.2, 33.6], [5.8, 35.3]], 10).map(p => [p.x, 3.9, p.z]); rail(b, A, { h: .24, gap: 1.8, wires: 0, r: .026 }); rail(b, trace([[6.2, 7], [6.35, 14], [6.2, 22], [5.85, 29], [5.45, 31.9], [4.7, 33.2], [3.6, 33.85], [1.8, 34.2], [0, 34.28]], b.close ? 44 : 22).map(p => [p.x, 6.76, p.z]), { h: .36, gap: 1.7, wires: 0, r: .026 });
}

/** The stern: a cream block with an overhanging top between two flights of steps, broad legs with a white outer and a cream inner face, and the bathing platform with its double stripe. */
function stern(b, h) {
  const T = trace([[6.8, 35], [6.93, 36.5], [6.93, 38], [6.85, 39.8], [6.75, 41.1], [6.45, 41.85], [5.7, 42.12], [4.4, 42.14], [3.55, 42.16], [3.15, 42.34], [2.7, 42.5], [1.5, 42.55], [0, 42.55]], b.far ? 0 : b.close ? 50 : 28); for (const [a, c, hex] of [[-.6, .61, UNDER], [.61, .72, W], [.72, .85, UNDER], [.85, DECK, W]]) wrap(b, 'gel', T, [[a < 0 ? .12 : 0, a], [0, c], ...(c === DECK ? [[.22, DECK]] : [])], hex); floor(b, 'teak', T, DECK + (b.far ? .05 : .008), TEAK, { from: 36.6, gap: .1, n: b.far ? 9 : 26 });
  const n = b.far ? 3 : 10, Y = Array.from({ length: n + 1 }, (_, i) => mix(DECK - .04, 3.85, i / n)), inner = curve([[.9, 4.95], [1.72, 4.85], [3.85, 4.62]]), leg = (y, v) => { const x = h.halfAt(1, y) - .05, z = h.zAt(1, y), a = v * Math.PI / 2; return [mix(inner(y), x, Math.cos(a) ** .75), y, z - .75 + .8 * Math.sin(a) ** .6]; }, V = Array.from({ length: (b.far ? 2 : 8) + 1 }, (_, i, l = b.far ? 2 : 8) => i / l), join = y => { const p = leg(y, 0); return [h.place(p[2] - .3, y)[0], y, p[2] - .3]; };
  b.add('gel', mirror(sheet(Y.map(y => [join(y), ...V.map(v => leg(y, v))]), W, true)), mirror(sheet(Y.map(y => [leg(y, 1), [inner(y), y, leg(y, 1)[2] - 1.2]]), W, true))); b.add('gel', mirror(sheet([V.map(v => leg(3.85, v)), V.map(v => { const p = leg(3.85, v); return [Math.min(p[0], 6.1), 3.87, p[2] - 1.3]; })], W, true)));
  const low = Y.map(y => mix(DECK - .04, 3.37, (y - DECK + .04) / (3.89 - DECK))), rear = y => h.zAt(1, y) - .16, wide = curve([[.9, 3.42], [1.6, 3.5], [3.4, 3.12]]); b.add('gel', mirror(sheet(low.map(y => [[inner(y) + .1, y, rear(y)], [wide(y) + .1, y, rear(y) - .02], [wide(y), y, rear(y) - .12], [wide(y), y, Math.min(rear(y) - .12, 34.6)]]), CREAM, true)), mirror(sheet([[[4.75, 3.37, rear(3.37)], [3.12, 3.37, rear(3.37)]], [[4.75, 3.4, 34.6], [3.12, 3.4, 34.6]]], CREAM, true)), mirror(box(.06, .75, 1.6, CREAM, 4.66, 3.5, 34.9)));
  const face = y => 38.32 - .42 * Math.sin((y - DECK) / 2.4 * Math.PI * .6), F = Array.from({ length: n + 1 }, (_, i) => mix(DECK, 3.38, i / n)); b.add('gel', mirror(sheet(F.map(y => [[0, y, face(y)], [1.95, y, face(y)], [2.1, y, face(y) - .15], [2.1, y, 35.2]]), CREAM)), box(4.24, .62, .5, CREAM, 0, 3.69, 38.2), box(4.2, .7, 2.75, CREAM, 0, 3.6, 36.6)); b.add('cloth', box(3.3, .14, 2.1, 0xefebe0, 0, 4.0, 36.7));
  const s = b.far ? 4 : 13; for (let i = 0; i < s; i++) { const y = mix(DECK, MAIN, (i + 1) / s), z = mix(38.5, 35.1, i / s), g = 3.4 / s, x1 = Math.max(wide(y), 3.1); b.add(b.far ? 'gel' : 'teak', mirror(box(x1 - 2.1, .045, g * 1.25, 0xb08d62, (x1 + 2.1) / 2, y, z - g / 2))); b.add('gel', mirror(box(x1 - 2.1, 2.14 / s, .03, CREAM, (x1 + 2.1) / 2, y - 1.07 / s, z - .02))); }
  floor(b, 'teak', trace([[6.75, 2.6], [6.75, 20], [6.6, 33], [6.0, 35.2]], 0), MAIN, TEAK, { from: 2.6, to: 35.15, n: 4 }); if (b.far) return;
  name(b, [0, 2.38, face(2.38) + .035], 'MERIDIAN A', { w: 2.6, h: .34, tilt: .1, colour: '#66707f', font: "600 78px Georgia, 'Times New Roman', serif", space: '10px', key: 'meridian-stern' }); name(b, [0, 1.9, face(1.9) + .03], 'KINGSTOWN', { w: 1.05, h: .17, colour: '#66707f', font: '700 78px Arial, sans-serif', space: '4px', key: 'meridian-port' });
  b.add('gel', pipe([[-.6, DECK], [-.6, 3.1], [-.5, 3.2], [.5, 3.2], [.6, 3.1], [.6, DECK]].map(([x, y]) => [x, y, face(y) + .006]), .012, 0x8c887d, 3)); rail(b, [[2.0, 4.02, 35.6], [2.02, 4.02, 38.1], [1.9, 4.02, 38.35], [0, 4.02, 38.38]], { h: .32, gap: .95, wires: 0, r: .024 });
  const spot = (x, y) => { let a = 0, c = 1; for (let i = 0; i < 20; i++) { const m = (a + c) / 2; if (leg(y, m)[0] > x) a = m; else c = m; } const p = leg(y, a), e = leg(y, a - .04), f = leg(y, a + .04), u = leg(y + .1, a), n1 = [f[2] - e[2], 0, e[0] - f[0]], l = Math.hypot(...n1), s = (p[2] - u[2]) / .1, k = Math.hypot(1, s); return [p, [Math.abs(n1[0]) / l / k, s / k, Math.abs(n1[2]) / l / k]]; };
  for (const q of [-1, 1]) { b.add('chrome', pipe([[q * 3.42, 1.1, 39.2], [q * 3.45, 1.7, 39.0], [q * 3.3, 3.0, 37.1], [q * 3.2, 4.1, 35.4], [q * 3.2, 4.15, 34.9], [q * 3.2, 3.2, 34.8]], .055, STEEL, 8)); for (const [x, y, r] of [[5.4, 3.5, .15], [5.6, 1.42, .19]]) { const [p, o] = spot(x, y); eyelet(b, [q * p[0], p[1], p[2]], [q * o[0], o[1], o[2]], r); } bollard(b, [q * 5.9, DECK, 40.9], .9); chair(b, [q * 1.55, DECK, 39.3], Math.PI, 0xe9e3d4, 0x6d4426); b.add('gel', cyl(.17, .17, 2.2, W, 14, q * 3.12, 4.2, 34.0)); }
  b.add('glow', mirror(Array.from({ length: 5 }, (_, i) => cyl(.035, .035, .02, 0xffdca6, 8, 2.12, 1.5 + i * .4, 38 - i * .62, 0, 0, Math.PI / 2)))); strip(b, [[.5, .55, 42.57], [2.6, .55, 42.52]], .01, 0x9fd8f0);
  b.add('gel', rod([0, 6.35, 34.6], [0, 9.15, 36.75], .09, W, .06, 10), box(.4, .5, .5, W, 0, 6.45, 34.6)); ensign(b, [0, 6.9, 35.0], { kind: 'vincent', long: 1.9, staff: 2.2, lean: .77 });
}
