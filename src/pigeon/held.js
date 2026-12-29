// Food in people's hands, in the way of src/people/things.js: origin in the hand, upright. Drawn with the crowd, so it costs no drawing of its own.
import { shape } from '../art/library.js';
/** id: name on the card, how much it fills, what colour it gives the drop, how likely it is. Its shape is the model of that name in the art kit `food`. */
export const HELD = {
  icecreamCherry: { name: 'Cherry ice cream', fill: 34, mix: 0xb8324f, p: 3, ice: 1 }, icecreamCoffee: { name: 'Coffee ice cream', fill: 34, mix: 0x8a5a34, p: 3, ice: 1 }, icecreamMint: { name: 'Mint ice cream', fill: 34, mix: 0x6fb08a, p: 2, ice: 1 },
  sandwich: { name: 'Calamari sandwich', fill: 40, mix: 0xe8d9a4, p: 3 }, crisps: { name: 'Crisps', fill: 24, mix: 0xe0b93c, p: 2 }, pizza: { name: 'Slice of pizza', fill: 36, mix: 0xc4552b, p: 2 }, churros: { name: 'Churros', fill: 32, mix: 0x7a4a26, p: 2 },
};
for (const [id, f] of Object.entries(HELD)) f.parts = () => [shape('food', id)];
/** For things(): done is its own helper, so that these become things like all others. Two of each, for the right hand (bone 22) and the left (23, name ends in L). */
export const heldFood = done => Object.entries(HELD).flatMap(([id, f]) => [done(id, 22, f.parts()), done(id + 'L', 23, f.parts())]);
/** What this person has in the hand that a pigeon would want: its name in HELD, or null. */
export const bite = p => { for (const h of p.has) { const k = h.endsWith('L') ? h.slice(0, -1) : h; if (HELD[k]) return k; } return null; };
