// What falls from the trees and gathers along the kerb, 2.4 m of it, the kerb at -z. 0: dry plane leaves; 1: yellow tipuana petals; 2: violet jacaranda petals.
import { Green, stand } from '../green/grow.js';
export const meta = { id: 'leaf_drift', name: 'Fallen leaves', about: 'A plane that is short of water drops leaves in June, long before autumn.', kind: 'street' };
const DRY = [[1.15, 1.05, .85], [.95, .9, .75], [1.2, 1.15, .9], [.9, .95, .7]], PETAL = [[1.55, 1.05, .1], [.62, .4, 1.4]];
const make = v => { const b = new Green(261 + v); if (!v) for (let i = 0; i < 62; i++) { const q = b.r() ** 2.4, x = b.r(-1.2, 1.2); b.litter(x, .012 + (1 - q) * b.r(0, .05), -.3 + q * .75, b.r(.07, .15), i % 6, DRY[i % 4]); }
  else for (let i = 0; i < 11; i++) { const a = b.r(0, 6.283), z = -.18 + b.r() ** 2 * 1.1, s = b.r(.5, .95); b.card([b.r(-1, 1) - Math.cos(a) * s / 2, .012 + i * .0012, z - Math.sin(a) * s * .3], [Math.cos(a), 0, Math.sin(a)], [0, 1, 0], s, { tile: 17, part: [.51, .52, .99, .99], n: [0, 1, 0], tint: PETAL[v - 1].map(c => c * b.r(.85, 1.1)), sky: .95, sway: 0, flutter: 0 }); }
  return b.done({ h: .08, girth: 0 }); };
export const green = { variants: 3, make, see: 36, max: 46, maxMid: 4, shadow: false };
export const build = (k, detail) => stand(green, detail);
