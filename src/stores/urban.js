// Urban Outfitters in El Triangle: raw concrete, black steel in small panes, bare bulbs, neon and plants, records and old clothes.
import { flagship, dummies, people } from './_flagship.js';
export const meta = { id: 'urban', name: 'Urban Outfitters', names: [], at: [[41.386218, 2.169225, 57]], width: [6, 10], floors: 1, source: 'general knowledge of the chain in 2026; the mark from Commons' };
export const build = (k, detail, o) => flagship(k, detail, o, 'urban', {
  wall: 0xcfc9ba, pier: .4, bay: 3.2, frame: 0x17181a, t: .06, rows: [.3, .72], cols: w => [1 / 3, 2 / 3], signH: .6, room: { wall: 0x9a968e, back: 0x8a5a44, floor: 0x7a7670, ceil: 0x4a4a4a }, lamp: 0xe8c890,
  show: dummies({ colors: [0x8a5a3a, 0x3a5a6a, 0xc9b28a, 0x5a6a3a, 0xa84a3a, 0x2a2a2c], plinth: 0x8a6a4a }), inside: (s, g) => { people(s, g, { colors: [0x4a6a8a, 0x8a5a3a, 0xc9b28a, 0x5a6a3a] }); if (!s.far) for (const x of g.xs) for (let i = 0; i < 9; i++) s.room(s.k.rod([x + (i - 4) * .04, 2.7, -.7], [x + (i - 4) * .11, 2.35 - (i % 3) * .1, -.7 + (i % 2) * .15], .03, 0x3a6a34, .008, 4)); },
  sign: (s, g) => { s.logo('urban', { y: g.y, z: .04, h: Math.min(.34, s.W * .06), hex: '#141414', glow: .4 }); },
});
