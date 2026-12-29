import { Boat, pad } from '../port/boats/boat.js';
import { lines, shell, deck, bulwark, strake, inlay } from '../port/boats/hull.js';
import { house, plan } from '../port/boats/house.js';
import { bollard, sternrail } from '../port/boats/ship.js';
import { aerial, cleat, edge, ensign, horn, name, rail, searchlight, sofa, stairs, strip, sunpad, table, STEEL, TEAK } from '../port/boats/outfit.js';
import { bars, bench, column, openings, planks, platformgear, radarbar, radome, ribbon, seam, sheerOf, skin, spa, sprung, tier, toplight } from '../port/boats/maker_kit.js';

const L = 40.8, B = 8.5, W = 0xeceae4, DARK = 0x34393f, GLASS = 0x14191d;
const PLATFORM = .97, MAIN = 1.42, UPPER = 4.52, SUN = 7.12;
export const meta = {
  id: 'yacht_40', name: 'Tri-deck yacht, 41 m',
  about: 'The bulwarks beside the bathing deck fold down into terraces over the water when she lies at anchor.',
  kind: 'boat', tints: ['#c9c2b4', '#f1f0ec', '#b4b8ba', '#f1f0ec', '#5f676d', '#d8d3c8'],
  hull: { length: L, beam: B, draught: 2.14, height: 15.4, deck: 0.97, stern: [0, 0.95, 20.29], cleats: [[-3.65, 1.4, 19.08], [3.65, 1.4, 19.08], [-1.49, 4.17, -16.95], [1.49, 4.17, -16.95]], fenders: [[-4.26, 2.7, 13], [4.26, 2.7, 13], [-4.16, 3.79, 7.5], [4.16, 3.79, 7.5], [-4.16, 3.78, 2], [4.16, 3.78, 2], [-4.12, 3.8, -3.5], [4.12, 3.8, -3.5], [-3.52, 3.68, -9], [3.52, 3.68, -9]] },
};
const FORM = { z0: -20.39, z1: 20.05, bow: [[-1, 1.5], [.06, .81], [2.07, .2], [4.47, 0]], aft: 0, fore: .3 };
export function build(k, detail) {
  const b = new Boat(detail), sheer = sheerOf(FORM, [[-20.39, 4.74], [-18.71, 4.86], [-16.09, 4.9], [-9.11, 4.84], [0.44, 4.73], [0.49, 3.99], [2.76, 2.5], [8.7, 2.5], [9.05, 2.94], [9.31, 3.02], [10.97, 2.81], [13.59, 2.61], [15.77, 2.58], [16.38, 2.46], [17.08, 2.07], [17.95, 1.38], [19.61, 1.36], [19.91, 1.2], [20.08, 0.94]]);
  const h = lines({ ...FORM, beam: B, sheer, full: 4.6, deck: { widest: .5, entry: 2.3, blunt: 1.28, stern: .965 }, water: { widest: .6, entry: 1.5, stern: .93 }, flare: [[0, 1.2], [.3, .9], [.6, .6], [1, .5]], narrow: .94, depth: .7, bilge: 2.1, stem: .07, stations: 56, farStations: 7, breaks: b.far ? sheer.slice(4).map(p => p[0]) : sheer.map(p => p[0]) }, b.far), S = h.sheerTrue, t = (z, y) => h.tAt(z, y);
  shell(b, h, { waist: 2.3, slot: 'hull', side: 0xffffff, boot: [.1, .28], bootHex: 0x15181c, bottom: 0x23282d, transom: .15 }); strake(b, h, { y: .06, r: [.012, .07], slot: 'gel', hex: W, n: b.far ? 6 : undefined });
  strake(b, h, { t0: t(-19.58, 2), t1: t(7.13, 1.6), y: q => h.zAt(q, 1.8) * -.0195 + 1.72, r: [.035, .04], slot: 'hull', hex: 0xffffff, n: b.far ? 6 : undefined });
  strake(b, h, { t0: 0, t1: t(0.49, 4.35), y: 4.36, r: [.012, .05], slot: 'gel', hex: 0x4a4d50, n: b.far ? 6 : undefined });
  const fore = q => S(q) - .72; deck(b, h, { t0: .004, t1: t(-6, 4.4), y: fore, inset: .16, edge: .1 }); deck(b, h, { t0: t(-6.1, 4.4), t1: t(1, 4.4), y: 4.4, inset: .1, slot: 'gel', hex: W }); bulwark(b, h, { t0: 0, t1: t(-6, 4.4), y: fore, thick: .24, hex: W, cap: 'gel', capHex: W, capWide: 0, capHigh: .03 });
  deck(b, h, { t0: t(0, 2), t1: t(16.6, 1.6), y: MAIN, inset: .2, edge: .08 }); deck(b, h, { t0: t(16.5, 1), t1: 1, y: PLATFORM, inset: .12, edge: .04 }); bulwark(b, h, { t0: t(3.2, 2.4), t1: 1, y: q => q < t(16.6, 1.5) ? MAIN : PLATFORM, thick: .3, hex: W, cap: 'gel', capHex: W, capWide: 0, capHigh: .03 }); b.add('gel', k.box(7.7, MAIN - PLATFORM, .08, W, 0, (MAIN + PLATFORM) / 2, 16.62));
  // broad rubber edge of the bathing platform
  strake(b, h, { t0: t(9.75, .8), t1: 1, y: 0.77, r: [.24, .37], slot: 'gel', hex: W, n: b.far ? 5 : 16 });
  tier(b, { front: 19.2, back: 20.39, half: 4.33, aft: 4.05, nose: .1, square: 20, corner: .7, tail: .6 }, [[.12, 0.57], [0, 0.67], [0, 0.88], [.1, 0.95, true]], { hex: W, top: false, under: { hex: 0x3a3f44 }, start: .5 }); planks(b, { front: 16.7, back: 20.2, half: 3.85, nose: .1, square: 20, corner: .5 }, PLATFORM);
  strip(b, [[-3.8, .55, 20.24], [3.8, .55, 20.24]], .02, 0x8fd8e6, false); b.near('chrome', () => k.box(5.2, .03, .06, STEEL, 0, 0.78, 20.41));
  platformgear(b, { y: PLATFORM, z: 20.2, half: 3.8, long: .9 }); sprung(b, h, { z0: 11.4, z1: 16.5, y: MAIN, inset: .3, rows: 36 });
  terraceDeck(b, k); house_(b, k, h); upper(b, k); sundeck(b, k); mast(b, k); foredeck(b, k, h, fore);
  // glass and plates along the topsides
  const flush = { slot: 'pane', hex: GLASS, inside: false, off: .02 };
  ribbon(b, h, { ...flush, z0: -15.17, z1: 2.61, low: [[-15.17, 3.98], [-14.34, 3.59], [-13.47, 3.33], [-12.42, 3.18], [-10.85, 3.08], [-8.23, 3.02], [-4.39, 2.94], [-3.87, 2.88], [-3.43, 2.71], [-2.82, 2.57], [-2.12, 2.51], [-0.38, 2.5], [2.61, 2.49]], high: [[-15.17, 3.99], [0.39, 3.93], [0.58, 3.84], [2.61, 2.5]], n: b.far ? 9 : 34 });
  ribbon(b, h, { ...flush, z0: -9.98, z1: -6.4, low: [[-9.98, 2.91], [-9.46, 2.61], [-8.76, 2.46], [-7.8, 2.41], [-7.1, 2.53], [-6.4, 2.87]], high: [[-9.98, 2.94], [-6.4, 2.88]], n: b.far ? 4 : 14 }); bars(b, h, [-3, -6.23, -9.46, -12.6], 3.07, 3.9, { wide: .05, off: .035 });
  const side = skin(4.13), frame = { thick: .16, hex: 0xffffff, slot: 'hull', step: .4 };
  ribbon(b, side, { ...frame, z0: 0.44, z1: 9.31, low: [[0.44, 3.87], [5.73, 3.88], [6.6, 3.75], [7.48, 3.53], [8.17, 3.27], [8.79, 2.94], [9.31, 2.85]], high: [[0.44, 3.99], [5.73, 3.97], [7.04, 3.83], [8, 3.6], [8.7, 3.29], [9.31, 3.02]] });
  ribbon(b, skin(4.0), { z0: 6.69, z1: 12.15, low: [[6.69, 3.88], [7.48, 3.64], [8.35, 3.35], [9.22, 2.94], [12.15, 2.94]], high: [[6.69, 3.89], [7.48, 4.06], [8.35, 4.16], [9.75, 4.25], [11.18, 4.25], [11.21, 3.55], [12.15, 2.98]], thick: .08, slot: 'pane', hex: GLASS, n: b.far ? 6 : 24 });
  ribbon(b, side, { ...frame, z0: 0.23, z1: 2.92, low: [[0.23, 3.97], [0.35, 3.97], [2.59, 2.49], [2.92, 2.33]], high: [[0.23, 3.99], [0.63, 3.99], [2.92, 2.49]], step: .15 });
  for (let i = 0; i < (b.far ? 0 : 3); i++) inlay(b, h, { z0: +(8.87 - i * .1).toFixed(2), z1: +(11.71 + i * .1).toFixed(2), low: 2.68 + i * -.1, high: 2.73 - i * .1, round: 0, slot: 'gel', hex: 0x3a3f44, off: .02 });
  openings(b, h, [[2.51, 1.06, 3.73, .6], [-3.38, 1.06, 4.17, .6]], { round: .16, frame: .04, frameHex: 0x30353a, frameSlot: 'gel' }); bars(b, h, [3.46, 2.51, 1.58, -2.33, -3.38, -4.43], 0.81, 1.3, { wide: .05, off: .035 });
  openings(b, h, [4425, 4483, 4629, 4687, 4830, 5033, 5091].map(p => [+(31.043 - p / 114.57).toFixed(2), +((1927 - 1808 + p * .003) / 114.57 + .005).toFixed(2), .37, .37]), { frame: .025, small: .3 });
  openings(b, h, [[2.5, 2.07, 1.12, .24]], { frame: .04, small: 9, round: .3 }); openings(b, h, [[-17.54, 3.99, 2.7, .2]], { slot: 'chrome', hex: 0xc3c7ca, frame: .04, small: 9, round: .3 });
  inlay(b, h, { z0: -18.08, z1: -16.77, low: .08, high: 1.88, round: .05, lean: -.06, slot: 'metal', hex: 0x2b2f33, frame: .05 }); openings(b, h, [[-17.49, 1.5, .95, .5]], { slot: 'chrome', hex: 0x9aa0a4, round: .1, small: 9, off: .05 });
  seam(b, h, 4.55, 7.74, .12, 1.81); seam(b, h, 10.97, 17.86, 1.04, 1.35); inlayFrame(b, h);
  rail(b, edge(h, t(2.24, 2.45), t(8.35, 2.45), q => S(q) + .01, .14, 10), { h: .52, gap: 1, wires: 1 });
  for (const s of [-1, 1]) name(b, [s * 4.2, 4.58, -2.56], 'AURÈLIA', { w: 1.5, h: .24, turn: s * Math.PI / 2, colour: '#4a4d50', font: '500 78px Cabin, sans-serif' });
  name(b, [0, 1.35 + .0, 16.68], 'AURÈLIA', { w: 2.0, h: .34, sub: 'BARCELONA', colour: '#5a5d60', font: '500 78px Cabin, sans-serif' });
  return b.done();
}
function inlayFrame(b, h) { ribbon(b, h, { z0: 13.54, z1: 16.82, low: [[13.54, 2.27], [14.02, 1.98], [14.63, 1.78], [15.51, 1.7], [16.82, 1.68]], high: [[13.54, 2.29], [14.9, 2.23], [15.51, 2.13], [16.2, 1.88], [16.82, 1.69]], inside: false, off: .012, slot: 'hull', hex: 0xe6e6e6, n: b.far ? 3 : 14 }); }
function terraceDeck(b, k) {
  // pool, sun bed, corner sofa and the lockers beside the steps
  b.add('gel', pad(4.3, .5, 2.55, W, 0, PLATFORM, 17.55, { soft: .08 })); b.add('teak', k.box(4.36, .04, .22, TEAK, 0, PLATFORM + .52, 18.74), k.box(.24, .04, 2.6, TEAK, -2.06, PLATFORM + .52, 17.55), k.box(.24, .04, 2.6, TEAK, 2.06, PLATFORM + .52, 17.55)); b.add('water', k.box(3.9, .04, 2.2, 0x4fb3c2, 0, PLATFORM + .5, 17.55)); b.near('clear', () => k.box(3.9, .5, .03, 0x9fd0d6, 0, PLATFORM + .32, 18.86));
  sunpad(b, [0, MAIN, 15.55], 2.6, 1.6, { hex: 0xe4e2dc, high: .5, parts: 2, head: false });
  seat(b, [0, MAIN, 12.35], 2.9, .95, { turn: Math.PI, hex: 0xe0dcd2, base: 0xa57a4c, pillows: 0xb9b46a }); for (const s of [-1, 1]) { seat(b, [s * 1.95, MAIN, 12.9], 2.0, .9, { turn: -s * Math.PI / 2, hex: 0xe0dcd2, base: 0xa57a4c }); b.add('gel', pad(1.2, .95, 2.2, W, s * 3.25, MAIN, 12.6, { soft: .12 })); b.near('teak', () => k.box(.7, .02, 1.5, TEAK, s * 3.25, MAIN + .96, 12.6)); if (!b.far) stairs(b, [s * 3.1, PLATFORM, 17.2], 1.3, .6, MAIN - PLATFORM, { n: 3 }); bollard(b, [s * 3.55, PLATFORM, 18.9], 1); cleat(b, [s * 2.4, PLATFORM + .03, 20.0], Math.PI / 2, 1.2); b.near('chrome', () => k.cyl(.12, .14, .4, STEEL, 12, s * 3.5, PLATFORM + .2, 18.1)); b.near('gel', () => k.box(.5, .02, 1.5, 0x15181c, s * 3.6, PLATFORM + .035, 18.5)); }
  table(b, [0, MAIN, 13.6], 1.2, .7, { high: .4 });
}
function house_(b, k, h) {
  const p = { front: -4, back: 11.1, half: 3.07, nose: .1, square: 20, corner: 3.0, tail: 2.9 };
  house(b, { y0: MAIN, y1: 4.05, low: p, hex: W, bands: [{ from: MAIN + .06, to: 4.0, start: .36, end: .999, posts: [.5, .64, .78, .9, .95], post: .007, hex: GLASS }] });
}
function upper(b, k) {
  const belt = { front: -0.73, back: 13.05, half: 4.14, aft: 4.0, nose: .05, square: 40, corner: 2.0, tail: 1.6 };
  tier(b, belt, [[.75, [[0.48, 3.99], [5.73, 4.01], [9.22, 4.18], [13.05, 4.06]]], [.2, [[0.48, 4.02], [9.22, 4.15], [13.05, 4.12]]], [.02, 4.25], [0, 4.34, true], [0, 4.39, true], [.1, 4.51], [.34, [[0.48, 4.72], [13.05, 4.62]]], [.6, [[0.48, 4.74], [13.05, 4.67]]]], { hex: 0xffffff, slot: 'hull', top: false, under: { slot: 'gel', hex: W }, lights: 1.7, start: .35 });
  planks(b, { ...belt, half: 3.55, aft: 3.4, back: 12.4 }, UPPER); const inner = { ...belt, front: 5.5, half: 3.5, aft: 3.35, back: 12.3, corner: 1.6, tail: 1.3 }; tier(b, inner, [[0, UPPER], [0, 4.69]], { hex: 0xb8946a, slot: 'gel', top: false, under: false, start: .4 }); sternrail(b, inner, 4.69, { from: .4, h: .62, wires: 1, gap: 1.5 });
  bench(b, plan({ ...inner, half: 3.2, aft: 3.1 }), UPPER, .9, .995, { hex: 0xe0dcd2, inset: .15, deep: .9 }); b.near('gel', () => k.cyl(.85, .8, .42, 0x4a4f54, 24, .9, UPPER + .21, 9.2)); seat(b, [-1.6, UPPER, 8.4], 1.1, .9, { turn: 2.6, hex: 0xe0dcd2 });
  // staff for the ensign, a dark blade over the edge
  b.add('gel', k.rod([0, 4.43, 12.36], [0, 5.8, 13.46], .1, DARK, .05, b.far ? 4 : 8)); ensign(b, [0, 5.47, 13.24], { kind: 'italy', long: 1.3, staff: .4, lean: .7 });
  const lounge = { front: -3.6, back: 6.78, half: 3.6, aft: 3.5, nose: .4, square: 12, corner: .1 }, wheel = { front: -9.74, back: -3, half: 2.85, nose: 2.6, square: 2.5, corner: .1 };
  house(b, { y0: 4.4, y1: 6.45, low: lounge, hex: GLASS, slot: 'pane', bands: [] }); house(b, { y0: 4.2, y1: 6.45, low: wheel, hex: W, bands: [{ from: 4.75, to: 6.4, start: 0, end: .92, posts: [.1, .2, .3, .5, .62], post: .008, hex: GLASS }] });
  bars(b, skin(3.6), [3.81, 1.37, -1.25], 4.7, 6.3, { wide: .06 }); b.near('gel', () => Array.from({ length: 9 }, (_, i) => [-1, 1].map(s => k.box(.05, .05, .5, 0x3a3f44, s * 3.62, 4.95 + i * .15, -1.78))));
  ribbon(b, skin(3.62), { z0: 6.73, z1: 8.56, low: 4.58, high: [[6.73, 5.71], [8.56, 4.63]], slot: 'gel', hex: 0x24282c, thick: .12, n: 3 });
}
function sundeck(b, k) {
  const roof = { front: -10.4, back: 9.34, half: 3.82, aft: 3.5, nose: 5.4, square: 2.35, corner: 1.4, tail: 1.1 }, rail_ = { front: -7.7, back: 8.05, half: 2.95, aft: 2.85, nose: 3.2, square: 2.3, corner: 1.1, tail: .9 };
  tier(b, roof, [[1.0, 6.35], [.12, [[-10.4, 6.32], [5.21, 6.34], [6.6, 6.42], [9.34, 6.47]]], [0, [[-10.4, 6.37], [-1.25, 6.42], [9.34, 6.52]]], [0, [[-10.4, 6.43], [-1.25, 6.54], [9.34, 6.64]]], [.35, [[-10.4, 6.49], [-1.25, 6.9], [3.11, 6.87], [7.48, 6.78], [9.34, 6.69]]], [.4, [[-7.8, 7.1], [-4.74, 7.31], [-1.25, 7.35], [3.11, 7.25], [7.91, 7.06], [9.34, 6.96]], false, { ...rail_, front: -7.9, half: 3.4, aft: 3.2, back: 8.6 }], [0, [[-7.8, 7.1], [-4.74, 7.32], [-1.25, 7.37], [3.11, 7.29], [7.91, 7.06]], false, rail_], [.05, SUN, false, rail_]], { hex: 0xffffff, slot: 'hull', top: false, under: { slot: 'gel', hex: W }, lights: 1.6 });
  planks(b, rail_, SUN); const p = plan({ ...rail_, half: 2.88, aft: 2.78, back: 7.98 }), n = b.far ? 8 : 35; rail(b, Array.from({ length: n + 1 }, (_, i) => { const [x, z] = p(i / n); return [x, SUN + .02, z]; }), { h: .58, gap: 1.25, glass: true });
  spa(b, [0, SUN, -4.4], 1.0, 1.0, { high: .62, rim: .28, square: 2 }); b.near('cloth', () => pad(2.8, .2, 1.4, 0xe4e2dc, 0, SUN + .3, -6.3, { soft: .07 })); b.near('gel', () => pad(3, .32, 1.6, W, 0, SUN, -6.3, { soft: .06 }));
  table(b, [0, SUN, 2.0], 1.1, 3.0, { legs: 2 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) seat(b, [s * .95, SUN, .9 + i * .75], .55, .5, { turn: -s * Math.PI / 2, hex: 0xc9bba4, high: .44 }); seat(b, [.6, SUN, 7.0], 3.2, .9, { hex: 0xe0dcd2 }); b.near('gel', () => k.box(1.9, 1, .8, W, 0, SUN + .5, -1.2));
  // dark hardtop on two wings with a window
  const x = skin((z, y) => 3.0 - (y - 7.2) * .12), wing = { thick: .22, hex: DARK };
  ribbon(b, x, { ...wing, z0: -1.25, z1: 3.2, low: 7.15, high: [[-1.25, 7.38], [-0.55, 7.64], [-0.03, 8.05], [0.67, 8.7], [1.02, 8.89], [3.2, 8.92]], step: .25 }); inlay(b, x, { z0: -0.45, z1: 2.5, low: [[-0.45, 7.65], [1.37, 7.67], [1.89, 7.87], [2.5, 8.57]], high: [[-0.45, 7.67], [0.67, 8.58], [2.5, 8.59]], round: .02, frame: .04, frameHex: 0x9aa0a4 }); ribbon(b, x, { ...wing, z0: 3.18, z1: 3.37, low: 7.34, high: 7.57, n: 1 });
  const top = { front: -2.52, back: 6.18, half: 2.9, aft: 2.7, nose: 2.6, square: 2.6, corner: 1.0 };
  tier(b, top, [[.7, 8.84], [.05, 8.86], [0, 8.93], [.5, 9.03], [1.6, 9.16]], { hex: DARK, top: { hex: DARK }, under: { hex: 0xd9d6cf }, lights: 1.3 });
}
function mast(b, k) {
  column(b, [[9.1, 2.72, .38, .5], [10.01, 2.72, .3, .42], [10.54, 2.68, .22, .34], [11.93, 2.66, .17, .26]], { hex: DARK, square: 3.5 });
  const plate = (front, back, half, y) => tier(b, { front, back, half, nose: .3, square: 3, corner: .12 }, [[.08, y - .1], [0, y], [.03, y + .05]], { hex: DARK });
  if (!b.far) plate(2.07, 4.16, .42, 12); if (!b.far) plate(0.41, 2.41, .3, 10.45); radarbar(b, [0, 12.05, 2.4], 2.4, 1.3, { hex: 0xe9e9e6, drum: .2 }); b.near('gel', () => pad(.5, .35, .5, 0xe9e9e6, 0, 9.14, 1.19, { soft: .08 }));
  b.add('gel', k.box(3.6, .14, .34, DARK, 0, 10.05, 3.2), k.mirror(k.rod([1.75, 9.15, 3.2], [1.7, 10.0, 3.2], .14, DARK, .18, b.far ? 4 : 8))); for (const s of [-1, 1]) radome(b, [s * 1.65, 10.1, 3.2], .56, { hex: 0x3b4047, skirt: 1, foot: .1 });
  b.add('gel', k.rod([0, 12.02, 3.59], [0, 14.29, 3.55], .06, DARK, .045, b.far ? 3 : 8), k.rod([-.03, 14.29, 3.88], [-.03, 15.34, 3.88], .02, DARK, .012, 4), k.box(.5, .05, .1, DARK, 0, 14.2, 3.72)); toplight(b, [0, 15.35, 3.88]); aerial(b, [.18, 10.49, 0.98], 1.35); aerial(b, [-.18, 10.49, 1.74], 1.0); horn(b, [0, 11.41, 2.33]); searchlight(b, [0, 9.15, -1.25]);
}
function foredeck(b, k, h, fore) {
  const y = fore(h.tAt(-13, 4.4)); for (const [z, w, d] of [[-10.2, 3.3, 1.1], [-13.4, 3.0, 1.9]]) { sunpad(b, [0, y, z], w, d, { hex: 0xe0dcd2, high: .55, head: false, parts: 2 }); } for (const s of [-1, 1]) { seat(b, [s * 1.5, y, -11.6], 1.6, .8, { turn: -s * Math.PI / 2, hex: 0xe0dcd2 }); table(b, [s * .45, y, -11.6], .6, .8); }
  b.near('gel', () => k.box(h.halfAt(h.tAt(-15, 4), 4) * 2 - .5, .55, .16, W, 0, y + .27, -15)); b.near('chrome', () => k.mirror([k.cyl(.16, .2, .34, STEEL, 14, .4, y + .2, -16.7), k.cyl(.22, .22, .05, STEEL, 14, .4, y + .4, -16.7), k.box(.1, .04, 1.4, 0x8b9093, .35, y + .05, -17.7)])); for (const s of [-1, 1]) for (const z of [-15.8, -17.8]) bollard(b, [s * (h.halfAt(h.tAt(z, y), y) - .55), y, z], .8);
  rail(b, edge(h, h.tAt(-16.7, 4.8), h.tAt(-1.25, 4.7), q => h.sheerTrue(q), .14, 18), { h: .42, gap: 1.35, wires: 0 }); b.add('gel', k.rod([0, 4.85, -19.23], [0, 5.9, -19.21], .03, DARK, .02, 5));
}
const seat = (b, ...o) => { if (!b.far) sofa(b, ...o); };
