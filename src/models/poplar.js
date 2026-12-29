// Poplar: a high narrow crown of small trembling leaves on a pale straight trunk.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'poplar', name: 'White poplar', about: 'The undersides of its leaves are white, so the whole tree flashes when the wind blows.', kind: 'tree' };
const R = { seed: 54, tiles: ['birch'], bark: 'birch', barkTile: 1.6, tint: [1, 1.08, 1.05], h: 15, girth: .2, stem: [3, 5.5], pole: 1, crown: { y: 9, r: 2.9, up: 5.8, down: 5 }, boughs: 24, clumps: 5, spread: 1.35, cards: 11, size: .98, droop: .3, up: 1.4, gap: .24, clear: 3.2, lean: .04, moss: .05, lush: .24, thick: .12 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
