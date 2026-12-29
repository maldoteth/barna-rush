import { puma34 } from '../port/boats/club_classics.js';

const L = 10.35, B = 3.4;
export const meta = {
  id: 'sail_10', name: 'Puma 34',
  about: 'Built when berths were cheap: a deep hull, a long keel fin, and an owner who does the varnish in January.',
  kind: 'boat', tints: ['#2f5f8a', '#7a1f24', '#2b5b4a', '#c3b59a', '#22406b', '#4c5257', '#b8862f'],
  hull: { length: L, beam: B, draught: 1.85, height: 14.52, deck: 0.99, stern: [0, 0.99, 4.85], cleats: [[-0.86, 1.04, 4.45], [0.86, 1.04, 4.45], [-0.18, 1.25, -4.3], [0.18, 1.25, -4.3]], fenders: [[-1.5, 0.96, 2.5], [1.5, 0.96, 2.5], [-1.34, 1.03, -0.9], [1.34, 1.03, -0.9]] },
};
export const build = (k, detail) => puma34(detail, { length: L });
