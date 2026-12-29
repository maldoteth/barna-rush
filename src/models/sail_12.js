import { oceanis40 } from '../port/boats/club_oceanis.js';

const L = 12.87, B = 4.18;
export const meta = {
  id: 'sail_12', name: 'Beneteau Oceanis 40.1',
  about: 'Two wheels leave the middle of the cockpit free, so that one can walk straight through to the bathing step.',
  kind: 'boat', tints: ['#1f3557', '#26364f', '#7c8288', '#5a1f28', '#b7ab96', '#2d3134', '#235a5e'],
  hull: { length: L, beam: B, draught: 2.17, height: 18.37, deck: 1.02, stern: [0, 1.02, 6.3], cleats: [[-1.92, 1.36, 5.72], [1.92, 1.36, 5.72], [-0.32, 1.6, -4.85], [0.32, 1.6, -4.85]], fenders: [[-2.05, 1.31, 5.1], [2.05, 1.31, 5.1], [-2, 1.35, 1.6], [2, 1.35, 1.6], [-1.48, 1.45, -1.7], [1.48, 1.45, -1.7]] },
};
export const build = (k, detail) => oceanis40(detail, { length: L });
