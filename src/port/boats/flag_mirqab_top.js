import { mirror, box, cyl, rod, put } from '../../kit.js';
import { mix, sheet, pipe } from './lines.js';
import { trace, plateau, island, radome } from './flag_form.js';
import { house } from './house.js';
import { W, GLASS } from './flag_mirqab_hull.js';
import { script } from './flag_mirqab_name.js';
import { aerial, scanner, anchorlight } from './outfit.js';

const CEIL = 0xe4dfd2, STEEL = 0xd3d7da, TOP = 15.45;

/** Everything above the sun deck. */
export function top(b) { pavilion(b); domes(b); funnel(b); mast(b); if (!b.far) for (const s of [-1, 1]) aerial(b, [s * 7.04, 16.5, 23.85], 11.4, .1); }

/** The round glass room forward under its disc, the spine aft of it and the glazed room that opens on the sun deck. */
function pavilion(b) {
  const n = b.far ? 6 : 24; plateau(b, trace([[0, -8.35], [1.7, -7.9], [2.95, -6.4], [3.35, -4.6], [2.95, -2.7], [2.75, -1.4], [2.95, .2], [3.1, 3], [3.1, 6], [2.6, 8], [0, 8.2]], n), 18.05, .3, { under: CEIL });
  b.add('pane', cyl(1.52, 1.52, .04, GLASS, b.far ? 6 : 24, 0, 18.07, -4.75)); const low = { front: -7.4, back: 9, half: 2.75, nose: 2.9, square: 2, corner: .3 }; house(b, { y0: TOP, y1: 17.8, low, high: low, hex: 0xeceae2, bands: [{ from: 15.9, to: 17.7, start: 0, end: .6, posts: b.far ? [] : [.06, .13, .2, .27, .34, .4, .47, .54], post: .006, hex: GLASS, edge: 0x2a2d30 }] });
  if (!b.far) for (const [x0, z0, x1, z1] of [[5.55, -8, 5.7, -3.2]]) { const c = 5; for (let i = 0; i < c; i++) b.add('pane', mirror(put(box(.03, .62, (z1 - z0) / c - .08, 0x22303a), { at: [mix(x0, x1, (i + .5) / c), 16.42, mix(z0, z1, (i + .5) / c)] }))); b.add('chrome', mirror(Array.from({ length: c + 1 }, (_, i) => box(.05, .72, .05, STEEL, mix(x0, x1, i / c), 16.4, mix(z0, z1, i / c))))); }
  b.near('cloth', () => [...Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i + .5) / 13 * Math.PI; return put(box(.62, .46, .8, 0xe9e2d2), { at: [Math.cos(a) * 2.35, TOP + .23, -9.8 + Math.sin(a) * 2.1], rot: [0, -a, 0] }); }), cyl(.8, .8, .06, 0xe7e2d6, 24, 0, TOP + .7, -9.9)]);
  plateau(b, trace([[0, 14], [4.2, 14], [4.2, 14], [4.3, 22.6], [4.3, 23.4], [3.7, 24.5], [2.7, 24.8], [0, 24.85]], b.far ? 5 : 20), 18.72, .34, { under: CEIL });
  b.add('gel', mirror(box(.5, 3.2, 8, 0xeceae2, 2.9, 17, 18))); b.add('gel', mirror(cyl(.22, .22, 3.1, W, b.far ? 5 : 12, 3.1, 17, 22.5))); b.add('pane', box(5.4, 2.75, .04, GLASS, 0, 16.95, b.far ? 22.3 : 22.1)); b.near('gel', () => [-2.7, -1.35, 0, 1.35, 2.7].map(x => box(.09, 2.75, .08, 0x2f3336, x, 16.95, 22.13))); b.add('gel', box(5.8, 3.2, .1, 0xeceae2, 0, 17, 22));
}

/** The plate that carries the two large radomes, the shelf forward of it on its curved legs, and the smaller domes. */
function domes(b) {
  plateau(b, trace([[0, 8.6], [3.2, 8.6], [4.9, 9.4], [5.5, 11.2], [5.62, 14.2], [5.4, 16.6], [4.4, 18], [3, 18.5], [0, 18.6]], b.far ? 6 : 22), 19.2, .28, { under: CEIL }); b.near('gel', () => island(b, [[1.4, 13], [3.4, 12.6], [4.6, 14.2], [4.6, 16.4], [3.4, 17.4], [1.4, 17.2]], 18.95, .3, { hex: 0xdfdcd2 }));
  for (const s of [-1, 1]) { radome(b, [s * 4.2, 19.18, 15.5], 1.7, { foot: .1 }); radome(b, [s * 4.75, 20.62, 11.65], .99, { tall: .75, foot: .08 }); radome(b, [s * 3.35, 20.62, 8.4], .99, { tall: .75, foot: .08 }); if (!b.far) radome(b, [s * 4.95, 20.62, 6.35], .46, { tall: .45, foot: .05 }); }
  island(b, [[.8, 6], [2.6, 5.5], [4.6, 5.3], [5.8, 6.6], [5.95, 9.2], [5.9, 11.6], [5, 12.8], [3.7, 12.7], [2.7, 11], [1.8, 9.4], [.8, 9]], 20.62, .26);
  const n = b.far ? 3 : 12;
  const legs = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, x = mix(5.2, 2.85, Math.sin(u * Math.PI / 2)), y = mix(20.4, 18.05, 1 - Math.cos(u * Math.PI / 2)); return [[x, y, mix(10.6, 9.5, u)], [x, y, mix(5.9, 3.6, u)], [x, y, mix(5.9, 3.6, u)], [x - .5, y - .1, mix(5.7, 3.4, u)]]; }); b.add('gel', mirror([sheet(legs, W, true), sheet(legs.map(r => r.slice(0, 2)), CEIL)]));
}

const FAN = [[18, 1.9, 13.6, 3.9], [20.7, 1.28, 11.1, 3.75], [23.1, 1.2, 10.7, 4.5], [25.3, 1.18, 11.5, 6.35], [27.1, 1.16, 12.25, 7.35], [27.42, 1.14, 12.32, 8.2]];
/** The broad raked funnel: a rounded back with louvres, a sloping front, the oval badge with the ship's name on both sides and six pipes. */
function funnel(b) {
  const m = b.far ? 7 : b.close ? 36 : 24, ring = ([y, w, za, zf], k = 1) => Array.from({ length: m + 1 }, (_, i) => { const a = i / m * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = s > 0 ? .55 : .32, x = w * Math.sign(c) * Math.abs(c) ** e, mid = (za + zf) / 2 + .4; return [x * k, y, mid + (s > 0 ? (za - mid) * s ** .75 : (mid - zf) * -((-s) ** .5)) * k]; });
  const Y = b.far ? [0, 2, 5] : [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5], at = u => { const i = Math.min(4, Math.floor(u)), t = u - i; return [0, 1, 2, 3].map(k => mix(FAN[i][k], FAN[i + 1][k], t)); }, rows = Y.map(u => ring(at(u)));
  b.add('gel', sheet(rows, W, true, true), sheet([ring(at(5)), ring(at(5), .92), ring(at(5), .9).map(p => [p[0], 27.2, p[2]]), ring(at(5), .01).map(p => [p[0], 27.2, p[2]])], 0x5c6063, true));
  const pipes = [[.42, 8.9, 1], [-.42, 8.9, 1], [.42, 10.0, 1.05], [-.42, 10.0, 1.05], [.38, 11.1, .82], [-.38, 11.1, .82]]; b.add('metal', pipes.map(([x, z, h]) => rod([x, 27, z], [x, 27.65 + h, z + .28 + h * .12], .33, 0x5b6063, .33, b.far ? 3 : 14))); b.near('metal', () => pipes.map(([x, z, h]) => rod([x, 27.6 + h, z + .27 + h * .12], [x, 27.67 + h, z + .29 + h * .12], .27, 0x0c0d0e, .27, 16)));
  for (const s of [-1, 1]) { const badge = (r, d, hex, slot) => b.add(slot, put(cyl(1, 1, d, hex, b.far ? 10 : 40, 0, 0, 0, 0, 0, Math.PI / 2), { at: [s * 1.24, 24.22, 7.95], rot: [-.1, 0, 0], scale: [1, 1.04 * r, 1.98 * r] })); badge(1, .16, 0x9ba0a2, 'chrome'); badge(.93, .2, 0x70777a, 'gel'); b.fine('chrome', () => { script(b, (u, v) => [s * 1.37, 24.02 + v * 1.25, 7.95 - s * u], 3.1, { hex: 0xc3c8ca }); return []; }); }
  b.near('pane', () => mirror(put(box(.92, 1.62, .06, 0x1a1c1e), { at: [.53, 26.3, 12.0], rot: [.41, .16, 0] }))); b.near('gel', () => mirror(Array.from({ length: 9 }, (_, i) => put(box(.04, 1.62, .1, 0xc3bfb4), { at: [.13 + i * .1, 26.3, 12.05 - i * i * .0028], rot: [.41, .16, 0] }))));
}

/** The mast: a tapering blade with its back upright, five platforms shaped like wings, two of them on brackets with radar bars, and the dome on top. */
function mast(b) {
  const levels = [[18, .4, 3.75, 1.3], [20.2, .85, 3.72, 1.22], [22.6, 1.3, 3.7, 1.1], [24.6, 1.5, 3.66, .98], [26.9, 1.85, 3.62, .82], [29, 2.45, 3.55, .6], [31, 2.75, 3.5, .46], [32.3, 2.95, 3.4, .36]], m = b.far ? 4 : 14, ring = ([y, f, a, w]) => Array.from({ length: m + 1 }, (_, i) => { const q = i / m * Math.PI * 2, e = v => Math.sign(v) * Math.abs(v) ** .45; return [w * e(Math.cos(q)), y, (f + a) / 2 + (a - f) / 2 * e(Math.sin(q))]; });
  b.add('gel', sheet((b.far ? levels.filter((_, i) => i % 2 || !i) : levels).map(ring), W, true, true)); b.add('gel', box(2.5, .35, 5.6, W, 0, 18.1, .6));
  const deck = (y, half, z0, z1, pinch = .72, thick = .16) => { const c = (z0 + z1) / 2, l = (z1 - z0) / 2; island(b, [[0, z0 + l * (1 - pinch) * .6], [half * .45, z0 + l * .1], [half * .85, z0 + l * .25], [half, c], [half * .85, z1 - l * .25], [half * .45, z1 - l * .1], [0, z1 - l * (1 - pinch)], [-half * .45, z1 - l * .1], [-half * .85, z1 - l * .25], [-half, c], [-half * .85, z0 + l * .25], [-half * .45, z0 + l * .1]], y, thick, { twice: false, n: b.far ? 6 : b.close ? 44 : 20 }); };
  deck(32.28, 1.9, 1.45, 4.98); if (!b.far) deck(31.02, 1.9, 1.6, 4.7); deck(28.98, 1.9, .15, 4.86, .9); deck(26.78, 1.9, -1.45, 4.82, .92, .2); if (!b.far) deck(23.12, 2.2, 1.85, 4.88, .5, .14); if (!b.far) deck(23.0, 1.3, -.1, 1.2, .9, .12);
  const bracket = (y, z, tip, drop, w) => { const k = b.far ? 2 : 9, P = Array.from({ length: k + 1 }, (_, i) => { const a = i / k * Math.PI / 2; return [mix(tip, z, Math.sin(a)), y - drop * (1 - Math.cos(a))]; }); b.add('gel', mirror(sheet([P.map(([q, h]) => [w, h, q]), P.map(([q]) => [w, y, Math.min(q + .02, z)])], W, true)), sheet([P.map(([q, h]) => [-w, h, q]), P.map(([q, h]) => [w, h, q])], W, true)); }; bracket(28.84, 2.4, .5, 1.9, .5); bracket(26.6, 1.6, -1.1, 2.4, .82);
  scanner(b, [0, 28.98, 1.0], 2.5, 1.05); scanner(b, [0, 26.78, -.5], 3.7, 1.2); radome(b, [0, 32.28, 2.5], 1.0, { tall: .72, foot: .16 }); b.near('chrome', () => { const q = 18; return pipe(Array.from({ length: q + 1 }, (_, i) => { const a = i / q * Math.PI * 2; return [Math.cos(a) * 1.12, 33.4, 2.5 + Math.sin(a) * 1.12]; }), .022, STEEL, 5); }); anchorlight(b, [0, 34.55, 2.5]);
  if (b.far) return; for (const s of [-1, 1]) { for (const [y, z] of b.close ? [[31.75, 3.2], [32.05, 3.2], [31.4, 2.7], [30.35, 3.2], [30, 3.2], [30.2, 2.6], [28.45, 3.2]] : [[31.75, 3.2], [30.2, 3.2], [28.45, 3.2]]) b.add('gel', cyl(.1, .1, .22, 0x26201f, 10, s * .98, y, z), cyl(.12, .12, .04, 0x26201f, 10, s * .98, y + .13, z)); for (const z of [1.7, 4.2]) { b.add('gel', cyl(.2, .24, .46, W, 14, s * 1.75, 22.7, z - .3, Math.PI / 2)); b.add('pane', cyl(.18, .18, .02, GLASS, 14, s * 1.75, 22.7, z - .54, Math.PI / 2)); } }
  b.add('chrome', [-.16, .16].map(x => rod([x, 19, 3.86], [x, 33, 3.62], .018, STEEL, .018, 5)), b.close ? Array.from({ length: 34 }, (_, i) => box(.32, .022, .03, STEEL, 0, 19.4 + i * .4, 3.86 - i * .007)) : null); b.add('gel', Array.from({ length: 5 }, (_, i) => box(1.1, .1, .3, W, 0, 23.6 + i * .42, 1.42 - i * .015))); b.add('pane', box(.95, 2.2, .03, 0x4c5154, 0, 24.5, 1.36));
  b.add('chrome', mirror([[1.6, 32.15, 4.6, 3.1, 19.3, 5.6], [1.7, 26.7, 4.4, 3.2, 18.4, 3.4]].map(([x, y, z, X, Y, Z]) => rod([x, y, z], [X, Y, Z], .012, 0x8d9396, .012, 3)))); for (const x of [-.35, .35]) b.add('chrome', rod([x, 32.4, 4.1], [x, 33.3, 4.1], .015, STEEL, .008, 4));
}
