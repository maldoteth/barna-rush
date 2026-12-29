import { mirror, box, rod, ball, put } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { lines, inlay, deck, bulwark } from './hull.js';
import { panel, pane, side, eyelet } from './flag_form.js';

export const DECK = 1.36, NAVY = 0x13213f, W = 0xf2f1ec, GLASS = 0x0d1013, RED = 0x861a26, UNDER = 0x14181e, MAIN = 6.3;
const BOW = [[-1, -.1], [0, 0], [1.56, -.2], [2.33, -1], [3.65, -2.55], [5.09, -4.4], [7.35, -7.5], [9, -9.9], [10.44, -12.2]], AFT = [[1.33, 0], [1.8, -.45], [4, -3.7], [6.1, -6.4], [7.3, -8.8]], bow = curve(BOW), aft = curve(AFT), Z0 = -54.4, Z1 = 61.7;
const at = (z, y) => (z - Z0 - bow(y)) / (Z1 + aft(y) - Z0 - bow(y)), along = (y, points) => points.map(([z, v]) => [at(z, typeof y === 'function' ? y(v) : y), v]);
/** Height of the hull's upper edge at z: low over the after deck, then the long rise of the blue side to the foredeck. */
export const SHEER = curve([[-66.6, 10.44], [-59.2, 10.58], [-50, 10.68], [-41.6, 10.7], [-31.2, 10.72], [-29, 10.6], [-26, 10.48], [-16, 10.4], [-5.1, 10.28], [1.4, 10.08], [8.2, 9.3], [15.1, 8.02], [22.2, 7.36], [27.6, 7.18], [33, 7.12], [38.4, 7.2], [44.6, 7.26], [53.4, 7.3]]);
const share = (y, list) => list.map(([z, x]) => [at(z, y), x / 10]).sort((a, b) => a[0] - b[0]);
export const EYE = { low: curve([[-3.44, 8.2], [-1.8, 7.65], [1.5, 7.36], [5.9, 7.27], [9.93, 7.42]]), high: curve([[-3.44, 8.22], [-2.3, 8.31], [1.5, 8.34], [5.5, 8.26], [7.6, 8.12], [9.2, 7.72], [9.93, 7.43]]), from: -3.44, to: 9.93 };
const CREST = curve([[-55, 1.9], [-50, 3.04], [-44, 4.22], [-38.2, 5.09], [-31.9, 5.72], [-25.8, 6.13], [-19.2, 6.42], [-12.5, 6.55], [-4, 6.4], [52, 6.42]]);

export function hull(b) {
  const Z = [-66.6, -66.45, -66.2, -65.5, -64.4, -62.5, -60.9, -57.3, -53.7, -50.1, -46.6, -43, -39, -35.9, -31, -27, -20, -13, -7.8, -3.44, -2, 0, 4, 8, 9.93, 14, 20, 27, 34.8, 41.7, 46, 48.7, 50.4, 52, 53.4];
  const Q = b.far ? [-66.6, -64.4, -57.3, -46.6, -35.9, -20, -3.44, 4, 9.93, 20, 34.8, 48.7, 53.4] : Z;
  const h = lines({ z0: Z0, z1: Z1, beam: 20, sheer: Z.map(z => [at(z, SHEER(z)), SHEER(z)]), bow: BOW, aft: AFT, narrow: 1, depth: .9, bilge: 2.4, stem: .02, stations: b.close ? 34 : 12, farStations: 3,
    deck: share(10.5, [[-66.6, .02], [-66.2, .95], [-65.6, 1.7], [-64.45, 2.66], [-63.1, 3.53], [-60.8, 4.78], [-58.4, 5.82], [-56, 6.69], [-53.6, 7.46], [-51.2, 8.04], [-48.9, 8.5], [-46.5, 8.86], [-44.1, 9.07], [-41.8, 9.2], [-35.9, 9.33], [-27, 9.37], [-7.8, 9.45], [15, 9.5], [34.8, 9.6], [41.7, 9.42], [47, 9.05], [50, 8.6], [52, 8.15], [53.4, 7.7]]),
    water: share(1.2, [[-54.6, .02], [-54.2, .22], [-52, .85], [-48, 2.1], [-43, 3.9], [-37, 6], [-30, 7.9], [-22, 9.05], [-12, 9.6], [5, 9.77], [35, 9.8], [47, 9.8], [52, 9.64], [56, 9.3], [60, 8.85], [61.7, 8.5]]),
    flare: [[0, 1], [.1, 1.25], [.25, 1.15], [.4, .9], [.6, .7], [1, .8]], breaks: Q.map(z => at(z, z > -4 && z < 10 ? 8 : SHEER(z))).filter(t => t > .002 && t < .998), swell: [{ y: Array.from({ length: 24 }, (_, i) => { const z = mix(-55, 52, i / 23), y = CREST(z); return [Math.min(1, Math.max(0, at(z, y))), y]; }).sort((a, c) => a[0] - c[0]).filter((p, i, l) => !i || p[0] > l[i - 1][0]), out: along(5, [[-56, 0], [-50, .1], [-42, .26], [-30, .34], [-18, .28], [-8, .12], [52, .1]]), soft: .55, fade: 2.6 }, { y: along(4, [[24, 5.35], [34, 5.3], [44, 5.0], [52, 4.5], [57.5, 3.9]]), out: along(4, [[24, 0], [34, .1], [46, .2], [57.5, .24]]), soft: .3, fade: 2.4 }] }, b.far);
  const S = h.sheerTrue, T = h.stations, zed = t => h.zAt(t, S(t)), lift = t => .3 * (1 - Math.min(1, t / .5)) ** 1.5 + .05 * Math.max(0, 1 - Math.abs(t - .5) * 2), crest = t => CREST(h.zAt(t, 5)), eyeZ = t => h.zAt(t, 8);
  const lo = t => { const z = eyeZ(t); return Math.min(S(t) - .1, z < EYE.from ? 8.21 : z > EYE.to ? mix(7.42, 6.95, Math.min(1, (z - EYE.to) / 5)) : EYE.low(z)); }, hi = t => { const z = eyeZ(t); return z < EYE.from || z > EYE.to ? lo(t) : EYE.high(z); };
  const strip = (rows, hex) => b.add('gel', mirror(sheet(rows.map(y => T.map(t => h.at(t, y(t)))), hex, true)));
  strip(b.far ? [() => -.8, t => .85 + lift(t)] : [() => -.88, () => -.5, () => 0, t => .85 + lift(t)], UNDER);
  for (const [a, c, hex] of [[.85, .97, W], [.97, 1.11, RED], [1.11, 1.23, W]]) strip([t => a + lift(t), t => c + lift(t)], hex);
  const base = t => 1.23 + lift(t), top = t => Math.min(crest(t), S(t) - 1), mids = b.far ? [0, 1] : [0, .05, .14, .3, .6, .85, 1];
  strip([...mids.map(u => t => mix(base(t), top(t), u)), ...(b.far ? [] : [.2, .4].map(d => t => Math.min(lo(t) - .02, top(t) + d))), t => mix(top(t) + .4, lo(t), .5), lo], NAVY);
  strip(b.far ? [hi, S] : [hi, t => mix(hi(t), S(t), .5), S], NAVY);
  b.near('gel', () => put(ball(1, 0x1b2230, 0, 0, 0, 16, 10), { at: [0, -.86, -57.2], scale: [1.15, .92, 3.6] }));
  recess(b); legs(b, h); bolster(b, h); windows(b, h); fairleads(b, h);
  const cap = z => at(z, SHEER(z)); b.add('gel', mirror(sheet(T.filter(t => zed(t) < -28 || zed(t) > 12 || !b.far).map(t => { const s = S(t), z = h.zAt(t, s), x = h.halfAt(t, s); return [[Math.max(0, x - .38), s + .03, z + (t < .01 ? .4 : 0)], [x + .03, s + .03, z], [x + .03, s + .03, z], [x + .03, s - .1, z]]; }), W, true)));
  deck(b, h, { t0: 0, t1: cap(-64.1), y: t => S(t) + .025, inset: .1, slot: 'gel', hex: W });
  const fore = t => S(t) - 1.45; deck(b, h, { t0: .01, t1: cap(-41.5), y: fore, inset: .55, slot: 'teak' }); bulwark(b, h, { t0: .004, t1: cap(-41.5), y: fore, thick: .4, hex: W, cap: 'gel', capHex: W, capHigh: .04 });
  deck(b, h, { t0: cap(14), t1: cap(51.2), y: MAIN, inset: .3, slot: 'teak' }); bulwark(b, h, { t0: cap(15), t1: 1, y: MAIN, thick: .34, hex: W, cap: 'gel', capHex: W, capHigh: .04 });
  return h;
}

/** The long eye in the blue side amidships: a gallery with two windows behind it. */
function recess(b) {
  const { from, to } = EYE; panel(b, 8.55, from - .3, to + .3, 7, 8.7, 0xdad9d3); if (b.far) return;
  const Z = Array.from({ length: 19 }, (_, i) => mix(from, to, i / 18)), X = 9.62; b.add('gel', mirror(sheet([Z.map(z => [8.55, EYE.low(z) - .02, z]), Z.map(z => [X, EYE.low(z), z])], W)), mirror(sheet([Z.map(z => [8.55, EYE.high(z), z]), Z.map(z => [X, EYE.high(z), z])], 0xc9c8c2, false)));
  const w = side(8.55); for (const [a, c] of [[1.45, 2.79], [-.9, .23]]) inlay(b, w, { z0: a, z1: c, low: 7.42, high: 8.16, corner: .12, frame: .05 }); inlay(b, w, { z0: 5.05, z1: 5.4, low: 7.6, high: 7.95, round: .5, frame: .04 });
  b.add('gel', mirror(sheet([Z.map(z => [8.55, EYE.low(z) - .02, z]), Z.map(z => [9.6, EYE.low(z), z])], W, true)));
  b.add('chrome', mirror(pipe(Z.slice(1, -1).map(z => [9.4, Math.min(EYE.high(z) - .02, 7.95), z]), .02, 0xd3d7da, 5)));
}

export const INNER = curve([[1.3, 5.62], [4, 5.4], [7.3, 5.04]]);
/** How far the round back of a leg stands out at u, from 0 at the ship's side to 1 at the stairs. */
const ROUND = u => { const q = v => Math.sqrt(1 - (1 - Math.min(1, v)) ** 2); return 1.0 * q(u / .42) * q((1 - u) / .3); };
/** The blue legs at both sides of the stern: the sides of the hull run out in them, wide and rounded, down to the bathing platform. */
function legs(b, h) {
  const n = b.far ? 3 : 14, m = b.far ? 3 : 12, face = (y, u) => { const x = h.halfAt(1, y), z = h.zAt(1, y), a = INNER(y); return [mix(x, a, u), y, z + ROUND(u)]; };
  const Y = Array.from({ length: m + 1 }, (_, i) => mix(1.34, 7.3, i / m)); b.add('gel', mirror(sheet(Y.map(y => [[face(y, 0)[0] - .05, y, face(y, 0)[2] - .4], ...Array.from({ length: n + 1 }, (_, i) => face(y, (1 - Math.cos(i / n * Math.PI)) / 2))]), NAVY, true)));
  b.add('gel', mirror(sheet(Y.map(y => [face(y, 1), [INNER(y), y, Math.min(face(y, 1)[2] - .05, 52.85)]]), NAVY, true)));
  b.add('gel', mirror(sheet([Array.from({ length: n + 1 }, (_, i) => face(7.3, (1 - Math.cos(i / n * Math.PI)) / 2)), Array.from({ length: n + 1 }, (_, i) => { const p = face(7.3, (1 - Math.cos(i / n * Math.PI)) / 2); return [p[0], 7.34, p[2] - .55]; }), Array.from({ length: n + 1 }, (_, i) => { const p = face(7.3, (1 - Math.cos(i / n * Math.PI)) / 2); return [p[0], MAIN, p[2] - .55]; })], W, true)));
  if (b.far) return; b.near('gel', () => mirror(box(1.75, .95, 1.7, W, 6.1, MAIN + .48, 51.7))); const x0 = 7.35, y0 = 6.72, z0 = h.zAt(1, y0) + .82; eyelet(b, [x0, y0, z0], [.25, .5, .83], .26, 2);
}

/** The thick rubbing rail with its bright edge: from midships aft and round the legs. */
function bolster(b, h) {
  const Y = z => curve([[-12.8, 5.95], [20, 5.62], [40, 5.72], [52, 5.75], [55.5, 5.62]])(z), from = -12.8, n = b.far ? 3 : 34, path = Array.from({ length: n + 1 }, (_, i) => { const t = mix(at(from, 5.95), 1, i / n), y = Y(h.zAt(t, 5.8)), p = h.at(t, y), o = h.out(t, y); return [p, [o[0], 0, o[2]], Math.min(1, i / n * 14)]; });
  const x = h.halfAt(1, 5.8), z = h.zAt(1, 5.8), a = INNER(5.8) + .45; for (const [u, k] of [[.02, 1.05], [.07, 1.15], [.15, 1.25], [.3, 1.35], [.5, 1.35], [.7, 1.3], [.84, 1.1], [.93, .7], [.97, .15]]) path.push([[mix(x + .05, a, u), 5.62 - .1 * Math.sin(u * Math.PI), z + ROUND(u) - .06], [Math.max(0, 1 - u / .3), .1, Math.min(1, u / .15 + .2)], k]);
  const prof = b.far ? [[0, -.34], [.4, 0], [0, .34]] : [[-.1, -.36], [.22, -.33], [.4, -.2], [.46, .02], [.4, .2], [.22, .32], [-.1, .36]];
  b.add('gel', mirror(sheet(prof.map(([d, y]) => path.map(([p, o, k]) => [p[0] + o[0] * d * k, p[1] + y * k, p[2] + o[2] * d * k])), 0x111e3a, true))); if (b.far) return;
  b.add('chrome', mirror(pipe(path.map(([p, o, k]) => [p[0] + o[0] * .47 * k, p[1] + .02, p[2] + o[2] * .47 * k]), .035, 0xd3d7da, 5)));
  const upper = Array.from({ length: 31 }, (_, i) => { const t = mix(at(-4, 6.4), .985, i / 30), p = h.at(t, 6.36), o = h.out(t, 6.36); return [p[0] + o[0] * .03, p[1], p[2]]; }); b.add('gel', mirror(pipe(upper, .07, 0x111e3a, 5)));
}

function windows(b, h) {
  const row = (list, low, high, o = {}) => { for (const [z1, z0] of list) pane(b, h, { z0, z1, low, high, corner: .13, frame: b.close ? .045 : 0, frameSlot: 'gel', frameHex: 0x101a30, off: b.far ? .04 : .02, ...o }); };
  row([[47.04, 45.92], [45.52, 44.4], [39.94, 39.04], [38.23, 37.22], [36.42, 35.34], [33.91, 32.69], [32.31, 31.1], [28.19, 27.03], [22.08, 20.99], [17.96, 16.79]], 2.95, 3.72);
  row([[-4.61, -5.9], [-6.67, -8.08], [-8.75, -10.21], [-12.52, -13.59], [-14.5, -15.75]], 4.15, 5.12); row([[-19.46, -20.59], [-21.74, -22.93]], 4.42, 5.2); row([[-26.27, -26.73], [-27.72, -28.66], [-30.75, -31.52]], 4.58, 5.08, { round: .5 });
  row([[-7.72, -9.23], [-9.77, -11.3], [-12.55, -13.76], [-14.39, -15.65], [-16.29, -17.47], [-19.6, -20.8], [-21.85, -23.11], [-25.52, -26.78], [-27.36, -28.56], [-32.25, -33.41], [-36.6, -37.75], [-40.85, -41.88], [-44.48, -45.5]], 7.5, 8.2);
  if (b.far) return; for (const z of [-3.54, -5.51, -7.66, -9.76, -12.99, -15.33, -19.5, -22.5]) inlay(b, h, { z0: z - .24, z1: z + .24, low: 1.72, high: 2.2, round: .5, frame: .05, frameSlot: 'chrome' });
  const seam = pts => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], on = ([z, y]) => { const t = h.tAt(z, y), c = h.at(t, y), o = h.out(t, y); return [c[0] + o[0] * .008, c[1], c[2]]; }; b.add('gel', mirror(pipe([0, .25, .5, .75, 1].map(u => on([mix(p[0], q[0], u), mix(p[1], q[1], u)])), .018, 0x0b1428, 3))); });
  seam([[15.8, 1.45], [27.6, 1.45], [27.6, 5.25], [15.8, 5.25]]); seam([[3.6, 2.1], [6.6, 2.1], [6.6, 3.3], [3.6, 3.3]]); seam([[-4.6, 7.1], [-7.2, 7.1], [-7.2, 9.6], [-4.6, 9.6]]);
  for (const [a, c] of [[52.6, 50.4], [47, 45.2], [43.4, 41.6], [37.5, 35.6], [29.4, 27.4], [-22.2, -24.6]].slice(1, 5)) inlay(b, h, { z0: Math.min(a, c), z1: Math.max(a, c), low: 6.52, high: 6.64, round: .5, hex: 0xd8cfb8, slot: 'gel' });
  for (const [a, c] of [[-44.78, -47.26], [-49.23, -51.63], [-53.61, -55.96], [-58.17, -60.35]]) { inlay(b, h, { z0: c, z1: (a + c) / 2 - .06, low: 9.54, high: 9.74, round: .5, hex: 0xcfc6b0, slot: 'gel', frame: .04 }); inlay(b, h, { z0: (a + c) / 2 + .06, z1: a, low: 9.54, high: 9.74, round: .5, hex: 0xcfc6b0, slot: 'gel', frame: .04 }); }
}

function fairleads(b, h) {
  if (b.far) return; for (const [z, y] of [[45.68, 6.6], [32.58, 6.62], [15.56, 6.68], [-23.96, 9.68], [-43.36, 9.69], [-57.11, 9.8], [-63.02, 9.76]]) { const t = h.tAt(z, y), p = h.at(t, y), o = h.out(t, y); eyelet(b, p, o, .27, 2); }
  const A = [[-51.0, 4.75], [-53.5, 4.75], [-52.4, 1.95], [-50.3, 2.75]], on = ([z, y], d) => { const t = h.tAt(z, y), p = h.at(t, y), o = h.out(t, y); return p.map((v, k) => v + o[k] * d); }, grid = (d, g) => [0, .2, .4, .6, .8, 1].map(v => [0, .25, .5, .75, 1].map(u => { const q = [0, 1].map(k => mix(mix(A[0][k], A[1][k], u), mix(A[3][k], A[2][k], u), v)), c = [0, 1].map(k => (A[0][k] + A[1][k] + A[2][k] + A[3][k]) / 4); return on(q.map((e, k) => c[k] + (e - c[k]) * g), d); }));
  b.add('chrome', mirror(sheet(grid(.05, 1.05), 0xc3c7ca, true))); b.add('metal', mirror(sheet(grid(.075, .93), 0x7b8288, true))); { const a = on([-52, 4.4], .1), c = on([-51.6, 2.7], .16), l = on([-51, 3.3], .2), r = on([-52.3, 2.9], .2); b.add('metal', mirror([rod(a, c, .1, 0xb4b8ba, .12, 6), rod(l, r, .16, 0xa9aeb1, .16, 6)])); }
}
