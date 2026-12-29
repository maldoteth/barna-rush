import { fjord44 } from '../port/boats/club_cruise.js';

const L = 13.45, B = 4.25;
export const meta = {
  id: 'boat_sport_14', name: 'Fjord 44 open',
  about: 'High bulwarks and one level deck: you walk all the way round without a step.',
  kind: 'boat', tints: ['#3f454b', '#8b9298', '#27333d', '#f0f0ec', '#5b6a5c', '#1c2023'],
  hull: { length: L, beam: B, draught: 1, height: 4.38, deck: 0.49, stern: [0, 0.49, 6.6], cleats: [[-2.03, 1.45, 4.2], [2.03, 1.45, 4.2], [-0.82, 1.76, -5.7], [0.82, 1.76, -5.7]], fenders: [[-2.12, 1.42, 3.5], [2.12, 1.42, 3.5], [-2.1, 1.53, 0.6], [2.1, 1.53, 0.6], [-1.88, 1.64, -2.3], [1.88, 1.64, -2.3]] },
};
export const build = (k, detail) => fjord44(detail, { length: L });
