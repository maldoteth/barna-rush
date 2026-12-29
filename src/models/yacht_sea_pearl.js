import { Boat, pad } from '../port/boats/boat.js';
import { sheet, pipe, mix, curve } from '../port/boats/lines.js';
import { deck, bulwark, strake, inlay } from '../port/boats/hull.js';
import { house, plan, vAt } from '../port/boats/house.js';
import { surveyed, skin, breasthook, panes, along, eye, radome, flight, flank, floorTo, tier } from '../port/boats/survey.js';
import { bollard, loungers } from '../port/boats/ship.js';
import { rail, stairs, sofa, chair, table, ensign, name, anchorlight, searchlight, strip, STEEL } from '../port/boats/outfit.js';

const L = 82.48, B = 12.75, W = 0xf3f3f1, SHADE = 0xe7e6e0, BLACK = 0x14171a, GLASS = 0x11161a, TEAK = 0xa0835f;
const MAIN = 3.1, UPPER = 5.75, BRIDGE = 8.65, SUN = 11.55, BULGE = .45;

export const meta = {
  id: 'yacht_sea_pearl', name: 'Sea Pearl', vessel: 'sea-pearl',
  about: 'One thin black line runs along her white side, dips, and climbs to the deck above, like a stroke of the pen. She was built at Lemwerder in 2013 as Secret.',
  kind: 'boat', hull: { length: L, beam: B, draught: 3.45, height: 23.2, deck: MAIN, stern: [0, 4.15, 39.2], cleats: [[-5.4, 3.5, 37.8], [5.4, 3.5, 37.8], [-1.9, 6.0, -34.8], [1.9, 6.0, -34.8]], fenders: [[-6.4, 2.8, 32], [6.4, 2.8, 32], [-6.4, 2.8, 22], [6.4, 2.8, 22], [-6.4, 2.8, 12], [6.4, 2.8, 12], [-6.4, 2.8, 0], [6.4, 2.8, 0], [-6.35, 2.8, -11], [6.35, 2.8, -11]] },
};

const SHEER = [[-41.24, 5.95], [-39.4, 6.2], [-32.8, 6.48], [-24.6, 6.66], [-16, 6.77], [.95, 6.77], [7.77, 6.59], [13.83, 5.95], [17.2, 5.38], [23.4, 4.5], [26.47, 4.21], [31, 4.15], [40.9, 4.12]];
const BAND = [[-38, 6.1], [-27.6, 6.16], [-15.5, 6.24], [-7.4, 6.29], [1.1, 6.36], [7.8, 6.1], [10.8, 5.88], [13.8, 5.45], [17.2, 4.86], [22.8, 3.97], [26.5, 3.66], [31.5, 3.63], [40.9, 3.63]];
const LINES = {
  z0: -41.24, z1: 40.9, fore: -22, after: 30, depth: .8, count: 62, countFar: 17, tuck: y => y < .36 ? [1.8, 1.5] : [1.6, 1.3],
  stem: [[-.8, -31.1], [0, -31.35], [.37, -31.64], [1.97, -34.1], [5.63, -41.0], [5.95, -41.24], [6.8, -41.24]],
  stern: [[.36, 41.24 - BULGE], [.38, 41.05 - BULGE], [1.66, 40.87 - BULGE], [2.4, 40.5 - BULGE], [3.03, 40.1 - BULGE], [3.71, 39.36 - BULGE], [4.15, 38.75 - BULGE], [7, 38.75 - BULGE]],
  sheer: [SHEER],
  table: [
    [0, [[0, .05], [4, 1.35], [8, 2.75], [12, 4.0], [17, 5.15], [23, 5.85], [30, 6.08], [60, 6.05], [73, 5.8]]],
    [2, [[0, .06], [4, 1.75], [8, 3.4], [12, 4.65], [17, 5.6], [23, 6.12], [30, 6.25], [76, 6.15]]],
    [3.5, [[0, .06], [3, 1.6], [6, 2.95], [10, 4.35], [15, 5.45], [20, 6.0], [27, 6.27], [77, 6.2]]],
    [5.6, [[0, .08], [2, 1.05], [4, 2.0], [7, 3.15], [10, 4.12], [14, 5.02], [19, 5.65], [25, 6.02], [33, 6.25], [80, 6.15]]],
    [6.7, [[0, .1], [2, 1.2], [4, 2.15], [7, 3.3], [10, 4.25], [14, 5.1], [19, 5.68], [25, 6.02], [33, 6.2], [80, 6.05]]],
  ],
};
const DECK2 = { front: -8, back: 33.6, half: 5.98, aft: 5.75, nose: .1, square: 30, corner: 3.4, tail: 2.1 }, DECK3 = { front: -10.2, back: 27.4, half: 5.52, aft: 5.3, nose: 4.6, square: 2.6, corner: 3.3, tail: 2.1 }, DECK4 = { front: -2.0, back: 16.8, half: 4.8, aft: 4.75, nose: 3.4, square: 2.7, corner: 2.6, tail: 1.6 };
const flankAt = curve([[5.3, 6.12], [7.2, 5.93], [8.18, 5.76], [9.7, 5.52], [10.95, 5.26], [12.1, 4.86]]), side = (z, y) => flankAt(y);

function hull(b) {
  const h = surveyed(LINES, b.far), closed = { bulge: BULGE }, below = z => curve(BAND)(z), above = z => curve(BAND)(z) + .27, fine = !b.far, spread = (a, f, n) => Array.from({ length: n }, (_, i) => z => mix(a, f(z), (i + 1) / (n + 1)));
  const guard = z => z < -39.5 ? Math.max(.37, 2.2 - (z + 41.24) * 1.05) : .37;
  skin(b, h, [
    { rows: fine ? [-.78, -.5, -.2, 0, .14] : [-.78, 0, .14], hex: BLACK, end: closed }, { rows: [.14, .22], hex: W, end: closed }, { rows: [.22, .36], hex: BLACK, end: closed }, { rows: [.36, .38], hex: W, end: closed }, { rows: [.38, guard], hex: 0x8d9396, slot: 'chrome', to: -39 },
    { rows: [.38, ...spread(.38, below, fine ? 9 : 2), below], hex: W, end: closed }, { rows: [below, above], hex: BLACK, end: closed }, { rows: [above, z => mix(above(z), 9, fine ? .12 : .2), 9], hex: W, end: closed },
  ]);
  const pane = (z, w, low, high, o = {}) => inlay(b, h, { z0: z - w / 2, z1: z + w / 2, low, high, round: .13, hex: GLASS, off: .02, frame: .06, frameSlot: 'gel', frameHex: 0xd9d9d5, n: 1, ...o });
  for (const z of [14.15, 12.94, 11.76, 10.55]) pane(z, .74, 3.2, 5.14, { round: .035 });
  for (const z of [.66, -1.45, -4.7, -6.83, -10, -12.03]) pane(z, 1.62, 4.24, 5.14); for (const z of [-15.15, -16.8, -20.3]) pane(z, 1.4, 4.44, 5.14); pane(-22.1, .95, 4.6, 5.06, { sides: 1 });
  if (fine) for (const [z, w] of [[29.3, .8], [28.05, .8], [11.15, .8], [8.55, .95], [7.1, .95], [.1, .95], [-1.35, .95], [-4, .78], [-7.85, .78], [-10, .78], [-14.5, .8], [-16.7, .8], [-20.25, .85]]) pane(z, w, z < -12 ? 1.78 : 1.72, z < -12 ? 2.16 : 2.24, { round: .2 });
  strake(b, h, { t0: h.tAtZ(-17.5), t1: h.tAt(37.3, 2.8), y: [[-17.5, 3.42], [-10, 3.26], [-3.6, 3.12], [2, 3.02], [10, 2.88], [20, 2.84], [37.5, 2.84]].map(([z, y]) => [h.tAtZ(z), y]), r: [.1, .2], slot: 'gel', hex: W });
  if (!fine) return h;
  strake(b, h, { t0: h.tAt(-40.4, 5.8), t1: h.tAtZ(7.7), y: [[-41, 5.83], [-27, 5.72], [-14, 5.58], [-7.4, 5.55], [1.1, 5.44], [7.7, 5.06]].map(([z, y]) => [h.tAtZ(z), y]), r: [.05, .09], slot: 'gel', hex: W });
  for (const z of [-26.5, -27.7, -30.2, -31.3, -33.9, -35.1, -36.3]) inlay(b, h, { z0: z - .45, z1: z + .45, low: 5.14, high: 5.32, round: .5, hex: 0xd4d2ca, slot: 'gel', frame: .02, frameSlot: 'gel', frameHex: 0x9b9a94, n: 1, off: .03 });
  for (const z of [-28.95, -32.6, -38.4]) eye(b, h, z, 5.22, .15, { plug: 0x2b2f32 });
  for (const [z, y] of [[35.2, 3.3], [26.8, 3.3], [16.0, 3.3]]) eye(b, h, z, y, .13, { plug: 0x2b2f32 });
  for (const z of [36.5, 31.6, 30.4, 28.0, 25.6, 20.8, 19.6, 18.4]) inlay(b, h, { z0: z - .45, z1: z + .45, low: 3.02, high: 3.15, round: .3, slot: 'gel', hex: 0x3b3f42, n: 1 });
  inlay(b, h, { z0: -31.45, z1: -29.85, low: 2.12, high: 2.9, round: .03, lean: .25, off: .03, slot: 'chrome', hex: 0x7d8387, frame: .06, n: 3 }); inlay(b, h, { z0: -31.0, z1: -30.1, low: 2.2, high: 2.72, round: .05, lean: .25, off: .045, slot: 'gel', hex: 0x2b2e30, n: 2 });
  strake(b, h, { t0: h.tAt(-31.8, 2.1), t1: h.tAt(-29.4, 2.1), y: 2.1, r: [.16, .22], slot: 'chrome', hex: 0xb9bdc0, n: 5 });
  const seam = (list, close = true) => { const q = (close ? [...list, list[0]] : list).map(([z, y]) => { const t = h.tAt(z, y), p = h.at(t, y); return [p[0] + .004, y, z]; }); b.add('gel', [-1, 1].map(s => pipe(q.map(([x, y, z]) => [s * x, y, z]), .008, 0xa7a6a1, 3))); };
  seam([[9.1, 3.25], [9.1, 5.14], [8.1, 5.14], [8.1, 3.25]]); seam([[8.1, 3.25], [8.1, 4.17], [2.6, 4.17], [2.6, 3.25]]); seam([[23.6, 3.1], [23.6, 4.4]], false); seam([[22.8, 3.1], [22.8, 4.5]], false);
  return h;
}

/** The closed stern: one great door that opens to the beach club, with its seams, eyes and lamps. */
function stern(b, h) {
  if (b.far) return;
  const face = (x, y, off = .012) => { const [half, , z] = h.at(1, y), u = Math.min(1, Math.abs(x) / half); return [x, y, z + BULGE * (1 - u * u) + off]; }, line = (pts, r = .012, hex = 0x8b8b87, slot = 'gel') => b.add(slot, pipe(pts.flatMap(([x, y], i) => { const n = pts[i + 1]; return n ? Array.from({ length: 8 }, (_, k) => face(mix(x, n[0], k / 8), mix(y, n[1], k / 8))) : [face(x, y)]; }), r, hex, 4));
  line([[-4.45, .42], [-4.15, 3.05], [4.15, 3.05], [4.45, .42]]); line([[-5.35, 1.0], [-5.2, 2.9]], .008); line([[5.35, 1.0], [5.2, 2.9]], .008);
  for (const s of [-1, 1]) { const p = face(s * 4.35, 3.36, .02), q = pad(.44, .05, .3, 0xc9cdd0, 0, 0, 0, { soft: .02 }), g = pad(.3, .06, .18, 0x1b1e21, 0, 0, 0, { soft: .02 }); for (const o of [q, g]) { o.rotateX(Math.PI / 2 - .6); o.translate(...p); } b.add('chrome', q); b.add('gel', g); }
  for (const x of [-2.4, -.8, .8, 2.4]) { const p = face(x, 3.32, .02), g = pad(.2, .03, .2, 0xc9cdd0, 0, 0, 0, { soft: .012 }); g.rotateX(Math.PI / 2 - .6); g.translate(...p); b.add('chrome', g); }
  name(b, [0, 2.15, h.zAt(1, 2.15) + BULGE + .04], 'SEA PEARL', { w: 3.4, h: .85, tilt: -.38, sub: 'GEORGE TOWN', colour: '#3a3f44', space: '12px' });
  strip(b, [[-5, .3, h.zAt(1, .3) + .1], [-2.5, .3, h.zAt(1, .3) + BULGE * .82 + .02], [0, .3, h.zAt(1, .3) + BULGE + .02], [2.5, .3, h.zAt(1, .3) + BULGE * .82 + .02], [5, .3, h.zAt(1, .3) + .1]], .012, 0x8fd8e6, false);
}

function decks(b, h) {
  breasthook(b, h, { hex: W });
  const t = z => h.tAtZ(z); deck(b, h, { t1: t(9), y: UPPER, inset: .2, edge: .15, hex: TEAK }); bulwark(b, h, { t1: t(4), y: z => Math.max(UPPER, h.sheer(z) - 1), thick: .22, hex: W, cap: 'gel', capHex: W, capHigh: .04 });
  floorTo(b, h, { z0: 9, y: MAIN, inset: .22, bulge: .25, hex: TEAK, level: 3.3 }); bulwark(b, h, { t0: t(14), t1: 1, y: MAIN, thick: .25, hex: W, cap: 'gel', capHex: W, capHigh: .04 });
  { const y = 4.15, z = h.zAt(1, y), x = h.halfAt(1, y) - .05, n = b.far ? 3 : 12, arc = (d, yy) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n * 2 - 1; return [x * u, yy, z + BULGE * (1 - u * u) - d]; }); b.add('gel', sheet([arc(.0, y), arc(.0, y + .04), arc(.35, y + .04), arc(.35, y + .04), arc(.35, MAIN)], W, false)); }
  tier(b, { hex: W, under: SHADE, wood: TEAK, low: { ...DECK2, back: 35.2, half: 6.12, aft: 5.95, tail: 2.4 }, lowY: 5.3, top: DECK2, topY: [[-8, 6.9], [.5, 7.25], [8.5, 7.04], [16.3, 6.74], [20.7, 6.6], [25.3, 6.36], [28, 6.24], [33.6, 6.06]], floor: UPPER, start: -7.9, teakFrom: 9, lights: [[33, [1.2, 3.6]], [30.6, [1.2, 3.6]], [28, [1.2, 3.6]], [25.6, [1.2, 3.6]]] });
  tier(b, { hex: W, under: SHADE, wood: TEAK, low: { front: -20.6, back: 29, half: 5.76, aft: 5.6, nose: 4.2, square: 2.9, corner: 3.4, tail: 2.4 }, lowY: 8.18, top: DECK3, topY: [[-10.2, 9.74], [-8, 9.72], [8.6, 9.72], [15.9, 9.62], [18.9, 9.47], [24, 9.1], [27.4, 8.89]], floor: BRIDGE, dome: 8, teakFrom: -9.8, lights: [[27, [1.2, 3.4]], [24.6, [1.2, 3.8]], [22, [4.6]], [-3, [5.1]], [-7, [5.1]], [-11, [5.1]], [-15, [5.0]]] });
  tier(b, { hex: W, under: SHADE, wood: TEAK, low: { front: -9.75, back: 18, half: 5.26, aft: 5.05, nose: 3.6, square: 2.7, corner: 2.7, tail: 1.9 }, lowY: [[-9.7, 10.9], [12, 10.98], [18, 11.02]], top: DECK4, topY: [[-2, 12.08], [7.8, 12.1], [12, 11.9], [16.8, 11.64]], floor: SUN, dome: 7, teakFrom: -1.8, lights: [[16.6, [1.2, 3]], [-2, [4.8]], [-5, [4.8]]] });
}

function flanks(b) {
  const arc1 = [[-19, 8.1], [-12.7, 8.13], [-7.4, 7.95], [-2.5, 7.56], [.5, 7.24]], arc2 = [[-9, 10.86], [-.7, 10.86], [3.2, 10.68], [6.25, 10.27], [8.6, 9.76]], white = o => { flank(b, side, { hex: W, ...o }); if (!b.far) flank(b, side, { hex: W, ...o, off: -.05, rows: 1, back: true }); }, n = b.far ? 6 : 26;
  white({ z0: .5, z1: 8.55, lo: 7.0, hi: 8.3, n: b.far ? 1 : 6 }); white({ z0: -14, z1: .5, lo: arc1, hi: 8.3, n: b.far ? 4 : 18 });
  white({ z0: 8.55, z1: 15.9, lo: 9.55, hi: [[8.5, 11.05], [12.3, 11.0], [15.9, 9.72]], n: b.far ? 3 : 10 }); white({ z0: -5, z1: 8.6, lo: arc2, hi: 11.05, n: b.far ? 4 : 18 });
  flank(b, side, { z0: 8.5, z1: 15.4, lo: [[8.5, 6.98], [15.4, 6.72]], hi: 8.2, off: -.05, slot: 'pane', hex: GLASS, n: b.far ? 1 : 5 });
  white({ z0: 8.55, z1: 9.1, lo: [[8.55, 6.98], [9.1, 8.2]], hi: 8.3, n: 1 }); flank(b, side, { z0: -8, z1: -4.05, lo: Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [-6.03 + u * 1.97, 9.68 - .82 * Math.sqrt(1 - u * u * .999)]; }), hi: 9.68, off: .03, slot: 'gel', hex: 0xc5dbd6, n: b.far ? 4 : 16 });
  flank(b, side, { z0: 15.4, z1: 20.7, lo: [[15.4, 6.7], [20.7, 6.55]], hi: 8.2, off: -.06, hex: 0xd9dad8, n: b.far ? 1 : 3 }); if (!b.far) for (let i = 0; i < 11; i++) { const y = 6.72 + i * .135; b.add('gel', [-1, 1].map(s => pipe([[s * flankAt(y), y, 15.45], [s * flankAt(y), y, 20.65]], .045, 0xe9eae8, 4))); }
  flank(b, side, { z0: 1.0, z1: 8.6, lo: 9.66, hi: arc2.map(([z, y]) => [z, y + .1]), off: -.07, slot: 'pane', hex: GLASS, n: b.far ? 3 : 12 });
  const swoosh = [[-3.6, 8.24], [-2.8, 8.5], [.5, 9.02], [4.7, 9.5], [9.3, 9.6], [14, 9.6]]; if (!b.far) { flank(b, side, { z0: -3.6, z1: 14, lo: 8.24, hi: swoosh, off: .13, hex: W, n }); const s2 = curve(swoosh), zs = Array.from({ length: n + 1 }, (_, i) => mix(-3.6, 14, i / n)); b.add('gel', mirror2([zs.map(z => [side(z, s2(z)) - .02, s2(z) + .06, z]), zs.map(z => [side(z, s2(z)) + .13, s2(z), z])], W)); b.add('gel', mirror2([zs.map(z => [side(z, 8.24) + .13, 8.24, z]), zs.map(z => [side(z, 8.24) - .1, 8.2, z])], W)); }
  if (!b.far) { for (const s of [-1, 1]) b.add('gel', pad(.06, .3, .85, BLACK, s * (flankAt(8.45) + .15), 8.3, 1.1, { soft: .02 }), pad(.05, .2, .35, STEEL, s * (flankAt(8.45) + .19), 8.35, .95, { soft: .02 })); }
  const hi = curve([[4.1, 12.02], [6.25, 11.85], [10.8, 11.2], [13.8, 10.5], [16.3, 9.72]]), lo = curve([[4.1, 11.95], [5.3, 11.36], [7.8, 10.6], [10.8, 10.0], [13.8, 9.78], [16.3, 9.66]]), g = (z, y) => flankAt(Math.min(12.1, y)) + .03;
  flank(b, g, { z0: 4.2, z1: 16.2, lo: [[4.2, 11.9], [5.3, 11.36], [7.8, 10.6], [10.8, 10.0], [13.8, 9.78], [16.2, 9.68]], hi: [[4.2, 12.0], [6.25, 11.85], [10.8, 11.2], [13.8, 10.5], [16.2, 9.74]], off: .02, hex: b.far ? 0xb7b9b9 : 0x8d9091, n: b.far ? 5 : 22 });
  if (!b.far) for (let i = 0; i < 24; i++) { const z = 4.7 + i * .47, y0 = lo(z), y1 = hi(z - .22), top = [g(z, y1) + .05, y1, z - .22], foot = [g(z, y0) + .05, y0, z]; b.add('gel', mirror2([[[...foot.slice(0, 2), foot[2] - .14], [...top.slice(0, 2), top[2] - .14]], [[foot[0] + .13, foot[1], foot[2] + .06], [top[0] + .13, top[1], top[2] + .06]], [[...foot.slice(0, 2), foot[2] + .12], [...top.slice(0, 2), top[2] + .12]]], W)); }
}
const mirror2 = (rows, hex) => [sheet(rows, hex), sheet(rows.map(r => r.map(([x, y, z]) => [-x, y, z])), hex, true)];

function houses(b) {
  const wall = (low, y0, y1, glass, o = {}) => house(b, { y0, y1, low, hex: o.wall ?? 0x1a1d20, bands: [{ from: o.from ?? y0 + .1, to: o.to ?? y1 - .2, inset: .025, edge: 0x0c0d0e, hex: 0x1b2529, ...glass }] });
  const M = { front: 9, back: 24.1, half: 4.47, nose: .05, square: 30, corner: .3 }; wall(M, MAIN, 5.36, { ...panes(plan(M), [[9.5, 11.5], [11.6, 13.6], [13.7, 15.7], [15.8, 17.8], [17.9, 20.1], [20.2, 22.0], [22.1, 23.7]]), end: 1 });
  const N = { front: 9, back: 25.5, half: 3.4, nose: .05, square: 30, corner: .3 }; wall(N, UPPER, 8.24, { ...panes(plan(N), [[20.9, 22.4], [22.5, 24], [24.1, 25.1]]), end: 1 });
  const O = { front: -18.95, back: 9, half: 4.75, nose: 2.6, square: 3, corner: .1 }; wall(O, UPPER, b.far ? 8.1 : 8.22, { ...panes(plan(O), [[-16, -14.4], [-14.3, -12.7], [-12.6, -11], [-10.9, -9.3], [-9.2, -7.6], [-7.5, -4], [-3.9, 1]], { front: [.05, .14, .22, .28, .325] }) }, { from: 6.75 });
  const R = { front: -8.45, back: 15.2, half: 4.3, nose: 3.2, square: 2.6, corner: .3 }; wall(R, BRIDGE, b.far ? 10.8 : 10.98, { ...panes(plan(R), [[-5, -3.6], [-3.5, -2.1], [-2, -.6], [-.5, 1]], { front: [.035, .105, .175, .24, .295, .33] }), end: SIDE }, { from: 9.55, to: 10.8 });
  if (b.far) return;
  b.add('pane', b.quad(3.6, 9.0, 10.7, 15.24)); for (const s of [-1, 1]) for (const [x, z, y0, y1] of [[4.3, 33.4, MAIN, 5.34], [4.3, 29.85, MAIN, 5.34], [4.05, 26.2, UPPER, 8.22]]) b.add('chrome', pipe([[s * x, y0, z], [s * x, y1, z]], .16, 0xc3c7ca, 14));
  for (const s of [-1, 1]) b.add('gel', pad(1.2, 2.4, 5.0, W, s * 4.9, MAIN, 21.2, { soft: .06 }), pad(1.4, 2.4, 1.0, W, s * 4.3, UPPER, 21.0, { soft: .06 }));
}
const SIDE = .92;

function top(b, k) {
  const arch = [[12.0, 11.5], [12.5, 13.6], [12.72, 14.45], [12.65, 14.7], [12.4, 14.84], [10.5, 14.86], [8.2, 14.7], [7.4, 14.54], [6.8, 14.2], [6.2, 13.6], [5.7, 12.95], [5.4, 12.4], [5.3, 12.0], [5.3, 11.5]], m = b.far ? 1 : 3;
  for (const s of [-1, 1]) { const rows = []; for (let i = 0; i <= m; i++) rows.push(arch.map(([z, y], j) => { const u = i / m, d = i === 0 || i === m ? .0 : .0; return [s * mix(4.35 - (y - 11.5) * .22, 2.25, u), y + d, z]; })); const closed = r => [...r, r[0]]; b.add('gel', sheet(rows.map(closed), W, s < 0)); for (const [r, f] of [[rows[0], s > 0], [rows.at(-1), s < 0]]) { const f0 = Math.sign(r[0][0]) * (Math.abs(r[0][0]) > 3 ? 4.35 - 1.1 * .22 : 2.25), c = [f0, 12.6, 9]; b.add('gel', sheet([closed(r), closed(r).map(() => c)], W, f)); } }
  b.add('gel', b.far ? k.box(5, .9, 5.0, W, 0, 14.38, 10.0) : pad(5.2, .95, 5.6, W, 0, 13.9, 10.0, { soft: .3 })); if (!b.far) { b.add('pane', b.quad(1.6, 11.6, 13.4, 6.9, -1)); b.add('gel', k.box(4.5, 2.4, .1, W, 0, 12.7, 7.0)); }
  const shelf = [[13.8, 14.36], [13.75, 14.44], [9.4, 14.05], [9.2, 13.92], [9.4, 13.76], [13.2, 13.76], [13.8, 14.36]]; for (const s of [-1, 1]) { const rows = [2.6, 4.6, 4.75].map((x, i) => shelf.map(([z, y]) => [s * x, i === 2 ? mix(y, 14.0, .98) : y, z])); b.add('gel', sheet(rows, W, s > 0)); }
  const leg = s => { const at = u => [s * mix(.95, .42, u), mix(14.7, 20.7, u), mix(11.3, 13.05, u)], ring = u => { const [x, y, z] = at(u), w = mix(.48, .26, u), d = mix(.95, .4, u); return [[-w, -d], [w, -d], [w, d], [-w, d], [-w, -d]].flatMap(([a, c], i) => i && i < 4 ? [[x + a, y, z + c], [x + a, y, z + c]] : [[x + a, y, z + c]]); }; b.add('gel', sheet([0, .35, .7, 1].map(ring), W, true)); if (!b.far) for (let i = 0; i < 9; i++) { const u = .2 + i * .07, [x, y, z] = at(u); b.add('gel', k.box(mix(.9, .5, u), .05, .1, 0xc9cbca, x, y, z + mix(.95, .4, u) + .03)); } };
  leg(1); leg(-1); const T = b.far ? 3 : 7, tube = (p, q, r) => b.add('gel', k.rod(p, q, r, W, r, T));
  b.add('gel', k.box(1.6, .16, 2.0, W, 0, 20.9, 13.1)); for (const [x, z, y] of [[-.35, 13.5, 22.6], [.35, 13.3, 22.4], [0, 12.7, 21.9]]) tube([x, 20.9, z], [x, y, z], .07); tube([-.8, 21.5, 13.3], [.8, 21.5, 13.3], .05); b.add('gel', k.rod([0, 21.9, 12.7], [0, 23.1, 12.7], .018, W, .01, 3));
  for (const s of [-1, 1]) { b.add('gel', k.rod([s * .6, 18.5, 12.6], [s * 2.15, 19.1, 13.45], .16, W, .2, T)); radome(b, [s * 2.2, 19.15, 13.5], .8, 1.5, { foot: W }); radome(b, [s * 1.62, 14.85, 11.2], .83, 1.7, { foot: W }); if (!b.far) { b.add('gel', k.cyl(.12, .16, .3, 0x8a6a4a, 10, s * .5, 19.6, 13.3)); b.add('signal', k.ball(.06, 0xb52a22, s * .8, 21.6, 13.3)); searchlight(b, [s * 2.6, 14.62, 7.8]); } }
  radome(b, [0, 19.45, 12.1], .36, .75, { foot: W, footHigh: .06 });
  const radar = (y, z, w, turn) => { b.add('gel', k.box(.5, .12, 12 - z, W, 0, y - .75, (z + 12) / 2), k.cyl(.2, .24, .6, W, b.far ? 5 : 12, 0, y - .4, z)); b.add('gel', k.put(k.box(w, .14, .17, W), { at: [0, y, z], rot: [0, turn, 0] })); }; radar(18.0, 9.95, 2.6, .5); radar(16.75, 9.15, 2.4, 1.2);
  for (const s of [-1, 1]) b.add('gel', k.rod([s * 4.65, 11.6, -5.4], [s * 4.65, 21.6, -5.2], .035, W, .012, b.far ? 3 : 5));
  if (!b.far) for (const s of [-1, 1]) for (const [y, z] of [[17.6, 12.9], [18.2, 13.1]]) b.add('gel', k.box(.5, .06, .3, W, s * 1.0, y, z), k.cyl(.07, .07, .2, 0xb9bdc0, 8, s * 1.15, y + .13, z));
  anchorlight(b, [0, 23.15, 12.7]);
}

function foredeck(b, h, k) {
  const island = s => { const pts = [[-24.4, 4.1], [-25.4, 3.2], [-25.9, 2.2], [-25.6, 1.2], [-24.2, .75], [-21, .75]], back = [[-20.2, 1.6], [-19.6, 3.2], [-18.6, 5.0], [-19.6, 5.35], [-22, 5.0], [-23.6, 4.55]], ring = (d, y) => { const all = [...pts, ...back, pts[0]], cx = 3.1, cz = -22.2; return all.map(([z, x]) => { const l = Math.hypot(x - cx, z - cz) || 1; return [s * (x - (x - cx) / l * d), y, z - (z - cz) / l * d]; }); }; const c = ring(0, 6.95).map(() => [s * 3.1, 7.02, -22.2]); b.add('gel', sheet([ring(0, UPPER), ring(0, 6.6), ring(.06, 6.8), ring(.25, 6.93), c], W, s < 0)); };
  island(1); island(-1); b.add('teak', b.level2(-.75, .75, UPPER + .03, -26, -19, TEAK));
  b.add('gel', k.cyl(.17, .3, 2.0, W, b.far ? 5 : 14, 0, 6.75, -27.2), k.cyl(.09, .12, .75, STEEL, b.far ? 4 : 10, 0, 8.05, -27.2)); if (b.far) return;
  b.add('gel', k.cyl(.17, .17, .16, W, 12, 0, 8.45, -27.2), k.box(.9, .5, 1.0, W, 0, UPPER + .25, -26.8)); b.add('gel', pad(.32, .34, 5.0, W, -1.35, 6.35, -29.6, { soft: .08 }), pad(.5, .8, .6, W, -1.35, UPPER, -27.4, { soft: .06 }));
  for (const s of [-1, 1]) { b.add('chrome', k.cyl(.32, .38, .55, STEEL, 16, s * 1.35, UPPER + .38, -28.0), k.cyl(.44, .44, .08, STEEL, 16, s * 1.35, UPPER + .68, -28.0)); b.add('metal', k.rod([s * 1.35, UPPER + .25, -28.4], [s * 1.0, UPPER + .08, -30.4], .07, 0x8b9093, .07, 5)); for (const [x, z] of [[3.5, -28.9], [2.55, -32.5], [1.1, -37.4]]) bollard(b, [s * x, UPPER, z], 1.3); }
  b.add('timber', pipe([[-2, 5.8, -31], [2, 5.8, -31], [2, 5.8, -36], [-2, 5.8, -36], [-2, 5.8, -31]], .02, 0x6b4a2a, 4)); b.add('chrome', k.rod([0, 6.1, -39.5], [0, 7.5, -39.5], .03, STEEL, .025, 6));
}

function fittings(b, h, k) {
  const steel = { wires: 3, gap: 1.6, r: .025 }, round = (p, y, z, height, inset = .28) => rail(b, along(p, y, { from: vAt(plan(p), z), inset, n: 26 }), { ...steel, h: height });
  round(DECK2, UPPER, 20.9, 1.12); round(DECK3, BRIDGE, 16.4, 1.1); round(DECK4, SUN, 12.9, 1.1, 1.0); { const p = { front: -2.2, back: 7, half: 4.4, nose: 3, square: 2.5, corner: .1 }, f = plan(p), n = b.far ? 6 : 24; rail(b, Array.from({ length: n + 1 }, (_, i) => { const [x, z] = f(i / n * vAt(f, 5.2)); return [x, 12.02, z]; }), { ...steel, h: .46, wires: 1 }); }
  ensign(b, [0, 6.2, 33.5], { kind: 'red', long: 1.8, staff: 2.3, lean: .55 }); if (b.far) return;
  for (const s of [-1, 1]) { sofa(b, [s * 2.7, MAIN, 37.6], 4.2, .95, { hex: 0xb9bab8, pillows: 0xd2603a }); sofa(b, [s * 5.05, MAIN, 35.4], 3.0, .95, { turn: s * Math.PI / 2, hex: 0xb9bab8, pillows: 0x1c9b98 }); table(b, [s * 2.5, MAIN, 35.7], 1.5, 1.5, { high: .42, hex: 0x8a4a22 }); bollard(b, [s * 5.35, MAIN, 33.8], 1.1); b.add('chrome', k.cyl(.24, .3, .5, STEEL, 16, s * 5.3, MAIN + .28, 32.3), k.cyl(.34, .34, .08, STEEL, 16, s * 5.3, MAIN + .56, 32.3)); }
  b.add('timber', oval(0, MAIN + .74, 29.3, 1.0, 2.6, 0x7a3f1e)); for (const z of [28.0, 30.6]) b.add('chrome', k.cyl(.12, .2, .7, STEEL, 12, 0, MAIN + .36, z)); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) chair(b, [s * 1.35, MAIN, 27.4 + i * .95], s * Math.PI / 2, 0xe6dfd0, 0x3b2a20);
  for (const s of [-1, 1]) { const a = Array.from({ length: 5 }, (_, i) => -.62 + i * .31); for (const q of a) b.add('cloth', k.put(pad(1.05, .42, .9, 0x2b2d30, 0, 0, 0, { soft: .06 }), { at: [s * (2.6 + Math.sin(q) * 1.6 * 1), UPPER, 28.6 - Math.cos(q) * .55 + .3], rot: [0, s * q * .6, 0] })); b.add('leather', pad(2.7, .05, 1.1, 0x121315, s * 2.55, UPPER + .7, 30.3, { soft: .02 })); for (const x of [-.8, .8]) b.add('chrome', k.cyl(.16, .24, .7, STEEL, 14, s * 2.55 + x, UPPER + .35, 30.3)); for (const x of [-.9, .3]) b.add('cloth', k.cyl(.32, .26, .45, 0xf0eee8, 14, s * (2.6 + x), UPPER + .24, 31.5)); }
  const poolZ = 22.6, ring = (r, y, q = 1) => Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI * 2; return [Math.cos(a) * r * 1.55, y, poolZ + Math.sin(a) * r * q]; }); b.add('gel', sheet([ring(1.75, BRIDGE), ring(1.75, BRIDGE + .85), ring(1.72, BRIDGE + .9), ring(1.5, BRIDGE + .9), ring(1.5, BRIDGE + .7)], W, true, true)); b.add('water', sheet([ring(1.5, BRIDGE + .74), ring(.001, BRIDGE + .74)], 0x3fb3bd, true, true));
  for (let i = 0; i < 8; i++) { const a = -1.1 + i * .314; b.add('cloth', k.put(pad(.98, .5, 1.0, 0x55585c, 0, 0, 0, { soft: .07 }), { at: [Math.sin(a) * 3.35, BRIDGE, poolZ + .35 + Math.cos(a) * 1.95], rot: [0, a * .75, 0] }), k.put(pad(.8, .4, .18, i % 2 ? 0x17191c : 0xe9e7e0, 0, 0, 0, { soft: .05 }), { at: [Math.sin(a) * 2.85, BRIDGE + .5, poolZ + .3 + Math.cos(a) * 1.55], rot: [.2, a * .75, 0] })); }
  loungers(b, [-3.4, BRIDGE, 19.2], 2, 1.1, 0xe9e7e0); loungers(b, [3.4, BRIDGE, 19.2], 2, 1.1, 0xe9e7e0); sofa(b, [0, BRIDGE, 16.2], 2.6, .95, { turn: Math.PI, hex: 0xf0eee8 }); for (const s of [-1, 1]) { b.add('cloth', k.cyl(.12, .16, 2.3, 0xf0eee8, 10, s * 4.6, BRIDGE + 1.35, 20.6)); b.add('chrome', pipe([[s * 4.6, BRIDGE + 2.6, 20.6], [s * 4.75, BRIDGE + 2.5, 18.8], [s * 4.75, BRIDGE, 18.8]], .035, STEEL, 6)); }
  for (let i = 0; i < 3; i++) { const a = i * 2.09 + Math.PI; for (const d of [-.45, 0, .45]) b.add('cloth', k.put(pad(1.0, .7, .85, 0xeeebe3, 0, 0, 0, { soft: .12 }), { at: [Math.sin(a + d) * 1.9, SUN, 14.0 + Math.cos(a + d) * 1.45], rot: [0, a + d, 0] })); } b.add('cloth', k.cyl(.75, .75, .42, 0xeeebe3, 24, 0, SUN + .21, 14.0));
  b.add('gel', k.cyl(1.35, 1.45, .75, W, 32, 0, 12.0, .2)); b.add('water', k.cyl(1.1, 1.1, .02, 0x7fd0d2, 32, 0, 12.39, .2)); for (const s of [-1, 1]) { b.add('cloth', pad(1.7, .3, 2.4, 0xc7d6d6, s * 2.5, 11.75, .2, { soft: .06 })); for (let i = 0; i < 5; i++) b.add('cloth', k.put(pad(.62, .4, .16, 0x1ea3b0, 0, 0, 0, { soft: .05 }), { at: [s * (1.6 + i * .46), 12.0, -1.35 + i * i * .16], rot: [0, -s * (.25 + i * .24), 0] })); }
  for (const [x, y, z, run, rise] of [[-4.6, MAIN, 26.6, -3.2, UPPER - MAIN], [4.6, UPPER, 25.6, -3.0, BRIDGE - UPPER], [-3.6, BRIDGE, 16.8, -2.6, SUN - BRIDGE]]) flight(b, [x, y, z], .85, run, rise);
}
const oval = (x, y, z, a, c, hex) => { const n = 30, ring = (q, yy) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI * 2; return [x + Math.cos(t) * a * q, yy, z + Math.sin(t) * c * q]; }); return sheet([ring(.97, y - .05), ring(1, y - .02), ring(.99, y), ring(.001, y)], hex, true, true); };

export function build(k, detail) {
  const b = new Boat(detail);
  b.quad = (half, y0, y1, z, face = 1) => sheet([[[-half, y0, z], [half, y0, z]], [[-half, y1, z], [half, y1, z]]], 0x1b2529, face < 0);
  b.level2 = (x0, x1, y, z0, z1, hex) => sheet([[[x0, y, z0], [x1, y, z0]], [[x0, y, z1], [x1, y, z1]]], hex, true);
  const h = hull(b); stern(b, h); decks(b, h); flanks(b); houses(b); top(b, k); foredeck(b, h, k); fittings(b, h, k);
  return b.done();
}
