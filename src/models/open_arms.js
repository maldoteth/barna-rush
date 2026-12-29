import { rescueTug } from '../port/boats/rescue.js';

const L = 37.73, B = 10;
export const meta = {
  id: 'open_arms', name: 'Open Arms', vessel: 'open-arms',
  about: 'A tug of 1974, built in Mallorca, that became a rescue ship. Between two voyages she lies in sight of Columbus.',
  kind: 'boat', hull: { length: L, beam: B, draught: 5, height: 19.45, deck: 1.35, stern: [0, 2.28, 17.6], cleats: [[-2.68, 1.39, 17.68], [2.68, 1.39, 17.68], [-2.96, 5.35, -15.94], [2.96, 5.35, -15.94]], fenders: [[-4.8, 2.35, 14.4], [4.8, 2.35, 14.4], [-4.77, 3.35, 4.49], [4.77, 3.35, 4.49], [-4.75, 3.32, -5.42], [4.75, 3.32, -5.42]] },
};
export const build = (k, detail) => rescueTug(detail);
