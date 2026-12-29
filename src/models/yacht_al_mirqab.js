import { Boat } from '../port/boats/boat.js';
import { hull } from '../port/boats/flag_mirqab_hull.js';
import { decks } from '../port/boats/flag_mirqab_house.js';
import { top } from '../port/boats/flag_mirqab_top.js';
import { stern } from '../port/boats/flag_mirqab_stern.js';
import { fittings } from '../port/boats/flag_mirqab_deck.js';

export const meta = {
  id: 'yacht_al_mirqab', name: 'Al Mirqab', vessel: 'al-mirqab',
  about: 'She is 133 metres long: laid down in the Eixample she would stick out of a whole block by twenty metres.',
  kind: 'boat', hull: { length: 133.2, beam: 20.87, draught: 5.1, height: 34.63, deck: 1.36, stern: [0, 1.36, 66.58], cleats: [[-5.3, 1.85, 65.6], [5.3, 1.85, 65.6], [-8.2, 1.8, 58], [8.2, 1.8, 58], [-5.63, 9.8, -57.11], [5.63, 9.8, -57.11], [-2.73, 9.76, -63.02], [2.73, 9.76, -63.02]], fenders: [[-10, 5.95, 44], [10, 5.95, 44], [-10.12, 5.95, 31], [10.12, 5.95, 31], [-10.07, 5.95, 18], [10.07, 5.95, 18], [-10.09, 5.95, 5], [10.09, 5.95, 5], [-10.07, 5.95, -8], [10.07, 5.95, -8], [-9.69, 5.95, -21], [9.69, 5.95, -21]] },
};
export function build(k, detail) { const b = new Boat(detail); const h = hull(b); decks(b); top(b); stern(b, h); fittings(b); return b.done(); }
