import { Boat } from '../port/boats/boat.js';
import { hull } from '../port/boats/flag_meridian_hull.js';
import { decks } from '../port/boats/flag_meridian_house.js';
import { top } from '../port/boats/flag_meridian_top.js';

export const meta = {
  id: 'yacht_meridian_a', name: 'Meridian A', vessel: 'meridian-a',
  about: 'Spain froze this yacht in 2022. First she lay at the shipyard, then she was moved here, to Marina Vela.',
  kind: 'boat', hull: { length: 85.1, beam: 14.28, draught: 3.9, height: 26.5, deck: 0.98, stern: [0, 0.98, 42.53], cleats: [[-5.9, 1.25, 40.9], [5.9, 1.25, 40.9], [-4.28, 4.77, -28.61], [4.28, 4.77, -28.61], [-5.37, 4.72, -23.45], [5.37, 4.72, -23.45]], fenders: [[-6.81, 3.8, 31], [6.81, 3.8, 31], [-7.01, 3.85, 20], [7.01, 3.85, 20], [-7.03, 5.8, 9], [7.03, 5.8, 9], [-7.02, 6.4, -3], [7.02, 6.4, -3], [-6.87, 6.35, -14], [6.87, 6.35, -14]] },
};

export function build(k, detail) { const b = new Boat(detail); hull(b); decks(b); top(b); return b.done(); }
