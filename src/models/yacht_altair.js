import { Boat, pad } from '../port/boats/boat.js';
import { sheet, pipe, mix, curve } from '../port/boats/lines.js';
import { deck, bulwark, strake, inlay } from '../port/boats/hull.js';
import { house, slab, plan, vAt } from '../port/boats/house.js';
import { surveyed, skin, breasthook, panes, along, eye, radome, flight, flank, standing, tier } from '../port/boats/survey.js';
import { bollard } from '../port/boats/ship.js';
import { rail, edge, stairs, sofa, sunpad, chair, table, ensign, name, anchorlight, searchlight, strip, STEEL } from '../port/boats/outfit.js';

const L = 49.9, B = 9, W = 0xf3f3f1, SHADE = 0xe8e7e1, BLACK = 0x15181b, GLASS = 0x10151a, TEAK = 0xa5835c, CLOTH = 0xe9e6dc, GREY = 0x98a1a6;
const MAIN = 2.0, UPPER = 4.6, SUN = 7.2, PLATFORM = .6, CUT = 10.86;

export const meta = {
  id: 'yacht_altair', name: 'Altair', vessel: 'altair',
  about: 'Black glass in long leaf shapes, a white arch that leaps over it, a black mast. Built at Oss in 2016 as Akoya, grey for years as My Loyalty, white since her refit of 2025.',
  kind: 'boat', hull: { length: L, beam: B, draught: 2.5, height: 15.8, deck: PLATFORM, stern: [0, PLATFORM, 24.6], cleats: [[-3.3, PLATFORM, 24.2], [3.3, PLATFORM, 24.2], [-1.9, 3.9, -20.6], [1.9, 3.9, -20.6]], fenders: [[-4.4, 1.9, 17], [4.4, 1.9, 17], [-4.45, 1.9, 9], [4.45, 1.9, 9], [-4.45, 1.9, 1], [4.45, 1.9, 1], [-4.35, 1.9, -7], [4.35, 1.9, -7]] },
};

const LINES = {
  z0: -24.95, z1: 24.6, fore: -14, after: 17, depth: .8, count: 54, countFar: 15, tuck: y => y < .63 ? [1.2, .7] : [.55, .25],
  stem: [[-.8, -18.7], [0, -19.89], [1.06, -21.63], [2.3, -23.3], [3.59, -24.85], [3.75, -24.95], [6.2, -24.95]],
  stern: [[.62, 24.6], [.64, 24.45], [1.2, 23.85], [1.8, 23.2], [2.4, 22.6], [2.78, 22.2], [7, 22.2]],
  sheer: [[[-24.95, 3.95], [-23.5, 4.12], [-20, 4.54], [-17, 4.84], [-12, 5.27], [-7.5, 5.77], [-1.6, 6.05], [.5, 6.08], [1.3, 5.85], [2, 5.58], [2.7, 5.45], [9.6, 5.48], [10.8, 5.48]], [[CUT, 2.76], [18, 2.84], [22.2, 2.78]]],
  table: [
    [0, [[0, .04], [4, 1.05], [8, 2.2], [12, 3.05], [18, 3.72], [26, 3.92], [44, 3.9]]],
    [2, [[0, .06], [1, .62], [3, 1.6], [6, 2.62], [8.3, 3.25], [13, 3.75], [20, 4.06], [28, 4.15], [47, 4.1]]],
    [3.7, [[0, .3], [.4, .86], [1, 1.3], [2.1, 1.88], [4.8, 2.82], [7.5, 3.36], [10.2, 3.68], [15.6, 3.98], [22, 4.16], [30, 4.2], [48, 4.14]]],
    [5.4, [[0, .3], [.4, .82], [1, 1.24], [2.1, 1.8], [4.8, 2.72], [7.5, 3.27], [10.2, 3.6], [15.6, 3.92], [22, 4.08], [30, 4.1], [48, 4.05]]],
  ],
};
const BAND = { low: [[-14.06, 3.33], [-7, 3.18], [1.16, 3.05], [6.1, 3.05], [6.7, 2.98], [7.2, 2.86], [12.45, 2.8]], high: [[-14.06, 3.4], [-13.4, 3.64], [-11.64, 3.95], [-7.8, 4.18], [-1.84, 4.28], [2.65, 4.2], [5.95, 3.99], [8.36, 3.58], [10.48, 3.08], [12.45, 2.8]] };
const DECK2 = { front: 4, back: 16.9, half: 4.02, aft: 3.92, nose: .1, square: 30, corner: 2.3, tail: 1.8 }, DECK3 = { front: -3.3, back: 13.1, half: 3.36, aft: 3.4, nose: 3, square: 2.4, corner: 2.1, tail: 1.5 };

function hull(b) {
  const h = surveyed(LINES, b.far), fine = !b.far;
  skin(b, h, [
    { rows: fine ? [-.78, -.5, -.2, 0, .2] : [-.78, 0, .2], hex: BLACK, end: {} }, { rows: [.2, .26], hex: W, end: {} }, { rows: [.26, .3], hex: GREY, end: {} }, { rows: [.3, .62], hex: W, end: { bulge: 0 } }, { rows: [.62, .64], hex: W },
    { rows: fine ? [.64, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 7] : [.64, 2, 3, 4.1, 7], hex: W },
  ]);
  inlay(b, h, { z0: -14.06, z1: CUT, low: BAND.low, high: BAND.high, round: 0, hex: GLASS, off: b.far ? .02 : .015, n: b.far ? 9 : 34 });
  const ledge = [[-14.8, 1.98], [-10, 2.03], [-2, 2.06], [7.2, 2.0], [11, 1.8], [12.6, 1.62], [14.4, 1.4], [16.3, 1.1], [19, .72], [21, .56]].map(([z, y]) => [h.tAtZ(z), y]);
  strake(b, h, { t0: h.tAtZ(-14.8), t1: h.tAtZ(21), y: ledge, r: [.16, .2], slot: 'gel', hex: W, n: b.far ? 9 : 44 });
  { const n = b.far ? 3 : 18, zs = Array.from({ length: n + 1 }, (_, i) => mix(13.6, 24.35, i / n)), row = (y, out) => zs.map(z => { const p = h.at(h.tAt(z, y), y), q = Math.min(1, (z - 13.6) / 3.2, (24.5 - z) / .9); return [p[0] - .01 + out * q, mix(.45, y, .3 + .7 * q), p[2]]; }); b.add('gel', mirror2([row(.32, 0), row(.36, .24), row(.36, .24), row(.56, .28), row(.56, .28), row(.63, 0)], W)); }
  if (!fine) { for (const z of [5.26, 4.09, 1.72, -.66, -1.84, -4.24, -5.43]) inlay(b, h, { z0: z - .15, z1: z + .15, low: .96, high: 1.56, round: 0, hex: GLASS, off: .02, n: 1 }); return h; }
  strake(b, h, { t0: h.tAtZ(-14.7), t1: h.tAtZ(21), y: t => curve(ledge)(t) + .125, r: [.06, .06], slot: 'gel', hex: GREY, n: 44 });
  for (const z of [5.26, 4.09, 1.72, -.66, -1.84, -4.24, -5.43]) inlay(b, h, { z0: z - .15, z1: z + .15, low: .96, high: 1.56, round: .12, hex: GLASS, off: .02, frame: .04, n: 1 });
  for (const z of [-7.79, -10.17, -11.37, -12.59]) inlay(b, h, { z0: z - .28, z1: z + .28, low: 1.07, high: 1.37, round: .4, hex: GLASS, off: .02, frame: .04, n: 1 });
  for (let i = 0; i < 8; i++) { const z = 15.95 - i * 1.2; inlay(b, h, { z0: z - .5, z1: z + .5, low: 2.02, high: 2.24, round: .35, hex: 0x202427, slot: 'gel', off: .012, frame: .02, frameSlot: 'gel', frameHex: 0xc9c9c4, n: 1 }); }
  for (const z of [20.28, 18.15]) inlay(b, h, { z0: z - .22, z1: z + .22, low: 2.02, high: 2.24, round: .5, hex: 0x2a2e31, slot: 'gel', frame: .05, n: 1 }); inlay(b, h, { z0: -1.25, z1: -.9, low: 2.19, high: 2.33, round: .4, hex: 0x202427, slot: 'gel', frame: .03, n: 1 });
  inlay(b, h, { z0: -22.06, z1: -17.68, low: [[-22.06, 3.08], [-17.7, 3.1]], high: [[-22.06, 3.33], [-17.7, 3.32]], round: .3, hex: 0x4a4f52, slot: 'gel', frame: .05, n: 8 });
  for (let i = 0; i < 9; i++) { const z = -21.7 + i * .46, p = h.at(h.tAt(z, 3.2), 3.2); for (const s of [-1, 1]) b.add('chrome', pipe([[s * (p[0] + .02), 3.08, z], [s * (p[0] + .05), 3.34, z]], i % 3 ? .02 : .05, STEEL, 6)); }
  inlay(b, h, { z0: -18.65, z1: -17.6, low: .3, high: 1.08, round: .05, lean: -.45, off: .03, slot: 'chrome', hex: 0x6f767a, frame: .05, n: 2 });
  eye(b, h, -.05, 5.34, .42, { thick: .035, hex: 0x5e666b }); const e = h.at(h.tAt(-.05, 5.34), 5.34); for (const s of [-1, 1]) b.add('chrome', pipe([[s * (e[0] + .015), 5.08, .18], [s * (e[0] + .015), 5.62, -.02], [s * (e[0] + .015), 5.08, -.25]], .03, 0x5e666b, 5), pipe([[s * (e[0] + .015), 5.24, .22], [s * (e[0] + .015), 5.36, -.3]], .025, 0x5e666b, 5));
  const line = (list, close) => { const q = (close ? [...list, list[0]] : list).map(([z, y]) => { const p = h.at(h.tAt(z, y), y); return [p[0] + .003, y, z]; }); b.add('gel', [-1, 1].map(s => pipe(q.map(([x, y, z]) => [s * x, y, z]), .007, 0xaeada8, 3))); }; line([[5.6, 2.3], [5.6, 2.98], [2.7, 2.98], [2.7, 2.3]], true); line([[1.9, 2.3], [1.9, 2.98], [1.0, 2.98], [1.0, 2.3]], true); line([[-8.6, 4.85], [-8.6, 5.35], [-10.3, 5.35], [-10.3, 4.85]], true);
  { const p = [[-1.0, 3.1], [-1.35, 3.06], [-3.0, 4.2], [-2.6, 4.2]].map(([z, y]) => { const q = h.at(h.tAt(z, y), y); return [q[0] + .035, y, z]; }); b.add('gel', mirror2([[p[1], p[0]], [p[2], p[3]]], W)); }
  return h;
}
const mirror2 = (rows, hex) => [sheet(rows, hex, true), sheet(rows.map(r => r.map(([x, y, z]) => [-x, y, z])), hex)];

/** The stern: a curved garage door with the name between two flights of stairs, inside the shoulders of the hull; the fixed bathing platform. */
function stern(b, h) {
  const T = b.far ? [.64, 2.78] : [.64, 1.2, 1.8, 2.4, 2.78], face = s => [true, false].forEach(turn => b.add('gel', sheet(T.map(y => { const [x, , z] = h.at(1, y); return [0, .5, 1].map(q => [s * mix(x, 3.62, q), y, z + .06 * Math.sin(q * Math.PI / 2)]); }), W, turn))); face(1); face(-1);
  const wall = (x, pts, side) => standing(b, pts, x, { thick: .08, side, hex: W }); for (const s of [-1, 1]) { wall(3.66, [[21, .6], [21, 2.78], [22.22, 2.78], [23.2, 1.8], [24.45, .6]], s); wall(2.62, [[21.6, .6], [21.6, 2.66], [22.5, 2.66], [23.5, 1.7], [24.25, .6]], s); stairs(b, [s * 3.14, PLATFORM, 24.0], .95, 2.4, MAIN - PLATFORM, { hex: W, n: 7 }); }
  const n = b.far ? 3 : 14, U = b.far ? [0, 1] : [0, .1, .3, .55, .8, 1], P = [[2.66, 22.3], [2.62, 22.62], [2.3, 23.0], [1.7, 23.5], [1.1, 23.95], [.62, 24.2]], at = (x, u) => { const i = Math.min(4, Math.floor(u * 5)), q = u * 5 - i, y = mix(P[i][0], P[i + 1][0], q), z = mix(P[i][1], P[i + 1][1], q); return [x * 2.58, y, z + .22 * (1 - x * x)]; };
  b.add('gel', sheet(U.map(u => Array.from({ length: n + 1 }, (_, i) => at(i / n * 2 - 1, u))), W, true), sheet([0, 1].map(q => Array.from({ length: n + 1 }, (_, i) => { const f = at(i / n * 2 - 1, 0); return q ? f : [f[0], f[1], 21.6]; })), W, true), sheet([[[-2.58, MAIN, 21.6], [2.58, MAIN, 21.6]], [[-2.58, 2.66, 21.6], [2.58, 2.66, 21.6]]], W, true));
  const A = h.stations.filter(t => h.zAt(t, .6) > 20.8).map(t => { const [x, , z] = h.at(t, .6); return [x, z]; }), top = (d, y, slot, hex) => b.add(slot, sheet(A.map(([x, z], i) => [[-Math.max(.1, x - d), y, i === A.length - 1 ? z - d : z], [Math.max(.1, x - d), y, i === A.length - 1 ? z - d : z]]), hex, true)); top(-.02, .625, 'gel', W); top(.16, b.far ? .66 : .64, 'teak', TEAK);
  if (b.far) return;
  const line = (list, r, slot, hex) => b.add(slot, pipe(list.map(([x, u]) => { const p = at(x, u); return [p[0], p[1] + .012, p[2] + .014]; }), r, hex, 4)); line([...[.99, .75, .5, .25, .12].map(u => [-.9, u]), ...[-.5, 0, .5].map(x => [x, .12]), ...[.12, .25, .5, .75, .99].map(u => [.9, u])], .01, 'gel', 0x85898b);
  const p = at(0, .5); name(b, [0, p[1] + .02, p[2] + .045], 'ALTAIR', { w: 2.3, h: .62, tilt: -.72, sub: 'GEORGE TOWN', colour: '#5d6469', space: '14px', key: 'ALTAIR-stern' });
  for (const s of [-1, 1]) { b.add('chrome', pipe([[s * 2.72, .64, 24.2], [s * 2.72, 1.5, 24.0], [s * 2.72, 3.2, 22.2], [s * 2.72, 3.2, 21.7]], .022, STEEL, 6), pipe([[s * 3.56, .64, 24.2], [s * 3.56, 1.5, 24.0], [s * 3.56, 2.9, 22.4]], .022, STEEL, 6)); bollard(b, [s * 3.95, 2.0, 20.6], .8); bollard(b, [s * 3.35, .65, 24.2], .55); }
  strip(b, [[-3, .22, 24.6], [0, .22, 24.62], [3, .22, 24.6]], .012, 0x8fd8e6, false);
}

function decks(b, h) {
  breasthook(b, h, { hex: W });
  const t = z => h.tAtZ(z), fore = z => z < -14.8 ? 3.85 : 4.6; deck(b, h, { t1: t(-14.7), y: q => Math.min(3.85, h.sheer(q) - .3), inset: .2, edge: .12, hex: TEAK }); deck(b, h, { t0: t(-14.7), t1: t(CUT) - 1e-4, y: UPPER, inset: .2, edge: .12, hex: TEAK });
  bulwark(b, h, { t1: t(-14.7), y: q => Math.min(fore(h.middle(q)), h.sheer(q) - .3), thick: .2, hex: W, cap: 'gel', capHex: W, capHigh: .04 }); bulwark(b, h, { t0: t(-14.7), t1: t(CUT) - 1e-4, y: UPPER, thick: .2, hex: W, cap: 'gel', capHex: W, capHigh: .04 });
  { const x = h.halfAt(t(-14.7), 4.2) - .03; b.add('gel', sheet([[[-x, 3.85, -14.7], [x, 3.85, -14.7]], [[-x, 4.6, -14.7], [x, 4.6, -14.7]]], W, true)); }
  deck(b, h, { t0: t(CUT), t1: h.tAt(22.0, MAIN), y: MAIN, inset: .18, edge: .1, hex: TEAK }); bulwark(b, h, { t0: t(CUT), t1: 1, y: MAIN, thick: .2, hex: W, cap: 'gel', capHex: W, capHigh: .03 });
  tier(b, { low: { ...DECK2, back: 19.45, half: 4.14, aft: 4.0, corner: 2.6, tail: 2.2 }, lowY: [[4, 4.18], [19.5, 4.18]], top: DECK2, topY: [[4, 5.47], [13, 5.45], [16.3, 5.36], [17, 5.3]], floor: UPPER, start: 9.5, teakFrom: 9.5, hex: W, under: SHADE, wood: TEAK, lights: [[18, [1, 2.6]], [16, [1, 2.8]], [14, [1, 2.8]], [12, [1, 2.8]]] });
  const X = z => h.halfAt(t(Math.min(z, 10.8)), 4.1) - .01, arch = { z0: CUT - .02, z1: 15.35, lo: [[10.8, 2.98], [12.45, 2.74], [15.4, 2.74]], hi: [[10.8, 3.9], [13.21, 3.36], [15.35, 2.78]] };
  flank(b, X, { z0: 10.8, z1: 15.2, lo: [[10.8, 3.9], [12.6, 4.1], [15.2, 4.17]], hi: 4.2, hex: W, n: b.far ? 2 : 6, rows: 1 }); if (!b.far) flank(b, z => X(z) - .1, { z0: 10.8, z1: 15.2, lo: [[10.8, 3.9], [12.6, 4.1], [15.2, 4.17]], hi: 4.2, hex: W, n: 6, rows: 1, back: true });
  flank(b, X, { ...arch, hex: W, n: b.far ? 3 : 12 }); flank(b, X, { z0: 10.7, z1: 12.5, lo: 2.7, hi: [[10.7, 3.02], [12.5, 2.72]], off: -.03, slot: 'pane', hex: GLASS, n: 3 }); if (!b.far) { flank(b, z => X(z) - .16, { ...arch, hex: W, n: 12, rows: 1, back: true }); const zs = Array.from({ length: 13 }, (_, i) => mix(CUT, 15.35, i / 12)), hi = curve(arch.hi); b.add('gel', mirror2([zs.map(z => [X(z), hi(z), z]), zs.map(z => [X(z) - .18, hi(z), z])], W).reverse()); }
  tier(b, { low: { front: -7.8, back: 15.16, half: 3.9, aft: 3.86, nose: 4.6, square: 2.3, corner: 2.4, tail: 1.9 }, lowY: [[-7.8, 6.5], [-4.9, 6.58], [-1.9, 6.6], [0, 6.46], [2.6, 6.62], [5.6, 6.64], [8.4, 6.46], [15.2, 6.55]], top: DECK3, topY: [[-3.3, 7.62], [0, 7.75], [6, 7.75], [9.2, 7.66], [11, 7.52], [13.1, 7.5]], floor: SUN, dome: 7, teakFrom: -3, hex: W, under: SHADE, wood: TEAK, lights: [[14, [1, 2.4]], [12, [1, 2.8]], [10, [3.6]], [6, [3.6]], [2, [3.6]]] });
}

function houses(b, h) {
  const wall = (low, y0, y1, glass, o = {}) => house(b, { y0, y1, low, high: o.high ?? low, hex: BLACK, bands: [{ from: o.from ?? y0 + .12, to: o.to ?? y1 - .12, inset: .02, edge: 0x0a0b0c, hex: 0x1a2429, ...glass }] });
  const M = { front: 9, back: 15.2, half: 2.95, nose: .05, square: 30, corner: .9, tail: .7 }; wall(M, MAIN, 4.3, { ...panes(plan(M), [[9.4, 11], [11.1, 12.7], [12.8, 14.3]]), end: 1 });
  const U = { front: .4, back: 11.2, half: 3.1, nose: .05, square: 30, corner: .5 }; wall(U, UPPER, b.far ? 6.45 : 6.6, { ...panes(plan(U), [[.8, 2.4], [2.5, 4.1], [4.2, 5.8], [5.9, 7.5], [7.6, 9.2], [9.3, 10.6]]), end: 1 });
  const F = { front: -8.7, back: .6, half: 3.35, nose: 3.4, square: 2.35, corner: .1 }, T = { ...F, front: -7.3, half: 3.2, nose: 3.3 }; wall(F, 4.6, b.far ? 6.46 : 6.56, { ...panes(plan(F), [[-4.8, -3], [-2.9, -.9], [-.8, .4]], { front: [.045, .125, .2, .27, .33] }) }, { from: 5.72, high: T });
  if (b.far) return;
  for (const s of [-1, 1]) { b.add('gel', pipe([[s * 3.55, MAIN, 17.7], [s * 3.55, 4.2, 17.7]], .11, W, 12), pipe([[s * 3.1, UPPER, 12.95], [s * 3.1, 6.6, 12.95]], .1, W, 12)); b.add('gel', pad(1.3, 2.2, 1.6, W, s * 3.3, MAIN, 14.6, { soft: .3 })); }
  for (const x of [-1.2, 0, 1.2]) { b.add('gel', pipe([[x, MAIN, 15.23], [x, 4.2, 15.23]], .03, 0x0a0b0c, 4), pipe([[x, UPPER, 11.23], [x, 6.5, 11.23]], .03, 0x0a0b0c, 4)); }
}

/** A slab of wall on both sides between two curves, with its inner face and edges. */
function rib(b, X, z0, z1, lo, hi, thick, hex, n) {
  const a = curve(lo), c = curve(hi), N = b.far ? Math.max(2, Math.round(n / 4)) : n, zs = Array.from({ length: N + 1 }, (_, i) => mix(z0, z1, i / N)), p = (z, y, d) => [X(y) - d, y, z], row = (f, d) => zs.map(z => p(z, f(z), d));
  b.add('gel', mirror2([row(a, 0), row(c, 0)], hex), mirror2([row(c, 0), row(c, thick)], hex), mirror2([row(c, thick), row(a, thick)], hex), mirror2([row(a, thick), row(a, 0)], hex)); for (const [z, f] of [[z0, 1], [z1, 0]]) { const q = [[p(z, a(z), 0), p(z, c(z), 0)], [p(z, a(z), thick), p(z, c(z), thick)]]; b.add('gel', f ? mirror2(q, hex) : mirror2([q[1], q[0]], hex)); }
}

function top(b, k) {
  const X = y => 3.42 - (y - 7.4) * .24, crown = [[-3.3, 7.6], [-2.4, 7.72], [-.7, 7.92], [1.2, 8.22], [3, 8.56], [4.6, 8.84], [6.2, 9.0], [7.4, 8.98], [7.9, 8.7], [8.6, 8.22], [9.4, 7.9], [11.4, 7.54]], hole = [[1.2, 8.08], [2.2, 8.34], [3.4, 8.56], [4.7, 8.66], [5.4, 8.5], [5.9, 8.12]], c = curve(crown), below = z => c(z) - .2;
  rib(b, X, -3.2, 1.2, 7.5, z => c(z) - .24, .22, W, 8); rib(b, X, 1.2, 5.9, 7.5, [[1.2, 7.98], [5.9, 8.0]], .22, W, 6); rib(b, X, 5.9, 11.3, 7.45, crown, .24, W, 16); rib(b, X, 1.2, 5.9, z => Math.min(curve(hole)(z), c(z) - .16), z => c(z) - .02, .24, W, 12);
  rib(b, y => X(y) + .015, -3.2, 5.6, z => mix(c(z) - .26, c(z) - .1, Math.max(0, (z - 2) / 3.6)), z => c(z) + .03, .28, BLACK, 18);
  slab(b, { front: 4.5, back: 8.0, half: 2.9, nose: .2, square: 12, corner: .25 }, 9.28, { thick: .26, soft: .1, hex: W, under: SHADE, lights: 0 });
  { const lo = curve([[2.7, 9.12], [3.3, 9.05], [5.4, 9.0], [7.5, 9.1], [8.6, 9.52], [9.65, 10.02]]), hi = curve([[2.7, 9.16], [3.6, 9.42], [5.4, 9.71], [7.5, 9.94], [9, 10.05], [9.65, 10.06]]); rib(b, y => 2.92 + (y - 9) * .34, 2.7, 9.65, z => lo(z), z => hi(z), .16, W, 16); }
  const T = b.far ? 3 : 6, tube = (p, q, r = .03, hex = BLACK) => b.add('gel', k.rod(p, q, r, hex, r, T)), post = [[9.2, .42, .62], [11.2, .3, .42], [11.2, .001, .001]].map(([y, w, d]) => [[-w, -d], [w, -d], [w, -d], [w, d], [w, d], [-w, d], [-w, d], [-w, -d]].map(([x, z]) => [x, y, 6.95 + z + (y - 9.2) * .02])); b.add('gel', sheet(post, BLACK, true));
  for (const x of [-.2, .2]) for (const z of b.far ? [6.95] : [6.78, 7.12]) tube([x, 11.1, z], [x, 15, z], b.far ? .06 : .035); for (const y of b.far ? [12.3, 14.4] : [11.6, 12.0, 12.35, 12.8, 13.2, 13.6, 14.0, 14.4, 14.75]) tube([-.2, y, 6.95], [.2, y, 6.95], .025);
  for (const [y, w] of [[14.97, .65], [14.42, .48], [12.83, .62], [12.3, .48]]) tube([-w, y, 6.95], [w, y, 6.95], .035); b.add('gel', k.box(4.2, .12, .36, BLACK, 0, 10.2, 6.9)); for (const s of [-1, 1]) radome(b, [s * 1.58, 10.28, 6.85], .71, 1.6);
  b.add('gel', k.cyl(.12, .15, .42, W, b.far ? 5 : 10, -1.75, 9.48, 6.2), k.put(k.box(1.5, .1, .13, W), { at: [-1.75, 9.78, 6.2], rot: [0, .15, 0] }));
  for (const s of [-1, 1]) { b.add('gel', k.rod([s * 3.13, 7.7, -3.2], [s * 3.38, 17.9, -3.1], .03, W, .01, b.far ? 3 : 5), k.put(k.cyl(.14, .17, .9, W, b.far ? 5 : 12, 0, 0, 0), { at: [s * 3.98, 6.88, 8.3], rot: [0, 0, Math.PI / 2] })); if (b.far) continue; b.add('pane', k.cyl(.11, .11, .24, BLACK, 10, s * 4.2, 7.08, 8.1)); tube([s * .55, 14.97, 6.95], [s * .4, 15.75, 6.95], .02, W); b.add('gel', k.cyl(.06, .06, .12, W, 8, s * .4, 15.72, 6.95)); for (const y of [14.6, 14.2, 12.5, 12.1]) b.add('gel', k.cyl(.07, .07, .18, BLACK, 8, s * .36, y, 6.85)); searchlight(b, [s * 2.2, 7.25, -5.0]); }
  if (!b.far) { b.add('gel', k.cyl(.13, .15, .3, W, 12, 1.85, 9.42, 6.3), k.ball(.16, W, 1.85, 9.66, 6.3), k.cyl(.1, .1, .3, W, 10, .1, 13.0, 6.6)); const f = plan({ front: -4.45, back: 4, half: 3.05, nose: 2.7, square: 2.4, corner: .1 }), q = Array.from({ length: 27 }, (_, i) => f((i / 13 - 1) * vAt(f, -1.8))); b.add('pane', sheet([q.map(([x, z]) => [x, 7.5 + .06 * (z + 4.4), z]), q.map(([x, z]) => [x * .96, 7.9, z + .18])], 0x1c2529, true), sheet([q.map(([x, z]) => [x, 7.5 + .06 * (z + 4.4), z]), q.map(([x, z]) => [x * .96, 7.9, z + .18])], 0x1c2529)); b.add('chrome', pipe(q.map(([x, z]) => [x * .96, 7.91, z + .18]), .02, STEEL, 5)); }
  anchorlight(b, [0, 15.35, 6.95]);
}

/** Cloth stretched between points: rows from fore to aft, each from port to starboard, seen from both sides. */
const sail = (b, rows) => b.add('cloth', sheet(rows, CLOTH, true), sheet(rows.map(r => r.map(([x, y, z]) => [x, y - .015, z])), CLOTH, false));

function awnings(b, k) {
  const spread = (z0, y0, x0, z1, y1, x1, sag) => { const n = b.far ? 2 : 8, m = b.far ? 2 : 8; sail(b, Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return Array.from({ length: m + 1 }, (_, j) => { const v = j / m * 2 - 1, half = mix(x0, x1, u) - .16 * Math.sin(u * Math.PI); return [v * half, mix(y0, y1, u) + sag * u * (1 - v * v) - .1 * Math.sin(u * Math.PI) * (1 - v * v), mix(z0, z1, u) - .28 * (1 - v * v) * u ** 4]; }); })); };
  spread(17.6, 4.2, 3.75, 21.55, 3.86, 3.85, .22); spread(13.4, 6.55, 3.5, 17.6, 6.32, 3.42, .16); spread(-16.5, 6.85, 1.75, -12.0, 6.85, 1.75, 0);
  if (b.far) return; for (const s of [-1, 1]) { b.add('chrome', pipe([[s * 3.85, 3.86, 21.55], [s * 3.95, 2.8, 21.9]], .028, STEEL, 6), pipe([[s * 3.42, 6.32, 17.6], [s * 3.55, 5.3, 16.6]], .026, STEEL, 6)); for (const z of [-16.4, -14.2, -12.1]) b.add('gel', k.rod([s * 1.72, z < -15 ? 5.0 : 4.7, z], [s * 1.72, 6.85, z], .03, W, .03, 6)); }
}

function foredeck(b, h, k) {
  const boxed = (z0, z1, half, y0, y1, nose, hex = W) => slab(b, { front: z0, back: z1, half, nose, square: 2.6, corner: .15 }, y1, { thick: y1 - y0, soft: .12, hex, lights: 0 }); boxed(-12.4, -6.4, 2.18, 4.5, 5.62, .3); boxed(-17.5, -14.55, 2.06, 3.8, 5.08, 1.7);
  if (b.far) return;
  sunpad(b, [0, 5.0, -15.6], 3.3, 1.9, { hex: 0xeeebe3, high: .22, head: false }); for (const s of [-1, 1]) sofa(b, [s * 1.6, 4.6, -13.45], 1.6, .75, { turn: s * Math.PI / 2, hex: 0xdcd6c8, pillows: 0xb98a4a }); sofa(b, [0, 4.6, -12.8], 2.4, .7, { turn: Math.PI, hex: 0xdcd6c8 }); for (const s of [-1, 1]) table(b, [s * .5, 4.6, -13.7], .6, .7, { high: .6 });
  for (const s of [-1, 1]) { b.add('chrome', k.cyl(.2, .25, .42, STEEL, 14, s * .55, 4.1, -18.3), k.cyl(.29, .29, .07, STEEL, 14, s * .55, 4.34, -18.3)); b.add('metal', k.rod([s * .55, 3.98, -18.6], [s * 1.5, 3.9, -19.9], .05, 0x8b9093, .05, 5)); bollard(b, [s * 1.75, 3.85, -20.7], .9); stairs(b, [s * 2.75, 3.85, -15.6], .85, -.9, .75, { hex: W, n: 4 }); const g = pad(.95, .1, .4, W, 0, 0, 0, { soft: .04 }); g.rotateY(s * .75); g.translate(s * 1.45, 4.1, -23.6); b.add('gel', g); }
  b.add('gel', k.cyl(.1, .12, .9, W, 12, 0, 4.4, -23.8), k.cyl(.13, .13, .08, W, 12, 0, 4.88, -23.8));
}

function fittings(b, h, k) {
  const steel = { wires: 3, gap: 1.35, r: .022 }, round = (p, y, z, high, inset = .2) => rail(b, along(p, y, { from: vAt(plan(p), z), inset, n: 26 }), { ...steel, h: high }); round(DECK3, 7.5, 9.6, 1.05, .28); round(DECK2, 5.3, 4.6, .32);
  rail(b, edge(h, h.tAtZ(13.6), h.tAt(22.0, 2.78), 2.78, .1, 16), { ...steel, h: .5, wires: 1 }); rail(b, Array.from({ length: 9 }, (_, i) => { const z = mix(6.9, 12.2, i / 8); return [4.12, 2.72, z]; }), { ...steel, h: .42, wires: 1 }); rail(b, edge(h, h.tAtZ(-16.8), h.tAtZ(-9.2), t => h.sheer(t) + .03, .1, 14), { ...steel, h: .42, wires: 1 }); rail(b, [[2.5, 2.66, 22.0], [0, 2.66, 22.2]], { ...steel, h: .5, wires: 1 });
  ensign(b, [0, 5.0, 17.9], { kind: 'red', long: 1.25, staff: 2.0, lean: .5 }); if (b.far) return;
  sofa(b, [0, MAIN, 21.1], 4.6, .85, { hex: 0xe7e2d6, pillows: 0x8d938a }); for (const s of [-1, 1]) { sofa(b, [s * 2.75, MAIN, 19.6], 2.0, .85, { turn: s * Math.PI / 2, hex: 0xe7e2d6, pillows: 0x8d938a }); b.add('timber', k.cyl(.45, .45, .05, 0x9c6a3a, 20, s * .8, MAIN + .42, 19.7)); chair(b, [s * .8, MAIN, 18.2], Math.PI, 0xe7e2d6, 0xb07a44); b.add('gel', k.cyl(.3, .24, .6, W, 14, s * 2.2, MAIN + .3, 16.9)); b.add('canvas', k.ball(.36, 0x35502f, s * 2.2, MAIN + .85, 16.9)); }
  sofa(b, [0, UPPER, 15.8], 4.2, .85, { hex: 0xe7e2d6, pillows: 0xc99a3c }); b.add('timber', oval(0, UPPER + .74, 13.2, 1.7, .72, 0x6a3a1c)); b.add('chrome', k.cyl(.2, .34, .7, STEEL, 14, 0, UPPER + .36, 13.2)); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; chair(b, [Math.sin(a) * 2.1, UPPER, 13.2 + Math.cos(a) * 1.15], a, 0xf0ede4, 0xb07a44); }
  sunpad(b, [0, SUN, 11.0], 4.6, 1.7, { hex: 0xf0ede4, high: .4 }); b.add('gel', k.box(.7, 1.0, 2.6, W, -.9, SUN + .5, 6.2)); b.add('metal', k.box(.85, .04, 2.8, 0x1b1d1f, -.9, SUN + 1.02, 6.2)); for (const z of [5.3, 6.2, 7.1]) b.add('timber', k.cyl(.17, .17, .06, 0xb07a44, 12, -.1, SUN + .72, z)); table(b, [1.7, SUN, 6.2], .9, 2.8, { hex: 0xb07a44 });
  b.add('gel', slabRing(k)); b.add('water', k.cyl(1.0, 1.0, .02, 0x6fcfd3, 28, 0, 7.93, -2.35)); for (const s of [-1, 1]) sunpad(b, [s * 2.05, SUN, -1.2], 1.3, 2.4, { hex: 0xf0ede4, high: .5 });
  for (const [x, y, z, run, rise] of [[2.6, MAIN, 18.0, -2.4, UPPER - MAIN], [2.4, UPPER, 13.9, -2.3, SUN - UPPER]]) flight(b, [x, y, z], .75, run, rise);
}
const slabRing = k => [k.cyl(1.35, 1.45, .75, W, 28, 0, 7.55, -2.35), k.cyl(1.38, 1.38, .06, W, 28, 0, 7.9, -2.35)];
const oval = (x, y, z, a, c, hex) => { const n = 30, ring = (q, yy) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI * 2; return [x + Math.cos(t) * a * q, yy, z + Math.sin(t) * c * q]; }); return sheet([ring(.97, y - .05), ring(1, y - .02), ring(.99, y), ring(.001, y)], hex, true, true); };

export function build(k, detail) {
  const b = new Boat(detail), h = hull(b);
  stern(b, h); decks(b, h); houses(b, h); top(b, k); awnings(b, k); foredeck(b, h, k); fittings(b, h, k);
  return b.done();
}
