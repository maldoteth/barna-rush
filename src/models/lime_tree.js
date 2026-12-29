// Lime: a tall egg of a crown on a straight stem, as on the Rambla de Catalunya.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'lime_tree', name: 'Lime tree', about: 'Not the citrus: this lime, or linden, flowers in June. The whole Rambla de Catalunya smells of it.', kind: 'tree' };
const R = { seed: 24, tiles: ['lime'], bark: 'ridged', barkTile: 1.6, tint: [1.08, 1.06, .88], h: 11.5, girth: .17, stem: [2.9, 4.6], pole: 1, crown: { y: 7, r: 3.3, up: 4.4, down: 3.8 }, boughs: 18, clumps: 5, spread: 1.55, cards: 14, size: .9, gap: .24, clear: 3, droop: .5, up: .8, lean: .03, flare: 1 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
