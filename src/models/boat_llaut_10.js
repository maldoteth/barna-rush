import { llaut } from '../port/boats/llaguts.js';

const L = 10.53, B = 3.8;
export const meta = {
  id: 'boat_llaut_10', name: 'Llaüt',
  about: 'The working boat of the Balearic fishermen became the slow and comfortable summer boat of this coast.',
  kind: 'boat', tints: ['#f2f1ea', '#1f3f5c', '#f2f1ea', '#2f5f57', '#f2f1ea', '#6d8796'],
  hull: { length: L, beam: B, draught: 1, height: 5.79, deck: 0.9, stern: [0, 1, 4.99], cleats: [[-0.67, 1.12, 4.69], [0.67, 1.12, 4.69], [-0.92, 1.38, -4.3], [0.92, 1.38, -4.3]], fenders: [[-1.46, 1.07, 3.76], [1.46, 1.07, 3.76], [-1.89, 0.96, 1.13], [1.89, 0.96, 1.13], [-1.86, 1.05, -1.51], [1.86, 1.05, -1.51]] },
};
export const build = (k, detail) => llaut(detail, { length: L, beam: B, reg: '7ª BA-4-31-98' });
