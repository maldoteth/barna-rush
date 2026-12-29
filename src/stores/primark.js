// Primark, Plaça de Catalunya 23: a palace of pale rusticated stone with a high foot; tall narrow windows between very wide piers, the sky blue letters over the door.
import { flagship, dummies, people } from './_flagship.js';
export const meta = { id: 'primark', name: 'Primark', names: [], at: [[41.385655, 2.170480, 303]], width: [14, 22], floors: 1, source: 'Cadastre photograph of this house, Plaça de Catalunya 23 (pale rusticated stone, high foot, tall narrow windows, wide piers); the shop itself: general knowledge' };
export const build = (k, detail, o) => flagship(k, detail, o, 'primark', {
  wall: 0xc4beb0, pier: 1.75, bay: 3.7, plinth: 1.25, plinthHex: 0xa39d8f, course: .55, foot: 1.25, jamb: 0xd2ccbe, max: 6.6, frame: 0x3a3d40, t: .06, rows: [.62], signH: .95, cap: 0xd2ccbe, room: { wall: 0xf0f0ee, back: 0xe8eef0, floor: 0xb8b4aa, ceil: 0xffffff }, lamp: 0xf0f0ea,
  show: (s, x, w, h, i, foot, z) => { dummies({ n: 2, colors: [0x2a8ab8, 0xe87a9a, 0x2a2a30, 0xe6d8b8, 0x8a9a5a, 0xc9402a], plinth: 0xe8e8e6 })(s, x, w, h, i, foot, z); if (h > 4) s.add('signal', s.k.box(w * .7, .85, .04, [0x1f6a86, 0x8a3a56, 0x7a6a2a][i % 3], x, h * .8, z - .5)); }, inside: (s, g) => people(s, g),
  sign: (s, g) => { s.logo('primark', { x: g.xs[g.di], y: g.y, z: .1, h: .55, hex: '#0095c8', glow: 1 }); },
});
