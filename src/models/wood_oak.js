// Holm oak as it grows in the closed wood: several thin stems, dark small leaves nearly to the ground.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'wood_oak', name: 'Holm oak of the woods', about: 'Cut for charcoal for centuries, the alzines of Collserola sprouted again from the stump, several stems to a tree.', kind: 'tree' };
const R = { seed: 231, tiles: ['holm', 'holm', 'box'], few: 'holmB', bark: 'ridged', barkTile: .9, tint: [1.12, 1.06, 1.05], h: 9, girth: .13, stem: [1, 2.6], crown: { y: 5, r: 3.1, up: 3.9, down: 3.5 }, boughs: 21, clumps: 5, spread: 1.15, cards: 11, size: .76, droop: .1, gap: .13, clear: 1.1, low: 1.8, lean: .12, moss: .2, lush: .14, thick: .19, limbs: 5, twigs: 0 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
