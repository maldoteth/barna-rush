import { mirror, rod, box, cyl, put, plate } from '../../kit.js';
import { curve, mix, ease, sheet, pipe } from './lines.js';
import { plan, grid, vAt, lid } from './house.js';
import { hoop } from './boat.js';
import { inlay } from './hull.js';

/**
 * The lines of a hull measured from photographs, with the same interface as lines(), so that decks, bulwarks, windows and strakes of the kit fit it.
 * All places are metres of the boat, not shares of its length.
 * `z0`, `z1` ends at the height of the sheer; `stem`, `stern` [[y, z]]: where the hull ends at height y; `fore`, `after`: between these z the stations stand upright;
 * `sheer` a list of runs [[z, y], ...]: between two runs the sheer jumps; `table` [[y, [[distance aft of the stem, half breadth], ...]], ...];
 * `tuck` [length, inward], or a function of y that gives them, rounds the after corners in plan; `relief(z, y)` is added to the half breadth, for steps in the skin; `breaks` z that need a station.
 */
export function surveyed(spec, far) {
  const { z0, z1, fore, after, depth = .8, bilge = 2.2, tuck, relief, table, count = 54, countFar = 14 } = spec;
  const stem = curve(spec.stem), stern = curve(spec.stern), runs = spec.sheer.map(run => ({ from: run[0][0], y: curve(run) })), rows = table.map(([y, half]) => [y, curve(half)]);
  const long = z1 - z0, corner = typeof tuck === 'function' ? tuck : () => tuck || [0, 0], tAtZ = z => (z - z0) / long, middle = t => z0 + long * t;
  const sheerTrue = t => { const z = middle(t); let run = runs[0]; for (const r of runs) if (z >= r.from - 1e-6) run = r; return run.y(z); };
  const zAt = (t, y) => { const z = middle(t); return z < fore ? mix(stem(y), fore, (z - z0) / (fore - z0)) : z > after ? mix(after, stern(y), (z - after) / (z1 - after)) : z; };
  const tAt = (z, y) => { const a = stem(y), e = stern(y), m = z < fore ? z0 + (z - a) / (fore - a) * (fore - z0) : z > after ? after + (z - after) / (e - after) * (z1 - after) : z; return Math.max(0, Math.min(1, tAtZ(m))); };
  const half = (z, y) => {
    const s = Math.max(0, z - stem(y)), dry = Math.max(rows[0][0], y), at = rows.length > 1 ? curve(rows.map(([h, f]) => [h, f(s)]))(dry) : rows[0][1](s), wet = y < 0 ? Math.max(0, 1 - Math.min(1, -y / depth) ** bilge) : 1;
    const end = stern(y) - z, [length, inward] = corner(y), round = length && end < length ? inward * (1 - Math.sqrt(Math.max(0, 1 - (1 - Math.max(0, end) / length) ** 2))) : 0;
    return Math.max(.004, at * wet - round + (relief ? relief(z, y) : 0));
  };
  const n = far ? countFar : count, stations = Array.from({ length: n + 1 }, (_, i) => (i / n) ** 1.2), add = t => { if (t >= 0 && t <= 1 && !stations.some(s => Math.abs(s - t) < 1e-6)) stations.push(t); };
  for (const run of runs.slice(1)) { add(tAtZ(run.from) - 1e-5); add(tAtZ(run.from)); }
  for (const z of spec.breaks || []) add(tAtZ(z));
  const bend = Math.max(corner(0)[0], corner(3)[0]); if (bend) for (const q of far ? [.3, .75] : [.02, .06, .12, .2, .3, .42, .6, .8, 1]) add(1 - q * bend / long);
  stations.sort((a, b) => a - b);
  const between = f => (t, y) => { let i = 0; while (i < stations.length - 2 && t > stations[i + 1]) i++; const a = stations[i], b = stations[i + 1]; return mix(f(a, y), f(b, y), (t - a) / (b - a)); };
  const halfAt = between((t, y) => half(zAt(t, y), y)), at = (t, y) => [halfAt(t, y), y, zAt(t, y)];
  const out = (t, y) => { const e = .004, a = at(Math.max(0, t - e), y), b = at(Math.min(1, t + e), y), c = at(t, y - .03), d = at(t, y + .03), u = b.map((v, i) => v - a[i]), v = d.map((q, i) => q - c[i]), m = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(...m) || 1, s = m[0] < 0 ? -1 : 1; return m.map(q => q * s / l); };
  return { spec, far, sheer: between(sheerTrue), sheerTrue, halfAt, zAt, tAt, at, out, stations, depth, half: Math.max(...stations.map(t => half(zAt(t, 2), 2))), middle, tAtZ };
}

/**
 * The skin of a surveyed hull in bands of colour from the keel up. band: { rows: heights, numbers or functions of z; hex, slot, from, to: only between these z; end: how the band is closed at the stern:
 * undefined open, or { bulge } across the whole breadth }. The stem is closed by a rounded strip. Heights above the sheer are cut off at it.
 */
export function skin(b, h, bands) {
  for (const { rows, hex, slot = 'gel', from = -1e9, to = 1e9, end } of bands) {
    const T = h.stations.filter(t => h.middle(t) >= from - 1e-3 && h.middle(t) <= to + 1e-3), height = (y, t) => Math.min(typeof y === 'function' ? y(h.middle(t)) : y, h.sheerTrue(t));
    b.add(slot, mirror(sheet(rows.map(y => T.map(t => h.at(t, height(y, t)))), hex, true)));
    if (h.middle(T[0]) < h.spec.z0 + .01) { const front = rows.map(y => h.at(0, height(y, 0))); b.add(slot, sheet(front.map(([x, y, z]) => [-1, -.6, 0, .6, 1].map(u => [x * u, y, z - x * .3 * (1 - u * u)])), hex, true)); }
    if (!end) continue;
    const n = b.far ? 4 : 14, rim = rows.map(y => h.at(1, height(y, 1)));
    b.add(slot, sheet(rim.map(([x, y, z]) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n * 2 - 1; return [x * u, y, z + (end.bulge || 0) * (1 - u * u)]; })), hex));
  }
}

/** Closes the top of a bow between the two bulwarks: a small deck at the height of the sheer, `long` metres from the stem, with its after face down to `down` metres below. */
export function breasthook(b, h, { long = 2, down = .6, hex = 0xf2f1ec, slot = 'gel' } = {}) {
  const T = h.stations.filter(t => h.middle(t) < h.spec.z0 + long), P = T.map(t => { const y = h.sheerTrue(t) + .045, [x, , z] = h.at(t, h.sheerTrue(t)); return [Math.max(.02, x - .02), y, z]; }), [x, y, z] = P.at(-1), low = Math.max(.02, h.halfAt(T.at(-1), y - down) - .08);
  b.add(slot, sheet(P.map(([a, c, d]) => [[-a, c, d], [a, c, d]]), hex, true), sheet([[[-low, y - down, z], [low, y - down, z]], [[-x, y, z], [x, y, z]]], hex));
}

/**
 * A surface drawn through outlines seen from above, one inside or above the other: edges of decks, visors, domed roofs, coamings.
 * ring: { p: outline (fields of plan()) or a function of v, y: height, a number or [[z, y]] }. Going from ring to ring the surface faces outward when it climbs and up when it moves inward.
 * `domes` { index of a ring: steps }: between that ring and the next the surface is domed instead of straight. `from`, `to` the part of |v| that is drawn; a ring given twice makes a hard edge.
 */
export function loft(b, rings, { slot = 'gel', hex = 0xf2f1ec, from = 0, to = 1, domes = {}, extra = [], corner = 2 } = {}) {
  const P = rings.map(r => ({ p: typeof r.p === 'function' ? r.p : plan(r.p), y: curve(r.y) })), all = grid(b.far, [from, to, ...extra], corner);
  const row = (r, v) => { const [x, z] = r.p(v); return [x, r.y(z), z]; };
  for (const V of from > 0 ? [all.filter(v => v <= -from + 1e-6 && v >= -to - 1e-6), all.filter(v => v >= from - 1e-6 && v <= to + 1e-6)] : [all.filter(v => Math.abs(v) <= to + 1e-6)]) {
    const rows = [];
    P.forEach((r, i) => {
      rows.push(V.map(v => row(r, v)));
      const steps = domes[i] && (b.far ? Math.min(3, domes[i]) : domes[i]);
      if (steps) for (let k = 1; k < steps; k++) { const q = k / steps; rows.push(V.map(v => { const a = row(r, v), c = row(P[i + 1], v), reach = Math.hypot(a[0] - c[0], a[2] - c[2]), high = mix(q, 1 - (1 - q) ** 2, ease(.4, 2.2, reach)); return [mix(a[0], c[0], q), mix(a[1], c[1], high), mix(a[2], c[2], q)]; })); }
    });
    b.add(slot, sheet(rows, hex, true));
  }
}

/** Posts for a window band of house() so that glass shows only between the given pairs of z on the sides; `front` u of slim pillars in the rounded front. Returns { start, end, posts }. */
export function panes(p, spans, { front = [], slim = .006 } = {}) {
  const u = z => vAt(p, z), sorted = [...spans].sort((a, c) => a[0] - c[0]), posts = front.map(q => [q, slim]);
  for (let i = 1; i < sorted.length; i++) { const a = u(sorted[i - 1][1]), c = u(sorted[i][0]); posts.push([(a + c) / 2, Math.max(.002, c - a)]); }
  return { start: front.length ? 0 : u(sorted[0][0]), end: u(sorted.at(-1)[1]), posts };
}

/** A path along an outline at height y, for rails and lights: from u = |v| `from` to `to` on starboard, or right round the stern when `round` is set. */
export function along(p, y, { from = .4, to = 1, inset = .1, n = 24, round = false } = {}) {
  const f = typeof p === 'function' ? p : plan(p), H = curve(y), at = v => { const e = 1e-3, [x, z] = f(v), a = f(v - e), c = f(Math.min(1, v + e)), nx = c[1] - a[1], nz = a[0] - c[0], l = Math.hypot(nx, nz) || 1; return [x - nx / l * inset, H(z), z - nz / l * inset]; };
  const half = Array.from({ length: n + 1 }, (_, i) => at(mix(from, to, i / n)));
  return round ? [...half, ...half.slice(0, -1).reverse().map(([x, yy, z]) => [-x, yy, z])] : half;
}

/** A flat plate cut to an outline [[z, y], ...] standing on edge at x, `thick` metres; both sides unless `side` is given. */
export function standing(b, outline, x, { thick = .08, slot = 'gel', hex = 0xf2f1ec, side } = {}) {
  const area = outline.reduce((s, [z, y], i) => { const [q, r] = outline[(i + 1) % outline.length]; return s + z * r - q * y; }, 0), g = plate(area > 0 ? outline : [...outline].reverse(), thick, hex);
  g.rotateY(-Math.PI / 2); b.add(slot, side ? put(g, { at: [side * x, 0, 0] }) : [put(g.clone(), { at: [x, 0, 0] }), put(g, { at: [-x, 0, 0] })]);
}

/** A round porthole with a steel ring, following the skin. */
export function porthole(b, h, z, y, r, { hex = 0x14191d } = {}) {
  if (b.far) return;
  inlay(b, h, { z0: z - r, z1: z + r, low: y - r, high: y + r, round: .5, hex, frame: .04, n: 1 });
}

/** A steel ring lying on the skin: mooring eyes, emblems. `sides` mirrors it. */
export function eye(b, h, z, y, r, { thick = r * .2, slot = 'chrome', hex = 0xc9cdd0, plug } = {}) {
  if (b.far) return;
  const t = h.tAt(z, y), p = h.at(t, y), o = h.out(t, y), turn = Math.atan2(o[0], o[2]), tilt = -Math.asin(Math.max(-1, Math.min(1, o[1])));
  for (const s of [-1, 1]) { b.add(slot, put(hoop(r, thick, hex), { at: [s * (p[0] + .01), p[1], p[2]], rot: [tilt, s * turn, 0] })); if (plug !== undefined) b.add('gel', put(cyl(r * .95, r * .95, .02, plug, 14, 0, 0, 0, Math.PI / 2), { at: [s * p[0], p[1], p[2]], rot: [tilt, s * turn, 0] })); }
}

/** A satellite dome with an upright side and a round top, black or white foot. */
export function radome(b, [x, y, z], r, high, { hex = 0xf4f4f1, foot = 0x17191c, footHigh = .12 } = {}) {
  const m = b.far ? 7 : b.close ? 24 : 16, ring = (rr, yy) => Array.from({ length: m + 1 }, (_, i) => { const a = i / m * Math.PI * 2; return [x + Math.cos(a) * rr, y + yy, z + Math.sin(a) * rr]; }), cap = high - r, steps = b.far ? 2 : 6;
  b.add('gel', cyl(r * .7, r * .55, footHigh, foot, m, x, y + footHigh / 2, z));
  b.add('gel', sheet([ring(r * .8, footHigh), ring(r * .95, footHigh + .06), ring(r, footHigh + .2), ...Array.from({ length: steps + 1 }, (_, i) => { const a = i / steps * Math.PI / 2; return ring(Math.max(.001, r * Math.cos(a)), cap + r * Math.sin(a)); })], hex, true, true));
}

/** An open flight of steps between two decks, with rails: from the lower end [x, y, z] up `rise` over `run` towards +z when run is positive. */
export function flight(b, [x, y, z], w, run, rise, { steps = Math.round(rise / .21), hex = 0xe9e8e3, wood = 0x997d5e } = {}) {
  if (b.far) return;
  b.add('teak', Array.from({ length: steps }, (_, i) => box(w, .045, Math.abs(run) / steps * .95, wood, x, y + rise * (i + 1) / steps, z + run * (i + .5) / steps)));
  for (const s of [-1, 1]) {
    b.add('gel', rod([x + s * w / 2, y, z], [x + s * w / 2, y + rise, z + run], .05, hex, .05, 5));
    b.add('chrome', pipe([[x + s * w / 2, y, z], [x + s * w / 2, y + .95, z], [x + s * w / 2, y + rise + .95, z + run], [x + s * w / 2, y + rise, z + run]], .02, 0xd3d7da, 5));
  }
}

/**
 * A flush panel on both sides of a superstructure, between two curves: glass let into a white flank, a sweep of paint, louvres.
 * `X(z, y)` gives the half breadth there; `lo`, `hi` heights as numbers or [[z, y]]; `off` lifts the panel from the flank. Where `hi` falls below `lo` nothing is drawn. `back` turns the panel inward.
 */
export function flank(b, X, { z0, z1, lo, hi, off = 0, slot = 'gel', hex = 0xf2f1ec, n = Math.max(2, Math.round((z1 - z0) / (b.far ? 4 : .9))), rows = b.far ? 1 : 3, side, back = false }) {
  const a = curve(lo), c = curve(hi), zs = Array.from({ length: n + 1 }, (_, i) => mix(z0, z1, i / n)), g = sheet(Array.from({ length: rows + 1 }, (_, k) => zs.map(z => { const y = mix(a(z), Math.max(a(z), c(z)), k / rows); return [X(z, y) + off, y, z]; })), hex, !back);
  if (!side) b.add(slot, mirror(g)); else b.add(slot, side > 0 ? g : put(mirror(g), {}));
}

/** The flat top of a hull that is closed at the stern by a curved face: a sheet from side to side at height y, between two z, `inset` from the skin, following a bulge of the stern. */
export function floorTo(b, h, { z0, y, inset = .1, bulge = 0, slot = 'teak', hex = 0x997d5e, level = y }) {
  const P = h.stations.filter(t => h.zAt(t, level) > z0).map(t => { const [x, , z] = h.at(t, level); return [Math.max(.01, x - inset), z]; }), last = P.at(-1), n = b.far ? 3 : 8;
  const ring = [[Math.max(.01, h.halfAt(h.tAt(z0, level), level) - inset), z0], ...P.slice(0, -1), ...Array.from({ length: n + 1 }, (_, i) => { const u = 1 - i / n; return [last[0] * u, last[1] + bulge * (1 - u * u) - inset]; })];
  b.add(slot, sheet(ring.map(([x, z]) => [[-x, y, z], [0, y, z], [x, y, z]]), hex, true));
}

/** The same outline, `d` smaller on every side. */
export const inner = (p, d) => ({ ...p, front: p.front + d, back: p.back - d, half: p.half - d, aft: (p.aft ?? p.half) - d });

/**
 * An open after deck in one piece with the roof before it: soffit, sloping edge, coaming, floor.
 * `low`, `top` outlines (fields of plan()) of the lower and the upper edge, `lowY`, `topY` their heights along z; `floor` height of the deck inside; `steps` z where `topY` steps;
 * `start` leaves out what lies before that z; `dome` steps of the domed front; `teakFrom` z where the floor begins; `lights` [[z, [x, ...]], ...] in the ceiling.
 */
export function tier(b, { low, lowY, top, topY, floor, steps = [], start, dome = 0, teakFrom, lights = [], hex = 0xf2f1ec, under = 0xe9e7e0, wood = 0x997d5e }) {
  const extra = steps.map(z => vAt(plan(top), z)), from = start === undefined ? 0 : vAt(plan(low), start), inside = inner(top, .2), raise = (pts, d) => typeof pts === 'number' ? pts + d : pts.map(([z, y]) => [z, y + d]);
  loft(b, [{ p: inner(low, .3), y: raise(lowY, .03) }, { p: low, y: lowY }, { p: low, y: lowY }, { p: inner(low, -.02), y: raise(lowY, .1) }, { p: inner(top, -.03), y: raise(topY, -.09) }, { p: inner(top, .06), y: topY }, { p: inner(top, .06), y: topY }, { p: inside, y: topY }, { p: inside, y: topY }, { p: inside, y: floor }], { hex, from, extra, domes: dome ? { 3: dome } : {}, corner: 3 });
  const y = curve(raise(lowY, .03)); lid(b, plan(inner(low, .29)), y, { hex: under, down: true, after: start }); lid(b, plan(inside), floor, { slot: 'teak', hex: wood, after: teakFrom });
  if (!b.far) for (const [z, xs] of lights) for (const x of xs) for (const s of [-1, 1]) b.lamp([s * x, y(z) - .006, z], .05);
}
