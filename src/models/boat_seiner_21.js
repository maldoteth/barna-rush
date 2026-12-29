import { teranyina } from '../port/boats/fishing.js';

const L = 21.5, B = 6;
export const meta = {
  id: 'boat_seiner_21', name: 'Teranyina',
  about: 'By night the lamp boat draws anchovy and sardine to the light, and the net is closed round them like a purse.',
  kind: 'boat', tints: ['#eceae2', '#7d2022', '#eceae2', '#dfe4e2', '#2a5a8c'],
  hull: { length: L, beam: B, draught: 2.4, height: 10.13, deck: 1.12, stern: [0, 2.12, 10.87], cleats: [[-2.13, 2.12, 10.75], [2.13, 2.12, 10.75], [-1.78, 2.42, -8.31], [1.78, 2.42, -8.31]], fenders: [[-2.84, 2.08, 8.16], [2.84, 2.08, 8.16], [-3.03, 2.14, 2.68], [3.03, 2.14, 2.68], [-2.92, 2.35, -2.8], [2.92, 2.35, -2.8]] },
};
export const build = (k, detail) => teranyina(detail, { title: 'NOVA GAVINA', folio: '3ª BA-2-3-98' });
