// The palms of the sea front. 0: date palm, a rough trunk and a dense head of long feathers, dead ones hanging below; 1: Washingtonia, a bare grey mast with a small head of fans and a skirt of straw; 2: the short stout Washingtonia of the Barceloneta, a trunk rough with old stalks and a skirt as long as its head.
import { palm, stand } from '../green/grow.js';
export const meta = { id: 'palm', name: 'Palm', about: 'A palm has no branches and no yearly rings: it is closer to grass than to an oak.', kind: 'tree' };
const KINDS = [
  { seed: 201, h: 9.6, girth: .24, foot: .35, lean: .45, bark: 'scaly', barkTile: .8, barkTint: [1.12, 1, .86], rings: .24, bump: .1, head: .35, fronds: 62, dead: 14, long: 3.9, droop: 1.35, tint: [1.02, 1.1, 1], dates: 6 },
  { seed: 207, h: 14.5, girth: .17, foot: .7, lean: .9, bark: 'smooth', barkTile: .9, barkTint: [1.22, 1.14, 1.02], rings: .42, bump: .04, head: .5, fronds: 60, dead: 34, long: 2.05, fan: 1, skirt: 1.5, tint: [1.02, 1.06, .85] },
  { seed: 211, h: 8.6, girth: .2, foot: .75, lean: .45, bark: 'scaly', barkTile: .62, barkTint: [1.12, 1.02, .88], rings: .26, bump: .1, head: .5, fronds: 58, dead: 78, long: 2.3, fan: 1, skirt: 2.1, hangs: [-.42, -1.38], tint: [.9, .74, .66], straw: [1.42, .76, 1.35] },
];
export const green = { variants: 3, make: v => palm(KINDS[v]), pic: true };
export const build = (k, detail) => stand(green, detail);
