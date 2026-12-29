import { mirror, rod, box, cyl } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { strake } from './hull.js';
import { house, plan, grid } from './house.js';
import { Boat, pad } from './boat.js';
import { sofa, table } from './outfit.js';
import { measured, skin, pane, face, stern } from './club_hull.js';
import { standing, onSide } from './club_sail.js';
import { winch, hank, wheel, stanchion, fender, hatch, anchor, set, STEEL, WHITE, TEAK } from './club_gear.js';
import { skylight } from './club_motor.js';
import { letter, oddments } from './club_variety.js';
import { bicycle, board, buoy, cable, cleaning, crate, flag, hose, towels, upturned } from './club_clutter.js';

/** A roof like a wing: outline as plan(), its upper and lower side curves [[z, y]] of their own, so that it is thick in the middle and thin at the ends. */
export function wing(b, shape, top, under, { hex = WHITE, below = 0xe4e2da, camber = .07, soft = .05 } = {}) {
  const p = plan(shape), V = grid(b.far, [], p.corner), T = curve(top), U = curve(under), at = (v, d, y) => { const [x, z] = p(v), e = 1e-3, a = p(v - e), c = p(v + e), nx = c[1] - a[1], nz = a[0] - c[0], l = Math.hypot(nx, nz) || 1; return [x - nx / l * d, y(z), z - nz / l * d]; };
  b.add('gel', sheet([V.map(v => at(v, soft * 2.2, U)), V.map(v => at(v, soft * .3, z => mix(U(z), T(z), .3))), V.map(v => at(v, 0, z => mix(U(z), T(z), .6))), V.map(v => at(v, soft, T))], hex, true));
  const half = V.filter(v => v >= 0), row = (d, y, k) => half.map(v => { const [x, h, z] = at(v, d, y); return [-1, -.6, 0, .6, 1].map(u => [x * u, h + k * (1 - u * u), z]); }); face(b, 'gel', row(soft, T, camber), hex, [0, 1, 0]); face(b, 'gel', row(soft * 2.2, U, 0), below, [0, -1, 0]);
  return { top: T, under: U };
}

/** Lagoon 42 (VPLP, Nauta Design, 2016), from the profile of the maker's brochure (69.8 dots to the metre) and its photographs from the air and astern: wing-shaped roof, helm to port under its own little hardtop. */
export function lagoon42(detail, { length: L, beam: B }) {
  const b = new Boat(detail), c = B / 2 - 1.02, deck = 1.72, W = WHITE;
  const spec = {
    z0: -6.32, z1: 6.36, bow: [[0, 0], [1.6, .12]], sheer: [[-6.2, 1.52], [-5.6, 1.62], [0, 1.76], [4.6, 1.75], [5.35, 1.56], [5.95, .8], [6.3, .46]],
    deck: [[-6.2, .16], [-5.4, .55], [-4, .86], [-2, 1.0], [1, 1.02], [4, .98], [6.3, .84]], water: [[-6.3, .05], [-4, .42], [-1, .66], [2, .68], [5, .58], [6.36, .42]], depth: .55, stations: 30, farStations: 6, breaks: [4.6, 5.0, 5.35, 5.65, 5.95, 6.15],
    chine: { y: [[-6.3, .95], [0, .62], [6.3, .4]], x: [[-6.2, .14], [-5.4, .4], [-4, .72], [-2, .92], [1, .97], [4, .93], [6.3, .78]] },
  }, h = measured(spec, b.far);
  for (const side of [-1, 1]) {
    const own = new Boat(detail); skin(own, h, { stripes: [[.05, .12, 0xf3f3f0], [.14, .2, 0x3b4147]], bottom: 0x20262c, side: 0xf3f3f0 }); strake(own, h, { t0: 0, t1: .9, y: t => h.sheerTrue(t), r: b.far ? .03 : .02, slot: 'gel', hex: W, sides: 5, ...(b.far && { n: 4 }) });
    for (const w of [{ z0: 1.8, z1: 2.95, low: .85, high: 1.22 }, { z0: -3.26, z1: -2.07, low: .82, high: 1.17 }, { z0: 3.45, z1: 3.84, low: .92, high: 1.13, round: .06 }, { z0: -4.14, z1: -3.76, low: .92, high: 1.12, round: .06 }]) pane(own, h, { ...w, side, frame: 0xb9bdbf });
    const Z = Array.from({ length: b.far ? 4 : 14 }, (_, i, { length: n } = { length: b.far ? 4 : 14 }) => mix(-6.18, 5.02, i / (n - 1))); face(own, 'gel', Z.map(z => [[-h.edge(z) + .015, h.sheerZ(z) - .015, z], [h.edge(z) - .015, h.sheerZ(z) - .015, z]]), 0xe6e4dc);
    if (!b.far) for (const [a, d] of [[-5.3, -2.6], [-2.5, .4], [.5, 4.6]]) face(own, 'gel', [a, mix(a, d, .5), d].map(z => { const x = h.edge(z) - .14; return [[side > 0 ? -x : -x, h.sheerZ(z) - .008, z], [x, h.sheerZ(z) - .008, z]]; }), 0xd9d7ce);
    const w = .72, steps = [[5.0, 5.28, 1.33], [5.28, 5.58, .92], [5.58, 6.3, .5]]; for (const [za, zc, y] of steps) { own.add('gel', box(w * 2, .05, zc - za, W, 0, y - .025, (za + zc) / 2)); own.add('teak', box(w * 2 - .08, .014, zc - za - .05, TEAK, 0, y + .006, (za + zc) / 2)); } for (const [z, lo, hi] of [[5.0, 1.33, 1.74], [5.28, .92, 1.33], [5.58, .5, .92], [6.335, .43, .5]]) face(own, 'gel', [[[-w, lo, z], [w, lo, z]], [[-w, hi, z], [w, hi, z]]], W, [0, 0, 1]);
    stern(own, h, { bulge: 0, bottom: .05, hex: W });
    face(own, 'gel', [4.98, 5.2, 5.4, 5.6, 5.8, 5.95, 6.1, 6.3].map(z => [z, h.sheerZ(z) + .004]).map(([z, y]) => [[w, .4, z], [w, y, z], [w, y, z], [h.edge(z) - .01, y, z]]), W, [-.4, 1, 0], true);
    if (!b.far) { hatch(own, [side * .25, h.sheerZ(-3.6) - .01, -3.6], .5, .5); hatch(own, [side * .3, 1.74, 1.7], .32, .42); hatch(own, [side * .3, 1.74, 3.5], .32, .42); own.fine('chrome', () => pipe([[side * .6, .5, 6.1], [side * .6, 1.1, 5.95], [side * .6, 1.45, 5.4]], .014, STEEL, 6)); }
    for (const [slot, list] of Object.entries(own.parts)) b.add(slot, set(list, { at: [side * c, 0, 0] }));
    const at = z => [side * (c + h.edge(z) - .05), h.sheerZ(z), z], P = [-4.9, -3.3, -1.6, 0, 1.5, 3.0, 4.55].map(at);
    if (b.far) b.add('gel', pipe(P.map(p => [p[0], p[1] + .62, p[2]]), .014, 0xaeb4b6, 3)); else {
      for (const p of P) stanchion(b, p, .62); for (const k of [.6, .31]) b.add('chrome', pipe(P.map(p => [p[0] + side * .02, p[1] + k, p[2]]), b.close ? .0035 : .006, 0xb4babd, 3)); const q = at(-5.6); b.add('chrome', pipe([P[0], [P[0][0], P[0][1] + .66, P[0][2]], [q[0], q[1] + .68, q[2]], [side * (c - .2), 2.28, -5.75], [side * (c - .35), 1.62, -5.55]], .014, STEEL, b.close ? 7 : 4));
      for (const z of [-5.2, .9, 4.7]) { const p = at(z); b.add('chrome', set([rod([0, .06, -.13], [0, .06, .13], .012, STEEL, .012, 5), rod([0, 0, -.05], [0, .06, -.05], .012, STEEL, .012, 4), rod([0, 0, .05], [0, .06, .05], .012, STEEL, .012, 4)], { at: [p[0] - side * .06, p[1], z] })); }
      for (const z of [3.6, 1.1, -1.4]) { const p = at(z), y = .82, t = h.tAt(z, y); fender(b, [p[0], p[1] + .3, z], side * (c + h.halfAt(t, y) + .15), y, { r: .135, long: .66, sock: 0x2b3036 }); }
      winch(b, [side * (c - .35), 1.74, 4.1], 1.1, { rope: 0xe8e4d6 }); hank(b, [side * (c - .35), 1.95, 4.2], 0x9fb0b5, { long: .36 });
    }
  }
  const x = c - .62; b.add('gel', box(x * 2, .72, 8.5, W, 0, 1.26, .7)); face(b, 'gel', [[[-c, deck, -3.62], [c, deck, -3.62]], [[-c, deck, 1.7], [c, deck, 1.7]]], 0xe6e4dc); face(b, 'gel', [[[-c + .5, .9, -3.62], [c - .5, .9, -3.62]], [[-c + .5, deck, -3.62], [c - .5, deck, -3.62]]], W, [0, 0, -1]);
  const beam = -5.38; b.add('gel', rod([-c + .25, 1.47, beam], [c - .25, 1.47, beam], .1, 0xd4d7d8, .1, b.far ? 4 : 12)); b.near('gel', () => [box(.34, .09, 1.9, W, 0, 1.6, -4.55)]); b.near('chrome', () => [rod([0, 1.6, beam], [0, 2.12, beam], .035, STEEL, .03, 6), rod([-c + .3, 1.6, beam], [0, 2.1, beam], .011, STEEL, .011, 4), rod([c - .3, 1.6, beam], [0, 2.1, beam], .011, STEEL, .011, 4)]);
  { const x0 = .2, x1 = c - .55, z0 = -5.24, z1 = -3.64, y = 1.6; if (b.far) b.add('gel', mirror(sheet([[[x0, y, z0], [x0, y, z1]], [[x1, y, z0], [x1, y, z1]]], 0x6a7074, false))); else { const n = b.close ? 34 : 16, m = b.close ? 38 : 18, t = b.close ? .009 : .016; b.add('cloth', mirror([...Array.from({ length: n + 1 }, (_, i) => box(x1 - x0, .006, t, 0x4a5054, (x0 + x1) / 2, y, mix(z0, z1, i / n))), ...Array.from({ length: m + 1 }, (_, i) => box(t, .006, z1 - z0, 0x4a5054, mix(x0, x1, i / m), y + .004, (z0 + z1) / 2))])); b.fine('cloth', () => mirror(Array.from({ length: 9 }, (_, i) => rod([mix(x0, x1, (i + .5) / 9), y, z0], [mix(x0, x1, (i + .5) / 9), 1.52, beam + .06], .004, 0xe8e4d6, .004, 3)))); } }
  if (!b.far) for (const s of [-1, 1]) hatch(b, [s * .85, deck + .005, -2.9], .7, .8, { flush: true });
  const low = { front: -1.98, back: 1.72, half: 2.52, nose: 1.35, square: 2.9, corner: .1 }, high = { ...low, front: -1.78, half: 2.44 };
  house(b, { y0: deck - .02, y1: 2.72, low, high, hex: W, bands: [{ from: 1.93, to: 2.6, start: 0, end: .82, posts: [.13, .3, .52], post: .012, hex: 0x171d22, inset: .03 }] });
  const roof = wing(b, { front: -2.18, back: 4.74, half: 2.82, aft: 2.62, nose: 1.5, square: 2.8, corner: .5 }, [[-2.18, 2.7], [-1.2, 2.9], [.1, 3.08], [2, 3.2], [4.74, 3.32]], [[-2.18, 2.6], [1.5, 2.64], [3, 2.88], [4.74, 3.14]]);
  if (!b.far) for (let z = 2.2; z < 4.5; z += .75) for (const s of [-1.6, 0, 1.6]) b.lamp([s, roof.under(z) - .006, z], .04);
  { const top = [[1.45, 2.62], [1.95, 2.66], [2.25, 2.3], [2.75, 1.86], [3.5, 1.74]]; face(b, 'gel', [top.map(([z, y]) => [2.5, y, z]), top.map(([z]) => [2.55, 1.7, z])], W, [1, 0, 0], true); face(b, 'gel', [top.map(([z, y]) => [2.44, y, z]), top.map(([z]) => [2.44, 1.7, z])], W, [-1, 0, 0], true); face(b, 'gel', [top.map(([z, y]) => [2.44, y, z]), top.map(([z, y]) => [2.5, y, z])], W, [0, 1, 0], true); }
  b.near('gel', () => mirror([rod([2.35, deck, 4.52], [2.35, 3.2, 4.52], .032, 0xb9bec1, .032, b.close ? 9 : 5), rod([2.5, deck, 3.95], [2.5, 3.05, 3.95], .032, 0xb9bec1, .032, b.close ? 9 : 5)]));
  face(b, 'teak', [[[-2.35, deck + .012, 1.76], [2.35, deck + .012, 1.76]], [[-2.35, deck + .012, 4.95], [2.35, deck + .012, 4.95]]], TEAK);
  face(b, 'pane', [[[-.55, deck + .08, 1.75], [1.75, deck + .08, 1.75]], [[-.55, 2.58, 1.75], [1.75, 2.58, 1.75]]], 0x171d22, [0, 0, 1]); b.near('gel', () => [-.55, .2, .98, 1.75].map(q => box(.05, .9, .03, 0x3a3f43, q, 2.17, 1.765)));
  sofa(b, [1.5, deck, 4.35], 1.75, .62, { hex: 0x9a9a96 }); sofa(b, [2.05, deck, 3.2], 1.6, .62, { turn: Math.PI / 2, hex: 0x9a9a96 }); table(b, [1.1, deck, 3.2], .95, 1.45, { hex: 0xb08a5c }); sofa(b, [-1.0, deck, 4.35], 1.4, .6, { hex: 0x9a9a96 });
  b.add('gel', b.far ? box(1.5, 1.0, .9, W, -1.75, 2.2, 1.95) : [pad(1.45, .98, .55, W, -1.78, deck, 1.82, { soft: .08 }), pad(1.35, .62, .6, W, -1.8, deck, 3.0, { soft: .06 }), pad(.5, .3, .6, W, -1.0, deck, 2.45, { soft: .04 })]); b.near('pane', () => set(box(1.05, .02, .3, 0x0b0d0f), { at: [-1.72, 2.73, 1.92], rot: [.5, 0, 0] })); wheel(b, [-1.95, 2.62, 2.24], .36, { spokes: 5 }); b.near('cloth', () => [pad(1.25, .1, .52, 0x9a9a96, -1.8, 2.34, 3.0, { soft: .035 }), set(pad(1.25, .4, .1, 0x9a9a96, 0, 0, 0, { soft: .035 }), { at: [-1.8, 2.46, 3.27], rot: [.12, 0, 0] })]);
  for (const [px, z] of [[-1.15, 1.55], [-1.4, 1.3], [-2.2, 1.35]]) winch(b, [px, roof.top(z) + .04, z], 1.05, { rope: [0xb3242c, 0x2f5fa8, 0xe8e4d6][Math.round(-px * 2) % 3] }); b.near('cloth', () => [0, 1, 2, 3].map(i => rod([-.12 - i * .03, roof.top(.2) + .06, .2], [-1.1 - i * .06, roof.top(1.2) + .07, 1.25], .007, [0xb3242c, 0x2f5fa8, 0xe8e4d6, 0x2f7a4a][i], .007, 3)));
  wing(b, { front: .36, back: 2.6, half: 1.02, nose: .3, square: 4, corner: .25 }, [[.36, 4.02], [1.5, 4.08], [2.6, 4.02]], [[.36, 3.95], [2.6, 3.94]], { soft: .03, camber: .04 }); const roofOver = b.parts.gel.splice(-3); b.add('gel', set(roofOver, { at: [-1.62, 0, 0] })); for (const [px, z, tz] of [[-.75, .62, .55], [-2.5, .62, .55], [-.75, 2.5, 2.25], [-2.5, 2.5, 2.25]]) b.add('gel', rod([px, roof.top(z), z], [px, 3.97, tz], .026, 0xc9ccce, .026, b.far ? 3 : 6)); b.near('pane', () => box(.9, .012, .8, 0x171d22, -1.62, 4.125, 1.4));
  for (const z of [2.6, 3.3]) skylight(b, roof.top, [.85, 1.85, z, z + .6], 2.7, { hex: 0x101826 }); b.near('cloth', () => pad(1.6, .07, 1.2, 0xb9a88a, .9, roof.top(-.35) + .06, -.3, { soft: .03 }));
  standing(b, h, { length: 12, rig: { z: .1, foot: 3.12, top: 19.4, r: .125, spreaders: [[10.4, 1.35, .3]], chain: [c + .82, 1.76, 2.3], lower: [c + .8, 1.76, 2.2], stem: [1.98, -5.36], hang: 16.8, aft: null, boom: { from: [4.4, .34], to: [4.95, 4.85], r: .11 }, bag: { big: .42 }, genoa: .09, strip: 0xffffff, sheet: [[.5, 3.42, 4.6], [-.5, 3.42, 4.6]], topping: false } }, { at: () => [0, 3.12, 0] });
  anchor(b, [0, 1.36, -5.5], .95);
  if (!b.far) for (const s of [-1, 1]) b.add('chrome', pipe([[s * 1.15, 1.72, 4.9], [s * 1.15, 2.35, 5.25], [s * 1.15, 2.5, 6.0]], .035, STEEL, 7)); b.add('gel', pad(4.0, .5, .12, W, 0, 1.72, 4.88, { soft: .04 }));
  if (!b.far) {
    const o = onSide(h, -4.9, 1.2, 1), q = onSide(h, -4.9, 1.2, -1); letter(b, [{ at: [0, 1.98, 4.955], w: 1.8 }, { at: [o.at[0] + c, o.at[1], o.at[2]], turn: o.turn, tilt: o.tilt, w: .72, number: true }, { at: [q.at[0] - c, q.at[1], q.at[2]], turn: q.turn, tilt: q.tilt, w: .72, number: true }]);
    const dinghy = hex => set(upturned([0, 0, 0], hex), { at: [0, 2.15, 5.7], rot: [Math.PI, Math.PI / 2, 0] }), side = z => [c + h.edge(z) - .03, h.sheerZ(z) + .6, z];
    oddments(b, [[flag(b, [2.2, 2.1, 4.95], 'spain'), flag(b, [2.2, 2.1, 4.95], 'france'), flag(b, [2.2, 2.1, 4.95], 'spain')], [dinghy(0xb4b9bc), dinghy(0x5a6066), []], [[], board([side(.6)[0] + .06, 2.16, .6]), towels(side(1.6), side(2.9)), towels(side(1.6).map((v, i) => i ? v : -v), side(2.9).map((v, i) => i ? v : -v), [0xc7522a, 0xe8e2d2])], [bicycle([.6, deck + .02, -2.6], 0x2f5fa8, .2), [], crate([-1.2, deck + .02, -2.6]), cleaning([-2.4, 1.77, -1.4])], [hose(b, [side(4.3)[0], 2.32, 4.3], 0x3f8f5a), cable(b, [side(4.3)[0], 2.32, 4.3]), buoy(b, [-side(4.3)[0], 2.2, 4.2], Math.PI / 2, 0xe9e6dc)]]);
  }
  return { ...b.done(), hull: h };
}
