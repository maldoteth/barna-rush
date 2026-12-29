// Hermès, Passeig de Gràcia 77: pale stone, slim frames, an orange awning over each window, orange boxes and silk inside.
import { flagship, bags } from './_flagship.js';
export const meta = { id: 'hermes', name: 'Hermès', names: [], at: [[41.394188, 2.161892, 47]], width: [8, 13], floors: 1, source: 'general knowledge of the chain in 2026; the mark from Commons' };
export const build = (k, detail, o) => flagship(k, detail, o, 'hermes', {
  wall: 0xd8cebb, slot: 'stone', pier: .7, bay: 3.4, frame: 0x4a3626, frameSlot: 'timber', t: .07, foot: .55, signH: .68, cap: 0xe0d7c6, room: { wall: 0xe6d8be, back: 0xd8b98a, floor: 0xb8936a, ceil: 0xf6eedd }, lamp: 0xeed6aa,
  show: bags({ colors: [0x7a3a22, 0xc9612a, 0x2a3a5a, 0x5a2a2a], stand: 0xb08a5c, boxes: 0xe0651a, back: [0xe8a04a, 0xd8cdb4] }), inside: (s, g) => { if (!s.far) { s.person(-1.3, -1.6, { coat: 0x2a2f3a }); s.person(1.5, -1.5); } },
  over: (s, g) => { for (const x of g.xs) s.awning({ x, y: g.y1 + .04, w: g.ow + .1, out: .75, fall: .32, edge: .16, hex: 0xd9601a }); }, sign: (s, g) => { s.logo('hermes', { x: g.xs[g.di], y: g.y + .08, z: .04, h: .3, hex: '#4a3420' }); },
});
