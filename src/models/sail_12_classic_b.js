import { first407 } from '../port/boats/club_classics.js';

const L = 12.17, B = 3.78;
export const meta = {
  id: 'sail_12_classic_b', name: 'Beneteau First 40.7, second look',
  about: 'In racing trim: no sprayhood, the mainsail tied to the boom with coloured ties, the spinnaker pole on deck.',
  kind: 'boat', tints: ['#f2f2ee', '#101d36', '#f2f2ee', '#12265a', '#6d1620', '#f2f2ee', '#1d3f35'],
  hull: { length: L, beam: B, draught: 2.4, height: 18.12, deck: 1.08, stern: [0, 1.08, 5.4], cleats: [[-1.31, 1.14, 5], [1.31, 1.14, 5], [-0.5, 1.26, -4.6], [0.5, 1.26, -4.6]], fenders: [[-1.68, 1.08, 3.6], [1.68, 1.08, 3.6], [-1.88, 1.09, 1.2], [1.88, 1.09, 1.2], [-1.72, 1.12, -1.3], [1.72, 1.12, -1.3]] },
};
export const build = (k, detail) => first407(detail, { length: L, second: true });
