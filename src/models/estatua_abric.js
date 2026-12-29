// Statue of a worthy: a cast figure on a plinth, for the statues the map knows and we have no model of.
import { cast, plinth, plate, BRONZE, GRANITE } from './_escultura.js';
export const meta = {
  id: 'estatua_abric', name: 'Statue of a worthy', kind: 'street',
  about: 'Doctors, poets and engineers in long coats. The pigeons treat them all alike.',
  place: { order: 9, at: 'real', spots: ['here'], reach: 9, alone: true, size: [1.5, 1.5], tall: 3, solid: .7, face: 'road', near: 30, far: 190, maxNear: 4, maxFar: 14, farShadow: true },
};
export async function build(k, detail) {
  return { parts: { stone: plinth(k, 1.05, 1.9, GRANITE), metal: [await cast(k, 'bcn_coat', detail, { h: 2.1, y: 1.9, hex: BRONZE }), ...plate(k, .5, .34, 1.04, -0.533, detail)] } };
}
