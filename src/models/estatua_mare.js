// Mother and child: a cast figure on a plinth, for the statues the map knows and we have no model of.
import { cast, plinth, plate, BRONZE, SANDSTONE } from './_escultura.js';
export const meta = {
  id: 'estatua_mare', name: 'Mother and child', kind: 'street',
  about: 'Maternity is a favourite of the city’s squares, usually in the shade of a plane tree.',
  place: { order: 9, at: 'real', spots: ['here'], reach: 9, alone: true, size: [1.5, 1.5], tall: 3, solid: .7, face: 'road', near: 30, far: 190, maxNear: 4, maxFar: 14, farShadow: true },
};
export async function build(k, detail) {
  return { parts: { stone: plinth(k, 0.95, 1.0, SANDSTONE), metal: [await cast(k, 'bcn_mother', detail, { h: 1.9, y: 1.0, hex: BRONZE }), ...plate(k, .5, .34, 0.55, -0.483, detail)] } };
}
