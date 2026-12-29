import { Boat, pad } from '../port/boats/boat.js';
import { sheet, pipe, mix } from '../port/boats/lines.js';
import { deck, bulwark, strake, inlay } from '../port/boats/hull.js';
import { house, lid, plan, vAt } from '../port/boats/house.js';
import { surveyed, skin, breasthook, loft, panes, along, standing, porthole, eye, radome, flight } from '../port/boats/survey.js';
import { bollard, loungers } from '../port/boats/ship.js';
import { rail, edge, stairs, sofa, chair, ensign, name, anchorlight, strip, STEEL } from '../port/boats/outfit.js';

const L = 61, B = 11, W = 0xf1f1ee, SHADE = 0xe9e7e0, BLACK = 0x16181b, WALL = 0x1d2023, GLASS = 0x14191d, TEAK = 0x9a7f5f;
const MAIN = 2.75, UPPER = 5.4, BRIDGE = 8.15, SUN = 10.85, FRONT = -.87, PLATFORM = .75;

export const meta = {
  id: 'yacht_jubilee', name: 'Jubilee', vessel: 'jubilee',
  about: 'Nine tall black slots in her white bow and a black mast: built at Monnickendam in 2016 as Just J’s, she got her new name in June 2026.',
  kind: 'boat', hull: { length: L, beam: B, draught: 3.37, height: 20.6, deck: PLATFORM, stern: [0, PLATFORM, 30.45], cleats: [[-4.5, PLATFORM, 29.4], [4.5, PLATFORM, 29.4], [-3.2, 5.5, -22.8], [3.2, 5.5, -22.8]], fenders: [[-5.45, 2.55, 22], [5.45, 2.55, 22], [-5.45, 2.55, 14], [5.45, 2.55, 14], [-5.45, 2.55, 6], [5.45, 2.55, 6], [-5.45, 2.55, -2], [5.45, 2.55, -2], [-5.4, 2.55, -8], [5.4, 2.55, -8]] },
};

const LINES = {
  z0: -30.5, z1: 29.05, fore: -15, after: 17, depth: .8, tuck: y => y < .75 ? [1.25, 1.0] : [.6, .45],
  stem: [[-.8, -19.8], [0, -21.3], [.47, -21.75], [2.48, -24.55], [3, -25.7], [4.49, -28.03], [6.2, -30.5], [6.7, -30.5]],
  stern: [[.745, 30.05], [.755, 29.05], [1.44, 28.42], [2.12, 27.79], [2.8, 27.17], [3.48, 26.54], [6.6, 26.54]],
  sheer: [[[-30.5, 6.2], [-29.8, 6.42], [-28.4, 6.55], [-22, 6.55], [-18, 6.52], [-8, 6.55], [FRONT, 6.53]], [[FRONT, 3.32], [7.6, 3.13], [19.15, 3.13], [19.5, 3.2], [20.1, 3.43], [29.05, 3.48]]],
  table: [
    [0, [[0, .04], [2, .75], [4.5, 1.75], [8, 3.1], [12, 4.2], [16, 4.85], [21, 5.15], [30, 5.2], [51, 5.12]]],
    [1.75, [[0, .05], [2, 1.05], [4.5, 2.4], [7.3, 3.72], [10.8, 4.72], [13.6, 5.07], [18.9, 5.3], [26, 5.36], [54, 5.34]]],
    [3.2, [[0, .05], [3.3, 1.72], [4.65, 2.5], [8, 3.95], [11.5, 4.95], [16, 5.25], [21.5, 5.36], [46, 5.32], [53, 5.18]]],
    [5, [[0, .06], [2, 1.3], [4, 2.35], [7, 3.65], [10.5, 4.7], [14.2, 5.2], [20, 5.42], [56, 5.4]]],
    [6.5, [[0, .12], [.5, .68], [1.2, 1.08], [2.4, 1.72], [3.5, 2.25], [4.7, 2.73], [6.1, 3.22], [7.74, 3.72], [9.36, 4.13], [11.2, 4.5], [13.3, 4.79], [15.3, 5.04], [17.9, 5.25], [20, 5.36], [26, 5.45], [57, 5.42]]],
  ],
  relief: (z, y) => y > 3.3 && y < 5 && z < FRONT - .02 && z > -19 ? -.055 * Math.min(1, (z + 19) / 6) : 0,
};
const WINDOWS = [[-5.2, -4.55], [-6.13, -5.49], [-8.16, -7.49], [-9.48, -8.82], [-10.42, -9.76], [-11.35, -10.69], [-12.73, -12.05], [-13.64, -13], [-14.56, -13.92]];
const OVALS = [19.48, 18.44, 5.6, 4.68, 3.72, 1.86, -1.19, -2.86, -3.79, -4.73], ROUNDS = [-7.63, -10.02, -12.82, -16.31];

const DECK2 = { front: -6, back: 23.85, half: 5.4, aft: 5.3, nose: .1, square: 30, corner: 3.2, tail: 2.0 }, DECK3 = { front: -6.5, back: 20.2, half: 4.88, aft: 4.8, nose: 5.6, square: 2.3, corner: 3, tail: 1.9 }, DECK4 = { front: -1.2, back: 14.9, half: 3.75, aft: 4.25, nose: 4, square: 2.4, corner: 2.7, tail: 1.7 };

const inner = (p, d) => ({ ...p, front: p.front + d, back: p.back - d, half: p.half - d, aft: (p.aft ?? p.half) - d });

function hull(b) {
  const h = surveyed(LINES, b.far), guard = z => z < -29.5 ? Math.max(.745, 2.48 - (z + 30.5) * 1.75) : .745, closed = { bulge: .42 };
  skin(b, h, [
    { rows: b.far ? [-.78, 0, .41] : [-.78, -.55, -.25, 0, .41], hex: BLACK, end: closed }, { rows: [.41, .65], hex: W, end: closed }, { rows: [.65, .745], hex: BLACK, end: closed },
    { rows: [.745, guard], hex: BLACK, to: -29 },
    { rows: b.far ? [.755, 2, 3.299, 3.301, 4.999, 5.001, 6.6] : [.755, 1.1, 1.5, 1.95, 2.4, 2.85, 3.299, 3.301, 3.65, 4.1, 4.6, 4.999, 5.001, 5.3, 5.7, 6.1, 6.6], hex: W },
  ]);
  for (const [z0, z1] of WINDOWS) inlay(b, h, { z0, z1, low: 3.32, high: 4.98, round: .02, hex: GLASS, off: b.far ? .02 : .014, n: 1 });
  if (!b.far) for (const z of OVALS) inlay(b, h, { z0: z - .17, z1: z + .17, low: 1.28, high: 2.0, round: .23, hex: GLASS, frame: .035, n: 1 });
  for (const z of ROUNDS) porthole(b, h, z, 1.85, .19);
  strake(b, h, { t0: h.tAtZ(-7.04), t1: h.tAt(25.35, 2.6), y: 2.55, r: [.1, .24], slot: 'gel', hex: W });
  if (!b.far) strake(b, h, { t0: h.tAtZ(-6.9), t1: h.tAt(25.2, 2.6), y: 2.44, r: [.03, .05], slot: 'gel', hex: 0xb9b8b2 });
  const z0 = -22.42, z1 = -21.05; inlay(b, h, { z0, z1, low: .8, high: 3.2, round: .02, lean: -.32, off: .05, slot: 'gel', hex: 0x0f1113, frame: .05, n: 3 });
  if (!b.far) {
    inlay(b, h, { z0: -22.25, z1: -21.45, low: 2.45, high: 2.95, round: .04, lean: -.32, off: .07, slot: 'chrome', hex: 0xb9bdc0, n: 2 });
    const t = h.tAt(-22, 1.9), p = h.at(t, 1.9), o = h.out(t, 1.9); for (const s of [-1, 1]) b.add('metal', pipe([[s * (p[0] + .1), 2.6, -22], [s * (p[0] + .04), 1.35, -21.6]], .07, 0x8d9295, 6), pipe([[s * (p[0] - .1), 1.35, -22.1], [s * (p[0] + .22 * o[0] + .06), 1.3, -21.6], [s * (p[0] + .25), 1.42, -21.15]], .08, 0x8d9295, 6));
    inlay(b, h, { z0: -25.83, z1: -23.3, low: [[-25.83, 5.3], [-23.3, 5.24]], high: [[-25.83, 5.66], [-23.3, 5.66]], round: .15, hex: 0x3b4044, slot: 'gel', frame: .05, n: 5 });
    for (let i = 0; i < 6; i++) { const z = -25.5 + i * .37, q = h.at(h.tAt(z, 5.45), 5.45); for (const s of [-1, 1]) b.add('chrome', pipe([[s * (q[0] - .02), 5.27, z], [s * (q[0] + .05), 5.68, z]], .03, STEEL, 6)); }
    for (const z of [-22.77, -26.41]) eye(b, h, z, 5.48, .17, { plug: 0x23272a });
    for (const [z, y] of [[24.0, 3.05], [9.9, 2.92], [-.1, 2.92]]) eye(b, h, z, y, .12, { plug: 0x23272a });
    eye(b, h, -2.73, 4.1, .5, { thick: .035, hex: 0x8f9396 });
    const e = h.at(h.tAt(-2.73, 4.1), 4.1)[0] + .015; for (const s of [-1, 1]) { b.add('chrome', pipe([[s * e, 4.38, -2.73], [s * e, 3.82, -2.73]], .028, 0x8f9396, 5), pipe([[s * e, 4.38, -2.93], [s * e, 4.38, -2.53]], .025, 0x8f9396, 5), pipe(Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 + i / 8); return [s * e, 3.98 + Math.sin(a) * .24, -2.73 + Math.cos(a) * .3]; }), .028, 0x8f9396, 5)); }
    const seam = [[23, .8], [23, 2.38], [14.9, 2.38], [14.9, .8]].map(([z, y]) => { const t = h.tAt(z, y), q = h.at(t, y); return [q[0] + .004, y, z]; }); b.add('gel', [-1, 1].map(s => pipe(seam.map(([x, y, z]) => [s * x, y, z]), .008, 0x9d9c97, 3)));
    for (const z of [12.4, 10.9, 2.7, 1.4]) inlay(b, h, { z0: z - .45, z1: z + .45, low: 2.86, high: 2.92, round: .1, slot: 'gel', hex: 0x4a4d50, n: 1 });
  }
  return h;
}

/** The after end of the hull: platform, sloping shoulders, garage door with the name, stairs to starboard and a mooring recess to port. */
function stern(b, h) {
  const rear = y => h.zAt(1, y), rim = y => h.at(1, y), ys = b.far ? [.755, 3.48] : [.755, 1.2, 1.95, 2.6, 3.2, 3.48], face = (s, lo, hi, x) => { const list = ys.filter(y => y >= lo - .01 && y <= hi + .01); const rows = list.map(y => { const [a, , z] = rim(y); return [0, .5, 1].map(q => [s * mix(a, x, q), y, z + .1 * Math.sin(q * Math.PI / 2)]); }); b.add('gel', sheet(rows, W, true), sheet(rows, W)); };
  face(1, 0, 4, 3.72); face(-1, 0, 1.95, 2.45); face(-1, 1.95, 4, 3.9);
  const wall = (x, pts) => standing(b, pts, Math.abs(x), { thick: .08, side: Math.sign(x), hex: W });
  wall(3.76, [[24.6, .75], [24.6, 2.8], [25.6, 3.48], [26.6, 3.48], [29.12, .75]]); wall(-3.94, [[24.6, 1.95], [24.6, 2.8], [25.6, 3.48], [26.6, 3.48], [28.02, 1.95]]);
  for (const s of [-1, 1]) wall(s * 2.47, [[25.2, .75], [25.2, 3.45], [26.05, 3.45], [28.55, .75]]);
  const T = h.stations.filter(t => h.zAt(t, .74) > 24), P = T.map(t => { const [x, , z] = h.at(t, .74); return [x, z]; }), top = (inset, y, hex, slot) => { const list = P.map(([x, z]) => [Math.max(.01, x - inset), z]), last = list.at(-1), n = 8, aft = Array.from({ length: n + 1 }, (_, i) => { const u = 1 - i / n; return [last[0] * u, last[1] + .42 * (1 - u * u) - inset]; }), ring = [...list.slice(0, -1), ...aft]; b.add(slot, sheet(ring.map(([x, z]) => [[-x, y, z], [0, y, z], [x, y, z]]), hex, true)); };
  top(0, .746, W, 'gel'); top(.13, b.far ? .78 : .76, TEAK, 'teak');
  const y0 = 3.45, slope = u => [mix(y0, .78, u), mix(26.02, 28.12, u)], panel = (x, u0, u1, off, hex, slot = 'gel') => b.add(slot, sheet([slope(u0), slope(u1)].map(([y, z]) => [-x, 0, x].map(q => [q, y + off * .6, z + off])), hex, true));
  panel(2.43, 0, 1, 0, W);
  if (!b.far) { const r = (x, u) => { const [y, z] = slope(u); return [x, y + .012, z + .014]; }; b.add('gel', pipe([r(-2.1, .99), r(-2.1, .08), r(2.1, .08), r(2.1, .99)], .012, 0x6d7073, 4)); b.add('chrome', pipe([r(2.32, .98), [2.32, 1.25, 28.3], [2.32, 3.75, 26.3], [2.32, 3.75, 25.7]], .024, STEEL, 6)); }
  b.add('gel', sheet([[[-2.5, y0, 25.55], [2.5, y0, 25.55]], [[-2.5, y0, 26.02], [2.5, y0, 26.02]]], W, true), sheet([[[-2.5, MAIN, 25.55], [2.5, MAIN, 25.55]], [[-2.5, y0, 25.55], [2.5, y0, 25.55]]], W, true));
  stairs(b, [3.1, PLATFORM, 28.45], 1.18, 3.35, MAIN - PLATFORM, { hex: W, n: 10 });
  b.add('gel', sheet([[[-3.9, .76, 27.95], [-2.48, .76, 27.95]], [[-3.9, 1.95, 27.95], [-2.48, 1.95, 27.95]]], W)); b.add('teak', sheet([[[-3.9, 1.95, 25], [-2.48, 1.95, 25]], [[-3.9, 1.95, 27.95], [-2.48, 1.95, 27.95]]], TEAK, true)); b.add('gel', sheet([[[-3.9, 1.95, 25], [-2.48, 1.95, 25]], [[-3.9, MAIN, 25], [-2.48, MAIN, 25]]], W), sheet([[[-2.44, .76, 25], [-2.44, .76, 28.5]], [[-2.44, 3.4, 25], [-2.44, 1.2, 28.2]]], W, false));
  if (b.far) return;
  const a = -Math.atan((28.12 - 26.02) / (y0 - .78)); name(b, [0, ...(([y, z]) => [y + .03, z + .035])(slope(.4))], 'JUBILEE', { w: 2.3, h: .62, tilt: a, sub: 'GEORGE TOWN', colour: '#6f757b', space: '18px' });
  for (const s of [-1, 1]) { for (const [x, y, w, hh] of [[4.5, 2.5, .26, .15], [4.55, 1.45, .14, .14]]) { const z = rear(y) + .06; b.add('chrome', put2([s * x, y, z], a, w, hh)); b.add('gel', put3([s * x, y + .01, z + .012], a, w * .72, hh * .66)); } bollard(b, [s * 4.75, PLATFORM + .02, 29.0], .7); }
  b.add('gel', pipe([[-.75, .775, 29.6], [.75, .775, 29.6], [.75, .775, 30.42], [-.75, .775, 30.42], [-.75, .775, 29.6]], .008, 0x4a4338, 3));
  strip(b, [[-3.6, .3, 30.3], [0, .3, 30.49], [3.6, .3, 30.3]], .014, 0x8fd8e6, false);
}
const put2 = (at, tilt, w, h) => { const g = pad(w * 2, .05, h * 2, 0xc9cdd0, 0, 0, 0, { soft: .024 }); g.rotateX(Math.PI / 2 + tilt); g.translate(...at); return g; };
const put3 = (at, tilt, w, h) => { const g = pad(w * 2, .05, h * 2, 0x1b1e21, 0, 0, 0, { soft: .024 }); g.rotateX(Math.PI / 2 + tilt); g.translate(...at); return g; };

/** One of the three open after decks with the roof before it: edge, soffit, coaming, floor. */
function tier(b, { low, lowY, top, topY, floor, steps, start, dome = 0, teakFrom, lights }) {
  const edgeOf = plan(top), extra = steps.map(z => vAt(edgeOf, z)), from = start === undefined ? 0 : vAt(plan(low), start), lift = lowY.map(([z, y]) => [z, y + .1]), inside = inner(top, .16);
  loft(b, [{ p: inner(low, .3), y: lowY.map(([z, y]) => [z, y + .03]) }, { p: low, y: lowY }, { p: low, y: lowY }, { p: low, y: lift }, { p: top, y: topY.map(([z, y]) => [z, y - .05]) }, { p: inner(top, .05), y: topY }, { p: inner(top, .05), y: topY }, { p: inside, y: topY }, { p: inside, y: topY }, { p: inside, y: floor }], { hex: W, from, extra, domes: dome ? { 3: dome } : {}, corner: 3 });
  const under = Object.assign(plan(inner(low, .29)), {}), y = curveOf(lowY, .03); lid(b, under, y, { hex: SHADE, down: true, after: start });
  lid(b, plan(inside), floor, { slot: 'teak', hex: TEAK, after: teakFrom });
  if (!b.far && lights) for (const [z, xs] of lights) for (const x of xs) for (const s of [-1, 1]) b.lamp([s * x, y(z) - .006, z], .05);
}
const curveOf = (pts, d) => z => { let i = 0; while (i < pts.length - 2 && z > pts[i + 1][0]) i++; const [a, c] = pts[i], [e, f] = pts[i + 1], u = Math.max(0, Math.min(1, (z - a) / (e - a))); return mix(c, f, u) + d; };

function decks(b, h) {
  const fore = h.tAtZ(FRONT) - 2e-5, aftT = h.tAt(25.05, MAIN);
  breasthook(b, h, { hex: W }); deck(b, h, { t1: fore, y: UPPER, inset: .2, edge: .12, hex: TEAK }); bulwark(b, h, { t1: fore, y: UPPER, thick: .22, hex: W, cap: 'gel', capHex: W, capHigh: .04 });
  deck(b, h, { t0: h.tAtZ(FRONT), t1: aftT, y: MAIN, inset: .16, edge: .1, hex: TEAK }); bulwark(b, h, { t0: h.tAtZ(FRONT), t1: h.tAt(26.5, 3.45), y: MAIN, thick: .2, hex: W, cap: 'gel', capHex: W, capHigh: .03 });
  b.add('teak', sheet([[[-2.5, MAIN, 25], [2.5, MAIN, 25]], [[-2.5, MAIN, 25.6], [2.5, MAIN, 25.6]]], TEAK, true));
  const x = 5.42, bulk = s => b.add('gel', sheet([[[s * 3.9, MAIN, FRONT], [s * x, MAIN + .4, FRONT]], [[s * 3.9, 5.05, FRONT], [s * x, 5.05, FRONT]]], W, s < 0)); bulk(1); bulk(-1);

  tier(b, { low: { ...DECK2, back: 24.65, half: 5.44, aft: 5.38, tail: 2.2 }, lowY: [[-6, 4.98], [7.5, 4.96], [18.3, 4.93], [22.5, 4.98], [24.65, 5.1]], top: DECK2, topY: [[-6, 6.53], [8.3, 6.54], [8.8, 6.21], [15.34, 6.19], [16, 5.85], [24, 5.85]], floor: UPPER, steps: [8.3, 8.8, 15.34, 16], start: FRONT, teakFrom: FRONT, lights: [[21, [1.2, 3.6]], [22.8, [1.2, 3.4]], [16, [4.7]], [12, [4.7]], [8, [4.7]], [4, [4.7]], [.5, [4.7]]] });
  tier(b, { low: { front: -13.94, back: 21.35, half: 5.02, nose: 8.5, square: 2.3, corner: 3.1, tail: 2.1 }, lowY: [[-13.94, 7.7], [-12.9, 7.74], [-8.7, 7.88], [0, 7.93], [8, 7.74], [15.7, 7.63], [19.5, 7.78], [21.35, 7.95]], top: DECK3, topY: [[-6.5, 9.38], [-3.7, 9.48], [3.38, 9.45], [4.1, 8.96], [13.5, 8.96], [17.2, 8.85], [18.7, 8.54], [20.2, 8.53]], floor: BRIDGE, steps: [3.38, 4.1, 13.5, 17.2, 18.7], dome: 7, teakFrom: -6, lights: [[17.8, [1.2, 3.4]], [19.6, [1.2, 3.2]], [12, [4.5]], [-7, [4.45]], [-10, [3.8]]] });
  tier(b, { low: { front: -5.79, back: 16.9, half: 4.52, aft: 4.5, nose: 6.2, square: 2.3, corner: 2.9, tail: 2.1 }, lowY: [[-5.79, 9.92], [-4.6, 10.07], [0, 10.2], [12.5, 10.33], [15.5, 10.36], [16.9, 10.52]], top: DECK4, topY: [[-1.2, 11.5], [.64, 11.65], [5.18, 11.69], [6.29, 12.2], [8.42, 12.17], [8.89, 11.82], [10.1, 11.32], [10.57, 11.06], [14.9, 11.04]], floor: SUN, steps: [5.18, 6.29, 8.42, 8.89, 10.1, 10.57], dome: 6, teakFrom: -.9, lights: [[13.2, [1.2, 3.2]], [14.9, [1.2, 3]]] });
  if (!b.far) { const ring = r => Array.from({ length: 29 }, (_, i) => { const a = i / 28 * Math.PI * 2, x = Math.cos(a) * r * .95, z = -9.35 + Math.sin(a) * r, q = Math.max(0, Math.min(1, (z + 13.94) / 7.44)); return [x, 7.8 + 1.58 * (1 - (1 - q) ** 2) + .035 - .02 * x * x, z]; }); b.add('chrome', pipe(ring(.98), .04, 0xb9bdc0, 6)); b.add('pane', sheet([ring(.98), ring(.001)], 0x39504c, true)); }
}

function houses(b) {
  const wall = (low, y0, y1, glass, o = {}) => house(b, { y0, y1, low, hex: WALL, bands: [{ from: o.from ?? y0 + .2, to: o.to ?? y1 - .3, inset: .025, edge: 0x0c0d0e, hex: o.hex ?? 0x20292d, ...glass }] });
  const M = { front: -.9, back: 19.5, half: 4.06, nose: .05, square: 30, corner: 1.4, tail: 1.2 }, m = panes(plan(M), [[-.6, 1.85], [2.1, 2.85], [4.97, 6.3], [6.41, 7.83], [12.51, 13.9], [14.01, 15.42], [15.54, 16.95], [17.06, 18.2]]);
  wall(M, MAIN, 5.14, { ...m, end: 1, posts: [...m.posts, [.925, .006], [.965, .012]] });
  const N = { front: -12.75, back: 16.6, half: 4.06, nose: 6.6, square: 2.3, corner: 1.4, tail: 1.2 }, n = panes(plan(N), [[-4, -2.65], [11.05, 12.48], [12.58, 14.02], [14.12, 15.35]], { front: [.045, .1, .155, .21, .265, .32] });
  wall(N, UPPER, 8.0, { ...n, end: 1, posts: [...n.posts, [.925, .006], [.965, .012]] });
  const S = { front: -1.4, back: 8.35, half: 5.04, nose: .05, square: 30, corner: .05 }, s = panes(plan(S), [[-.88, .54], [2.25, 3.55], [5.26, 6.6], [6.72, 8.1]]); wall(S, UPPER, 8.0, s, { from: 6.58 });
  const R = { front: -5.0, back: 12.4, half: 4.3, nose: 5, square: 2.3, corner: .5 }, r = panes(plan(R), [[-1.06, .43], [.57, 1.92], [2.06, 3.4], [5.12, 6.46], [6.6, 7.96], [8.12, 9.48], [9.63, 11.01]], { front: [.04, .1, .16, .22, .28] }); wall(R, BRIDGE, b.far ? 10.02 : 10.36, r, { from: 9.03, to: b.far ? 9.95 : 10.2 });
  standing(b, [[13.85, 9.0], [12.6, 10.45], [11.1, 10.45], [11.1, 8.8]], 4.33, { thick: .07, hex: WALL });
  if (!b.far) {
    const louvre = (x, z0, z1, y0, y1, n, shift = 0) => { for (let i = 0; i < n; i++) { const y = mix(y0, y1, (i + .5) / n), d = shift * (i + .5) / n; for (const s of [-1, 1]) b.add('gel', pipe([[s * x, y, z0], [s * x, y, z1 + d]], .02, 0x2c3034, 3)); } };
    louvre(4.09, 8.4, 12.3, 3.1, 4.85, 14); louvre(4.09, 8.45, 10.9, 5.75, 7.55, 14); louvre(4.38, 11.3, 13.7, 9.05, 10.28, 11, -1.1);
    for (const s of [-1, 1]) { for (const [x, z, y0, y1] of [[1.9, 21.7, MAIN, 5.02], [2.86, 19.3, UPPER, 7.85], [2.93, 15.2, BRIDGE, 10.45]]) b.add('chrome', pipe([[s * x, y0, z], [s * x, y1, z]], .075, STEEL, 12)); }
    b.add('pane', sheet([[-3, BRIDGE + .05], [3, BRIDGE + .05]].map(([x]) => [[x, BRIDGE + .05, 12.42], [x, 10.3, 12.42]]), 0x20292d, true));
  }
  const wing = [[9.44, -4.75, -.2, 5.5], [9.42, -4.7, -.25, 5.58], [9.0, -4.38, -.45, 5.62], [8.45, -3.75, -.9, 5.56], [8.05, -3.2, -1.32, 5.4], [7.93, -3.0, -1.5, 5.2], [7.93, -3.0, -1.5, 4.6]];
  b.add('gel', mirror2([[9.44, -4.6, -.35, 4.6], ...wing].map(([y, za, zb, x]) => [[4.55, za], [x - .3, za], [x - .08, za + .1], [x, za + .32], [x, zb - .32], [x - .08, zb - .1], [x - .3, zb], [4.55, zb]].map(([q, z]) => [Math.max(4.55, q), y, z])), W));
  b.near('gel', () => [-1, 1].map(q => { const g = pad(.06, .19, 1.35, BLACK, q * 5.585, 8.55, -3.12, { soft: .02 }); return g; }));
}
const mirror2 = (rows, hex) => [sheet(rows, hex), sheet(rows.map(r => r.map(([x, y, z]) => [-x, y, z])), hex, true)];

function boxy(rows, hex) { return sheet(rows.map(([y, z, d, w]) => [[-w, -d], [w, -d], [w, -d], [w, d], [w, d], [-w, d], [-w, d], [-w, -d]].map(([x, q]) => [x, y, z + q])), hex, true); }

function top(b, k) {
  const H = { front: 3.12, back: 10.7, half: 3.15, aft: 2.95, nose: 3.8, square: 2.2, corner: .9, tail: .6 }, crown = [[3.12, 12.86], [4.4, 13.2], [5.6, 13.44], [8, 13.5], [10.7, 13.5]], down = d => crown.map(([z, y]) => [z, y - d]);
  loft(b, [{ p: inner(H, .9), y: down(.42) }, { p: inner(H, .12), y: down(.12) }, { p: H, y: down(.05) }, { p: H, y: down(.05) }, { p: inner(H, .04), y: crown }], { hex: W, corner: .9 }); lid(b, plan(inner(H, .04)), curveOf(crown, 0), { hex: W, camber: .06 }); lid(b, plan(inner(H, .9)), curveOf(crown, -.42), { hex: SHADE, down: true });
  standing(b, [[8.42, 12.15], [7.42, 13.34], [6.7, 13.34], [6.5, 12.15]], 3.42, { thick: .5, hex: BLACK }); b.add('gel', k.box(6.6, .22, .72, BLACK, 0, 13.76, 7.06));
  for (const s of [-1, 1]) b.add('gel', k.box(1.0, 2.0, 2.4, W, s * 3.0, SUN + 1, 7.6));
  b.add('gel', boxy([[13.6, 7.26, .92, .62], [16.32, 8.4, .6, .48], [16.32, 8.4, .001, .001]], BLACK), k.box(.72, .14, 4.2, BLACK, 0, 16.4, 8.2)); if (!b.far) for (let i = 0; i < 13; i++) { const u = i / 12; b.add('gel', k.box(mix(1.05, .8, u), .03, .05, 0x2f3337, 0, mix(13.9, 16.1, u), mix(8.33, 8.96, u))); }
  for (const z of [9.64, 7.0]) radome(b, [0, 16.46, z], .73, 1.6); for (const s of [-1, 1]) radome(b, [s * 2.05, 13.5, 9.75], .83, 1.75, { foot: W });
  const T = b.far ? 3 : 6, tube = (p, q, r) => b.add('gel', k.rod(p, q, r, BLACK, r, T));
  for (const x of [-.26, .26]) tube([x, 16.4, 8.45], [x * .8, 19.25, 8.4], .055); tube([-.62, 18.25, 8.42], [.62, 18.25, 8.42], .045); tube([-.34, 19.2, 8.4], [.34, 19.2, 8.4], .05); tube([0, 19.2, 8.4], [0, 20.25, 8.45], .06); b.add('gel', k.rod([0, 20.2, 8.45], [0, 20.6, 8.45], .02, 0xd8d8d4, .012, 3));
  const radar = (y, z, w, turn) => { b.add('gel', k.box(.5, .1, 7.7 - z, BLACK, 0, y - .5, (z + 7.7) / 2), k.cyl(.17, .2, .42, BLACK, b.far ? 5 : 10, 0, y - .24, z)); const g = k.box(w, .12, .15, BLACK); b.add('gel', k.put(g, { at: [0, y + .06, z], rot: [0, turn, 0] })); };
  radar(15.85, 5.55, 2.4, .5); radar(14.86, 4.35, 3.0, 1.1);
  for (const s of [-1, 1]) {
    b.add('gel', k.rod([s * 3.07, 11.05, -1.6], [s * 3.07, 20.6, -1.55], b.far ? .03 : .032, 0xeeeeea, b.far ? .02 : .01, b.far ? 3 : 5));
    if (b.far) continue;
    b.add('signal', k.ball(.06, 0xb52a22, s * .58, 18.36, 8.42), k.ball(.05, 0xb52a22, s * .3, 19.3, 8.4)); b.add('chrome', k.cyl(.05, .09, .4, STEEL, 8, s * 3.42, 13.5, 7.06), k.ball(.2, STEEL, s * 3.42, 13.86, 7.06)); b.add('pane', k.cyl(.14, .14, .02, 0x20262a, 12, s * 3.42, 13.86, 6.87, Math.PI / 2));
    b.add('metal', k.rod([s * .35, 16.35, 9.9], [s * 1.6, 13.7, 11.2], .008, 0x3a3d40, .008, 3));
  }
  if (!b.far) b.add('gel', k.cyl(.14, .16, .4, 0xf4f4f1, 12, 0, 18.55, 8.42), k.ball(.14, 0xf4f4f1, 0, 18.75, 8.42)); anchorlight(b, [0, 20.3, 8.45]);
}

function foredeck(b, h, k) {
  const isle = [[-20.7, 2.35], [-19.9, 2.62], [-17, 3.1], [-14, 3.5], [-12.6, 3.62]], rowAt = (y, d) => isle.map(([z, x], i) => [x - d, y, z + (i ? 0 : d)]), high = 6.22;
  b.add('gel', mirror3([rowAt(UPPER, 0), rowAt(high - .06, .06), rowAt(high, .12)], W)); b.add('gel', sheet([[[-2.35, UPPER, -20.7], [2.35, UPPER, -20.7]], [[-2.23, high, -20.58], [2.23, high, -20.58]]], W, true));
  const lidRows = isle.map(([z, x], i) => [[-(x - .12), high, z + (i ? 0 : .12)], [0, high, z + (i ? 0 : .12)], [x - .12, high, z + (i ? 0 : .12)]]); b.add('gel', sheet(lidRows, W, true));
  if (!b.far) {
    b.add('cloth', pad(5.0, .16, 3.0, 0xb9b3a8, 0, high, -18.0, { soft: .05 }), pad(1.55, .16, 1.0, 0xb9b3a8, -2.4, high, -13.0, { soft: .05 }), pad(1.55, .16, 1.0, 0xb9b3a8, 2.4, high, -13.0, { soft: .05 })); for (const x of [-1.25, 0, 1.25]) b.add('gel', k.box(.012, .02, 3.0, 0x8f897f, x, high + .16, -18));
    b.add('gel', k.cyl(1.34, 1.4, .32, W, 32, -1.74, high + .1, -15.0), k.cyl(1.3, 1.3, .1, W, 32, 1.75, high + .02, -15.0)); b.add('water', k.cyl(1.12, 1.12, .02, 0x3aa0b5, 32, -1.74, high + .275, -15.0));
    b.add('cloth', Array.from({ length: 7 }, (_, i) => { const a = -2.3 + i * .72; return k.put(pad(.62, .42, .4, 0xb9b3a8, 0, 0, 0, { soft: .06 }), { at: [1.75 + Math.sin(a) * .95, high + .02, -15 - Math.cos(a) * .95], rot: [0, -a, 0] }); })); b.add('timber', k.cyl(.36, .36, .04, 0x8a5a30, 18, 1.75, high + .5, -15.0));
    b.add('cloth', pad(3.6, .42, .7, 0xb9b3a8, 0, UPPER + .1, -20.8, { soft: .06 }));
    b.add('gel', sheet([[-24.75, .95], [-23.9, 1.15], [-22.3, 1.95]].map(([z, x]) => [[-x, UPPER + .1, z], [x, UPPER + .1, z]]), W, true), pad(.85, .75, .95, W, 0, UPPER, -23.0, { soft: .08 }));
    for (const s of [-1, 1]) { b.add('chrome', k.cyl(.25, .3, .5, STEEL, 16, s * .8, UPPER + .36, -24.2), k.cyl(.36, .36, .08, STEEL, 16, s * .8, UPPER + .64, -24.2)); b.add('metal', k.rod([s * .8, UPPER + .16, -24.4], [s * 1.5, UPPER + .05, -22.8], .05, 0x8b9093, .05, 5)); for (const [x, z] of [[1.72, -26.2], [2.95, -23.6]]) bollard(b, [s * x, UPPER, z], 1.1); }
    b.add('signal', k.put(k.torus(.3, .07, 0xd8411f), { at: [-4.55, 5.95, -16.2], rot: [0, Math.PI / 2 - .12, 0] }));
  }
  b.add('gel', k.cyl(.1, .13, 5.9, W, b.far ? 4 : 12, 0, 9.05, -23.1), k.cyl(.16, .16, .22, BLACK, b.far ? 4 : 10, 0, 12.1, -23.1)); if (!b.far) { b.add('gel', k.box(.5, .06, .06, W, 0, 11, -23.1), k.box(.16, .42, .2, BLACK, 0, 11.45, -23.36)); for (const s of [-1, 1]) b.add('metal', k.rod([0, 11, -23.1], [s * 1.9, 5.9, -21.4], .01, 0x8b9093, .01, 3)); b.add('gel', k.rod([0, 6.4, -30.0], [0, 7.7, -30.0], .02, STEEL, .015, 5)); }
  anchorlight(b, [0, 12.3, -23.1]);
}
const mirror3 = (rows, hex) => [sheet(rows, hex, true), sheet(rows.map(r => r.map(([x, y, z]) => [-x, y, z])), hex)];

function fittings(b, h, k) {
  const steel = { wires: 3, gap: 1.55, r: .024 };
  rail(b, edge(h, h.tAtZ(-.75), h.tAt(26.4, 3.45), MAIN, .24, 30), { ...steel, h: 1.13 }); rail(b, along(DECK2, UPPER, { from: vAt(plan(DECK2), 8.7), inset: .2, n: 34 }), { ...steel, h: 1.17 });
  rail(b, along(DECK3, BRIDGE, { from: vAt(plan(DECK3), 13.2), inset: .2, n: 26 }), { ...steel, h: 1.12 }); rail(b, along(DECK4, SUN, { from: vAt(plan(DECK4), 10.4), inset: .2, n: 22 }), { ...steel, h: 1.08 });
  rail(b, [[2.4, 3.45, 25.8], [0, 3.45, 25.8]], { h: .4, gap: 1.2, wires: 1 });
  ensign(b, [0, 5.95, 23.7], { kind: 'red', long: 1.6, staff: 2.2, lean: .62 });
  if (b.far) return;
  for (const [x, y, z, run, rise] of [[-3.5, MAIN, 23.2, -2.7, UPPER - MAIN], [-3.4, UPPER, 18.9, -2.3, BRIDGE - UPPER], [-3.1, BRIDGE, 14.7, -2.2, SUN - BRIDGE]]) flight(b, [x, y, z], .85, run, rise);
  b.add('timber', table(k, 0, MAIN + .74, 23.1, 1.8, .52)); b.add('chrome', [-.8, .8].map(x => k.cyl(.09, .12, .7, STEEL, 12, x, MAIN + .36, 23.1))); sofa(b, [0, MAIN, 25.05], 3.6, .8, { hex: 0xcfcabd, pillows: 0x1f5d66 }); sofa(b, [0, MAIN, 22.0], 3.2, .8, { turn: Math.PI, hex: 0xcfcabd, pillows: 0x1f5d66 }); b.add('gel', pad(3.3, 1.1, 1.3, W, 0, MAIN, 20.9, { soft: .06 }), pad(.75, .85, 1.5, W, -4.6, MAIN, 21.9, { soft: .05 }), pad(.75, .85, 1.5, W, 4.6, MAIN, 21.9, { soft: .05 }));
  for (const s of [-1, 1]) b.add('chrome', k.cyl(.2, .26, .45, STEEL, 16, s * 4.2, MAIN + .24, 25.0), k.cyl(.29, .29, .07, STEEL, 16, s * 4.2, MAIN + .5, 25.0));
  b.add('timber', k.cyl(1.6, 1.6, .06, 0x7a3f1e, 40, 0, UPPER + .74, 19.2)); b.add('chrome', k.cyl(.3, .42, .7, STEEL, 16, 0, UPPER + .36, 19.2)); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; chair(b, [Math.sin(a) * 2.05, UPPER, 19.2 + Math.cos(a) * 2.05], a, 0xe6dfd0, 0xa8713f); } b.add('gel', pad(.75, .95, 3.4, W, 3.7, UPPER, 20.4, { soft: .05 })); b.add('metal', k.box(.6, .03, 1.4, 0x8d9295, 3.7, UPPER + .96, 20.2));
  for (const s of [-1, 1]) { sofa(b, [s * 1.9, BRIDGE, 15.2], 3.0, .95, { turn: s > 0 ? Math.PI / 2 : -Math.PI / 2, hex: 0xd2cdc0, pillows: 0x1d8a86 }); chair(b, [s * .8, BRIDGE, 17.3], Math.PI, 0xd2cdc0); } b.add('cloth', pad(1.9, .4, 1.6, 0xd2cdc0, 0, BRIDGE, 15.1, { soft: .06 })); sofa(b, [0, BRIDGE, 19.1], 4.6, .85, { hex: 0xd2cdc0, pillows: 0x1d8a86 });
  loungers(b, [0, SUN, 13.4], 5, 1.15, 0xd2cdc0); sofa(b, [0, SUN, 11.4], 3.2, .9, { hex: 0xd2cdc0, pillows: 0x4b3a86 }); for (const s of [-1, 1]) sofa(b, [s * 1.6, SUN, 9.7], 1.1, .9, { turn: s * Math.PI / 2, hex: 0xd2cdc0 });
  b.add('gel', pad(2.7, .95, 3.6, W, 0, SUN, 2.3, { soft: .08 })); b.add('water', k.box(2.1, .02, 3.0, 0x3aa0b5, 0, SUN + .96, 2.25)); b.add('timber', k.box(2.9, .05, .4, 0x9c6a3a, 0, SUN + 1.05, 4.25)); for (const x of [-.95, -.32, .32, .95]) { b.add('chrome', k.cyl(.04, .16, .68, STEEL, 10, x, SUN + .34, 4.85)); b.add('cloth', k.cyl(.19, .19, .09, 0xb9b3a8, 14, x, SUN + .72, 4.85)); }
}
const table = (k, x, y, z, a, c) => { const n = 30, ring = (q, yy) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI * 2; return [x + Math.cos(t) * a * q, yy, z + Math.sin(t) * c * q]; }); return sheet([ring(.97, y - .05), ring(1, y - .02), ring(.99, y), ring(.001, y)], 0x7a3f1e, true, true); };

export function build(k, detail) {
  const b = new Boat(detail), h = hull(b);
  stern(b, h); decks(b, h); houses(b); top(b, k); foredeck(b, h, k); fittings(b, h, k);
  return b.done();
}
