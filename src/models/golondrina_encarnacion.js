import { swallow } from '../port/boats/swallow.js';

const L = 22, B = 5.92;
export const meta = {
  id: 'golondrina_encarnacion', name: 'Golondrina Encarnación', vessel: 'encarnacion',
  about: 'A golondrina of 1953 with two open decks: the red life rings along her rail are known to every child of the city.',
  kind: 'boat', hull: { length: L, beam: B, draught: 1.4, height: 8.35, deck: 1.1, stern: [0, 1.1, 10.72], cleats: [[-1.87, 1.1, 10.47], [1.87, 1.1, 10.47], [-1.53, 2.04, -9.09], [1.53, 2.04, -9.09]], fenders: [[-2.65, 1.25, 8.32], [2.65, 1.25, 8.32], [-2.96, 1.23, 2.58], [2.96, 1.23, 2.58], [-2.96, 1.24, -3.15], [2.96, 1.24, -3.15]] },
};
export const build = (k, detail) => swallow(detail, { length: L, beam: B, posts: 9, rings: 17, wood: true, seats: [0x8a5a2c, 0x7d4f26], title: 'ENCARNACIÓN', reg: '5ª BA-2-5-95' });
