// The plane of the Eixample: a pale mottled trunk, a fork well above the vans, and a crown that leans out until it meets the one across the street. 0: an old giant for the wide walks and the parks; 1 and 2: street trees, their crowns shifted along +x, which src/green/index.js turns towards the carriageway; 3: a young one. Two street shapes, not three: each one more costs five draw calls in every street.
import { tree, stand } from '../green/grow.js';
export const meta = {
  id: 'plane_tree', name: 'Plane tree',
  about: 'Planes shade so many streets here that the city now plants other kinds between them, so that one disease can never take them all.',
  kind: 'tree',
};
const both = { tiles: ['planeA', 'planeB', 'planeA', 'planeC'], bark: 'plane', barkTile: 1.45, tint: [1.04, 1.04, .94], droop: .5, moss: .02, pale: .95, lush: .2, thick: .13 }, street = { ...both, boughs: 19, clumps: 6, spread: 2.2, cards: 12, size: 1.24, limbs: 5, low: 1.55 }, KINDS = [
  { ...both, seed: 3, h: 20, girth: .42, stem: [4.6, 6.8], crown: { y: 12.6, r: 7.8, up: 7.4, down: 6.2 }, boughs: 25, clumps: 7, spread: 2.5, cards: 12, size: 1.26, gap: .3, clear: 5.4, limbs: 5 },
  { ...street, seed: 8, h: 16.5, girth: .25, stem: [3.7, 5.2], crown: { y: 10.7, r: 5.9, up: 5.8, down: 4.4, shift: [1.7, .2] }, gap: .27, clear: 5.6, lean: .07 },
  { ...street, seed: 17, h: 15.5, girth: .22, stem: [4.1, 5.4], crown: { y: 10.2, r: 5.7, up: 5.3, down: 4, shift: [1.9, -.3] }, gap: .3, clear: 5.5, knob: 1, lean: .1 },
  { ...both, seed: 311, h: 7.5, girth: .075, stem: [2.6, 3.5], pole: 1, crown: { y: 5, r: 1.9, up: 2.5, down: 2 }, boughs: 13, clumps: 5, spread: .95, cards: 9, size: .8, gap: .28, clear: 2.7, lean: .04, knob: .2, flare: .6 },
];
export const green = { variants: 4, make: v => tree(KINDS[v]), pic: true };
export const build = (k, detail) => stand(green, detail);
