import { netter } from '../port/boats/llaguts.js';

const L = 8.6, B = 2.8;
export const meta = {
  id: 'boat_llagut_work', name: 'Small fishing boat',
  about: 'Boats like this one set trammel nets close to the shore in the evening and lift them before sunrise.',
  kind: 'boat', tints: ['#2f6b9a', '#eeeae0', '#2f6b4f', '#3f8a8a', '#c9502e'],
  hull: { length: L, beam: B, draught: 0.8, height: 4.09, deck: 0.42, stern: [0, 1.17, 4.13], cleats: [[-0.35, 1.12, 3.81], [0.35, 1.12, 3.81], [-0.54, 0.79, -3.69], [0.54, 0.79, -3.69]], fenders: [[-1.08, 1.09, 3.12], [1.08, 1.09, 3.12], [-1.37, 1.42, -1.26], [1.37, 1.42, -1.26]] },
};
export const build = (k, detail) => netter(detail, { length: L, beam: B, title: 'MARINADA', reg: '3ª BA-2-9-97' });
