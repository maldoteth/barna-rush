import { spread } from './_platja_cloth.js';
export const meta = { id: 'platja_tovallola', name: 'Striped towel', kind: 'street', about: 'Two square metres of Barcelona for an afternoon.' };
export function build(k, detail) {
  return {
    parts: spread(k, detail, {
      size: [0.95, 1.8],
      seed: 1,
      colour: (u, v) => (v < 0.04 || v > 0.96 ? 0xf3efe6 : Math.floor(v * 11) & 1 ? 0xf3efe6 : null),
    }),
  };
}
