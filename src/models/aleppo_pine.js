// Aleppo pine: a pale, crooked trunk, bare limbs that climb steeply, and light needles in separate cushions with sky between them. 0: grown up, a loose umbrella; 1: leaning, its cushions far apart; 2: young, a shaggy cone with needles nearly to the ground.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'aleppo_pine', name: 'Aleppo pine', about: 'Pi blanc, the white pine, for its silvery bark. It came back over Collserola where the vineyards died of phylloxera.', kind: 'tree' };
const B = { tiles: ['aleppo'], few: 'aleppoB', bark: 'ridged', barkTile: 1.5, wood: [1.22, 1.04, .98], tint: [1.17, 1.13, 1.08], pale: 1.3, droop: .02, moss: 0, lush: .2, thick: .15, twigs: 0, size: .9, up: .9 };
const KINDS = [
  { ...B, seed: 211, h: 12, girth: .18, stem: [4.6, 7.4], crown: { y: 9.1, r: 3.5, up: 2.8, down: 2.6 }, boughs: 19, clumps: 6, spread: .98, cards: 10, gap: .16, clear: 5, low: 1.35, lean: .16, limbs: 6, crook: 2.6 },
  { ...B, seed: 241, h: 10.5, girth: .16, stem: [3, 6.4], crown: { y: 7.4, r: 3.3, up: 3, down: 3, shift: [.9, .3] }, boughs: 15, clumps: 7, spread: .95, cards: 10, gap: .14, clear: 3.2, low: 1.6, lean: .34, limbs: 5, crook: 3 },
  { ...B, seed: 257, h: 5, girth: .075, stem: [.7, 2.6], pole: 1, crown: { y: 2.7, r: 2.2, up: 2.2, down: 2.1 }, boughs: 19, clumps: 5, spread: .72, cards: 9, gap: .08, clear: .5, low: 1.8, lean: .1, size: .68, thick: .2 }];
export const green = { variants: 3, make: v => tree(KINDS[v]), pic: true };
export const build = (k, detail) => stand(green, detail);
