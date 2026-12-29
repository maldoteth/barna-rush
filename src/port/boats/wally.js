import { rod, cyl, box, put, torus } from '../../kit.js';
import { mix, sheet, pipe } from './lines.js';
import { loft, post } from './loft.js';
import { shell, deck, bulwark, strake, inlay } from './hull.js';
import { Boat, pad } from './boat.js';
import { wall } from './plating.js';
import { twin, line, block } from './cordage.js';
import { standing, furled, lifelines, tube, spar } from './standing.js';
import { dome, ensign, name, cleat, wheel, sofa } from './outfit.js';

const BLUE = 0x123486, NIGHT = 0x16181c, GLASS = 0x0a0d11, CREAM = 0xe2ddd0, GREY = 0x8d9296, DARK = 0x33363a, FLOOR = 2.62, TERRACE = 2.62, PLATFORM = 1.7;

function shape(far) {
  const z0 = -24.1, z1 = 23.9, t = z => (z - z0) / (z1 - z0), row = p => p.map(([z, x]) => [Math.max(0, Math.min(1, t(z))), x]);
  return loft({ z0, z1, grip: 2.4, count: 44, farCount: 12, breaks: [14, 16.5, 19, 21, 22.5].map(t), stem: .03, depth: 1.1, bilge: 2.1,
    sheer: [[0, 3.72], [t(-5), 3.66], [t(14), 3.6], [t(16.2), 3.46], [t(19), 3.08], [t(21.5), 2.75], [1, 2.42]], bow: [[0, 0], [.8, -.12], [3.7, -.75]], aft: [[0, -3.6], [.5, -1.2], [.95, .7], [1.6, .8], [2.45, 0]],
    levels: [0, .2, .4, .75, 1], breadths: [
      row([[-24.1, .03], [-20, .72], [-16, 1.5], [-12, 2.25], [-8, 2.95], [-3, 3.75], [2, 4.25], [8, 4.4], [14, 4.2], [19, 3.1], [22, 1.5], [23.9, .03]]),
      row([[-24.1, .03], [-20, .85], [-17, 1.62], [-14.9, 2.05], [-11, 2.85], [-7.4, 3.45], [-2.5, 4.2], [.5, 4.52], [8, 4.8], [14, 4.72], [19, 4.1], [22, 2.9], [23.9, .05]]),
      row([[-24.1, .03], [-20, .98], [-17, 1.78], [-13, 2.68], [-8.9, 3.4], [-4, 4.2], [.4, 4.78], [8, 4.95], [14, 4.9], [19, 4.5], [22, 3.75], [23.9, .7]]),
      row([[-24.1, .03], [-20.5, 1.12], [-17, 1.92], [-13, 2.9], [-8.7, 3.72], [-4.5, 4.5], [.4, 5.0], [7.7, 5.08], [14, 5.02], [17.3, 4.9], [20, 4.6], [22, 4.15], [23.9, 3.5]]),
      row([[-24.1, .03], [-21.4, .92], [-19.3, 1.42], [-17, 2.0], [-13, 3.02], [-8.7, 3.84], [-4.5, 4.62], [0, 5.08], [7.7, 5.12], [14, 5.05], [17, 4.92], [20, 4.62], [22, 4.25], [23.9, 3.78]]),
    ] }, far);
}

function hull(b, h) {
  const S = h.sheerTrue, T = (z, y = 2) => h.tAt(z, y);
  shell(b, h, { slot: 'gel', side: BLUE, boot: [.02, .75], bootHex: NIGHT, bottom: 0x1d1c1b, transom: 'none' }); post(b, h, [[-.8, .75, 'gel', NIGHT], [.75, S(0), 'gel', BLUE]]); const margin = b.far ? .5 : .52;
  deck(b, h, { t1: T(-3.5), y: t => S(t) - .24, inset: margin, slot: 'teak', hex: 0xb58755, camber: .08 }); deck(b, h, { t0: T(-3.5), t1: T(20.6), y: FLOOR, inset: margin, slot: 'teak', hex: 0xb58755 });
  bulwark(b, h, { t1: T(-3.5), y: t => S(t) - .28, thick: margin, hex: BLUE, cap: 'gel', capHex: BLUE, capWide: .012, capHigh: .03 }); bulwark(b, h, { t0: T(-3.5), t1: T(20.6), y: FLOOR, thick: margin, hex: BLUE, cap: 'gel', capHex: BLUE, capWide: .012, capHigh: .03 });
  bulwark(b, h, { t0: T(20.6), y: PLATFORM, thick: margin, hex: BLUE, cap: 'gel', capHex: BLUE, capWide: .012, capHigh: .03 }); b.near('gel', () => sheet([[-3.35, 3.35].map(x => [x, FLOOR, -3.5]), [-3.35, 3.35].map(x => [x, 3.42, -3.5])], BLUE));
  strake(b, h, { t0: .004, t1: .995, y: t => S(t) - .2, r: [.012, .012], slot: 'gel', hex: 0x2c55b4 });
  const rim = [2.42, 2.2, 2.0, 1.85, 1.7, 1.55, 1.4, 1.25, 1.1, .98].map(y => h.at(1, y)), keel = [0, .95, rim.at(-1)[2] + .12], outer = [...rim, keel], inner = outer.map(([x, y, z]) => y >= 1.75 ? [Math.max(0, x - .5), y, z + .05] : [Math.min(x, Math.max(0, rim[3][0] - .5) * x / rim[4][0]), PLATFORM, z + .05]);
  b.add('gel', twin(sheet([outer, inner], 0x1a63c4, true))); b.add('teak', twin(sheet([inner.slice(4).map(([x]) => [x * 1.12, PLATFORM + .005, 20.4]), inner.slice(4)], 0xa87546)));
  for (const [z, y, w, tall, chrome] of [[-20.5, 2.72, .72, .26, 1], [.42, 2.72, .72, .28, 1], [7.65, 2.72, .72, .28, 1], [17.3, 2.72, .72, .28, 1], [22.5, 1.95, .66, .26, 1], ...[-17, -14.9, -13.08, -11, -8.95, -7.35, -2.5, -.28, 7.1, 9.15].map(z => [z, 1.36, .78, .3, 0])]) inlay(b, h, { z0: z - w / 2, z1: z + w / 2, low: y - tall / 2, high: y + tall / 2, round: .06, lean: -.55, off: .012, hex: GLASS, frame: b.far ? 0 : chrome ? .055 : .02, frameHex: chrome ? 0xd5d9db : 0x0b1c4a });
  for (const [y, z] of [[2.2, 15.55], [1.88, 15.75], [1.56, 15.95]]) inlay(b, h, { z0: z - .95, z1: z + .95, low: y - .12, high: y + .12, round: .03, lean: -.6, off: .012, hex: GLASS });
  if (!b.far) for (const z of [3.0, 19.2]) for (let i = 0; i < 5; i++) inlay(b, h, { z0: z - .5, z1: z + .5, low: 2.62 + i * .06, high: 2.65 + i * .06, round: 0, off: .008, slot: 'gel', hex: 0x070d1c });
  b.near('gel', () => { const t = T(-1.8, .45), p = h.at(t, .45); return twin([put(torus(.17, .018, 0xe8e8e4), { at: [p[0] + .02, .45, -1.8], rot: [0, Math.PI / 2, 0] }), box(.012, .025, .55, 0xe8e8e4, p[0] + .03, .45, -1.8)]); });
  b.near('pane', () => { const p = h.at(T(21.8, 1.9), 1.9); return twin(put(cyl(.24, .24, .02, 0x05070a, 16, 0, 0, 0, Math.PI / 2), { at: [p[0] - .56, 1.85, 21.8], rot: [0, -Math.PI / 2, 0] })); });
}

/** The glass house and the hard roof above it, with its sunken deck. */
function house(b) {
  const lo = FLOOR, hi = 5.02, side = 3.55, P = [[2.05, .45], [2.75, 1.15], [side, 2.5], [side, 14.3]], p = (i, y) => { const [x, z] = P[i], q = (y - lo) / (hi - lo); return [x - q * (i ? .02 : .1), y, z + q * (i < 2 ? .28 : i === 2 ? .1 : 0)]; };
  const pane = (a, c, n) => { const w = [[a[0], lo, a[2]], [c[0], lo, c[2]], [a[3], hi, a[5]], [c[3], hi, c[5]]]; wall(b, w, { slot: 'pane', hex: GLASS, twice: true }); if (!b.far) for (let i = 1; i < n; i++) { const u = i / n, k = [0, 1, 2].map(j => mix(w[0][j], w[1][j], u)), m = [0, 1, 2].map(j => mix(w[2][j], w[3][j], u)); b.add('gel', twin(rod([k[0] + .008, k[1], k[2]], [m[0] + .008, m[1], m[2]], .012, 0x25292d, .012, 3))); } };
  const col = i => [...p(i, lo), ...p(i, hi)]; for (const [i, n] of [[2, 11], [1, 3], [0, 2]]) pane(col(i + 1), col(i), n); wall(b, [[2.05, lo, .45], [-2.05, lo, .45], [1.95, hi, .73], [-1.95, hi, .73]], { slot: 'pane', hex: GLASS });
  wall(b, [[-side, lo, 14.3], [side, lo, 14.3], [-side, hi, 14.3], [side, hi, 14.3]], { slot: 'pane', hex: GLASS }); if (!b.far) { for (const x of [-2.2, -.75, .75, 2.2]) b.add('gel', rod([x, lo, 14.32], [x, hi, 14.32], .025, 0x2b2f33, .025, 4)); b.add('gel', box(1.35, 2.25, .02, 0x3d454b, -1.5, lo + 1.15, 14.34)); }
  for (const [z, y] of [[4.6, 4.7], [13.2, 4.7]]) for (const s of [-1, 1]) name(b, [s * (side + .02), y, z], 'WALLY', { w: .62, h: .1, turn: s * Math.PI / 2, colour: '#d8dcdf' });
  const E = [[0, 5.12, -.1], [1.3, 5.12, .02], [2.45, 5.12, -.45], [3.72, 5.06, 1.45], [4.08, 5.06, 3.2], [4.18, 5.06, 8], [4.2, 5.08, 13.2], [4.05, 5.1, 15], [3.64, 5.16, 16.55]], C = [[0, 5.42, .75], [1.3, 5.42, .85], [2.35, 5.45, 1.15], [2.95, 5.5, 2.1], [3.2, 5.5, 3.6], [3.35, 5.5, 8], [3.62, 5.5, 13], [3.62, 5.4, 14.0], [3.6, 5.38, 14.2]], under = E.map(([x, y, z]) => [Math.max(0, x - .22), y - .09, z + (x < 2.5 ? .22 : 0)]);
  b.add('gel', twin(sheet([under, E], BLUE, true), sheet([under, E], BLUE)), twin(sheet([E.slice(2), C.slice(2)], BLUE, true), sheet([E.slice(2), C.slice(2)], BLUE)), twin(sheet([C.slice(0, 3), [[0, 5.42, 1.0], [1.3, 5.42, 1.1], [2.25, 5.45, 1.38]]], BLUE, true)), twin(sheet([E.slice(0, 3).map(p => [p[0], p[1] + .01, p[2]]), C.slice(0, 3).map(p => [p[0], p[1] - .02, p[2]])], BLUE, true)), twin(sheet([under.map(p => [p[0] * .8, p[1], p[2] + (p[0] < 2.5 ? .95 : 0)]), under], 0x20242a, false), sheet([under.map(p => [p[0] * .8, p[1], p[2] + (p[0] < 2.5 ? .95 : 0)]), under], 0x20242a, true)));
  b.add('teak', twin(sheet([[[0, 5.15, .05], [1.3, 5.15, .17], [2.25, 5.15, .1]], [[0, 5.43, .7], [1.3, 5.43, .8], [2.3, 5.43, 1.08]]], 0xb58755, true), sheet([[[0, 5.15, .05], [1.3, 5.15, .17], [2.25, 5.15, .1]], [[0, 5.43, .7], [1.3, 5.43, .8], [2.3, 5.43, 1.08]]], 0xb58755)));
  const W = [[2.25, 1.38], [2.85, 2.2], [3.1, 3.6], [3.25, 8], [3.5, 12.95]], D = 4.62; b.add('gel', twin(sheet([C.slice(2, 7), W.map(([x, z]) => [x, 5.5, z])], BLUE, true)), twin(sheet([W.map(([x, z]) => [x, 5.5, z]), W.map(([x, z]) => [x, D, z])], 0x1d2c55, true)), sheet([[-3.5, 3.5].map(x => [x, 5.5, 12.95]), [-3.5, 3.5].map(x => [x, D, 12.95])], 0x1d2c55, true), sheet([[-3.5, 3.5].map(x => [x, 5.5, 12.95]), [-3.5, 3.5].map(x => [x, D, 12.95])], 0x1d2c55), sheet([[-3.6, 3.6].map(x => [x, 5.5, 12.95]), [-3.6, 3.6].map(x => [x, 5.4, 14.1])], BLUE, true)); b.add('teak', twin(sheet([W.map(([, z]) => [0, D, z]), W.map(([x, z]) => [x, D, z])], 0xb58755)), sheet([[-2.2, 2.2].map(x => [x, D, 1.3]), [-2.25, 2.25].map(x => [x, D, 1.4])], 0xb58755, true));
  const back = [[3.6, 14.12, 16.4], [2.4, 14.12, 17.0], [1.2, 14.12, 17.32], [0, 14.12, 17.42]]; b.add('teak', twin(sheet([back.map(([x, z]) => [x, 5.42, z]), back.map(([x, , z]) => [x, 5.42, z])], 0xb58755), sheet([back.map(([x, z]) => [x, 5.42, z]), back.map(([x, , z]) => [x, 5.42, z])], 0xb58755, true))); b.add('gel', twin(sheet([back.map(([x, , z]) => [x, 5.42, z]), back.map(([x, , z]) => [x, 5.28, z])], BLUE)), twin(sheet([back.map(([x, z]) => [x, 5.28, z - .5]), back.map(([x, , z]) => [x, 5.28, z])], 0x2a2521, false), sheet([back.map(([x, z]) => [x, 5.28, z - .5]), back.map(([x, , z]) => [x, 5.28, z])], 0x2a2521, true)));
  if (!b.far) for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.lamp([s * 2.6, 5.27, 14.8 + i * .32], .035);
  roofdeck(b, D);
}

function roofdeck(b, D) {
  const cushion = (x, z, w, d, high, hex = CREAM, y = D, turn = 0) => b.add(b.far ? 'gel' : 'cloth', b.far ? put(box(w, high, d, hex), { at: [x, y + high / 2, z], rot: [0, turn, 0] }) : pad(w, high, d, hex, x, y, z, { soft: Math.min(.07, high * .3), turn }));
  for (const s of [-1, 1]) { cushion(s * 1.15, 1.85, 2.3, .85, .42, CREAM, D, s * -.19); cushion(s * 1.15, 1.42, 2.3, .2, .82, CREAM, D, s * -.19); cushion(s * 2.35, 2.55, .75, 1.0, .42, CREAM, D, s * -.35); if (b.far) continue;
    b.add('gel', pad(.75, .42, .75, GREY, s * .85, D, 2.95, { soft: .04 })); b.near('gel', () => put(pad(1.15, .2, .5, 0x9da2a6, 0, 0, 0, { soft: .05 }), { at: [s * 2.05, D + .95, 3.0], rot: [.45, s * -.2, 0] })); b.near('pane', () => put(box(.5, .02, .3, 0x0b0d0f), { at: [s * 2.05, D + 1.17, 3.0], rot: [.45, s * -.2, 0] })); b.near('gel', () => rod([s * 2.05, D, 2.9], [s * 2.05, D + 1, 3.0], .07, DARK, .09, 8)); wheel(b, [s * 1.75, D + .85, 3.42], .62, { lean: .25, spokes: 3 }); }
  const unit = (x0, x1, z0, z1, high, hex) => b.add('gel', b.far ? box(x1 - x0, high, z1 - z0, hex, (x0 + x1) / 2, D + high / 2, (z0 + z1) / 2) : pad(x1 - x0, high, z1 - z0, hex, (x0 + x1) / 2, D, (z0 + z1) / 2, { soft: .06 })); unit(1.05, 2.7, 3.95, 4.95, .88, GREY); unit(1.05, 1.95, 4.95, 6.0, .88, GREY); unit(-2.5, -.75, 3.95, 4.95, .88, GREY); unit(-1.45, -.7, 4.95, 6.05, .88, GREY);
  b.near('gel', () => [box(.95, .02, 2.9, 0x0d1013, -.15, D + .012, 4.4), ...[-.62, .32].map(x => box(.03, .9, 2.8, 0x1a1d20, x, D + .45, 4.4))]);
  b.add('gel', box(3.75, .06, 1.2, 0x8a8f93, .13, D + .76, 8.05)); b.near('gel', () => [-1.2, 1.4].map(x => box(.12, .72, .7, DARK, x, D + .37, 8.05))); for (const [z, s] of [[7.05, -1], [9.1, 1]]) { b.add('gel', box(4.9, .1, .5, DARK, .1, D + .44, z)); b.add('gel', b.far ? box(4.9, .4, .1, DARK, .1, D + .75, z + s * .26) : pad(4.9, .42, .12, DARK, .1, D + .52, z + s * .28, { soft: .04 })); b.near('gel', () => [-2.25, 0, 2.4].map(x => box(.08, .9, .58, 0x202326, x, D + .45, z + s * .06))); }
  cushion(-.45, 11.55, 4.6, 1.5, .4, 0x3d3b39); b.near('cloth', () => pad(1.3, .1, 1.4, 0x5b5753, -.4, D + .38, 11.55, { soft: .04 })); b.near('gel', () => box(.95, .02, 1.3, 0x0d1013, 3.0, D + .012, 11.5)); b.add('gel', b.far ? null : rod([-3.55, 5.56, 13.3], [3.55, 5.56, 13.3], .045, 0x2f5fc0, .045, 6)); block(b, [-.3, 5.75, 13.3], .3, 0x1a1c1f);
  const R = [[2.95, 5.5, 2.1], [3.2, 5.5, 3.6], [3.3, 5.5, 6], [3.42, 5.5, 8.6], [3.52, 5.5, 11], [3.62, 5.45, 13.6]]; if (b.far) b.add('gel', twin(pipe([R[0], R[2], R[5]].map(p => [p[0], p[1] + .7, p[2]]), .02, 0xc9cdd0, 3))); else { tube(b, [R[0], [R[0][0], 6.2, R[0][2]], [R[1][0], 6.22, R[1][2]], [R[2][0], 6.22, R[2][2]], R[2]], .024); tube(b, [[3.31, 5.5, 6.3], [3.31, 6.22, 6.3], [R[3][0], 6.22, R[3][2]], R[3]], .024); tube(b, [[3.43, 5.5, 8.9], [3.43, 6.22, 8.9], [R[5][0], 6.2, 13.5], [3.62, 5.45, 13.6]], .024); b.near('chrome', () => twin(R.slice(1, 5).map(p => rod(p, [p[0], 6.22, p[2]], .016, 0xd3d7da, .016, 5)))); tube(b, [[2.9, 5.42, 14.5], [2.9, 6.1, 14.5], [2.9, 6.1, 16.3], [2.9, 5.42, 16.3]], .022); tube(b, [[1.6, 5.45, .95], [1.6, 6.05, 1.0], [2.5, 6.1, 1.45], [2.5, 5.45, 1.4]], .022); }
}

function rigging(b, h) {
  const K = 0x17191c, R = standing(b, { mast: [[2.7, -3.6], [18, -4.0], [33, -4.2], [50, -4.4], [67.6, -4.4]], half: [.34, .52], hex: K, spreaders: [{ y: 18.55, x: 4.8, back: 1.8 }, { y: 32.9, x: 4.4, back: 1.65 }, { y: 45.5, x: 3.75, back: 1.35 }, { y: 56.3, x: 2.5, back: .7 }], chain: [[4.82, 3.68, .35], [4.8, 3.68, -.35], [4.8, 3.68, 0]], top: 65.5, wire: 0x1b1d20, r: .02 });
  furled(b, [0, 3.7, -22.0], [0, 64.3, R.z(64.3) - .4], { fat: .2, hex: 0x23262a, strip: 0x2d3136, clew: 1.25 }); furled(b, [0, 3.6, -16.6], [0, 42.4, R.z(42.4) - .5], { fat: .17, hex: 0xe8e6df, drum: true });
  spar(b, [[0, 8.2, -2.75], [0, 8.2, -1.6], [0, 8.3, 8], [0, 8.38, 17.5], [0, 8.4, 19.2]], u => u < .1 ? .42 : u > .9 ? .4 : .55, u => u > .9 ? .5 : .58, K, { lying: true, square: .75 }); b.add('cloth', b.far ? box(.7, .12, 20, 0x8d8f8e, 0, 8.85, 8.2) : pipe([[0, 8.72, -1.8], [0, 8.86, 8], [0, 8.9, 18.6]], .26, 0x95968f, b.close ? 14 : 8, true));
  b.near('gel', () => [box(.86, .7, .05, 0x2e3236, 0, 8.4, 19.23), box(.1, .1, .03, 0xc4242a, 0, 8.12, 19.26), rod([0, 8.05, -3.1], [0, 8.05, -2.6], .16, K, .16, 8)]); b.near('chrome', () => twin(put(torus(.17, .02, 0xc9cdd0), { at: [.43, 8.35, -2.4], rot: [0, Math.PI / 2, 0] }))); b.add('gel', rod([0, 3.3, -2.95], [0, 5.6, -.2], .16, K, .16, b.far ? 4 : 12), rod([0, 5.6, -.2], [0, 7.6, 2.3], .1, K, .1, b.far ? 4 : 10)); b.near('gel', () => pad(.5, .5, .7, K, 0, 2.95, -2.9, { soft: .1 }));
  for (const s of [-1, 1]) { dome(b, [s * 2.55, 18.72, R.z(18.6) + 1.0], .52, { hex: 0x15171a, foot: .15 }); for (const y of [30, 44]) line(b, [[s * .3, y, R.z(y)], [s * .35, 8.95, 12]], { r: .007, hex: 0x3b3f43 }); const top = [s * .12, 66.8, R.z(66.8) + .3], knot = [s * 2.7, 9.2, 21]; line(b, [top, knot], { r: .014, hex: 0x26292c, far: .022 }); line(b, [knot, [s * 3.3, 1.72, 23.2]], { r: .012, hex: 0xc9c9c4 }); line(b, [knot, [s * 3.2, 1.72, 22.4]], { r: .012, hex: 0xc9c9c4 }); block(b, knot, .32, 0x1a1c1f); line(b, [[s * .25, 7.62, 11.9], [-.3 + s * .12, 5.7, 13.3]], { r: .012, hex: 0xe0ddd2 }); }
  b.near('gel', () => Array.from({ length: b.close ? 5 : 2 }, (_, i) => rod([-.2 + i * .1, 3.2, -4.3], [-.2 + i * .1, 17.5, R.z(17) - .45], .012, i % 2 ? 0xb9b39f : 0x4a4d50, .012, 3))); b.near('metal', () => [put(torus(.42, .05, 0x16181b), { at: [1.15, 3.1, -2.7], rot: [0, .3, 0] })]);
}

function decks(b, h) {
  const S = h.sheerTrue, edge = z => { const t = h.tAt(z, 3), y = S(t) + .03; return [h.halfAt(t, S(t)) - .12, y, h.zAt(t, S(t))]; };
  lifelines(b, [-20.2, -18.0, -15.8, -13.6, -11.4, -9.2, -7, -4.8, -2.7].map(edge)); if (b.far) return void ensign(b, [.2, 1.7, 23.9], { kind: 'red', long: 1.7, staff: 2.6 });
  tube(b, [edge(-21.9), [edge(-21.9)[0], 4.42, -21.95], [.42, 4.46, -23.3], [.42, 3.78, -23.35]], .02); tube(b, [edge(-20.2), [edge(-20.2)[0], 4.4, -20.3], [edge(-18.4)[0], 4.25, -18.8], edge(-18.0)], .02); tube(b, [edge(-2.6), [edge(-2.6)[0], 4.35, -2.4], [edge(-.8)[0], 4.4, -1.0], edge(-.55)], .022); tube(b, [edge(16.6), [edge(16.6)[0], 4.05, 16.75], [edge(18.3)[0], 3.85, 18.35], edge(18.45)], .022); tube(b, [edge(18.95), [edge(18.95)[0], 3.75, 19.0], [edge(20.9)[0], 3.45, 21.3], edge(21.5)], .022);
  for (const s of [-1, 1]) { const p = edge(18.7); b.add('gel', pipe([[s * p[0], p[1], p[2]], [s * (p[0] + .15), p[1] + 5.2, p[2] + .3]], u => .03 * (1 - u * .7), 0xe9ebec, 6, true)); for (const z of [-19.4, .1, 9.8, 17.4, 21.9]) { const q = edge(z); cleat(b, [s * (q[0] - .05), q[1], q[2]], 0, 1.3); } }
  for (const s of [-1, 1]) { b.add('cloth', pad(2.5, .42, .8, CREAM, s * 1.9, FLOOR, -2.95, { soft: .1 }), pad(2.5, .42, .24, CREAM, s * 1.9, FLOOR + .4, -3.32, { soft: .08 }), pad(.75, .42, 1.5, CREAM, s * 3.3, FLOOR, -1.9, { soft: .1 })); b.add('gel', pad(1.45, .46, 1.35, GREY, s * 1.75, FLOOR, -1.35, { soft: .06 })); }
  b.add('gel', box(8.1, .05, .22, 0x1a63c4, 0, 3.44, -4.5), box(8.1, .055, .1, 0x0e1c3f, 0, 3.445, -4.72)); for (const [x, z, w] of [[0, -14.2, 1.1], [0, -10.6, 1.1], [-1.4, -7.4, .8], [1.4, -7.4, .8]]) b.add('gel', box(w, .012, w, 0x8b6437, x, 3.525, z), box(w - .06, .014, w - .06, 0xba8c59, x, 3.525, z));
  b.add('gel', pad(.55, .3, .8, NIGHT, 0, 3.44, -21.5, { soft: .08 })); for (const s of [-1, 1]) { sofa(b, [s * 1.9, TERRACE, 17.2], 1.7, .95, { turn: s * -Math.PI / 2, hex: 0x4a4644, base: 0x24272a, high: .42 }); b.add('gel', box(1.5, .05, .9, 0x55595d, s * .2, TERRACE + .42, 17.2)); }
  b.add('pane', box(7.6, .9, .05, GLASS, 0, 2.15, 20.55)); b.add('gel', box(7.9, .12, .1, 0x9d7244, 0, FLOOR - .05, 20.6), ...[-2.4, 0, 2.4].map(x => box(1.7, .55, .02, 0x2a3238, x, 2.12, 20.6))); if (b.close) for (let i = 0; i < 9; i++) b.add('gel', ...[-2.4, 2.4].map(x => box(1.6, .015, .02, 0x59636b, x, 1.88 + i * .055, 20.615))); b.add('teak', ...[-1, 1].flatMap(s => [0, 1, 2].map(i => box(1.05, .06, .36, 0xb58755, s * 3.3, 1.92 + i * .23, 21.5 - i * .33))));
  name(b, [0, 1.33, h.zAt(1, 1.1) + .2], 'BETTER PLACE', { w: 2.6, h: .24, colour: '#e4e8ec' }); b.add('gel', pad(.18, .75, .14, 0xe9e8e2, 2.9, 2.3, 23.4, { soft: .05 })); tube(b, [[2.9, 1.7, 23.4], [2.9, 2.6, 23.4], [2.2, 2.6, 23.5], [2.2, 1.7, 23.5]], .018, false); ensign(b, [.2, 1.7, 23.9], { kind: 'red', long: 1.7, staff: 2.6 });
}

/** Better Place, the Wally of 50 m: plumb bow, flush teak, a house of black glass under a hard roof with a sunken deck, a black mast of 67.5 m. Surveyed from six photographs. */
export function betterPlace(detail) { const b = new Boat(detail), h = shape(b.far); hull(b, h); house(b); rigging(b, h); decks(b, h); return b.done(); }
