// Desigual on Plaça de Catalunya, at the foot of the cream stone house with the arches: in every opening a black strip with the white name, under it a window full of colour.
import { flagship, dummies, people } from './_flagship.js';
export const meta = { id: 'desigual', name: 'Desigual', names: [], at: [[41.387595, 2.168559, 189]], width: [9, 17], floors: 1, source: 'Cadastre photograph of this house, Plaça de Catalunya 9 / Rambla de Catalunya, with the shop in it (cream stone, a black strip with white letters in the head of every opening); mark: Commons, Desigual logo 2022.svg' };
export const build = (k, detail, o) => flagship(k, detail, o, 'desigual', {
  wall: 0xd6ccb6, pier: 1.05, bay: 3.5, plinth: .5, plinthHex: 0xa8a08e, course: .55, foot: .15, frame: 0x1c1c1e, signH: .35, crown: (s, x, y, w) => { s.add('paint', s.k.box(w, .62, .12, 0x141416, x, y - .31, -.12)); s.logo('desigual', { x, y: y - .32, z: -.05, h: .4, hex: '#f4f2ee', glow: 1 }); }, room: { wall: 0xf2f0ec, back: 0xf6f4f0, floor: 0xc9c4ba, ceil: 0xffffff }, lamp: 0xf0ead8,
  show: dummies({ n: 3, skin: 0x2a2a2c, colors: [0xd8322a, 0x2a6ab0, 0xe8b82a, 0x8a3a8a, 0x2a8a6a, 0xe87a9a, 0x1a1a1c], plinth: 0xffffff, back: [0xe8c23a, 0xd84a6a, 0x2a8ab0] }), inside: (s, g) => people(s, g, { colors: [0xd8322a, 0x2a6ab0, 0xe8b82a, 0x8a3a8a, 0x2a8a6a, 0xe87a9a] }),
  sign: () => {},
});
