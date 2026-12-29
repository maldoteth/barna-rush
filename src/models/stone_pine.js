// Stone pine: a bare leaning trunk in rusty plates, limbs like the ribs of an umbrella, and a flat dark roof.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'stone_pine', name: 'Stone pine', about: 'Its cones hold the pine nuts that go on the coca of Sant Joan and the panellets of All Saints.', kind: 'tree' };
const R = { seed: 83, tiles: ['pine'], bark: 'scaly', barkTile: 1.5, tint: [1.08, 1.1, .84], h: 11, girth: .24, stem: [5.4, 7.2], crown: { y: 8.7, r: 5, up: 2.2, down: .9 }, boughs: 24, clumps: 5, spread: 1.3, cards: 11, size: .9, droop: -.15, up: 1.2, gap: .16, clear: 7, low: 1.3, lean: .16, moss: 0, lush: .14, thick: .2, limbs: 7, crook: 1.3 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
