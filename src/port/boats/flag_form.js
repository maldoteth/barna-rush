import { mirror, lathe, cyl, box } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { inlay } from './hull.js';

/**
 * A smooth outline seen from above through measured points [x, z] on the starboard side, from the front to the back. A point given twice makes a corner.
 * @returns {{x: number, z: number, nx: number, nz: number}[]} `n` + 1 points at even distances with the direction that points outward; with `n` 0 only the measured points themselves
 */
export function trace(points, n = 40) {
  const P = [], runs = [[points[0]]];
  for (let i = 1; i < points.length; i++) { const p = points[i], q = points[i - 1]; if (p[0] === q[0] && p[1] === q[1]) runs.push([p]); else runs.at(-1).push(p); }
  for (const R of runs) for (let i = 0; i < R.length - 1; i++) {
    const a = R[i], b = R[i + 1], first = R[i - 1] ?? (a[0] === 0 ? [-b[0], b[1]] : [2 * a[0] - b[0], 2 * a[1] - b[1]]), last = R[i + 2] ?? (b[0] === 0 ? [-a[0], a[1]] : [2 * b[0] - a[0], 2 * b[1] - a[1]]);
    const gap = (p, q) => Math.max(1e-4, Math.hypot(p[0] - q[0], p[1] - q[1])) ** .5, t0 = 0, t1 = t0 + gap(first, a), t2 = t1 + gap(a, b), t3 = t2 + gap(b, last);
    for (let k = i ? 1 : 0; k <= 24; k++) { const t = mix(t1, t2, k / 24), l = (p, q, u, v) => [0, 1].map(j => (p[j] * (v - t) + q[j] * (t - u)) / (v - u)), A = l(first, a, t0, t1), B = l(a, b, t1, t2), C = l(b, last, t2, t3); P.push(l(l(A, B, t0, t2), l(B, C, t1, t3), t1, t2)); }
  }
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  let j = 0; const Q = n === 0 ? P.filter((p, i) => points.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6) && (!i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 1e-6)) : Array.from({ length: n + 1 }, (_, i) => { const d = L.at(-1) * i / n; while (j < P.length - 2 && d > L[j + 1]) j++; const u = (d - L[j]) / (L[j + 1] - L[j] || 1); return [Math.max(0, mix(P[j][0], P[j + 1][0], u)), mix(P[j][1], P[j + 1][1], u)]; });
  return Q.map(([x, z], i) => { const a = Q[i - 1] ?? (x < .01 ? [-Q[1][0], Q[1][1]] : Q[0]), b = Q[i + 1] ?? (x < .01 ? [-Q.at(-2)[0], Q.at(-2)[1]] : Q.at(-1)), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return { x, z, nx: dz / l, nz: -dx / l }; });
}

const inset = (p, d, y) => [Math.max(0, p.x - p.nx * d), y, p.z - p.nz * d];
/** A skin along an outline on both sides of the boat. `rows` from below to above: [inset, y], each a number or a function of the point. */
export function wrap(b, slot, T, rows, hex) { const val = (v, p, i) => typeof v === 'function' ? v(p, i) : v; b.add(slot, mirror(sheet(rows.map(([d, y]) => T.map((p, i) => inset(p, val(d, p, i), val(y, p, i)))), hex, true))); }

/** The outer and the inner half breadth of an outline at z; the inner one belongs to the part that turns back towards the bow. */
export function breadths(T) {
  let k = 0; T.forEach((p, i) => { if (p.z > T[k].z) k = i; });
  const read = (list, z) => { let x = 0; for (let i = 1; i < list.length; i++) { const a = list[i - 1], b = list[i]; if ((a.z - z) * (b.z - z) <= 0 && a.z !== b.z) x = Math.max(x, mix(a.x, b.x, (z - a.z) / (b.z - a.z))); } return x; };
  return { outer: z => read(T.slice(0, k + 1), z), inner: z => read(T.slice(k), z), front: T[0].z, back: T[k].z };
}
/** A flat floor or ceiling inside an outline, from z `from` to `to`. `y` a number or a function of z; `gap` leaves a margin at the edge; `inner` half breadth of an opening in the middle, as a function of z; `camber` lifts the middle. */
export function floor(b, slot, T, y, hex, { from = -1e3, to = 1e3, gap = 0, down = false, inner, camber = 0, n = b.far ? 7 : 26 } = {}) {
  const w = breadths(T), a = Math.max(from, w.front + gap), c = Math.min(to, w.back - gap), h = typeof y === 'function' ? y : () => y, soft = i => { const u = i / n; return from > w.front && to < w.back ? u : from > w.front ? Math.sin(u * Math.PI / 2) : to < w.back ? 1 - Math.cos(u * Math.PI / 2) : (1 - Math.cos(u * Math.PI)) / 2; };
  const rows = Array.from({ length: n + 1 }, (_, i) => { const z = mix(a, c, soft(i)), o = Math.max(0, w.outer(Math.min(w.back - .01, Math.max(w.front + .01, z))) - gap), i0 = Math.min(o, inner ? inner(z) : z > (T.at(-1).z) ? w.inner(z) + gap : 0); return [[i0, h(z) + camber, z], [mix(i0, o, .6), h(z) + camber * .8, z], [o, h(z), z]]; });
  b.add(slot, mirror(sheet(camber ? rows : rows.map(([p, , q]) => [p, q]), hex, !down)));
}

/**
 * The white rim of an upper deck: bulwark, rounded lower lip and ceiling in one piece. `low`, `high` heights (numbers or functions of z); `floor` height of the deck inside; `lean` how far the top leans in, a number or a function of the point;
 * `belly` how far the rim swells out between lip and top; `deep` how far the ceiling reaches in.
 */
export function rim(b, T, { low, high, floor: base, lean = .12, belly = 0, deep = .9, hex = 0xf2f1ec, thick = .22, inside = hex }) {
  const f = v => typeof v === 'function' ? p => v(p.z) : () => v, l = f(low), h = f(high), g = f(base), tall = p => h(p) - l(p), in_ = typeof lean === 'function' ? lean : () => lean, bowl = (u, d = 0) => p => in_(p) * u ** 1.8 - belly * Math.sin(Math.min(1, u * 1.4) * Math.PI) + d;
  if (b.far) return wrap(b, 'gel', T, [[deep, l], [.12, l], [0, p => l(p) + tall(p) * .22], [bowl(.7), p => l(p) + tall(p) * .7], [bowl(1), h], [bowl(1, thick), h], [bowl(1, thick), g]], hex);
  wrap(b, 'gel', T, [[deep, p => l(p) + .02], [.3, l], [.1, p => l(p) + .05], [.01, p => l(p) + .16], ...[.3, .45, .6, .75, .88].map(u => [bowl(u), p => l(p) + tall(p) * u]), [bowl(1), p => h(p) - .05], [bowl(1, .06), h]], hex);
  wrap(b, 'gel', T, [[bowl(1, .06), h], [bowl(1, thick - .04), h], [bowl(1, thick), p => h(p) - .05], [bowl(1, thick), p => Math.min(g(p), h(p) - .05)]], inside);
}

/** A crowned lid over an outline whose rings shrink towards [0, z]: `rows` from the edge to the middle, [share of the outline, y]. */
export function crown(b, slot, T, z, rows, hex) { b.add(slot, mirror(sheet(rows.map(([s, y]) => T.map(p => [p.x * s, typeof y === 'function' ? y(p) : y, mix(z, p.z, s)])), hex, true))); }

/** A plate with a soft edge, for hardtops and platforms: `y` its upper side. */
export function plateau(b, T, y, thick, { hex = 0xf2f1ec, soft = Math.min(.12, thick * .45), under = hex, slot = 'gel', camber = 0, twice } = {}) {
  const top = y, low = y - thick; wrap(b, slot, T, b.far ? [[0, low], [0, top]] : [[soft, low], [soft * .2, low + soft * .35], [0, low + soft], [0, top - soft], [soft * .3, top - soft * .25], [soft, top]], hex);
  floor(b, slot, T, top, hex, { gap: b.far ? 0 : soft, camber }); floor(b, slot, T, low, under, { gap: b.far ? 0 : soft, down: true });
}

/** A plate standing off the centreline, given by its whole outline [[x, z], ...] going round with the bow at the start and starboard first; repeated to port. */
export function island(b, points, y, thick, { hex = 0xf2f1ec, slot = 'gel', twice = true, n = b.far ? 8 : 26, soft = Math.min(.1, thick * .45), under = hex, dome = 0 } = {}) {
  const P = loop(points, n), c = P.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), ring = (d, yy) => [...P, P[0]].map(([x, z]) => { const l = Math.hypot(x - c[0], z - c[1]) || 1; return [x - (x - c[0]) / l * d, yy, z - (z - c[1]) / l * d]; }), hub = yy => [...P, P[0]].map(() => [c[0], yy, c[1]]);
  const rows = b.far ? [ring(0, y - thick), ring(0, y), hub(y + dome)] : [hub(y - thick), ring(soft, y - thick), ring(0, y - thick + soft), ring(0, y - soft), ring(soft * .4, y - soft * .2), ring(soft, y), ...(dome ? [ring(Math.abs(P[0][1] - c[1]) * .4, y + dome * .75)] : []), hub(y + dome)];
  const g = sheet(rows, hex, true, true); b.add(slot, twice ? mirror(g) : g);
}
/** A closed smooth line through points [x, z], `n` points long. */
export function loop(points, n) {
  const m = points.length, out = []; for (let i = 0; i < n; i++) { const u = i / n * m, k = Math.floor(u), t = u - k, [a, p, q, c] = [-1, 0, 1, 2].map(d => points[(k + d + m) % m]); out.push([0, 1].map(j => .5 * (2 * p[j] + (q[j] - a[j]) * t + (2 * a[j] - 5 * p[j] + 4 * q[j] - c[j]) * t * t + (3 * p[j] - a[j] - 3 * q[j] + c[j]) * t ** 3))); }
  return out;
}

/** An upright side wall for inlay(): its half breadth is `x`, a number or [[z, half breadth], ...]; `lean` metres inward per metre above `foot`. */
export function side(x, { lean = 0, foot = 0 } = {}) { const X = curve(x); return { tAt: z => z, at: (z, y) => [X(z) - lean * (y - foot), y, z], out: z => { const e = .05, d = (X(z + e) - X(z - e)) / (2 * e), l = Math.hypot(1, d, lean); return [1 / l, lean / l, -d / l]; } }; }
/** The wall itself from z0 to z1 between the heights `low` and `high`. */
export function panel(b, x, z0, z1, low, high, hex, { slot = 'gel', n = b.far ? 3 : 14, rows = 1, lean = 0, foot = 0, inward = false } = {}) { const X = curve(x), lo = curve(low), hi = curve(high); b.add(slot, mirror(sheet(Array.from({ length: rows + 1 }, (_, k) => Array.from({ length: n + 1 }, (_, i) => { const z = mix(z0, z1, i / n), y = mix(lo(z), hi(z), k / rows); return [X(z) - lean * (y - foot), y, z]; })), hex, !inward))); }

/** A window in the skin `h` (a hull or side()), with the options of inlay(); from afar a plain pane of two triangles in the same place. */
export function pane(b, h, o) {
  if (!b.far) return inlay(b, h, o); const { z0, z1, low, high, slot = 'pane', hex = 0x14191d } = o, spot = (z, y) => { const t = h.tAt(z, y), p = h.at(t, y), n = h.out(t, y); return p.map((v, i) => v + n[i] * .08); };
  b.add(slot, mirror(sheet([low, high].map(y => [z0, z1].map(z => spot(z, y))), hex, true)));
}

/** A polished oval eye in the skin for mooring lines: a ring round a dark hole at p, turned to the direction o; for one side of the boat. */
export function eyelet(b, p, o, r = .27, sides = 1) {
  const l = Math.hypot(o[0], o[2]) || 1, u = [-o[2] / l, 0, o[0] / l], v = [o[1] * u[2] - o[2] * u[1], o[2] * u[0] - o[0] * u[2], o[0] * u[1] - o[1] * u[0]], n = b.close ? 24 : 12, at = (a, k, d) => p.map((c, i) => c + u[i] * Math.cos(a) * r * 1.35 * k + v[i] * Math.sin(a) * r * k + o[i] * d), A = Array.from({ length: n + 1 }, (_, i) => i / n * Math.PI * 2), both = g => sides === 2 ? mirror(g) : g;
  b.near('chrome', () => both(pipe(A.map(a => at(a, 1, .03)), r * .27, 0xd9dcde, b.close ? 8 : 5))); b.near('pane', () => [both(sheet([A.map(a => at(a, .95, .035)), A.map(() => at(0, 0, .035))], 0x0a0d12)), both(sheet([A.map(a => at(a, .95, .035)), A.map(() => at(0, 0, .035))], 0x0a0d12, true))]);
}

/** A radome of radius r on a foot: a ball, or with `tall` a cylinder with a round head. */
export function radome(b, [x, y, z], r, { tall = 0, foot = .2, hex = 0xf4f4f1 } = {}) {
  const n = b.far ? 2 : b.close ? 11 : 7, neck = r * .62, prof = [[neck, 0], [neck, foot]]; if (tall) { prof.push([r, foot + r * .3], [r, foot + r * .3 + tall]); for (let i = 1; i <= n; i++) { const a = i / n * Math.PI / 2; prof.push([Math.max(.001, r * Math.cos(a)), foot + r * .3 + tall + r * Math.sin(a)]); } } else for (let i = 0; i <= n * 1.5; i++) { const a = mix(-.9, Math.PI / 2, i / Math.floor(n * 1.5)); prof.push([Math.max(.001, r * Math.cos(a)), foot + r * (.78 + Math.sin(a))]); }
  b.add('gel', lathe(prof, hex, b.far ? 6 : b.close ? 26 : 16, x, y, z)); b.fine('gel', () => cyl(r * 1.004, r * 1.004, .025, 0xdcdcd8, 24, x, y + foot + (tall ? r * .3 : r * .78), z));
}

/**
 * An awning like the petal of a flower at the after end of a deck: `edge` its outline from the ship's side round to the middle, `root` the line where it leaves the deck above, both [[x, z], ...] on the starboard side;
 * `y` height of its rim, `rise` how much higher its root is, `ribs` number of folds.
 */
export function petal(b, edge, root, y, rise, { ribs = 5, hex = 0xf0eee8, under = 0xd9d3c4, steel = 0xc9cdd0 } = {}) {
  const step = b.far ? 1 : b.close ? 4 : 2, n = ribs * step, E = trace(edge, n), R = trace(root, n), fold = i => Math.abs(Math.sin(i / n * ribs * Math.PI)) ** .8, level = b.far ? [0, 1] : b.close ? [0, .2, .5, .8, 1] : [0, .35, .7, 1];
  const at = (i, u, d = 0) => { const e = E[i], r = R[i], q = Math.sin(u * Math.PI / 2); return [mix(e.x, r.x, u), y + .42 * Math.sin(i / n * Math.PI) * (1 - u) + rise * q - .15 * fold(i) * Math.sin(u * Math.PI) - d, mix(e.z, r.z, u)]; };
  b.add('cloth', mirror(sheet(level.map(u => E.map((_, i) => at(i, u))), hex, true))); b.add('cloth', mirror(sheet(level.map(u => E.map((_, i) => at(i, u, .05))), under, false)));
  if (b.far) return; b.add('chrome', mirror(pipe(E.map((_, i) => at(i, 0, .02)), .045, steel, 6))); for (let k = 1; k < ribs; k++) b.add('chrome', mirror(pipe([.0, .5, 1].map(u => at(k * step, u, .09)), .025, steel, 4)));
}

/** A boat on its chocks under a winter cover: `hull` its colour below the edge of the cover. */
export function covered(b, at, turn, long, wide, { hull = 0xeeede8, cover = 0xe8e2d0, high = .75, hump = .55 } = {}) {
  b.group(at, turn, g => { const n = g.close ? 16 : 10, T = Array.from({ length: n + 1 }, (_, i) => i / n), w = t => wide / 2 * Math.min(1, Math.sqrt(1 - (1 - Math.min(1, t / .62)) ** 2) + .015), edge = t => high + .22 * (1 - t) ** 2, z = t => mix(-long / 2, long / 2, t), top = t => edge(t) + hump * Math.sin(Math.min(1, t * 1.15) * Math.PI) ** .6 * (.7 + .3 * Math.sin(t * 9));
    g.add('gel', mirror(sheet([T.map(t => [w(t) * .12, .12 + .5 * (1 - t) ** 3, z(t) + .5 * (1 - t)]), T.map(t => [w(t) * .72, .3 + .4 * (1 - t) ** 2, z(t) + .25 * (1 - t)]), T.map(t => [w(t), edge(t), z(t)])], hull, true)), sheet([[[-w(1), .1, z(1)], [w(1), .1, z(1)]], [[-w(1), edge(1), z(1)], [w(1), edge(1), z(1)]]], hull));
    g.add('cloth', mirror(sheet([T.map(t => [w(t) * 1.02, edge(t) - .1, z(t)]), T.map(t => [w(t) * .97, edge(t) + .06, z(t)]), T.map(t => [w(t) * .45, mix(edge(t), top(t), .85), z(t)]), T.map(t => [0, top(t), z(t)])], cover, true)), sheet([[[-w(1), edge(1), z(1)], [w(1), edge(1), z(1)]], [[-w(1) * .4, top(1), z(1)], [w(1) * .4, top(1), z(1)]]], cover)); g.near('timber', () => [-.28, .26].map(u => box(wide * .8, .22, .16, 0x8a6a40, 0, .11, u * long))); });
}
/** What differs between the two sides: `make` builds on a small Boat of its own, to starboard as always; it is turned over to port. */
export const toPort = (b, make) => b.group([0, 0, 0], 0, make, [-1, 1, 1]);
