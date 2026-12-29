import { oceanis30 } from '../port/boats/club_oceanis.js';

const L = 9.53, B = 2.99;
export const meta = {
  id: 'sail_9', name: 'Beneteau Oceanis 30.1',
  about: 'Nine metres, one mast and four berths: the kind of boat most sailors in this harbour begin with.',
  kind: 'boat', tints: ['#223a63', '#35608a', '#8a1f28', '#5f6a70', '#2b5b4a', '#c3b59a', '#1f2f3f'],
  hull: { length: L, beam: B, draught: 1.88, height: 13.67, deck: 0.93, stern: [0, 0.93, 4.6], cleats: [[-1.38, 1.14, 4.4], [1.38, 1.14, 4.4], [-0.37, 1.38, -3.55], [0.37, 1.38, -3.55]], fenders: [[-1.49, 1.11, 3.2], [1.49, 1.11, 3.2], [-1.2, 1.24, -1.05], [1.2, 1.24, -1.05]] },
};
export const build = (k, detail) => oceanis30(detail, { length: L });
