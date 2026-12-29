// Santa Eulalia, Passeig de Gràcia 93: cream stone with fine joints; two wide openings edged in reddish marble, warm wood and gold light behind, and between them the black iron house door with lanterns.
import { flagship, dummies } from './_flagship.js';
export const meta = { id: 'eulalia', name: 'Santa Eulalia', names: [/^santa eulalia$/i], at: [[41.394997, 2.160894, 47]], width: [11, 16], floors: 1, source: 'Cadastre photograph of the house, Passeig de Gràcia 93, with the shop in it (stone, marble edges, door, light); what stands in the windows: free' };
export const build = (k, detail, o) => flagship(k, detail, o, 'eulalia', {
  wall: 0xd8cdb8, pier: 1.1, min: 3, bay: 4.4, plinth: .4, plinthHex: 0xb3a894, course: .42, gate: 1, gateIron: 1, door: 'left', foot: .12, frame: 0x6a4a2e, frameSlot: 'timber', t: .06, signH: .5, cap: 0xe2d8c4, room: { wall: 0xb98a52, back: 0xc99a5c, floor: 0x5a4030, ceil: 0xe8d4a8 }, lamp: 0xf0c880,
  show: dummies({ n: 2, colors: [0x1f2430, 0xb89a6a, 0xe8dfcc, 0x5a2a2e, 0x4a4f54], plinth: 0x8a5a3a, skin: 0xd8c8a8 }),
  crown: (s, x, y, w) => { for (const q of [-1, 1]) s.add('paint', s.k.box(.14, y, .12, 0x8a5a4a, x + q * (w / 2 + .07), y / 2, .05)); s.add('paint', s.k.box(w + .28, .14, .12, 0x8a5a4a, x, y + .07, .05)); s.text('SANTA EULALIA', { x, y: y - .28, z: -.12, h: .14, hex: '#e8c98a', font: "Didot, 'Bodoni 72', Georgia, serif", weight: 500, gap: .16, fit: w * .8, glow: 1 }); },
  over: (s, g) => { for (const q of [-1, 1]) { const x = g.xs[1] + q * (g.ow / 2 + .5); s.add('paint', s.k.box(.05, .05, .3, 0x1c1c1c, x, g.y1 - .25, .15), s.k.box(.2, .36, .2, 0x1c1c1c, x, g.y1 - .5, .3)); s.add('glow', s.k.box(.14, .26, .21, 0xb8a078, x, g.y1 - .5, .3)); } },
});
