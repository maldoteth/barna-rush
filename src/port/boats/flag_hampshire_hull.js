import { mirror, box, cyl, rod, put } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { lines, inlay, deck, bulwark } from './hull.js';
import { trace, wrap, floor, pane, eyelet } from './flag_form.js';
import { hoop } from './boat.js';
import { bollard } from './ship.js';
import { rail, name, ensign, strip, sofa, table } from './outfit.js';

export const NAVY = 0x111b33, W = 0xf2f1ec, GLASS = 0x0d1013, TEAK = 0xa98659, VARNISH = 0x8a4b22, MAIN = 2.95, STEEL = 0xd3d7da;
const UNDER = 0x14181e, BOW = [[-1, .8], [0, 0], [.79, -.84], [1.88, -1.9], [3.21, -3.38], [4.62, -5.07], [5.95, -6.85]], AFT = [[.9, 0], [1.07, -.1], [2.41, -1.42], [3.33, -2.45], [3.95, -3.15]], bow = curve(BOW), aft = curve(AFT), Z0 = -32.4, Z1 = 36.6;
const at = (z, y) => (z - Z0 - bow(y)) / (Z1 + aft(y) - Z0 - bow(y));
/** Height of the hull's upper edge at z: level forward, a slope down where the side passage of the main deck begins, a long shallow notch, and up again round the after deck. */
export const SHEER = curve([[-39.25, 5.95], [-34.7, 5.86], [-28, 5.8], [-20, 5.68], [-13.4, 5.55], [-5.9, 5.54], [-5.3, 5.16], [1.2, 5.15], [1.6, 5.06], [3.6, 3.92], [4.1, 3.82], [12.4, 3.74], [12.9, 3.43], [22.6, 3.43], [23.3, 3.78], [31.5, 3.86], [33.45, 3.95]]);
const share = (y, list) => list.map(([z, x]) => [at(z, y), x / 6]).sort((a, b) => a[0] - b[0]);

export function hull(b) {
  const Z = [-39.25, -39.1, -38.8, -38.3, -37.5, -36.6, -35, -33.5, -30.65, -28, -24.7, -21.3, -17.6, -13.4, -9, -5.9, -5.3, 1.2, 1.6, 3.6, 4.1, 8, 12.4, 12.9, 17, 22.6, 23.3, 27, 31.5, 33.45], few = [-39.25, -38.3, -36.6, -33.5, -28, -21.3, -13.4, -5.9, -5.3, 1.4, 3.8, 12.4, 12.9, 22.6, 23.3, 33.45];
  const h = lines({ z0: Z0, z1: Z1, beam: 12, sheer: Z.map(z => [at(z, SHEER(z)), SHEER(z)]), bow: BOW, aft: AFT, narrow: 1, depth: .8, bilge: 2.2, stem: .015, stations: b.close ? 26 : 10, farStations: 3,
    deck: share(5.8, [[-39.1, .02], [-38.95, .8], [-38.3, 1.78], [-36.6, 2.36], [-33.5, 3.1], [-30.65, 3.7], [-28, 4.2], [-24.7, 4.7], [-21.3, 5.1], [-17.6, 5.4], [-13.4, 5.62], [-6, 5.8], [4, 5.9], [30, 5.92], [32.5, 5.82], [34, 5.6]]),
    water: share(.7, [[-33.1, .02], [-32.3, .2], [-30.9, .55], [-28, 1.35], [-24, 2.65], [-20, 3.8], [-15, 4.85], [-10, 5.45], [-4, 5.78], [5, 5.88], [26, 5.88], [31.5, 5.84], [36.6, 5.7]]),
    flare: [[0, 1], [.12, 1.3], [.3, 1.1], [.5, .8], [1, .8]], breaks: (b.far ? few : Z).map(z => at(z, SHEER(z))).filter(t => t > .002 && t < .998) }, b.far);
  const S = h.sheerTrue, T = h.stations, line = t => .68 + .42 * Math.max(0, 1 - t * 1.6) ** 2, strips = (rows, hex) => b.add('gel', mirror(sheet(rows.map(y => T.map(t => h.at(t, y(t)))), hex, true)));
  strips(b.far ? [() => -.7, line] : [() => -.78, () => -.4, () => 0, line], UNDER); strips([line, t => line(t) + .07], W); strips([t => line(t) + .07, t => line(t) + .13], 0x9e2036); const low = t => line(t) + .13; strips((b.far ? [0, .5, 1] : [0, .08, .2, .4, .6, .8, 1]).map(u => t => mix(low(t), S(t), u)), NAVY);
  const cap = z => at(z, SHEER(z)), brown = T.filter(t => t < cap(-13.3)).concat(cap(-13.3)), edge = t => { const s = S(t); return [h.halfAt(t, s), s, h.zAt(t, s)]; };
  b.add(b.far ? 'gel' : 'timber', mirror(sheet(brown.map(t => { const [x, y, z] = edge(t), w = Math.max(0, x - .48); return [[w, y + .05, z + (t < .01 ? .6 : 0)], [x + .05, y + .05, z], [x + .05, y + .05, z], [x + .05, y - .04, z]]; }), VARNISH, true)));
  const rest = T.filter(t => t > cap(-5.4)); b.add('gel', mirror(sheet(rest.map(t => { const [x, y, z] = edge(t); return [[x - .26, y + .02, z], [x + .01, y + .02, z]]; }), 0x16213c, true)));
  deck(b, h, { t0: cap(-30.6), t1: cap(-5.5), y: t => S(t) + .02, inset: .46, slot: 'teak', hex: TEAK }); deck(b, h, { t0: cap(.5), t1: 1, y: MAIN, inset: .2, slot: 'teak', hex: TEAK }); bulwark(b, h, { t0: cap(2), t1: 1, y: MAIN, thick: .26, hex: W, cap: 'gel', capHex: 0x16213c, capHigh: .02 });
  court(b, S(cap(-25)) + .035); well(b, h, cap); stations(b); windows(b, h); fittings(b, h); stern(b, h); return h;
}

/** What is let into the teak of the foredeck: the landing mark, and in the version for a step away the seams of the planks. */
function court(b, y) {
  const c = -24.75, ring = (r0, r1, n) => sheet(Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2; return [[Math.cos(a) * r0, y, c + Math.sin(a) * r0], [Math.cos(a) * r1, y, c + Math.sin(a) * r1]]; }), 0x7d5733, true), up = b.far ? .08 : 0; if (up) y += up; b.add(b.far ? 'gel' : 'timber', ring(1.86, 2.03, b.far ? 14 : 40), [-.88, .88].map(x => box(.16, .01, 1.95, 0x7d5733, x, y, c)), box(1.7, .01, .2, 0x7d5733, 0, y, c)); b.near('timber', () => [[-.88, -.95], [-.88, .95], [.88, -.95], [.88, .95]].map(([x, z]) => box(.42, .01, .1, 0x7d5733, x, y, c + z)));
  b.near('metal', () => cyl(.13, .13, .02, 0x23282c, 12, 0, y, -28.5)); b.fine('timber', () => Array.from({ length: 27 }, (_, i) => { const x = (i - 13) * .33, half = z => z < -30 ? 3 : 3.2 + (z + 30.4) * .165, z0 = Math.max(-30.5, -30.4 + (Math.abs(x) - 3.2) / .165); return Math.abs(x) < half(-14) ? box(.012, .004, -13 - z0, 0x6d5031, x, y - .012, (z0 - 13) / 2) : null; }).filter(Boolean));
}

/** The sunk mooring deck behind the bow, with windlasses, seats at the stem and the pulpit round it. */
function well(b, h, cap) {
  const FLOOR = 4.72, S = h.sheerTrue; deck(b, h, { t0: 0, t1: cap(-37.3), y: t => S(t) - .02, inset: .3, slot: 'teak', hex: TEAK }); b.near('gel', () => pipe([0, .15, .3, .45, .6, .75, .9, 1].map(u => { const y = mix(.1, 5.9, u); return [0, y, h.zAt(0, y) + .015]; }), .03, NAVY, 5)); deck(b, h, { t0: cap(-37.4), t1: cap(-30.6), y: FLOOR, inset: .5, slot: 'teak', hex: TEAK }); bulwark(b, h, { t0: cap(-38.6), t1: cap(-30.6), y: FLOOR, thick: .5, hex: W, cap: 'gel', capHex: W, capHigh: .01 }); const x = h.halfAt(cap(-30.6), 5.8) - .5; b.add('gel', box(x * 2, 1.1, .06, W, 0, FLOOR + .54, -30.6)); if (b.far) return;
  b.add('teak', box(2.1, .06, 1.1, TEAK, 0, S(0) - .42, -37.7)); b.add('timber', box(1.5, .05, .5, TEAK, 0, S(0) + .02, -37.4)); b.add('gel', box(1.5, .4, .4, W, 0, S(0) - .2, -37.4));
  b.add('gel', put(box(2.45, .24, 2.4, W), { at: [0, FLOOR + .12, -32.4] })); for (const s of [-1, 1]) { b.add('chrome', cyl(.24, .3, .62, STEEL, b.close ? 20 : 10, s * .7, FLOOR + .55, -31.9), cyl(.34, .34, .06, STEEL, b.close ? 20 : 10, s * .7, FLOOR + .88, -31.9)); b.add('metal', box(.22, .16, 1.2, 0x55595c, s * .7, FLOOR + .32, -32.9), rod([s * .7, FLOOR + .4, -33.3], [s * .5, FLOOR + .1, -34.6], .06, 0x70777a, .06, 5)); for (const z of [-31.6, -33.6, -35.6]) bollard(b, [s * (h.halfAt(cap(z), 5.8) - 1.05), FLOOR, z], .9); }
  b.add('gel', cyl(.36, .4, .5, W, 14, 0, FLOOR + .25, -34.4)); b.add('chrome', rod([.5, FLOOR, -32.1], [.5, 6.5, -32.1], .025, STEEL, .025, 6)); b.add('gel', put(cyl(.26, .26, .3, 0x121417, 14), { at: [.5, 6.65, -32.1] }));
  for (const [k, up] of [[.34, .3], [.72, .62], [1.1, .95]]) b.add('chrome', mirror(pipe(trace([[2.62, -34.8], [2.42, -36.6], [1.95 + k * .1, -38.2 - k * .2], [1.2 + k * .1, -39 - k * .55], [.45, -39.25 - k * .85], [0, -39.3 - k * .95]], b.close ? 20 : 9).map(p => [p.x + k * .12, 5.92 + up * Math.min(1, (-34.7 - p.z) / 1.4), p.z]), .026, STEEL, b.close ? 6 : 4)));
  b.add('chrome', mirror([[2.2, -37.6], [1.4, -38.9], [.45, -39.3]].map(([a, z]) => rod([a, 5.95, z], [a + .1, 6.9, z - .75 * (a < 2 ? 1 : .2)], .022, STEEL, .022, 5)))); b.add('gel', rod([0, 6.8, -40.1], [0, 8.6, -40.25], .025, W, .015, 5));
}

/** The four wing stations hang on the sides like boats: the blue pair on the hull, the white pair at the bridge above. */
function stations(b) {
  const pod = (points, y1, y0, inner, hex, cap) => { const T = trace(points, b.far ? 0 : b.close ? 34 : 18), a = points[0][1], c = points.at(-1)[1], low = p => { const u = (p.z - a) / (c - a); return [mix(inner, p.x, .28), y0, mix(p.z, mix(a, c, .5), .14 + .16 * Math.abs(u - .5))]; }, tuck = (p, u) => { const q = low(p), k = Math.sin(u * Math.PI / 2); return [mix(q[0], p.x, k), mix(y0, y1 - .42, u ** 1.5), mix(q[2], p.z, k)]; };
    b.add('gel', mirror(sheet([...(b.far ? [0, 1] : [0, .15, .35, .6, .85, 1]).map(u => T.map(p => tuck(p, u))), T.map(p => [p.x, y1, p.z])], hex, true)), mirror(sheet([T.map(p => [inner - .1, y0 - .02, mix(p.z, (a + c) / 2, .2)]), T.map(low)], hex, true)));
    b.add(b.far ? 'gel' : cap ? 'timber' : 'gel', mirror(sheet([T.map(p => [p.x + .03, y1 - .05, p.z]), T.map(p => [p.x + .03, y1 + .05, p.z]), T.map(p => [p.x + .03, y1 + .05, p.z]), T.map(p => [Math.max(inner - .6, p.x - p.nx * .3), y1 + .05, p.z - p.nz * .3])], VARNISH, true))); b.add(b.far ? 'gel' : 'teak', mirror(sheet([T.map(p => [Math.max(inner - .6, p.x - p.nx * .3), y1 - .28, p.z - p.nz * .3]), T.map(p => [inner - .6, y1 - .28, p.z])], TEAK, true))); b.near('gel', () => mirror(sheet([T.map(p => [Math.max(inner - .6, p.x - p.nx * .29), y1 - .3, p.z - p.nz * .29]), T.map(p => [Math.max(inner - .6, p.x - p.nx * .29), y1 + .04, p.z - p.nz * .29])], W))); };
  pod([[5.66, -13.35], [5.95, -13.1], [6.18, -12.4], [6.4, -9.5], [6.58, -6.6], [6.5, -5.6], [6.2, -5.05], [5.72, -4.75]], 5.52, 4.5, 5.6, NAVY, true); pod([[4.9, -11.1], [5.55, -10.6], [6.08, -9.85], [6.2, -8], [6.2, -6.2], [5.95, -5.4], [5.5, -4.95]], 8.38, 7.42, 5.3, W, true);
  b.near('pane', () => mirror(box(.03, .12, .3, 0x14171a, 6.14, 7.62, -9.2)));
}

function windows(b, h) {
  const pair = (list, half, low, high) => { for (const z of list) for (const s of [-1, 1]) pane(b, h, { z0: z + s * .34 - half, z1: z + s * .34 + half, low, high, corner: .06, frame: b.close ? .05 : 0, frameSlot: 'chrome', hex: GLASS, off: b.far ? .04 : .02 }); };
  pair([27.52, 29.8], .29, 1.26, 2.14); pair([9.65, 6.76, 5.28, 3.18, 1.1, -.33, -3, -4.48, -6.58], .29, 1.42, 2.16); if (b.far) return;
  for (const z of [20.92, 21.75, 16.49, 17.25, 12.01, 12.77, -13, -13.69, -16.4, -17, -18.5, -19.2, -21.8, -22.4, -25.1, -25.8]) inlay(b, h, { z0: z - .15, z1: z + .15, low: 1.74, high: 2.04, round: .5, frame: .04 });
  const ridge = (y, za, zc, w, hex) => { const n = b.close ? 26 : 12, P = Array.from({ length: n + 1 }, (_, i) => { const z = mix(za, zc, i / n), t = h.tAt(z, y(z)); return h.at(t, y(z)); }); b.add('chrome', mirror(sheet([P.map(p => [p[0] - .01, p[1] - w, p[2]]), P.map(p => [p[0] + .05, p[1] - w * .4, p[2]]), P.map(p => [p[0] + .05, p[1] + w * .4, p[2]]), P.map(p => [p[0] - .01, p[1] + w, p[2]])], hex, true))); };
  ridge(() => 2.9, -8.1, 34.1, .075, 0xb9c0c8); ridge(curve([[-30, 5.42], [-14.1, 5.12]]), -30, -14.1, .035, 0xcdb88a);
  for (const [a, c] of [[-25.3, -23.5], [-22.3, -20.3]]) inlay(b, h, { z0: a, z1: c, low: 4.84, high: 4.97, round: .5, hex: 0x05070c, frame: .03, frameSlot: 'gel', frameHex: 0x1c2744 });
  for (const [a, c, y] of [[-34.62, -33.6, 5.33], [-32.47, -31.3, 5.26], [8.7, 11.1, 3.16], [15, 16.5, 3.14], [21.5, 23, 3.14]]) inlay(b, h, { z0: a, z1: c, low: y - .06, high: y + .07, round: .5, hex: 0xd8c39a, slot: 'gel', frame: .035 });
  b.add('timber', mirror(rod([6.02, 3.13, 15.7], [6.02, 3.13, 20.4], .05, VARNISH, .05, 6)));
  for (const s of [-1, 1]) { const x = h.halfAt(h.tAt(-1.85, 4.05), 4.05) + .03; b.add('chrome', [-.13, .13].map(d => box(.02, .42, .06, STEEL, s * x, 4.05, -1.85 + d)), box(.02, .05, 1.0, STEEL, s * x, 4.05, -1.85)); }
  const seam = pts => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], on = ([z, y]) => { const t = h.tAt(z, y), c = h.at(t, y), o = h.out(t, y); return [c[0] + o[0] * .008, c[1], c[2]]; }; b.add('gel', mirror(pipe([0, .5, 1].map(u => on([mix(p[0], q[0], u), mix(p[1], q[1], u)])), .014, 0x060a14, 3))); }); seam([[14.2, 1.1], [18.4, 1.1], [18.4, 2.78], [14.2, 2.78]]); seam([[22.5, 1.1], [26, 1.1], [26, 2.78], [22.5, 2.78]]);
}

function fittings(b, h) {
  for (const [z, y] of [[33.68, 3.2], [31.81, 3.2], [25.67, 3.2], [12.02, 3.24], [6.12, 3.27], [-35.1, 5.36], [-33.1, 5.24], [-30.9, 5.2]]) { const t = h.tAt(z, y); eyelet(b, h.at(t, y), h.out(t, y), .15, 2); } if (b.far) return;
  const on = ([z, y], d) => { const t = h.tAt(z, y), p = h.at(t, y), o = h.out(t, y); return p.map((v, k) => v + o[k] * d); }, A = [[-32.6, 2.42], [-31.0, 2.42], [-30.5, .5], [-31.6, .5]], plate = (g, d) => [0, .33, .66, 1].map(v => [0, .5, 1].map(u => { const q = [0, 1].map(k => mix(mix(A[0][k], A[1][k], u), mix(A[3][k], A[2][k], u), v)), c = [-31.5, 1.45]; return on(q.map((e, k) => c[k] + (e - c[k]) * g), d); }));
  b.add('chrome', mirror(sheet(plate(1.04, .04), 0xbfc4c7))); b.add('metal', mirror(sheet(plate(.9, .06), 0x6b7175))); { const p = on([-31.7, 2.1], .1), q = on([-31.35, 1.1], .16), l = on([-31.9, 1.3], .18), r = on([-30.95, 1.45], .18); b.add('metal', mirror([rod(p, q, .06, 0xb4b8ba, .08, 6), rod(l, r, .1, 0xa9aeb1, .1, 6)])); }
}

const HIGH = 3.76, FOOT = 1.0, back = curve([[0, 35.5], [1.8, 35.25], [3.45, 34.55], [4.5, 34.15], [5.9, 33.5]]), lean = y => (HIGH - y) * 1.06, face = (x, y) => back(Math.abs(x)) + lean(y);
/** The stern: a leaning blue wall with the name between two straight flights of steps, wide rounded legs, and a rounded platform a hand above the sea. */
function stern(b, h) {
  const n = b.far ? 3 : 9, T = trace([[5.86, 30.6], [6.05, 31.6], [6.33, 33.4], [6.42, 35.5], [6.36, 36.9], [6.0, 37.8], [5.1, 38.35], [3.4, 38.7], [1.7, 39.05], [0, 39.22]], b.far ? 0 : b.close ? 44 : 24);
  wrap(b, 'gel', T, b.far ? [[.35, -.3], [0, .5], [0, .8]] : [[.55, -.3], [.4, .2], [.14, .36], [.02, .5], [0, .66], [.03, .76], [.1, .8]], 0x0b1120); floor(b, 'teak', T, b.far ? .85 : .808, TEAK, { from: 31, gap: .12, n: b.far ? 5 : 26 });
  const X = [0, .5, 1].map(u => u * 3.45), Y = Array.from({ length: n + 1 }, (_, i) => mix(.8, HIGH, i / n)); b.add('gel', mirror(sheet(Y.map(y => (b.far ? X : [0, .6, 1.2, 1.8, 2.4, 3, 3.38, 3.45]).map(x => [x, y, face(x, y) - (x > 3.4 ? .08 : 0)])), NAVY)), mirror(sheet(Y.map(y => [[3.45, y, face(3.45, y) - .08], [3.45, y, 32.4]]), NAVY)), mirror(sheet([[[3.44, MAIN, 32.4], [3.44, MAIN, 34.4]], [[3.44, HIGH, 32.4], [3.44, HIGH, 34.4]]], W)), mirror(sheet([[[3.44, MAIN, 32.4], [3.44, MAIN, 34.4]], [[3.44, HIGH, 32.4], [3.44, HIGH, 34.4]]], W, true)));
  const u = v => (1 - Math.cos(v * Math.PI)) / 2, leg = (y, v) => { const x = h.halfAt(1, y), z = h.zAt(1, y), k = u(v); return [mix(x, 4.48, k), y, mix(z, face(4.48, y) - .06, k) + .5 * Math.sin(Math.min(1, k * 1.6) * Math.PI * .5) * (1 - k) ** .4]; }, V = Array.from({ length: n + 1 }, (_, i) => i / n), L = [...Y.filter(y => y < 3.8), 3.95];
  b.add('gel', mirror(sheet(L.map(y => V.map(v => leg(y, v))), NAVY, true)), mirror(sheet(L.map(y => [leg(y, 1), [4.48, y, 33]]), NAVY, true)), mirror(box(.04, 1, 1.4, W, 4.52, 3.45, 33.4)), mirror(sheet([V.map(v => leg(3.95, v)), V.map(v => { const p = leg(3.95, v); return [Math.min(p[0], 5.62), 3.97, Math.min(p[2] - .3, 33.4)]; })], 0x16213c, true)));
  const steps = b.far ? 4 : 12; for (let i = 0; i < steps; i++) { const y = mix(.8, MAIN, (i + 1) / steps), z = mix(37.6, 34.9, i / steps), g = 2.7 / steps; b.add(b.far ? 'gel' : 'teak', mirror(box(1.0, .045, g * 1.25, 0xc0a37c, 3.965, y, z - g / 2))); b.add('gel', mirror(box(1.0, 2.15 / steps, .03, 0x0a1020, 3.965, y - 1.07 / steps, z - .02))); }
  b.add('teak', mirror(box(1.03, .05, 1.8, TEAK, 3.965, MAIN - .01, 34)));
  if (b.far) return b.add('gel', box(3.7, .75, .1, W, 0, 3.3, 34.4)); const tilt = -Math.atan(1.06), on = (x, y, d = .03) => [x, y, face(x, y) + d];
  name(b, on(0, 2.45, .05), 'HAMPSHIRE II', { w: 3.35, h: .36, tilt, colour: '#e3e5e6', font: "500 78px Georgia, 'Times New Roman', serif", space: '14px', key: 'hampshire-stern' }); name(b, on(0, 2.05, .05), 'BLOODY BAY', { w: 1.5, h: .2, tilt, colour: '#dfe2e4', font: "600 78px Georgia, serif", space: '12px', key: 'hampshire-port' }); name(b, on(0, 1.72, .05), 'RYS', { w: .45, h: .2, tilt, colour: '#c9a765', font: "600 78px Georgia, serif", space: '8px', key: 'hampshire-club' }); name(b, on(0, 2.86, .05), 'H', { w: .35, h: .34, tilt, colour: '#c9a765', font: '600 78px Georgia, serif', key: 'hampshire-crest' });
  for (const s of [-1, 1]) b.add('gel', pipe([[.02, 3.42], [2.75, 3.42], [2.88, 3.3], [2.88, .86]].map(([x, y]) => on(s * x, y, .008)), .012, 0x060a14, 3)); b.add('timber', pipe(Array.from({ length: 13 }, (_, i) => { const x = mix(-3.4, 3.4, i / 12); return [x, HIGH + .06, back(Math.abs(x)) - .05]; }), .055, VARNISH, 6)); b.add('gel', sheet([Array.from({ length: 13 }, (_, i) => { const x = mix(-3.45, 3.45, i / 12); return [x, HIGH, face(x, HIGH) - .02]; }), Array.from({ length: 13 }, (_, i) => { const x = mix(-3.45, 3.45, i / 12); return [x, HIGH, face(x, HIGH) - .3]; })], W), sheet([[[-3.45, MAIN, 34.35], [3.45, MAIN, 34.35]], [[-3.45, HIGH, 34.35], [3.45, HIGH, 34.35]]], W, true));
  b.add('cloth', mirror(put(box(1.0, .3, .06, 0xe6dfd0), { at: [1.45, HIGH - .16, face(1.45, HIGH - .16) + .0], rot: [tilt, 0, 0] }))); sofa(b, [0, MAIN, 34], 3.6, .85, { hex: 0xefeade, pillows: 0x8d97a3 }); table(b, [0, MAIN, 32.5], 1.5, .85, { high: .5 }); for (const s of [-1, 1]) sofa(b, [s * 1.75, MAIN, 32.6], 1.9, .8, { turn: -s * Math.PI / 2, hex: 0xefeade, pillows: 0x8d97a3 });
  for (const s of [-1, 1]) { b.add('chrome', pipe([[s * 3.42, 1.7, 37.5], [s * 3.42, 3.7, 35], [s * 3.42, 4.0, 34.4]], .024, STEEL, 6), pipe([[s * 4.52, 1.7, 37.3], [s * 4.52, 3.8, 34.8], [s * 4.52, 4.05, 34.2]], .024, STEEL, 6)); bollard(b, [s * 4.9, .8, 37.75], .8); eyelet(b, [s * 5.05, 1.32, face(5.05, 1.32) + .42], [0, .6, .8], .14); eyelet(b, [s * 5.1, 3.3, face(5.1, 3.3) + .4], [0, .6, .8], .12); b.add('glow', Array.from({ length: 5 }, (_, i) => cyl(.035, .035, .02, 0xffdca6, 8, s * 3.47, 1.4 + i * .42, 37 - i * .52, 0, 0, Math.PI / 2))); }
  b.add('gel', put(hoop(.3, .075, 0xd8552e, 18, 6), { at: [-5.62, 1.12, 37.35], rot: [-.5, 0, 0] })); ensign(b, [0, HIGH + .1, 35.3], { kind: 'red', long: 1.7, staff: 2.5, lean: .45 }); strip(b, [[.4, .58, 39.24], [3.4, .58, 38.74]], .01, 0x9fd8f0);
  const path = T => T.map(p => [p[0], 3.96, p[1]]); rail(b, path([[5.7, 24], [5.72, 28], [5.7, 31], [5.55, 32.6], [5.2, 33.3], [4.6, 33.6]]), { h: .22, gap: 1.5, wires: 0, wood: true }); b.add('chrome', mirror(pipe([[4.45, 4.1, 33.6], [4.45, 3, 33.6]], .02, STEEL, 5)));
}
