// Olive: a short knotted trunk and a loose silver-grey crown.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'olive_tree', name: 'Olive tree', about: 'Olives stood on the terraces of Montjuïc long before the stadium did.', kind: 'tree' };
const R = { seed: 241, tiles: ['willow', 'box'], bark: 'ridged', barkTile: .7, tint: [1.25, 1.25, 1.3], h: 5, girth: .2, stem: [1.1, 1.7], crown: { y: 3.2, r: 2, up: 1.8, down: 1.5 }, boughs: 14, clumps: 5, spread: .85, cards: 7, size: .75, droop: .2, gap: .22, clear: 1.3, low: 1.5, lean: .16, moss: 0, lush: .25, thick: .18, limbs: 4, crook: 1.5, knob: 1.4, flare: 1.4, twigs: 0 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
