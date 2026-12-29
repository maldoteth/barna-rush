import { granTurismo32 } from '../port/boats/club_cabin.js';

const L = 9.95, B = 3.35;
export const meta = {
  id: 'boat_cruiser_10', name: 'Beneteau Gran Turismo 32',
  about: 'From the pier to the coves of the Garraf in half an hour: a bed below, a sun bed above, and a roof against the August sun.',
  kind: 'boat', tints: ['#f3f3f0', '#1d2733', '#f3f3f0', '#7c858b', '#f3f3f0', '#6d1f22'],
  hull: { length: L, beam: B, draught: 0.9, height: 4.25, deck: 0.49, stern: [1.18, 0.49, 4.8], cleats: [[-1.55, 0.91, 2.4], [1.55, 0.91, 2.4], [-0.95, 1.35, -4.3], [0.95, 1.35, -4.3]], fenders: [[-1.66, 1.04, 1.3], [1.66, 1.04, 1.3], [-1.63, 1.22, -1.2], [1.63, 1.22, -1.2]] },
};
export const build = (k, detail) => granTurismo32(detail, { length: L });
