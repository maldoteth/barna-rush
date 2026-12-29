// Mango, Passeig de Gràcia 22: small black letters on a plain stone lintel over two wide openings of the old house; inside cream, oak and terracotta.
import { flagship, dummies, people } from './_flagship.js';
export const meta = { id: 'mango', name: 'Mango', names: [], at: [[41.390096, 2.167961, 227], [41.384911, 2.173250]], width: [7, 14], floors: 1, source: 'Cadastre photograph of this house, Passeig de Gràcia 22 (plain stone lintel with small black letters, two wide openings); the inside: general knowledge' };
export const build = (k, detail, o) => flagship(k, detail, o, 'mango', {
  wall: 0xc6bca8, pier: .9, bay: 3.6, plinth: .5, plinthHex: 0x9a9284, course: .5, foot: .12, frame: 0xa8865c, frameSlot: 'timber', t: .05, signH: .6, room: { wall: 0xe0cfb4, back: 0xc98d68, floor: 0xb9805c, ceil: 0xf0e8d8 }, lamp: 0xe8cfa4,
  show: dummies({ colors: [0xd8c3a0, 0x8a4b2e, 0xe9e0cf, 0x5a3a2a, 0x2a2826], plinth: 0xc98d68 }), inside: (s, g) => people(s, g, { colors: [0xd8c3a0, 0x8a4b2e, 0xe9e0cf, 0x3a4650] }),
  sign: (s, g) => { s.logo('mango', { x: g.xs[g.di], y: g.y + .02, z: .04, h: .36, hex: '#17120e' }); },
});
