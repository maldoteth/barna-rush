import { mirror } from '../../kit.js';
import { curve, ease, mix, sheet, pipe } from './lines.js';

const breadth = (points, { widest = .6, entry = 2.2, blunt = 1, stern = .9 } = points) => Array.isArray(points) ? curve(points) : t => t < widest
  ? (1 - (1 - t / widest) ** entry) ** (1 / blunt)
  : 1 - (1 - stern) * ((t - widest) / (1 - widest)) ** 2;

/**
 * The lines of a hull. t runs from 0 at the stem to 1 at the transom, y is the height above the waterline.
 * spec: `z0`, `z1` ends at the waterline; `beam`; `sheer` [[t, y]]; `bow`, `aft` [[y, dz]] shift stem and transom at height y;
 * `deck`, `water` say how the breadth at the sheer and at the waterline grows from the stem ({ widest, entry, blunt, stern });
 * or give either as measured points [[t, share of the half beam]];
 * `swell` [{ y: [[t, y]], out: [[t, metres]], soft, fade }]: a wave along the topsides that stands out below y(t), rounded over `soft` above it and lost `fade` below it;
 * `narrow` breadth of the waterline as a share of the beam; `flare` [[t, power]]: above 1 hollow, below 1 round;
 * `depth` of the body under water; `bilge` 1 for a V, 2 for a round bottom; `knuckle` { y: [[t, y]], out } a step in the topsides;
 * `stem` half width of the stem; `full` is the height at which the hull has its whole breadth, a number or [[t, y]], where that is not the sheer; `fore` lets the rake of the stem fade out over that share of the length, so that lines aft of it stand upright.
 */
export function lines(spec, far) {
  const { z0, z1, beam, narrow = .9, depth = .5, bilge = 1.6, stem = .02, knuckle } = spec, half = beam / 2;
  const sheer = curve(spec.sheer), bow = curve(spec.bow || 0), aft = curve(spec.aft || 0), flare = curve(spec.flare || 1);
  const above = breadth(spec.deck || {}), below = breadth(Array.isArray(spec.water) ? spec.water : { widest: .66, entry: 1.7, stern: .9, ...spec.water }), waves = (spec.swell || []).map(w => ({ soft: .4, fade: 3, ...w, y: curve(w.y), out: curve(w.out) })), step = knuckle && curve(knuckle.y);
  const reference = spec.full === undefined ? sheer : curve(spec.full), count = far ? spec.farStations || (beam < 7 ? 10 : 14) : spec.stations || 44, stations = [];
  for (let i = 0; i <= count; i++) { const u = i / count; stations.push(u ** 1.35); }
  if (spec.breaks) for (const t of spec.breaks) if (!stations.some(s => Math.abs(s - t) < .002)) stations.push(t);
  stations.sort((a, b) => a - b);
  const halfTrue = (t, y) => {
    const s = sheer(t), top = Math.max(stem, half * above(t)), wl = Math.max(stem * .6, half * narrow * below(t));
    if (y < 0) { const d = depth * ease(-.02, .22, t); return d < .01 ? stem * .4 : wl * Math.max(0, 1 - Math.min(1, -y / d) ** bilge); }
    let b = mix(wl, top, Math.min(1, y / (spec.full === undefined ? s : reference(t))) ** flare(t));
    if (step) b += knuckle.out * ease(step(t) - .02, step(t) + .02, y) * ease(.02, .2, t) - knuckle.out * ease(.02, .2, t);
    for (const w of waves) { const crest = w.y(t); b += w.out(t) * (y > crest ? 1 - ease(crest, crest + w.soft, y) : 1 - ease(crest, crest - w.fade, y)); }
    return b;
  };
  const fore = spec.fore, zTrue = fore ? (t, y) => mix(z0, z1 + aft(y), t) + (t < fore ? bow(y) * (1 - t / fore) ** 1.5 : 0) : (t, y) => mix(z0 + bow(y), z1 + aft(y), t);
  const between = f => (t, y) => {
    let i = 0; while (i < stations.length - 2 && t > stations[i + 1]) i++;
    const a = stations[i], b = stations[i + 1], u = (t - a) / (b - a); return mix(f(a, y), f(b, y), u);
  };
  const halfAt = between(halfTrue), zAt = zTrue;
  const tAt = fore ? (z, y) => { const u = (z - z0) / (z1 + aft(y) - z0); if (u >= fore) return Math.min(1, u); let a = 0, b = fore; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (zTrue(m, y) < z) a = m; else b = m; } return (a + b) / 2; } : (z, y) => { const a = z0 + bow(y), b = z1 + aft(y); return Math.max(0, Math.min(1, (z - a) / (b - a))); };
  const at = (t, y) => [halfAt(t, y), y, zAt(t, y)];
  const out = (t, y) => { const e = .004, a = at(Math.max(0, t - e), y), b = at(Math.min(1, t + e), y), c = at(t, y - .03), d = at(t, y + .03), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], n = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(...n) || 1, s = n[0] < 0 ? -1 : 1; return n.map(q => q * s / l); };
  return { spec, far, sheer: between(sheer), sheerTrue: sheer, halfAt, zAt, tAt, at, out, stations, depth, half, step };
}

/** Halves are drawn to starboard and mirrored. */
export const both = g => mirror(g);

/**
 * The skin of the hull. `colours`: { side, boot, stripe, bottom }; the topsides go to the slot `slot` (`hull` takes the colour of the copy).
 * `boot` heights: [from, to] of the boot stripe. `waist`: below this height the rows of the skin run level, for hulls whose sheer jumps.
 */
export function shell(b, h, { waist, slot = 'hull', side = 0xffffff, boot = [.06, .2], bootHex = 0x1c2733, bottom = 0x2a2f38, upper, transom = 'flat', transomHex, transomSlot } = {}) {
  const { stations: T, far } = h, level = far ? 4 : 9, strips = [];
  const strip = (ys, name, hex) => strips.push({ ys, name, hex });
  strip(far ? [() => -h.depth * .98, () => 0, () => boot[0]] : [() => -h.depth * .98, () => -h.depth * .8, () => -h.depth * .45, () => 0, () => boot[0]], 'gel', bottom);
  strip([() => boot[0], () => boot[1]], 'gel', bootHex);
  const step = h.step, tops = [];
  if (step && !far) {
    for (let j = 0; j <= 4; j++) tops.push(t => mix(boot[1], step(t) - .02, j / 4));
    tops.push(t => step(t) + .02);
    for (let j = 1; j <= level - 4; j++) tops.push(t => mix(step(t) + .02, h.sheerTrue(t), j / (level - 4)));
  } else if (waist) { const w = t => Math.min(waist, h.sheerTrue(t) - .02), low = far ? 1 : 5, up = far ? 2 : 5; for (let j = 0; j <= low; j++) tops.push(t => mix(boot[1], w(t), j / low)); for (let j = 1; j <= up; j++) tops.push(t => mix(w(t), h.sheerTrue(t), j / up)); } else for (let j = 0; j <= level; j++) tops.push(t => mix(boot[1], h.sheerTrue(t), j / level));
  if (upper) { const edge = t => Math.min(upper.y(t), h.sheerTrue(t) - .02); strip(Array.from({ length: level }, (_, j) => t => mix(boot[1], edge(t), j / (level - 1))), slot, side); strip((far ? [0, 1] : [0, .25, .5, .75, 1]).map(u => t => mix(edge(t), h.sheerTrue(t), u)), upper.slot || 'gel', upper.hex); } else strip(tops, slot, side);
  for (const { ys, name, hex } of strips) {
    b.add(name, both(sheet(ys.map(y => T.map(t => h.at(t, y(t)))), hex, true)));
    if (transom === 'none') continue;
    const bulge = typeof transom === 'number' ? transom : 0, n = bulge && !far ? 8 : 1, rim = ys.map(y => h.at(1, y(1)));
    b.add(name === slot && transomSlot ? transomSlot : name, sheet(rim.map(([x, y, z]) => Array.from({ length: n + 1 }, (_, j) => { const u = j / n * 2 - 1; return [x * u, y, z + bulge * (1 - u * u)]; })), name === slot && transomHex ? transomHex : hex));
  }
  return h;
}

/**
 * A deck inside the hull from t0 to t1 at height y(t). `inset` from the skin; `hole` [z from, z to, half width]: an open well, for a cockpit;
 * `edge` a margin of paint beside the teak.
 */
export function deck(b, h, { t0 = 0, t1 = 1, y = h.sheer, inset = .03, slot = 'teak', hex = 0x997d5e, hole, edge = 0, edgeHex = 0xf2f1ec, camber = 0, down = false }) {
  const f = curve(y), T = [...new Set([t0, ...h.stations.filter(t => t > t0 && t < t1), t1])].sort((p, q) => p - q);
  const outer = t => { const s = f(t); return Math.max(.004, h.halfAt(t, s) - inset); };
  const line = (t, x) => [x, f(t) + camber * (1 - (x / (h.half || 1)) ** 2), h.zAt(t, f(t))];
  const band = (ts, a, c, name, colour) => { if (ts.length > 1) b.add(name, both(sheet(ts.map(t => [line(t, a(t)), line(t, c(t))]), colour, !down))); };
  const inner = t => Math.max(.002, outer(t) - edge);
  if (edge) band(T, inner, outer, 'gel', edgeHex);
  if (!hole) return band(T, () => 0, inner, slot, hex);
  const [za, zb, w] = hole, ta = h.tAt(za, f(t0)), tb = h.tAt(zb, f(t1));
  band([...T.filter(t => t < ta), ta], () => 0, inner, slot, hex);
  band([ta, ...T.filter(t => t > ta && t < tb), tb], () => w, inner, slot, hex);
  if (tb < t1) band([tb, ...T.filter(t => t > tb)], () => 0, inner, slot, hex);
}

/** The inside of the bulwark from the sheer down to the deck, with a capping rail; `round` arches the cap by that much, for thick shoulders at a stern. */
export function bulwark(b, h, { t0 = 0, t1 = 1, y, thick = .09, slot = 'gel', hex = 0xf2f1ec, cap = 'teak', capHex = 0xa9794a, capWide = .05, capHigh = .035, round = 0 }) {
  const f = curve(y), T = [...new Set([t0, ...h.stations.filter(t => t > t0 && t < t1), t1])].sort((p, q) => p - q);
  const inner = (t, at) => Math.max(.003, h.halfAt(t, h.sheer(t)) - thick - (at === undefined ? 0 : Math.max(0, h.halfAt(t, h.sheer(t)) - h.halfAt(t, at)) * .9));
  b.add(slot, both(sheet([T.map(t => [inner(t, f(t)), f(t) - .01, h.zAt(t, f(t)) + (t < .02 ? thick : 0)]), T.map(t => [inner(t), h.sheer(t), h.zAt(t, h.sheer(t)) + (t < .02 ? thick : 0)])], hex)));
  if (round) { const n = b.far ? 2 : 8, end = () => { const s = h.sheer(1), x = h.halfAt(1, s), z = h.zAt(1, s), a = inner(1), c = f(1) - .05, arc = Array.from({ length: n + 1 }, (_, i) => { const q = i / n * Math.PI; return [mix(a, x, (1 - Math.cos(q)) / 2), s + Math.sin(q) * round, z]; }); return sheet([arc.map((p, i) => [mix(a, h.halfAt(1, c), i / n), c, h.zAt(1, c)]), arc], capHex); }; return b.add(cap, both(sheet(T.map(t => { const s = h.sheer(t), x = h.halfAt(t, s), z = h.zAt(t, s), a = inner(t); return Array.from({ length: n + 1 }, (_, i) => { const q = i / n * Math.PI; return [mix(a, x, (1 - Math.cos(q)) / 2), s + Math.sin(q) * round, z]; }); }), capHex, true)), t1 < 1 ? null : both(end())); }
  if (b.far) return b.add(cap, both(sheet(T.map(t => [[inner(t), h.sheer(t) + .01, h.zAt(t, h.sheer(t))], [h.halfAt(t, h.sheer(t)), h.sheer(t) + .01, h.zAt(t, h.sheer(t))]]), capHex, true)));
  const rail = T.map(t => { const s = h.sheer(t), x = h.halfAt(t, s), z = h.zAt(t, s) - (t < .02 ? capWide : 0), a = Math.max(0, inner(t) - capWide * .6), c = x + capWide * .6; return [[a, s, z], [a, s + capHigh, z], [a, s + capHigh, z], [c, s + capHigh, z], [c, s + capHigh, z], [c, s, z], [c, s, z], [a, s, z]]; });
  b.add(cap, both(sheet(rail, capHex, true)));
}

/** A line along the topsides, half in the skin: rubbing strakes, cove lines, spray rails. y(t) is its height, `r` its radius, or [out, high] for a flat one. */
export function strake(b, h, { t0 = 0, t1 = 1, y, r = .03, slot = 'chrome', hex = 0xd4d7d8, sides = 6, n }) {
  const f = curve(y), T = n ? Array.from({ length: n + 1 }, (_, i) => mix(t0, t1, i / n)) : [...new Set([t0, ...h.stations.filter(t => t > t0 && t < t1), t1])].sort((p, q) => p - q);
  if (!Array.isArray(r)) return b.add(slot, both(pipe(T.map(t => h.at(t, f(t))), r, hex, b.far ? 3 : sides)));
  const [o, w] = r; b.add(slot, both(sheet(T.map(t => { const [x, y0, z] = h.at(t, f(t)); return [[x - .01, y0 - w / 2, z], [x + o, y0 - w / 2 + o * .4, z], [x + o, y0 - w / 2 + o * .4, z], [x + o, y0 + w / 2 - o * .4, z], [x + o, y0 + w / 2 - o * .4, z], [x - .01, y0 + w / 2, z]]; }), hex)));
}

/**
 * Glass or anything flat let into the topsides, following their curve: from z0 to z1, between the heights `low` and `high` (numbers or [[z, y]]).
 * `round` is the length of its rounded ends as a share of the height, 0 for square ones; `corner` instead is the radius in metres of the corners of a window with straight ends; `lean` slants the ends; `sides` 2 both, 1 starboard, -1 port.
 */
export function inlay(b, h, { z0, z1, low, high, round = .5, lean = 0, off = .018, slot = 'pane', hex = 0x14191d, frame = 0, frameSlot = 'chrome', frameHex = 0xc9cdd0, sides = 2, n, corner }) {
  const lo = curve(low), hi = curve(high), long = z1 - z0, tall = hi((z0 + z1) / 2) - lo((z0 + z1) / 2);
  const patch = (grow, lift, name, colour) => {
    const a = z0 - grow, c = z1 + grow, R = Math.min((c - a) / 2, Math.max(.001, corner === undefined ? round * (tall + grow * 2) : corner + grow)), deep = corner === undefined ? 1 : Math.min(1, R / (tall / 2 + grow)), zs = [], ends = b.far ? 2 : Math.max(3, Math.min(6, Math.round(R * 14) + 2)), middle = n ?? Math.max(1, Math.round((long - 2 * R) / (b.far ? 6 : 1.1)));
    for (let i = 0; i <= ends; i++) zs.push(a + R * (1 - Math.cos(i / ends * Math.PI / 2)));
    if (c - a > 2 * R + .02) for (let i = 1; i <= middle; i++) zs.push(mix(a + R, c - R, i / middle));
    for (let i = 1; i <= ends; i++) zs.push(c - R + R * Math.sin(i / ends * Math.PI / 2));
    const cut = z => { const e = z < a + R ? (a + R - z) / R : z > c - R ? (z - c + R) / R : 0; return 1 - deep * (1 - Math.sqrt(Math.max(0, 1 - e * e))); };
    const point = (z, y) => { const t = h.tAt(z, y), p = h.at(t, y), o = h.out(t, y); return [p[0] + o[0] * lift, p[1] + o[1] * lift, p[2] + o[2] * lift]; };
    const steps = b.far || tall < .5 ? 1 : 2, rows = Array.from({ length: steps + 1 }, (_, k) => zs.map(z => { const m = (lo(z) + hi(z)) / 2, s = ((hi(z) - lo(z)) / 2 + grow) * cut(z), u = (k / steps * 2 - 1) * s; return point(z + lean * u, m + u); }));
    const g = sides < 0 ? sheet(rows.map(r => r.map(([x, y, z]) => [-x, y, z])), colour) : sheet(rows, colour, true); b.add(name, sides === 2 ? both(g) : g);
  };
  if (frame && !b.far) patch(frame, off * .5, frameSlot, frameHex);
  patch(0, b.far ? .1 + off : off, slot, hex);
}
