// Zara on Plaça de Catalunya, in the old bank at number 5: heavy grey stone with a high foot, wide piers and deep windows two storeys tall, crossed by a band of bronze ornament; the joined black letters small on the stone.
import { flagship, dummies, people } from './_flagship.js';
export const meta = { id: 'zara', name: 'Zara', names: [], at: [[41.386581, 2.168830, 105]], width: [9, 20], floors: 2, source: 'Cadastre photograph of this house, Plaça de Catalunya 5 / Pelai (then a bank: grey stone, sloping foot, wide piers, bronze bands); the shop itself: general knowledge' };
export const build = (k, detail, o) => flagship(k, detail, o, 'zara', {
  wall: 0xaca596, pier: 1.15, bay: 3.5, plinth: 1.05, plinthHex: 0x969080, course: .75, foot: 1.05, frame: 0x2a2622, t: .06, rows: [.7], signH: 1.0, head: .25, cap: 0xb8b1a1, crown: grille, room: { wall: 0xd9d5cc, back: 0xe2ded5, floor: 0xb0a998, ceil: 0xf0ede6 },
  show: dummies({ n: 2, colors: [0x2a2623, 0xd8cdb8, 0x8a7a66, 0x5c5148, 0xefe9dd, 0x1a1a1c], skin: 0xd9d4c9, plinth: 0xcfc8ba }), inside: (s, g) => people(s, g, { colors: [0x2a2623, 0xcfc3ac, 0x8a7a66, 0xe6dfd0, 0x4a4f55] }),
  sign: (s, g) => { s.logo('zara', { x: g.xs[g.di], y: g.y, z: .05, h: .82, hex: '#141414' }); },
});
/** The old bank's band of bronze ornament across the window, under the upper pane. */
function grille(s, x, y, w, i, z) { const { box, torus, put } = s.k, h = y * .3, Y = y - h + .1; s.add('metal', box(w, .5, .06, 0x4a3f30, x, Y - .1, z + .05)); if (s.far) return; const m = Math.round(w / .42); for (let j = 0; j < m; j++) { const X = x + (j + .5 - m / 2) * w / m; s.add('gold', put(torus(.12, .016, 0x8a7448), { at: [X, Y - .1, z + .09] }), box(.015, .42, .02, 0x8a7448, X + w / m / 2, Y - .1, z + .09)); } }
