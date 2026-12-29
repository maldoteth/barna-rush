import { rod, box, cyl, ball, put, plate, mirror } from '../../kit.js';
import { sheet, pipe, mix, curve } from './lines.js';
import { deck, strake, inlay } from './hull.js';
import { Boat, pad } from './boat.js';
import { bollard } from './ship.js';
import { surveyed, skin, eye, radome } from './survey.js';
import { rail, anchorlight, ensign, name, STEEL } from './outfit.js';

export const WHITE = 0xf1f1ee, TEAK = 0xb98a58, DARK = 0x17191d;
export const MAIN = 2.46, UPPER = 5.06, SHELF = 1.06;

/** A flat four-cornered face that looks away from the point `from`, or towards it when `inward` is set. Corners in order round the face. */
export function face(b, corners, hex, from, { slot = 'gel', inward = false } = {}) {
  const [p, q, r, s] = corners, u = q.map((v, i) => v - p[i]), v = s.map((w, i) => w - p[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], c = [0, 1, 2].map(i => (p[i] + q[i] + r[i] + s[i]) / 4 - from[i]), away = n[0] * c[0] + n[1] * c[1] + n[2] * c[2] > 0;
  b.add(slot, sheet([[p, q], [s, r]], hex, away === inward));
}

/**
 * Walls between two outlines with corners. `low`, `high`: the starboard half as [[x, z], ...] from the front to the stern; the port half is mirrored.
 * `glass` { index of a wall (0 the middle of the front, then the starboard walls, last the middle of the stern): [[from, to], ...] } shares of its length, between the shares `sill` and `head` of its height;
 * `top`, `under` colours that close it; `open` indexes of walls left out.
 */
export function prism(b, { low, high = low, y0, y1, hex = WHITE, slot = 'gel', glass = {}, sill = .12, head = .88, pane = 0x1a2024, top, topSlot = 'gel', under, open = [] }) {
  const ring = (half, y) => [...half.map(([x, z]) => [x, y, z]), ...[...half].reverse().map(([x, z]) => [-x, y, z])], A = ring(low, y0), B = ring(high, y1), n = low.length, zs = [...low, ...high].map(p => p[1]), from = [0, (y0 + y1) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
  for (let i = 0; i < 2 * n; i++) {
    const j = (i + 1) % (2 * n), wall = i === 2 * n - 1 ? 0 : i === n - 1 ? n : i < n ? i + 1 : 2 * n - 1 - i; if (Math.hypot(...A[i].map((v, k) => v - A[j][k])) < .01 || open.includes(wall)) continue;
    face(b, [A[i], A[j], B[j], B[i]], hex, from, { slot });
    for (const [u, w] of glass[wall] || []) { const back = i >= n && i < 2 * n - 1, a = back ? 1 - w : u, c = back ? 1 - u : w, at = (q, v) => A[i].map((_, k) => mix(mix(A[i][k], A[j][k], q), mix(B[i][k], B[j][k], q), v)), P = [at(a, sill), at(c, sill), at(c, head), at(a, head)], m = [0, 1, 2].map(k => (P[0][k] + P[2][k]) / 2 - from[k]), l = Math.hypot(m[0], m[2]) || 1, off = b.far ? .06 : .02; face(b, P.map(p => [p[0] + m[0] / l * off, p[1], p[2] + m[2] / l * off]), pane, from, { slot: 'pane' }); }
  }
  const lid = (half, y, colour, down, s) => b.add(s, sheet(half.map(([x, z]) => [[-x, y, z], [x, y, z]]), colour, !down));
  if (top !== undefined) lid(high, y1, top, false, topSlot); if (under !== undefined) lid(low, y0, under, true, 'gel');
}

/** A field of paint on both sides of a hull: rows at the heights `ys`, each from za(y) to zb(y) (numbers or [[y, z], ...]). */
export function field(b, h, { ys, za, zb, hex, off = .012, n = 14, slot = 'gel' }) {
  const a = curve(za), c = curve(zb), m = b.far ? Math.max(1, Math.round(n / 3)) : n, list = b.far ? ys.filter((_, i) => i % 2 === 0 || i === ys.length - 1) : ys, lift = b.far ? off * 9 : off;
  b.add(slot, mirror(sheet(list.map(y => Array.from({ length: m + 1 }, (_, i) => { const z = mix(a(y), c(y), i / m), t = h.tAt(z, y), p = h.at(t, y), o = h.out(Math.min(t, .985), y); return p.map((v, k) => v + o[k] * lift); })), hex, true)));
}
/** A field of paint between two heights that change along the boat. */
export const stripe = (b, h, { z0, z1, low, high, hex, off = .012, n, slot = 'gel' }) => inlay(b, h, { z0, z1, low, high, round: 0, hex, slot, off: b.far ? .001 : off, n: b.far ? Math.max(2, Math.round((z1 - z0) / 7)) : n });

const LINES = {
  z0: -26.35, z1: 27.75, fore: -20, after: 22, depth: .8, bilge: 1.7, count: 58, countFar: 15, tuck: [.12, .05],
  stem: [[-.8, -26.2], [0, -26.3], [5.4, -26.35]], stern: [[1.05, 27.75], [1.07, 27.07], [6, 27.07]],
  sheer: [[[-26.35, 5.4], [-21, 5.35], [-15.4, 5.24], [-8.8, 5.09], [-5.5, 5.02], [-3.99, 4.98]], [[-3.99, 4.62], [-2.1, 3.2], [1.6, 3.14], [2.4, 3.66], [13.5, 3.62], [14.4, 2.48], [27.75, 2.46]]],
  table: [
    [0, [[0, .06], [3, .55], [5.2, 1.15], [7.2, 1.6], [10, 2.3], [14, 3.1], [18, 3.65], [24, 4.1], [32, 4.36], [54, 4.4]]],
    [1.2, [[0, .07], [3, .85], [5.2, 1.48], [7.2, 1.93], [10, 2.5], [14, 3.25], [18, 3.8], [24, 4.25], [32, 4.5], [54, 4.55]]],
    [2.5, [[0, .08], [2.6, .85], [5.2, 1.6], [7.2, 2.1], [10, 2.72], [14, 3.45], [18, 3.95], [24, 4.38], [32, 4.56], [54, 4.58]]],
    [4.2, [[0, .12], [2.6, 1.02], [5.2, 1.82], [8.2, 2.6], [10, 2.88], [14, 3.4], [18, 3.86], [22.3, 4.2], [27, 4.42], [54, 4.55]]],
    [5.3, [[0, .22], [1, .55], [4, 1.6], [9.9, 2.66], [15.8, 3.5], [18.7, 3.85], [22.5, 4.22], [28, 4.4], [54, 4.52]]],
  ],
};

/** The hull that all ships of the type share: axe bow, long side with the ledge, stepped after end. `c` colours: base (above the boot), foot [[heights, colour], ...]; `edge` colour of the deck edge. */
export function axebow(b, { base = WHITE, foot, edge = WHITE, deckHex = TEAK, hood }) {
  const h = surveyed(LINES, b.far), top = foot.at(-1)[1], end = {};
  skin(b, h, [...foot.map(([y0, y1, hex], i) => ({ rows: i || b.far ? [y0, y1] : [y0, -.4, 0, y1], hex, end })), { rows: b.far ? [top, 1.05] : [top, (top + 1.05) / 2, 1.05], hex: base, end }, { rows: [1.05, 1.07], hex: base }, { rows: b.far ? [1.07, 2.3, 3.6, 5.5] : [1.07, 1.5, 1.95, 2.45, 3, 3.6, 4.2, 4.8, 5.1, 5.5], hex: base }]);
  strake(b, h, { t0: h.tAtZ(-16.2), t1: h.tAtZ(27), y: [[-16.2, 2.6], [-8, 2.5], [13, 2.4], [27, 2.4]].map(([z, y]) => [h.tAtZ(z), y]), r: [.07, .16], slot: 'gel', hex: edge, n: b.far ? 6 : 40 });
  if (!b.far) for (const y of [2.05, 1.12]) strake(b, h, { t0: h.tAt(-26.2, y), t1: h.tAt(-22.8, y), y, r: [.07, .09], slot: 'gel', hex: hood, n: 8 });
  { const ys = [top, 1.6, 2.6, 3.4, 4.2, 5.4]; b.add('gel', sheet(ys.map(y => { const [x, , z] = h.at(0, y); return [-1, -.5, 0, .5, 1].map(u => [(x + .02) * u, y, z - .02 - x * .3 * (1 - u * u)]); }), hood, true)); }
  const from = [0, 4.4, -26], out = [[-26.2, 5.42], [-26.5, 5.42], [-27.75, 4.15], [-27.62, 3.62], [-26.2, 4.12]], X = [[.2, .24], [.27, .27], [.34, .3], [.32, .28], [.12, .14]].map(p => p[0]);
  for (const s of [-1, 1]) { const P = out.map(([z, y], i) => [s * X[i], y, z]), I = out.map(([z, y], i) => [s * (X[i] - .07), y, z]); face(b, [P[0], P[1], P[2], P[4]], hood, from); face(b, [P[2], P[3], P[4], P[4]], hood, from); face(b, [P[0], P[1], I[1], I[0]], hood, from); face(b, [P[1], P[2], I[2], I[1]], hood, from); face(b, [P[2], P[3], I[3], I[2]], hood, from); }
  face(b, [[-.25, 5.36, -26.44], [.25, 5.36, -26.44], [.33, 4.1, -27.69], [-.33, 4.1, -27.69]], DARK, [0, 3.5, -26]); face(b, [[-.12, 4.12, -26.25], [.12, 4.12, -26.25], [.32, 3.62, -27.62], [-.32, 3.62, -27.62]], DARK, [0, 5, -26.8]);
  if (b.far) b.add('gel', box(.68, .5, .1, 0x3a3f43, 0, 3.88, -27.68));
  b.near('metal', () => [box(.5, .5, .16, 0x3a3f43, 0, 3.75, -27.66), cyl(.09, .09, .7, 0x8b9093, 8, 0, 3.95, -27.4, 0, 0, Math.PI / 2), rod([-.34, 3.55, -27.68], [-.22, 3.95, -27.72], .06, 0x8b9093, .04, 5), rod([.34, 3.55, -27.68], [.22, 3.95, -27.72], .06, 0x8b9093, .04, 5)]);
  const half = (z, y) => h.halfAt(h.tAt(z, y), y), rows = (z0, z1, y, inset, slot, hex, step = 2.2) => { const n = b.far ? 2 : Math.max(1, Math.round((z1 - z0) / step)); b.add(slot, sheet(Array.from({ length: n + 1 }, (_, i) => { const z = mix(z0, z1, i / n), x = half(z, y - .1) - inset; return [[-x, y, z], [x, y, z]]; }), hex, true)); };
  rows(-4.6, 23.7, MAIN, -.02, 'gel', edge); rows(-4.6, 23.68, MAIN + (b.far ? .05 : .012), .14, 'teak', deckHex);
  for (const s of [-1, 1]) for (const [x0, z0, z1] of [[1.23, 23.68, 25.7], [3.4, 25.7, 27.05]]) { b.add('gel', sheet([[[s * x0, MAIN, z0], [s * (half(z0, 2.3) + .01), MAIN, z0]], [[s * x0, MAIN, z1], [s * (half(z1, 2.3) + .01), MAIN, z1]]], edge, s > 0)); b.add('teak', sheet([[[s * (x0 + .08), MAIN + (b.far ? .05 : .012), z0], [s * (half(z0, 2.3) - .14), MAIN + (b.far ? .05 : .012), z0]], [[s * (x0 + .08), MAIN + (b.far ? .05 : .012), z1 - .1], [s * (half(z1, 2.3) - .14), MAIN + (b.far ? .05 : .012), z1 - .1]]], deckHex, s > 0)); }
  return h;
}

/** The stepped after end: shelf at the water, recess with the names, broad steps. `hex` its walls, `band` their upper edge. */
export function steppedStern(b, h, { hex, band = WHITE, wood = TEAK, title, port, letters = '#f0f0ee' }) {
  const mid = [0, 1.7, 22], X = y => h.halfAt(1, Math.max(1.1, y)), x1 = X(1.6), inside = [0, 1.8, 26.4];
  for (const s of [-1, 1]) for (const [y0, y1, colour] of [[SHELF, 2.28, hex], [2.28, MAIN, band]]) {
    face(b, [[s * 3.4, y0, 27.07], [s * X(y0), y0, 27.07], [s * X(y1), y1, 27.07], [s * 3.4, y1, 27.07]], colour, mid); face(b, [[s * 1.23, y0, 25.7], [s * 3.4, y0, 25.7], [s * 3.4, y1, 25.7], [s * 1.23, y1, 25.7]], colour, mid);
    face(b, [[s * 3.4, y0, 25.7], [s * 3.4, y0, 27.07], [s * 3.4, y1, 27.07], [s * 3.4, y1, 25.7]], colour, inside, { inward: true }); face(b, [[s * 1.23, y0, 23.68], [s * 1.23, y0, 25.7], [s * 1.23, y1, 25.7], [s * 1.23, y1, 23.68]], colour, [0, 1.8, 24.6], { inward: true });
  }
  b.add('teak', sheet([[[-3.4, SHELF, 25.6], [3.4, SHELF, 25.6]], [[-3.4, SHELF, 27.07], [3.4, SHELF, 27.07]], [[-x1, SHELF + .001, 27.07], [x1, SHELF + .001, 27.07]], [[-x1, SHELF, 27.68], [x1, SHELF, 27.68]]], wood, true));
  const n = 6, rise = (MAIN - SHELF) / (n + 1); for (let i = 0; i < n; i++) { const y = MAIN - rise * (i + 1), z = 23.68 + i * .34; b.add('gel', box(2.44, .16, .06, band, 0, y + .1, z)); b.add(b.far ? 'gel' : 'teak', box(2.44, .05, .36, wood, 0, y, z + .17)); }
  b.add('gel', box(2.44, .2, .06, band, 0, SHELF + .1, 25.7)); if (b.far) return;
  name(b, [-2.3, 1.78, 25.73], title, { w: 1.8, h: .34, colour: letters, space: '0px' }); name(b, [2.3, 1.78, 25.73], port, { w: 1.4, h: .22, colour: letters, space: '0px' });
  b.add('chrome', cyl(.2, .27, .42, STEEL, 16, 2.5, SHELF + .22, 26.95), cyl(.29, .29, .07, STEEL, 16, 2.5, SHELF + .46, 26.95));
  for (const s of [-1, 1]) { for (const d of [-.32, .32]) b.add('chrome', rod([s * 3.85 + d * .7, SHELF, 27.45], [s * 3.85 + d * 1.35, SHELF + .52, 27.45], .1, STEEL, .11, 12)); b.add('chrome', pipe([[s * 1.35, MAIN, 23.9], [s * 1.35, MAIN + .95, 23.9], [s * 1.35, SHELF + 1.1, 25.8], [s * 1.35, SHELF + .1, 25.8]], .024, STEEL, 6)); }
}

/** The upper deck: foredeck with its mooring well, trunk, rafts, and the terrace that hangs over the side deck as far as z = `end`. `rails` colour. */
export function upperDeck(b, h, { end, grey, fascia, rails: hex, wood = TEAK, taper = 1.0 }) {
  const half = z => h.halfAt(h.tAt(z, 4.95), 4.95), strip = (z0, z1, x0, y, slot, colour, down) => { const n = b.far ? 2 : Math.max(2, Math.round((z1 - z0) / 1.6)), level = curve(y), zs = Array.from({ length: n + 1 }, (_, i) => mix(z0, z1, i / n)); b.add(slot, sheet(zs.map(z => { const x = Math.max(.02, half(z) - x0); return [[-x, level(z), z], [x, level(z), z]]; }), colour, !down)); }, sheer = z => h.sheerTrue(h.tAtZ(Math.min(z, -4))) - .02;
  strip(-21.3, -8.6, -.01, sheer, 'gel', grey); strip(-25.4, -21.3, .1, 4.45, 'gel', grey); strip(-26.4, -25.4, -.01, sheer, 'gel', WHITE); strip(-8.6, -4, -.01, sheer, 'gel', WHITE); strip(-8.6, -4, .2, z => sheer(z) + (b.far ? .06 : .015), 'teak', wood);
  const y = z => mix(4.98, UPPER, Math.min(1, (z + 4) / 2)), P = [[half(-4), -4], [4.45, -1.5], [4.45, end - taper], [4.45 - taper * .85, end]], low = P.map(([x, z]) => [x - .22, z === end ? end - .12 : z]), from = [0, 5, (end - 4) / 2];
  b.add('gel', sheet(P.map(([x, z]) => [[-x, y(z), z], [x, y(z), z]]), WHITE, true), sheet(low.map(([x, z]) => [[-x, 4.74, z], [x, 4.74, z]]), 0xdedfdc, false)); b.add('teak', sheet(P.map(([x, z], i) => [[-x + .2, y(z) + (b.far ? .06 : .015), i === 3 ? z - .15 : z], [x - .2, y(z) + (b.far ? .06 : .015), i === 3 ? z - .15 : z]]), wood, true));
  P.forEach(([x, z], i) => { const [x2, z2] = P[i + 1] || [-x, z], [a, c] = low[i], [a2, c2] = low[i + 1] || [-a, c]; for (const s of i < 3 ? [-1, 1] : [1]) { const m = 4.92; face(b, [[s * x, y(z), z], [s * x2, y(z2), z2], [s * x2, m, z2], [s * x, m, z]], fascia, from); face(b, [[s * x, m, z], [s * x2, m, z2], [s * a2, 4.74, c2], [s * a, 4.74, c]], WHITE, from); } });
  const wall = z => half(z) - .1; for (const s of [-1, 1]) b.near('gel', () => sheet([[4.45], [5.38]].map(([yy]) => Array.from({ length: 6 }, (_, i) => { const z = mix(-25.4, -21.3, i / 5); return [s * wall(z), yy, z]; })), WHITE, s < 0)); for (const s of [-1, 1]) b.add('gel', sheet([.12, -.012].map(d => Array.from({ length: 8 }, (_, i) => { const z = mix(-26.3, -21.2, i / 7); return [s * Math.max(.01, half(z) - d), sheer(z) + .03, z]; })), WHITE, s < 0)); face(b, [[-half(-21.3), 4.45, -21.3], [half(-21.3), 4.45, -21.3], [half(-21.3), sheer(-21.3), -21.3], [-half(-21.3), sheer(-21.3), -21.3]], WHITE, [0, 5, -18]);
  const edge = Array.from({ length: b.far ? 5 : 22 }, (_, i, { n } = { n: b.far ? 4 : 21 }) => { const z = mix(-21.4, -4, i / n); return [half(z) - .1, sheer(z), z]; }), over = [[4.35, UPPER, -1.5], [4.35, UPPER, end - taper], [4.35 - taper * .85, UPPER, end - .1]]; rail(b, [...edge, ...over], { h: 1.0, gap: 1.35, wires: 2, slot: 'gel', hex, r: .03 }); rail(b, [[half(-21.4) - .1, sheer(-21.4), -21.4], [.45, sheer(-21.4), -21.4]], { h: 1.0, gap: 1.0, wires: 1, slot: 'gel', hex, r: .03 });
  if (b.far) return prism(b, { low: [[.5, -20.2], [.9, -18.7], [.9, -16]], high: [[.4, -19], [.8, -18.4], [.8, -16]], y0: 5.2, y1: 6.1, top: WHITE });
  prism(b, { low: [[.35, -20.3], [.75, -19]], high: [[.35, -19.3], [.75, -19]], y0: 5.2, y1: 5.95, top: WHITE }); b.add('gel', box(1.5, .3, 2.9, WHITE, 0, 5.4, -17.4)); for (const [x, z] of [[-.42, -18.0], [.42, -18.0], [0, -16.3]]) b.add('gel', put([-1, 0, 1].map(i => cyl(i ? .33 : .35, i ? .33 : .35, i ? .62 : .1, 0xf4f4f1, 16, i * .36, 0, 0, 0, 0, Math.PI / 2)), { at: [x, 5.9, z], rot: [0, z > -17 ? 0 : Math.PI / 2, 0] }));
  for (const s of [-1, 1]) { b.add('gel', pad(.55, .5, .8, WHITE, s * .75, 4.45, -23.1, { soft: .06 })); b.add('chrome', cyl(.17, .21, .4, STEEL, 14, s * .75, 5.12, -23.1), cyl(.24, .24, .06, STEEL, 14, s * .75, 5.34, -23.1)); bollard(b, [s * 1.35, 4.46, -21.9], .9); b.add('metal', rod([s * .7, 4.75, -23.5], [s * .1, 4.7, -26.2], .045, 0x8b9093, .045, 5)); for (const z of [-23.7, -22.65]) eye(b, h, z, 4.62, .16, { plug: 0xdfe0dd }); inlay(b, h, { z0: -21.95, z1: -21.35, low: 4.42, high: 4.54, round: .2, hex: 0xd8d9d6, slot: 'chrome', n: 1, sides: 2 }); for (const [x, z] of [[1.48, -21.1], [1.91, -19.1]]) eye(b, h, z, 1.18, .15, { thick: .018, slot: 'gel', hex: 0xe6e6e2 }); }
}

/** The dark wheelhouse with windows that lean outward, on its white trunk; masts, radars, domes, searchlights and whips above it. `whips` z of their foot and tip. */
export function wheelhouse(b, { dark, roof, pad: hatch, skirt = WHITE, dome = .58, mastHex = dark, whips = [-6.55, -5.4] }) {
  const glass = { 0: [[.03, .97]], 1: [[.05, .95]], 2: [[.03, .3], [.33, .6]] }, foot = [[.8, -12.35], [2.0, -11.45], [2.1, -7.6], [2.0, -6.4]], brim = [[.88, -13.25], [2.16, -12.0], [2.23, -7.2], [2.18, -5.4], [.95, -4.4]];
  prism(b, { low: [[1.2, -14.6], [2.2, -12.4], [2.24, -7.4], [2.14, -5.75]], high: [[.86, -12.75], [2.08, -11.75], [2.14, -7.4], [2.05, -6.1]], y0: 5.0, y1: 6.5, hex: skirt });
  prism(b, { low: [...foot, [.8, -5.75]], high: brim, y0: 6.45, y1: 7.72, hex: dark, glass: { ...glass, 3: [], 4: [[.08, .92]], 5: [[.06, .94]] }, sill: .14, head: .86, pane: 0x252c31, under: dark }); face(b, [[2.05, 5.05, -6.5], [2.0, 5.05, -5.75], [2.02, 6.5, -6.4], [2.02, 6.5, -6.4]], dark, [0, 6, -7]);
  prism(b, { low: brim.map(([x, z]) => [x + .06, z + (z < -9 ? -.08 : .08)]), high: brim.map(([x, z]) => [x * .93, z + (z < -9 ? .35 : -.25)]), y0: 7.72, y1: 7.95, hex: roof, top: roof, under: dark }); b.add('gel', box(1.6, .02, 2.6, hatch, 0, 7.97, -9.6));
  const M = (p, q, r, n = 6) => b.add('gel', rod(p, q, r, mastHex, r, b.far ? 3 : n)); for (const s of [-1, 1]) { b.add('gel', put(box(.34, 1.5, .55, mastHex), { at: [s * 1.38, 8.45, -6.85], rot: [0, 0, s * .28] })); } b.add('gel', box(2.7, .28, .6, mastHex, 0, 9.12, -6.85), box(.5, 1.6, .62, mastHex, 0, 9.75, -7.0)); M([0, 9.2, -7.1], [0, 13.7, -7.2], .15, 10);
  for (const y of [13.15, 11.1]) { M([-1.45, y, -7.1], [1.45, y, -7.1], .045); if (!b.far) for (const s of [-1, 1]) { M([s * .95, y, -7.1], [s * .55, y - .42, -7.1], .035); M([s * .55, y - .42, -7.1], [0, y - .42, -7.1], .035); b.add('gel', cyl(.1, .1, .2, DARK, 10, s * 1.45, y + .06, -7.1), ball(.07, 0xf0f0ee, s * .62, y + .2, -7.1)); } }
  for (const [y, z, w, turn] of [[10.35, -8.35, 2.1, .25], [9.35, -8.85, 2.1, -.5]]) { b.add('gel', box(.42, .1, -7.1 - z, mastHex, 0, y - .5, (z - 7.1) / 2), cyl(.2, .24, .42, 0xf4f4f1, b.far ? 5 : 12, 0, y - .24, z), put(box(w, .13, .15, 0xf4f4f1), { at: [0, y + .04, z], rot: [0, turn, 0] })); }
  for (const s of [-1, 1]) { b.add('gel', cyl(.09, .1, .8, mastHex, b.far ? 4 : 10, s * 2.08, 8.1, -5.4)); radome(b, [s * 2.08, 8.4, -5.4], dome, dome * 2.1, { foot: 0xe9e9e5, footHigh: .06 }); b.add('gel', rod([s * 1.34, 9.2, whips[0]], [s * 1.36, 17.2, whips[1]], .035, 0xf0f0ee, .012, b.far ? 3 : 5)); }
  anchorlight(b, [0, 13.95, -7.2]); if (b.far) return;
  for (const s of [-1, 1]) { b.add('gel', rod([s * .22, 9.3, -6.85], [s * .22, 13.4, -7.0], .022, mastHex, .022, 4), cyl(.16, .2, .3, 0xf4f4f1, 12, s * 1.2, 8.1, -9.9), cyl(.24, .24, .34, 0xf4f4f1, 14, s * 1.2, 8.52, -9.9, Math.PI / 2)); b.add('pane', cyl(.2, .2, .02, 0x22282c, 14, s * 1.2, 8.52, -10.08, Math.PI / 2)); M([s * .5, 7.95, -12.2], [0, 9.0, -12.5], .03); } for (let i = 0; i < 13; i++) b.add('gel', box(.44, .025, .03, mastHex, 0, 9.5 + i * .3, -6.9)); M([0, 7.95, -12.7], [0, 9.15, -12.5], .035);
  b.add('gel', cyl(.34, .3, .16, 0xf4f4f1, 14, 0, 12.35, -7.55), ball(.12, 0xf4f4f1, 0, 11.75, -7.45)); for (const s of [-1, 1]) b.add('signal', put(hoopOf(.32), { at: [s * 2.2, 5.95, -6.9], rot: [0, Math.PI / 2, 0] }));
}
const hoopOf = r => { const rows = Array.from({ length: 19 }, (_, i) => { const a = i / 18 * Math.PI * 2; return Array.from({ length: 7 }, (_, j) => { const c = j / 6 * Math.PI * 2, q = r + Math.cos(c) * .07; return [Math.cos(a) * q, Math.sin(a) * q, Math.sin(c) * .07]; }); }); return sheet(rows, 0xd8411f, true); };

/** What lies under the terrace: the dark front of the saloon beside the side deck, from z = -5 to `end`. */
export function saloon(b, end, { hex = WHITE, glassFrom = -3.9 } = {}) { prism(b, { low: [[3.3, -5], [3.3, end - .5], [2.8, end]], y0: MAIN, y1: 4.78, hex }); for (const s of [-1, 1]) face(b, [[s * 3.33, 3.25, glassFrom + 1.2], [s * 3.33, 3.25, end - .6], [s * 3.33, 4.6, end - .6], [s * 3.33, 4.6, glassFrom]], 0x14181b, [0, 4, -2], { slot: 'pane' }); face(b, [[-4.1, MAIN, -4.55], [4.1, MAIN, -4.55], [4.1, 4.8, -4.55], [-4.1, 4.8, -4.55]], hex, [0, 4, -8]); }

/** The inner face of the bulwarks beside the working deck, with their caps. */
export function bulwarks(b, h, hex = WHITE) {
  const inner = z => h.halfAt(h.tAt(z, 3.4), 3.4) - .28, zs = h.stations.map(t => h.middle(t)).filter(z => z > -3.99 && z < (b.far ? 21 : 14.8)), top = z => h.sheer(h.tAtZ(z));
  for (const s of [-1, 1]) b.add('gel', sheet([zs.map(z => [s * inner(z), MAIN, z]), zs.map(z => [s * inner(z), top(z), z])], hex, s < 0), sheet([zs.map(z => [s * inner(z), top(z), z]), zs.map(z => [s * (h.halfAt(h.tAt(z, top(z)), top(z)) + .02), top(z) + .01, z])], hex, s < 0));
  b.near('gel', () => [-1, 1].flatMap(s => [-1.4, .5].map(z => box(.3, .35, .34, DARK, s * 4.15, 3.32, z))));
}

/** The knuckle-boom crane, folded: `at` the foot of its column, `lean` the direction the boom lies in. */
export function crane(b, [x, y, z], { boom = [[0, 4.7, .1], [.2, 4.6, 2.1], [.25, 1.9, 2.9]], hex = 0xf0f0ed, foot = [1.1, 1.35], neck = [.72, .8], high = 2.8 } = {}) {
  b.group([x, y, z], 0, g => { prism(g, { low: [[foot[0], -foot[1]], [foot[0], foot[1]]], high: [[neck[0], -neck[1]], [neck[0], neck[1]]], y0: 0, y1: high, hex, top: hex }); g.add('gel', cyl(.55, .6, .5, hex, g.far ? 6 : 18, 0, high + .2, 0));
    const arm = (p, q, w, d) => { const L = Math.hypot(...q.map((v, i) => v - p[i])), m = q.map((v, i) => (v + p[i]) / 2); g.add('gel', put(box(w, L, d, hex), { at: m, rot: [Math.atan2(q[2] - p[2], q[1] - p[1]), 0, -Math.atan2(q[0] - p[0], Math.hypot(q[1] - p[1], q[2] - p[2]))] })); }; arm([0, high + .3, 0], boom[0], .62, .6); arm(boom[0], boom[1], .5, .46); arm(boom[1], boom[2], .42, .4); if (g.far) return;
    arm([.0, high + .6, .5], [boom[0][0], boom[0][1] - .4, boom[0][2] + .75], .16, .16); g.add('metal', cyl(.34, .34, .3, 0x2a2e31, 16, boom[1][0] + .1, boom[1][1] - .55, boom[1][2] - .3, 0, 0, Math.PI / 2), rod([boom[2][0], boom[2][1], boom[2][2]], [boom[2][0], boom[2][1] - .5, boom[2][2]], .03, 0x5f6569, .03, 4)); g.add('rubber', pipe([[.34, high + .3, .2], [.42, boom[0][1] - .3, boom[0][2] + .2], [.36, boom[0][1] + .15, boom[0][2] + .6], [.36, boom[1][1], boom[1][2] - .2]], .05, 0x17191b, 5)); });
}
export { plate, rail, ensign, name, pipe, sheet, mix, box, cyl, rod, put, pad, Boat, STEEL };
