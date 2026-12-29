// Holm oak: a dark dense dome that never loses its leaves, on a trunk of small square plates.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'holm_oak', name: 'Holm oak', about: 'The alzina keeps its leaves all year. The woods of Collserola behind the city are full of it.', kind: 'tree' };
const R = { seed: 101, tiles: ['box', 'laurel', 'box'], bark: 'ridged', barkTile: .9, tint: [1.02, .98, .95], h: 8.5, girth: .19, stem: [2.2, 3.2], crown: { y: 5.5, r: 3.5, up: 3, down: 2.7 }, boughs: 20, clumps: 6, spread: 1.4, cards: 13, size: .8, droop: .1, gap: .14, clear: 2.3, low: 1.6, lean: .08, moss: .1, lush: .14, thick: .2, limbs: 5 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
