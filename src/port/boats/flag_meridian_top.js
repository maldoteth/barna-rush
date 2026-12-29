import { mirror, box, cyl, rod, put } from '../../kit.js';
import { mix, sheet, pipe } from './lines.js';
import { trace, plateau, island, radome } from './flag_form.js';
import { W, GLASS, STEEL } from './flag_meridian_hull.js';
import { aerial, scanner, anchorlight } from './outfit.js';

const CREAM = 0xe6e1d5;

/** The bridge of thick tubes over the terrace with its two large radomes, and the mast that stands on it. */
export function top(b) {
  const n = b.far ? 4 : b.close ? 18 : 12, sides = b.far ? 5 : b.close ? 16 : 10, tube = (z, y, r) => b.add('gel', mirror(pipe(Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = Math.max(0, (u - .62) / .38) * Math.PI / 2; return [u < .62 ? u / .62 * 3.75 : 3.75 + .95 * Math.sin(a), y - 1.6 * (1 - Math.cos(a)), z]; }), r, W, sides))); tube(13.1, 15.55, .56); tube(9.5, 15.55, .56);
  plateau(b, trace([[0, 8.9], [1.5, 9.1], [2.2, 10.2], [2.3, 12], [2.1, 13.6], [1.3, 14.5], [0, 14.7]], b.far ? 0 : 22), 16.05, .35, { under: CREAM, soft: .14 }); plateau(b, trace([[0, 5.9], [1.2, 6.15], [1.85, 7.2], [1.8, 8.4], [1.2, 9.3], [0, 9.5]], b.far ? 0 : 20), 15.75, .28, { under: CREAM, soft: .12 });
  for (const s of [-1, 1]) { radome(b, [s * 4.05, 15.75, 11.35], 1.0, { tall: .75, foot: .22 }); b.add('gel', cyl(.5, .85, .9, W, b.far ? 5 : 14, s * 4.05, 15.5, 11.35)); } trunk(b); wingsOf(b); if (b.far) return;
  for (const s of [-1, 1]) { b.add('gel', cyl(.03, .05, 4, W, 7, s * 4.3, 16.4, 14.3), cyl(.016, .028, 5.6, W, 6, s * 4.3, 21.2, 14.45)); for (const [x, z] of [[1.3, 14], [1.3, 10.4]]) b.add('gel', cyl(.06, .06, 4.3, W, 8, s * x, 13.7, z)); }
}

function trunk(b) {
  const n = b.far ? 6 : b.close ? 22 : 12, L = [[15.9, 1.33, 10.4, 13.75], [17.2, 1.32, 10.75, 13.7], [18.4, 1.28, 11, 13.5], [18.85, 1.05, 11.05, 13.35], [19.05, .8, 11.08, 13.1], [20.6, .76, 11.18, 12.6], [21.6, .66, 11.3, 12.45], [22.2, .6, 11.4, 12.7]], ring = ([y, w, f, a]) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n * Math.PI * 2, e = v => Math.sign(v) * Math.abs(v) ** .5; return [w * e(Math.cos(q)), y, (f + a) / 2 + (a - f) / 2 * e(Math.sin(q))]; });
  b.add('gel', sheet((b.far ? L.filter((_, i) => [0, 2, 4, 7].includes(i)) : L).map(ring), W, true, true)); const back = y => { let i = 0; while (i < L.length - 2 && y > L[i + 1][0]) i++; const u = (y - L[i][0]) / (L[i + 1][0] - L[i][0]); return mix(L[i][3], L[i + 1][3], u); }; b.add('gel', rod([0, 22.2, 12.35], [0, 26.1, 12.35], .16, W, .05, b.far ? 4 : 10)); if (b.far) return;
  b.add('gel', Array.from({ length: b.close ? 40 : 20 }, (_, i, m = b.close ? 40 : 20) => { const y = mix(16.3, 21.5, i / m), w = y < 18.7 ? .62 : .38; return put(box(w * 2, .06, .1, 0xb7b2a5), { at: [0, y, back(y) + .03], rot: [.5, 0, 0] }); })); const pipeOut = (x, y, r) => b.add('metal', cyl(r, r, .5, 0x55595b, b.close ? 20 : 12, x, y, back(y) + .1, Math.PI / 2 - .2), cyl(r * .8, r * .8, .02, 0x090a0b, 12, x, y + .05, back(y) + .35, Math.PI / 2 - .2)); pipeOut(0, 20.05, .28); pipeOut(-.3, 18.62, .19); pipeOut(.3, 18.62, .19);
  b.fine('chrome', () => Array.from({ length: 22 }, (_, i) => box(.3, .02, .03, STEEL, 0, 17 + i * .23, 11 - .06 + Math.max(0, i - 6) * .012))); b.add('gel', [-.12, .12].map(x => rod([x, 23, 12.35], [x * 2.2, 23.1, 12.35], .03, W, .03, 5)), box(.5, .05, .05, W, 0, 25.6, 12.35)); b.add('chrome', rod([0, 26.1, 12.35], [0, 26.45, 12.35], .014, STEEL, .008, 4));
}

/** Three crossing wings, each with a tongue that runs forward: the uppermost carries the high radome, the others the radar bars. */
function wingsOf(b) {
  const cross = (y, front, z0, z1, half, tip = 0) => { const w = .42; island(b, [[0, front], [w * .8, front + .15], [w, front + .6], [w * 1.1, z0 - .35], [w * 1.6, z0 - .05], [half * .8, z0 + .12], [half, z0 + .3], [half, z1 - .15], [half * .8, z1], [.7, z1 + .1], [0, z1 + tip], [-.7, z1 + .1], [-half * .8, z1], [-half, z1 - .15], [-half, z0 + .3], [-half * .8, z0 + .12], [-w * 1.6, z0 - .05], [-w * 1.1, z0 - .35], [-w, front + .6], [-w * .8, front + .15]], y, .17, { twice: false, n: b.far ? 20 : b.close ? 60 : 40, soft: .05 }); };
  cross(22.35, 9.1, 12.0, 12.9, 2.24, .75); cross(20.62, 9.3, 11.9, 12.8, 2.24, .3); cross(18.68, 8.1, 12.3, 13.3, 2.24, .3); radome(b, [0, 22.35, 9.85], .95, { tall: .55, foot: .3 }); radome(b, [0, 22.35, 13.35], .3, { tall: .2, foot: .1 }); scanner(b, [0, 20.65, 9.75], 2.0, .5); scanner(b, [0, 18.72, 8.75], 3.3, 1.0); anchorlight(b, [0, 26.5, 12.35]); if (b.far) return;
  for (const s of [-1, 1]) { for (const [y, z] of [[22.35, 12.5], [20.62, 12.4], [18.68, 12.8]]) b.add('gel', cyl(.06, .08, .24, W, 8, s * 2.0, y + .12, z), cyl(.09, .09, .1, 0x33373a, 8, s * 1.7, y - .22, z)); b.add('gel', box(.7, .06, .12, W, s * 1.7, 20.8, 12.35)); aerial(b, [s * 1.5, 18.7, 12.8], 1.5); b.add('chrome', rod([s * 2.2, 22.2, 12.5], [s * 2.35, 15.6, 13.4], .009, 0x8d9396, .009, 3)); }
  b.add('metal', cyl(.2, .2, .34, 0x2b2f31, 12, 0, 18.25, 8.6)); b.add('pane', cyl(.16, .16, .02, GLASS, 12, 0, 18.25, 8.42, Math.PI / 2)); b.add('gel', cyl(.12, .12, .3, 0x33373a, 8, 0, 20.3, 9.8));
}
