import { sunOdyssey490 } from '../port/boats/club_bluewater.js';

const L = 14.42, B = 4.49;
export const meta = {
  id: 'sail_15_b', name: 'Jeanneau Sun Odyssey 490, second look',
  about: 'Solar panels on the coachroof and blue cushions below the sprayhood: ready for a year away.',
  kind: 'boat', tints: ['#7d8387', '#26364f', '#a99d88', '#2d3134', '#1f3557', '#4b5a52'],
  hull: { length: L, beam: B, draught: 2.24, height: 19.92, deck: 0.86, stern: [0, 0.86, 7.05], cleats: [[-2.05, 1.34, 6.55], [2.05, 1.34, 6.55], [-0.36, 1.58, -5.9], [0.36, 1.58, -5.9]], fenders: [[-2.22, 1.3, 5.4], [2.22, 1.3, 5.4], [-2.23, 1.35, 1.9], [2.23, 1.35, 1.9], [-1.73, 1.42, -2.2], [1.73, 1.42, -2.2]] },
};
export const build = (k, detail) => sunOdyssey490(detail, { length: L, second: true });
