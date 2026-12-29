// Louis Vuitton, Passeig de Gràcia 80, on the cut corner of a white jointed stone house: tall narrow openings, a dark bronze door in the middle, small letters, a strong colour in each window.
import { flagship, bags } from './_flagship.js';
export const meta = { id: 'vuitton', name: 'Louis Vuitton', names: [], at: [[41.394064, 2.163150, 271]], width: [8, 13], floors: 1, source: 'Cadastre photograph of this house, Passeig de Gràcia 80, with the shop in it (white jointed stone, tall narrow openings, dark bronze door, bright windows); the inside: general knowledge' };
export const build = (k, detail, o) => flagship(k, detail, o, 'vuitton', {
  wall: 0xcfcabd, pier: 1.3, bay: 3.3, plinth: .5, plinthHex: 0xa8a294, course: .42, frame: 0x8a6a3e, frameSlot: 'gold', t: .07, foot: .5, signH: .7, cap: 0xdcd2be, room: { wall: 0xc9a878, back: 0xb8905c, floor: 0xcfc0a6, ceil: 0xf0e6d2 }, lamp: 0xecd0a0,
  show: (s, x, w, h, i, foot, z) => { bags({ colors: [0x6a4428, 0x8a5c34, 0x3a261a, 0xc9a878], back: [0xd89a3a, 0xb8622a] })(s, x, w, h, i, foot, z); const { box } = s.k; for (let q = 0; q < 2; q++) { s.room(box(.7 - q * .1, .36, .42, 0x5a3a22, x + w * .3, foot + .18 + q * .37, z - .75)); s.add('gold', box(.72 - q * .1, .025, .43, 0xb8904a, x + w * .3, foot + .34 + q * .37, z - .75)); } },
  inside: (s, g) => { if (!s.far) { s.person(-1.2, -1.6, { coat: 0x17181c, legs: 0x17181c }); s.person(1.4, -1.5); } }, sign: (s, g) => { s.logo('vuitton', { x: 0, y: g.y, z: .05, h: .17, hex: '#7a5a2a', glow: .5 }); },
});
