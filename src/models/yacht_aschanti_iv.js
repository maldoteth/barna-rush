import { aschanti } from '../port/boats/aschanti.js';

const L = 34.67, B = 6.38;
export const meta = {
  id: 'yacht_aschanti_iv', name: 'Aschanti IV of Vegesack', vessel: 'aschanti-iv',
  about: 'A steel schooner of 1954 with two masts of varnished spruce, among hundreds of boats that were never near a tree.',
  kind: 'boat', hull: { length: L, beam: B, draught: 4.2, height: 36.4, deck: 1.7, stern: [0, 1.97, 17.39], cleats: [[-0.9, 1.69, 16.5], [0.9, 1.69, 16.5], [-0.81, 2.4, -14.46], [0.81, 2.4, -14.46]], fenders: [[-2.21, 1.77, 13.28], [2.21, 1.77, 13.28], [-3.14, 1.7, 7.16], [3.14, 1.7, 7.16], [-3.21, 1.79, 1.04], [3.21, 1.79, 1.04], [-2.96, 2, -5.07], [2.96, 2, -5.07]] },
};
export const build = (k, detail) => aschanti(detail);
