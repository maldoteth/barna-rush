// Nettle tree (lledoner), also standing in for the elm: an even grey trunk, smooth as an elephant, and a round crown of small dull leaves.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'nettle_tree', name: 'Nettle tree', about: 'Its wood bends without breaking, so whole villages in Catalonia once lived from turning it into pitchforks.', kind: 'tree' };
const R = { seed: 45, tiles: ['cherry', 'birch', 'cherry'], bark: 'smooth', barkTile: 1.1, tint: [1.12, 1.2, .98], h: 10, girth: .17, stem: [2.7, 4], crown: { y: 6.6, r: 3.5, up: 3.6, down: 3 }, boughs: 18, clumps: 6, spread: 1.5, cards: 13, size: .92, droop: .45, up: .9, gap: .24, clear: 2.9, lean: .05, moss: .05, limbs: 5 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
