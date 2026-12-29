import { Boat, pad } from '../port/boats/boat.js';
import { lines, shell, deck, bulwark, strake, inlay } from '../port/boats/hull.js';
import { house, parapet, plan } from '../port/boats/house.js';
import { bollard, dining, loungers, sternrail, tender } from '../port/boats/ship.js';
import { aerial, cleat, edge, ensign, horn, name, rail, searchlight, sofa, stairs, strip, table, STEEL, TEAK } from '../port/boats/outfit.js';
import { pipe } from '../port/boats/lines.js';
import { bars, bench, block, buoy, column, gate, handrail, openings, planks, platformgear, radarbar, radome, ribbon, seam, sheerOf, skin, spa, sprung, tier, toplight } from '../port/boats/maker_kit.js';

const L = 57.7, B = 10.6, W = 0xf3f2ee, GLASS = 0x14191d, SHADE = 0x3a3f45;
const PLATFORM = .78, MAIN = 2.42, UPPER = 5.26, SUN = 7.98, FORE = 3.95;
export const meta = {
  id: 'yacht_57', name: 'Four-deck yacht, 58 m',
  about: 'Thirteen people work on board so that twelve may rest: on a large yacht the crew is always the bigger half.',
  kind: 'boat', tints: ['#f4f3ef', '#141f34', '#f4f3ef', '#51585f', '#f4f3ef', '#15191f'],
  hull: { length: L, beam: B, draught: 3.35, height: 18.1, deck: 0.78, stern: [0, 0.78, 28.6], cleats: [[-4.7, 2.76, 24.76], [4.7, 2.76, 24.76], [-2.41, 4.41, -25.66], [2.41, 4.41, -25.66]], fenders: [[-5.08, 2.76, 20.5], [5.08, 2.76, 20.5], [-5.17, 2.76, 14], [5.17, 2.76, 14], [-5.22, 3.13, 7.5], [5.22, 3.13, 7.5], [-5.26, 4.28, 1], [5.26, 4.28, 1], [-5.18, 4.45, -5.5], [5.18, 4.45, -5.5]] },
};
const FORM = { z0: -28.85, z1: 28.6, bow: [[-1, 8], [0, 6.2], [1.6, 4.1], [3.5, 1.15], [4.25, .08], [4.7, 0]], aft: 0, fore: .4 };
export function build(k, detail) {
  const b = new Boat(detail), sheer = sheerOf(FORM, [[-28.84, 4.51], [-28.29, 4.64], [-25.71, 4.86], [-22.74, 5.06], [-15.05, 5.33], [-13.21, 5.56], [-11.63, 6.05], [-9.84, 6.1], [0.13, 6.1], [0.35, 5.28], [4.1, 5.26], [4.2, 4.27], [4.22, 3.47], [8.02, 2.98], [11.49, 2.73], [26.27, 2.73], [26.77, 2.43], [27.11, 2.11], [27.61, 1.49], [28.06, 1.14], [28.75, 0.79]]);
  const h = lines({ ...FORM, beam: B, sheer, full: 5, deck: { widest: .42, entry: 2, blunt: 2.15, stern: .945 }, water: { widest: .56, entry: 1.45, stern: .92 }, flare: [[0, 1.5], [.3, 1.15], [.6, .7], [1, .6]], narrow: .93, depth: .8, bilge: 2.2, stem: .1, stations: 60, farStations: 22, breaks: b.far ? sheer.slice(-14).map(p => p[0]) : sheer.map(p => p[0]) }, b.far), S = h.sheerTrue;
  shell(b, h, { waist: 2.6, slot: 'hull', side: 0xffffff, boot: [.02, .26], bootHex: 0x15181c, bottom: 0x23282d, transom: 'flat' });
  strake(b, h, { y: .34, r: [.014, .16], slot: 'gel', hex: W }); strake(b, h, { y: .46, r: [.022, .07], slot: 'gel', hex: 0x15181c });
  strake(b, h, { t0: h.tAt(-2.3, 1.7), t1: h.tAt(27.21, 1.9), y: t => 1.72 + .3 * Math.max(0, t - .5), r: [.13, .24], slot: 'hull', hex: 0xffffff, n: b.far ? 6 : 26 });
  const zt = (z, y) => h.tAt(z, y);
  const deckFore = t => Math.min(FORE, S(t) - .02);
  deck(b, h, { t0: 0, t1: zt(-25.6, 4.6), y: t => S(t) - .1, inset: .1, slot: 'gel', hex: W });
  deck(b, h, { t0: zt(-25.6, 4), t1: zt(-14.7, 4), y: deckFore, inset: .5, edge: .12 }); deck(b, h, { t0: zt(-14.8, 5.2), t1: zt(-5, 5.2), y: t => Math.min(S(t) - .12, 5.35), inset: .12, slot: 'gel', hex: W });
  bulwark(b, h, { t0: zt(-25.6, 4), t1: zt(-14.7, 4), y: deckFore, thick: .5, hex: W, cap: 'gel', capHex: W, capWide: 0, capHigh: .03 }); b.add('gel', k.box(h.halfAt(zt(-25.6, 4), 4) * 2 - .9, .72, .1, W, 0, 4.25, -25.6), k.box(h.halfAt(zt(-14.75, 4), 4) * 2 - .9, 1.35, .1, W, 0, 4.65, -14.75));
  b.near('teak', () => k.box(1.3, .03, 1.9, TEAK, 0, 5.42, -13.8)); stairs(b, [0, FORE, -15.9], 1.2, 1.15, 1.42, { turn: Math.PI, n: 6 }); handrail(b, [.68, FORE, -15.9], [.68, 5.4, -14.8], { h: .9 });
  deck(b, h, { t0: zt(1, 5), t1: zt(23.75, 2.4), y: t => MAIN, inset: .24, edge: .1 }); bulwark(b, h, { t0: zt(4, 3.6), t1: zt(26.57, 2.6), y: MAIN, thick: .24, hex: W, cap: 'gel', capHex: W, capWide: 0, capHigh: .03 });
  // stern
  deck(b, h, { t0: zt(22.5, .8), t1: 1, y: t => Math.min(PLATFORM, S(t) - .01), inset: .14, edge: .02 });
  block(b, [[23.39, 0.74], [23.39, 2.73], [26.27, 2.73], [26.57, 2.58], [26.92, 2.13], [27.26, 1.74], [27.66, 1.39], [27.96, 1.24], [27.96, 0.74]], 3.45, 4.66, { hex: W, soft: .1 });
  const at = gate(b, { half: 2.42, y0: PLATFORM, z0: 26.35, y1: 3.12, z1: 23.9, hex: W, side: 1.4, lights: [[-1.02, .6, .92, .5], [1.02, .6, .92, .5]] }); name(b, at(0, .25, .03), 'HORIZÓ', { w: 2.3, h: .72, tilt: -Math.atan2(26.35 - 23.9, 3.12 - PLATFORM), sub: 'VALLETTA', colour: '#6f767b', font: "italic 700 78px Georgia, serif", space: '8px' });
  for (const s of [-1, 1]) stairs(b, [s * 2.93, PLATFORM, 26.4], .98, 2.6, MAIN - PLATFORM, { n: 8, hex: W });
  handrail(b, [3.4, PLATFORM, 26.4], [3.4, MAIN, 23.8]); handrail(b, [2.48, PLATFORM + .1, 26.2], [2.48, MAIN + .5, 23.9], { h: .8 });
  b.near('chrome', () => [-1, 1].map(s => k.put(k.cyl(.17, .17, .1, STEEL, 16), { at: [s * 4.3, 1.45, 27.86 + .0], rot: [1.2, 0, 0] }))); b.near('pane', () => [-1, 1].map(s => k.put(k.cyl(.11, .11, .11, 0x0b0d0f, 14), { at: [s * 4.3, 1.45, 27.86 + .01], rot: [1.2, 0, 0] })));
  b.near('gel', () => Array.from({ length: 34 }, (_, i) => k.box(.012, .004, i % 33 ? 1.75 : 1.7, 0x4a3b2a, -4.6 + i * .28, PLATFORM + .014, 27.6))); b.fine('chrome', () => [-1.7, 1.7].map(x => k.box(.5, .02, .12, STEEL, x, PLATFORM + .02, 28.5)));
  platformgear(b, { y: PLATFORM, z: 28.62, half: 4.6 }); sprung(b, h, { z0: 14.8, z1: 23.6, y: MAIN, inset: .36, rows: 40 });
  strip(b, [[-4.4, .5, 28.64], [4.4, .5, 28.64]], .02, 0x8fd8e6, false); for (const s of [-1, 1]) { cleat(b, [s * 4.4, PLATFORM + .02, 28.2], 0, 1.6); cleat(b, [s * 1.7, PLATFORM + .02, 28.35], Math.PI / 2, 1.4); for (const z of [22.4, 24.6]) bollard(b, [s * 4.35, MAIN, z], 1.1); }
  rail(b, edge(h, zt(7.87, 2.8), zt(26.17, 2.72), t => S(t) + .02, .12, 20), { h: .42, gap: 2.05, wires: 1 }); rail(b, [[4.78, 2.74, 26.1], [4.4, 2.74, 26.25], [3.5, 2.74, 26.2]], { h: .42, gap: 1.1, wires: 1 }); rail(b, [[2.4, 3.13, 23.95], [0, 3.13, 24.05]], { h: .35, gap: 1.2, wires: 0 });
  // main deck house and lounge
  const mainSide = skin([[2.5, 4.55], [5, 4.35], [9, 4.05], [20, 3.95]]);
  ribbon(b, mainSide, { z0: 3.3, z1: 19.67, low: MAIN, high: 4.61, thick: .1, slot: 'pane', hex: GLASS, n: b.far ? 3 : 14 }); bars(b, mainSide, [10.1, 11.98, 13.72, 15.46, 17.34], MAIN, 4.56, { wide: .1 });
  b.add('pane', k.box(7.9, 2.15, .06, GLASS, 0, MAIN + 1.07, 19.62)); b.near('gel', () => [-2.6, -1.2, 1.2, 2.6].map(x => k.box(.09, 2.15, .08, SHADE, x, MAIN + 1.07, 19.67)));
  buoy(b, [4.06, 3.15, 11.2]);
  const u = plan({ front: 15, back: 23.2, half: 2.2, nose: .1, square: 20, corner: .7 }); bench(b, u, MAIN, .72, 1, { hex: 0xe9e4d8, inset: 0 }); table(b, [0, MAIN, 21], 1.7, 1, { high: .5 }); for (const s of [-1, 1]) sofa(b, [s * 2.3, MAIN, 18.4], .95, .9, { turn: s * .5 + Math.PI, hex: 0xe9e4d8 });
  // upper deck
  const tray = { front: 3.95, back: 22.55, half: 5.08, aft: 4.75, nose: .1, square: 20, corner: 1.1, tail: .55 };
  tier(b, tray, [[.62, 4.54], [.12, 4.81, true], [0, 5.11], [0, 5.23, true], [.2, UPPER]], { hex: W, top: false, lights: 1.7 }); planks(b, tray, UPPER - .01, { inset: .3 }); planks(b, { front: -9.6, back: 4, half: 5.0, nose: 5, square: 2.4 }, 5.2, { inset: .1 });
  sternrail(b, tray, UPPER, { from: .37, inset: .16, h: .86, wires: 3, gap: 2.3 });
  const upperSide = skin([[-2, 4.45], [4, 4.3], [20, 4.1]]);
  ribbon(b, upperSide, { z0: -3.29, z1: 14.81, low: UPPER, high: 7.29, thick: .1, slot: 'pane', hex: GLASS, n: b.far ? 3 : 14 }); bars(b, upperSide, [4.25, 6.53, 9.11, 10.4, 12.08, 13.67], UPPER, 7.24, { wide: .1 }); b.add('pane', k.box(8.2, 2, .06, GLASS, 0, UPPER + 1, 14.76)); b.near('gel', () => [-2.7, -1.3, 1.3, 2.7].map(x => k.box(.09, 2, .08, SHADE, x, UPPER + 1, 14.81)));
  for (const s of [-1, 1]) b.add('gel', k.box(.5, 1.05, 2.7, W, s * 3.85, UPPER + .52, 16.35));
  dining(b, [0, UPPER, 16.6], 2.4, 1.5, 0x3a4148); const pu = plan({ ...tray, half: 3.9, aft: 3.9, back: 22.55 - .85, corner: 1.4, tail: 1.1 }); bench(b, pu, UPPER, .9, .985, { hex: 0xe9e4d8, inset: 0, back: .5 });
  b.add('gel', k.mirror([[[4.15, 7.19, 18.14], [4.18, 6.5, 18.33], [4.14, UPPER, 18.78]], [[3.6, 4.56, 21.31], [3.65, 3.5, 21.51], [3.62, MAIN, 21.91]]].map(p => pipe(p, v => .3 - .1 * v, W, b.far ? 4 : 12))));
  // side plates and the arch of the sun deck
  const plate = skin([[-6.5, 5.12], [-3, 5.24], [1, 5.18], [6, 5.0], [14, 4.86], [19.4, 4.5]]);
  ribbon(b, plate, { z0: -4.48, z1: 19.3, low: [[-4.48, 5.98], [-0.42, 6], [0.48, 6.03], [2.06, 6.4], [4.05, 6.72], [7.52, 7.09], [10, 7.17], [14.96, 7.19], [17.69, 7.24], [18.73, 7.54], [19.3, 7.84]], high: [[-4.48, 6.01], [-2.4, 6.1], [0.08, 6.75], [2.06, 7.14], [5.04, 7.61], [7.52, 7.94], [10, 8.11], [13.47, 8.13], [16.95, 8.04], [19.3, 7.9]], thick: .3, plump: .05, step: .6 });
  bridge(b, k); sundeck(b, k); mast(b, k);
  // topsides
  const win = { z0: -10.39, z1: 0.08, low: [[-10.39, 3.17], [-8.35, 3.05], [-5.13, 2.98], [-1.9, 3.03], [0.08, 3.13]], high: [[-10.39, 3.89], [-8.35, 4.02], [-5.13, 4.07], [-1.9, 4.04], [0.08, 3.94]] }; inlay(b, h, { ...win, round: .55, frame: .05, frameHex: 0x2a2e32, frameSlot: 'gel', n: b.far ? 4 : 14 }); bars(b, h, [-8.35, -7.51, -5.18, -3.44, -2.55], 3.05, 3.99, { wide: .16, hex: SHADE });
  openings(b, h, [643.5, 693, 743, 821].map(p => [+(29.842 - p / 20.16).toFixed(2), 1.02, .52, .5]), { frame: .035 }); openings(b, h, [[-15.23, 2.33, .52, .5]], { frame: .035 });
  openings(b, h, [[10.37, 1.07, 1.14, .64], [4.54, 1.02, 1.18, .64]], { frame: .05, bars: 1 }); openings(b, h, [[7.5, 1.04, 1.75, .64], [1.57, 1.02, 1.85, .64]], { frame: .05, bars: 2 });
  const slot = { hex: 0x24282c, round: .4, small: 9 }; for (const [a, c, y] of [[78, 86, 395.5], [90, 109, 395.5], [111, 117, 395.5], [144, 152, 396], [155, 175, 396], [177, 186, 396], [395, 403, 399], [406, 427, 399], [429, 437, 399], [465, 473, 400], [476, 496, 400], [499, 508, 400], [617, 626, 341], [629, 651, 341], [654, 663, 341], [691, 700, 341], [703, 724, 341], [727, 737, 341]]) openings(b, h, [[+(29.842 - (a + c) / 40.32).toFixed(2), +((443 - y) / 20.16).toFixed(2), +((c - a) / 20.16).toFixed(2), .14]], slot);
  openings(b, h, [[-16.34, 3.87, 2.3, .2], [-19.51, 3.87, 2.5, .2], [-22.64, 3.87, 2.2, .2]], { hex: 0xd3d7da, slot: 'chrome', round: .5, small: 9 }); openings(b, h, [[23.29, 2.46, .34, .26], [7.52, 2.28, .34, .26], [-14.16, 3.97, .36, .28], [-25.02, 3.97, .4, .3]], { frame: .07, small: 9 });
  seam(b, h, -7.51, -2.55, 1.93, 4.46); seam(b, h, 0.82, 4.1, 4.27, 5.21);
  inlay(b, h, { z0: -21.3, z1: -19.66, low: .05, high: 2.08, round: .06, lean: .1, slot: 'metal', hex: 0x2b2f33, frame: .05 }); openings(b, h, [[-20.51, 1.84, 1.1, .4]], { hex: 0x9aa0a4, slot: 'chrome', round: .1, small: 9, off: .05 });
  for (const s of [-1, 1]) { const p = h.at(zt(-2, 5.55), 5.55); name(b, [s * (p[0] + .06), 5.55, -2], 'HORIZÓ', { w: 2.5, h: .46, turn: s * Math.PI / 2, colour: '#8d9499', font: "italic 700 78px Georgia, serif", space: '8px' }); }
  foredeck(b, k, h); ensign(b, [0, UPPER, 22.4], { kind: 'malta', long: 1.7, staff: 2.7, lean: .42 });
  return b.done();
}
function bridge(b, k) {
  const wall = { front: -10.44, back: -2.65, half: 4.1, aft: 4.4, nose: 2.6, square: 3.2, corner: .1 };
  house(b, { y0: 5.2, y1: 7.42, low: wall, high: { ...wall, front: -10.24 }, hex: W, bands: [{ from: 6.02, to: 7.36, start: 0, end: .92, posts: [.05, .13, .2, .27, .4, .52, .7], post: .012, hex: GLASS }] });
  const guard = { front: -12.75, back: -3, half: 5.02, nose: 4.6, square: 2.7, corner: .1 };
  parapet(b, guard, 5.2, .9, { end: .5, thick: .16, hex: W }); sternrail(b, guard, 6.1, { from: 0, to: .36, inset: .08, h: .22, wires: 0, gap: 1.6 });
  const roof = { front: -12.35, back: 2.16, half: 5.34, aft: 5.1, nose: 5.2, square: 2.5, corner: .1 }, in_ = (nose, side) => ({ front: roof.front + nose, half: 5.34 - side, aft: 5.1 - side, nose: 5.2 - side * .9 });
  tier(b, roof, [[.9, 7.37], [.06, 7.32], [0, 7.42], [.05, 7.51], [0, 7.74, false, in_(.9, .5)], [0, 8.23, false, in_(2.6, 1.15)], [0, 8.66, false, in_(4.4, 1.75)], [0, 8.8, false, in_(5.0, 1.93)]], { hex: W, top: false, lights: 1.8, end: .92 });
}
function sundeck(b, k) {
  const base = { front: -4, back: 19.3, half: 4.98, aft: 4.42, nose: .3, square: 12, corner: 1.3, tail: .6 }, rise = [[11.39, 8.8], [12.38, 8.78], [12.48, 7.98]];
  tier(b, base, [[.55, 7.19], [.1, 7.49, true], [0, [[-0.91, 7.09], [2.06, 7.12], [5.04, 7.59], [7.52, 7.91], [10, 8.09], [13.47, 8.11], [19.3, 7.89]]], [.28, [[-0.91, 8.09], [5.04, 8.09], [10, 8.13], [13.47, 8.13], [19.3, 7.92]]], [[[11.39, 1.12], [12.48, .34]], rise], [[[11.39, 1.24], [12.48, .4]], rise]], { hex: W, top: { slot: 'gel', after: 12 }, lights: 1.8, start: .36 });
  planks(b, { ...base, front: 12.3, half: 4.4, aft: 4.1 }, SUN + .02); sternrail(b, { ...base, front: 12.4, half: 4.75, aft: 4.3 }, SUN, { from: .36, inset: .12, h: .95, wires: 3, gap: 1.3 });
  loungers(b, [0, SUN + .02, 17.4], 4, 1.5, 0xf0ede4);
  const well = { front: -6.9, back: 4.5, half: 3.4, nose: 3.6, square: 2.2, corner: .1 };
  planks(b, well, SUN + .02); parapet(b, well, SUN, .86, { end: .74, thick: .14, hex: W, cap: { slot: 'timber', hex: 0xa06a3c } }); spa(b, [0, SUN, -2.0], 1.35, 1.15, { high: .8, rim: .5, square: 4 }); b.near('cloth', () => pad(3.6, .16, 2.2, 0xf0ede4, 0, SUN + .7, -4.6, { soft: .06 })); b.near('gel', () => pad(3.9, .7, 2.5, W, 0, SUN, -4.6, { soft: .2 }));
  b.near('chrome', () => pipe([[1.0, SUN + .8, -1.2], [1.0, SUN + 2.1, -1.4], [1.0, SUN + 2.2, -1.8], [1.0, SUN + 1.9, -2.4]], .03, STEEL, 6));
  const wall = { front: 1.9, back: 11.98, half: 3.62, nose: 2.6, square: 2.6, corner: .12 };
  house(b, { y0: SUN, y1: 10.4, low: wall, high: { ...wall, front: 2.3 }, hex: W, bands: [{ from: 8.85, to: 10.17, start: 0, end: .905, posts: [.1, .22, .5, .68, .86], post: .012, hex: GLASS }] });
  const top = { front: 0.92, back: 14.24, half: 3.72, aft: 3.5, nose: 3.2, square: 2.3, corner: .7 };
  tier(b, top, [[.5, 10.22], [.05, 10.34], [0, [[0.92, 10.29], [2.06, 10.34], [7.52, 10.66], [14.24, 10.96]]], [.35, [[0.92, 10.37], [2.06, 10.47], [8.02, 10.86], [14.24, 11.01]]]], { hex: W, top: { hex: W }, lights: 1.8 });
  ribbon(b, skin([[1, 4.25], [6, 3.98], [14.3, 3.62]]), { z0: 1.02, z1: 14.27, low: [[1.02, 8.65], [3.3, 8.73], [4.05, 8.98], [6.03, 9.6], [8.02, 9.97], [10, 10.12], [11.98, 10.17], [13.08, 10.32], [13.72, 10.62], [14.27, 10.97]], high: [[1.02, 8.69], [3.06, 9.5], [5.04, 10.22], [7.02, 10.71], [9.01, 10.94], [11.49, 10.99], [14.27, 11.04]], thick: .4, plump: .08, step: .45 });
  b.near('pane', () => [-2.35, -1.05, .85, 2.2].map((x, i) => k.box([1.15, 1.15, 2.2, 1.0][i] * .94, 1.95, .05, GLASS, x + (i === 2 ? -.35 : 0), SUN + 1.05, 12.01))); aerial(b, [3.95, 8.6, -1.2], 9.5, 0); aerial(b, [-3.95, 8.6, -1.2], 9.5, 0);
}
function mast(b, k) {
  const Y = 10.95;
  column(b, [[Y, 7.62, 1.15, 2.1], [11.81, 7.77, .8, 1.5], [12.2, 7.92, .56, .95], [12.8, 7.97, .46, .8], [14.04, 7.99, .42, .72], [15.03, 8.02, .4, .55]], { hex: W });
  if (!b.far) { for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.add('gel', k.put(k.box(.75, .05, .3, 0x3a3f45), { at: [s * .62, Y + .15 + i * .17, 9.11 + i * .035], rot: [.4, 0, 0] })); b.add('gel', k.put(k.box(1.9, 1.7, .5, 0x23272b), { at: [0, Y + .8, 8.71], rot: [-.17, 0, 0] })); }
  const wing = (front, back, half, y, o = {}) => tier(b, { front, back, half, nose: (back - front) * .3, square: 2.6, corner: .3 }, [[.25, y - .16], [0, y - .04], [.04, y + .04]], { hex: W, ...o });
  wing(4.54, 10.1, 1.32, 12.55); wing(5.93, 7.42, .5, 13.69); wing(6.78, 9.7, 1.3, 15.15);
  radarbar(b, [0, 12.5, 4.94], 3.2, 1.2, { drum: .3 }); radarbar(b, [0, 13.69, 6.43], 1.9, 1.35, { drum: .2 }); radome(b, [0, 15.18, 7.17], .42, { skirt: .9 });
  b.add('gel', k.mirror(pipe([[1.0, 15.18, 9.01], [.95, 15.92, 8.91], [.7, 16.17, 8.81], [0, 16.2, 8.81]], .09, W, b.far ? 3 : 8)), k.rod([0, 16.17, 8.81], [0, 17.16, 8.81], .05, W, .03, 6), k.box(1.1, .06, .06, W, 0, 17.01, 8.81)); toplight(b, [0, 17.21, 8.81]);
  for (const s of [-1, 1]) { radome(b, [s * 2.4, Y + .05, 12.38], .66, { skirt: 1.05, foot: .15 }); radome(b, [s * 2.4, Y + .05, 9.7], s > 0 ? .66 : .5, { skirt: 1.05, foot: .15 }); aerial(b, [s * .9, 15.18, 9.31], 2.2); aerial(b, [s * 2.9, 10.96, 4.05], 1.1); } horn(b, [.3, 12.65, 4.64]); searchlight(b, [0, 10.45, 2.06]);
}
function foredeck(b, k, h) {
  tender(b, [-2.35, FORE + .75, -17.9], 0, 6.2, { hex: 0xf0f0ec, collar: 0xe4e2da }); b.near('gel', () => [k.box(1.5, .7, .2, W, -2.35, FORE + .35, -19.6), k.box(1.5, .7, .2, W, -2.35, FORE + .35, -16.4), pad(1.5, .5, 2.4, 0x26292d, -2.35, FORE + 1.35, -17.6, { soft: .18 })]);
  b.near('gel', () => [k.box(.12, .5, 4.2, W, 2.0, FORE + .3, -17.8), k.box(.12, .5, 4.2, W, 3.2, FORE + .3, -17.8), k.box(1.4, .1, .12, W, 2.6, FORE + .5, -16.6), k.box(1.4, .1, .12, W, 2.6, FORE + .5, -19)]);
  if (!b.far) for (const s of [-1, 1]) { b.add('gel', pad(1.0, .5, 2.6, W, s * .75, FORE, -21.6, { soft: .12 })); b.add('chrome', k.cyl(.26, .32, .5, STEEL, 16, s * .75, FORE + .72, -21.9), k.cyl(.36, .36, .07, STEEL, 16, s * .75, FORE + 1, -21.9)); b.add('metal', k.rod([s * .75, FORE + .3, -22.4], [s * .5, FORE + .2, -25.3], .06, 0x8b9093, .06, 5)); for (const z of [-20.6, -23.2, -24.9]) bollard(b, [s * (h.halfAt(h.tAt(z, 4), 4) - .95), FORE, z], 1.2); }
  b.add('gel', column.call(null, b, [[FORE, -15.6, .34, .34], [FORE + 1.5, -15.6, .3, .3], [FORE + 2.0, -15.6, .26, .26]]) ?? k.box(.01, .01, .01, W)); searchlight(b, [0, FORE + 2, -15.6]); b.add('gel', k.rod([0, 4.6, -28.1], [0, 6.3, -28.15], b.far ? .05 : .03, W, .02, 5));
}
