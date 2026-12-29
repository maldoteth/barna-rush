import { merryFisher895 } from '../port/boats/club_cabin.js';

const L = 8.9, B = 2.99;
export const meta = {
  id: 'boat_cabin_9', name: 'Jeanneau Merry Fisher 895',
  about: 'A dry seat behind glass and two berths under the foredeck: made for fishing at dawn and for the family at noon.',
  kind: 'boat', tints: ['#f2f2ee', '#f2f2ee', '#5b6a75', '#27406b', '#f2f2ee', '#2b2f33'],
  hull: { length: L, beam: B, draught: 0.6, height: 4.44, deck: 0.52, stern: [1.14, 0.52, 4.2], cleats: [[-1.37, 1.27, 2.75], [1.37, 1.27, 2.75], [-1.05, 1.48, -3.7], [1.05, 1.48, -3.7]], fenders: [[-1.47, 1.24, 2.4], [1.47, 1.24, 2.4], [-1.49, 1.31, 0.3], [1.49, 1.31, 0.3], [-1.47, 1.37, -1.9], [1.47, 1.37, -1.9]] },
};
export const build = (k, detail) => merryFisher895(detail, { length: L });
