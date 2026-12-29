import { planing, toplights, bathing, bowrail, openings, bars, ribbon, tier, sunpad, seat, table, mirror, rod, box, pad, pipe, BLACK, GLASS } from '../port/boats/maker_fly.js';
import { bench, block, column } from '../port/boats/maker_kit.js';
import { plan } from '../port/boats/house.js';
import { ensign, hatch, helmseat, wheel } from '../port/boats/outfit.js';

const L = 16.02, B = 4.12, FLOOR = 1.15, CREAM = 0xd9d8d3, TRIM = 0x20252b;
export const meta = {
  id: 'yacht_hardtop_16', name: 'Sports yacht, 16 m',
  about: 'Low, fast and thirsty: at full speed a boat of this kind burns more than two hundred litres in an hour.',
  kind: 'boat', tints: ['#f3f3f0', '#152238', '#f3f3f0', '#f3f3f0', '#14181d', '#8f979c'],
  hull: { length: L, beam: B, draught: 1.1, height: 5.98, deck: 0.5, stern: [0, 0.5, 7.96], cleats: [[-1.69, 1.78, 4.5], [1.69, 1.78, 4.5], [-0.8, 1.91, -6.76], [0.8, 1.91, -6.76]], fenders: [[-2.06, 2.47, 2.6], [2.06, 2.47, 2.6], [-2.08, 2.49, 0], [2.08, 2.49, 0], [-2, 2.45, -2.8], [2, 2.45, -2.8]] },
};
const FORM = { z0: -7.75, z1: 6.9, beam: B, bow: [[-1, 3], [0, 2.05], [.09, 1.87], [1.03, .78], [1.86, 0]], aft: 0, fore: .42, full: 2.1, deck: { widest: .5, entry: 2.2, blunt: 1.75, stern: .93 }, water: { widest: .7, entry: 1.5, stern: .94 }, flare: [[0, 1.6], [.35, 1.1], [.7, .7]], narrow: .88 };
export function build(k, detail) {
  return planing(detail, {
    meta, length: L,
    hull: { form: FORM, waist: 1.5, keep: [2, 5, 7, 9, 11, 13], sheer: [[-7.75, 1.86], [-7.02, 2], [-5.87, 2.17], [-4.14, 2.32], [-2.42, 2.43], [-0.11, 2.47], [2.31, 2.45], [3.17, 2.26], [3.92, 1.98], [4.5, 1.76], [4.84, 1.53], [5.3, 1.14], [5.59, 0.88], [5.71, 0.55], [6.8, 0.51]], boot: [.0, .03], bootHex: BLACK, transom: .1, chrome: { line: [[-7.66, 1.82], [-5.3, 1.8], [-2.99, 1.76], [0.46, 1.65], [3.57, 1.47], [5.13, 1.39]], from: -7.6, to: 5.1, r: [.028, .04], hex: 0xa9adb0 } },
    decks: [{ to: 1.2, follow: .1, slot: 'gel' }, { from: 1.1, to: 3.0, y: 1.6, slot: 'gel' }, { from: 2.9, to: 6.0, y: FLOOR, thick: .28 }],
    house: { side: [[-3.2, 1.36], [-1.2, 1.55], [1, 1.6], [3.9, 1.55]], base: 2.45, tumble: .22,
      glass: { low: [[-2.79, 2.53], [-1.26, 2.52], [0.46, 2.52], [2.48, 2.51]], high: [[-2.79, 2.55], [-1.5, 3.29], [-0.69, 3.35], [0.18, 3.35], [1.04, 3.24], [1.9, 2.96], [2.48, 2.52]] },
      plates: [{ low: [[-2.91, 2.53], [-2.79, 2.55], [-1.5, 3.29], [-0.69, 3.35], [0.18, 3.35], [1.04, 3.24], [1.9, 2.96], [2.48, 2.52], [2.59, 2.51]], high: [[-2.91, 2.54], [-1.47, 3.38], [-0.69, 3.43], [0.18, 3.43], [1.1, 3.33], [2.02, 3.04], [2.59, 2.52]], hex: TRIM, off: .03, n: 26, far: 6 }, { low: [[-2.79, 2.49], [2.48, 2.47]], high: [[-2.79, 2.55], [2.48, 2.52]], hex: TRIM, off: .02, far: 1 }] },
    screen: { foot: { front: -2.95, back: 2, half: 1.4, nose: .75, square: 2.7 }, head: { front: -1.54, back: 2, half: 1.26, nose: .5, square: 2.7 }, y0: 2.52, y1: 3.39 },
    extras(b, { h, side, W }) {
      bars(b, side, [-0.05, -0.98], 2.52, 3.33, { wide: .05, hex: TRIM });
      // coachroof with sun bed and hatch
      tier(b, { front: -6.56, back: 0, half: 1.5, nose: 2.8, square: 2.2 }, [[0, 1.95], [.05, [[-6.56, 2.13], [-4.72, 2.35], [-2.99, 2.49]]], [.14, [[-6.56, 2.15], [-4.72, 2.42], [-2.99, 2.55]]]], { hex: W, top: { hex: W }, under: false }); sunpad(b, [0, 2.44, -4.29], 1.95, 2.0, { hex: CREAM, high: .13, parts: 2 }); hatch(b, [0, 2.24, -5.53], .55, .5, .07);
      // roof: white shell with a dark glass panel, blades that sweep down behind the windows
      const LOW = [[-1.56, 3.34], [-1.26, 3.38], [-0.69, 3.42], [0.18, 3.42], [1.04, 3.33], [1.73, 3.25], [2.42, 3.35], [3, 3.53], [3.56, 3.64]], TOP = [[-1.56, 3.39], [-0.98, 3.51], [-0.11, 3.67], [1.04, 3.79], [2.19, 3.83], [3.56, 3.77]], shape = { front: -1.56, back: 3.56, half: 1.42, aft: 1.36, nose: .55, square: 3, corner: .55, tail: .35 };
      tier(b, shape, [[.3, LOW], [.02, LOW, true], [0, LOW.map(([z, y]) => [z, y + .06])], [.14, TOP.map(([z, y]) => [z, y - .06])], [.3, TOP]], { hex: W, top: { hex: W }, under: { hex: 0xd6d7d6 }, lights: .9 }); tier(b, { front: -1.21, back: 2.02, half: 1.0, nose: .3, square: 5, corner: .1 }, [[0, TOP.map(([z, y]) => [z, y + .02])]], { under: false, top: { slot: 'pane', hex: 0x1b1f23 } });
      ribbon(b, side, { z0: 2.13, z1: 3.63, low: [[2.13, 2.48], [3.17, 2.26], [3.63, 2.18]], high: [[2.13, 2.97], [2.54, 2.75], [3, 2.49], [3.63, 2.2]], thick: .08, hex: TRIM, off: .02, n: b.far ? 3 : 10 });
      toplights(b, [0, 3.8, 3.14], { radar: 0, high: 1.0, aerials: [[.9, .2, 2.2], [-.9, .2, 2.2]] }); column(b, [[3.8, 2.85, .2, .2], [3.86, 2.85, .31, .31], [4.0, 2.85, .3, .3], [4.06, 2.85, .2, .2]], { square: 2, hex: W });
      // saloon door, cockpit
      b.near('pane', () => box(2.5, 2.05, .04, GLASS, 0, FLOOR + 1.05, 2.98)); b.near('gel', () => [-1.25, -.42, .42, 1.25].map(x => box(.05, 2.1, .06, TRIM, x, FLOOR + 1.05, 3.0))); b.near('gel', () => pad(.7, .75, 1.1, W, .95, FLOOR, 3.75, { soft: .08 })); seat(b, [-1.0, FLOOR, 3.85], 1.1, .65, { turn: -Math.PI / 2, hex: CREAM });
      if (!b.far) bench(b, plan({ front: 4.6, back: 6.35, half: 1.3, nose: .1, square: 20, corner: .7 }), FLOOR, .42, 1, { hex: CREAM, deep: .6, inset: 0 }); table(b, [0, FLOOR, 5.25], .75, 1.1, { turn: Math.PI / 2 }); b.near('gel', () => pad(.95, .8, .5, TRIM, .55, 1.7, -.6, { soft: .08 })); wheel(b, [.55, 2.5, -.25], .19); for (const x of [.25, .85]) helmseat(b, [x, 1.7, .55], 0x33373c, .5);
      // long arrow window, intake with its fold
      ribbon(b, h, { z0: -6.74, z1: 2.02, low: [[-6.74, 1.58], [-6.22, 1.37], [-5.3, 1.27], [-4.14, 1.2], [-2.19, 1.02], [-1.5, 0.86], [-0.92, 0.63], [-0.46, 0.56], [0.46, 0.62], [1.5, 0.88], [2.02, 1.03]], high: [[-6.74, 1.59], [-4.14, 1.52], [-1.26, 1.43], [1.15, 1.32], [1.62, 1.2], [2.02, 1.04]], inside: false, off: .018, slot: 'pane', hex: 0x111417, n: b.far ? 6 : 30 }); openings(b, h, [[1.21, 1.04, .26, .26]], { slot: 'chrome', hex: 0x34383c, small: .9, off: .026 });
      ribbon(b, h, { z0: -1.21, z1: 4.16, low: [[-1.21, 2.17], [1.04, 2.09], [2.19, 1.94], [2.71, 1.72], [3.34, 1.59], [4.16, 1.55]], high: [[-1.21, 2.18], [1.62, 2.15], [2.77, 2.06], [3.57, 1.84], [4.16, 1.56]], inside: false, off: .02, hex: TRIM, n: b.far ? 3 : 18 }); ribbon(b, h, { z0: 0.87, z1: 2.65, low: [[0.87, 2.04], [1.62, 1.82], [2.65, 1.71]], high: [[0.87, 2.06], [2.02, 1.99], [2.65, 1.72]], inside: false, off: .03, slot: 'hull', hex: 0xffffff, n: b.far ? 2 : 8 });
      ribbon(b, h, { z0: -6.62, z1: 5.48, low: [[-6.97, 1.01], [-4.72, 0.61], [-2.42, 0.32], [-0.11, 0.17], [2.77, 0.09], [5.48, 0.06]], high: [[-6.97, 1.08], [-4.72, 0.69], [-2.42, 0.4], [-0.11, 0.25], [2.77, 0.16], [5.48, 0.12]], inside: false, off: .012, hex: BLACK, n: b.far ? 6 : 26 }); openings(b, h, [[2.03, 1.42, .06, .06], [-2.17, 1.6, .06, .06], [-4.71, 1.65, .06, .06]], { slot: 'chrome', hex: 0x55595c, small: 9 });
      bowrail(b, h, [[-8.47, 2.86], [-6.45, 2.93], [-4.14, 2.97], [-1.84, 2.96], [-0.11, 2.89], [1.9, 2.68], [3.34, 2.4], [4.96, 1.99]], { mid: -2.7 }); b.add('gel', rod([0, 1.95, -7.6], [0, 1.82, -8.15], .05, 0xc9cdd0, .03, b.far ? 3 : 6)); b.near('metal', () => mirror(rod([0, 1.74, -8.13], [.17, 1.76, -7.83], .035, 0xb4b8ba, .012, 5)));
      bathing(b, h, { platform: { front: 6.6, back: 8.01, half: 1.98, aft: 1.7, nose: .1, square: 20, corner: .5 }, y: .5, thick: .3, step: FLOOR, stairsAt: { x: 1.55, z: 6.85, w: .55, run: .8 }, gateAt: { half: 1.2, z0: 6.95, y1: 1.75, z1: 6.25, bow: .16 }, wings: 4.4, title: 'ESTEL', font: 'italic 700 78px Cabin, sans-serif', size: .85 });
      block(b, [[5.3, 0.51], [5.3, 1.75], [6.05, 1.75], [6.4, 1.43], [6.66, 1], [6.8, 0.51]], 1.84, 1.93, { hex: W, soft: .03 }); b.near('gel', () => box(1.7, .12, .35, TRIM, 0, 1.68, 6.42)); b.near('chrome', () => mirror(pipe([[1.86, 1.95, 4.55], [1.86, 1.5, 5.13], [1.86, 1.0, 5.65]], .016, 0xd3d7da, 6))); ensign(b, [.9, 1.75, 6.4], { kind: 'red', long: .7, staff: .9, lean: .35 });
    },
  });
}
