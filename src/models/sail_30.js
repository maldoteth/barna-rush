import { southernWind96 } from '../port/boats/club_bluewater.js';

const L = 31.41, B = 6.95;
export const meta = {
  id: 'sail_30', name: 'Southern Wind 96',
  about: 'Her mast stands more than forty metres above the water, twice as high as the houses of the Barceloneta.',
  kind: 'boat', tints: ['#0f1a2b', '#eceeed', '#5c646b', '#22262a', '#0f1a2b', '#a9b0b3'],
  hull: { length: L, beam: B, draught: 4.5, height: 42.92, deck: 1.94, stern: [0, 1.94, 14.85], cleats: [[-3.3, 2.02, 13.6], [3.3, 2.02, 13.6], [-0.62, 2.51, -11.6], [0.62, 2.51, -11.6]], fenders: [[-3.45, 1.98, 12], [3.45, 1.98, 12], [-3.47, 2.02, 8.6], [3.47, 2.02, 8.6], [-3.41, 2.1, 3.9], [3.41, 2.1, 3.9], [-3, 2.19, -0.6], [3, 2.19, -0.6], [-2.39, 2.28, -4.4], [2.39, 2.28, -4.4]] },
};
export const build = (k, detail) => southernWind96(detail, { length: L });
