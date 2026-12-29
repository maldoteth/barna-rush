import { axebow, steppedStern, upperDeck, wheelhouse, saloon, bulwarks, crane, field, stripe, prism, face, rail, ensign, name, pipe, box, cyl, rod, put, pad, Boat, WHITE, TEAK, MAIN, UPPER } from '../port/boats/support.js';
import { inlay } from '../port/boats/hull.js';

const L = 55.5, B = 9.25, NAVY = 0x222b3d, BLUE = 0x8fb0c6, BLACK = 0x14171b, GREY = 0xb4babd;
export const meta = {
  id: 'yacht_better_space', name: 'Better Space', vessel: 'better-space',
  about: 'Not a yacht but its helper: she carries the boats, the toys and the helicopter that a large yacht has no room for. Launched at Antalya in 2021 as Time Off.',
  kind: 'boat', hull: { length: L, beam: B, draught: 3.2, height: 14, deck: 1.06, stern: [0, 1.06, 27.7], cleats: [[-3.85, 1.5, 27.45], [3.85, 1.5, 27.45], [-1.35, 4.75, -21.9], [1.35, 4.75, -21.9]], fenders: [[-4.62, 2.4, 20], [4.62, 2.4, 20], [-4.62, 2.4, 11], [4.62, 2.4, 11], [-4.6, 2.4, 2], [4.6, 2.4, 2], [-4.3, 2.4, -6], [4.3, 2.4, -6]] },
};

/** The store aft of the terrace, open to the working deck, with a deck on its roof. */
function store(b) {
  const plan = [[1.9, 1.75], [2.98, 2.65], [2.98, 6.4]], from = [0, 4.3, 4]; prism(b, { low: plan, y0: MAIN, y1: 6.24, open: [3], top: WHITE }); b.add('teak', box(5.6, .03, 3.6, TEAK, 0, 6.26, 4.5));
  for (const s of [-1, 1]) { face(b, [[s * 2.66, MAIN, 6.4], [s * 2.98, MAIN, 6.4], [s * 2.98, 6.24, 6.4], [s * 2.66, 6.24, 6.4]], WHITE, from); face(b, [[s * 2.66, MAIN, 2.7], [s * 2.66, MAIN, 6.4], [s * 2.66, 5.5, 6.4], [s * 2.66, 5.5, 2.7]], 0xd9d8d2, from, { inward: true }); if (!b.far) face(b, [[s * 3.0, 4.15, 5.45], [s * 3.0, 4.15, 6.05], [s * 3.0, 4.55, 6.05], [s * 3.0, 4.55, 5.45]], 0x14181b, from, { slot: 'pane' }); }
  face(b, [[-2.66, 5.5, 6.4], [2.66, 5.5, 6.4], [2.66, 6.24, 6.4], [-2.66, 6.24, 6.4]], WHITE, from); face(b, [[-2.66, MAIN, 2.7], [2.66, MAIN, 2.7], [2.66, 5.5, 2.7], [-2.66, 5.5, 2.7]], 0xcfcec8, from, { inward: true }); face(b, [[-2.66, 5.5, 2.7], [2.66, 5.5, 2.7], [2.66, 5.5, 6.4], [-2.66, 5.5, 6.4]], 0xd9d8d2, from, { inward: true });
  rail(b, [[2.0, 6.25, 1.9], [2.88, 6.25, 2.7], [2.88, 6.25, 6.3], [0, 6.25, 6.3]], { h: 1.05, gap: 1.2, wires: 2, slot: 'gel', hex: WHITE, r: .028 });
  if (b.far) return; b.add('gel', cyl(.12, .12, 5.3, 0xdcdcd8, 10, 0, 5.62, 6.45, 0, 0, Math.PI / 2)); b.lamp([-1.4, 5.49, 5.2], .07); b.lamp([1.4, 5.49, 5.2], .07);
  for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) { const u = (i + .5) / 12; b.add('teak', box(.24, .045, .85, TEAK, s * (.55 + u * 2.4), UPPER - u * (UPPER - MAIN), 1.25)); } for (const z of [.82, 1.68]) b.add('gel', rod([s * .5, UPPER, z], [s * 3.0, MAIN, z], .05, WHITE, .05, 5), pipe([[s * .5, UPPER + .95, z], [s * 3.0, MAIN + .95, z], [s * 3.0, MAIN, z]], .024, WHITE, 5)); }
}

export function build(k, detail) {
  const b = new Boat(detail), h = axebow(b, { hood: NAVY, foot: [[-.78, .36, BLACK], [.36, .5, 0xdfe2e2], [.5, .72, NAVY], [.72, .95, BLUE]] });
  const heights = [.73, .95, 1.1, 1.25, 1.6, 2.1, 2.7, 3.3, 3.9, 4.5, 5, 5.32], line = [[.72, -15.0], [.95, -15.7], [1.3, -16.4], [1.89, -17.35], [4.5, -20.65], [5.37, -21.75]], inside = line.map(([y, z], i) => [y, z + [1.2, 1.3, 1.0, .72, .9, 1.0][i]]);
  field(b, h, { ys: heights, za: 0 - 26.34, zb: line, hex: NAVY, n: 22 }); field(b, h, { ys: heights, za: line, zb: inside, hex: BLUE, n: 3, off: .014 });
  stripe(b, h, { z0: -20.7, z1: -4.1, low: [[-20.7, 5.1], [-4.1, 4.84]], high: [[-20.7, 5.32], [-15.4, 5.23], [-4.1, 4.97]], hex: BLUE, n: 18 });
  const cut = o => ({ ys: [1.08, 1.4, 1.8, 2.28], za: [[1.06, 13.72 + o], [2.3, 13.3 + o]], ...{} }); field(b, h, { ...cut(-.36), zb: [[1.06, 13.6], [2.3, 13.18]], hex: BLACK, n: 1 }); field(b, h, { ...cut(.16), zb: [[1.06, 21.4], [2.3, 20.7]], hex: BLACK, n: 9 }); field(b, h, { ys: [1.08, 1.4, 1.8, 2.28], za: [[1.06, 21.4], [2.3, 20.7]], zb: 26.93, hex: NAVY, n: 8 }); field(b, h, { ys: [1.08, 1.4, 1.8, 2.28], za: 26.93, zb: 27.068, hex: NAVY, n: 5 });
  inlay(b, h, { z0: -18.1, z1: -8.2, low: [[-18.1, 3.7], [-8.2, 3.62]], high: [[-18.1, 4.3], [-8.2, 4.16]], round: 0, lean: -.35, hex: 0x161b1f, off: .016, n: b.far ? 2 : 14 });
  steppedStern(b, h, { hex: NAVY, title: 'BETTER SPACE', port: 'GEORGE TOWN' }); upperDeck(b, h, { end: 3.3, grey: GREY, fascia: BLUE, rails: WHITE }); saloon(b, 1.2); bulwarks(b, h); wheelhouse(b, { dark: 0x1b2230, roof: 0x272f3f, pad: 0x9aa3a8 }); store(b); crane(b, [-3.1, MAIN, 8.75]);
  const y = MAIN + (b.far ? .09 : .022), mark = (w, d, x, z) => b.add('gel', box(w, .008, d, 0xf0efe9, x, y, z)); for (const z of [18.15, 19.7]) mark(3.1, .38, 0, z); mark(.36, 1.4, 0, 18.92); mark(.3, 1.9, 0, 21.2); mark(.3, 1.7, 0, 16.5); mark(4.1, .3, 0, 15.6);
  for (const s of [-1, 1]) rail(b, [[s * 4.42, MAIN, 15.2], [s * 4.42, MAIN, 26.9], [s * 3.5, MAIN, 26.9], [s * 3.5, MAIN, 25.6], [s * 1.4, MAIN, 25.6]], { h: 1.06, gap: 1.45, wires: 2, slot: 'gel', hex: WHITE, r: .026, twice: false });
  ensign(b, [.95, 11.5, -6.8], { kind: 'red', long: 1.0, staff: .95, lean: .1 }); if (b.far) return b.done();
  for (const s of [-1, 1]) name(b, [s * (h.halfAt(h.tAt(24.2, 1.8), 1.8) + .05), 1.72, 24.2], 'YACHT SUPPORT', { w: 4.5, h: .56, turn: s * Math.PI / 2, colour: '#f2f2ef', space: '4px', font: '800 78px Montserrat, sans-serif' });
  for (const s of [-1, 1]) for (const [z, yy, r] of [[9.6, 1.4, .16], [15.5, 1.3, .13], [17.7, 1.55, .26]]) { const t = h.tAt(z, yy), p = h.at(t, yy); b.add('gel', put(cyl(r, r, .03, 0x0d0f11, 16), { at: [s * (p[0] + .02), yy, z], rot: [0, 0, Math.PI / 2] })); }
  b.add('gel', box(2.9, .07, 1.0, 0x23262a, 0, UPPER + .75, -1.4)); for (const s of [-1, 1]) { b.add('gel', box(.09, .72, .8, 0x23262a, s * 1.25, UPPER + .37, -1.4)); for (const z of [-2.25, -.55]) b.add('gel', box(1.3, .06, .38, 0x23262a, s * .72, UPPER + .45, z), box(1.3, .4, .05, 0x23262a, s * .72, UPPER + .78, z + Math.sign(z + 1.4) * .2), box(1.1, .43, .06, 0x23262a, s * .72, UPPER + .22, z)); }
  b.add('gel', [-1, 1].map(s => box(.02, .012, 2.4, 0x3a332a, s * 1.2, y, 14.3))); b.add('gel', [13.1, 15.4].map(z => box(2.4, .012, .02, 0x3a332a, 0, y, z)));
  return b.done();
}
