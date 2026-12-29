// The low shrubs of the sunny slopes, knee to hip high. 0: rosemary; 1: rockrose, grey-green and loose; 2: broom, tall green wands; 3: a mastic bush, dark and round.
import { Green, stand } from '../green/grow.js';
export const meta = { id: 'garrigue', name: 'Garrigue', about: 'Rosemary, rockrose, broom and mastic: what grows back first after a fire, and what the hills smell of after rain.', kind: 'street' };
const KINDS = [
  { h: .8, r: .55, n: 62, size: .46, tiles: ['heath'], tint: [1.2, 1.02, 1.4], up: 1.3, lobes: 4, thin: .4 },
  { h: .7, r: .6, n: 130, size: .3, tiles: ['holm', 'laurel', 'holm'], tint: [1.6, 1.25, 1.6], up: .8, lobes: 5, thin: .7, vary: .22 },
  { h: 1.3, r: .55, n: 58, size: .74, tiles: ['heath'], tint: [1.26, 1.1, 1.05], up: 2.6, lobes: 4, thin: .5 },
  { h: 1, r: .8, n: 190, size: .34, tiles: ['mastic', 'mastic', 'holm'], tint: [1.26, .97, 1.25], up: .35, lobes: 6 }];
const make = v => { const { h, r } = KINDS[v], b = new Green(761 + v); if (v === 2) for (let i = 0; i < 7; i++) { const a = i * .9; b.tube([[Math.cos(a) * .04, -.06, Math.sin(a) * .04], [Math.cos(a) * r * .4, h * .55, Math.sin(a) * r * .4]], [.014, .004], { seg: 3, bark: 'ridged', tile: .4, tint: () => [.5, .55, .36, .5] }); } return b.bush(KINDS[v]).done({ h, girth: .03, crown: { r } }); };
export const green = { variants: 4, make, see: 46, max: 40, maxMid: 260, shadow: true };
export const build = (k, detail) => stand(green, detail);
