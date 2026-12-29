// H&M, Passeig de Gràcia 11, in the stone office house of the Generali: thick jointed piers, flat lintels, deep windows with big dummies, a white room, the red brush letters on glass and stone.
import { flagship, dummies, people } from './_flagship.js';
export const meta = { id: 'hm', name: 'H&M', names: [], at: [[41.388829, 2.168518, 47]], width: [9, 16], floors: 1, source: 'Cadastre photograph of this house, Passeig de Gràcia 11 (grey-beige stone, thick piers with joints, flat lintels, portal); the shop itself: general knowledge' };
export const build = (k, detail, o) => flagship(k, detail, o, 'hm', {
  wall: 0xb5ab98, pier: 1.1, bay: 3.75, plinth: .45, plinthHex: 0x8c8678, course: .5, foot: .35, frame: 0x2a2624, signH: .75, cap: 0xd6ccb6, room: { wall: 0xf0ece4, back: 0xf4f0e8, floor: 0xd8d2c6, ceil: 0xfaf8f2 }, lamp: 0xf0e4cc,
  show: dummies({ n: 2, colors: [0xb8262a, 0x2a2a30, 0xe6dccb, 0x3f5a7a, 0xc98aa0, 0x5a6a3a], plinth: 0xffffff }), inside: (s, g) => people(s, g),
  sign: (s, g) => { s.logo('hm', { x: g.xs[g.di], y: Math.min(g.y1 - .72, 2.95), z: -.17, h: .62, glow: 1 }); s.logo('hm', { x: g.xs[0], y: g.y + .02, z: .03, h: .42 }); if (g.n > 2) s.logo('hm', { x: g.xs[g.n - 1], y: g.y + .02, z: .03, h: .42 }); },
});
