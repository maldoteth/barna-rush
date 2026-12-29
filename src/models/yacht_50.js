import { Boat, pad } from '../port/boats/boat.js';
import { lines, shell, deck, bulwark, strake } from '../port/boats/hull.js';
import { house, plan } from '../port/boats/house.js';
import { bollard, dining, loungers, tender } from '../port/boats/ship.js';
import { aerial, cleat, edge, ensign, horn, name, rail, raft, searchlight, sofa, stairs, strip, sunpad, STEEL } from '../port/boats/outfit.js';
import { mix, pipe } from '../port/boats/lines.js';
import { bars, block, column, gate, handrail, openings, planks, platformgear, radarbar, radome, ribbon, sheerOf, skin, spa, sprung, tier, toplight } from '../port/boats/maker_kit.js';

const L = 49.71, B = 9.17, W = 0xf4f3ef, GLASS = 0x14191d, SHADE = 0x3a3f45, CUSHION = 0x596069;
const PLATFORM = .72, MAIN = 2.35, UPPER = 4.85, SUN = 7.6, FORE = 3.45;
export const meta = {
  id: 'yacht_50', name: 'Tri-deck yacht, 50 m',
  about: 'Under five hundred gross tons the rules are lighter: that is why so many yachts end just short of fifty metres.',
  kind: 'boat', tints: ['#f4f3ef', '#f4f3ef', '#141f34', '#f4f3ef', '#2a2e33', '#d9d6cb'],
  hull: { length: L, beam: B, draught: 2.34, height: 15.55, deck: 0.72, stern: [0, 0.72, 24.8], cleats: [[-4.3, 2.28, 21.35], [4.3, 2.28, 21.35], [-1.74, 4.36, -20.76], [1.74, 4.36, -20.76]], fenders: [[-4.47, 3.97, 18], [4.47, 3.97, 18], [-4.53, 3.24, 12], [4.53, 3.24, 12], [-4.55, 3.23, 6], [4.55, 3.23, 6], [-4.52, 3.8, 0], [4.52, 3.8, 0], [-4.62, 4.39, -6], [4.62, 4.39, -6]] },
};
const FORM = { z0: -24.85, z1: 24.2, bow: [[-1, 7], [0, 5.5], [1.44, 3.95], [3.27, 1.5], [4.5, 0]], aft: 0, fore: .4 };
export function build(k, detail) {
  const b = new Boat(detail), sheer = sheerOf(FORM, [[-24.85, 4.5], [-19, 4.32], [-14.7, 4.3], [-14.45, 4.78], [-11.6, 5.2], [-8.45, 5.62], [-5.2, 5.9], [-2.05, 6.08], [-2, 4.45], [-.69, 3.8], [.41, 3.2], [2, 3.2], [22.1, 3.22], [22.7, 2.75], [23.4, 1.6], [23.9, .8], [24.2, .7]]);
  const h = lines({ ...FORM, beam: B, sheer, full: 4.3, deck: { widest: .45, entry: 2.2, blunt: 1.3, stern: .96 }, water: { widest: .6, entry: 1.45, stern: .93 }, flare: [[0, 1.5], [.3, 1.1], [.6, .6], [1, .5]], narrow: .92, depth: .75, bilge: 1.8, stem: .07, stations: 58, farStations: 20, breaks: b.far ? sheer.slice(3).map(p => p[0]) : sheer.map(p => p[0]) }, b.far), S = h.sheerTrue, t = (z, y) => h.tAt(z, y);
  shell(b, h, { waist: 3.1, slot: 'hull', side: 0xffffff, boot: [.02, .34], bootHex: 0x15181c, bottom: 0x23282d, transom: .3 }); strake(b, h, { y: .39, r: [.014, .1], slot: 'gel', hex: W }); strake(b, h, { y: .5, r: [.02, .09], slot: 'gel', hex: 0x15181c });
  strake(b, h, { t0: t(1.8, 2.2), t1: t(22.2, 2.2), y: 2.2, r: [.1, .16], slot: 'hull', hex: 0xffffff, n: b.far ? 6 : 24 }); strake(b, h, { t0: t(11.2, .8), t1: 1, y: .78, r: [.12, .14], slot: 'hull', hex: 0xffffff, n: b.far ? 4 : 14 });
  strake(b, h, { t0: t(-14.6, 4.3), t1: t(-2, 4.4), y: q => mix(4.42, 4.28, Math.max(0, (-h.zAt(q, 4.3) - 2) / 12.6)), r: [.09, .12], slot: 'hull', hex: 0xffffff, n: b.far ? 4 : 16 });
  // decks
  const well = q => Math.min(FORE, S(q) - .1); deck(b, h, { t0: .012, t1: t(-14.7, 4), y: well, inset: .4, edge: .1 }); bulwark(b, h, { t0: 0, t1: t(-14.75, 4), y: well, thick: .32, hex: W, cap: 'gel', capHex: W, capWide: 0, capHigh: .03 });
  const step = h.halfAt(t(-14.8, 4), 4) * 2 - .6; b.add('gel', k.box(step, 1.3, .1, W, 0, 4.05, -14.72)); deck(b, h, { t0: t(-14.8, 4.7), t1: t(-2.02, 5.5), y: q => Math.min(S(q) - .12, UPPER + .02), inset: .3, edge: .08 }); bulwark(b, h, { t0: t(-14.6, 4.7), t1: t(-2.05, 5.8), y: q => Math.min(S(q) - .1, UPPER), thick: .3, hex: W, cap: 'gel', capHex: W, capWide: 0, capHigh: .03 });
  deck(b, h, { t0: t(-2.5, 2.4), t1: t(21.1, 2.4), y: MAIN, inset: .22, edge: .08 }); bulwark(b, h, { t0: t(.3, 3), t1: t(22.4, 2.9), y: MAIN, thick: .22, hex: W, cap: 'gel', capHex: W, capWide: 0, capHigh: .03 });
  stern(b, k, h); mainDeck(b, k); upperDeck(b, k); sunDeck(b, k); mast(b, k); foredeck(b, k, h);
  // glass and openings of the topsides
  ribbon(b, h, { z0: -12.95, z1: -2.75, low: [[-12.95, 4.05], [-12.4, 3.84], [-11.68, 3.64], [-10.2, 3.33], [-8.65, 3.15], [-6, 3.03], [-2.75, 3.0]], high: [[-12.95, 4.07], [-12, 4.05], [-3.85, 3.97], [-2.75, 3.02]], inside: false, off: .025, slot: 'pane', hex: GLASS, n: b.far ? 6 : 26 }); bars(b, h, [-10, -7.4, -5], 3.1, 3.98, { wide: .06, off: .04 });
  openings(b, h, [8.85, 6.89, 5.81, 1.27, -1.75].map(z => [z, 1.73, .66, .4]), { frame: .06, small: .3 }); openings(b, h, [[-3.67, 1.72], [-4.6, 1.72], [-6.07, 1.72], [-6.99, 1.73], [-9.4, 1.76], [-10.27, 1.78], [-13.87, 2.6], [-14.7, 2.63]].map(([z, y]) => [z, y, .34, .3]), { frame: .05, small: .3 });
  const slot = { hex: 0x2b2f33, frame: .045, round: .5, small: 9 }; openings(b, h, [[12.9, 2.55, 1.5, .15], [10.3, 2.55, 1.5, .15], [7.63, 2.55, 1.56, .15], [4.96, 2.55, 1.52, .15], [2.1, 2.55, 1.44, .15], [-.5, 2.55, 1.5, .15], [20.1, 2.55, 1.3, .15], [17.5, 2.55, 1.4, .15], [18.85, 2.55, .4, .22], [11.65, 2.55, .4, .22], [.78, 2.55, .4, .22]], slot); openings(b, h, [[-14.6, 3.2, 1.5, .14], [-17.3, 3.32, 1.5, .16], [-19.1, 3.48, 1.4, .16], [-15.9, 3.25, .4, .2], [-20.6, 3.62, .35, .2]], { ...slot, hex: 0xc9cdd0, slot: 'chrome' });
  ribbon(b, h, { z0: -20.05, z1: -18.05, low: [[-20.05, 1.86], [-18.6, .4], [-18.4, .45], [-18.05, .8]], high: [[-20.05, 1.9], [-19.6, 2.62], [-18.7, 2.46], [-18.05, .82]], inside: false, off: .025, slot: 'metal', hex: 0x24282c, n: b.far ? 3 : 10 }); openings(b, h, [[-19.2, 2.25, .6, .42]], { slot: 'chrome', hex: 0x9aa0a4, round: .1, small: 9, off: .06 });
  for (const s of [-1, 1]) name(b, [s * 4.68, 5.5, .3], 'SERENA', { w: 2.3, h: .5, turn: s * Math.PI / 2, colour: '#23282d', font: '600 78px Cabin, sans-serif' });
  ensign(b, [0, UPPER + .75, 20.6], { kind: 'red', long: 1.5, staff: 2.2, lean: .2 });
  return b.done();
}
function stern(b, k, h) {
  const p = { front: 21.4, back: 24.85, half: 4.2, aft: 3.95, nose: .1, square: 20, corner: 1.9, tail: 1.2 }; tier(b, p, [[.12, .28], [.05, .34, true], [.05, PLATFORM - .1], [.0, PLATFORM - .05], [.05, PLATFORM]], { slot: 'hull', hex: 0xffffff, top: { slot: 'gel', hex: W }, under: { hex: 0x3a3f44 } }); planks(b, { ...p, front: 21.5 }, PLATFORM, { inset: .16 });
  platformgear(b, { y: PLATFORM, z: 24.8, half: 3.4 }); sprung(b, h, { z0: 13.4, z1: 21.6, y: MAIN, inset: .32, rows: 38 }); const lip = plan(p); strip(b, Array.from({ length: 11 }, (_, i) => { const [x, z] = lip(mix(.955, 1, i / 10)); return [x, .42, z + .02]; }), .02, 0x8fd8e6); b.near('chrome', () => Array.from({ length: 9 }, (_, i) => k.cyl(.05, .05, .02, STEEL, 8, (i - 4) * .8, PLATFORM + .01, 24.72 - Math.abs(i - 4) * .03)));
  block(b, [[22.0, 3.2], [22.35, 2.95], [22.9, 2.1], [23.3, 1.4], [23.75, PLATFORM], [20.5, PLATFORM], [20.5, 3.2]], 3.0, 3.98, { hex: W, soft: .12 }); b.near('chrome', () => k.mirror(pipe([[3.05, 1.55, 23.35], [3.6, 1.55, 23.45], [4.15, 1.5, 23.3]], .05, STEEL, 6)));
  const at = gate(b, { half: 1.95, y0: PLATFORM, z0: 22.75, y1: 3.15, z1: 21.95, bow: .5, hex: W, side: .5, seams: false }); name(b, at(0, .42, .04), 'SERENA', { w: 2.6, h: .82, tilt: -.32, sub: 'GEORGE TOWN', colour: '#23282d', font: '600 78px Cabin, sans-serif' });
  for (const s of [-1, 1]) { stairs(b, [s * 2.47, PLATFORM, 23.3], .95, 2.2, MAIN - PLATFORM, { n: 7, hex: W }); cleat(b, [s * 3.5, PLATFORM + .02, 24.0], 0, 1.5); for (const z of [20.9, 19.4]) bollard(b, [s * 3.9, MAIN, z], 1); }
  handrail(b, [2.98, PLATFORM, 23.3], [2.98, MAIN, 21.1]); const p2 = plan({ front: 15, back: 22.35, half: 1.95, nose: .1, square: 20, corner: 1.2, tail: .5 }); rail(b, Array.from({ length: 9 }, (_, i) => { const [x, z] = p2(mix(.94, 1, i / 8)); return [x, 3.15, z]; }), { h: .38, gap: .8, wires: 0 });
  rail(b, edge(h, h.tAt(13.2, 3.2), h.tAt(22, 3.2), 3.24, .12, 8), { h: .16, gap: 1.5, wires: 0 }); sofa(b, [0, MAIN, 21.25], 3.6, .85, { hex: CUSHION }); for (const s of [-1, 1]) sofa(b, [s * 1.55, MAIN, 20.0], 1.2, .8, { turn: -s * Math.PI / 2, hex: CUSHION }); dining(b, [0, MAIN, 17.6], 3.4, 1.2, 0xa57a4c); for (const s of [-1, 1]) b.near('chrome', () => k.cyl(.06, .06, 2.2, STEEL, 10, s * 2.2, MAIN + 1.1, 19.4));
}
function mainDeck(b, k) {
  const wall = { front: -3, back: 13.2, half: 3.32, nose: .1, square: 20, corner: 1.3, tail: 1.2 }; house(b, { y0: MAIN, y1: 4.7, low: wall, hex: W, bands: [{ from: MAIN + .75, to: 4.36, start: .36, end: .99, posts: [], hex: GLASS }] }); bars(b, skin(3.32), [3.2, 6.1, 9.0, 11.4], MAIN + .77, 4.35, { wide: .1, off: .0 });
  b.near('pane', () => k.box(3.4, 2.05, .05, GLASS, 0, MAIN + 1.08, 13.22)); b.near('gel', () => [-.85, .85].map(x => k.box(.08, 2.05, .07, SHADE, x, MAIN + 1.08, 13.23)));
  ribbon(b, skin(4.3), { z0: 13.8, z1: 17.8, low: [[13.8, 4.5], [14.6, 3.2], [17.8, 3.2]], high: [[13.8, 4.6], [16.41, 4.6], [17.8, 3.24]], thick: .16, step: .2, hex: W, n: b.far ? 6 : 20 }); for (const s of [-1, 1]) b.near('gel', () => pad(.95, 2.2, 1.0, W, s * 3.75, MAIN, 15.6, { soft: .1 }));
  stairs(b, [3.3, MAIN, 18.4], .8, 2.6, UPPER - MAIN, { open: true });
}
function upperDeck(b, k) {
  const belt = { front: -3.2, back: 20.45, half: 4.58, aft: 4.32, nose: .05, square: 40, corner: 1.4, tail: 1.3 };
  tier(b, belt, [[.7, [[4, 4.56], [19, 4.58], [20.4, 4.72]]], [.1, [[4, 4.6], [19, 4.66], [20.4, 4.86]]], [0, 4.92], [.03, 5.02, true], [.12, 5.04, true], [.16, 5.3], [.34, [[-3, 5.58], [17, 5.57], [20.4, 5.72]]], [.5, [[-3, 5.58], [17, 5.57], [20.4, 5.72]]], [.55, UPPER]], { hex: W, top: false, under: { slot: 'gel', hex: W }, lights: 1.7, start: .35 }); planks(b, belt, UPPER, { inset: .5 });
  ribbon(b, skin(4.56), { z0: -2.6, z1: 3.95, low: 5.04, high: [[-2.6, 6.09], [2.95, 6.09], [3.95, 5.58]], thick: .3, hex: W, step: .5 });
  openings(b, skin([[-3, 4.46], [17, 4.46], [20.4, 4.2]]), [[8.6, 5.2, 1.4, .13], [6.9, 5.2, 1.4, .13], [16.4, 5.2, 1.2, .13]], { hex: 0x2b2f33, round: .5, small: 9, off: .04 });
  const p = plan({ ...belt, half: 4.18, aft: 3.92, back: 20.05 }); rail(b, Array.from({ length: 24 }, (_, i) => { const [x, z] = p(mix(.44, 1, i / 23)); return [x, 5.6, z]; }), { h: .26, gap: 1.4, wires: 0 });
  const lounge = { front: 1.5, back: 13.4, half: 2.95, nose: .1, square: 20, corner: 1.2, tail: 1.1 }, wheel = { front: -8.1, back: 3.6, half: 4.1, aft: 4.1, nose: 5.6, square: 2.3, corner: .1 };
  house(b, { y0: UPPER, y1: 7.0, low: lounge, hex: W, bands: [{ from: UPPER + .72, to: 6.74, start: .35, end: .99, posts: [], hex: GLASS }] }); bars(b, skin(2.95), [6.2, 9.1, 11.6], UPPER + .74, 6.72, { wide: .1, off: .0 }); b.near('pane', () => k.box(3.2, 2, .05, GLASS, 0, UPPER + 1.05, 13.42)); b.near('gel', () => [-.8, .8].map(x => k.box(.08, 2, .07, SHADE, x, UPPER + 1.05, 13.43)));
  house(b, { y0: UPPER, y1: 7.0, low: wheel, high: { ...wheel, front: -6.95, half: 3.95, aft: 3.95 }, hex: W, bands: [{ from: 5.62, to: 6.84, start: 0, end: .92, posts: [.07, .16, .25, .36, .55, .75], post: .009, hex: GLASS }] });
  ribbon(b, skin(4.15), { z0: 13.69, z1: 17.15, low: [[13.69, 6.88], [14.6, 5.58], [17.15, 5.58]], high: [[13.69, 6.95], [15.72, 6.95], [17.15, 5.62]], thick: .16, step: .2, n: b.far ? 6 : 18 }); for (const s of [-1, 1]) b.near('gel', () => pad(.9, 2, .95, W, s * 3.6, UPPER, 15.2, { soft: .1 }));
  dining(b, [0, UPPER, 16.3], 2.4, 1.6, 0xa57a4c); for (const s of [-1, 1]) sofa(b, [s * 2.9, UPPER, 18.7], 2.2, .85, { turn: -s * 2.2, hex: CUSHION }); stairs(b, [2.2, UPPER, 15.6], .7, 2.4, SUN - UPPER, { open: true });
}
function sunDeck(b, k) {
  const roof = { front: -8.52, back: 17.95, half: 4.28, aft: 4.0, nose: 7.2, square: 2.35, corner: 1.2, tail: 1.1 }, wide = { front: -7.0, back: 16.4, half: 3.86, aft: 3.72, nose: 6.6, square: 2.3, corner: 1.0, tail: .9 };
  tier(b, roof, [[.8, [[-8.5, 7.04], [0, 6.9], [17, 6.87], [18, 7.02]]], [.12, [[-8.5, 7.08], [0, 6.93], [17, 6.92], [18, 7.08]]], [0, [[-8.5, 7.16], [0, 7.08], [17, 7.05], [18, 7.15]]], [.02, [[-8.5, 7.22], [0, 7.24], [18, 7.22]]], [.14, [[-8.5, 7.26], [-6, 7.5], [0, 7.62], [18, 7.4]]], [0, [[-7, 7.55], [-5.9, 7.68], [-4.2, 7.88], [0, 8.0], [16.4, 8.04]], false, wide], [.16, [[-7, 7.58], [-5.9, 7.7], [-4.2, 7.9], [0, 8.02], [16.4, 8.06]], false, wide]], { hex: W, top: false, lights: 1.8 });
  if (!b.far) for (let i = 0; i < 4; i++) { const u = (i + .6) / 4.6, q = { front: 0, back: mix(17.6, 16.5, u), half: mix(4.17, 3.88, u), aft: mix(3.9, 3.74, u), nose: .1, square: 20, corner: 1.15, tail: 1 }, r = plan(q), y = mix(7.44, 7.96, u), pts = Array.from({ length: 26 }, (_, j) => { const [x, z] = r(mix(.62 - i * .02, .95, j / 25)); return [x, y, z]; }); b.add('gel', k.mirror(pipe(pts, .034, 0x23272b, 4))); }
  tier(b, { front: -4.35, back: 16.2, half: 3.68, aft: 3.55, nose: 3.4, square: 2.2, corner: .9, tail: .8 }, [[0, 8.03], [.02, SUN]], { hex: W, under: false, top: false }); planks(b, { front: -4.3, back: 16.2, half: 3.68, aft: 3.55, nose: 3.4, square: 2.2, corner: .9, tail: .8 }, SUN);
  const q = plan({ front: -4.4, back: 16.3, half: 3.74, aft: 3.6, nose: 3.4, square: 2.2, corner: .9, tail: .8 }); rail(b, Array.from({ length: b.far ? 9 : 40 }, (_, i, n = b.far ? 8 : 39) => { const [x, z] = q(i / n); return [x, 8.05, z]; }), { h: .38, gap: 1.5, wires: 1 });
  spa(b, [0, SUN, -.25], 1.0, 1.0, { high: .95, rim: .3, square: 2, rimSlot: 'gel', rimHex: W }); sunpad(b, [0, SUN, -2.75], 2.4, 2.1, { hex: CUSHION, high: .6, head: false }); for (const s of [-1, 1]) sofa(b, [s * 1.7, SUN, 1.1], 1.3, .8, { turn: -s * Math.PI / 2, hex: CUSHION });
  b.near('gel', () => k.box(3.7, 1.05, 1.0, W, 0, SUN + .52, 2.4)); sofa(b, [0, SUN, 9.0], 3.2, .8, { turn: Math.PI, hex: CUSHION }); b.near('timber', () => pad(4.2, 1.05, .55, 0x8a5a30, 0, SUN, 9.8, { soft: .05 })); if (!b.far) for (let i = -2; i <= 2; i++) b.add('timber', k.cyl(.17, .17, .05, 0x9c6a3a, 10, i * .75, SUN + .75, 10.5), k.cyl(.03, .16, .74, 0x9c6a3a, 6, i * .75, SUN + .37, 10.5)); loungers(b, [0, SUN, 14.9], 3, 1.1, CUSHION);
  for (const s of [-1, 1]) { b.near('gel', () => [pad(.5, .62, 4.0, W, s * 3.35, SUN + .5, 13.2, { soft: .12 }), k.cyl(.22, .26, .9, W, 12, s * 3.35, SUN + .45, 14.8)]); raft(b, [s * 3.35, SUN + .1, 10.6], Math.PI / 2, 1); raft(b, [s * 3.35, SUN + .1, 9.4], Math.PI / 2, 1); }
  // hardtop on two raked fins
  const x = skin((z, y) => 3.45 - (y - 8) * .42); ribbon(b, x, { z0: 4.7, z1: 8.95, low: [[4.7, 7.95], [8.07, 7.95], [8.95, 9.3]], high: [[4.7, 8.0], [6.0, 8.75], [7.2, 9.4], [8.95, 9.4]], thick: .5, step: .3, hex: W });
  const top = { front: 1.3, back: 11.0, half: 2.72, aft: 2.4, nose: 3.4, square: 2.1, corner: 2.3, tail: 2.6 }; tier(b, top, [[.6, 9.36], [.08, 9.27], [0, 9.33], [.12, 9.44], [.8, 9.66], [1.5, 9.72]], { hex: W, lights: 1.4 }); b.near('pane', () => k.mirror(k.put(k.box(.9, .02, 1.5, GLASS), { at: [1.35, 9.71, 9.2], rot: [0, .25, -.08] }))); b.near('pane', () => k.box(1.6, .02, .8, GLASS, 0, 9.735, 2.9));
  for (const s of [-1, 1]) b.near('chrome', () => k.cyl(.04, .04, 1.7, STEEL, 8, s * 1.9, SUN + .85, 10.4)); aerial(b, [2.9, 8.0, 1.6], 6.2, 0); aerial(b, [-2.9, 8.0, 1.6], 6.2, 0); aerial(b, [1.8, 9.6, 4.2], 3.1, 0); aerial(b, [-1.8, 9.6, 4.2], 3.1, 0);
}
function mast(b, k) {
  for (const s of [-1, 1]) column(b, [[9.6, 6.9, .28, 1.0], [10.2, 7.5, .24, .62], [11.0, 7.75, .2, .5]], { x: s * .75, square: 4, sides: 10 }); b.near('gel', () => Array.from({ length: 4 }, (_, i) => k.box(1.3, .05, .1, W, 0, 9.95 + i * .27, 8.0 + i * .06)));
  const plate = (front, back, half, y) => tier(b, { front, back, half, nose: .5, square: 3, corner: .3 }, [[.2, y - .13], [0, y], [.03, y + .06]], { hex: W }); plate(7.3, 8.9, 2.65, 11.25); plate(5.4, 7.6, .55, 10.72); b.add('gel', k.box(.4, .1, 2.0, W, 0, 11.3, 8.6));
  for (const s of [-1, 1]) { radome(b, [s * 1.72, 11.45, 8.1], .98, { skirt: .72, foot: .3 }); aerial(b, [s * .55, 11.2, 8.6], 4.2, 0); } radarbar(b, [0, 10.75, 5.75], 2.3, .9, { drum: .2 }); radarbar(b, [.2, 9.72, 4.3], 1.7, 1.2, { drum: .22 });
  b.add('gel', k.rod([0, 11.2, 7.9], [0, 15.4, 8.05], .09, W, .05, b.far ? 4 : 8), k.box(1.5, .07, .12, W, 0, 13.3, 7.8), k.box(1.0, .06, .1, W, 0, 14.6, 8.2)); radome(b, [0, 13.0, 7.05], .36, { skirt: .8, foot: .1 }); b.add('gel', k.box(.3, .08, 1.1, W, 0, 12.98, 7.4)); toplight(b, [0, 15.5, 8.05]); horn(b, [.3, 11.42, 7.3]); searchlight(b, [0, 9.75, 1.9]);
}
function foredeck(b, k, h) {
  tender(b, [0, FORE + .65, -17.2], Math.PI / 2, 4.6, { hex: 0xf0f0ec, collar: 0xdcdad2 }); b.near('cloth', () => pad(1.9, .75, 3.6, 0xf0efe9, 0, FORE + 1.05, -17.2, { soft: .2, turn: Math.PI / 2 })); b.near('gel', () => [k.box(.3, .5, 1.4, W, -1.1, FORE + .25, -17.2), k.box(.3, .5, 1.4, W, 1.1, FORE + .25, -17.2), k.rod([0, FORE + .9, -18.9], [0, FORE + 1.35, -23.0], .13, W, .08, 8), k.cyl(.2, .24, 1.0, W, 12, 0, FORE + .5, -18.9)]);
  b.near('chrome', () => k.mirror([k.cyl(.2, .26, .5, STEEL, 14, 1.15, FORE + .35, -19.1), k.cyl(.28, .28, .06, STEEL, 14, 1.15, FORE + .62, -19.1), k.box(.12, .05, 2.6, 0x8b9093, .85, FORE + .1, -20.6)])); for (const s of [-1, 1]) for (const z of [-17.4, -19.8, -21.4]) bollard(b, [s * (h.halfAt(h.tAt(z, FORE), FORE) - .75), FORE, z], 1);
  for (const s of [-1, 1]) { stairs(b, [s * 2.15, FORE, -15.7], .65, 1.0, UPPER - FORE - .15, { n: 6, turn: Math.PI }); } handrail(b, [2.5, FORE, -15.7], [2.5, 4.7, -14.7]); b.near('gel', () => pad(3.6, .5, 2.6, W, 0, UPPER - .02, -11, { soft: .1 })); sunpad(b, [0, UPPER + .4, -11], 3.2, 2.2, { hex: CUSHION, high: .18, head: false }); sofa(b, [0, UPPER, -8.95], 3, .7, { turn: Math.PI, hex: CUSHION });
  rail(b, edge(h, h.tAt(-14.3, 4.8), h.tAt(-9, 5.5), q => h.sheerTrue(q), .15, 10), { h: .5, gap: 1.3, wires: 1 }); b.add('gel', k.rod([0, 4.5, -24.1], [0, 5.9, -24.2], .03, W, .02, 5)); searchlight(b, [0, 4.5, -23.6]);
}
