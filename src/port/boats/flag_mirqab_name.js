import { THREE } from '../../kit.js';
import { pipe } from './lines.js';

const WIDE = 13.05, STROKES = [
  [[1.45, 0], [2.2, .5], [3, 1]], [[3, 1], [3.1, .5], [3.16, .06]], [[2.15, .45], [2.96, .45]],
  [[4.3, 1], [4.02, .98], [3.92, .88], [3.6, .12]], [[3.16, .08], [4.62, .07], [4.66, -.05]],
  [[5.7, -.02], [6.4, 1]], [[6.4, 1], [6.8, .05]], [[6.8, .05], [7.7, 1]], [[7.7, 1], [7.93, .05], [8.08, .03]],
  [[8.15, .84], [8.32, .93], [8.78, .93]], [[8.64, .92], [8.36, .06], [8.18, .03]],
  [[8.86, .84], [9.02, .93], [9.75, .94], [10.14, .74], [9.98, .54], [9.5, .46]], [[9.35, .92], [9.05, 0]], [[9.5, .46], [10.1, .1], [10.8, -.2], [11.5, -.24]],
  [[11.35, .96], [10.8, .85], [10.45, .5], [10.75, .1], [11.2, .05], [11.72, .3], [11.86, .66], [11.6, .92], [11.35, .96]], [[10.85, .0], [11.2, .08], [11.7, -.18], [12.3, -.3], [12.75, -.22]],
  [[12, 0], [12.5, .5], [13, 1]], [[13, 1], [13.15, .5], [13.3, .04]], [[12.42, .42], [13.14, .42]],
  [[13.62, .96], [13.46, .05]], [[13.2, .96], [13.95, .98], [14.28, .8], [14.1, .6], [13.6, .54]], [[13.6, .54], [14.2, .48], [14.48, .28], [14.2, .04], [13.65, 0], [13.38, .1]],
];
/**
 * AL MIRQAB in the lettering of the ship herself, as raised bright strokes; not in the far version.
 * @param {(across: number, up: number) => number[]} spot gives the place on the ship of a point in metres right of the middle and above the feet of the letters
 * @param {number} long length of the name in metres; the letters are about an eighth of that high
 */
export function script(b, spot, long, { hex = 0xdde1e4, slot = 'chrome', bold = 1 } = {}) {
  if (b.far) return; const high = long / 7.6; for (const S of STROKES) {
    const straight = S.length < 3, line = straight ? S : new THREE.CatmullRomCurve3(S.map(([x, y]) => new THREE.Vector3(x / WIDE * 7.6, y, 0)), false, 'centripetal').getPoints((S.length - 1) * (b.close ? 4 : 1.5)).map(p => [p.x / 7.6 * WIDE, p.y]);
    b.add(slot, pipe(line.map(([x, y]) => spot((x - 1.45) / WIDE * long - long / 2, y * high)), high * .052 * bold, hex, b.close ? 6 : 3, b.close));
  }
}
