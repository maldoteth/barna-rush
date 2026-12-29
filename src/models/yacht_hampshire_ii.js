import { Boat } from '../port/boats/boat.js';
import { hull } from '../port/boats/flag_hampshire_hull.js';
import { decks } from '../port/boats/flag_hampshire_house.js';
import { top } from '../port/boats/flag_hampshire_top.js';

export const meta = {
  id: 'yacht_hampshire_ii', name: 'Hampshire II', vessel: 'hampshire-ii',
  about: 'Her bare teak foredeck is a playing field: on it are painted a landing mark for helicopters and the lines of a court.',
  kind: 'boat', hull: { length: 78.5, beam: 13.05, draught: 3.7, height: 24.45, deck: 0.8, stern: [0, 0.8, 39.2], cleats: [[-4.9, 1.1, 37.75], [4.9, 1.1, 37.75], [-2.42, 5.36, -35.1], [2.42, 5.36, -35.1], [-3.29, 5.2, -30.9], [3.29, 5.2, -30.9]], fenders: [[-5.95, 3.8, 29.6], [5.95, 3.8, 29.6], [-5.95, 3.4, 19.3], [5.95, 3.4, 19.3], [-5.94, 3.7, 9], [5.94, 3.7, 9], [-5.86, 5.1, -1.3], [5.86, 5.1, -1.3], [-5.53, 5.3, -14.5], [5.53, 5.3, -14.5]] },
};

export function build(k, detail) { const b = new Boat(detail); hull(b); decks(b); top(b); return b.done(); }
