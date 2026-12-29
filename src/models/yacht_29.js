import { Boat, pad } from '../port/boats/boat.js';
import { lines, shell, deck, bulwark, strake } from '../port/boats/hull.js';
import { house, plan } from '../port/boats/house.js';
import { bollard } from '../port/boats/ship.js';
import { aerial, chair, cleat, edge, ensign, horn, name, rail, sofa, stairs, strip, sunpad, table, helmseat, wheel, STEEL } from '../port/boats/outfit.js';
import { mix, pipe, sheet } from '../port/boats/lines.js';
import { bars, block, column, gate, handrail, openings, planks, platformgear, radarbar, radome, ribbon, seam, sheerOf, skin, sprung, tier, toplight } from '../port/boats/maker_kit.js';

const L = 29.0, B = 6.76, W = 0xf3f3f1, GREY = 0x5d6166, BLACK = 0x1b1d20, GLASS = 0x14191d, CUSHION = 0xd9d4ca;
const PLATFORM = .6, COCKPIT = 1.72;
export const meta = {
  id: 'yacht_29', name: 'Luxury yacht, 29 m',
  about: 'One side deck is higher than the other on some yachts of this size: that wins ten square metres of saloon.',
  kind: 'boat', tints: ['#f3f3f0', '#f3f3f0', '#6f777d', '#f3f3f0', '#b8bcbd', '#2b3238'],
  hull: { length: L, beam: B, draught: 2, height: 9.3, deck: 0.6, stern: [0, 0.6, 14.46], cleats: [[-2.86, 2.72, 10.19], [2.86, 2.72, 10.19], [-1.35, 2.99, -12.4], [1.35, 2.99, -12.4]], fenders: [[-3.28, 2.81, 9], [3.28, 2.81, 9], [-3.33, 3.22, 5.5], [3.33, 3.22, 5.5], [-3.36, 3.21, 2], [3.36, 3.21, 2], [-3.35, 3.19, -1.5], [3.35, 3.19, -1.5], [-3.16, 3.25, -5], [3.16, 3.25, -5]] },
};
const FORM = { z0: -14.5, z1: 12.05, bow: [[-1, 4.3], [0, 3.35], [.47, 3.0], [1.15, 2.32], [1.74, 1.68], [2.45, .85], [3.29, 0]], aft: 0, fore: .42 };
const ROOF = [[-9.6, 3.82], [-5.15, 3.93], [.22, 4.08], [6.08, 4.15], [10.5, 4.12]], TOP = [[-9.6, 3.9], [-7.7, 4.25], [-5.14, 4.47], [-2.5, 4.56], [2.5, 4.6], [3.48, 4.92], [4.49, 4.97], [7.45, 4.82], [9.89, 4.45], [10.5, 4.22]];
export function build(k, detail) {
  const b = new Boat(detail), sheer = sheerOf(FORM, [[-14.5, 3.29], [-12, 3.34], [-9.15, 3.36], [-8.45, 2.97], [0, 2.87], [7.7, 2.79], [9.75, 2.78], [10.55, 2.7], [10.97, 2.3], [11.28, 1.88], [11.9, .95], [12.05, .66]]);
  const h = lines({ ...FORM, beam: B, sheer, full: 3.0, deck: { widest: .56, entry: 2.3, blunt: 1.45, stern: .94 }, water: { widest: .66, entry: 1.5, stern: .93 }, flare: [[0, 1.5], [.35, 1.0], [.7, .6]], narrow: .9, depth: .6, bilge: 1.3, stem: .04, stations: 50, farStations: 15, breaks: b.far ? sheer.slice(2).map(p => p[0]) : sheer.map(p => p[0]) }, b.far), S = h.sheerTrue, t = (z, y) => h.tAt(z, y);
  shell(b, h, { slot: 'hull', side: 0xffffff, boot: [.02, .24], bootHex: 0x1a1d21, bottom: 0x23282d, transom: 0 }); strake(b, h, { y: .11, r: [.012, .05], slot: 'gel', hex: W });
  const knuckle = z => mix(2.23, 1.85, (z + 12.4) / 20.1); strake(b, h, { t0: t(-12.4, 2.2), t1: t(7.7, 1.9), y: q => knuckle(h.zAt(q, 2)), r: [.05, .035], slot: 'gel', hex: 0x6a6e72, n: b.far ? 8 : 34 });
  strake(b, h, { t0: t(-11.3, 1.4), t1: t(4.7, .5), y: q => mix(1.42, .42, ((h.zAt(q, 1) + 11.3) / 16) ** .6), r: [.05, .05], slot: 'hull', hex: 0xffffff, n: b.far ? 7 : 26 });
  const fore = q => Math.min(S(q) - .42, 2.86); deck(b, h, { t0: .008, t1: t(-9, 3), y: fore, inset: .16, edge: .08 }); bulwark(b, h, { t0: 0, t1: t(-9.15, 3.3), y: fore, thick: .2, hex: W, cap: 'gel', capHex: W, capWide: 0, capHigh: .025 });
  deck(b, h, { t0: t(5, 2), t1: t(10.25, 1.8), y: COCKPIT, inset: .16, edge: .06 }); bulwark(b, h, { t0: t(5.4, 2.8), t1: t(10.6, 2.7), y: COCKPIT, thick: .3, hex: W, cap: 'gel', capHex: W, capWide: 0, capHigh: .025 });
  // the flush band of glass, different on each side
  const band = skin((z, y) => h.halfAt(t(z, 2.85), 2.85) - .07 - Math.max(0, y - 2.85) * .13); ribbon(b, band, { z0: -10.15, z1: 7.4, low: [[-10.15, 3.34], [-9.2, 3.34], [-8.45, 2.95], [0, 2.85], [6.7, 2.78], [7.4, 2.78]], high: [[-10.15, 3.36], [-9.4, 3.82], [-5.15, 3.95], [.22, 4.1], [6.02, 4.17], [7.4, 2.95]], thick: .08, slot: 'pane', hex: GLASS, n: b.far ? 9 : 40 });
  bars(b, band, [-6.6, -3.4, 0, 2.2, 4.2], 2.92, 4.05, { wide: .04, hex: 0x33383d }); const fill = { slot: 'hull', hex: 0xffffff, off: .02, thick: .05, inside: !b.far };
  ribbon(b, band, { ...fill, side: -1, z0: -4.26, z1: -.93, low: [[-4.26, 2.88], [-.93, 2.86]], high: [[-4.26, 2.92], [-3.74, 3.13], [-1.5, 3.13], [-.93, 2.9]], n: 7 }); ribbon(b, band, { ...fill, side: 1, z0: -9.3, z1: 1.04, low: [[-9.3, 2.95], [1.04, 2.84]], high: [[-9.3, 3.36], [-8, 3.3], [.02, 3.14], [1.04, 2.88]], n: b.far ? 5 : 16 });
  ribbon(b, band, { side: -1, z0: -8.9, z1: -1.2, low: [[-8.9, 3.25], [-2.55, 3.22], [-1.2, 3.02]], high: [[-8.9, 3.36], [-2.1, 3.33], [-1.2, 3.06]], thick: .1, off: .06, hex: GREY, n: b.far ? 4 : 16 });
  ribbon(b, band, { z0: 4.41, z1: 7.63, low: [[4.41, 4.1], [6.69, 2.79], [7.63, 2.78]], high: [[4.41, 4.15], [6.02, 4.16], [7.63, 2.8]], thick: .34, off: .035, hex: GREY, step: .25, n: b.far ? 5 : undefined });
  const small = { round: .16, frame: .035, small: .3 }; openings(b, h, [[-2.83, 1.38, .92, .42], [-5.04, 1.42, .92, .42], [-7.17, 1.46, .88, .42], [-9.3, 1.54, .84, .38]], { ...small, sides: -1 }); openings(b, h, [[-.77, 1.36, .66, .36], [-3.16, 1.4, .66, .36], [-5.25, 1.44, .66, .36], [-10.4, 1.62, .55, .3], [4.6, 1.2, .55, .3]], { ...small, sides: 1 });
  for (const [z, sides] of [[.35, -1], [2.5, 1]]) { openings(b, h, [[z, 1.1, 1.68, .92]], { round: .18, frame: .05, frameHex: 0x55595e, frameSlot: 'gel', slot: 'gel', hex: 0x3b3f44, sides, off: .012 }); openings(b, h, [[z - .46, 1.1, .66, .8], [z + .46, 1.1, .66, .8]], { round: .14, sides, off: b.far ? .05 : .03, small: .3 }); }
  openings(b, h, [[10.3, 2.24, 1.4, .17], [-13.45, 2.78, .34, .11], [-2.87, 2.42, .6, .15]], { round: .1, frame: .03, slot: 'chrome', hex: 0x82878b, small: 9 }); seam(b, h, 8.0, 8.9, 1.95, 2.72); openings(b, h, [[5.6, 1.6, .1, .1]], { frame: .02, slot: 'chrome', hex: 0x6a6e72, small: 9 });
  ribbon(b, h, { z0: -12.95, z1: -11.75, low: [[-12.95, 1.86], [-12.2, 1.12], [-11.75, .95]], high: [[-12.95, 1.94], [-12.4, 1.95], [-11.75, 1.0]], inside: false, off: .03, slot: 'metal', hex: 0x2b2f33, n: b.far ? 3 : 9 }); openings(b, h, [[-12.4, 1.62, .4, .24]], { slot: 'chrome', hex: 0xb4b8ba, round: .2, small: 9, off: .05 });
  platformgear(b, { y: PLATFORM, z: 14.42, half: 2.7, long: .9 }); sprung(b, h, { z0: 7.3, z1: 10.2, y: COCKPIT, inset: .4, rows: 26 });
  stern(b, k, h); cockpit(b, k); roof(b, k); fly(b, k); mast(b, k); foredeck(b, k, h);
  return b.done();
}
function stern(b, k, h) {
  strake(b, h, { t0: h.tAt(4.5, .5), t1: 1, y: .46, r: [.17, .3], slot: 'hull', hex: 0xffffff, n: b.far ? 4 : 14 }); const p = { front: 11.6, back: 14.5, half: 3.3, aft: 2.75, nose: .1, square: 20, corner: .28, tail: .35 }; tier(b, p, [[.35, .12], [.02, .22, true], [0, PLATFORM - .05], [.04, PLATFORM]], { slot: 'hull', hex: 0xffffff, top: { slot: 'gel', hex: W }, under: { hex: 0x3a3f44 } }); planks(b, { ...p, half: 3.1, aft: 2.62, back: 14.44 }, PLATFORM, { inset: .1, hex: 0x8c5a3c });
  b.near('teak', () => k.box(5.6, .24, .34, 0x8c5a3c, 0, PLATFORM + .12, 11.95)); block(b, [[10.2, 2.78], [10.55, 2.68], [10.97, 2.28], [11.3, 1.84], [12.0, PLATFORM], [9.2, PLATFORM], [9.2, 2.78]], 2.86, 3.12, { hex: 0xffffff, slot: 'hull', soft: .06 });
  const at = gate(b, { half: 2.05, y0: PLATFORM + .2, z0: 11.85, y1: 2.72, z1: 10.75, bow: .12, hex: 0xffffff, slot: 'hull', side: 1.6, seams: false }); if (!b.far) { const patch = (u, v, w, slot, hex, d) => { const X = Array.from({ length: 11 }, (_, i) => mix(-w, w, i / 10)); b.add(slot, sheet([X.map(x => at(x, u, d)), X.map(x => at(x, v, d))], hex, true)); }; patch(.08, .16, 1.7, 'pane', GLASS, .02); patch(.18, .26, 2.0, 'chrome', 0xa9adb0, .025); } name(b, at(0, .6, .03), 'MIGDIA', { w: 1.5, h: .42, tilt: -.52, sub: 'BARCELONA', colour: '#3a3f44', font: "500 78px Georgia, serif", space: '10px' });
  for (const s of [-1, 1]) { stairs(b, [s * 2.47, PLATFORM + .2, 11.75], .76, 1.5, COCKPIT - PLATFORM - .2, { n: 4 }); cleat(b, [s * 2.4, PLATFORM + .02, 13.9], 0, 1.2); } handrail(b, [2.12, COCKPIT, 10.9], [2.12, COCKPIT, 9.9], { h: .9, ends: .1 }); strip(b, [[-2.6, .3, 14.52], [2.6, .3, 14.52]], .014, 0x8fd8e6, false);
}
function cockpit(b, k) {
  b.add('pane', k.box(5.0, 2.3, .05, GLASS, 0, COCKPIT + 1.2, 7.1)); b.near('gel', () => [-2.45, -1.3, 0, 1.3, 2.45].map(x => k.box(.07, 2.3, .07, 0x2f3438, x, COCKPIT + 1.2, 7.13))); sofa(b, [0, COCKPIT, 10.1], 3.6, .8, { hex: CUSHION, pillows: 0x4a5560 }); table(b, [0, COCKPIT, 9.0], 2.2, .85, { hex: 0x3a3f44 }); for (const x of [-.7, .7]) chair(b, [x, COCKPIT, 8.2], Math.PI, CUSHION, 0x2a2d30);
}
function roof(b, k) {
  const shape = { front: -9.55, back: 10.55, half: 3.02, aft: 2.62, nose: 2.6, square: 4.2, corner: .5, tail: .35 };
  tier(b, shape, [[.9, ROOF], [.18, ROOF, true], [.02, ROOF.map(([z, y]) => [z, y + .05])], [.03, ROOF.map(([z, y]) => [z, y + .14])], [[[-9.6, .1], [-4, .45], [2.5, .5], [3.5, .32], [10.5, .28]], TOP], [[[-9.6, .2], [-4, .55], [2.5, .62], [3.5, .5], [10.5, .4]], TOP]], { hex: W, top: { slot: 'gel', hex: W }, under: { hex: 0xe6e4de }, lights: 1.2 });
  tier(b, { ...shape, front: 3.6, half: 2.4, aft: 2.15, back: 10.1, nose: .2, square: 20 }, [[0, TOP.filter(([z]) => z > 3).map(([z, y]) => [z, y + (b.far ? .08 : .025)])]], { under: false, top: { slot: 'teak', hex: 0x997d5e } }); if (!b.far) for (const s of [-1, 1]) b.add('teak', sheet([-8, -6, -4, -2, 0, 2.2].map((z, i) => [[s * 2.42, TOP[1][1] + [-.12, .15, .29, .335, .345, .35][i] + .02, z], [s * (z < -7 ? 2.3 : 1.95), TOP[1][1] + [-.12, .15, .29, .335, .345, .35][i] + .02, z]]), 0x997d5e, !(s > 0)));
  // front of the owner's cabin
  const nose = { front: -10.3, back: -7, half: 2.1, nose: 1.0, square: 3.4, corner: .1 }; house(b, { y0: 2.7, y1: 3.98, low: nose, high: { ...nose, front: -8.75, half: 2.05 }, hex: W, bands: [{ from: 3.3, to: 3.9, start: 0, end: .27, posts: [[.235, .03]], hex: GLASS }] });
  sunpad(b, [0, 4.5, -5.6], 3.4, 2.9, { hex: 0xb9a596, high: .16, parts: 3, head: false }); b.near('pane', () => k.box(.95, .03, .6, GLASS, 0, 4.4, -7.6));
  const posts = [[-8.4, 4.12, .3], [-7.2, 4.32, .28], [-5.76, 4.44, .28], [-4.3, 4.52, .35], [-3.4, 4.56, .55]]; b.near('chrome', () => k.mirror([...posts.map(([z, y, up]) => k.rod([2.45, y, z], [2.45, y + up, z], .016, 0x4a4e52, .016, 5)), pipe(posts.map(([z, y, up]) => [2.45, y + up, z]), .01, 0x6a6e72, 4)]));
}
function fly(b, k) {
  const pilot = { front: -3.95, back: 2.7, half: 2.12, nose: 1.4, square: 2.8, corner: .1 }; house(b, { y0: 4.4, y1: 5.12, low: pilot, high: { ...pilot, front: -2.45, half: 2.02 }, hex: GREY, bands: [{ from: 4.6, to: 5.06, start: 0, end: .92, posts: [.33, .6], post: .012, hex: GLASS }] });
  const LOW = [[-2.9, 5.02], [-1, 5.1], [1.73, 5.03], [4.62, 4.9], [7.3, 4.76]], HIGH = [[-2.9, 5.12], [-1.06, 5.4], [1.45, 5.32], [4.62, 5.09], [7.3, 4.86]]; tier(b, { front: -2.85, back: 7.6, half: 2.42, aft: 2.38, nose: 1.8, square: 2.7, corner: .1 }, [[.25, LOW], [.02, LOW, true], [0, LOW.map(([z, y]) => [z, y + .08])], [.12, HIGH], [.3, HIGH], [.34, 4.98]], { hex: GREY, end: .89, top: false, under: false });
  tier(b, { front: -2.5, back: 3.4, half: 2.15, nose: 1.6, square: 2.7, corner: .1 }, [[0, 5.2], [0, 5.3]], { slot: 'gel', hex: GREY, under: false, top: false, end: .6 }); planks(b, { front: -.4, back: 3.4, half: 2.1, nose: .1, square: 20, corner: .1 }, 4.98); b.near('gel', () => pad(3.9, .34, 1.5, GREY, 0, 5.0, -1.25, { soft: .12 }));
  const glass = { front: -1.7, back: 3.6, half: 2.1, nose: 1.4, square: 2.6, corner: .1 }; tier(b, glass, [[0, HIGH.map(([z, y]) => [z, y - .06])], [[[-1.7, .75], [0, .25], [3.6, .1]], [[-1.2, 5.62], [-.2, 5.85], [.54, 5.82], [3.6, 5.5]]]], { slot: 'pane', hex: GLASS, under: false, top: false, end: .86 });
  b.near('gel', () => pad(1.5, .75, .6, BLACK, -.7, 4.98, .1, { soft: .08 })); wheel(b, [-.7, 5.78, .5], .19); for (const x of [-1.05, -.35]) helmseat(b, [x, 4.98, 1.3], 0x3a3f44); b.near('gel', () => k.box(.65, .9, 1.9, GREY, 1.65, 5.43, 2.4)); sofa(b, [-1.5, 4.98, 3.6], 2.4, .75, { turn: -Math.PI / 2, hex: CUSHION }); table(b, [-.6, 4.98, 3.6], .8, 1.7); for (const s of [-1, 1]) for (const z of [6.4, 8.4]) chair(b, [s * 1.5, z > 7 ? 4.64 : 4.82, z], s * 1.2, CUSHION, 0xa06a3c); table(b, [0, 4.8, 7.4], .9, .9, { high: .4 });
  const x = skin((z, y) => 2.3 + (y - 5.2) * .16); ribbon(b, x, { z0: 2.19, z1: 5.45, low: [[2.19, 6.4], [2.41, 6.24], [3.49, 5.36], [3.75, 5.12], [5.45, 5.02]], high: [[2.19, 6.5], [3.12, 6.72], [3.56, 6.43], [5.45, 5.08]], thick: .2, hex: GREY, step: .22, n: b.far ? 5 : undefined }); for (const s of [-1, 1]) b.near('gel', () => k.box(.09, .85, .16, 0x2f3438, s * 2.05, 6.05, .3));
  const top = { front: -.6, back: 4.7, half: 2.72, aft: 2.62, nose: 2.0, square: 2.5, corner: .6, tail: .4 }; tier(b, top, [[1.0, 6.36], [.12, 6.42, true], [0, [[-.6, 6.55], [.8, 6.6], [4.7, 6.6]]], [.35, [[-.6, 6.64], [.6, 6.72], [4.7, 6.7]]], [1.0, [[-.6, 6.68], [.6, 6.79], [4.7, 6.74]]]], { hex: GREY, top: { hex: GREY }, under: { hex: 0x3a3f45 }, lights: 1.0 }); b.near('gel', () => Array.from({ length: 7 }, (_, i) => k.box(.03, .012, 2.2, 0x44494e, -.9 + i * .3, 6.805, 1.6)));
  const r = plan({ front: 3, back: 10.2, half: 2.3, aft: 2.12, nose: .1, square: 20, corner: .3 }), n = b.far ? 5 : 16; rail(b, Array.from({ length: n + 1 }, (_, i) => { const [px, z] = r(mix(.62, 1, i / n)); return [px, mix(4.94, 4.45, (z - 4) / 6.2), z]; }), { h: .72, gap: 1.2, wires: 1 }); b.near('timber', () => k.box(3.6, .035, .1, 0x9a6636, 0, 5.19, 10.2)); ensign(b, [0, 4.5, 10.35], { kind: 'italy', long: .95, staff: 1.2, lean: .5 });
}
function mast(b, k) {
  column(b, [[6.7, 4.25, .24, .3], [7.8, 4.35, .13, .2], [8.9, 4.45, .09, .14], [9.2, 4.45, .06, .08]], { hex: BLACK, square: 4, sides: 8 }); const arm = (z0, y, half = .18) => tier(b, { front: z0, back: 4.4, half, nose: .1, square: 4, corner: .05 }, [[.03, y - .06], [0, y]], { hex: BLACK }); arm(3.1, 7.78, .14); arm(3.4, 8.36, .16); arm(3.75, 8.76, .1); b.add('gel', k.box(1.3, .06, .16, BLACK, 0, 8.5, 4.42), k.box(1.7, .06, .14, BLACK, 0, 7.9, 4.36));
  radarbar(b, [0, 7.78, 3.25], 1.5, 1.35, { hex: BLACK, drum: .17 }); b.add('gel', k.cyl(.3, .3, .2, BLACK, b.far ? 7 : 16, 0, 8.46, 3.65)); for (const s of [-1, 1]) { radome(b, [s * 1.92, 6.76, 3.53], .47, { hex: BLACK, skirt: .95, foot: .1 }); block(b, [[4.4, 6.75], [5.5, 7.34], [5.2, 6.9], [4.95, 6.74]], 1.35, 1.45, { hex: BLACK, soft: .01 }); } aerial(b, [.5, 6.8, 4.7], 1.9); aerial(b, [-.5, 6.8, 4.7], 1.6); toplight(b, [0, 9.25, 4.45]); horn(b, [0, 8.85, 3.8]);
}
function foredeck(b, k, h) {
  const y = 2.86; sunpad(b, [0, y, -10.75], 2.6, .8, { hex: 0xb9a596, high: .42, head: false }); table(b, [0, y, -11.4], 1.1, .5, { high: .5 }); sofa(b, [0, y, -12.05], 1.9, .6, { turn: Math.PI, hex: 0xb9a596 }); b.near('chrome', () => k.mirror([k.cyl(.1, .13, .28, STEEL, 12, .42, y + .14, -12.75), k.box(.06, .03, .7, 0x8b9093, .3, y + .03, -13.2)])); for (const s of [-1, 1]) bollard(b, [s * (h.halfAt(h.tAt(-12.6, y), y) - .42), y, -12.6], .6);
  rail(b, edge(h, h.tAt(-14.2, 3.3), h.tAt(-13, 3.3), q => h.sheerTrue(q), .06, 6), { h: .42, gap: .6, wires: 0 });
}
