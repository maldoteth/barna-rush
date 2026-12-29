import { mirror, rod, cyl, ball, box, put, torus } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { inlay, lines } from './hull.js';
import { plan, grid, fin } from './house.js';
import { pad } from './boat.js';
import { WHITE, STEEL, TEAK, CREAM } from './outfit.js';

/**
 * The side of a superstructure as a surface: `half` is its half breadth, a number, [[z, x]] or a function of (z, y).
 * It answers as a hull does, so that inlay(), strake() and the functions below can work on it.
 */
export function skin(half) {
  const f = typeof half === 'function' ? half : curve(half);
  return { tAt: z => z, at: (z, y) => [f(z, y), y, z], out: (z, y) => { const e = .02, dz = (f(z + e, y) - f(z - e, y)) / (2 * e), dy = (f(z, y + e) - f(z, y - e)) / (2 * e), l = Math.hypot(1, dy, dz); return [1 / l, -dy / l, -dz / l]; } };
}

/** The sheer of lines() from heights given over z instead of t: [[z, y], ...] from bow to stern. `spec` needs z0, z1, bow and aft. */
export function sheerOf(spec, points) {
  const { tAt } = lines({ beam: 1, ...spec, sheer: 1 }), list = points.map(([z, y]) => [tAt(z, y), y]);
  return list.filter(([t], i) => i === 0 || t > list[i - 1][0] + 1e-4);
}

/**
 * A plate that follows a skin between two lines `low` and `high` ([[z, y]]) from z0 to z1: fashion plates, arches, sweeping bulwarks.
 * `thick` its depth inward, `plump` how far its middle swells out, `off` its distance from the skin; `side` 1 draws it only to starboard, -1 only to port. Sharp ends come from lines that meet.
 */
export function ribbon(b, s, { z0, z1, low, high, thick = .12, plump = 0, off = 0, slot = 'gel', hex = WHITE, step = .8, n, twice = true, inside = true, side = 0 }) {
  const lo = curve(low), hi = curve(high), count = n ?? (b.far ? Math.max(4, Math.round((z1 - z0) / 2.4)) : Math.max(6, Math.round((z1 - z0) / step))), outer = plump && !b.far ? [0, .12, .35, .65, .88, 1] : [0, 1];
  const rows = Array.from({ length: count + 1 }, (_, i) => {
    const z = mix(z0, z1, i / count), a = lo(z), c = Math.max(a, hi(z)), at = (u, d) => { const y = mix(a, c, u), q = s.tAt(z, y), p = s.at(q, y), o = s.out(q, y); return [p[0] + o[0] * d, p[1], p[2] + o[2] * d]; };
    const face = outer.map(u => at(u, off + plump * Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2)))); if (b.far || !inside) return face;
    return [...face, at(1, off), at(1, off - thick), at(1, off - thick), at(0, off - thick), at(0, off - thick), at(0, off)];
  });
  if (side < 0) for (const r of rows) for (const p of r) p[0] = -p[0]; const back = side < 0;
  const g = [sheet(rows, hex, back)]; if (!b.far && inside) for (const [i, turn] of [[0, true], [count, false]]) { const r = rows[i], k = outer.length; g.push(sheet([[r[0], r[k - 1]], [r[k + 2], r[k + 1]]], hex, turn !== back)); }
  b.add(slot, twice && !side ? mirror(g.flat()) : g); return b;
}

/** A closed seam of a door or a shell gate on a skin, from z0 to z1 and y0 to y1; `side` 1 draws it only to starboard, -1 only to port. */
export function seam(b, s, z0, z1, y0, y1, { r = .012, hex = 0x8d9194, off = .004, side = 0 } = {}) {
  b.near('gel', () => { const p = (z, y) => { const t = s.tAt(z, y), q = s.at(t, y), o = s.out(t, y); return [q[0] + o[0] * off, q[1] + o[1] * off, q[2] + o[2] * off]; }, m = 4, path = []; for (const [za, ya, zb, yb] of [[z0, y0, z1, y0], [z1, y0, z1, y1], [z1, y1, z0, y1], [z0, y1, z0, y0]]) for (let i = 0; i <= m; i++) path.push(p(mix(za, zb, i / m), mix(ya, yb, i / m))); const g = pipe(side < 0 ? path.map(([x, y, z]) => [-x, y, z]) : path, r, hex, 3); return side ? g : mirror(g); });
}

/** Slots, portholes and windows by their centres: `list` of [z, y, wide, high]; `round` is the radius of their corners as a share of the shorter side. */
export function openings(b, s, list, { round = .5, frame = 0, hex = 0x14191d, slot, frameSlot, frameHex, lean = 0, off, bars = 0, barHex = 0x2a2f33, sides, small = .7 } = {}) {
  for (const [z, y, w, h] of list) { if (b.far && h < small) continue; inlay(b, s, { z0: z - w / 2, z1: z + w / 2, low: y - h / 2, high: y + h / 2, corner: round * Math.min(w, h), frame, hex, slot, frameSlot, frameHex, lean, off, sides, n: Math.max(1, Math.round(w / 1.6)) }); if (!b.far) for (let i = 1; i <= bars; i++) { const c = z - w / 2 + w * i / (bars + 1); inlay(b, s, { z0: c - .035, z1: c + .035, low: y - h / 2 + .02, high: y + h / 2 - .02, round: 0, hex: barHex, slot: 'gel', off: (off ?? .018) + .012, lean, n: 1, sides }); } }
}

/** Upright bars over a band of glass on a skin, at the places `zs`, between the lines `low` and `high`. `lean` slants them, z per metre of height. */
export function bars(b, s, zs, low, high, { wide = .07, hex = 0x2a2f33, lean = 0, off = .03, slot = 'gel' } = {}) { const lo = curve(low), hi = curve(high); if (!b.far) for (const z of zs) if (hi(z) - lo(z) > .1) inlay(b, s, { z0: z - wide / 2, z1: z + wide / 2, low: lo(z), high: hi(z), round: 0, lean, hex, slot, off, n: 1 }); }

/**
 * A deck or roof by its edge: rings of [inset, height, hard] round the outline `shape` (as plan()), from the lowest to the highest; inset and height may be lines over z.
 * `hard` makes a sharp edge there; a fourth entry changes the outline for that ring, for crowned roofs. `start` and `end` cut the outline open. `under` and `top` close it: { slot, hex, after } with the last or first ring as border; `false` leaves it open.
 */
export function tier(b, shape, rings, { slot = 'gel', hex = WHITE, top = {}, under = {}, lights = 0, start = 0, end = 1 } = {}) {
  const V = grid(b.far, [start, end], plan(shape).corner).filter(v => Math.abs(v) >= start - 1e-6 && Math.abs(v) <= end + 1e-6);
  const made = rings.map(([d, y, hard, own]) => { const D = curve(d), Y = curve(y), p = plan({ ...shape, ...own }); return [V.map(v => { const [x, z] = p(v), e = 1e-3, a = p(v - e), c = p(v + e), nx = c[1] - a[1], nz = a[0] - c[0], l = Math.hypot(nx, nz) || 1, q = D(z), X = x - nx / l * q; return [v > 0 ? Math.max(0, X) : v < 0 ? Math.min(0, X) : 0, Y(z), z - nz / l * q]; }), hard]; });
  const rows = made.flatMap(([r, hard]) => hard ? [r, r] : [r]); if (rows.length > 1) b.add(slot, sheet(rows, hex, true));
  const cover = (ring, o, down) => { const at = ring.filter((_, i) => V[i] >= -1e-6 && (o.after === undefined || ring[i][2] >= o.after)); if (at.length > 1) b.add(o.slot || slot, sheet(at.map(([x, y, z]) => [[-x, y + (o.lift ?? 0), z], [x, y + (o.lift ?? 0), z]]), o.hex ?? hex, !down)); };
  if (under) cover(made[0][0], { hex: 0xe6e4dd, ...under }, true); if (top) cover(made.at(-1)[0], top, false);
  if (lights && !b.far) { const y = made[0][0][0][1]; for (let z = shape.front + (shape.nose ?? 1); z < shape.back - .4; z += lights) for (const s of [-1, 1]) b.lamp([s * ((shape.aft ?? shape.half) - .55), y - .006, z], .045); }
  return plan(shape);
}
const CAULK = 0x3b3026;
/** Seams between the planks of a deck inside an outline, drawn only a step away. */
function seamsIn(b, shape, y, inset) {
  if (!b.close) return; const p = plan(shape), rim = Array.from({ length: 241 }, (_, i) => p(i / 240)), most = Math.max(...rim.map(q => q[0])) - inset, P = [], line = (x, a, c) => P.push(sheet([[[x - .006, y, a], [x + .006, y, a]], [[x - .006, y, c], [x + .006, y, c]]], CAULK, true));
  for (let x = .055; x < most - .1; x += .11) { const z = rim.filter(q => q[0] >= x + inset).map(q => q[1]); if (z.length < 2) continue; const a = Math.min(...z) + inset, c = Math.max(...z) - inset; if (c - a > .2) { line(x, a, c); line(-x, a, c); } } b.add('gel', P);
}
/** Seams that follow the edge of the hull `h` between z0 and z1 at height y: `rows` planks from the margin board inward, on both sides. */
export function sprung(b, h, { z0, z1, y, inset = .3, rows = 9, wide = .1 }) {
  if (!b.close) return; const f = curve(y), n = Math.max(4, Math.round((z1 - z0) / .9)); for (let r = 0; r <= rows; r++) b.add('gel', mirror(sheet(Array.from({ length: n + 1 }, (_, i) => { const z = mix(z0, z1, i / n), yy = f(z), x = Math.max(.02, h.halfAt(h.tAt(z, yy), yy) - inset - r * wide); return [[x - .006, yy + .006, z], [x + .006, yy + .006, z]]; }), CAULK, true)));
}
/** Fittings let into a bathing platform, drawn only a step away: hatches of gangway and ladder, a steel edge, plates and fairleads. `z` is its after edge, `half` its half breadth there. */
export function platformgear(b, { y, z, half, long = 1.2 }) {
  if (!b.close) return; const loop = (x, c, w, d) => pipe([[x - w, y + .018, c - d], [x + w, y + .018, c - d], [x + w, y + .018, c + d], [x - w, y + .018, c + d], [x - w, y + .018, c - d]], .006, 0x2c2622, 4);
  b.add('gel', loop(half * .45, z - .12 - long * .3, .27, long * .28), loop(-half * .45, z - .12 - long * .3, .22, long * .28)); b.add('chrome', box(half * 1.72, .012, .035, STEEL, 0, y + .012, z - .07), [-1, 1].flatMap(s => [cyl(.05, .05, .014, STEEL, 14, s * half * .72, y + .018, z - .22), cyl(.05, .05, .014, STEEL, 14, s * half * .9, y + .018, z - .5), box(.09, .008, .16, STEEL, s * half * .45, y + .02, z - .16)]), cyl(.028, .028, .012, STEEL, 12, half * .45, y + .02, z - .12 - long * .3));
}
/** A flat teak floor inside an outline, at height y. */
export function planks(b, shape, y, { slot = 'teak', hex = TEAK, inset = 0 } = {}) { seamsIn(b, shape, y + .017, inset + .12); tier(b, { ...shape, front: shape.front + inset, back: shape.back - inset, half: shape.half - inset, aft: (shape.aft ?? shape.half) - inset }, [[0, y + (b.far ? .08 : .012)]], { under: false, top: { slot, hex } }); }

/** A column of rounded sections, one above the other: masts, funnels, pylons. `levels` [[y, z, half breadth, half depth], ...]; `square` 2 round, more for a box. */
export function column(b, levels, { slot = 'gel', hex = WHITE, square = 2.6, x = 0, sides = 16, lid = true } = {}) {
  const m = b.far ? 6 : sides, e = 2 / square, q = v => Math.sign(v) * Math.abs(v) ** e, rows = levels.map(([y, z, w, d]) => Array.from({ length: m + 1 }, (_, i) => { const a = i / m * Math.PI * 2; return [x + q(Math.cos(a)) * w, y, z + q(Math.sin(a)) * d]; }));
  if (lid) { const [y, z] = levels.at(-1); rows.push(rows.at(-1), rows[0].map(() => [x, y + .002, z])); } b.add(slot, sheet(rows, hex, true, true));
}
/** A solid with the side view `outline` [[z, y]] between x0 and x1, on both sides of the boat. */
export function block(b, outline, x0, x1, o = {}) { fin(b, outline, (x0 + x1) / 2, { thick: x1 - x0, soft: .05, ...o }); }

/** A bubbling pool: `rx`, `rz` its half axes at the water, standing `high` above the floor with a `rim` round it. */
export function spa(b, [x, y, z], rx, rz, { high = .7, rim = .35, hex = WHITE, rimHex = TEAK, rimSlot = 'teak', square = 2.6 } = {}) {
  const m = b.far ? 10 : 32, e = 2 / square, q = v => Math.sign(v) * Math.abs(v) ** e, ring = (g, yy) => Array.from({ length: m + 1 }, (_, i) => { const a = i / m * Math.PI * 2; return [x + q(Math.cos(a)) * (rx + g), y + yy, z + q(Math.sin(a)) * (rz + g)]; });
  b.add('gel', sheet([ring(rim, 0), ring(rim, high - .04)], hex, true, true)); b.add(rimSlot, sheet([ring(rim + .04, high), ring(0, high)], rimHex, true, true)); b.near('gel', () => sheet([ring(0, high), ring(-.04, high - .18)], 0xdfeef0, true, true));
  b.add('water', sheet([ring(-.02, high - .1), ring(-rx - .001, high - .1).map(() => [x, y + high - .1, z])], 0x55b6c4, true, true));
}

/** A radar bar on a drum, as large yachts carry it: `w` wide. */
export function radarbar(b, [x, y, z], w = 2.4, turn = .4, { hex = WHITE, drum = .22 } = {}) { b.add('gel', cyl(drum, drum * 1.08, .34, hex, b.far ? 6 : 14, x, y + .17, z)); b.add('gel', put(b.far ? box(w, .12, .12, hex) : pad(w, .12, .15, hex, 0, -.06, 0, { soft: .04 }), { at: [x, y + .46, z], rot: [0, turn, 0] })); b.near('gel', () => cyl(.06, .09, .1, 0x9a9ea1, 8, x, y + .37, z)); }

/** Ship's domes with a cylindrical skirt, `r` radius: rounder and taller than dome(). */
export function radome(b, [x, y, z], r, { hex = 0xf4f4f1, skirt = .9, foot = .15 } = {}) {
  const m = b.far ? 5 : 20, prof = [...(b.far ? [[.6, 0], [1, foot]] : [[.55, 0], [.55, foot], [.96, foot], [1, foot + .08 * r]]), [1, foot + skirt * r], ...(b.far ? [50] : [18, 36, 54, 72, 84]).map(d => [Math.cos(d * Math.PI / 180), foot + skirt * r + Math.sin(d * Math.PI / 180) * r]), [.001, foot + (skirt + 1) * r]];
  b.add('gel', sheet(prof.map(([k, h]) => Array.from({ length: m + 1 }, (_, i) => { const a = i / m * Math.PI * 2; return [x + Math.cos(a) * k * r, y + h, z + Math.sin(a) * k * r]; })), hex, true, true)); b.fine('gel', () => cyl(r * 1.008, r * 1.008, .03, 0xd9dad7, m, x, y + foot + skirt * r, z));
}

/** The light on top of a mast. */
export function toplight(b, [x, y, z]) { b.add('glow', b.far ? box(.12, .12, .12, 0xfff4dc, x, y, z) : ball(.045, 0xfff4dc, x, y, z)); }

/** A gate in a sloping stern: a slightly bowed panel from [half, y0, z0] at its foot to y1, z1 at its top, with seam and, where given, `lights` [[x, u, wide, high]] (u from the top) of dark glass. Returns the point on it at (x, u). */
export function gate(b, { half, y0, z0, y1, z1, bow = .12, hex = WHITE, slot = 'gel', lights = [], frame = 0xd9dbdc, side = 2, seams = true }) {
  const at = (x, u, d = 0) => { const n = Math.hypot(z0 - z1, y1 - y0); return [x, mix(y1, y0, u) + d * (z0 - z1) / n, mix(z1, z0, u) + bow * (1 - (x / half) ** 2) + d * (y1 - y0) / n]; }, n = b.far ? 2 : 10, X = Array.from({ length: n + 1 }, (_, i) => mix(-half, half, i / n));
  b.add(slot, sheet((b.far ? [0, 1] : [0, .33, .66, 1]).map(u => X.map(x => at(x, u))), hex, true)); b.add(slot, sheet([X.map(x => { const p = at(x, 0); return [p[0], p[1], p[2] - side]; }), X.map(x => at(x, 0))], hex, true));
  b.add(slot, mirror(sheet([[at(half, 0), at(half, 1)], [[half, y1, z1 - side], [half, y0, z1 - side]]], hex)));
  if (b.far) return at;
  const ring = (x, u, w, h, d) => { const long = Math.hypot(z0 - z1, y1 - y0), r = Math.min(w, h) / 2, pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = .62; pts.push(at(x + Math.sign(c) * Math.max(0, w / 2 - r) + c * r, u + (Math.sign(s) * Math.max(0, h / 2 - r) + s * r) / long, d)); } return pts; };
  for (const [x, u, w, h] of lights) { const c = d => ring(x, u, 0, 0, d); b.add('gel', sheet([c(.012), ring(x, u, w + .16, h + .16, .012)], frame, false)); b.add('pane', sheet([c(.02), ring(x, u, w, h, .02)], 0x14191d, false)); }
  if (seams) b.add('gel', mirror(pipe([at(half - .03, .02, .004), at(half - .03, .5, .004), at(half - .03, .98, .004)], .012, 0x8d9194, 3)));
  return at;
}

/** Hand rail of a flight of stairs from a to c on uprights, both sides of the boat. */
export function handrail(b, a, c, { h = .95, posts = 2, ends = .35 } = {}) { b.near('chrome', () => { const up = p => [p[0], p[1] + h, p[2]], path = [[a[0], a[1], a[2] + .02], [a[0], a[1] + h - .1, a[2] + .02], up(a), up(c), [c[0], c[1] + h, c[2] - ends]]; return mirror([pipe(path, .021, STEEL, 6), ...Array.from({ length: posts }, (_, i) => { const u = (i + 1) / posts, p = a.map((v, k) => mix(v, c[k], u)); return rod(p, up(p), .015, STEEL, .015, 5); })].flat()); }); }

/** A lifebuoy on a wall that looks to starboard (`side` 1) or port (-1). */
export function buoy(b, [x, y, z], side = 1, hex = 0xd8542a) { b.near('gel', () => put([torus(.29, .055, hex), ...[0, 1, 2, 3].map(i => put(box(.13, .125, .115, 0xf2f1ec), { at: [Math.cos(i * Math.PI / 2 + .78) * .29, Math.sin(i * Math.PI / 2 + .78) * .29, 0], rot: [0, 0, i * Math.PI / 2 + .78] }))], { at: [x, y, z], rot: [0, side * Math.PI / 2, 0] })); }

/** A curved bench in plan: seat and back along the arc of an outline between u0 and u1 of plan `p`, `deep` inward. */
export function bench(b, p, y, u0, u1, { deep = .8, high = .42, back = .4, hex = CREAM, base = WHITE, twice = true, inset = .1 } = {}) {
  const n = b.far ? 3 : 14, at = (u, d) => { const [x, z] = p(u), e = 1e-3, a = p(u - e), c = p(u + e), nx = c[1] - a[1], nz = a[0] - c[0], l = Math.hypot(nx, nz) || 1; return [x - nx / l * d, z - nz / l * d]; }, U = Array.from({ length: n + 1 }, (_, i) => mix(u0, u1, i / n));
  const run = pts => sheet(U.map(u => pts.map(([d, h]) => { const [x, z] = at(u, d + inset); return [x, y + h, z]; })), hex, false), wall = pts => sheet(U.map(u => pts.map(([d, h]) => { const [x, z] = at(u, d + inset); return [x, y + h, z]; })), base, false);
  const g = [run([[.02, high + back], [.02, high + back], [.16, high + back], [.2, high + back - .04], [.24, high], [.24, high], [deep - .05, high], [deep, high - .05], [deep, high - .14]])], w = [wall([[0, 0], [0, high + back], [0, high + back], [.02, high + back]]), wall([[deep - .02, high - .14], [deep - .02, 0]])];
  b.add('cloth', twice ? mirror(g) : g); b.add('gel', twice ? mirror(w) : w);
}
