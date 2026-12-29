import { llagut } from '../port/boats/llaguts.js';

const L = 7.2, B = 2.5;
export const meta = {
  id: 'boat_llagut', name: 'Llagut',
  about: 'The high wooden stem of a llagut once served to haul it up the beach; on this coast it is the sign of a true boat.',
  kind: 'boat', tints: ['#2f6b9a', '#eeeae0', '#2f6b4f', '#8a2f26', '#d9a93a', '#3f8a8a'],
  hull: { length: L, beam: B, draught: 0.6, height: 4.75, deck: 0.7, stern: [0, 0.95, 3.41], cleats: [[-0.33, 0.91, 3.16], [0.33, 0.91, 3.16], [-0.53, 0.93, -2.9], [0.53, 0.93, -2.9]], fenders: [[-0.95, 0.86, 2.64], [0.95, 0.86, 2.64], [-1.23, 0.76, -1.02], [1.23, 0.76, -1.02]] },
};
export const build = (k, detail) => llagut(detail, { length: L, beam: B, reg: '7ª BA-6-12-91' });
