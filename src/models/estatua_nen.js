// Bronze child: a cast figure on a plinth, for the statues the map knows and we have no model of.
import { cast, plinth, plate, BRONZE, GRANITE } from './_escultura.js';
export const meta = {
  id: 'estatua_nen', name: 'Bronze child', kind: 'street',
  about: 'Fountains and gardens are full of bronze children who never have to go home.',
  place: { order: 9, at: 'real', spots: ['here'], reach: 9, alone: true, size: [1.5, 1.5], tall: 3, solid: .7, face: 'road', near: 30, far: 190, maxNear: 4, maxFar: 14, farShadow: true },
};
export async function build(k, detail) {
  return { parts: { stone: plinth(k, 0.95, 0.9, GRANITE), metal: [await cast(k, 'bcn_kid', detail, { h: 1.1, y: 0.9, hex: BRONZE }), ...plate(k, .5, .34, 0.5, -0.483, detail)] } };
}
