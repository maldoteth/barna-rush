// Jets of water that rise out of a pond the map has drawn already: five in a ring and a tall one in the middle.
import { jet } from './brollador.js';
export const meta = {
  id: 'broll', name: 'Jets in a pond', kind: 'street',
  about: 'The water goes round and round: the same few cubic metres have been jumping here since the pump was fixed.',
  place: { of: 'brollador', order: 8, at: 'real', spots: ['here'], reach: 2.8, water: true, alone: true, size: [2.4, 2.4], tall: 3, solid: 0, face: 'road', near: 40, far: 220, maxNear: 3, maxFar: 10, shadow: false },
};
export function build(k, detail) { return { parts: { metal: [k.cyl(.05, .05, .1, 0x6c7274, 6, 0, -.05, 0)], clear: [...jet(k, detail, 0, -.1, 0, 2.7), ...k.around(5, 1.05, () => jet(k, detail, 0, -.1, 0, 1.3))] } }; }
