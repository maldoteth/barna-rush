// A bronze bust on a tall stone pillar: the head and shoulders of the long-coated figure.
import { cast, plinth, plate, BRONZE, SANDSTONE } from './_escultura.js';
export const meta = {
  id: 'bust_bronze', name: 'Bronze bust', kind: 'street',
  about: 'Cheaper than a statue and easier to keep clean, which is how most doctors came to have one.',
  place: { order: 9, at: 'real', spots: ['here'], reach: 9, alone: true, size: [1.1, 1.1], tall: 2.4, solid: 0.5, face: 'road', near: 30, far: 190, maxNear: 4, maxFar: 14, farShadow: true },
};
export async function build(k, detail) {
  return { parts: { stone: plinth(k, .58, 1.6, SANDSTONE), metal: [await cast(k, 'bcn_coat', detail, { from: .74, h: .78, y: 1.58, hex: BRONZE }), ...plate(k, .36, .26, 1.1, -.298, detail)] } };
}
