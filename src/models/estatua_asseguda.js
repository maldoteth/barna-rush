// Seated girl: a cast figure on a plinth, for the statues the map knows and we have no model of.
import { cast, plinth, plate, MARBLE, SANDSTONE } from './_escultura.js';
export const meta = {
  id: 'estatua_asseguda', name: 'Seated girl', kind: 'street',
  about: 'Noucentisme liked its girls calm, round and sitting down.',
  place: { order: 9, at: 'real', spots: ['here'], reach: 9, alone: true, size: [1.5, 1.5], tall: 3, solid: .7, face: 'road', near: 30, far: 190, maxNear: 4, maxFar: 14, farShadow: true },
};
export async function build(k, detail) {
  return { parts: { stone: plinth(k, 0.95, 0.9, SANDSTONE), plain: [await cast(k, 'bcn_seated_girl', detail, { h: 1.35, y: 0.9, hex: MARBLE, wash: 0x8d8878 })] } };
}
