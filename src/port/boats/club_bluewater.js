import { mirror, box, rod, cyl, lathe } from '../../kit.js';
import { mix, pipe, sheet } from './lines.js';
import { pad } from './boat.js';
import { ensign } from './outfit.js';
import { yacht } from './club_sail.js';
import { face } from './club_hull.js';
import { wheel, winch, hank, STEEL, WHITE, TEAK, BLACK } from './club_gear.js';
import { sprit, clutter } from './club_oceanis.js';

/**
 * Jeanneau Sun Odyssey 490 (Philippe Briand, 2018), from the deck plan of the brochure (93.5 dots to the metre) and the profile of the inventory (103.2). Her side decks run down
 * past the wheels to the cockpit floor, so nobody climbs over a bench.
 */
export function sunOdyssey490(detail, { length: L, second = false }) {
  return yacht(detail, {
    length: L, teakDeck: true,
    hull: {
      z0: -6.79, z1: 7.21, aft: [[0, 0], [1.28, -.22]], sheer: [[-6.79, 1.55], [-3.6, 1.45], [0, 1.38], [3.6, 1.32], [6.98, 1.28]],
      deck: [[-6.79, .05], [-6.37, .22], [-5.3, .73], [-3.59, 1.35], [-1.56, 1.86], [.04, 2.09], [2.61, 2.245], [5.39, 2.22], [6.98, 2.1]],
      water: [[-6.79, .02], [-5, .42], [-3, 1.02], [0, 1.68], [2.4, 1.84], [4.6, 1.72], [7.2, 1.3]], depth: .62, rise: .7,
      chine: { y: [[-6.7, .42], [0, .46], [7, .52]], x: [[-6.79, .03], [-5.3, .63], [-3.59, 1.25], [-1.56, 1.78], [.04, 2.03], [2.61, 2.2], [5.39, 2.17], [6.98, 2.04]] },
    },
    stripes: [[.1, .15, 0xf3f3f0], [.15, .26, second ? 0x7b1d25 : 0x3c4b58]], bottom: 0x262c33, side: 0xf3f3f0, stern: { gap: 1.62, low: .86, bulge: .08, bottom: .1 },
    windows: [{ z0: 3.96, z1: 4.82, low: .75, high: .97, lean: .05 }, { z0: -2.0, z1: 1.1, low: .77, high: .99, lean: .05 }, { z0: -4.93, z1: -3.79, low: .82, high: 1.04, lean: .05 }],
    roof: {
      front: -3.72, back: 3.6, base: [[-3.72, .62], [-3.5, .74], [-2.1, 1.06], [-.38, 1.36], [1.65, 1.6], [3.6, 1.66]], top: [[-3.72, .54], [-3.3, .68], [-2.1, .9], [-.38, 1.17], [1.65, 1.4], [3.6, 1.44]],
      high: [[-3.72, 1.45], [-3.4, 1.53], [-2.1, 1.6], [0, 1.65], [3.6, 1.65]], camber: [[-3.72, .01], [-3.3, .05], [-2, .1], [0, .14], [3.6, .12]], soft: .06,
      glass: [{ z0: -.42, z1: 3.5, lean: .16, low: [[-.5, 1.44], [1.5, 1.38], [3.6, 1.34]], high: [[-.5, 1.52], [.5, 1.555], [3.6, 1.55]] }],
    },
    cockpit: {
      front: 3.74, rake: .14, back: 6.02, sole: .72, wide: 1.95, wideAft: 1.9, seat: 1.13, out: [[3.6, 1.66], [6.02, 1.64]], edge: [[3.6, 1.56], [6.02, 1.56]], in: [[3.6, 1.3], [6.02, 1.32]], top: [[3.6, 1.62], [4.2, 1.52], [6.02, 1.5]], knee: [[3.6, .5], [4.15, .5], [4.25, .68], [6.02, .74]],
      door: { w: .7, sill: .3 }, ports: [[.74, 1.24, 1.24, 1.52]], dials: [[.56, 1.45], [-.56, 1.45]], garage: 1.75, table: { z0: 4.45, z1: 5.8, w: .66, leaf: .42, h: .7 }, wheels: [[-1.17, 6.16], [1.17, 6.16]], hub: .9, pod: { w: .36 }, covers: second ? 0xffffff : undefined,
    },
    cushions: second ? 0x4c6a86 : 0xc9c2b2, locker: [-6.1, -5.72], rails: { posts: [4.16, 2.55, -1.6, -3.6], gates: [1.32, .42], pulpit: [-5.25, -6.3], pushpit: [5.6, 6.92], h: .64, inner: 1.35 },
    rig: {
      z: -.98, top: 19.5, r: .1, spreaders: [[7.7, 1.36, .48], [13.8, 1.06, .42]], chain: [2.03, 1.42, -.1], stem: [1.68, -6.62], hang: 17.9, aft: [1.75, 1.36, 6.8], boom: { from: [2.72, -.82], to: [3.28, 5.1], r: .085 }, bag: { big: .36 }, genoa: .085, sail: 0xe6e1d2, salt: second ? 2 : 0,
      sheet: [[.28, 1.8, 2.5], [-.28, 1.8, 2.5]],
    },
    hatches: [[.27, .365, .45, .5], [-.27, .365, .45, .5], [1.05, -.19, .3, .33], [-1.05, -.19, .3, .33], [.33, -1.39, .32, .32], [-.33, -1.39, .32, .32], [.86, -1.39, .32, .32], [-.86, -1.39, .32, .32], [0, -3.02, 1.0, .5]], foreHatches: [[0, -5.27, .66, .68]],
    cleats: [1.9, 6.55, -5.9], winches: [[.7, 3.36, 1.05, 0xb9c4c0], [1.44, 5.66, 1.2, 0xe8e4d6]], clutches: [[.7, 2.88, 5]], lead: .75, hanks: [[.7, 3.42, .44, 0x9fb0b5], [-.7, 3.42, .44, 0xe8e4d6]], handrails: [[1.22, .7, 2.0]], windlass: [0, -5.75],
    anchor: { at: [0, 1.36, -7.0], s: .95 }, hood: { z0: 2.1, z1: 3.75, high: .82, up: true }, awning: { z0: 4.15, z1: 6.4, y: 2.95, half: 1.65, up: !second, stand: 5.5 }, fenders: [[5.4], [1.9], [-2.2]], fender: { r: .13, long: .66, sock: second ? 0x2a2d31 : 0x24375a },
    letters: [{ stern: .6, w: 1.7 }, { side: 1, z: -5.5, y: 1.22, w: .7, number: true }, { side: -1, z: -5.5, y: 1.22, w: .7, number: true }],
    after(b, h, { roof }) {
      sprit(b, -6.79, -7.18, 1.565, .2); const slope = [[6.0, 1.27], [6.62, .75], [6.95, .73]];
      if (!b.far) { face(b, 'teak', slope.map(([z, y]) => [[1.52, y, z], [1.94, y, z]]), TEAK, [0, 1, 0], true); face(b, 'gel', slope.map(([z, y]) => [[1.52, .72, z], [1.52, y, z]]), WHITE, [-1, 0, 0], true); b.near('gel', () => mirror(pad(.46, .36, .28, WHITE, 1.17, .72, 6.82, { soft: .04 }))); }
      b.near('gel', () => cyl(.23, .25, .2, 0xf4f4f1, b.close ? 18 : 9, 0, 8.6, -1.32)); if (second) b.near('pane', () => mirror(box(.5, .02, 1.0, 0x101826, .5, roof.at(.5, 1.6)[1] + .02, 1.6)));
    },
    dice: (b, h, { deckY, edge }) => clutter(b, { deckY, edge, stern: 6.85, rail: 2.08, fore: [0, -4.35], gate: [2.7, 3.5], bucket: [1.85, 3.2], top: .64, flags: ['spain', 'france', 'germany', 'netherlands'] }),
  });
}

/**
 * Southern Wind 96 (Farr and Nauta, 2017), from the deck plan in Boat International (60.2 dots to the metre) and a side view under sail (57.8). Carbon mast and a deep carbon boom that carries the sail,
 * a low deckhouse with side glass, flush teak aft. The topsides take the colour of the copy.
 */
export function southernWind96(detail, { length: L }) {
  return yacht(detail, {
    length: L, teakDeck: true, hullSlot: 'hull', side: 0xffffff, sternSlot: 'hull', sternHex: 0xffffff, white: 0xdedcd4, toe: .05,
    hull: {
      z0: -13.72, z1: 15.7, aft: [[0, 0], [1.94, -.75]], sheer: [[-13.72, 2.5], [-7, 2.35], [-1, 2.2], [6, 2.06], [14.95, 1.94]],
      deck: [[-13.72, .05], [-12.68, .3], [-12, .56], [-11.35, .82], [-9.19, 1.4], [-7.53, 1.78], [-4.21, 2.42], [-.89, 2.96], [2.43, 3.34], [5.76, 3.46], [9.08, 3.475], [12.5, 3.44], [14.95, 3.3]],
      water: [[-13.72, .03], [-10, .85], [-6, 1.75], [-1, 2.62], [4, 3.0], [9, 2.9], [15.7, 2.05]], round: [[-13, 0], [-4, .05], [6, .12], [15, .16]], flare: [[-13, 1], [0, .8], [15, .55]], depth: .6, rise: .6, stations: detail < 0 ? 40 : 28,
    },
    stripes: [[.18, .3, 0x15181c]], bottom: 0x15181c, cove: { y: .2, high: .035, t0: .04, t1: .95, hex: 0x202428 }, rail: .035, railHex: 0x9a9da0, stern: { bulge: .22, bottom: .18 },
    windows: [{ z0: .43, z1: 2.47, low: 1.52, high: 1.82 }, { z0: 6.6, z1: 7.6, low: 1.2, high: 1.5 }, { z0: -2.39, z1: -1.51, low: 1.27, high: 1.56 }, { z0: -4.9, z1: -4.05, low: 1.3, high: 1.58 }, { z0: -7.3, z1: -6.5, low: 1.32, high: 1.58 }],
    roof: {
      front: .3, back: 5.1, base: [[.3, 1.7], [.55, 1.86], [2.4, 2.05], [5.1, 2.36]], top: [[.3, 1.45], [.6, 1.58], [2.4, 1.78], [5.1, 2.02]], high: [[.3, 2.2], [.9, 2.4], [2, 2.56], [3.4, 2.63], [5.1, 2.66]], camber: [[.3, .02], [1.5, .07], [5.1, .06]], soft: .12,
      glass: [{ z0: .85, z1: 4.9, lean: .3, low: [[.8, 2.24], [5, 2.2]], high: [[.8, 2.3], [2, 2.44], [5, 2.5]] }],
    },
    cockpit: {
      front: 5.2, rake: .1, back: 10.35, end: 10.37, closed: true, sole: 1.42, wide: 1.72, seat: 1.86, out: [[5.1, 2.36], [10.35, 2.6]], edge: [[5.1, 2.18], [10.35, 2.42]], in: [[5.1, 1.72], [10.35, 1.9]], top: [[5.1, 2.6], [6.4, 2.46], [10.35, 2.3]], knee: [[5.1, 1.0], [10.35, 1.15]],
      door: { w: .8, sill: .1 }, garage: 1.5, table: { z0: 6.4, z1: 8.4, w: .9, leaf: .55, h: .72 }, dials: [[1.2, 2.3, .16], [-1.2, 2.3, .16]],
    },
    cushions: 0xa8a59c, locker: [-11.4, -9.8],
    rails: { posts: [10.2, 8.35, 3.37, 1.52, -.04, -1.9, -3.6, -5.3, -6.9, -8.34, -10.07], gates: [5.76], pulpit: [-11.3, -12.7], pushpit: [12.4, 14.7], h: .92, inner: 1.5 },
    rig: {
      z: -1.2, top: 42.5, r: .23, foot: 2.2, spreaders: [[11.6, 2.0, .5], [20.4, 1.8, .45], [28.6, 1.45, .4], [35.6, 1.05, .32]], chain: [2.62, 2.2, -.75], stem: [2.55, -13.1], hang: 41.4, aft: [2.7, 2.0, 14.3], boom: { from: [4.35, -.75], to: [4.45, 11.7], r: .3 }, bag: { big: .34, bare: true, sail: 0x2a2e35 }, hex: 0x1a1d21, genoa: .15, sail: 0x262a30, strip: null,
      sheet: [[.1, 2.32, 10.7], [-.1, 2.32, 10.7]], sheetHex: 0x2b2e33, topping: false,
    },
    hatches: [[.93, 2.5, .5, .5], [-.93, 2.5, .5, .5]], foreHatches: [[0, -7.6, .55, .55], [1.0, -5.36, .5, .5], [-1.0, -5.36, .5, .5], [1.33, -3.28, .5, .5], [-1.33, -3.28, .5, .5], [1.58, -1.22, .5, .5], [-1.58, -1.22, .5, .5]],
    cleats: [-11.6, 4.6, 13.6], windlass: [.0, -9.5], anchor: { at: [0, 1.95, -14.3], s: 1.5 }, fenders: [[12], [8.6], [3.9], [-.6], [-4.4]], fender: { r: .2, long: 1.05, sock: 0x1c2126 },
    letters: [{ stern: 1.15, w: 3.0 }], ink: 0xd8dadb,
    after(b, h, { deckY }) {
      sprit(b, -13.72, -15.68, 2.5, .3); const y = deckY(11.5);
      const rim = [[1.62, 10.72], [1.95, 11.2], [2.0, 12.3]]; face(b, 'gel', rim.map(([x, z]) => [[x + .16, y, z], [x + .1, y + .34, z], [x - .06, y + .36, z], [x - .12, y, z]]), 0xdedcd4, [0, 1, 0], true); face(b, 'gel', [[[-1.75, y, 10.58], [1.75, y, 10.58]], [[-1.7, y + .36, 10.66], [1.7, y + .36, 10.66]], [[-1.6, y + .36, 10.84], [1.6, y + .36, 10.84]], [[-1.55, y, 10.9], [1.55, y, 10.9]]], 0xdedcd4, [0, 1, 0]);
      b.near('pane', () => [box(.72, .03, 1.0, 0x1b2024, -.32, y + .03, 11.5), ...[-1.1, .55].map(x => box(.85, .22, .02, 0x1b2024, x, y + .2, 10.915))]);
      for (const s of [-1, 1]) { wheel(b, [s * 1.5, y + 1.0, 12.95], .74, { spokes: 5 }); b.add('gel', b.far ? box(.5, .9, .5, 0x3a3e43, s * 1.55, y + .45, 12.5) : [pad(.34, .12, 1.05, 0x24272b, s * 1.5, y + .02, 12.5, { soft: .04 }), rod([s * 1.5, y + .05, 12.15], [s * 1.5, y + 1.02, 12.85], .075, 0x24272b, .06, 8), pad(.8, .07, .34, 0x9a9da0, s * 1.62, y + .98, 12.42, { soft: .03 })]); b.near('pane', () => box(.34, .02, .24, 0x0b0d0f, s * 1.5, y + 1.055, 12.42));
        for (const [x, z, k] of [[2.55, 11.6, 2.2], [2.6, 13.9, 1.7], [.85, -.7, 1.6], [.5, .05, 1.5]]) { b.near('gel', () => cyl(.24, .27, .2, 0xc9c8c2, b.close ? 18 : 9, s * x, deckY(z) + .1, z)); winch(b, [s * x, deckY(z) + .2, z], k, { rope: 0x2b2e33 }); } hank(b, [s * 2.55, deckY(11.6) + .55, 11.85], 0x23262b, { long: .5, wide: .16 }); }
      b.near('gel', () => [pad(1.25, .1, .9, 0xc9b79a, 0, y, 13.6, { soft: .03 }), lathe([[0, 0], [.18, .03], [.2, .22], [.16, .4], [0, .46]], WHITE, 14, 2.05, deckY(14.4) + .2, 14.45)]); ensign(b, [2.9, deckY(14.9), 14.95], { kind: 'spain', long: 1.35, staff: 2.3, lean: .22 }); b.near('gel', () => mirror(pipe([[1.55, h.sheerZ(-.3) + .0, -.2], [2.75, h.sheerZ(-.3) + .0, -.45]], .03, BLACK, 4)));
    },
  });
}
