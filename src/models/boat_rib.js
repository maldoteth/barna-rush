import { medline75 } from '../port/boats/club_open.js';

const L = 7.34, B = 2.9;
export const meta = {
  id: 'boat_rib', name: 'Zodiac Medline 7.5',
  about: 'A stiff hull between two tubes full of air: harbour crews, divers and sailing coaches all use one.',
  kind: 'boat', tints: ['#c9ccce', '#4a4f54', '#1e2124', '#c9ccce', '#8b2a24', '#27406b'],
  hull: { length: L, beam: B, draught: 0.6, height: 1.77, deck: 0.46, stern: [0.82, 0.46, 3.4], cleats: [[-0.95, 0.9, 2.82], [0.95, 0.9, 2.82], [-0.2, 1.13, -3.1], [0.2, 1.13, -3.1]], fenders: [[-1.45, 0.6, 2.2], [1.45, 0.6, 2.2], [-1.44, 0.65, -0.5], [1.44, 0.65, -0.5]] },
};
export const build = (k, detail) => medline75(detail, { length: L, beam: B });
