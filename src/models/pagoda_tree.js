// Pagoda tree, also standing in for the false acacia and the chinaberry: furrowed bark, a round, loose head of feathered leaves.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'pagoda_tree', name: 'Pagoda tree', about: 'Botanists named it after Japan, but it comes from China, where it was planted beside temples.', kind: 'tree' };
const R = { seed: 68, tiles: ['feather'], bark: 'ridged', barkTile: 1.3, tint: [.86, .94, .86], h: 9.5, girth: .16, stem: [2.6, 3.6], crown: { y: 6.3, r: 3.4, up: 3.3, down: 2.7 }, boughs: 17, clumps: 6, spread: 1.4, cards: 11, size: .82, droop: .4, up: .8, gap: .28, clear: 2.8, lean: .06, moss: .05, lush: .22, limbs: 5, bloom: { share: .03, tint: [1.25, 1.2, .8] } };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
