import { swallow } from '../port/boats/swallow.js';

const L = 19, B = 5.2;
export const meta = {
  id: 'harbour_boat', name: 'Harbour swallow boat',
  about: 'The Golondrinas, the swallows, have taken people round the harbour since the World Exhibition of 1888.',
  kind: 'boat', demo: { speed: 1 }, hull: { length: L, beam: B, draught: 1.2, height: 7.68, deck: 1, stern: [0, 1.01, 9.22], cleats: [[-1.62, 1.25, 8.6], [1.62, 1.25, 8.6], [-1.62, 1.25, -8.6], [1.62, 1.25, -8.6]], fenders: [[-2.54, 1.15, 5.5], [2.54, 1.15, 5.5], [-2.61, 1.14, 0], [2.61, 1.14, 0], [-2.57, 1.15, -5.5], [2.57, 1.15, -5.5]] },
};
export const build = (k, detail) => swallow(detail, { length: L, beam: B, posts: 10, rings: 16, wood: false, seats: [0x2b7fb0, 0xd9ad1e], awning: [.2, .62], high: .92 });
