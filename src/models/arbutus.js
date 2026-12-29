// Strawberry tree: an evergreen between shrub and tree, with reddish stems and glossy leaves, lighter than the oaks.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'arbutus', name: 'Strawberry tree', about: 'The arboç bears flowers and last year’s red fruit at the same time. Too many of the fruit are said to make you tipsy.', kind: 'tree' };
const R = { seed: 251, tiles: ['laurel'], bark: 'cherry', barkTile: .8, tint: [1.1, .95, .9], h: 4.6, girth: .08, stem: [.4, 1.1], crown: { y: 2.6, r: 1.9, up: 2, down: 2.1 }, boughs: 13, clumps: 4, spread: .9, cards: 7, size: .85, droop: .05, gap: .1, clear: .4, low: 1.85, lean: .14, moss: 0, lush: .2, thick: .2, limbs: 5, twigs: 0 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
