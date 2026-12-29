// Tipuana: a dark cracked trunk that forks low, and a wide, airy crown of feathered leaves with yellow blossom on top.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'tipuana', name: 'Tipuana', about: 'It comes from Bolivia and Argentina, and in June it covers the pavement with yellow petals.', kind: 'tree' };
const R = { seed: 61, tiles: ['feather'], bark: 'scaly', barkTile: 1.2, tint: [1.02, 1, .85], h: 10.5, girth: .21, stem: [2.7, 3.8], crown: { y: 7.4, r: 5.3, up: 2.9, down: 2.3 }, boughs: 21, clumps: 6, spread: 1.7, cards: 10, size: .98, droop: .45, gap: .36, clear: 3.4, low: 1.35, lean: .12, moss: .05, lush: .3, thick: .1, limbs: 5, bloom: { share: .2, size: .8, tint: [1.75, 1.2, .12] } };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
