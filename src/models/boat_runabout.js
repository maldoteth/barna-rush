import { capCamarat65 } from '../port/boats/club_open.js';

const L = 6.86, B = 2.48;
export const meta = {
  id: 'boat_runabout', name: 'Jeanneau Cap Camarat 6.5 CC',
  about: 'Six metres, one outboard and an awning: enough for a morning in a cove and back before the wind.',
  kind: 'boat', tints: ['#f2f2ee', '#f2f2ee', '#27406b', '#7d8387', '#f2f2ee', '#8a1f28'],
  hull: { length: L, beam: B, draught: 0.45, height: 1.78, deck: 0.54, stern: [0.86, 0.54, 3.25], cleats: [[-1.12, 1.01, 2.2], [1.12, 1.01, 2.2], [-0.64, 1.15, -2.95], [0.64, 1.15, -2.95]], fenders: [[-1.22, 1.02, 1.75], [1.22, 1.02, 1.75], [-1.21, 1.09, -0.7], [1.21, 1.09, -0.7]] },
};
export const build = (k, detail) => capCamarat65(detail, { length: L, beam: B });
