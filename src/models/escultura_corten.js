// Two tall leaves of rusted steel that lean on each other.
import { rust } from './_escultura.js';
export const meta = {
  id: 'escultura_corten', name: 'Rusted steel', kind: 'street',
  about: 'Weathering steel makes its own coat of rust and then stops. The pavement under it does not.',
  place: { order: 9, at: 'real', spots: ['here'], reach: 9, alone: true, size: [1.7, 1.7], tall: 3.4, solid: 0.75, face: 'road', near: 30, far: 190, maxNear: 4, maxFar: 14, farShadow: true },
};
export function build(k, detail) {
  const R = 0x7a4327, leaf = (w, h, cut) => k.plate([[-w / 2, 0], [w / 2, 0], [w * .42, h * .62], [w * .1, h], [-w * .34, h * .84]], .06, R, cut && !detail ? [Array.from({ length: 20 }, (_, i) => [Math.cos(i / 20 * 6.283) * .24, h * .5 + Math.sin(i / 20 * 6.283) * .24])] : []);
  return { parts: { metal: [k.put(leaf(1.5, 3.4, true), { rot: [.12, .1, 0], at: [0, .04, -.38] }), k.put(leaf(1.2, 2.7), { rot: [-.2, .5, .04], at: [.12, .04, .42] }), k.box(1.7, .05, 1.5, R, 0, .025, 0)].map(g => rust(k, g)) } };
}
