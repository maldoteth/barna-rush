import { mirror, rod, box, cyl } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { Boat, pad, hoop } from './boat.js';
import { measured, skin, stern, face } from './club_hull.js';
import { anchor, bimini, outboard, set, STEEL, WHITE, TEAK, BLACK } from './club_gear.js';
import { letter, oddments } from './club_variety.js';
import { taken, flag, cable, cleaning } from './club_clutter.js';
import { bench, bowRail, bucket, cleats, deckBand, fenders, helm, numbers, openWell, screen, stand, stripe, winterCover } from './club_motor.js';

const RIDGE = [[-2.9, 1.14], [-1.4, 1.34], [-.6, 1.86], [-.1, 1.8], [.4, 1.74], [.85, 1.7], [1.4, 1.34], [2.2, 1.2]];
/** The same motor in the colours of three makers; a copy hangs one of them on its stern. */
const motors = (b, at, s, tilt = .1) => [[0x23282d, 0xc9ccce], [0x111315, 0x8d9092], [0xeceef0, 0x3a4046]].map(([hex, band]) => taken(b, q => outboard(q, at, s, { hex, band, tilt, accent: 0x7d8387 })));

/** Jeanneau Cap Camarat 6.5 CC Série 3 (Sarrazin, Michael Peters, 2016), from profile and deck plan of the brochure: 165.3 dots to the metre. The topsides take the colour of the copy. */
export function capCamarat65(detail, { length: L }) {
  const b = new Boat(detail), floor = .4; b.lite = !b.close;
  const h = measured({
    z0: -2.46, z1: 2.62, bow: [[-.4, .55], [0, 0], [.5, -.5], [1.04, -.97]], aft: [[0, 0], [.55, .04]], sheer: [[-3.43, 1.04], [-2.7, 1.1], [0, 1.08], [2.0, 1.0], [2.3, .9], [2.52, .68], [2.66, .56]],
    deck: [[-3.43, .28], [-3.22, .56], [-2.79, .81], [-2.19, 1.01], [-1.58, 1.13], [-.98, 1.2], [.23, 1.24], [2.66, 1.2]], water: [[-2.46, .03], [-1.8, .42], [-.8, .82], [.4, 1.02], [2.6, 1.04]], depth: .38, bilge: 1.1, stations: b.close ? 26 : 16, farStations: 7, breaks: [2.0, 2.3, 2.5],
    chine: { y: [[-3.4, .62], [-2, .5], [0, .3], [2.6, .22]], x: [[-3.43, .1], [-2.8, .5], [-1.8, .88], [-.5, 1.1], [1, 1.16], [2.66, 1.14]] },
  }, b.far);
  skin(b, h, { slot: 'hull', side: 0xffffff, bottom: 0xe3e4e1, stripes: [[.02, .05, 0xe3e4e1]] }); stern(b, h, { slot: 'hull', hex: 0xffffff, bottom: .03, bulge: .02 });
  const rub = [[-3.38, .985], [-2.4, .97], [-1, .94], [.23, .865], [.84, .74], [1.44, .59], [1.8, .54], [2.6, .5]]; stripe(b, h, rub, 0x2a2d31, [.02, .035], 'rubber'); if (!b.far) stripe(b, h, [[-2.7, .38], [-1.4, .28], [.3, .17], [.9, .26], [2.55, .33]], 0x2f7fa8, [.004, .045]);
  deckBand(b, h, -3.42, -2.72); openWell(b, h, { z0: -2.72, z1: 2.08, half: [[-2.72, .62], [-2.2, .82], [-1.5, .95], [0, 1.06], [2.1, 1.04]], floor, front: 1.09, back: .98 }); deckBand(b, h, 2.08, 2.64);
  for (const s of [-1, 1]) { b.add('gel', pad(.62, .13, .72, WHITE, s * .86, .4, 2.98, { soft: .04 })); b.near('teak', () => box(.48, .012, .54, TEAK, s * .86, .536, 2.98)); }
  b.near('chrome', () => pipe([[-.98, .54, 3.24], [-.98, .62, 3.3], [-.72, .62, 3.3], [-.72, .54, 3.24]], .012, STEEL, 5));
  bench(b, [0, floor, 1.8], 2.0, .5, { hex: 0xb9b6ae, back: .36 }); bench(b, [.8, floor, 1.1], .95, .46, { turn: Math.PI / 2, hex: 0xb9b6ae, back: .3 }); b.near('gel', () => [box(2.05, .07, .1, 0x55585b, 0, 1.04, 2.06), box(.1, .07, 1.2, 0x55585b, 1.05, 1.05, 1.48)]);
  for (const x of [-.32, .3]) bucket(b, [x, floor, .5], 0x5d6063, { w: .5, accent: 0xb9b6ae });
  b.add('gel', b.far ? box(1.25, .8, .8, WHITE, 0, .8, -.35) : [pad(1.28, .78, .82, WHITE, 0, floor, -.38, { soft: .09, taper: .1 }), set(pad(1.0, .3, .3, 0x2b2f33, 0, 0, 0, { soft: .05 }), { at: [0, 1.0, -.14], rot: [-.5, 0, 0] })]);
  screen(b, v => [Math.sin(v * 1.35) * .6, 1.14, -.42 - Math.cos(v * 1.35) * .34], v => [Math.sin(v * 1.35) * .48, 1.5 + .27 * Math.cos(v * 1.2), -.3 - Math.cos(v * 1.35) * .2], { hex: 0x2b3338 }); helm(b, [.24, 1.18, .02]); b.near('pane', () => set(box(.36, .012, .2, 0x0b1a26), { at: [-.18, 1.235, -.14], rot: [.45, 0, 0] })); b.fine('chrome', () => [rod([.5, 1.15, -.05], [.52, 1.32, -.08], .009, STEEL, .009, 6), cyl(.02, .02, .05, BLACK, 8, .52, 1.33, -.08), mirror(pipe([[.6, .95, .02], [.68, 1.0, 0], [.68, 1.32, -.3], [.58, 1.36, -.42]], .013, STEEL, 7))].flat());
  bench(b, [0, floor, -1.05], .95, .44, { turn: Math.PI, hex: 0xb9b6ae, back: .3, base: .34 });
  for (const s of [-1, 1]) bench(b, [s * .58, .66, -1.88], .9, .36, { turn: s * 1.2, hex: 0xb9b6ae, back: .2, base: .1 }); bench(b, [0, .5, -2.42], .72, .42, { turn: 0, hex: 0xb9b6ae, back: 0, base: .26 });
  bowRail(b, h, { nose: -3.38, z0: -3.1, z1: -.7, high: [[-3.4, .3], [-1.4, .24], [-.7, .12]], posts: [-3.05, -2.4, -1.5], wires: 0 }); cleats(b, h, [-2.95, .7, 2.2]); fenders(b, h, [1.75, -.7], .42, { r: .085, long: .44, sock: 0x27406b });
  anchor(b, [0, .98, -3.42], .5); b.near('gel', () => box(.3, .02, .34, 0xd9d7ce, 0, 1.09, -3.02)); letter(b, [...numbers(h, -2.25, .74, .46), { at: [-.45, .72, 2.1], w: .001, turn: 0 }].slice(0, 2));
  if (b.far) outboard(b, [0, .5, 2.72], .95, { hex: 0x23282d, tilt: .1 });
  oddments(b, [motors(b, [0, .5, 2.72], .95), [winterCover(b, h, -2.9, 2.2, RIDGE, 0x27406b, { full: 3.4 }), [], taken(b, q => bimini(q, { z0: -.55, z1: 1.3, y: 2.12, foot: 1.05, half: 1.0, stand: .45, slot: 'cloth', hex: 0x30353a, camber: .12 })), winterCover(b, h, -2.9, 2.2, RIDGE, 0x8d9296, { full: 3.4 }), []], [flag(b, [.85, .56, 2.6], 'spain', { long: .4, staff: .75 }), [], []], [cable(b, [1.2, 1.02, 1.95], 0xe0a82a), []]]);
  return { ...b.done(), hull: h };
}

/** Zodiac Medline 7.5 (2021), from the drawing and the picture from the air in the maker's papers, 55 dots to the metre. The tubes take the colour of the copy. */
export function medline75(detail, { length: L, beam: B }) {
  const b = new Boat(detail), r = .275, floor = .44; b.lite = !b.close;
  const h = measured({ z0: -2.5, z1: 2.95, bow: [[-.4, .8], [0, 0], [.85, -.85]], sheer: [[-3.35, .82], [-1.5, .6], [2.95, .5]], deck: [[-3.35, .12], [-2.6, .56], [-1.5, .95], [0, 1.08], [2.95, 1.08]], water: [[-2.5, .03], [-1.4, .5], [.2, .88], [2.95, .94]], depth: .42, bilge: 1.05, stations: b.close ? 20 : 11, farStations: 5 }, b.far);
  skin(b, h, { slot: 'gel', side: 0xeeefec, bottom: 0xe2e3e0, stripes: [[.02, .05, 0xe2e3e0]] }); stern(b, h, { hex: 0xeeefec, bottom: .03, bulge: 0 });
  const path = [[1.17, .47, 3.42], [1.17, .47, 3.0], [1.175, .47, 1.4], [1.165, .49, 0], [1.1, .54, -1.0], [.97, .61, -1.9], [.72, .7, -2.75], [.42, .78, -3.22], [.16, .8, -3.385], [0, .8, -3.385]], parts = [0, 1, 2].map(k => curve(path.map((p, i) => [i, p[k]]))), at = u => parts.map(f => f(u * (path.length - 1))), n = b.far ? 8 : b.close ? 34 : 20, tube = u => u < .012 ? .07 : u < .05 ? r * .78 : r;
  const line = Array.from({ length: n + 1 }, (_, i) => at(i / n)); b.add('hull', mirror(pipe(line, tube, 0xffffff, b.far ? 5 : b.close ? 16 : 10, true)));
  const away = u => { const a = at(Math.max(0, u - .01)), c = at(Math.min(1, u + .01)), d = [c[0] - a[0], c[2] - a[2]], l = Math.hypot(...d) || 1; return [-d[1] / l, d[0] / l]; };
  if (!b.far) { const run = Array.from({ length: n - 1 }, (_, i) => (i + 1) / n * .99 + .004), side = (y, out) => run.map(u => { const p = at(u), [ox, oz] = away(u), k = tube(u); return [p[0] + ox * k * out, p[1] + y, p[2] + oz * k * out]; }); b.add('rubber', mirror(pipe(side(-.05, .985), .034, 0x3a3e42, b.close ? 7 : 4))); b.fine('rubber', () => mirror([pipe(side(.03, .99), .012, 0x3a3e42, 5), pipe(side(-.14, .9), .012, 0x3a3e42, 5)]));
    b.fine('hull', () => mirror([.16, .3, .44, .58, .72].map(u => { const p = at(u), [ox, oz] = away(u); return pipe(Array.from({ length: 13 }, (_, j) => { const a = j / 12 * Math.PI * 2; return [p[0] + ox * Math.cos(a) * (r + .003), p[1] + Math.sin(a) * (r + .003), p[2] + oz * Math.cos(a) * (r + .003)]; }), .006, 0xd9dadb, 4); })));
    for (const u of [.5, .58, .66, .74]) { const p = at(u), q = at(u + .035); b.add('rubber', mirror(pipe([[p[0], p[1] + r - .01, p[2]], [mix(p[0], q[0], .3), p[1] + r + .055, mix(p[2], q[2], .3)], [mix(p[0], q[0], .7), q[1] + r + .055, mix(p[2], q[2], .7)], [q[0], q[1] + r - .01, q[2]]], .013, 0x55595d, b.close ? 6 : 4))); } }
  const wall = z => Math.max(.1, curve([[-3.2, .16], [-2.75, .5], [-1.9, .73], [-1, .86], [0, .92], [3, .93]])(z)), zs = Array.from({ length: b.far ? 3 : 8 }, (_, i, { length: k } = { length: b.far ? 3 : 8 }) => mix(-3.05, 2.9, i / (k - 1)));
  face(b, 'teak', zs.map(z => [[-wall(z), floor, z], [wall(z), floor, z]]), 0x8f8a80); face(b, 'gel', [[[-.93, .1, 2.92], [.93, .1, 2.92]], [[-.93, .86, 2.86], [.93, .86, 2.86]]], WHITE, [0, 0, 1]);
  b.add('gel', b.far ? box(.5, .1, .4, WHITE, 0, 1.02, -3.3) : [pad(.62, .1, .5, WHITE, 0, .98, -3.26, { soft: .04 })]); b.near('teak', () => box(.44, .012, .34, 0x9b9488, 0, 1.086, -3.26)); anchor(b, [0, .98, -3.52], .4);
  { const S = [[-2.95, .3], [-2.4, .56], [-1.75, .72], [-1.15, .72]], y = floor + .34; b.add('gel', b.far ? box(1.2, .3, 1.7, WHITE, 0, floor + .15, -2.0) : null); face(b, 'cloth', S.map(([z, x]) => [[-x, y, z], [x, y, z]]), 0xc9bda6); face(b, 'cloth', S.map(([z, x]) => [[x, y, z], [x + .02, y - .1, z]]), 0xc9bda6, [1, 0, 0], true); face(b, 'gel', S.map(([z, x]) => [[x, y - .1, z], [x, floor, z]]), WHITE, [1, 0, 0], true); face(b, 'gel', [[[-.72, floor, -1.15], [.72, floor, -1.15]], [[-.72, y, -1.15], [.72, y, -1.15]]], WHITE, [0, 0, 1]); b.fine('cloth', () => [-1.9, -2.4].map(z => box(curve(S)(z) * 2, .006, .008, 0x8f8574, 0, y + .003, z))); }
  b.add('gel', b.far ? box(.85, .85, .8, WHITE, -.12, floor + .42, -.35) : [pad(.88, .82, .86, WHITE, -.12, floor, -.36, { soft: .1, taper: .16 }), set(pad(.66, .26, .28, 0x24282c, 0, 0, 0, { soft: .05 }), { at: [-.12, 1.16, -.12], rot: [-.5, 0, 0] })]); bench(b, [-.12, floor, -.9], .7, .3, { turn: Math.PI, hex: 0xc9bda6, back: .3 });
  screen(b, v => [-.12 + Math.sin(v * 1.3) * .4, 1.26, -.4 - Math.cos(v * 1.3) * .24], v => [-.12 + Math.sin(v * 1.3) * .35, 1.52 + .24 * Math.cos(v * 1.25), -.24 - Math.cos(v * 1.3) * .14], { hex: 0x2f5a58 }); helm(b, [-.12, 1.3, .06], .18); b.fine('chrome', () => [rod([.2, 1.26, -.02], [.23, 1.42, -.04], .009, STEEL, .009, 6), cyl(.02, .02, .05, BLACK, 8, .23, 1.43, -.04)]); b.fine('pane', () => set(box(.3, .012, .17, 0x0b1a26), { at: [-.12, 1.41, -.13], rot: [.55, 0, 0] })); b.near('gel', () => set(cyl(.075, .075, .02, BLACK, 10), { at: [.31, .78, -.34], rot: [0, 0, Math.PI / 2] }));
  b.add('gel', pad(.95, .62, .56, WHITE, -.12, floor, .82, { soft: .06 })); if (!b.far) b.add('leather', [-.36, .12].flatMap(x => [pad(.44, .12, .4, 0xb9824e, x, floor + .62, .74, { soft: .04 }), set(pad(.42, .44, .1, 0xb9824e, 0, 0, 0, { soft: .04 }), { at: [x, floor + .7, 1.0], rot: [.12, 0, 0] })])); b.near('chrome', () => mirror(pipe([[.0, 0, 0], [.08, .1, 0], [.08, .22, .02], [0, .26, .02]], .012, STEEL, 5)).map((g, i) => set(g, { at: [-.12 + (i ? -.48 : .48), floor + .55, .92] })));
  bench(b, [0, floor, 2.6], 1.55, .52, { hex: 0xc9bda6, back: .4 }); for (const s of [-1, 1]) bench(b, [s * .68, floor, 1.95], .85, .4, { turn: s * Math.PI / 2, hex: 0xc9bda6, back: .22 }); stand(b, [0, floor, 1.95], .62, .7, 0xb98f5e);
  for (const s of [-1, 1]) { b.add('gel', b.far ? box(.45, .1, 1.7, WHITE, s * 1.05, .8, 2.05) : pad(.5, .1, 1.75, WHITE, s * 1.04, .735, 2.05, { soft: .035 })); b.near('teak', () => box(.34, .012, 1.5, 0x9b9488, s * 1.05, .84, 2.05)); b.fine('gel', () => [1.45, 1.6].map(z => cyl(.045, .045, .01, BLACK, 12, s * 1.05, .85, z))); b.add('gel', pad(.5, .09, .52, WHITE, s * .82, .36, 3.24, { soft: .03 })); b.near('teak', () => box(.4, .012, .4, 0x9b9488, s * .82, .456, 3.24)); }
  b.add(b.far ? 'gel' : 'chrome', mirror(pipe([[.8, .84, 2.72], [.76, 1.5, 3.0], [.62, 1.62, 3.03], [0, 1.64, 3.03]], b.far ? .03 : .019, STEEL, b.far ? 3 : b.close ? 9 : 5))); b.near('chrome', () => mirror(rod([.8, .84, 3.1], [.77, 1.34, 2.93], .014, STEEL, .014, 5))); b.add('glow', cyl(.028, .028, .07, 0xfff4dc, 6, 0, 1.68, 3.03));
  for (const s of [-1, 1]) if (!b.far) b.add('chrome', set([rod([0, .05, -.09], [0, .05, .09], .01, STEEL, .01, 4), rod([0, 0, 0], [0, .05, 0], .014, STEEL, .014, 4)], { at: [s * .2, 1.08, -3.1] }), set([rod([0, .05, -.09], [0, .05, .09], .01, STEEL, .01, 4), rod([0, 0, 0], [0, .05, 0], .014, STEEL, .014, 4)], { at: [s * .95, .84, 2.82] }));
  const flank = s => ({ at: [s * (1.17 + r * .985), .56, 2.6], turn: s * Math.PI / 2, tilt: 0, w: .62, number: true }); letter(b, [flank(1), flank(-1)], 0x8b9095);
  const shroud = hex => { const Z = [[-.95, .55, 1.0], [-.8, .62, 1.36], [-.5, .56, 1.78], [-.05, .54, 1.66], [.35, .56, 1.46], [.85, .58, 1.7], [1.12, .6, 1.7], [1.24, .6, .62]], m = b.close ? 12 : 6; return [sheet(Z.map(([z, w, y]) => Array.from({ length: m + 1 }, (_, j) => { const a = j / m * Math.PI, q = v => Math.sign(v) * Math.abs(v) ** .45; return [-.12 - q(Math.cos(a)) * w, floor + .12 + q(Math.sin(a)) * (y - floor - .12), z]; })), hex, true)]; };
  if (b.far) outboard(b, [0, .66, 2.98], 1.02, { hex: 0x23282d, tilt: .1 });
  oddments(b, [motors(b, [0, .66, 2.98], 1.02), [shroud(0x3a3f44), [], shroud(0x27406b), [], cleaning([.6, floor + .02, .6], 0xb3242c, 1.4)], [flag(b, [.62, .86, 2.95], 'spain', { long: .4, staff: .7 }), []], [cable(b, [-1.02, 1.02, 2.4], 0xe0a82a), [], set(hoop(.2, .055, 0xe35b1e, 12, 5), { at: [.78, 1.2, 2.86], rot: [0, Math.PI / 2, 0] })]]);
  return { ...b.done(), hull: h };
}
