// What fills a Mediterranean wood below the crowns. 0: mastic and kermes oak, dark and dense; 1: tall heather and broom, thin and yellowish; 2: brambles and sarsaparilla, low and tangled.
import { Green, stand } from '../green/grow.js';
export const meta = { id: 'scrub', name: 'Scrub', about: 'Mastic, heather, broom and bramble. Wild boar sleep in it by day and visit the bins of Sarrià by night.', kind: 'street' };
const KINDS = [
  { h: 2, r: 1.35, n: 200, size: .5, tiles: ['mastic', 'holm', 'mastic'], tint: [1.2, .93, 1.2], up: .45, lobes: 6 },
  { h: 2.3, r: 1.15, n: 120, size: .74, tiles: ['heath', 'heath', 'holm'], tint: [1.2, .98, 1.2], up: 1.5, lobes: 5, thin: .5 },
  { h: 1.1, r: 1.5, n: 170, size: .42, tiles: ['ivy', 'cherry', 'holm'], tint: [1.1, .88, 1.1], up: .3, lobes: 7, thin: .4 }];
const make = v => { const { h, r } = KINDS[v]; return new Green(331 + v).bush(KINDS[v]).done({ h, girth: .05, crown: { r } }); };
export const green = { variants: 3, make, see: 31, max: 150, maxMid: 420, shadow: false, pic: true };
export const build = (k, detail) => stand(green, detail);
