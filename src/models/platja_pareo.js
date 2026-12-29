import { spread } from './_platja_cloth.js';
export const meta = { id: 'platja_pareo', name: 'Round beach cloth', kind: 'street', about: 'Pareos, pareos, five euros, very nice.' };
export function build(k, detail) {
  return {
    parts: spread(k, detail, {
      size: [1.65, 1.65],
      seed: 4,
      round: true,
      colour: (u, v) => {
        const p = (u * 12) % 1,
          q = Math.abs(p - 0.5) * 2;
        if (v > 0.93) return 0xf2eee3;
        if (v > 0.8) return q > 0.5 ? 0xf2eee3 : null;
        if (v > 0.74) return 0x23283a;
        if (v > 0.45) return q < 1 - (v - 0.45) * 2.6 ? null : 0xf2eee3;
        if (v > 0.4) return 0x23283a;
        return q > v * 2 ? 0xf2eee3 : null;
      },
    }),
  };
}
