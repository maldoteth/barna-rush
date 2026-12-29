// Marble nymph: a cast figure on a plinth, for the statues the map knows and we have no model of.
import { cast, plinth, plate, MARBLE, SANDSTONE } from './_escultura.js';
export const meta = {
  id: 'estatua_nua', name: 'Marble nymph', kind: 'street',
  about: 'The Exhibition of 1929 filled the gardens with bathers. They have had no towel since.',
  place: { order: 9, at: 'real', spots: ['here'], reach: 9, alone: true, size: [1.5, 1.5], tall: 3, solid: .7, face: 'road', near: 30, far: 190, maxNear: 4, maxFar: 14, farShadow: true },
};
export async function build(k, detail) {
  return { parts: { stone: plinth(k, 0.95, 1.0, SANDSTONE), plain: [await cast(k, 'bcn_venus', detail, { h: 1.8, y: 1.0, hex: MARBLE, wash: 0x8d8878 })] } };
}
