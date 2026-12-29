import { mirror, box, rod } from '../../kit.js';
import { pipe, sheet } from './lines.js';
import { pad } from './boat.js';
import { yacht } from './club_sail.js';
import { face } from './club_hull.js';
import { STEEL, WHITE, set } from './club_gear.js';
import { bicycle, board, buoy, cable, cleaning, crate, barbecue, flag, hose, ropes, solar, spare, towels, upturned } from './club_clutter.js';

/** The short bowsprit of the Oceanis and Sun Odyssey range, with the anchor in its roller: from the stem at z0 to its tip at z1, top at y. */
export function sprit(b, z0, z1, y, w = .19) {
  const rows = [[z0 + .75, w * 1.5, .16], [z0 + .1, w, .3], [(z0 + z1) / 2, w * .62, .2], [z1, w * .42, .1]].map(([z, half, deep]) => [[half, y, z], [half, y - .03, z], [half * .7, y - deep, z], [0, y - deep, z]]);
  face(b, 'gel', rows, WHITE, [1, 0, 0], true); face(b, 'gel', rows.map(r => [[0, r[0][1], r[0][2]], r[0]]), WHITE, [0, 1, 0], true); const e = rows.at(-1); face(b, 'gel', [[[-e[0][0], y, z1], [e[0][0], y, z1]], [[-e[2][0], e[2][1], z1], [e[2][0], e[2][1], z1]]], WHITE, [0, 0, -1]);
  b.fine('chrome', () => [rod([0, y - .1, z1 + .06], [0, .62, z0 + .01], .007, STEEL, .007, 6), set(box(.05, .03, .1, STEEL), { at: [0, y + .015, z1 + .05] })]);
}

/** Beneteau Oceanis 40.1 (Marc Lombard, Nauta Design, 2020), measured from the maker's profile and deck plan: 121.2 dots to the metre. */
export function oceanis40(detail, { length: L, second = false }) {
  return yacht(detail, {
    length: L,
    hull: {
      z0: -5.68, z1: 6.4, aft: [[0, 0], [1.3, -.2]], sheer: [[-5.68, 1.56], [-2.61, 1.485], [.08, 1.378], [4.04, 1.32], [6.2, 1.295]],
      deck: [[-5.68, .05], [-5.03, .34], [-4.21, .67], [-3.38, .98], [-2.56, 1.24], [-1.73, 1.47], [-.91, 1.66], [.08, 1.85], [1.57, 2.0], [2.8, 2.07], [4.04, 2.09], [5.6, 2.02], [6.2, 1.96]],
      water: [[-5.68, .02], [-4.2, .38], [-2.5, .92], [0, 1.52], [2, 1.66], [4, 1.52], [6.3, 1.12]], depth: .62, rise: .7,
      chine: { y: [[-5.6, .5], [0, .55], [6.2, .66]], x: [[-5.68, .03], [-5.03, .27], [-4.21, .58], [-2.56, 1.15], [-.91, 1.6], [.08, 1.81], [1.57, 1.97], [4.04, 2.05], [6.2, 1.9]] },
    },
    stripes: [[.13, .22, 0xf3f3f0], [.22, .29, 0x55595d]], bottom: 0x2c3238, side: 0xf4f4f1, cove: { y: .12, high: .014, t0: .06, t1: .89, hex: 0x3a3d40 },
    windows: [{ z0: 3.87, z1: 4.7, low: .775, high: .985 }, { z0: -1.06, z1: .72, low: .79, high: 1.005 }, { z0: -4.05, z1: -3.27, low: .8, high: 1.01 }],
    stern: { gap: 1.34, low: 1.02, bulge: .03, bottom: .13 }, toe: .03,
    roof: {
      front: -2.9, back: 3.2, base: [[-2.9, .7], [-2.78, .9], [-2.56, 1.0], [-1.73, 1.2], [-.91, 1.38], [-.08, 1.5], [1.57, 1.63], [3.2, 1.69]], top: [[-2.9, .62], [-2.6, .84], [-1.73, 1.02], [-.08, 1.32], [1.57, 1.45], [3.2, 1.5]],
      high: [[-2.9, 1.49], [-2.7, 1.55], [-1.73, 1.64], [0, 1.7], [1.5, 1.73], [3.2, 1.74]], camber: [[-2.9, .01], [-2.6, .06], [-1.7, .13], [0, .16], [3.2, .13]], soft: .06,
      glass: [{ z0: -1.42, z1: 2.42, lean: .12, low: [[-1.5, 1.525], [0, 1.45], [2.5, 1.385]], high: [[-1.5, 1.59], [0, 1.625], [2.5, 1.63]] }],
    },
    cockpit: {
      front: 3.32, rake: .12, back: 5.49, sole: .78, wide: 1.44, seat: 1.18, out: [[3.2, 1.69], [4.04, 1.73], [5.2, 1.7], [5.49, 1.62]], edge: [[3.2, 1.56], [5.49, 1.5]], in: [[3.2, 1.24], [5.49, 1.27]],
      top: [[3.2, 1.71], [3.7, 1.64], [4.2, 1.57], [5.1, 1.53], [5.49, 1.4]], knee: [[3.2, .4], [3.5, .4], [3.72, .69], [5.49, .78]], door: { w: .66, sill: .32 }, ports: [[.7, 1.2, 1.32, 1.6]], dials: [[.46, 1.5]],
      table: { z0: 4.0, z1: 5.2, w: .62, leaf: .42, h: .68 }, wheels: [[-.94, 5.6], [.94, 5.6]], hub: .84, covers: second ? 0xffffff : undefined,
    },
    cushions: second ? undefined : 0x8b8f92, locker: [-5.0, -4.35],
    rails: { posts: [3.44, -.66, -2.61], gates: [2.06, 1.11], pulpit: [-4.42, -5.26], pushpit: [5.55, 6.12], inner: 1.16 },
    rig: {
      z: -.66, top: 17.95, r: .093, spreaders: [[7.1, 1.18, .42], [12.6, .92, .36]], chain: [1.84, 1.42, .1], stem: [1.7, -5.6], hang: 16.2, aft: [1.62, 1.38, 6.05], boom: { from: [2.75, -.5], to: [3.09, 4.72] }, bag: { big: .33 },
      sheet: [[.1, 1.9, 2.05], [-.1, 1.9, 2.05]], salt: second ? 1 : 0,
    },
    hatches: [[0, .43, .5, .5], [.86, .43, .21, .4], [-.86, .43, .21, .4], [.62, -1.43, .22, .4], [-.62, -1.43, .22, .4]], foreHatches: [[0, -3.15, .5, .5]], cleats: [2.72, 5.72, -4.85], winches: [[.64, 3.02, 1, 0x8f9a9c], [1.4, 5.14, 1.15, 0xb9bec1]], clutches: [[.62, 2.62, 4]], hanks: [[.64, 3.1, .42, 0xc9ccbe], [-.64, 3.1, .4, 0x9fb0b5]],
    handrails: [[1.2, 1.03, 1.73]], jibTrack: [[.75, -.93]], windlass: [.16, -4.2], anchor: { at: [0, 1.38, -6.0], s: .95 },
    hood: { z0: 1.7, z1: 3.3, high: .82, up: !second }, awning: { z0: 3.75, z1: 5.7, y: 2.78, half: 1.5, up: !second, stand: 5.0 }, fenders: [[5.1], [1.6], [-1.7]], fender: { sock: second ? undefined : 0x24375a },
    letters: [{ stern: .74, w: 1.5 }, { side: 1, z: -4.7, y: 1.22, w: .62, number: true }, { side: -1, z: -4.7, y: 1.22, w: .62, number: true }],
    after(b, h) { sprit(b, -5.68, -6.42, 1.575); b.near('gel', () => mirror(pad(.34, .3, .36, WHITE, 1.22, .78, 5.86, { soft: .04 }))); b.fine('teak', () => mirror(box(.3, .012, .32, 0x9a7c58, 1.22, 1.086, 5.86))); },
    dice: (b, h, { deckY, edge }) => clutter(b, { deckY, edge, stern: 6.1, rail: 1.96, fore: [0, -3.75], side: [1.45, .1], gate: [2.9, 3.4], bucket: [1.7, 3.0] }),
  });
}

/** Beneteau Oceanis 30.1 (Pascal Conq, Nauta Design, 2019), from the maker's profile and deck plan: 161.8 dots to the metre. One pair of swept spreaders and no backstay. */
export function oceanis30(detail, { length: L, second = false }) {
  return yacht(detail, {
    length: L,
    hull: {
      z0: -4.23, z1: 4.74, aft: [[0, 0], [1.08, -.12]], sheer: [[-4.23, 1.347], [-1.385, 1.25], [.59, 1.187], [2.29, 1.13], [4.61, 1.075]],
      deck: [[-4.23, .05], [-3.76, .36], [-3.08, .68], [-2.22, .955], [-1.385, 1.14], [-.365, 1.31], [.56, 1.405], [1.43, 1.45], [3.03, 1.495], [4.08, 1.49], [4.61, 1.46]],
      water: [[-4.23, .02], [-3.1, .32], [-1.8, .72], [0, 1.1], [1.6, 1.2], [3, 1.13], [4.7, .86]], depth: .5, rise: .7,
      chine: { y: [[-4.2, .42], [0, .4], [4.6, .46]], x: [[-4.23, .03], [-3.08, .55], [-1.385, 1.03], [.56, 1.33], [3.03, 1.44], [4.61, 1.38]] },
    },
    stripes: [[.1, .185, 0xf3f3f0], [.185, .245, 0x55595d]], bottom: second ? 0x7a2622 : 0x24364c, side: 0xf4f4f1, cove: { y: .13, high: .012, t0: .06, t1: .84, hex: 0x3a3d40 },
    windows: [{ z0: -.92, z1: .22, low: .667, high: .896 }], stern: { gap: .92, low: .93, bulge: .03, bottom: .1 },
    roof: {
      front: -2.37, back: 2.1, base: [[-2.37, .42], [-2.25, .58], [-1.95, .7], [-1.05, .82], [-.365, .92], [.56, 1.02], [1.43, 1.1], [2.1, 1.12]], top: [[-2.37, .36], [-1.95, .58], [-1.05, .7], [.56, .87], [2.1, .97]],
      high: [[-2.37, 1.285], [-2.15, 1.36], [-1.7, 1.45], [-1.05, 1.5], [0, 1.53], [2.1, 1.53]], camber: [[-2.37, .01], [-1.9, .05], [-1.05, .09], [0, .13], [2.1, .15]], soft: .05,
      glass: [{ z0: -1.0, z1: 1.48, lean: .1, low: [[-1.04, 1.29], [0, 1.255], [1.55, 1.2]], high: [[-1.04, 1.4], [-.4, 1.43], [1.55, 1.445]] }],
    },
    cockpit: {
      front: 2.2, rake: .1, back: 4.05, sole: .55, wide: .95, seat: .95, out: [[2.1, 1.12], [3.0, 1.12], [3.8, 1.16], [4.05, 1.1]], edge: [[2.1, 1.03], [4.05, 1.03]], in: [[2.1, .9], [4.05, .93]], top: [[2.1, 1.5], [2.4, 1.38], [3, 1.31], [3.8, 1.27], [4.05, 1.18]], knee: [[2.1, .29], [2.4, .29], [2.52, .47], [4.05, .48]],
      door: { w: .58, sill: .3 }, ports: [[.6, .8, 1.12, 1.4]], dials: [[.42, 1.36, .1], [-.42, 1.36, .1]], garage: 1.42, table: { z0: 2.78, z1: 3.62, w: .5, leaf: .34, h: .62 }, wheels: [[-.63, 4.16, .36], [.63, 4.16, .36]], hub: .78, pod: { w: .24, plotter: false },
    },
    cushions: second ? 0x2c4260 : undefined, locker: [-3.75, -3.1],
    rails: { posts: [2.31, .59, -1.385], pulpit: [-3.08, -3.86], pushpit: [3.81, 4.56], h: .59, inner: .98 },
    rig: {
      z: -.26, top: 13.25, r: .064, spreaders: [[7.5, .98, .42]], chain: [1.37, 1.21, .49], stem: [1.42, -4.15], hang: 12.1, aft: null, boom: { from: [2.53, -.12], to: [2.75, 3.83], r: .066 }, bag: { big: .26 }, genoa: .062, salt: 1, topping: false,
      sheet: [[.08, 1.7, 1.42], [-.08, 1.7, 1.42]], strip: second ? 0xffffff : 0xffffff,
    },
    hatches: [[0, -.8, .5, .5], [0, -1.55, .46, .46]], cleats: [.87, 4.4, -3.55], winches: [[.72, 1.98, .85, 0x2f5fa8], [.98, 3.84, .9, 0xe8e4d6]], clutches: [[.7, 1.6, 3]], lead: .42, hanks: [[-.72, 2.04, .34, 0xb9c4c0], [.72, 2.04, .34, 0xc77a72]], handrails: [[.8, -.3, 1.15]], jibTrack: [[.62, -.52]], windlass: [0, -3.35],
    anchor: { at: [0, 1.2, -4.5], s: .7 }, hood: { z0: .95, z1: 2.18, high: .74, up: !second }, fenders: [[3.2], [.95], [-1.05]], fender: { r: .095, long: .5, sock: second ? 0x6d1f26 : undefined },
    letters: [{ stern: .64, w: 1.15 }, { side: 1, z: -3.35, y: 1.02, w: .5, number: true }, { side: -1, z: -3.35, y: 1.02, w: .5, number: true }],
    after(b) { sprit(b, -4.23, -4.74, 1.36, .14); if (second) b.add('canvas', pad(1.5, .05, 1.1, 0xffffff, 0, .98, 3.05, { soft: .02 })); },
    dice: (b, h, { deckY, edge }) => clutter(b, { deckY, edge, stern: 4.52, rail: 1.4, fore: [0, -2.75], gate: [1.5, 2.1], bucket: [1.28, 2.4], top: .59, sup: 2.9, flags: ['spain', 'spain', 'france', 'netherlands'] }),
  });
}

/** The usual company of a cruising yacht, one of each row to a copy. Places: `stern` z and `rail` half breadth of the pushpit, `fore` [x, z] free deck before the mast, `gate` z from and to of a field of wire, `bucket` [x, z]. */
export function clutter(b, { deckY, edge, stern, rail, fore, gate, bucket, top = .62, flags = ['spain', 'france', 'germany', 'netherlands'], sup = 3.1 }) {
  const y = deckY(stern), up = z => { const p = edge(z); return [p[0] + .02, p[1] + top - .01, z]; }, down = p => [-p[0], p[1], p[2]], f = [fore[0], deckY(fore[1]) + .02, fore[1]];
  if (b.few) return [
    [flag(b, [rail - .35, y + .2, stern], flags[0]), flag(b, [rail - .35, y + .2, stern], flags[2]), []],
    [buoy(b, [-rail + .02, y + .42, stern - .3], Math.PI / 2, 0xe8b21c), spare(b, [-rail + .42, y + .62, stern + .06]), []],
    [[], bicycle([.3, f[1], f[2]], 0x2f7a4a, .2), upturned(f), [], [], []],
    [towels(up(gate[0]), up(gate[1])), [], board([-(edge(gate[0])[0] + .02), deckY(gate[0]) + .42, gate[0]], 0x3aa6a0, { long: sup }), []],
    [hose(b, [rail + .01, y + top, stern - .42], 0x3f8f5a), cable(b, [rail + .01, y + top, stern - .42])],
    [cleaning([bucket[0], deckY(bucket[1]) + .01, bucket[1]]), [], crate([-bucket[0], deckY(bucket[1]) + .01, bucket[1]])],
  ];
  return [
    [flag(b, [rail - .35, y + .2, stern], flags[0]), flag(b, [rail - .35, y + .2, stern], flags[0]), flag(b, [rail - .35, y + .2, stern], flags[1]), flag(b, [rail - .35, y + .2, stern], flags[2]), flag(b, [rail - .35, y + .2, stern], flags[3]), []],
    [buoy(b, [-rail + .02, y + .42, stern - .3], Math.PI / 2, 0xe8b21c), buoy(b, [-rail + .02, y + .42, stern - .3], Math.PI / 2, 0xe9e6dc), spare(b, [-rail + .42, y + .62, stern + .06]), barbecue([-rail - .1, y + .72, stern - .3])],
    [[], bicycle([.42, f[1], f[2]], 0x2f7a4a, .2), upturned(f), [], [bicycle([.3, f[1], f[2] + .1], 0xb3242c, .1), bicycle([-.25, f[1], f[2]], 0x23262b, -.1)], [], [], []],
    [towels(up(gate[0]), up(gate[1])), [], board([-(edge(gate[0])[0] + .02), deckY(gate[0]) + .42, gate[0]], 0x3aa6a0, { long: sup }), towels(down(up(gate[0])), down(up(gate[1])), [0xc7522a, 0x2f5fa8]), []],
    [hose(b, [rail + .01, y + top, stern - .42], 0x3f8f5a), cable(b, [rail + .01, y + top, stern - .42]), ropes(b, [rail + .03, y + top, stern - .4], 0x2f5fa8, { long: .4, turn: Math.PI / 2 }), [hose(b, [rail + .01, y + top, stern - .42], 0x2f5fa8), cable(b, [-rail - .01, y + top, stern - .6], 0x1f2124)]],
    [cleaning([bucket[0], deckY(bucket[1]) + .01, bucket[1]]), [], crate([-bucket[0], deckY(bucket[1]) + .01, bucket[1]]), cleaning([-bucket[0] - .25, deckY(bucket[1]) + .01, bucket[1]], 0xb3242c), []],
  ];
}
export { solar, sheet, pipe };
