import { mirror, box, cyl, rod, put } from '../../kit.js';
import { mix, sheet, pipe } from './lines.js';
import { trace, plateau, island, radome, covered } from './flag_form.js';
import { hoop } from './boat.js';
import { W, STEEL, VARNISH, TEAK } from './flag_hampshire_hull.js';
import { aerial, anchorlight } from './outfit.js';

const BLUE = 0x1f5f9e, NAVY = 0x18233f, ARCH = 13.2, SUN = 8.92;

/** The white mast on its arch, the four radomes, two radars, the crow's nest, and the boats that stand on the sun deck under their covers. */
export function top(b) { trunk(b); arms(b); nest(b); boats(b); if (!b.far) for (const s of [-1, 1]) { b.add('gel', cyl(.035, .06, 5, W, 7, s * 4.02, 14.3, 4.95), cyl(.018, .032, 4.9, W, 6, s * 4.02, 19.2, 4.95), cyl(.08, .1, .3, W, 8, s * 4.02, 11.95, 4.95)); } }

function trunk(b) {
  const n = b.far ? 6 : b.close ? 20 : 12, levels = [[13.1, .92, 7.6, 10.05], [14.4, .86, 7.95, 10.02], [15.5, .8, 8.2, 10.0], [16.1, .82, 8.35, 9.98], [16.7, .58, 8.65, 9.9], [18.0, .5, 9.0, 9.78], [18.3, .3, 9.12, 9.74], [21.7, .26, 9.2, 9.7], [21.8, .12, 9.3, 9.56], [23.1, .09, 9.32, 9.52]], ring = ([y, w, f, a]) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n * Math.PI * 2, e = v => Math.sign(v) * Math.abs(v) ** .6; return [w * e(Math.cos(q)), y, (f + a) / 2 + (a - f) / 2 * e(Math.sin(q))]; });
  b.add('gel', sheet((b.far ? levels.filter((_, i) => i !== 1 && i !== 3 && i !== 6) : levels).map(ring), W, true, true)); b.add('gel', rod([0, SUN, 10.95], [0, 21.4, 9.95], .27, W, .2, b.far ? 5 : 12)); if (b.far) return;
  b.add('gel', mirror(rod([.13, SUN + .6, 11.16], [.1, 21.2, 10.14], .035, 0x23272c, .03, 5))); for (const y of [17.55, 17.76]) b.add('gel', put(box(1.12, .1, 1.0, NAVY), { at: [0, y, 9.38] })); b.add('gel', mirror(Array.from({ length: 8 }, (_, i) => box(.05, .05, 1.1, 0xc9c9c4, .9 - i * .008, 13.7 + i * .24, 8.95)))); b.add('chrome', Array.from({ length: b.close ? 20 : 0 }, (_, i) => box(.28, .02, .03, STEEL, 0, 16.9 + i * .23, 9.02 + Math.min(1, i / 6) * .12)));
}

function arms(b) {
  const T = [[0, 9.05], [.7, 9.05], [2, 9.35], [2.95, 9.38], [3.14, 9.7], [2.95, 10.02], [2, 10.0], [.7, 10.2], [0, 10.2]]; plateau(b, trace(T, b.far ? 0 : 26), 16.62, .26, { soft: .1 }); b.near('gel', () => mirror(sheet([[[.75, 16.38, 9.2], [2.3, 16.38, 9.5]], [[.75, 15.6, 9.3], [.8, 15.62, 9.5]], [[.75, 16.38, 10.0], [2.3, 16.38, 9.9]]], W)));
  for (const s of [-1, 1]) { radome(b, [s * 2.47, 16.62, 9.7], .63, { tall: .5, foot: .24 }); radome(b, [s * 2.44, 13.18, 8.45], .74, { tall: .52, foot: .04 }); if (!b.far) b.add('gel', cyl(.02, .02, 1.5, W, 5, s * 3.05, 13.9, 8.6), cyl(.02, .02, 1.6, W, 5, s * 1.72, 17.4, 9.6), cyl(.025, .025, 1.2, W, 5, s * 2.47, 15.75, 9.7)); }
  island(b, [[0, 6], [.45, 6.1], [.5, 6.9], [.45, 8.7], [-.45, 8.7], [-.5, 6.9], [-.45, 6.1]], 15.55, .16, { twice: false, n: b.far ? 6 : 16 }); island(b, [[0, 5], [.45, 5.1], [.5, 6.2], [.45, 8.2], [-.45, 8.2], [-.5, 6.2], [-.45, 5.1]], 14.4, .16, { twice: false, n: b.far ? 6 : 16 });
  const bar = (y, z, w, hex, turn) => b.add('gel', cyl(.14, .2, .42, W, b.far ? 5 : 12, 0, y - .26, z), put(box(w, .13, .16, hex), { at: [0, y, z], rot: [0, turn, 0] })); bar(16.1, 6.55, 3.6, BLUE, .25); bar(15.0, 5.7, 2.4, W, 1.1);
  if (b.far) return; for (const x of [-.6, -.2, .2, .6]) b.add('metal', put(cyl(.05, .1, .34, 0x4b5052, 10), { at: [x, 13.5, 6.75], rot: [Math.PI / 2, 0, 0] })); island(b, [[0, 8.85], [.6, 9.0], [1.2, 9.25], [1.22, 9.5], [.6, 9.7], [0, 9.8], [-.6, 9.7], [-1.22, 9.5], [-1.2, 9.25], [-.6, 9.0]], 18.14, .13, { twice: false, n: 26 }); b.add('gel', mirror(put(box(.16, .32, .2, W), { at: [.75, 18.4, 9.4], rot: [0, 0, .7] })));
}

/** The crow's nest with its varnished rail, the searchlights below it and the wind instruments and dome at the very top. */
function nest(b) {
  const R = Array.from({ length: (b.far ? 6 : 20) + 1 }, (_, i, m = b.far ? 6 : 20) => { const a = i / m * Math.PI * 2; return [Math.cos(a) * 1.17, 9.35 + Math.sin(a) * 1.08]; }); island(b, R.slice(0, -1), 19.98, .16, { twice: false, n: b.far ? 6 : 24 }); b.near('teak', () => put(cyl(1, 1, .01, TEAK, 22), { at: [0, 20, 9.35], scale: [1.05, 1, .98] }));
  radome(b, [0, 23.1, 9.43], .33, { tall: .24, foot: .16 }); anchorlight(b, [0, 24.12, 9.43]); if (b.far) return b.add('gel', pipe(R.map(([x, z]) => [x, 21.05, z]), .035, VARNISH, 3));
  b.add('timber', pipe(R.map(([x, z]) => [x, 21.05, z]), .035, VARNISH, 5)); for (const y of [20.35, 20.7]) b.add('chrome', pipe(R.map(([x, z]) => [x, y, z]), .012, STEEL, 3)); b.add('chrome', R.filter((_, i) => i % 2).map(([x, z]) => rod([x, 20, z], [x, 21.03, z], .016, STEEL, .016, 4)));
  for (const s of [-1, 1]) { b.add('metal', cyl(.1, .1, .3, 0x5b6063, 8, s * .8, 19.68, 8.9), put(cyl(.17, .13, .34, 0x6f7578, 14), { at: [s * .8, 19.38, 8.85], rot: [Math.PI / 2 - .3, 0, 0] })); b.add('pane', put(cyl(.15, .15, .01, 0x101214, 14), { at: [s * .8, 19.43, 8.67], rot: [Math.PI / 2 - .3, 0, 0] })); b.add('gel', rod([0, 22.95, 9.42], [s * .7, 23.0, 9.42], .03, W, .03, 5), cyl(.05, .05, .22, W, 8, s * .7, 23.1, 9.42)); }
  b.add('gel', rod([.12, 23.1, 9.85], [.12, 24.45, 9.9], .02, W, .015, 5), box(.3, .04, .04, W, .12, 24.4, 9.9)); aerial(b, [-.2, 23.4, 9.8], .9); b.add('chrome', mirror([[1.1, 19.85, 10.1, 2.6, 13.3, 9.6], [2.9, 16.5, 9.4, 3.9, 12.1, 5.1]].map(([x, y, z, X, Y, Z]) => rod([x, y, z], [X, Y, Z], .009, 0x8d9396, .009, 3))));
}

function boats(b) {
  if (b.far) return b.add('gel', box(2.2, 2, 6.8, 0xeae4d4, 1.0, SUN + 1.2, 17.5), box(1.7, 1.3, 4, 0xeae4d4, -1.9, SUN + .9, 13.2));
  covered(b, [1.0, SUN + .35, 17.5], Math.PI, 7, 2.5, { high: 1.25, hump: 1.1, cover: 0xeee8da }); covered(b, [-1.9, SUN + .2, 13.2], 0, 4.3, 1.9, { high: .9, hump: .75, cover: 0xeee8da }); covered(b, [1.45, SUN, 22.4], Math.PI / 2 + .1, 2.4, 1.1, { high: .5, hump: .5, cover: 0xeee8da }); covered(b, [-.4, SUN, 21.6], Math.PI / 2, 1.6, .7, { high: .4, hump: .45, cover: 0xeee8da });
  b.add('timber', [-2.2, 2.2].map(d => put(box(1.7, .5, .12, 0xe9e4d6), { at: [1.0, SUN + .25, 17.5 + d] }))); b.add('chrome', [17.25, 20.3].map(z => pipe([[-3.4, SUN, z], [-3.4, SUN + .4, z], [-1.5, SUN + .4, z], [-1.5, SUN, z]], .04, 0x7a3f1f, 6)));
  b.add('gel', cyl(.34, .4, .7, W, 16, -3.3, SUN + .35, 15.4), put(box(.3, .34, 6, W), { at: [-3.45, SUN + .72, 18.4], rot: [0, .02, 0] }), box(.34, .2, .4, W, -3.5, SUN + .72, 21.4));
  for (const s of [-1, 1]) for (const z of [.35, -1.35]) { b.add('gel', put(cyl(.36, .36, 1.35, 0xf4f3ee, 14), { at: [s * 4.35, 10.72, z + 0], rot: [Math.PI / 2, 0, 0] })); for (const d of [-.35, .35]) b.add('gel', put(hoop(.37, .03, 0xc9c8c2, 14, 4), { at: [s * 4.35, 10.72, z + d] })); }
}
