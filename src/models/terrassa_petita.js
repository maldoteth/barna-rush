// Two tables of a bar terrace with four chairs and a parasol, 2.4 x 2 m: small bars, and what is left over when the tables of a licence are shared out in fives.
import { terrace } from './terrassa.js';
export const meta = {
  id: 'terrassa_petita', name: 'Two tables outside', kind: 'street',
  about: 'The licence says how many tables, how many chairs and until when. The neighbours know it by heart.',
  place: { of: 'terrassa', order: 14, at: 'real', spots: ['here', 'kerb'], reach: 8, quarter: true, each: q => Math.min(2, Math.ceil((q[2] - 5 * Math.min(4, Math.floor((q[2] + 1) / 5))) / 2)), size: [2.4, 2], tall: 2.45, out: 1.4, walk: 1.3, clear: .1, gap: .3, solid: .5, near: 22, far: 170, maxNear: 6, maxFar: 44, farShadow: true, dull: true, colors: [0xe9e2cf, 0x7d1f22, 0xe9e2cf, 0x2f5a46, 0xd9d4c6, 0x23324a, 0xc98a2b] },
};
export const build = (k, detail) => terrace(k, detail, [-.56, .56]);
