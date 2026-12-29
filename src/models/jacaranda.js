// Jacaranda: a slender open vase, fern-like leaves and clouds of violet flowers.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'jacaranda', name: 'Jacaranda', about: 'It flowers in early summer, often before its leaves are full, and the pavement turns violet too.', kind: 'tree' };
const R = { seed: 94, tiles: ['feather'], bark: 'smooth', barkTile: 1, tint: [.96, 1.02, .85], h: 8.5, girth: .13, stem: [2.3, 3.1], crown: { y: 5.8, r: 3.4, up: 2.8, down: 2.1 }, boughs: 16, clumps: 6, spread: 1.3, cards: 10, size: .72, droop: .2, up: 1, gap: .36, clear: 2.6, low: 1.4, lean: .12, moss: .03, lush: .34, thick: .1, limbs: 5, bloom: { share: .6, tile: 'flowerA', tint: [.72, .5, 1.75] } };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
