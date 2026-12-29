import { axebow, steppedStern, upperDeck, wheelhouse, saloon, bulwarks, crane, field, stripe, face, plate, rail, ensign, pipe, sheet, box, cyl, rod, put, pad, Boat, WHITE, MAIN, UPPER } from '../port/boats/support.js';
import { inlay } from '../port/boats/hull.js';

const L = 55.5, B = 9.25, BLUE = 0x5c8fb8, BLACK = 0x15181f, SLATE = 0x3d4653, SHADE = 0xd3d3ce;
export const meta = {
  id: 'yacht_power_play', name: 'Power Play', vessel: 'power-play',
  about: 'A support ship with a sky-blue axe bow. Built at Antalya in 2018 with an open deck; since 2019 she carries a landing deck and a white hangar for a helicopter.',
  kind: 'boat', hull: { length: L, beam: B, draught: 3.2, height: 14, deck: 1.06, stern: [0, 1.06, 27.7], cleats: [[-3.85, 1.5, 27.45], [3.85, 1.5, 27.45], [-1.35, 4.75, -21.9], [1.35, 4.75, -21.9]], fenders: [[-4.62, 2.4, 20], [4.62, 2.4, 20], [-4.62, 2.4, 11], [4.62, 2.4, 11], [-4.6, 2.4, 2], [4.6, 2.4, 2], [-4.3, 2.4, -6], [4.3, 2.4, -6]] },
};
const FRONT = 14.6, BACK = 27.5, FLOOR = 4.86, EAVE = 8.5, TOP = 9.5;

/** The landing deck on its posts, from behind the terrace to the hangar. */
function landingDeck(b) {
  const slab = (x0, x1, z0, z1) => b.add('gel', box(x1 - x0, .3, z1 - z0, 0xe9e9e5, (x0 + x1) / 2, FLOOR - .15, (z0 + z1) / 2)); slab(-4.38, 4.38, 5.2, FRONT); for (const s of [-1, 1]) slab(s > 0 ? 2.6 : -4.38, s > 0 ? 4.38 : -2.6, .95, 5.2);
  for (const s of [-1, 1]) for (const z of [2.9, 7.98, 13.24]) b.add('gel', box(.3, 1.6, .42, WHITE, s * 4.42, 3.95, z)); if (b.far) return;
  for (const s of [-1, 1]) { b.add('gel', box(.12, .16, 13.6, WHITE, s * 4.42, FLOOR + .02, 7.8)); for (let i = 0; i < 17; i++) b.add('gel', box(.03, .07, .4, 0xaeb0ae, s * 4.485, FLOOR + .02, 1.5 + i * .8)); } for (let z = 6; z < 14; z += 1.6) b.add('gel', box(8.4, .22, .14, 0xdcdcd8, 0, FLOOR - .4, z));
}

/** The hangar: chamfered roof, open at both ends, three windows a side, on a platform that overhangs the hull and is fenced with mesh. */
function hangar(b) {
  const X = 4.38, inner = 4.07, wall = [[FRONT, FLOOR], [BACK, FLOOR], [BACK, EAVE], [FRONT, EAVE]], holes = [18.89, 20.43, 21.97].map(z => [[z, 6.56], [z, 8.06], [z + 1.24, 8.06], [z + 1.24, 6.56]]);
  for (const s of [-1, 1]) { const g = plate(wall, .3, WHITE, holes); g.rotateY(-Math.PI / 2); g.translate(s * (X - .15), 0, 0); b.add('gel', g); }
  const from = [0, 6, 21], e = { fl: [-X, EAVE, FRONT], fr: [X, EAVE, FRONT], bl: [-X, EAVE, BACK], br: [X, EAVE, BACK] }, t = { fl: [-1.57, TOP, 17.54], fr: [1.57, TOP, 17.54], bl: [-3.25, TOP, BACK], br: [3.25, TOP, BACK] };
  for (const [P, hex, inward, drop] of [[[e.fl, e.fr, t.fr, t.fl], WHITE], [[e.fr, e.br, t.br, t.fr], WHITE], [[e.fl, e.bl, t.bl, t.fl], WHITE], [[t.fl, t.fr, t.br, t.bl], WHITE]].flatMap(([q, c]) => [[q, c, false, 0], [q, SHADE, true, .16]])) face(b, P.map(([x, y, z]) => [x, y - drop, z]), hex, from, { inward });
  const end = (z, sign, low) => { const out = [0, 6, z - sign], back = z - sign * .3; for (const s of [-1, 1]) face(b, [[s * inner, FLOOR, z], [s * X, FLOOR, z], [s * X, EAVE, z], [s * inner, EAVE, z]], WHITE, out); if (low < EAVE - .05) { face(b, [[-inner, low, z], [inner, low, z], [inner, EAVE, z], [-inner, EAVE, z]], WHITE, out); face(b, [[-inner, low, z], [inner, low, z], [inner, low, back], [-inner, low, back]], SHADE, [0, 20, z]); face(b, [[-inner, low, back], [inner, low, back], [inner, EAVE, back], [-inner, EAVE, back]], SHADE, [0, 6, z]); } }; end(FRONT, -1, 8.1); end(BACK, 1, 8.42); face(b, [[-X, EAVE, BACK], [X, EAVE, BACK], [3.25, TOP, BACK], [-3.25, TOP, BACK]], WHITE, [0, 6, 20]);
  const plan = [[5.3, 14.25], [5.36, 28.35], [5.1, 28.5]], y = FLOOR + .005, ring = [...plan.map(([x, z]) => [x, z]), ...[...plan].reverse().map(([x, z]) => [-x, z])]; b.add('gel', sheet(plan.map(([x, z]) => [[-x, y, z], [x, y, z]]), 0xd9dbd8, true), sheet(plan.map(([x, z]) => [[-x + .5, FLOOR - .34, z], [x - .5, FLOOR - .34, z]]), 0xcfd0cc)); ring.forEach(([x, z], i) => { const [x2, z2] = ring[(i + 1) % ring.length], k = v => v - Math.sign(v) * .5; face(b, [[x, y, z], [x2, y, z2], [x2, FLOOR - .16, z2], [x, FLOOR - .16, z]], WHITE, [0, FLOOR, 21]); face(b, [[x, FLOOR - .16, z], [x2, FLOOR - .16, z2], [k(x2), FLOOR - .34, z2], [k(x), FLOOR - .34, z]], SHADE, [0, FLOOR, 21]); });
  const fence = [[4.5, y, 14.35], [5.24, y, 14.35], [5.28, y, 28.36], [0, y, 28.36]]; rail(b, fence, { h: 1.38, gap: 1.62, wires: 1, slot: 'gel', hex: 0xeeeeea, r: .055 });
  for (const s of [-1, 1]) { for (const z of [16.2, 18.26, 22.3, 26.45]) b.add('gel', box(.18, 2.2, .2, WHITE, s * 4.48, 3.55, z)); b.add('gel', box(.09, 1.0, 10.2, WHITE, s * 4.45, 3.16, 21.35)); for (const [z, d] of [[16.2, -1.1], [26.45, 1.1]]) b.add('gel', rod([s * 4.45, 3.4, z], [s * 4.8, 4.6, z + d], .1, WHITE, .1, b.far ? 3 : 6)); }
  if (b.far) return;
  for (const s of [-1, 1]) for (const z of [17, 19.6, 22.2, 24.8]) b.add('gel', cyl(.11, .11, 2.1, 0xe4e4e0, 10, s * 2.5, 3.5, z)); for (const s of [-1, 1]) for (const [x, z] of [[3.6, 26.8]]) b.add('gel', cyl(.12, .16, 2.1, WHITE, 12, s * x, 3.5, z));
  const mesh = (p, q) => { const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[2] - p[2]) / .55)), at = (i, h) => [p[0] + (q[0] - p[0]) * i / n, y + h, p[2] + (q[2] - p[2]) * i / n]; for (let i = 0; i < n; i++) b.add('gel', rod(at(i, .08), at(i + 1, 1.32), .009, 0xb9bcba, .009, 3), rod(at(i, 1.32), at(i + 1, .08), .009, 0xb9bcba, .009, 3)); }; if (b.close) for (const s of [-1, 1]) { mesh([s * 5.24, 0, 14.35], [s * 5.28, 0, 28.36]); mesh([s * 5.28, 0, 28.36], [0, 0, 28.36]); }
  for (const s of [-1, 1]) for (const x of [2.3, 3.1]) { b.add('gel', cyl(.13, .13, .26, 0x2a2e31, 12, s * x, 8.95, BACK + .14, Math.PI / 2)); b.add('pane', cyl(.11, .11, .01, 0x20262a, 12, s * x, 8.95, BACK + .28, Math.PI / 2)); } b.add('gel', box(.7, .08, .2, 0xe2e2de, 1.8, 8.3, FRONT - .1));
}

export function build(k, detail) {
  const b = new Boat(detail), h = axebow(b, { hood: BLUE, foot: [[-.78, .12, BLACK], [.12, .42, BLUE], [.42, .62, SLATE], [.62, .9, BLACK]] });
  const heights = [.43, .62, .88, 1.05, 1.3, 1.6, 2.1, 2.7, 3.3, 3.9, 4.35], line = [[.42, -17.6], [.7, -18.4], [.9, -19.2], [1.04, -19.64], [1.47, -20.02], [4.4, -21.75]], inside = [[.42, -17.2], [.7, -17.6], [.9, -18.2], [1.32, -19.42], [1.7, -19.68], [4.4, -21.1]];
  field(b, h, { ys: heights, za: -26.34, zb: line, hex: BLUE, n: 22 }); field(b, h, { ys: heights.slice(2), za: line, zb: inside, hex: BLACK, n: 2, off: .014 });
  stripe(b, h, { z0: -26.3, z1: -7.6, low: [[-26.3, 4.34], [-21.75, 4.34], [-16.3, 4.58], [-13.1, 4.76], [-7.6, 4.97]], high: [[-26.3, 5.38], [-21, 5.34], [-15.4, 5.23], [-7.6, 5.05]], hex: BLUE, n: 26 }); stripe(b, h, { z0: -21.75, z1: -4.1, low: [[-21.75, 4.22], [-16.3, 4.48], [-13.1, 4.66], [-7.6, 4.86], [-4.1, 4.86]], high: [[-21.75, 4.36], [-16.3, 4.6], [-13.1, 4.78], [-7.6, 4.98], [-4.1, 4.97]], hex: BLACK, off: .016, n: 24 });
  const ys = [1.08, 1.4, 1.8, 2.28], band = (a, c, hex, n) => field(b, h, { ys, za: [[1.06, 13.72 + a], [2.3, 13.3 + a]], zb: typeof c === 'number' ? [[1.06, 13.72 + c], [2.3, 13.3 + c]] : c, hex, n }); band(-.36, -.12, BLACK, 1); band(.16, [[1.06, 21.0], [2.3, 20.5]], BLACK, 9); field(b, h, { ys: [1.18, 1.5, 1.9, 2.28], za: [[1.06, 21.0], [2.3, 20.5]], zb: 26.93, hex: BLUE, n: 8 }); field(b, h, { ys: [1.18, 1.5, 1.9, 2.28], za: 26.93, zb: 27.068, hex: BLUE, n: 5 }); field(b, h, { ys: [.9, 1.0, 1.08], za: 13.5, zb: 21.0, hex: BLACK, n: 9 });
  for (let i = 0; i < 9; i++) { const z = -16.79 + i * 1.011; inlay(b, h, { z0: z - .33, z1: z + .33, low: 3.58, high: 4.1, round: b.far ? 0 : .28, hex: 0x14191d, off: .02, frame: .03, frameSlot: 'gel', frameHex: 0xcfd0cd, n: 1 }); }
  steppedStern(b, h, { hex: BLUE, title: 'POWER PLAY', port: 'GEORGE TOWN' }); upperDeck(b, h, { end: 0, grey: 0xe3e1da, fascia: BLACK, rails: 0x1b1e24 }); saloon(b, 0); bulwarks(b, h); wheelhouse(b, { dark: 0x181c26, roof: 0x1f2533, pad: 0xdedcd4, dome: .62, whips: [-5.8, -4.1] }); landingDeck(b); hangar(b); crane(b, [-1, MAIN, 2.05], { foot: [1.0, 1.2], neck: [.62, .7] });
  rail(b, [[4.42, MAIN, 26.6], [4.42, MAIN, 26.95], [3.5, MAIN, 26.95], [3.5, MAIN, 25.6], [1.4, MAIN, 25.6]], { h: 1.06, gap: .8, wires: 2, slot: 'gel', hex: WHITE, r: .026 });
  ensign(b, [.95, 11.5, -6.8], { kind: 'red', long: 1.0, staff: .95, lean: .1 }); if (b.far) return b.done();
  for (const s of [-1, 1]) for (const [z, yy, r] of [[9.6, 1.4, .16], [15.4, 1.3, .13], [17.6, 1.55, .26]]) { const t = h.tAt(z, yy), p = h.at(t, yy); b.add('gel', put(cyl(r, r, .03, 0x08090b, 16), { at: [s * (p[0] + .02), yy, z], rot: [0, 0, Math.PI / 2] })); }
  for (const z of [-3.2, -1.9]) b.add('gel', pad(.6, .5, 1.1, WHITE, -3.9, UPPER, z, { soft: .05 })); b.add('gel', pipe([[-.4, UPPER, -.2], [-.4, UPPER + 1, -.2], [.4, UPPER + 1, -.2], [.4, UPPER, -.2]], .03, 0x1b1e24, 5));
  return b.done();
}
