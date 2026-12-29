import { mirror } from '../../kit.js';
import { curve, ease, mix, sheet } from './lines.js';

/**
 * A hull read off the drawings of its maker. All curves run over z (metres, bow negative), so that numbers can be taken straight from a deck plan and a profile:
 * `z0`, `z1` stem and transom at the waterline; `bow`, `aft` [[y, dz]] their rake; `sheer` [[z, y]]; `deck`, `water` [[z, half breadth]] at the sheer and at the waterline;
 * `chine` { y: [[z, y]], x: [[z, half breadth]] } a crease in the topsides; without it `flare` [[z, power]] and `round` [[z, metres]] shape them; `depth` of the body; `breaks` [z, ...] places where the skin must have a frame, as where the sheer drops.
 * Returns what lines() in hull.js returns, so shell(), strake() and inlay() take it.
 */
export function measured(spec, far) {
  const { z0, z1, depth = .5, bilge = 2, stem = .02, chine } = spec, sheerZ = curve(spec.sheer), deckX = curve(spec.deck), waterX = curve(spec.water), bow = curve(spec.bow || 0), aft = curve(spec.aft || 0);
  const flare = curve(spec.flare ?? 1), round = curve(spec.round ?? 0), chineY = chine && curve(chine.y), chineX = chine && curve(chine.x), top0 = spec.sheer[0][1], top1 = spec.sheer.at(-1)[1];
  const deckZ = t => mix(z0 + bow(top0), z1 + aft(top1), t), sheer = t => sheerZ(deckZ(t)), zAt = (t, y) => mix(z0 + bow(y), z1 + aft(y), t);
  const count = far ? spec.farStations || 9 : spec.stations || 26, stations = [...new Set([...Array.from({ length: count + 1 }, (_, i) => (i / count) ** 1.25), ...(spec.breaks || []).filter((_, i) => !far || i % 2 === 1).map(z => (z - z0 - bow(top0)) / (z1 + aft(top1) - z0 - bow(top0)))])].filter(t => t >= 0 && t <= 1).sort((p, q) => p - q);
  const half = Math.max(...spec.deck.map(p => p[1]));
  const halfTrue = (t, y) => {
    const z = deckZ(t), s = sheer(t), top = Math.max(stem, deckX(z)), wl = Math.max(stem * .7, waterX(mix(z0 + bow(0), z1 + aft(0), t)));
    if (y < 0) { const d = depth * ease(-.02, .25, t) * (spec.rise ? 1 - spec.rise * ease(.6, 1, t) : 1); return d < .01 ? stem * .5 : wl * Math.max(0, 1 - Math.min(1, -y / d) ** bilge); }
    if (chine) { const c = Math.min(chineY(z), s - .05), x = Math.max(stem, chineX(z)); return y < c ? mix(wl, x, 1 - (1 - y / c) ** 1.7) : mix(x, top, (y - c) / (s - c)); }
    const u = Math.min(1, y / s); return mix(wl, top, u ** flare(z)) + round(z) * 4 * u * (1 - u);
  };
  const halfAt = (t, y) => { let i = 0; while (i < stations.length - 2 && t > stations[i + 1]) i++; const a = stations[i], c = stations[i + 1]; return mix(halfTrue(a, y), halfTrue(c, y), (t - a) / (c - a)); };
  const tAt = (z, y) => { const a = z0 + bow(y), b = z1 + aft(y); return Math.max(0, Math.min(1, (z - a) / (b - a))); }, at = (t, y) => [halfAt(t, y), y, zAt(t, y)];
  const out = (t, y) => { const e = .004, a = at(Math.max(0, t - e), y), b = at(Math.min(1, t + e), y), c = at(t, y - .03), d = at(t, y + .03), u = b.map((v, i) => v - a[i]), v = d.map((q, i) => q - c[i]), n = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(...n) || 1, s = n[0] < 0 ? -1 : 1; return n.map(q => q * s / l); };
  const edge = z => { const t = tAt(z, sheerZ(z)); return halfAt(t, sheer(t)); };
  return { spec, far, sheer, sheerTrue: sheer, sheerZ, edge, halfAt, zAt, tAt, at, out, stations, depth, half, chine: chineY };
}

/** A surface whose faces look along `toward`, whatever the order of its rows; `twice` repeats it to port. */
export function face(b, slot, rows, hex, toward = [0, 1, 0], twice = false) {
  let g = sheet(rows, hex); const N = g.attributes.normal.array; let sum = 0;
  for (let i = 0; i < N.length; i += 3) sum += N[i] * toward[0] + N[i + 1] * toward[1] + N[i + 2] * toward[2];
  if (sum < 0) g = sheet(rows, hex, true);
  b.add(slot, twice ? mirror(g) : g);
}

/**
 * Skin of a measured hull: bottom, boot stripes, topsides with a crisp crease at the chine. `stripes` [[from, to, hex], ...] from the waterline up; what lies above belongs to the topsides.
 * The transom stays open: see stern().
 */
export function skin(b, h, { slot = 'gel', side = 0xf3f3f0, bottom = 0x2a3036, stripes = [[.12, .2, 0x3a3f45]], upper } = {}) {
  const { stations: T, far } = h, strips = [[[() => -h.depth * .98, () => -h.depth * .55, () => 0, () => stripes[0]?.[0] ?? .1].slice(far ? 1 : 0), 'gel', bottom]];
  if (far) strips[0][0].unshift(() => -h.depth * .98);
  let last = stripes[0]?.[0] ?? .1; for (const [from, to, hex] of stripes) { if (from > last + .001) strips.push([[() => last0(from), () => from], 'gel', side]); strips.push([[() => from, () => to], 'gel', hex]); last = to; }
  function last0(from) { const below = stripes.filter(s => s[1] <= from + 1e-6).at(-1); return below ? below[1] : from; }
  const low = last, S = h.sheerTrue, z = t => h.zAt(t, S(t)), crease = h.chine && (t => Math.max(low + .02, Math.min(S(t) - .06, h.chine(z(t)))));
  if (crease) { const n = far ? 1 : 3, k = far ? 1 : 4; strips.push([Array.from({ length: n + 1 }, (_, i) => t => mix(low, crease(t), i / n)), slot, side], [Array.from({ length: k + 1 }, (_, i) => t => mix(crease(t), S(t), i / k)), slot, side]); }
  else { const n = far ? 3 : 8; strips.push([Array.from({ length: n + 1 }, (_, i) => t => mix(low, upper ? S(t) - upper.high : S(t), i / n)), slot, side]); if (upper) strips.push([[t => S(t) - upper.high, S], upper.slot || 'gel', upper.hex]); }
  h.rim = [...new Set(strips.flatMap(([ys]) => ys.map(y => y(1))))].sort((p, q) => p - q);
  for (const [ys, name, hex] of strips) face(b, name, ys.map(y => [-1, 1].map(k => { const p = h.at(0, y(0)); return [p[0] * k, p[1], p[2]]; })), hex, [0, 0, -1]);
  for (const [ys, name, hex] of strips) b.add(name, mirror(sheet(ys.map(y => T.map(t => h.at(t, y(t)))), hex, true)));
}

/**
 * The stern. Between -`gap` and `gap` it reaches only up to `low` (an open or folding transom), beside it up to the sheer. `bulge` rounds it in plan; `hex` its colour.
 * `scoop` leaves the outer rim and sets the middle forward by that much, as in the sterns of the nineties one can stand in.
 */
export function stern(b, h, { gap = 0, low = 1, bulge = .04, hex = 0xf3f3f0, slot = 'gel', bottom = .15, seam = true } = {}) {
  const S = h.sheerTrue(1), m = b.far ? 2 : 8, at = (x, y) => [x, y, h.zAt(1, y) + bulge * (1 - Math.min(1, Math.abs(x) / Math.max(.01, h.halfAt(1, y))) ** 2)];
  const levels = (y0, y1) => [y0, ...h.rim.filter(y => y > y0 + .004 && y < y1 - .004), y1];
  const strip = (y0, y1, x0, x1, twice) => face(b, slot, levels(y0, y1).map(y => { const w = h.halfAt(1, y), a = Math.min(w, x0), c = Math.min(w, x1 ?? w); return Array.from({ length: m + 1 }, (_, j) => at(mix(a, c, j / m), y)); }), hex, [0, 0, 1], twice);
  face(b, 'gel', [-h.depth * .95, bottom].map(y => Array.from({ length: 5 }, (_, j) => at(mix(-1, 1, j / 4) * h.halfAt(1, y), y))), 0x2a3036, [0, 0, 1]);
  if (!gap) { face(b, 'gel', [[-1, -.5, 0, .5, 1].map(u => [u * h.halfAt(1, S), S - .02, h.zAt(1, S) - .05]), [-1, -.5, 0, .5, 1].map(u => { const p = at(u * h.halfAt(1, S), S); return [p[0], S + .004, p[2]]; })], hex); face(b, slot, levels(bottom, S).map(y => { const w = h.halfAt(1, y); return Array.from({ length: m + 1 }, (_, j) => at(mix(-w, w, j / m), y)); }), hex, [0, 0, 1]); return at; }
  strip(bottom, S, gap, undefined, true); face(b, slot, levels(bottom, low).map(y => { const w = Math.min(gap, h.halfAt(1, y)); return Array.from({ length: m + 1 }, (_, j) => at(mix(-w, w, j / m), y)); }), hex, [0, 0, 1]);
  if (seam && !b.far) { const lift = ([x, y, z]) => [x, y, z + .009], w = .012, line = way => { const pts = way.flatMap((p, i) => i ? [.125, .25, .375, .5, .625, .75, .875, 1].map(u => way[i - 1].map((v, k) => mix(v, p[k], u))) : [p]); b.add('gel', sheet([pts.map(([x, y]) => lift(at(x - w / 2, y - w / 2))), pts.map(([x, y]) => lift(at(x + w / 2, y + w / 2)))], 0x4a4f54), sheet([pts.map(([x, y]) => lift(at(x - w / 2, y - w / 2))), pts.map(([x, y]) => lift(at(x + w / 2, y + w / 2)))], 0x4a4f54, true)); }; const x = gap - .015, f = Math.max(bottom + .06, .3), xf = Math.min(x, h.halfAt(1, f) - .05); line([[-xf, f], [-mix(xf, x, .8), mix(f, low, .35)], [-x, low]]); line([[xf, f], [mix(xf, x, .8), mix(f, low, .35)], [x, low]]); line([[-xf, f], [0, f], [xf, f]]); }
  return at;
}

/**
 * A window let into the topsides, straight-edged as on yachts of today: from z0 to z1 between the heights `low` and `high`, its ends leaning by `lean`. It follows every facet of the skin,
 * so that nothing of it sinks. `round` cuts its corners by that much; close by it wears a frame. `side` 1 or -1 puts it on one side only.
 */
export function pane(b, h, { z0, z1, low, high, lean = 0, round = .03, hex = 0x161d23, frame = 0x2b2f33, slot = 'pane', side }) {
  const lo = curve(low), hi = curve(high), mid = (lo((z0 + z1) / 2) + hi((z0 + z1) / 2)) / 2, joints = h.stations.map(t => h.zAt(t, mid));
  const patch = (grow, lift, name, colour) => {
    const a = z0 - grow, c = z1 + grow, zs = b.far ? [a, c] : [a, a + round, ...joints.filter(z => z > a + round + .01 && z < c - round - .01), c - round, c];
    const rows = [0, .5, 1].map(u => zs.map((z, i) => { const cut = !b.far && (i === 0 || i === zs.length - 1) ? round : 0, y = mix(lo(z) - grow + cut, hi(z) + grow - cut, u), q = z + lean * (u - .5), t = h.tAt(q, y), p = h.at(t, y), o = h.out(t, y); return [p[0] + o[0] * lift, p[1] + o[1] * lift, p[2] + o[2] * lift]; }));
    let g = sheet(rows, colour, true); if (side) { const own = g.attributes; if (side < 0) for (const at of [own.position, own.normal]) for (let i = 0; i < at.count; i++) at.setX(i, -at.getX(i)); if (side < 0) for (const at of [own.position, own.normal]) for (let i = 0; i < at.count; i += 3) { const p = [at.getX(i + 1), at.getY(i + 1), at.getZ(i + 1)]; at.setXYZ(i + 1, at.getX(i + 2), at.getY(i + 2), at.getZ(i + 2)); at.setXYZ(i + 2, ...p); } }
    b.add(name, side ? g : mirror(g));
  };
  if (frame !== null && !b.far) patch(.014, .005, 'gel', frame);
  patch(0, b.far ? .05 : .01, slot, hex);
}
