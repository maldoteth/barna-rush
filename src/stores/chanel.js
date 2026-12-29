// Chanel, Passeig de Gràcia 70: white stone cut by black frames, white letters on black, camellia-white room.
import { flagship, dummies, bags } from './_flagship.js';
export const meta = { id: 'chanel', name: 'Chanel', names: [], at: [[41.393499, 2.163744, 227]], width: [8, 14], floors: 1, source: 'general knowledge of the chain in 2026; the mark from Commons' };
export const build = (k, detail, o) => flagship(k, detail, o, 'chanel', {
  wall: 0xe9e6de, pier: .5, bay: 3.2, frame: 0x0f0f10, t: .11, foot: .3, signH: .7, board: 0x0f0f10, room: { wall: 0xeae6dc, back: 0xd8d0c0, floor: 0xcfc8ba, ceil: 0xf8f6f0 }, lamp: 0xf0e2c8,
  show: (s, x, w, h, i, foot, z) => (i % 2 ? bags({ colors: [0x141416, 0xe8e2d4, 0x8a1f2a], stand: 0x141416, back: 0xf2eee4 }) : dummies({ n: 2, colors: [0x141416, 0xeee8da, 0xc9a0a4, 0x2a2a34], skin: 0x1c1c1e, back: 0xf2eee4, plinth: 0x141416, skirt: true }))(s, x, w, h, i, foot, z),
  inside: (s, g) => { if (!s.far) { s.person(-1.4, -1.6, { coat: 0x101012, legs: 0x101012 }); s.person(1.2, -1.6); } }, sign: (s, g) => { s.logo('chanel', { x: g.xs[g.di], y: g.y, z: .12, h: .34, hex: '#ffffff', glow: 1 }); },
});
