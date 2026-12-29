import { betterPlace } from '../port/boats/wally.js';

const L = 49.9, B = 10.25;
export const meta = {
  id: 'yacht_better_place', name: 'Better Place', vessel: 'better-place',
  about: 'Her black carbon mast measures 67.5 metres, a third more than the whole boat is long.',
  kind: 'boat', hull: { length: L, beam: B, draught: 6.5, height: 68.7, deck: 1.7, stern: [0, 1.7, 24.78], cleats: [[-4.05, 2.2, 22.81], [4.05, 2.2, 22.81], [-1, 2.72, -21.38], [1, 2.72, -21.38]], fenders: [[-4.78, 3.0, 19.68], [4.78, 3.0, 19.68], [-5.07, 3.29, 12.92], [5.07, 3.29, 12.92], [-5.11, 3.31, 6.17], [5.11, 3.31, 6.17], [-5.04, 3.33, -0.59], [5.04, 3.33, -0.59], [-4.3, 3.34, -7.35], [4.3, 3.34, -7.35]] },
};
export const build = (k, detail) => betterPlace(detail);
