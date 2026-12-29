// Orange tree: a small shining ball on a short stem, with a few of last winter's oranges left in it.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'orange_tree', name: 'Orange tree', about: 'The oranges in the streets are bitter ones. Nobody steals them twice.', kind: 'tree' };
const R = { seed: 97, tiles: ['laurel'], bark: 'smooth', barkTile: .7, tint: [1.02, 1.06, .85], h: 3.9, girth: .06, stem: [1.4, 1.75], crown: { y: 2.75, r: 1.15, up: 1.15, down: 1 }, boughs: 15, clumps: 5, spread: .55, cards: 9, size: .42, droop: .15, gap: .12, clear: 1.6, low: 1.6, lean: .05, moss: .05, lush: .14, thick: .3, flare: .4, knob: .3, limbs: 4, fruit: 14 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
