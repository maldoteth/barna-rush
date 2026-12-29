import { mirror, box, rod, lathe, ball } from '../../kit.js';
import { mix, sheet, pipe } from './lines.js';
import { strake } from './hull.js';
import { pad } from './boat.js';
import { yacht, netting } from './club_sail.js';
import { ladder, STEEL, WHITE, BLACK } from './club_gear.js';
import { clutter } from './club_oceanis.js';

/** The upper end of a sail cover, laced round the mast from height y0 to y1. */
function collar(b, lean, y0, y1, r, slot = 'canvas') { const n = b.far ? 4 : 10, ring = (y, k) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * r * k, y, lean(y) + Math.sin(a) * r * k * 1.3 + r * .25 * k]; }); b.add(slot, sheet([ring(y0, 1.35), ring(mix(y0, y1, .3), 1.25), ring(mix(y0, y1, .7), .98), ring(y1, .92), ring(y1 + .02, .7)], 0xffffff, true, true)); b.fine('cloth', () => Array.from({ length: 7 }, (_, i) => rod([-.02, mix(y0, y1, i / 7), lean(y0) - r * 1.12], [.02, mix(y0, y1, (i + .5) / 7), lean(y0) - r * 1.12], .004, 0xe8e4d6, .004, 3))); }

/** A toe rail of aluminium with its row of slots, as yachts of the seventies wear it. */
function slotted(b, h) { strake(b, h, { t0: .02, t1: .99, y: t => h.sheerTrue(t) + .02, r: [.006, .05], slot: 'metal', hex: 0xb9bfc2 }); b.fine('gel', () => mirror(Array.from({ length: 74 }, (_, i) => { const t = .04 + i * .0127, y = h.sheerTrue(t) + .02, p = h.at(t, y); return box(.004, .02, .055, 0x3c4144, p[0] + .0085, y, p[2]); }))); }

/**
 * Puma 34, designed by Holman & Pye and built by Inerga/Nao-Glass in Spain from 1973, a favourite of the clubs of this coast. Lines from the drawing on sailboatdata.com, 132.1 dots to the metre;
 * portlights, netting, toe rail, steel wheel and washboards from photographs of two boats.
 */
export function puma34(detail, { length: L, second = false }) {
  return yacht(detail, {
    length: L, toe: .02,
    hull: {
      z0: -3.72, z1: 4.33, bow: [[-.4, .6], [0, 0], [.6, -.73], [1.23, -1.415]], aft: [[0, 0], [.2, .33], [.42, .83], [.99, .565]], sheer: [[-5.13, 1.235], [-2.86, 1.12], [-.59, 1.014], [.92, .977], [2.43, .962], [4.9, .99]],
      deck: [[-5.13, .03], [-3.62, .5], [-3.32, .61], [-2.48, .893], [-1.54, 1.2], [-.59, 1.46], [.16, 1.62], [.92, 1.673], [1.68, 1.635], [2.43, 1.506], [3.19, 1.325], [3.95, 1.105], [4.9, .8]],
      water: [[-3.72, .02], [-3, .27], [-2, .68], [-.6, 1.2], [.9, 1.4], [2, 1.2], [3.2, .72], [4.33, .1]], round: [[-5, 0], [-2, .03], [1, .07], [4.9, .06]], flare: [[-5, 1.1], [0, .8], [4.9, .62]], depth: .5, stem: .03,
    },
    stripes: [[.05, .13, second ? 0x7a1f24 : 0x22406b]], bottom: second ? 0x23303c : 0x6a221d, side: second ? 0xe9e2cd : 0xf0efea, cove: { y: .13, high: .028, t0: .16, t1: .93, hex: second ? 0x7a1f24 : 0x23272b },
    railSlot: 'metal', railHex: 0xb9bfc2, rail: .012, stern: { bulge: .1, bottom: .05 },
    roof: {
      front: -3.05, back: 2.12, base: [[-3.05, .3], [-2.7, .48], [-2.1, .64], [-1.58, .77], [-.5, .98], [.5, 1.07], [2.12, 1.06]], top: [[-3.05, .26], [-2.1, .54], [-1.58, .66], [-.5, .87], [.5, .95], [2.12, .95]],
      high: [[-3.05, 1.14], [-2.5, 1.22], [-1.9, 1.29], [-1.3, 1.34], [2.12, 1.38]], camber: [[-3.05, .01], [-2, .04], [0, .08], [2.12, .08]], soft: .055,
      glass: [{ z0: .35, z1: 1.72, low: 1.11, high: 1.27, lean: .04, edge: 0xb9bfc2 }, { z0: -.55, z1: -.12, low: [[-.6, 1.14], [0, 1.125]], high: 1.26, lean: .03, edge: 0xb9bfc2 }, { z0: -1.3, z1: -.88, low: [[-1.3, 1.165], [-.9, 1.15]], high: [[-1.3, 1.25], [-.9, 1.26]], lean: .03, edge: 0xb9bfc2 }],
    },
    cockpit: {
      front: 2.3, rake: .2, back: 4.22, end: 4.24, closed: true, sole: .42, wide: .74, teak: false, seat: .82, out: [[2.1, 1.05], [3.2, .98], [4.22, .84]], edge: [[2.1, .99], [3.2, .92], [4.22, .78]], in: [[2.1, .87], [3.2, .82], [4.22, .7]], top: [[2.1, 1.3], [2.5, 1.14], [4.22, 1.09]], knee: [[2.1, .33], [4.22, .3]],
      door: { w: .6, sill: .42, boards: true }, dials: [[-.55, 1.2, .1], [.62, 1.2, .1]], garage: 1.2, wheels: [[0, 3.72, .47]], hub: .86, wheel: { rim: STEEL }, pod: { w: .2, plotter: false },
    },
    rails: { posts: [2.2, .54, -1.12, -2.83], pulpit: [-4.05, -4.72], pushpit: [4.2, 4.78], closed: -5.32, h: .6, inner: .35 },
    rig: {
      z: -.593, top: 14.1, r: .082, spreaders: [[7.7, 1.12, .02]], chain: [1.47, 1.02, -.56], lower: [1.45, 1.02, .02], stem: [1.27, -5.02], hang: 13.95, aft: [.42, 1.02, 4.8], boom: { from: [2.24, -.46], to: [2.3, 2.93], r: .06 }, bag: { big: .27 }, genoa: .085, salt: 2, rake: .006, stripSlot: 'canvas',
      sheet: [[.05, .62, 2.62], [-.05, .62, 2.62]], sheetAt: .06,
    },
    hatches: [[0, -1.85, .52, .52, false], [0, -.02, .5, .42, false]], cleats: [-4.3, .4, 4.45], winches: [[.62, 1.95, .8, 0xe8e4d6], [.87, 3.0, 1.05, 0xe8e4d6]], bright: true, clutches: [[.5, 1.55, 3]], lead: .36, hanks: [[.62, 2.05, .4, 0xe8e4d6], [-.62, 2.05, .36, 0xe8e4d6]], handrails: [], windlass: [0, -4.15],
    anchor: { at: [0, 1.3, -5.12], s: .8 }, hood: { z0: 1.0, z1: 2.3, high: .66, half: .92, up: !second }, awning: second ? undefined : { z0: 2.55, z1: 4.3, y: 2.12, half: .9, stand: 3.6, up: false }, fenders: [[2.5], [.75], [-.9]], fender: { r: .105, long: .56, hex: 0xe9e7df, sock: second ? 0x24375a : undefined },
    letters: [{ stern: .74, w: .9 }, { side: 1, z: -3.4, y: .84, w: .52, number: true }, { side: -1, z: -3.4, y: .84, w: .52, number: true }], ink: 0x22406b,
    after(b, h, { roof, rigged, deckY }) {
      slotted(b, h); collar(b, rigged.lean, 2.24, 3.35, .13); b.near('timber', () => mirror(pipe([1.6, .4, -.9].map(z => { const p = roof.at(.78, z); return [p[0], p[1] + .025, z]; }), .018, 0x7a5330, 4)));
      if (second) { b.near('timber', () => pad(.5, .03, .4, 0x7a5330, 0, 1.0, 4.5, { soft: .01 })); } else { { const y = roof.at(0, -1.05)[1]; b.near('gel', () => [pad(.72, .16, .48, WHITE, 0, y, -1.05, { soft: .05 }), pad(.72, .15, .48, 0xe6e5df, 0, y + .165, -1.05, { soft: .06 })]); b.near('cloth', () => [-.2, .2].map(x => pipe([[x, y, -1.31], [x, y + .325, -1.3], [x, y + .325, -.8], [x, y, -.79]], .012, 0x2f5fa8, 4))); } netting(b, { edge: z => [h.edge(z) - .05, deckY(z), z] }, -3.9, 4.1); }
      b.near('gel', () => mirror(lathe([[.05, 0], [.05, .1], [.09, .17], [.09, .22], [0, .23]], WHITE, 8, .42, roof.at(.42, .75)[1] - .02, .75))); ladder(b, [.4, .42, 5.2], { h: .85, lean: -.3, w: .3 });
    },
    dice: (b, h, { deckY, edge }) => clutter(b, { deckY, edge, stern: 4.72, rail: .82, fore: [0, -3.55], gate: [1.2, 1.9], bucket: [1.22, 1.9], top: .6, sup: 2.8, flags: ['spain', 'spain', 'france', 'netherlands'] }),
  });
}

/** Beneteau First 40.7 (Bruce Farr, 1998), from the sail plan and photographs of the maker's brochure: 90.5 dots to the metre on the plan. The topsides take the colour of the copy. */
export function first407(detail, { length: L, second = false }) {
  return yacht(detail, {
    length: L, hullSlot: 'hull', side: 0xffffff, sternSlot: 'hull', sternHex: 0xffffff,
    hull: {
      z0: -5.55, z1: 6.085, bow: [[0, 0], [1.24, -.3]], aft: [[0, -.4], [.2, 0], [1.08, -.645]], sheer: [[-5.85, 1.25], [-4.45, 1.195], [-1.13, 1.12], [2.18, 1.08], [5.44, 1.08]],
      deck: [[-5.85, .04], [-5, .42], [-4, .84], [-2.5, 1.4], [-1, 1.78], [.3, 1.89], [1.5, 1.87], [3, 1.76], [4.5, 1.52], [5.44, 1.28]], water: [[-5.55, .02], [-4, .42], [-2.5, .9], [-1, 1.3], [.5, 1.5], [2, 1.46], [4, 1.12], [5.7, .5]],
      round: [[-5.8, 0], [-3, .02], [1, .07], [5.4, .09]], flare: [[-5.8, 1.1], [-2, .85], [5.4, .6]], depth: .5,
    },
    stripes: [[.05, .1, 0x1b2f4a]], bottom: 0x24364c, cove: { y: .15, high: .022, t0: .05, t1: .94, hex: 0xc3c8ca }, railSlot: 'timber', railHex: 0xa97a4a, rail: .024, stern: { bulge: .08, bottom: .07 },
    windows: [{ z0: -.7, z1: -.05, low: .9, high: .945, round: .022 }],
    roof: {
      front: -3.05, back: 2.2, base: [[-3.05, .42], [-2.6, .62], [-1.8, .8], [-.7, .98], [.6, 1.1], [2.2, 1.12]], top: [[-3.05, .34], [-2.6, .5], [-1.8, .68], [-.7, .85], [.6, .97], [2.2, 1.0]],
      high: [[-3.05, 1.17], [-2.6, 1.23], [-1.8, 1.37], [-1.1, 1.49], [0, 1.555], [2.2, 1.58]], camber: [[-3.05, .01], [-1.8, .06], [-1, .09], [2.2, .1]], soft: .08,
      glass: [[1.8, 2.1], [1.2, 1.52], [.22, .8], [-.7, -.1]].map(([z0, z1]) => ({ z0, z1, low: 1.345, high: 1.462, lean: .015 })),
    },
    cockpit: {
      front: 2.36, rake: .14, back: 4.05, end: 5.02, closed: true, sole: .4, wide: 1.12, wideAft: 1.02, seat: .84, out: [[2.2, 1.12], [3.2, 1.2], [4.05, 1.16]], edge: [[2.2, 1.03], [3.2, 1.11], [4.05, 1.07]], in: [[2.2, .86], [4.05, .84]], top: [[2.2, 1.46], [2.7, 1.32], [3.4, 1.27], [4.05, 1.2]], knee: [[2.2, .42], [4.05, .42]],
      door: { w: .62, sill: .36, boards: second }, dials: [[.62, 1.38, .11], [.76, 1.38, .11], [-.62, 1.38, .11]], garage: 1.3, wheels: [[0, 4.55, .8]], hub: .98, pod: { w: .26, plotter: false }, covers: undefined,
    },
    rails: { posts: [2.57, .47, -1.63, -3.78], pulpit: [-4.95, -5.55], pushpit: [4.55, 5.36], closed: -6.02, h: .6, inner: .62 },
    rig: {
      z: -1.26, top: 17.7, r: .09, spreaders: [[6.85, 1.12, .3], [12.2, .84, .24]], chain: [1.62, 1.16, -.95], lower: [1.58, 1.16, -.9], stem: [1.3, -5.7], hang: 16.85, aft: [.95, 1.1, 5.32], boom: { from: [2.42, -1.08], to: [2.5, 4.1], r: .08 }, bag: { big: .3, bare: second }, hex: 0xbfc4c7, genoa: .08, salt: second ? 1 : 3,
      sheet: [[.06, .92, 3.98], [-.06, .92, 3.98]], sheetAt: .0,
    },
    hatches: [[.34, -1.95, .24, .3], [-.34, -1.95, .24, .3], [0, .1, .42, .42]], foreHatches: [[0, -3.7, .54, .54, false]], cleats: [-4.6, 5.0], winches: [[.72, 2.0, 1, 0x2f5fa8], [.98, 3.3, 1.25, 0xb3242c], [.98, 3.85, 1.05, 0xe8e4d6]], clutches: [[.66, 1.45, 5]], lead: .46, hanks: [[.72, 2.1, .42, 0x2f7a4a], [-.72, 2.1, .42, 0x9fb0b5]], handrails: [[.8, -.2, 1.0]], windlass: [0, -4.65],
    tracks: [[1.36, -.4, 1.4]], anchor: { at: [0, 1.29, -5.86], s: .8 }, hood: second ? undefined : { z0: 1.05, z1: 2.35, high: .68 }, fenders: [[3.6], [1.2], [-1.3]], fender: { sock: second ? undefined : 0x1f2c44 },
    letters: [{ stern: .74, w: 1.35 }, { side: 1, z: -4.6, y: .86, w: .6, number: true }, { side: -1, z: -4.6, y: .86, w: .6, number: true }], ink: 0x3b4046, flag: undefined,
    after(b, h) {
      strake(b, h, { t0: .07, t1: .86, y: .215, r: [.004, .055], slot: 'gel', hex: 0x24282c }); ladder(b, [.5, .24, 6.08], { h: 1.0, lean: -.72, w: .34 });
      b.near('teak', () => box(1.05, .015, .3, 0x9a7c58, 0, 1.075, 5.2)); b.near('gel', () => pad(.95, .34, .34, WHITE, 0, .4, 4.02, { soft: .05 })); b.near('gel', () => box(1.7, .035, .05, BLACK, 0, .9, 3.98)); b.fine('gel', () => mirror(ball(.045, 0xe4e4de, 1.02, .92, 5.62)));
      if (second) b.add('gel', pipe([[.75, 1.24, -4.3], [.72, 1.27, -.9]], .05, 0xbfc4c7, b.far ? 3 : 8, true));
    },
    dice: (b, h, { deckY, edge }) => clutter(b, { deckY, edge, stern: 5.3, rail: 1.24, fore: [0, -4.35], gate: [1.6, 2.35], bucket: [1.45, 2.0], top: .6, flags: ['spain', 'france', 'italy', 'netherlands'] }),
  });
}
