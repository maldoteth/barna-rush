import { mirror, box, cyl, rod, put } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { trace, wrap, floor } from './flag_form.js';
import { W, NAVY, GLASS, RED, UNDER, MAIN, DECK, INNER } from './flag_mirqab_hull.js';
import { script } from './flag_mirqab_name.js';
import { hoop } from './boat.js';
import { bollard } from './ship.js';
import { rail, name, chair, ensign, strip } from './outfit.js';

const TEAK = 0x997d5e, GREY = 0xa08a6c, STEEL = 0xd3d7da, HIGH = 7.44, BACK = 66.6, STEP = 1.62;
const half = curve([[1.3, 3.1], [1.8, 3.34], [3, 3.78], [4.6, 3.95], [7.44, 3.98]]), fall = y => mix(56.35, 58.95, ((HIGH - y) / (HIGH - DECK)) ** .92), face = (x, y) => { const e = Math.max(0, (Math.abs(x) / half(y) - .8) / .2); return fall(y) - .75 * (1 - Math.sqrt(Math.max(0, 1 - e * e))); };

export function stern(b, h) { platform(b, h); block(b); steps(b); outfit(b); }

/** The bathing platform: teak at the height of a quay, three stripes round its edge, and steps cut into the middle that lead down to the water. */
function platform(b, h) {
  const X = z => h.halfAt(h.tAt(z, 1.1), 1.1) + .015, T = trace([[X(47), 47], [X(49.5), 49.5], [9.76, 54.8], [9.42, 60.4], [8.98, 65.8], [8.98, 65.8], [8.9, 66.3], [8.55, 66.5], [8.55, 66.5], [5, 66.58], [STEP, BACK]], b.far ? 0 : 44);
  for (const [a, c, hex] of [[-.7, .85, UNDER], [.85, .97, W], [.97, 1.11, RED], [1.11, 1.23, W], [1.23, DECK, NAVY]]) wrap(b, 'gel', T, [[0, a], [0, c]], hex);
  floor(b, 'teak', T, DECK, GREY, { from: 48.2, gap: .03, inner: z => z > 65.15 ? STEP : 0, n: b.far ? 6 : 44 });
  if (b.far) return b.add('gel', box(STEP * 2, .7, .1, UNDER, 0, .5, 65.2)); const n = 4; for (let i = 0; i < n; i++) b.add('teak', box(STEP * 2, .05, .42, TEAK, 0, DECK - .24 * (i + 1), 65.36 + i * .37)), b.add('gel', box(STEP * 2, .2, .04, 0x2a2d30, 0, DECK - .24 * (i + 1) + .12, 65.16 + i * .37)); b.add('gel', mirror(box(.05, 1.7, 1.5, 0x20252b, STEP + .02, .5, 65.88)));
  b.add('chrome', mirror(rod([STEP + .12, DECK, 65.15], [STEP + .12, DECK + 1.05, 65.15], .05, STEEL, .05, 10))); b.add('teak', box(3.72, .02, 2.66, 0x9a7a45, 0, DECK + .012, 60.38)); b.add('gel', [box(3.8, .012, .05, 0x4a4338, 0, DECK + .02, 61.74), box(3.8, .012, .05, 0x4a4338, 0, DECK + .02, 59.04)]);
  for (const s of [-1, 1]) { bollard(b, [s * 5.3, DECK, 65.6], 1.5); bollard(b, [s * 8.2, DECK, 58], 1.3); const seam = pts => b.add('gel', pipe(pts.map(([x, y]) => [s * x, y, BACK + .012]), .012, 0x0b0d10, 3)); seam([[3.0, 1.2], [6.4, 1.2], [6.5, 1.1], [6.5, .0], [6.4, -.1], [3, -.1], [2.9, 0], [2.9, 1.1], [3, 1.2]]); }
  if (b.close) { const Z = Array.from({ length: 34 }, (_, i) => -8.8 + i * .533); b.add('gel', Z.filter(x => Math.abs(x) > STEP).map(x => box(.012, .006, 65.9 - 62.6, 0x5d4f3c, x, DECK + .004, 64.3))); for (const s of [-1, 1]) b.add('chrome', put(hoop(.09, .018, STEEL, 12, 5), { at: [s * 7.2, DECK + .01, 64], rot: [Math.PI / 2, 0, 0] }), put(hoop(.09, .018, STEEL, 12, 5), { at: [s * 3.2, DECK + .01, 64.4], rot: [Math.PI / 2, 0, 0] })); }
  strip(b, [[STEP + .3, .8, BACK + .02], [8.5, .8, 66.5]], .012, 0x9fd8f0); b.near('glow', () => mirror(Array.from({ length: 5 }, (_, i) => box(.9, .02, .025, 0xffdca6, 4.5, 2.4 + i * .9, 58.6 - i * 1.5))));
}

/** The blue block between the stairs: a bowed face that narrows to its foot, the glass door of the beach club in it, the sunbathing deck on its top. */
function block(b) {
  const D = 2.0, H = 4.03, m = b.far ? 2 : 9, k = b.far ? 3 : 12, part = (xs, ys) => b.add('gel', mirror(sheet(ys.map(y => xs(y).map(x => [x, y, face(x, y)])), NAVY))), span = (n, a, c) => Array.from({ length: n + 1 }, (_, i) => mix(a, c, i / n));
  part(y => span(m, D, half(y)), span(k, DECK, HIGH)); part(() => [0, .7, 1.4, D], span(m, H, HIGH)); const Y = span(k, DECK, HIGH); b.add('gel', mirror(sheet(Y.map(y => [[half(y), y, face(half(y), y)], [half(y), y, 45.6]]), NAVY)));
  b.add('gel', mirror(sheet([[[D, DECK, face(D, DECK)], [D, DECK, 56.7]], [[D, H, face(D, H)], [D, H, 56.7]]], 0x16243f, true)), sheet([[[-D, H, face(D, H)], [D, H, face(D, H)]], [[-D, H, 56.7], [D, H, 56.7]]], 0x16243f, true)); b.add('pane', box(D * 2, H - DECK, .05, 0x16242c, 0, (H + DECK) / 2, 56.72));
  b.near('chrome', () => [mirror(box(.06, H - DECK, .08, STEEL, 1.55, (H + DECK) / 2, 56.78)), mirror(box(.05, H - DECK, .08, STEEL, .03, (H + DECK) / 2, 56.78)), mirror(pipe(span(8, DECK + .1, H).map(y => [D + .06, y, face(D, y) + .05]), .035, STEEL, 6)), pipe(span(5, 1.7, 3.1).map(y => [-2.9, y, face(2.9, y) + .09]), .03, STEEL, 6)]);
  const T = trace([[4.0, 45.8], [3.99, 55.45], [3.88, 55.9], [3.5, 56.25], [2.8, 56.36], [0, 56.38]], b.far ? 0 : 30); wrap(b, 'gel', T, [[0, HIGH - .02], [.0, HIGH + .1], [.05, HIGH + .13], [.3, HIGH + .13]], W); floor(b, 'teak', T, HIGH + .1, TEAK, { from: 45.8, gap: .25 }); b.add('gel', box(8, HIGH + .1 - MAIN, .1, W, 0, (HIGH + .1 + MAIN) / 2, 45.75));
  const R = T.map(p => [p.x - p.nx * .16, HIGH + .12, p.z - p.nz * .16]).filter(p => p[2] > 46.4); rail(b, R, { h: .92, gap: 1.35, wires: 0, r: .026 }); if (!b.far) b.add('clear', mirror(sheet([R.map(([x, y, z]) => [x, y + .06, z]), R.map(([x, y, z]) => [x, y + .84, z])], 0x26343c)), mirror(sheet([R.map(([x, y, z]) => [x, y + .06, z]), R.map(([x, y, z]) => [x, y + .84, z])], 0x26343c, true)));
  const slope = Math.atan2(2.6, HIGH - DECK); script(b, (u, v) => [u, 5.78 + v * .92, face(u, 5.78 + v * .92) + .07], 4.95); name(b, [0, 5.33, fall(5.33) + .05], 'GEORGE TOWN', { w: 3.65, h: .42, tilt: -slope, colour: '#cfd5da', font: "500 78px Georgia, 'Times New Roman', serif", space: '6px', key: 'al-mirqab-port' });
  b.near('metal', () => put(box(.34, .26, .03, 0x0d1420), { at: [-2.85, 6.95, face(2.85, 6.95) + .02], rot: [-slope, 0, 0] })); for (const s of [-1, 1]) for (const z of [49.4, 50.9, 52.4, 53.9]) b.near('cloth', () => [put(box(1.95, .3, .72, 0xefebe0), { at: [s * 2.35, HIGH + .32, z] }), put(box(.6, .28, .68, 0xf4f1e8), { at: [s * 3.05, HIGH + .52, z] })]);
}

/** The stairs at both sides of the block, straight above and turning in round a low blue wall below. */
function steps(b) {
  const n = b.far ? 3 : 24, y0 = DECK, y1 = MAIN, z0 = 60.5, z1 = 52.3, bend = u => Math.max(0, 1 - u / .34) ** 1.4; for (let i = 0; i < n; i++) {
    const u = i / n, y = mix(y0, y1, (i + 1) / n), z = mix(z0, z1, u), next = mix(z0, z1, (i + 1) / n), a = half(y) + .02, c = mix(INNER(y) - .02, 4.0, bend(u)), g = (z0 - z1) / n * 1.05; b.add(b.far ? 'gel' : 'teak', mirror(box(c - a, .045, g, 0xb39a77, (a + c) / 2, y, (z + next) / 2))); b.add('gel', mirror(box(c - a, (y1 - y0) / n, .03, 0x10192c, (a + c) / 2, y - (y1 - y0) / n / 2, z)));
  }
  b.add('gel', mirror([box(1.12, .3, 1.6, NAVY, 4.55, MAIN - .14, 51.55), box(1.1, .02, 1.6, TEAK, 4.55, MAIN + .02, 51.55)])); b.add('gel', mirror(sheet([0, .3, 1].map(u => { const y = mix(DECK - .1, MAIN - .3, u); return [[half(y) - .05, y, mix(z0, z1, u) - .45], [INNER(y) + .1, y, mix(z0, z1, u) - .45]]; }), 0x0c1322))); if (b.far) return;
  const P = trace([[5.45, 56.6], [4.7, 57.9], [4.1, 59.2], [3.72, 60.4], [3.85, 61.3], [4.6, 61.85], [5.7, 61.9]], 22), top = p => curve([[56.6, 3.6], [58.5, 3.0], [60, 2.45], [61.9, 2.1]])(p.z); b.add('gel', mirror(sheet([P.map(p => [p.x, DECK, p.z]), P.map(p => [p.x, top(p), p.z])], NAVY)), mirror(sheet([P.map(p => [p.x, DECK, p.z]), P.map(p => [p.x, top(p), p.z])], NAVY, true)), mirror(sheet([P.map(p => [p.x, top(p), p.z]), P.map(p => [Math.max(p.x, INNER(top(p)) + .1), top(p) + .02, p.z - .1])], 0x182a50)));
  b.add('chrome', mirror(pipe([[5.12, 7.2, 52.2], [5.0, 5.9, 54.6], [5.0, 4.6, 56.9], ...P.slice(3).map(p => [p.x, top(p) + .34, p.z])], .032, STEEL, 6)), mirror([5, 9, 13, 17, 21].map(i => rod([P[i].x, top(P[i]), P[i].z], [P[i].x, top(P[i]) + .34, P[i].z], .018, STEEL, .018, 5)))); b.add('glow', mirror(Array.from({ length: 6 }, (_, i) => cyl(.05, .05, .02, 0xffdca6, 10, INNER(1.8 + i * .75) - .02, 2.2 + i * .75, 59 - i * 1.25, 0, 0, Math.PI / 2)))); b.add('chrome', mirror(cyl(.11, .11, .03, STEEL, 14, 4.7, 1.72, 61.9, Math.PI / 2)));
}

function outfit(b) {
  const z = 56.05; b.add('gel', rod([0, HIGH + .1, z], [0, HIGH + 3.75, z + 1.95], b.far ? .06 : .07, W, .05, b.far ? 4 : 10), rod([0, HIGH + .14, z - .1], [0, HIGH + .14, z + .55], .13, W, .1, 8)); ensign(b, [0, HIGH + .3, z + .12], { kind: 'red', long: 2.3, staff: 3.35, lean: .53 }); if (b.far) return;
  for (const x of [-3.05, -3.85]) chair(b, [x, DECK, 62.3], Math.PI + .1, 0x22304a, 0x9c6a3a); b.add('gel', put(hoop(.33, .085, 0xe9e7df, 22, 8), { at: [-5.2, DECK + .42, 62.35], rot: [-.25, 0, 0] })); b.add('gel', [0, 1, 2, 3].map(i => put(box(.2, .19, .19, 0xc4322b), { at: [-5.2 + Math.cos(i * Math.PI / 2 + .78) * .33, DECK + .42 + Math.sin(i * Math.PI / 2 + .78) * .33, 62.36], rot: [-.25, 0, i * Math.PI / 2 + .78] })));
}
