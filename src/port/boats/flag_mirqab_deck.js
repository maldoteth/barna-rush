import { mirror, box, cyl, rod, put, ball } from '../../kit.js';
import { curve, mix, sheet } from './lines.js';
import { trace, island, wrap, covered } from './flag_form.js';
import { SHEER, W, MAIN } from './flag_mirqab_hull.js';
import { bollard, dining } from './ship.js';
import { pad } from './boat.js';
import { sofa, aerial, searchlight } from './outfit.js';

const STEEL = 0xd3d7da, COVER = 0xe8e2d0, SAND = 0xcdb98f, FLOOR = 9.24, F2 = 9, F3 = 11.75, TOP = 15.45;

/** The foredeck with its gear and boats, and what stands on the open decks in December: furniture and boats under covers. */
export function fittings(b) { foreship(b); gear(b); boats(b); terraces(b); }

/** The flat white deck round the front of the house and the wall where the teak well before it begins. */
function foreship(b) {
  const X = curve([[-42.6, 8.6], [-41.4, 8.85], [-36, 9.1], [-28, 9.2]]), Z = Array.from({ length: (b.far ? 3 : 10) + 1 }, (_, i, l = b.far ? 3 : 10) => mix(-41.2, -28, i / l)), y = z => SHEER(z) + .02;
  b.add('gel', mirror(sheet(Z.map(z => [[0, y(z), z], [X(z), y(z), z]]), W, true))); b.add('gel', mirror(sheet([[[2.6, y(-41.2), -41.2], [2.6, FLOOR, -41.2], [2.6, FLOOR, -41.2]], [[6.6, y(-41.2), -41.6], [6.6, FLOOR, -41.6], [6.6, FLOOR, -41.6]], [[8.2, y(-41.2), -42.6], [8.2, FLOOR, -42.6], [8.2, FLOOR, -42.6]], [[8.75, y(-41.2), -44], [8.2, FLOOR, -44], [8.2, FLOOR, -44]]], W, true)), mirror(sheet([[[2.6, y(-41.2) + .01, -41.2], [2.6, y(-41.2) + .01, -39]], [[6.6, y(-41.2) + .01, -41.6], [6.6, y(-41.2) + .01, -39]], [[8.2, y(-41.2) + .01, -42.6], [8.2, y(-41.2) + .01, -39]], [[8.9, y(-41.2) + .01, -44], [8.9, y(-41.2) + .01, -39]]], W)));
  b.add('gel', box(5.3, 1.45, .1, W, 0, FLOOR + .72, -41.1)); island(b, [[0, -46.9], [1.2, -46.6], [1.55, -45.6], [1.72, -45.2], [1.75, -43], [1.75, -41], [0, -41], [-1.75, -41], [-1.75, -43], [-1.72, -45.2], [-1.55, -45.6], [-1.2, -46.6]], FLOOR + 1.36, 1.34, { twice: false, n: b.far ? 6 : 30, soft: .14 });
  if (b.far) return; b.add('gel', mirror([[7.1, -39.1], [7.4, -31.4]].map(([x, z]) => cyl(.95, .95, .03, 0xdcd9d0, 26, x, y(z) + .02, z)))); b.add('cloth', mirror([[7.1, -39.1], [7.4, -31.4]].map(([x, z]) => cyl(.55, .6, .3, COVER, 20, x, y(z) + .17, z)))); b.add('pane', mirror(cyl(.12, .12, .02, 0x101214, 12, .85, FLOOR + .85, -46.9, Math.PI / 2)));
}

function gear(b) {
  if (b.far) return b.add('gel', box(6, .5, 6, W, 0, FLOOR + .25, -50), box(.5, .5, 8.4, W, 0, FLOOR + 1.6, -56.2), rod([0, 10.5, -65.9], [0, 12.9, -66], .06, W, .05, 3));
  const base = [[0, -53.6], [1, -52.6], [2.7, -51.3], [3.5, -49.9], [3.3, -47.6], [2.2, -46.8], [1.2, -47.6], [0, -47.9], [-1.2, -47.6], [-2.2, -46.8], [-3.3, -47.6], [-3.5, -49.9], [-2.7, -51.3], [-1, -52.6]]; island(b, base, FLOOR + .24, .24, { twice: false, n: b.far ? 7 : 36, soft: .06 });
  b.add('gel', cyl(.44, .52, 1.75, W, b.far ? 6 : 18, 0, FLOOR + .9, -52.3), put(box(.46, .5, 8.2, W), { at: [0, FLOOR + 1.62, -56.4], rot: [.02, 0, 0] })); b.near('metal', () => [box(.5, .52, .7, 0x3a3f44, 0, FLOOR + 1.68, -53.5), rod([0, FLOOR + .9, -53.2], [0, FLOOR + 1.5, -55.4], .09, 0x9aa0a3, .09, 8)]);
  for (const s of [-1, 1]) { const x = s * 2.12, z = -47.9; b.add('chrome', cyl(.55, .7, .75, STEEL, b.far ? 7 : 22, x, FLOOR + .6, z), cyl(.74, .74, .1, STEEL, b.far ? 7 : 22, x, FLOOR + 1.0, z)); if (b.far) continue; b.add('gel', pad(1.2, .5, 1.3, W, x, FLOOR + .22, z + .1, { soft: .1 }), pad(.75, .55, 2.0, W, x, FLOOR + .22, -50.6, { soft: .1 })); b.add('metal', box(.36, .14, 1.7, 0x4b5154, x, FLOOR + .72, -50.6), rod([x, FLOOR + .7, -49.6], [x, FLOOR + .55, -48.5], .08, 0x70777a, .08, 6), rod([x, FLOOR + .55, -51.5], [s * 1.7, FLOOR + .1, -53], .08, 0x70777a, .08, 6));
    for (const [X, Z] of [[7.0, -46.6], [4.1, -57.3], [2.2, -61.6]]) bollard(b, [s * X, FLOOR, Z], 1.7); b.add('chrome', cyl(.26, .32, .85, STEEL, 16, s * 3.9, FLOOR + .42, -46.4), cyl(.34, .34, .07, STEEL, 16, s * 3.9, FLOOR + .87, -46.4)); b.add('gel', cyl(.3, .3, .1, 0xb3352a, 14, s * 8.05, FLOOR + .75, -45.7, 0, 0, Math.PI / 2)); }
  b.add('gel', rod([0, 10.5, -65.9], [0, 12.55, -66], .045, W, .035, b.far ? 4 : 8), ball(.25, 0x15181b, 0, 12.75, -66, b.far ? 6 : 14, b.far ? 5 : 10)); searchlight(b, [.5, FLOOR + 1.3, -62.8]); b.near('gel', () => pad(1.7, .3, 1.1, W, 0, FLOOR + 1.0, -63.6, { soft: .1 }));
}

function boats(b) {
  if (b.far) return b.add('gel', box(2.3, 1.5, 7.4, COVER, 5, FLOOR + .8, -50.4), box(2.1, 1.4, 7, SAND, -5.2, FLOOR + .75, -49.6), box(2, 1.1, 6, COVER, -1.75, FLOOR + .6, -58));
  covered(b, [5.0, FLOOR, -50.6], .28, 8.0, 2.7, { hull: 0x13213f, high: 1.15, hump: .8 }); covered(b, [-5.2, FLOOR, -49.6], -.26, 7.6, 2.5, { hull: 0x13213f, high: 1.0, cover: SAND }); covered(b, [-1.75, FLOOR, -58.3], .04, 6.8, 2.2, { high: .8 }); covered(b, [1.45, FLOOR, -58.2], 0, 5.4, 1.7, { high: .6, hump: .45 }); covered(b, [4.9, FLOOR, -43.9], 2.85, 4.4, 1.7, { high: .55, cover: SAND });
}

/** Furniture on the after decks: curved bars, round sofas and dining tables; the loungers of the sun deck stand under white covers. */
function terraces(b) {
  if (b.far) return; const T = trace([[4.6, 39.2], [6.2, 38.6], [7.2, 39.6], [6.8, 41.2], [5.4, 41.7]], 16); wrap(b, 'timber', T, [[0, MAIN], [0, MAIN + 1.02]], 0xa2622c); wrap(b, 'timber', T, [[.45, MAIN + 1.02], [.45, MAIN]], 0x7d4a20); wrap(b, 'timber', T, [[.6, MAIN + 1.02], [-.1, MAIN + 1.02]], 0xb87a3c); wrap(b, 'gel', T, [[-.1, MAIN + 1.03], [-.12, MAIN + 1.07], [.5, MAIN + 1.09]], 0xefece2);
  for (const s of [-1, 1]) { if (b.close) { sofa(b, [s * 2.4, MAIN, 43.9], 3.2, 1.0, { turn: -s * .5 }); sofa(b, [s * 3.7, MAIN, 42.3], 2.2, .95, { turn: -s * 1.4 }); } else b.add('cloth', put(box(3.2, .7, 1, 0xe6dfd0), { at: [s * 2.4, MAIN + .35, 43.9], rot: [0, -s * .5, 0] }), put(box(2.2, .7, .95, 0xe6dfd0), { at: [s * 3.7, MAIN + .35, 42.3], rot: [0, -s * 1.4, 0] })); if (b.close) { sofa(b, [s * 5.6, F2, 39.4], 2.6, .9, { turn: -s * .7 }); dining(b, [s * 4.5, F2, 35.4], 1.9, 1.5, COVER); dining(b, [s * 4.1, F3, 30.4], 2, 1.7, COVER); sofa(b, [s * 3.3, F3, 35.2], 2.8, .9, { turn: -s * .5 }); } else b.add('cloth', box(2, .75, 1.7, COVER, s * 4.5, F2 + .37, 35.4), box(2, .75, 1.7, COVER, s * 4.1, F3 + .37, 30.4)); b.add('gel', pad(1.1, .8, 1.1, 0xefece2, s * 2.1, MAIN, 40.6, { soft: .2 })); b.add('leaf', ball(.55, 0x3d5a2c, s * 2.1, MAIN + 1.1, 40.6, 9, 7));
    for (let i = 0; i < 4; i++) { const x = s * (1.75 + i * 1.12), z = 29.3 - i * .52; b.add('cloth', put(box(.72, .34, 1.85, 0xf0ece2), { at: [x, TOP + .34, z], rot: [0, s * .18 * i, 0] }), put(box(.68, .3, .5, 0xf5f2ea), { at: [x, TOP + .56, z + .62], rot: [0, s * .18 * i, 0] })); } }
  b.add('gel', pad(1.9, .55, 2.3, 0xf0ece2, 0, TOP, 29.6, { soft: .15 })); b.add('teak', box(5.2, .16, .5, 0x997d5e, 0, TOP + .08, 25.2)); for (const s of [-1, 1]) aerial(b, [s * 7.8, 16.5, -22], 1.9, 0);
}
