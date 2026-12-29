import { swiftTrawler35 } from '../port/boats/club_cruise.js';

const L = 11.29, B = 4.03;
export const meta = {
  id: 'boat_trawler_yacht_11', name: 'Beneteau Swift Trawler 35',
  about: 'She borrows her upright wheelhouse and high bow from the fishing boats across the quay, and goes slowly on purpose.',
  kind: 'boat', tints: ['#f1efe6', '#1c2f4a', '#f1efe6', '#2f4f46', '#f1efe6', '#6b7680'],
  hull: { length: L, beam: B, draught: 1.15, height: 6.8, deck: 0.48, stern: [0, 0.48, 5.55], cleats: [[-1.85, 1.51, 3.9], [1.85, 1.51, 3.9], [-0.73, 1.97, -4.4], [0.73, 1.97, -4.4]], fenders: [[-1.96, 1.47, 3.3], [1.96, 1.47, 3.3], [-1.98, 1.5, 1.55], [1.98, 1.5, 1.55], [-1.8, 1.65, -1.7], [1.8, 1.65, -1.7]] },
};
export const build = (k, detail) => swiftTrawler35(detail, { length: L });
