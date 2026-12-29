// Oleander, two metres of loose hedge: stiff narrow leaves on many stems. 0: in pink flower; 1: white.
import { Green, stand } from '../green/grow.js';
export const meta = { id: 'oleander', name: 'Oleander', about: 'It flowers all summer without water, and every part of it is poisonous.', kind: 'street' };
const make = v => { const b = new Green(241 + v), H = 1.9; for (let i = 0; i < 6; i++) { const x = b.r(-.8, .8), a = b.r(0, 6.283); b.tube([[x, -.05, b.r(-.15, .15)], [x + Math.cos(a) * .15, .8, Math.sin(a) * .2], [x + Math.cos(a) * .35, 1.45, Math.sin(a) * .4]], [.024, .018, .008], { seg: 3, bark: 'smooth', tile: .5, tint: () => [.7, .68, .6, .4] }); }
  for (const [x, z, k] of [[-.62, .05, .9], [.05, -.06, 1], [.66, .06, .86]]) { b.mass({ at: [x, H * k * .5, z], r: [.56, H * k * .5, .55], n: 58, size: .58, wide: .62, tiles: ['laurel'], tint: [1.12, 1.14, 1], out: .6, lump: .2, inside: .2, sway: .35, from: .02, droop: -.2 }); b.mass({ at: [x, H * k * .6, z], r: [.58, H * k * .46, .57], n: 17, size: .36, tiles: ['flowerA'], tint: v ? [1.2, 1.18, 1.1] : [1.35, .5, .72], out: .6, lump: .15, inside: 0, sway: .35, from: .6, vary: .06 }); }
  return b.done({ h: H, girth: .5 }); };
export const green = { variants: 2, make, see: 75, max: 50, maxMid: 240 };
export const build = (k, detail) => stand(green, detail);
