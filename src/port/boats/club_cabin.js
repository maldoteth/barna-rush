import { mirror, rod, box, cyl } from '../../kit.js';
import { curve, mix, pipe } from './lines.js';
import { house, fin } from './house.js';
import { Boat, pad } from './boat.js';
import { ensign } from './outfit.js';
import { measured, skin, stern, pane, face } from './club_hull.js';
import { roofOf } from './club_sail.js';
import { wing } from './club_cat.js';
import { anchor, hatch, outboard, set, STEEL, WHITE, TEAK, BLACK } from './club_gear.js';
import { letter, oddments } from './club_variety.js';
import { flag, cable, cleaning, hose, towels, board, bicycle, crate } from './club_clutter.js';
import { bench, bowRail, cleats, deckBand, fenders, numbers, openWell, puck, stand, stripe, whip, winterCover, skylight, mullions, openCabin, bucket, helm } from './club_motor.js';

const GLASS = 0x171d22;
/** Glass doors at the back of a cabin: dark panes in black frames between x0 and x1. */
function doors(b, x0, x1, y0, y1, z, n = 3) { face(b, 'pane', [[[x0, y0, z], [x1, y0, z]], [[x0, y1, z], [x1, y1, z]]], GLASS, [0, 0, 1]); b.near('gel', () => [...Array.from({ length: n + 1 }, (_, i) => box(.045, y1 - y0, .03, BLACK, mix(x0, x1, i / n), (y0 + y1) / 2, z + .012)), box(x1 - x0, .05, .03, BLACK, (x0 + x1) / 2, y1, z + .012), box(x1 - x0, .05, .03, 0x9aa0a3, (x0 + x1) / 2, y0, z + .012)]); }

/** Jeanneau Merry Fisher 895 (Centkowski & Denert, 2015), from the profile and plans of the brochure, 84.5 dots to the metre: two outboards, L-shaped sofa aft, sliding door to starboard. */
export function merryFisher895(detail, { length: L }) {
  const b = new Boat(detail), floor = .56; b.lite = !b.close;
  const h = measured({
    z0: -3.5, z1: 3.5, bow: [[-.4, .5], [0, 0], [.5, -.35], [1, -.72], [1.43, -.95]], aft: [[0, 0], [.5, .04]], sheer: [[-4.45, 1.44], [-3, 1.4], [-.7, 1.34], [1.1, 1.29], [2.9, 1.2], [3.15, 1.1], [3.36, .8], [3.54, .52]],
    deck: [[-4.45, .2], [-4.41, .46], [-4.24, .8], [-3.76, 1.12], [-3.05, 1.36], [-1.87, 1.47], [.5, 1.495], [3.54, 1.45]], water: [[-3.5, .03], [-2.6, .55], [-1.4, .98], [.4, 1.2], [3.5, 1.24]], depth: .45, bilge: 1.1, stations: b.close ? 28 : 17, farStations: 8, breaks: [2.9, 3.15, 3.36],
    chine: { y: [[-4.4, .95], [-2.5, .55], [0, .3], [3.5, .25]], x: [[-4.45, .1], [-3.9, .62], [-3, 1.02], [-1.5, 1.3], [.5, 1.4], [3.5, 1.38]] },
  }, b.far);
  skin(b, h, { slot: 'hull', side: 0xffffff, bottom: 0x2b3136, stripes: [[.04, .09, 0x2b3136]] }); stern(b, h, { slot: 'hull', hex: 0xffffff, bottom: .05, bulge: .02 });
  stripe(b, h, [[-4.38, 1.36], [-3, 1.32], [-.7, 1.26], [1.1, 1.2], [2.85, 1.1]], 0x24282c, [.018, .035], 'rubber'); if (!b.far) stripe(b, h, [[-3.3, .5], [-1, .28], [2.9, .17]], 0x55595d, [.006, .035]);
  pane(b, h, { z0: -3.41, z1: .3, low: [[-3.41, .99], [-3.1, .93], [-.8, .84], [-.55, .88], [.3, 1.05]], high: [[-3.41, 1.17], [.3, 1.1]], round: .02, frame: null }); if (!b.far) { pane(b, h, { z0: 1.6, z1: 2.95, low: .64, high: .87, lean: -.16, hex: 0x3a4148, slot: 'gel', frame: 0x8b9196 }); b.fine('chrome', () => mirror([-1.2, -2.3].map(z => { const p = h.at(h.tAt(z, 1.02), 1.02); return box(.012, .11, .34, 0x9aa0a3, p[0] + .008, 1.02, z); }))); }
  deckBand(b, h, -4.43, 1.56); openWell(b, h, { z0: 1.56, z1: 3.1, half: 1.2, floor, wood: true, back: 1.14 }); deckBand(b, h, 3.1, 3.52);
  const roof = roofOf(b, { front: -3.55, back: -1.7, base: [[-3.55, .55], [-3.3, .78], [-2.4, 1.0], [-1.7, 1.08]], top: [[-3.55, .45], [-3.2, .66], [-2.4, .84], [-1.7, .92]], high: [[-3.55, 1.45], [-3.0, 1.6], [-2.13, 1.8], [-1.7, 1.84]], camber: [[-3.55, .01], [-2.4, .05]], soft: .07 }, z => h.sheerZ(z), WHITE); hatch(b, [0, roof.at(0, -2.75)[1], -2.75], .46, .46, { tilt: .2, flush: true });
  const low = { front: -2.14, back: 1.52, half: 1.1, nose: .95, square: 2.8, corner: .06 }, high = { ...low, front: -1.3, half: .98, nose: .8 }, walls = house(b, { y0: 1.27, y1: 2.52, low, high, bands: [{ from: [[0, 1.82], [.3, 1.74], [.42, 1.52], [.92, 1.46]], to: [[0, 2.44], [.92, 2.44]], start: 0, end: .915, posts: [], hex: GLASS, inset: .02, edge: BLACK }] });
  mullions(b, walls, [0], 1.83, 2.43, .008); mullions(b, walls, [.29], 1.72, 2.43, .012); mullions(b, walls, [.5, .68], 1.48, 2.43, .008); face(b, 'gel', [[[.9, floor, 1.565], [1.2, floor, 1.565]], [[.9, 1.27, 1.565], [1.22, 1.27, 1.565]]], WHITE, [0, 0, 1], true);
  doors(b, -.92, .92, floor + .06, 2.44, 1.54); b.near('gel', () => mirror(set(box(.03, .95, .42, BLACK), { at: [1.05, 1.95, 1.3], rot: [.12, 0, .1] })));
  const top = wing(b, { front: -1.5, back: 2.28, half: 1.14, aft: 1.06, nose: .95, square: 2.7, corner: .22 }, [[-1.5, 2.46], [-.75, 2.64], [.5, 2.72], [2.28, 2.74]], [[-1.5, 2.4], [-.5, 2.47], [1.5, 2.5], [2.28, 2.66]], { soft: .04 });
  skylight(b, top.top, [.06, .78, -.35, .45], 1.1); skylight(b, top.top, [-.78, -.06, -.35, .45], 1.1); b.near('gel', () => mirror(rod([.88, top.top(-.7) + .06, -.7], [.9, top.top(1.8) + .05, 1.8], .014, STEEL, .014, 4))); puck(b, [0, top.top(-.75) + .05, -.75]); whip(b, [-.85, top.top(1.9), 1.95], 1.7, .35); b.near('gel', () => rod([.1, 2.76, 2.05], [.1, 3.3, 2.1], .016, WHITE, .013, 5)); b.add('glow', cyl(.028, .028, .07, 0xfff4dc, 6, .1, 3.33, 2.1)); b.fine('gel', () => [-.35, .3].map(x => pipe([[x, 1.88, -2.0], [x + .16, 2.12, -1.72], [x + .28, 2.3, -1.5]], .008, BLACK, 4)));
  bench(b, [0, floor, 2.82], 2.1, .5, { hex: 0x9a9793, back: .34 }); bench(b, [-.94, floor, 2.05], .95, .45, { turn: -Math.PI / 2, hex: 0x9a9793, back: .3 }); b.near('gel', () => box(2.36, .12, .12, 0x6d6b69, 0, 1.17, 3.1)); stand(b, [-.22, floor, 2.05], .85, .62);
  for (const s of [-1, 1]) { b.add('gel', b.far ? box(.62, .14, .85, WHITE, s * 1.14, .42, 3.9) : pad(.64, .15, .92, WHITE, s * 1.14, .36, 3.88, { soft: .05 })); b.near('teak', () => box(.5, .012, .72, TEAK, s * 1.14, .516, 3.9)); } b.near('chrome', () => [pipe([[.9, .52, 3.62], [.9, 1.0, 3.6], [.9, 1.05, 3.9], [.9, .52, 4.02]], .014, STEEL, b.close ? 8 : 4), pipe([[1.0, .54, 4.2], [1.0, .6, 4.28], [1.3, .6, 4.28], [1.3, .54, 4.2]], .012, STEEL, 5)]);
  for (const x of [-.37, .37]) outboard(b, [x, .36, 3.56], 1.12, { hex: 0x24303d, band: 0xb9c2ca, accent: 0x7d8a96, tilt: .06 });
  bowRail(b, h, { nose: -4.44, z0: -4.3, z1: -.75, high: [[-4.4, .58], [-2.1, .66], [-1.2, .42], [-.75, .15]], posts: [-4.05, -3.2, -2.2, -1.3], wires: 1 }); cleats(b, h, [-3.7, 1.2, 2.75]); anchor(b, [0, 1.36, -4.42], .62); b.near('chrome', () => mirror(pipe([[1.05, 1.3, .9], [1.12, 1.62, .95], [1.1, 1.72, 1.5], [1.18, 1.25, 1.75]], .013, STEEL, 5))); fenders(b, h, [2.4, .3, -1.9], .55, { r: .095, long: .5, hex: 0x27406b });
  letter(b, [...numbers(h, -2.9, 1.24, .5).map(c => ({ ...c, at: [c.at[0] * 1.004, .68, c.at[2] + .3], tilt: c.tilt })), { at: [0, .95, 3.17], w: 1.0 }].slice(2));
  letter(b, numbers(h, -2.2, .66, .55), 0x6a7178);
  oddments(b, [[flag(b, [1.05, 1.14, 3.05], 'spain', { long: .5, staff: .85 }), flag(b, [1.05, 1.14, 3.05], 'france', { long: .5, staff: .85 }), []], [winterCover(b, h, 1.62, 3.12, [[1.6, 1.66], [2.4, 1.6], [3.12, 1.28]], 0x27406b, { over: -.1 }), [], winterCover(b, h, 1.62, 3.12, [[1.6, 1.66], [2.4, 1.6], [3.12, 1.28]], 0x8d9296, { over: -.1 }), []], [cable(b, [1.42, 1.26, 2.7], 0xe0a82a), hose(b, [1.42, 1.26, 2.7], 0x3f8f5a), []], [[], set(board([0, 0, 0], 0x3aa6a0, { long: 2.9 }), { at: [-1.42, 1.72, -.1] }), towels([1.52, 1.98, -2.6], [1.56, 1.98, -1.8])]]);
  return { ...b.done(), hull: h };
}

/**
 * Beneteau Gran Turismo 32 with outboards (Nuvolari Lenard, Andreani, 2019), measured from the maker's side view (148 dots to the metre at her side) and stern view: arched side windows, a black winged pillar,
 * two blades of glass in the hull and a rub rail that dives to the bathing platforms.
 */
export function granTurismo32(detail, { length: L }) {
  const b = new Boat(detail), floor = .72; b.lite = !b.close;
  const h = measured({
    z0: -3.72, z1: 3.8, bow: [[-.4, .5], [0, 0], [.6, -.55], [1.26, -1.2]], aft: [[0, 0], [.45, .05]], sheer: [[-4.92, 1.3], [-3, 1.27], [-1, 1.21], [.6, 1.12], [1.9, .95], [2.7, .78], [3.3, .58], [3.85, .44]],
    deck: [[-4.92, .22], [-4.82, .55], [-4.5, .92], [-3.8, 1.27], [-2.8, 1.5], [-1, 1.64], [1, 1.665], [3.85, 1.58]], water: [[-3.72, .03], [-2.8, .6], [-1.4, 1.1], [.4, 1.35], [3.8, 1.38]], depth: .5, bilge: 1.1, stations: b.close ? 30 : 18, farStations: 8, breaks: [2.4, 2.9, 3.35, 3.6],
    chine: { y: [[-4.9, .8], [-3.8, .6], [-1.5, .32], [.8, .14], [3.8, .1]], x: [[-4.92, .1], [-4.2, .66], [-3, 1.15], [-1.4, 1.46], [.6, 1.56], [3.85, 1.52]] },
  }, b.far);
  skin(b, h, { slot: 'hull', side: 0xffffff, bottom: 0x1e2226, stripes: [[.03, .07, 0x1e2226]] }); stern(b, h, { slot: 'hull', hex: 0xffffff, bottom: .04, bulge: .02 });
  pane(b, h, { z0: -3.64, z1: -.52, low: [[-3.64, .68], [-.5, .42]], high: [[-3.64, .92], [-.5, .84]], lean: -.36, round: .01, frame: null, hex: 0x0f1316 }); pane(b, h, { z0: -.62, z1: 2.19, low: [[-.62, .8], [.5, .32], [1.6, .32], [2.19, .6]], high: [[-.62, .83], [2.19, .65]], round: .001, frame: null, hex: 0x0f1316 });
  stripe(b, h, [[-4.88, 1.2], [-3, 1.2], [-1, 1.14], [.6, 1.05], [1.9, .88], [2.7, .71], [3.3, .51], [3.8, .4]], 0x24282c, [.02, .035], 'rubber'); if (!b.far) stripe(b, h, [[-4.1, .62], [-2.6, .42], [-.8, .22], [1.4, .12], [3.7, .1]], 0x24282c, [.008, .03]);
  const brow = curve([[-3.6, 1.33], [-2.6, 1.46], [-1.6, 1.5], [1.6, 1.4], [2.6, 1.28], [3.3, 1.12], [3.6, .74], [3.84, .47]]), zs = Array.from({ length: b.far ? 6 : b.close ? 20 : 12 }, (_, i, { length: k } = { length: b.far ? 6 : b.close ? 20 : 12 }) => mix(-3.6, 3.84, i / (k - 1))), inner = z => Math.min(h.edge(z) - .22, 1.32), deep = z => z < 1.9 ? brow(z) : Math.min(floor, brow(z));
  deckBand(b, h, -4.9, -2.1, { up: .004 }); face(b, 'gel', zs.map(z => { const x = h.edge(z), y = brow(z); return [[x - .01, h.sheerZ(z), z], [x - .035, y - .07, z], [x - .09, y - .008, z], [inner(z), y, z], [inner(z), deep(z), z]]; }), WHITE, [.4, 1, 0], true);
  const fz = [-3.6, -2.9, -2.2]; face(b, 'gel', fz.map(z => [[-inner(z), brow(z), z], [0, brow(z) + .06, z], [inner(z), brow(z), z]]), WHITE); face(b, 'gel', [[[-1.0, h.sheerZ(-4.2), -4.2], [1.0, h.sheerZ(-4.2), -4.2]], [[-inner(-3.6), brow(-3.6), -3.6], [inner(-3.6), brow(-3.6), -3.6]]], WHITE); b.near('teak', () => box(.9, .012, .5, TEAK, 0, 1.318, -4.5));
  if (b.far) b.add('gel', box(2.0, .1, 1.5, 0x9a9793, 0, 1.52, -3.0)); else for (const x of [-.68, 0, .68]) { b.add('cloth', set(pad(.66, .09, 1.25, 0xa5a29d, 0, 0, 0, { soft: .035 }), { at: [x, 1.47, -3.05], rot: [.07, 0, 0] }), set(pad(.64, .13, .5, 0xa5a29d, 0, 0, 0, { soft: .045 }), { at: [x, 1.54, -2.3], rot: [.5, 0, 0] }), set(box(.64, .012, .5, 0x8f8c88), { at: [x, 1.538, -2.3], rot: [.5, 0, 0] })); b.fine('leather', () => set(pad(.4, .07, .2, 0xa8643a, 0, 0, 0, { soft: .03 }), { at: [x, 1.68, -2.28], rot: [.5, 0, 0] })); b.fine('cloth', () => set(box(.5, .004, .008, 0x7d7a76), { at: [x, 1.565, -3.1], rot: [.07, 0, 0] })); }
  const low = { front: -2.15, back: 2.32, half: 1.33, nose: 1.35, square: 2.7, corner: .08 }, high = { ...low, front: -.5, back: 2.2, half: 1.12, nose: .9 }, walls = openCabin(b, 2.15, { y0: 1.42, y1: 2.52, low, high, bands: [{ from: [[0, 1.7], [.3, 1.62], [.38, 1.53], [.94, 1.5]], to: [[0, 2.46], [.34, 2.42], [.6, 2.42], [.8, 2.26], [.94, 1.95]], start: 0, end: 1, posts: [[.3, .035]], hex: GLASS, inset: .02, edge: BLACK }] });
  mullions(b, walls, [.56, .66], 1.53, 2.4, .005); face(b, 'teak', [[[-1.2, floor + .005, -.9], [1.2, floor + .005, -.9]], [[-1.32, floor + .005, 2.25], [1.32, floor + .005, 2.25]]], TEAK); face(b, 'gel', [[[1.26, floor, -.9], [1.28, floor, 2.4]], [[1.26, 1.46, -.9], [1.28, 1.42, 2.4]]], WHITE, [-1, 0, 0], true); face(b, 'gel', [[[-1.3, floor, -.9], [1.3, floor, -.9]], [[-1.3, 1.46, -.9], [1.3, 1.46, -.9]]], WHITE, [0, 0, 1]); face(b, 'gel', [[[-1.25, 1.47, -.9], [1.25, 1.47, -.9]], [[-1.2, 1.5, -2.0], [1.2, 1.5, -2.0]]], 0x2b2f33);
  if (!b.far) { for (const x of [.28, .84]) bucket(b, [x, floor, .35], 0x8d8b88, { w: .5, high: .55, accent: 0xb9b6b0 }); b.add('gel', pad(.95, .82, .5, 0x2b2f33, .5, floor, -.68, { soft: .08, taper: .1 })); helm(b, [.5, 1.52, -.36]); bench(b, [-.75, floor, .75], 1.1, .5, { turn: -Math.PI / 2, hex: 0x8d8b88, back: .36 }); }
  fin(b, [[2.42, 1.34], [2.06, 1.34], [1.72, 1.9], [.95, 1.98], [1.5, 2.2], [2.2, 2.34], [2.3, 1.95]], 1.24, { thick: .07, hex: BLACK, lean: .1, foot: 1.4 });
  const top = wing(b, { front: -.85, back: 3.05, half: 1.26, aft: 1.16, nose: .95, square: 2.9, corner: .4 }, [[-.85, 2.54], [-.1, 2.72], [.8, 2.8], [1.8, 2.72], [3.05, 2.48]], [[-.85, 2.46], [.5, 2.5], [1.8, 2.42], [3.05, 2.36]], { soft: .05 }); skylight(b, top.top, [-.78, .78, -.1, 1.25], 1.22); whip(b, [.75, top.top(2.7), 2.7], 1.7, .5); puck(b, [-.3, top.top(1.9) + .04, 1.9], .16);
  face(b, 'teak', [[[-1.32, floor + .01, 2.2], [1.32, floor + .01, 2.2]], [[-1.32, floor + .01, 3.58], [1.32, floor + .01, 3.58]]], TEAK); bench(b, [-.12, floor, 3.35], 1.85, .5, { hex: 0xa5a29d, back: .36 }); bench(b, [-.98, floor, 2.75], .8, .45, { turn: -Math.PI / 2, hex: 0xa5a29d, back: .28 }); stand(b, [-.1, floor, 2.72], .75, .55, 0xb98f5e); face(b, 'gel', [[[-1.3, .3, 3.66], [1.3, .3, 3.66]], [[-1.3, 1.1, 3.6], [1.3, 1.1, 3.6]]], WHITE, [0, 0, 1]);
  b.add('gel', mirror(b.far ? box(.05, .13, 1.6, BLACK, 1.56, 1.2, 2.6) : set(pad(.2, .12, 1.75, BLACK, 0, 0, 0, { soft: .03 }), { at: [1.45, 1.19, 2.55], rot: [.09, 0, 0] })));
  for (const s of [-1, 1]) { b.add('gel', b.far ? box(.75, .16, 1.15, WHITE, s * 1.2, .38, 4.38) : pad(.8, .18, 1.2, WHITE, s * 1.18, .3, 4.37, { soft: .05 })); b.near('teak', () => box(.66, .012, 1.0, 0x8a5a3c, s * 1.18, .486, 4.4)); } b.near('chrome', () => pipe([[.82, .48, 3.85], [.82, 1.35, 3.95], [.72, 1.5, 3.98], [-.0, 1.55, 3.98], [-.72, 1.5, 3.98], [-.82, 1.35, 3.95], [-.82, .48, 3.85]], .022, STEEL, b.close ? 9 : 5));
  for (const x of [-.4, .4]) outboard(b, [x, .42, 3.86], 1.24, { hex: 0xf0f1f0, band: 0x23272b, accent: 0x2b3036, tilt: .05 });
  bowRail(b, h, { nose: -5.0, z0: -4.75, z1: -1.7, high: [[-5, .36], [-3.4, .46], [-2.2, .32], [-1.7, .16]], posts: [-4.6, -3.9, -3.0], wires: 1, out: .08 }); cleats(b, h, [-4.3, -.6]); anchor(b, [0, 1.22, -4.86], .6); fenders(b, h, [1.3, -1.2], .6, { r: .115, long: .56, hex: 0x1d2733 }); letter(b, [{ at: [0, .82, 3.665], w: 1.1, tilt: -.07 }, ...numbers(h, -3.6, 1.05, .42)]);
  ensign(b, [-.6, top.top(2.6) + .05, 2.7], { long: .3, staff: .42, lean: .15 });
  oddments(b, [[[], cleaning([1.0, floor + .02, 3.3], 0xb3242c, 1.1), crate([.9, floor + .02, 2.6])], [cable(b, [-1.52, 1.24, 3.1], 0xe0a82a), hose(b, [1.52, 1.24, 3.1], 0x3f8f5a), []], [towels([1.44, 1.76, -3.6], [1.62, 1.72, -2.6]), [], [], bicycle([1.0, .5, 4.4], 0x2f5fa8, 1.2)]]);
  return { ...b.done(), hull: h };
}
