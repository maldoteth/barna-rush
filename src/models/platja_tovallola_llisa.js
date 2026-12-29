import { spread } from './_platja_cloth.js';
export const meta = { id: 'platja_tovallola_llisa', name: 'Beach towel', kind: 'street', about: 'The hotel would like it back.' };
export function build(k, detail) {
  return {
    parts: spread(k, detail, {
      size: [1, 1.9],
      seed: 2,
      colour: (u, v) => {
        const e = Math.min(v, 1 - v);
        return e > 0.07 && e < 0.1 ? 0xf0ece2 : null;
      },
    }),
  };
}
