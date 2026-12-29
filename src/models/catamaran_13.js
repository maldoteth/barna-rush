import { lagoon42 } from '../port/boats/club_cat.js';

const L = 12.8, B = 7.7;
export const meta = {
  id: 'catamaran_13', name: 'Lagoon 42',
  about: 'Two hulls need no lead keel and hardly heel, but they pay for two berths in most marinas.',
  kind: 'boat', tints: ['#7d8387', '#26364f', '#2d3134', '#b3a78f', '#1f3557'],
  hull: { length: L, beam: B, draught: 1.25, height: 19.82, deck: 0.5, stern: [2.83, 0.5, 6.2], cleats: [[-3.69, 1.81, 4.7], [3.69, 1.81, 4.7], [-3.35, 1.7, -5.2], [3.35, 1.7, -5.2]], fenders: [[-3.82, 1.75, 3.6], [3.82, 1.75, 3.6], [-3.85, 1.76, 1.1], [3.85, 1.76, 1.1], [-3.84, 1.75, -1.4], [3.84, 1.75, -1.4]] },
};
export const build = (k, detail) => lagoon42(detail, { length: L, beam: B });
