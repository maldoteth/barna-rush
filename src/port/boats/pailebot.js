import { rod, cyl, box, put, torus, lathe, FONT } from '../../kit.js';
import { mix, sheet, pipe } from './lines.js';
import { loft } from './loft.js';
import { shell, deck, bulwark, strake } from './hull.js';
import { Boat, pad, hoop } from './boat.js';
import { twin, line, chain, twisted, block, shrouds, climb, pin, coil, bundle, flag, lifebuoy, porthole, drum, SPAIN, SENYERA, TARRED, HEMP, OCHRE, masthead } from './cordage.js';
import { name } from './outfit.js';

const WHITE = 0xe9e6dd, SHADE = 0xd5d1c5, BLUE = 0x1f549c, POLE = 0x7b4a28, SPAR = 0x5c3520, TOPMAST = 0x8f6238, DECK = 0xb4873f, CANVAS = 0xc6b995, DUCK = 0xe2dccb, RED = 0x7c2225;
/** Masts at the deck, measured in five photographs: z of the lower mast, the length of its boom, and where its shrouds meet the rail. */
const MASTS = [
  { z: -4.72, boom: [-4.4, 1.75], y: [4.0, 4.2], plates: [-4.35, -3.75, -3.1, -2.45, -1.95], canvas: CANVAS },
  { z: 2.6, boom: [2.85, 9.2], y: [4.05, 4.2], plates: [2.05, 2.75, 3.5, 4.3, 5.1], canvas: CANVAS },
  { z: 10.1, boom: [10.45, 21.98], y: [4.0, 4.95], plates: [10.1, 10.85, 11.6, 12.4, 13.2], canvas: DUCK },
];
const FOOT = 1.85, CAP = 20.8, WHITE_FROM = 17.15, RING = 18.72, HOUNDS = 28.2, TRUCK = 29.2;

function shape(far) {
  return loft({ z0: -12.36, z1: 17, count: 50, farCount: 16, breaks: [.2, .5, .8],
    sheer: [[0, 3.42], [.13, 3.1], [.24, 2.93], [.35, 2.83], [.5, 2.73], [.63, 2.66], [.76, 2.65], [.88, 2.72], [1, 2.88]],
    bow: [[0, 0], [.34, -.05], [1.06, -.18], [1.67, -.42], [2.03, -.68], [2.49, -1.13], [2.76, -1.7], [3.18, -2.12], [3.45, -2.28]],
    aft: [[0, 0], [.9, .02], [1.5, .05], [1.87, .15], [2.3, .95], [2.86, 2.0], [3, 2.1]],
    levels: [0, .33, .66, 1],
    breadths: [
      [[0, .1], [.05, .55], [.12, 1.5], [.22, 2.75], [.35, 3.65], [.5, 3.98], [.65, 3.9], [.78, 3.3], [.88, 2.1], [.95, .95], [1, .12]],
      [[0, .1], [.05, .75], [.12, 1.85], [.22, 3.05], [.35, 3.85], [.5, 4.15], [.65, 4.12], [.78, 3.75], [.88, 3.05], [.95, 2.2], [1, 1.7]],
      [[0, .1], [.05, .95], [.12, 2.15], [.22, 3.25], [.35, 3.98], [.5, 4.24], [.65, 4.25], [.78, 4.02], [.88, 3.65], [.95, 3.3], [1, 3.02]],
      [[0, .12], [.05, 1.25], [.12, 2.45], [.22, 3.4], [.35, 4.04], [.5, 4.27], [.65, 4.27], [.78, 4.02], [.88, 3.62], [.95, 3.1], [1, 2.66]],
    ], depth: .9, bilge: 2.3, stem: .1 }, far);
}

/** The round stern above the sternpost: a skin from the fashion boards to the middle line, with the bulwark above it. u runs from the board to the middle, v from the sternpost up. */
function counter(b, h) {
  const middle = v => { const p = [[0, 0, 17.02], [.22, .7, 17.25], [.45, 1.23, 18.3], [.7, 1.85, 19.45], [.86, 2.35, 20.2], [1, 2.92, 20.42]]; let i = 0; while (i < p.length - 2 && v > p[i + 1][0]) i++; const u = (v - p[i][0]) / (p[i + 1][0] - p[i][0]); return [0, mix(p[i][1], p[i + 1][1], u), mix(p[i][2], p[i + 1][2], u)]; };
  const board = v => h.at(1, h.sheer(1) * v), skin = (u, v, d = 0) => { const a = u * Math.PI / 2, e = board(v), m = middle(v), c = Math.cos(a) ** .9, s = Math.sin(a) ** 1.05; return [e[0] * c + d * c, mix(e[1], m[1], s) - d * .3, mix(e[2], m[2], s) + d * s]; };
  const U = Array.from({ length: (b.far ? 4 : 14) + 1 }, (_, i) => i / (b.far ? 4 : 14)), V = b.far ? [0, .45, .86, 1] : [0, .08, .16, .24, .34, .45, .57, .7, .8, .86, .93, 1];
  b.add('gel', twin(sheet(V.map(v => U.map(u => skin(u, v))), WHITE, true)));
  const rim = d => U.map(u => skin(u, 1, d)), inside = U.map(u => { const p = skin(u, 1, -.13); return p; }), sole = U.map(u => { const p = skin(u, .7, -.16); return [Math.max(0, p[0]), FOOT + .15, p[2]]; });
  b.add('gel', twin(sheet([sole, inside], WHITE), sheet([sole, inside], WHITE, true)));
  b.add('gel', twin(sheet([rim(-.17), rim(-.17).map(p => [p[0], p[1] + .07, p[2]]), rim(-.17).map(p => [p[0], p[1] + .07, p[2]]), rim(.05).map(p => [p[0], p[1] + .085, p[2]]), rim(.05).map(p => [p[0], p[1] + .085, p[2]]), rim(.05)], OCHRE)));
  b.add('teak', twin(sheet([sole, sole.map(([x]) => [x * .98, FOOT + .12, 15.6])], DECK, true)));
  if (b.far) return skin;
  const edge = U.map(u => skin(mix(.1, 1, u), .87, .02)); b.add('gel', twin(pipe(edge, .045, WHITE, 5)));
  const rope = [[.045, .4], [.05, .5], [.07, .6], [.11, .69], [.18, .75], [.28, .785], [.4, .8], [.55, .81], [.7, .815], [.85, .82], [1, .82]].map(([u, v]) => skin(u, v, .05));
  b.add('gold', twin(b.close ? twisted(rope, .06, 0xc29a4e, 26) : pipe(rope, .055, 0xb98f45, 5)));
  const plank = [.6, .66, .72, .8, .88, .96].map(v => { const y = h.sheer(1) * v, t = .972, a = h.at(t, y), o = h.out(t, y), p = [a[0] + o[0] * .05, y - .02, a[2] + .02], q = skin(.12, v - .015, .05), m = h.at(1, y); return [[a[0], y, a[2]], p, p, [m[0] + .1, y - .01, m[2] + .05], q, q, skin(.12, v - .015, -.02)]; });
  b.add('gel', twin(sheet(plank, 0xf0ede4, true)), twin(sheet([plank[0].slice(1, 6), plank[0].slice(1, 6).map(p => [p[0] * .97, p[1] + .02, p[2] - .04])], 0xf0ede4)));
  const plate = [0, .25, .5, .75, 1].map(q => { const u = 1 - q * .5, w = q > .9 ? .03 : .06; return [skin(u, .735 - w, .035), skin(u, .735 + w, .035)]; }); b.add('timber', twin(sheet(plate, 0x6d231d, true)));
  const n = b.close ? 22 : 12, m = b.close ? 10 : 6, carve = Array.from({ length: n + 1 }, (_, i) => { const a = i / n, z = mix(15.55, 17.0, a), low = 1.9 + .1 * a + .16 * (1 - a) ** 3, high = Math.min(2.62, 2.22 + .46 * a + .12 * Math.sin(a * 9)) - .2 * (1 - a) ** 4; return Array.from({ length: m + 1 }, (_, j) => { const c = j / m, y = mix(low, high, c), t = h.tAt(z, y), p = h.at(t, y), o = h.out(t, y), swirl = Math.abs(Math.sin(a * 13 + c * 5 + Math.sin(c * 7) * 1.2)), d = .1 * Math.sin(Math.min(1, a * 6) * Math.PI / 2) * Math.sin(c * Math.PI) ** .6 * (.35 + .75 * swirl) + .025; return [p[0] + o[0] * d, y, p[2] + o[2] * d]; }); });
  b.add('gold', twin(sheet(carve, 0x84785f)));
  for (const s of [-1, 1]) for (const u of [.32, .74]) { const p = skin(u, .945, .012); b.add('metal', put([box(.27, .15, .05, 0x2c2a28)], { at: [s * p[0], p[1], p[2]], rot: [0, s * (Math.PI / 2 - u * 1.45), 0] })); }
  return skin;
}

function hull(b, h) {
  const S = h.sheerTrue, W = WHITE, floor = t => S(t) - .86;
  shell(b, h, { slot: 'gel', side: W, boot: [.1, .24], bootHex: RED, bottom: RED, transom: 'none' });
  deck(b, h, { t1: .94, y: floor, inset: .14, slot: 'teak', hex: DECK, camber: .07 }); bulwark(b, h, { y: floor, thick: .13, hex: W, cap: 'gel', capHex: OCHRE, capWide: .06, capHigh: .08 });
  const raised = { t0: 0, t1: .155 }, lift = t => S(t) + .34 - .22 * t / .155, T = b.far ? [0, .05, .155] : [0, .012, .03, .05, .075, .1, .13, .155], side = (t, y, d) => { const p = h.at(t, Math.min(y, S(t))), k = Math.max(0, y - S(t)) * .28; return [p[0] + d + k * .6, y, h.zAt(t, Math.min(y, 3.4)) - Math.max(0, .05 - t) * 4.2 * Math.max(0, y - S(t))]; };
  const low = t => S(t) - .2, planks = d => T.map(t => side(t, lift(t), d)), foot = T.map(t => side(t, low(t), .07));
  b.add('gel', twin(sheet([T.map(t => side(t, low(t), 0)), foot, foot, planks(.07)], 0xf1eee6, true), sheet([T.map(t => side(t, low(t), 0)), foot, foot, planks(.07)], 0xf1eee6)), twin(sheet([T.map(t => { const p = side(t, S(t), -.1); return [Math.max(.01, p[0]), p[1], p[2] + .1]; }), planks(-.06).map(p => [Math.max(.01, p[0]), p[1], p[2]])], W)), twin(sheet([planks(-.1).map(p => [Math.max(.005, p[0]), p[1] + .05, p[2]]), planks(.1).map(p => [p[0], p[1] + .05, p[2]]), planks(.1).map(p => [p[0], p[1] + .05, p[2]]), planks(.1)], OCHRE)));
  const end = raised.t1, e = side(end, lift(end), .07), f = side(end, low(end), .07); b.add('gel', twin(sheet([[f, [f[0] - .2, f[1], f[2]]], [e, [e[0] - .2, e[1], e[2]]]], W, true)));
  const blue = t => mix(2.59, 1.42, Math.min(1, t / .62) ** .8) + (t > .62 ? 1.12 * ((t - .62) / .38) ** 1.7 * .42 : 0); strake(b, h, { t0: .016, t1: .995, y: blue, r: [.016, .12], slot: 'gel', hex: BLUE });
  if (!b.far) for (const [d, o, high, t0] of [[.14, .03, .1, .15], [.42, .024, .035, .02], [.72, .02, .03, .02]]) strake(b, h, { t0, y: t => S(t) - d, r: [o, high], slot: 'gel', hex: SHADE });
  if (b.close) for (let i = 1; i < 6; i++) strake(b, h, { t0: .03, t1: .97, y: t => blue(t) - i * .235, r: [.004, .012], slot: 'gel', hex: 0xb9b5a8 });
  const face = [[0, .1], [.35, .1], [1.1, .1], [1.7, .1], [2.1, .1], [2.5, .1], [2.8, .1], [3.2, .12], [3.7, .13]].map(([y, w]) => [[-w, y, h.zAt(0, y) + .06], [-w, y, h.zAt(0, y) - .1], [w, y, h.zAt(0, y) - .1], [w, y, h.zAt(0, y) + .06]]); b.add('gel', sheet(face, 0xefece3, true), sheet([-.9, 0, .26].map(y => [[-.105, y, -12.3], [-.105, y, -12.475], [.105, y, -12.475], [.105, y, -12.3]]), RED, true));
  if (b.far) return blue;
  for (const m of MASTS) for (const z of m.plates) { const t = h.tAt(z, 2.7), at = y => { const q = h.tAt(z + (2.7 - y) * .03, y), p = h.at(q, y), o = h.out(q, y); return [p[0] + o[0] * .05, y, p[2]]; }; b.add('gel', twin(pipe([S(t) + .02, 2.2, 1.6, 1.02].map(at), b.close ? .038 : .045, 0xf1eee6, b.close ? 6 : 4, true))); if (b.close) b.add('gel', twin([1.05, 1.7].map(y => pad(.05, .1, .1, 0xf1eee6, at(y)[0], y, at(y)[2], { soft: .015 })))); }
  for (let z = -11, i = 0; z < 18; z += b.close ? .9 : 1.8, i++) { const t = h.tAt(z, 2.3), x = h.halfAt(t, S(t) - .7) - .2; if (x > .4) b.add('gel', twin(box(.13, .7, .11, 0xe2dfd4, x, S(t) - .36, z))); }
  b.add('gel', twin(sheet([.1, .2, .35, .5, .65, .8, .95].map(t => { const x = h.halfAt(t, S(t)) - .15, z = h.zAt(t, S(t)), y = S(t) - .36; return [[x, y, z], [x - .24, y, z], [x - .24, y, z], [x - .24, y - .07, z]]; }), 0xeeebe2)));
  for (const s of [-1, 1]) for (const m of MASTS) for (let i = 0; i < 7; i++) { const z = m.z - .6 + i * .62, t = h.tAt(z, 2.4); pin(b, [s * (h.halfAt(t, S(t)) - .3), S(t) - .33, z], i % 2 ? 1.7 : 0, -s * .03); }
  for (const s of [-1, 1]) { const at = z => { const t = h.tAt(z, 2.55), p = h.at(t, 2.72 - (z + 12.3) * .03), o = h.out(t, 2.7); return [s * (p[0] + o[0] * .03), p[1], p[2] + o[2] * .03, s * Math.atan2(o[0], o[2])]; }, a = at(-11.75); b.add('gel', put(hoop(.16, .055, 0xf1eee6, b.close ? 18 : 10), { at: a.slice(0, 3), rot: [0, a[3], 0] })); b.add('rubber', put(cyl(.14, .14, .02, 0x15130f, 10, 0, 0, 0, Math.PI / 2), { at: a.slice(0, 3), rot: [0, a[3], 0] })); }
  for (const s of [-1, 1]) for (const [y, text] of [[.62, 'VIII'], [.3, 'VII']]) { const t = .012, p = h.at(t, y), o = h.out(t, y); if (b.close) name(b, [s * (p[0] + .03), y, p[2]], text, { w: .5, h: .2, turn: s * Math.atan2(o[0], o[2]), colour: '#1b1b1b', font: '500 78px Georgia, serif', space: '0px' }); }
  return blue;
}

function mast(b, h, m, i) {
  const { z } = m, S = h.sheerTrue, sides = b.far ? 4 : b.close ? 20 : 12, thick = b.far ? 1.35 : 1;
  b.add('timber', pipe([[0, FOOT - .1, z], [0, 9, z], [0, WHITE_FROM, z + .04]], u => thick * mix(.25, .2, u), POLE, sides));
  const head = (y, w, d) => [[-w, y, z + d - w], [w, y, z + d - w], [w, y, z + d + w], [-w, y, z + d + w], [-w, y, z + d - w]]; b.add('gel', sheet([head(WHITE_FROM - .02, .22, .04), head(18.4, .24, .02), head(18.4, .2, .0), head(CAP, .17, -.04), head(CAP + .001, .001, 0)], 0xf0ede6, true));
  const top = y => [0, y, z - .32 - (y - CAP) * .035]; b.add('timber', pipe([[0, 18.0, z - .34], top(CAP), top(HOUNDS), top(TRUCK)], u => (b.far ? 1.8 : 1) * mix(.125, .075, u), TOPMAST, b.far ? 3 : 10, true)); b.near('gel', () => [cyl(.11, .13, .1, 0x2b2622, 10, ...top(TRUCK)), box(.42, .16, .62, 0xf0ede6, 0, CAP + .02, z - .15), box(.3, .2, .36, 0x3a2a1e, 0, HOUNDS, top(HOUNDS)[2])]);
  const c = z + .5, R = .8; b.add('gel', rod([-2.24, RING, c + .2], [2.24, RING, c + .2], .062, 0xf2f0e9, .062, b.far ? 3 : 5));
  if (!b.far) { b.add('gel', put(torus(R, .06, 0xf2f0e9), { at: [0, RING + .1, c - .25], rot: [Math.PI / 2, 0, 0] }), ...[-.24, .24].map(x => box(.1, .13, 1.75, 0xf2f0e9, x, RING, c - .25)), box(1.6, .1, .12, 0xf2f0e9, 0, RING, z - .28), box(1.6, .1, .12, 0xf2f0e9, 0, RING, z + .28), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => rod([p * R * .7, RING, c - .25 + q * R * .7], [p * .2, RING - 1.25, z + q * .12], .026, 0xf2f0e9, .026, 4))); block(b, [0, RING - .35, z + .42], .3); block(b, [.2, CAP - .7, z + .35], .24); block(b, [-.2, CAP - 1.3, z + .35], .24); }
  const feet = m.plates.map(q => { const t = h.tAt(q, 2.7); return [h.halfAt(t, S(t)) + .02, S(t) + .08, q]; }), sail = m.canvas;
  shrouds(b, { feet: feet.slice(0, 4), head: [.2, WHITE_FROM + .25, z + .1], rungs: { pair: [0, 1], from: feet[0][1] + 1.75, to: WHITE_FROM - .7, every: .41, wide: 3 } });
  const tip = [2.18, RING + .06, c + .2], hang = top(HOUNDS); if (b.far) b.add('gel', twin(pipe([feet[4], tip, hang], .022, 0x3b342d, 3)));
  else {
    b.add('timber', twin(pipe([feet[4], tip, hang], b.close ? .012 : .017, TARRED, 3)));
    const lad = [[R * .95, RING + .15, c - .45], [R * .95, RING + .15, c - .1]], peak = [.09, HOUNDS - .1, hang[2]]; b.add('timber', twin(lad.map(p => pipe([p, peak], b.close ? .012 : .016, TARRED, 3))));
    for (let y = RING + .9; y < HOUNDS - 1; y += .42) b.add('cloth', twin(pipe([climb(lad[0], peak, y), climb(lad[1], peak, y)], .014, 0xc3b79c, 3)));
  }
  const [a, e] = m.boom, [ya, ye] = m.y, spar = i === 2 ? .15 : .11, B = u => [0, mix(ya, ye, u), mix(a, e, u)];
  b.add('timber', pipe([B(0), B(.5), B(1)], u => (b.far ? 1.2 : 1) * spar * (1 - .3 * Math.abs(u - .45)), SPAR, b.far ? 3 : 10, true));
  const cover = i === 2 ? .8 : .93; bundle(b, B(.03), B(cover), i === 2 ? [.95, 1.0, .92, .8, .55] : [.95, .85, .7, .5, .42], { hex: sail, sink: i === 2 ? .3 : .38, wide: .6, ties: i === 2 ? 9 : 6, lump: i === 2 ? .07 : .13, seed: i * 2 + 1, pinch: i === 2 ? .06 : .16 });
  b.add('timber', pipe([[0, ya + .42, a - .1], [0, mix(ya, ye, cover) + .48, mix(a, e, cover)]], (b.far ? .1 : .075), SPAR, b.far ? 3 : 8, true));
  for (const [y0, zz, k] of [[CAP - .5, z + .3, .55], [CAP - 1.1, z + .3, .78], [RING - .4, z + .4, .12]]) line(b, [[.06, y0, zz], [.05, mix(ya, ye, k) + .55, mix(a, e, k)]], { r: .012, hex: HEMP });
  for (const s of [-1, 1]) line(b, [[s * .3, RING - .2, z + .5], [s * .12, B(.7)[1], B(.7)[2]]], { r: .01, hex: 0x8d7f66 });
  for (let k = 0; k < (b.close ? 10 : 5); k++) { const q = k * 2.4 + i; line(b, [[Math.cos(q) * .27, FOOT + .95, z + Math.sin(q) * .3], [Math.cos(q) * .2, 16.4 + (k % 3), z + .15 + Math.sin(q) * .22]], { r: .011, hex: k % 3 ? 0xb9ad92 : 0x6f6350 }); }
  b.near('timber', () => [box(1.15, .16, .14, OCHRE, 0, FOOT + .88, z - .32), box(1.15, .16, .14, OCHRE, 0, FOOT + .88, z + .32), box(.14, .16, .78, OCHRE, -.45, FOOT + .88, z), box(.14, .16, .78, OCHRE, .45, FOOT + .88, z)]); if (!b.far) for (const q of [-1, 1]) for (const x of [-.48, -.16, .16, .48]) pin(b, [x, FOOT + .97, z + q * .33], b.close || x < 0 ? 2.1 : 0, 0);
  b.near('timber', () => box(.62, .05, .62, 0x43301f, 0, FOOT + .02, z)); masthead(b, i === 1 ? [0, TRUCK + 1.75, top(TRUCK)[2]] : [0, TRUCK + .14, top(TRUCK)[2]]); if (i === 1) b.add('metal', rod([0, TRUCK, top(TRUCK)[2]], [0, TRUCK + 1.7, top(TRUCK)[2]], b.far ? .025 : .014, 0x4a4d50, .012, 3));
  return { cap: [0, CAP + .05, z - .1], hang, tip };
}

function head(b, h, tops) {
  const heel = [0, 3.38, -13.4], mid = [0, 3.9, -17.75], tip = [0, 4.3, -22]; b.add('timber', pipe([heel, [0, 3.56, -14.7], mid, tip], u => mix(.2, .13, u), 0x2f241d, b.far ? 4 : 12, true));
  const band = (p, r) => b.near('metal', () => [put(hoop(r, .05, 0xc08a2c, b.close ? 18 : 10, 5), { at: p }), ...[0, 1, 2, 3].map(i => put(box(.07, .2, .09, 0xc08a2c, 0, r + .1, 0), { at: p, rot: [0, 0, i * Math.PI / 2] }))]); band([0, 4.24, -21.35], .16); band([0, 3.88, -17.6], .18);
  chain(b, [0, 4.05, -21.4], [0, .16, -12.52], { sag: .1, r: .06, hex: 0xd8d4c8, far: .035 }); chain(b, [0, 3.7, -17.6], [0, .45, -12.55], { sag: .06, r: .048, hex: 0xd8d4c8, far: .028 });
  for (const s of [-1, 1]) { line(b, [[s * .16, 4.2, -21.35], [s * 1.95, 2.95, -11.2]], { r: .02, hex: 0x1f1c1a, slot: 'metal' }); line(b, [[s * .18, 3.86, -17.6], [s * 1.7, 2.8, -11.6]], { r: .018, hex: 0x1f1c1a, slot: 'metal' }); line(b, [[s * .1, 4.4, -21.35], [s * 1.1, 3.72, -13.2]], { r: .02, hex: 0x2a2320 }); }
  const net = s => { const up = u => [s * mix(.12, 1.0, u ** 1.2), mix(4.36, 3.7, u), mix(-21.2, -13.4, u)], down = u => [s * mix(.05, .25, u), mix(3.95, 3.02, u) - .22 * Math.sin(u * Math.PI), mix(-21.2, -13.9, u)], n = b.close ? 64 : 24, k = b.close ? 9 : 4; for (let i = 0; i <= n; i++) b.add('cloth', pipe([up(i / n), down(Math.min(1, i / n + .02))], b.close ? .005 : .009, 0x26221f, 3)); for (let j = 0; j <= k; j++) b.add('cloth', pipe(Array.from({ length: 9 }, (_, i) => up(i / 8).map((q, a) => mix(q, down(i / 8)[a], j / k))), b.close ? .005 : .009, 0x26221f, 3)); }; if (!b.far) for (const s of [-1, 1]) net(s); else b.add('gel', twin(sheet([[[.12, 4.36, -21.2], [.9, 3.7, -13.8]], [[.05, 3.9, -21.2], [.2, 3.0, -13.9]]], 0x4a453f), sheet([[[.12, 4.36, -21.2], [.9, 3.7, -13.8]], [[.05, 3.9, -21.2], [.2, 3.0, -13.9]]], 0x4a453f, true)));
  const Z = MASTS[0].z, stay = (p, q, r, far) => line(b, [p, q], { r, hex: TARRED, slot: 'timber', far }); const stays = [[[0, 4.42, -21.5], tops[0].hang, .012], [[0, 4.4, -21.1], [0, CAP - .4, Z - .3], .018], [[0, 4.05, -17.75], [0, RING - .6, Z - .3], .018], [[0, 3.75, -14.1], [0, WHITE_FROM + .1, Z - .25], .022]]; for (const [p, q, r] of stays) stay(p, q, r, .025);
  bundle(b, [0, 4.3, -21.3], [0, 4.1, -18.1], [.75, .62, .45, .32], { hex: CANVAS, sink: -.15, wide: .75, ties: 5, lump: .22, seed: 5 }); bundle(b, [0, 3.95, -17.5], [0, 3.72, -14.4], [.6, .5, .36, .3], { hex: CANVAS, sink: -.12, wide: .8, ties: 4, lump: .22, seed: 8 });
  const hung = (at, high, w, seed) => { const n = b.far ? 3 : 9, m = b.far ? 4 : 9, rows = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, r = w * (1 - u) ** .6 * (1 + .18 * Math.sin(u * 9 + seed)) + .03; return Array.from({ length: m + 1 }, (_, j) => { const a = j / m * Math.PI * 2, k = 1 + .22 * Math.sin(a * 3 + u * 6 + seed); return [at[0] + Math.cos(a) * r * k * .7, at[1] + u * high, at[2] + u * high * .56 + Math.sin(a) * r * k]; }); }); for (const r of rows) r[m] = r[0]; b.add('cloth', sheet(rows, CANVAS, true, true)); }; hung([0, 4.5, -21.0], 1.7, .5, 1); hung([0, 4.1, -17.4], 1.1, .42, 4);
  const [p, q] = [[0, 4.05, -13.55], [0, 3.86, -7.05]]; b.add('timber', pipe([p, q], .075, SPAR, b.far ? 3 : 8, true)); bundle(b, p, q, [.95, .62, .42, .4, .4], { hex: CANVAS, sink: .2, wide: .62, ties: 6, lump: .1, seed: 3 }); hung([0, 4.35, -13.4], .75, .3, 2);
  for (const s of [-1, 1]) {
    const t = h.tAt(-9.4, 3), x = h.halfAt(t, 3); b.add('gel', put(b.far ? box(1.3, .26, .3, WHITE) : pad(1.35, .28, .3, 0xefece3, 0, -.14, 0, { soft: .05 }), { at: [s * (x + .3), 3.18, -9.45], rot: [0, s * .28, s * .1] }));
    const ring = [s * (x + .55), 1.78, -9.95], crown = [s * (h.halfAt(h.tAt(-8.05, 2.7), 2.7) + .16), 2.78, -8.05]; b.add(b.far ? 'gel' : 'metal', pipe([ring, crown], b.far ? .06 : .05, 0x1d1b1a, b.far ? 3 : 6)); if (b.far) continue;
    const arm = (d, r) => [crown[0], crown[1] + d, crown[2] + r]; b.add('metal', pipe([arm(.52, -.3), arm(.3, -.02), arm(0, .06), arm(-.3, .02), arm(-.52, -.18)], .05, 0x1d1b1a, 6, true), rod([ring[0] - s * .1, ring[1] - .55, ring[2] - .5], [ring[0] + s * .1, ring[1] + .5, ring[2] + .75], .035, 0x1d1b1a, .035, 6), pad(.06, .26, .22, 0x1d1b1a, crown[0], crown[1] + .36, crown[2] - .24, { soft: .015 }), pad(.06, .26, .22, 0x1d1b1a, crown[0], crown[1] - .6, crown[2] - .16, { soft: .015 }));
    block(b, [s * (x + .8), 2.9, -9.55], .34); line(b, [[s * (x + .8), 2.7, -9.55], ring], { r: .02, hex: TARRED }); line(b, [[crown[0], crown[1], crown[2]], [crown[0] - s * .1, 3.02, -7.9]], { r: .02 });
    chain(b, [s * (h.halfAt(h.tAt(-11.75, 2.6), 2.65) + .1), 2.6, -11.8], ring, { r: .045, sag: .75 });
    const sign = (z, y, text, o) => { const u = h.tAt(z, y), k = h.at(u, Math.min(y, h.sheer(u))), n = h.out(u, Math.min(y, h.sheer(u) - .05)); name(b, [s * (k[0] + (o.off ?? .05)), y, k[2]], text, { ...o, turn: s * Math.atan2(n[0], n[2]), tilt: 0 }); };
    sign(-9.95, 3.26, '8ª CT-4-2-00', { w: 1.75, h: .3, off: .13, colour: '#1c1c1c', font: '500 78px Georgia, serif', space: '2px' }); sign(-10.62, 2.52, 'mmb', { w: .95, h: .34, off: .09, colour: '#1f4a86', font: `italic 800 78px Montserrat, ${FONT}`, space: '-2px' }); sign(-9.62, 2.5, 'MUSEU MARÍTIM DE', { w: .98, h: .28, off: .09, sub: 'BARCELONA', colour: '#1f4a86', space: '0px' });
  }
}

function furniture(b, h, skin) {
  const F = FOOT, face = (x, y, z, w, high, turn = 0, hex = SHADE) => b.near('gel', () => put(box(w, high, .025, hex), { at: [x, y, z], rot: [0, turn, 0] })), top = (w, d, x, y, z, hex = WHITE, over = .06) => b.add('gel', b.far ? box(w + over * 2, .07, d + over * 2, hex, x, y, z) : pad(w + over * 2, .07, d + over * 2, hex, x, y - .035, z, { soft: .025 }));
  b.add('gel', box(2.0, 1.75, 2.4, WHITE, 0, F + .85, 4.7)); top(2.0, 2.4, 0, F + 1.76, 4.7); for (const s of [-1, 1]) { porthole(b, [s * .55, F + 1.2, 3.49], Math.PI, .13, 0x4a3a28); porthole(b, [s * 1.01, F + 1.25, 4.35], s * Math.PI / 2, .13, 0x4a3a28); } b.near('gel', () => [box(.03, 1.45, .62, 0x2a2522, -1.012, F + .8, 5.35), box(.62, 1.4, .03, 0xdedace, .1, F + .78, 5.912)]); for (const x of [-.6, .72]) lifebuoy(b, [x, F + 1.2, 5.97], 0, .29);
  b.add('gel', box(1.1, .8, .8, WHITE, .1, F + .4, 6.35)); b.add('gel', box(2.6, 1.05, 7, WHITE, 0, F + .5, 12.55)); top(2.6, 7, 0, F + 1.07, 12.55, 0xf0eee6); b.near('timber', () => [box(2.74, .05, .05, OCHRE, 0, F + 1.04, 9.0), box(2.74, .05, .05, OCHRE, 0, F + 1.04, 16.1), ...[-1, 1].map(s => box(.05, .05, 7.1, OCHRE, s * 1.36, F + 1.04, 12.55))]);
  if (!b.far) for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const z = 9.55 + i * .98; face(s * 1.305, F + .52, z, .82, .72, Math.PI / 2, 0xdfdbd0); face(s * 1.31, F + .52, z, .7, .6, Math.PI / 2, 0xece9e0); if (i % 3 === 1) porthole(b, [s * 1.33, F + .52, z], s * Math.PI / 2, .13); }
  b.add('gel', box(1.5, .5, 2.1, WHITE, 0, F + 1.3, 11.95)); const lid = [[-.78, F + 1.55], [0, F + 1.86], [.78, F + 1.55]]; b.add('gel', sheet(lid.map(([x, y]) => [[x, y, 10.85], [x, y, 13.05]]), 0xf0eee6)); b.add('gel', ...[10.9, 13].map((z, i) => sheet([[[-.75, F + 1.55, z], [0, F + 1.85, z]], [[-.75, F + 1.5, z], [.75, F + 1.55, z]]], WHITE, i > 0)));
  if (!b.far) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = 11.25 + i * .7; b.add('pane', box(.02, .3, .5, 0x1a2226, s * .755, F + 1.32, z)); b.add('gel', ...[-.12, 0, .12].map(d => box(.03, .3, .02, WHITE, s * .765, F + 1.32, z + d))); }
  for (const [x, z] of [[-.75, 10.1], [.75, 10.3], [.85, 13.7]]) b.near('gel', () => put(torus(.3, .07, 0xc8401c), { at: [x, F + 1.17, z], rot: [Math.PI / 2, 0, 0] })); coil(b, [-.5, F + 1.11, 14.4], .42, 0xc7bca2); coil(b, [.7, F + 1.11, 15.3], .3);
  b.add('timber', box(1.0, 1.15, 1.7, 0x55331d, 0, F + .95, 17.45)); b.add('timber', sheet([[-.56, F + 1.52], [0, F + 1.72], [.56, F + 1.52]].map(([x, y]) => [[x, y, 16.55], [x, y, 18.35]]), 0x4a2b18), sheet([[-.56, F + 1.52], [0, F + 1.72], [.56, F + 1.52]].map(([x, y]) => [[x, y, 16.55], [x, y, 18.35]]), 0x4a2b18, true)); b.near('timber', () => [16.56, 18.34].map((z, i) => sheet([[[-.5, F + 1.5, z], [0, F + 1.7, z]], [[-.5, F + 1.45, z], [.5, F + 1.5, z]]], 0x55331d, i > 0))); if (!b.far) for (const s of [-1, 1]) for (const z of [17.03, 17.87]) face(s * .505, F + .95, z, .72, .8, Math.PI / 2, 0x7a4a2a);
  b.near('timber', () => put([torus(.62, .045, 0x3a2416), torus(.5, .018, 0x5a3a22), cyl(.1, .1, .16, 0x5a3a22, 12, 0, 0, 0, Math.PI / 2), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return pipe([[Math.cos(a) * .08, Math.sin(a) * .08, 0], [Math.cos(a) * .4, Math.sin(a) * .4, 0], [Math.cos(a) * .62, Math.sin(a) * .62, 0], [Math.cos(a) * .86, Math.sin(a) * .86, 0]], u => u > .72 ? .027 : .018, 0x4a2c18, b.close ? 8 : 5, true); })], { at: [0, F + 1.12, 16.38] })); b.near('gold', () => [put(torus(.56, .012, 0xc79a45), { at: [0, F + 1.12, 16.33] }), cyl(.06, .06, .05, 0xc79a45, 12, 0, F + 1.12, 16.29, Math.PI / 2)]);
  b.near('timber', () => [-1, 1].flatMap(s => [...Array.from({ length: b.close ? 11 : 3 }, (_, i, { n } = { n: b.close ? 11 : 3 }) => box(.62 / n * .72, .03, 2, 0x5a3a24, s * (.72 + (i + .5) * .62 / n), F + .48, 17.4)), box(.62, .05, .07, 0x4a2c18, s * 1.03, F + .45, 16.5), box(.62, .05, .07, 0x4a2c18, s * 1.03, F + .45, 18.3), ...[16.5, 18.3].map(z => pipe([[s * 1.28, F, z], [s * 1.28, F + .45, z]], .035, 0x4a2c18, 6))]));
  const g = 18.05; b.add('gel', twin(rod([2.25, 2.3, g], [2.25, 4.45, g], .075, 0xefece3, .075, b.far ? 4 : 8), rod([2.25, 3.1, g], [2.3, 2.95, g + .85], .04, 0xefece3, .04, b.far ? 3 : 6))); b.add('timber', box(4.75, .24, .2, 0x4a2c18, 0, 4.42, g)); if (!b.far) for (const s of [-1, 1]) for (let i = 0; i < (b.close ? 4 : 2); i++) b.add('cloth', put(hoop(.13, .035, 0xb99a5c, b.close ? 16 : 9, 4), { at: [s * (1.72 + i * .1), 3.88, g], rot: [0, .5, 0], scale: [1, 3.6, 1] }));
  for (const s of [-1, 1]) { const p = skin(.35, 1, -.3), q = [s * p[0], p[1] - .2, p[2]]; for (const d of [-.05, .05, .15]) line(b, [[q[0], q[1] - .3, q[2] + d], [s * .12, 4.5, 19.6 + d]], { r: .013 }); block(b, [s * .12, 4.5, 19.7], .28); block(b, [q[0], q[1] - .1, q[2] + .05], .28); }
  for (const [foot, tip] of [[4.75, 2.95], [8.3, 6.4]]) { const x = h.halfAt(h.tAt(foot, 2.6), 2.65) - .28, path = [[-x, F, foot], [-x, 3.4, foot], [-x, 3.9, foot - .12], [-x - .05, 4.15, foot - .5], [-x - .12, 4.24, mix(foot, tip, .6)], [-x - .2, 4.12, tip]]; b.add('gel', pipe(b.far ? [path[0], path[2], path[5]] : path, b.far ? .08 : .07, 0xf1eee6, b.far ? 3 : b.close ? 12 : 7, true)); block(b, [-x - .2, 4.05, tip], .26); line(b, [[-x - .2, 4, tip], [-x - .2, 2.75, tip + .1]], { r: .013 }); line(b, [[-x - .16, 4, tip], [-x - .1, 2.75, tip + .25]], { r: .013 }); }
  for (const s of [-1, 1]) drum(b, [s * 2.55, F, 8.6], .33, 1.3); drum(b, [2.6, F, 7.0], .33, 1.3); b.near('cloth', () => pad(1.0, .7, 2.0, 0x4a3527, -2.5, F, 6.6, { soft: .22, taper: .3 }));
  if (!b.far) for (const z of [.2, .9]) b.add('timber', lathe([[.24, 0], [.31, .22], [.33, .45], [.31, .68], [.24, .9], [.22, .9], [.001, .88]], 0x1f1c1b, b.close ? 18 : 10, -3.2, F, z));
  b.near('timber', () => [pad(.95, .06, 2.0, 0x9a6236, .7, F + .74, -1.2, { soft: .015 }), ...[-1, 1].map(s => pad(.28, .05, 1.9, 0x8a5630, .7 + s * .8, F + .42, -1.2, { soft: .015 })), ...[-1.95, -.45].flatMap(z => [-1, 1].flatMap(s => [rod([.7 - s * .4, F, z], [.7 + s * .3, F + .72, z], .035, 0x9a6236, .035, 4), rod([.7 + s * .9, F, z], [.7 + s * .72, F + .42, z], .03, 0x8a5630, .03, 4)])), box(.05, .08, 1.5, 0x9a6236, .7, F + .2, -1.2)]);
  b.add('gel', box(1.9, .42, 1.6, WHITE, 0, F + .2, .95)); b.near('gel', () => [box(1.7, .04, 1.4, 0x6e4a2c, 0, F + .42, .95)]); b.add('gel', box(.95, .95, 1.1, WHITE, 0, F + .5, -6.75)); top(.95, 1.1, 0, F + 1.0, -6.75, 0xf0eee6, .04); face(0, F + .5, -6.19, .6, .75, 0, 0x2a2522);
  b.near('timber', () => [rod([-1.2, F + .72, -9.0], [1.2, F + .72, -9.0], .2, 0x3a2c22, .2, b.close ? 14 : 8), ...[-1, 1].flatMap(s => [box(.22, 1.15, .4, 0x33271e, s * .62, F + .55, -8.9), cyl(.27, .27, .24, 0x2a201a, b.close ? 14 : 8, s * 1.12, F + .72, -9.0, 0, 0, Math.PI / 2)])]); b.near('metal', () => [-.25, 0, .25].map(x => put(hoop(.24, .04, 0x25211e, 12, 4), { at: [x, F + .72, -9], rot: [0, Math.PI / 2, 0] }))); coil(b, [-.9, F, -7.6], .34); coil(b, [1.3, F, -7.4], .3); lifebuoy(b, [-.2, F + 1.15, -8.65], 0, .27);
  if (!b.far) for (const z of [-7.35, 8.9]) for (const s of [-1, 1]) { const t = h.tAt(z, 2.6), x = h.halfAt(t, h.sheer(t)); b.add('metal', put([cyl(.07, .08, .34, 0x2a2624, 8, 0, .15, -.13), cyl(.07, .08, .34, 0x2a2624, 8, 0, .15, .13)], { at: [s * (x - .06), h.sheer(t) + .06, z] })); }
  for (const z of [-1.2, 7.9]) { const t = h.tAt(z, 1.2), x = h.halfAt(t, 1.2); b.near('rubber', () => [lathe([[.001, -.38], [.24, -.3], [.37, -.05], [.35, .16], [.2, .36], [.08, .44], [.001, .46]], 0xe6e0d0, b.close ? 18 : 10, x + .36, 1.15, z), cyl(.07, .13, .16, 0x23314a, 8, x + .36, 1.58, z)]); line(b, [[x + .36, 1.6, z], [h.halfAt(t, h.sheer(t)) + .06, h.sheer(t) + .1, z]], { r: .012 }); }
}

/**
 * The pailebot Santa Eulàlia: a three-masted gaff schooner in wood, surveyed from photographs, as she lies at her quay with the sails lowered. 44 m from the tip of the bowsprit to the end of the mizzen boom.
 */
export function pailebot(detail) {
  const b = new Boat(detail), h = shape(b.far); hull(b, h); const skin = counter(b, h), tops = MASTS.map((m, i) => mast(b, h, m, i)); head(b, h, tops); furniture(b, h, skin);
  for (const [i, j] of [[0, 1], [1, 2]]) { line(b, [tops[i].cap, tops[j].cap], { r: .012, hex: TARRED, far: .02 }); line(b, [tops[i].hang, tops[j].cap], { r: .009, hex: 0x8a8272, far: .015 }); line(b, [tops[j].hang, tops[i].cap], { r: .01, hex: TARRED, far: .018 }); }
  const Z = MASTS.map(m => m.z); b.add('gel', cyl(.27, .29, .22, 0xf3f1ea, b.far ? 6 : 16, 0, 19.75, Z[0] - .72)); b.near('gel', () => [cyl(.27, .27, .03, 0x2a4a7a, 16, 0, 19.72, Z[0] - .72), box(.16, .06, .6, 0xf0ede6, 0, 19.6, Z[0] - .5)]); b.near('metal', () => [rod([0, TRUCK - .2, Z[2] - .7], [-.35, TRUCK + .35, Z[2] - .9], .012, 0x4a4d50, .012, 3), box(.03, .1, .25, 0x2a2d30, -.35, TRUCK + .4, Z[2] - .9)]);
  line(b, [[.1, HOUNDS, Z[2] - .5], [1.4, 4.7, Z[2] + 7.8]], { r: .006, hex: 0xb9b1a0 }); flag(b, [.16, 27.3, Z[2] - .35], 1.45, .95, SPAIN); flag(b, [.12, 27, Z[1] - .4], 1.2, .8, SENYERA, { turn: .9, droop: .7 });
  if (!b.far) for (const m of MASTS) b.add('glow', twin(cyl(.05, .05, .02, 0xffe2b0, 8, 1.2, RING - .1, m.z + .7)));
  return b.done();
}
