// Cypress: a dark closed flame, no wider than a door.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'cypress', name: 'Cypress', about: 'In old Catalonia, cypresses by the gate of a farmhouse are said to have promised the traveller food and a bed.', kind: 'tree' };
const R = { seed: 87, tiles: ['cypress'], bark: 'ridged', barkTile: 1, tint: [1.1, 1.08, .92], h: 11, girth: .15, stem: [.9, 2], pole: 1, crown: { y: 4.4, r: .82, up: 6.1, down: 3.8 }, boughs: 34, clumps: 5, spread: .36, cards: 9, size: .62, droop: -.9, up: 1.8, gap: .05, clear: .6, low: 1.85, lean: .02, moss: 0, lush: .2, thick: .16, flare: .5, knob: .2 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
