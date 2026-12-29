import { marae } from '../port/boats/marae.js';

const L = 32.92, B = 7.98;
export const meta = {
  id: 'yacht_marae', name: 'Marae', vessel: 'marae',
  about: 'Long overhangs, a varnished rail and a cream mast of 47 metres: a sloop from New Zealand that looks older than she is.',
  kind: 'boat', hull: { length: L, beam: B, draught: 2.4, height: 48.4, deck: 2.1, stern: [0, 2.42, 16.59], cleats: [[-2.1, 2.44, 15.6], [2.1, 2.44, 15.6], [-1.03, 2.58, -13.66], [1.03, 2.58, -13.66]], fenders: [[-3.74, 2.15, 10], [3.74, 2.15, 10], [-4.01, 2.1, 3], [4.01, 2.1, 3], [-3.45, 2.16, -5], [3.45, 2.16, -5]] },
};
export const build = (k, detail) => marae(detail);
