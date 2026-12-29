// Bronze lady: a cast figure on a plinth, for the statues the map knows and we have no model of.
import { cast, plinth, plate, BRONZE, GRANITE } from './_escultura.js';
export const meta = {
  id: 'estatua_togada', name: 'Bronze lady', kind: 'street',
  about: 'Most of the city’s stone and bronze ladies are allegories. Somebody once knew of what.',
  place: { order: 9, at: 'real', spots: ['here'], reach: 9, alone: true, size: [1.5, 1.5], tall: 3, solid: .7, face: 'road', near: 30, far: 190, maxNear: 4, maxFar: 14, farShadow: true },
};
export async function build(k, detail) {
  return { parts: { stone: plinth(k, 0.95, 1.35, GRANITE), metal: [await cast(k, 'bcn_robed', detail, { h: 2.0, y: 1.35, hex: BRONZE }), ...plate(k, .5, .34, 0.74, -0.483, detail)] } };
}
