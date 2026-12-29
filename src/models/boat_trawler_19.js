import { arrossegador } from '../port/boats/fishing.js';

const L = 19, B = 5.6;
export const meta = {
  id: 'boat_trawler_19', name: 'Barca d’arrossegament',
  about: 'The trawlers of the Barceloneta leave before dawn and sell by auction on their own quay in the afternoon.',
  kind: 'boat', tints: ['#a8281f', '#eceae2', '#1f4a7c', '#234a3c', '#a8281f'],
  hull: { length: L, beam: B, draught: 2.6, height: 7.55, deck: 0.42, stern: [0, 1.35, 9.37], cleats: [[-2.21, 1.34, 9.42], [2.21, 1.34, 9.42], [-1.59, 2.09, -7.22], [1.59, 2.09, -7.22]], fenders: [[-2.61, 1.22, 7.2], [2.61, 1.22, 7.2], [-2.83, 1.2, 2.38], [2.83, 1.2, 2.38], [-2.76, 1.45, -2.45], [2.76, 1.45, -2.45]] },
};
export const build = (k, detail) => arrossegador(detail, { folio: '3ª BA-2-1-07', title: 'MARE NOSTRUM' });
