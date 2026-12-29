import { box, cyl, rod, put, mirror } from '../../kit.js';
import { Boat, pad } from './boat.js';
import { mix, pipe, curve, sheet } from './lines.js';
import { lines, shell, deck, bulwark, strake } from './hull.js';
import { aerial, cleat, edge, ensign, fender, helmseat, horn, name, rail, sofa, stairs, strip, sunpad, table, wheel, windlass, STEEL } from './outfit.js';
import { bars, block, gate, openings, planks, platformgear, radarbar, radome, ribbon, sheerOf, skin, sprung, tier, toplight } from './maker_kit.js';

const DARK = 0x35302d, BLACK = 0x17181a, GLASS = 0x14191d;

/**
 * A planing yacht of one maker, built from the lines of its side view. All lines are [[z, y], ...] from bow to stern, all outlines as plan().
 * `hull` { form (as lines()), sheer, colour: the line under which the topsides are white, or none; with `above` the hull has its colour under the line and that paint over it, chrome: the line of the rubbing strake, boot };
 * `house` { side: half breadth over z, tumble: metres inward per metre of height above `base`, glass: { low, high }, plates: [{ low, high, hex }] ribbons on the same side };
 * `screen` { foot, head: outlines, y0, y1 } the windscreen; `extras(b, tools)` everything that only this boat has. Returns { ...parts, hull }.
 */
export function planing(detail, s) {
  const b = new Boat(detail), H = s.hull, sheer = sheerOf(H.form, H.sheer), h = lines({ stations: 44, farStations: 8, stem: .035, depth: .5, bilge: 1.15, ...H.form, sheer, breaks: b.far ? sheer.filter((_, i) => H.keep?.includes(i)).map(p => p[0]) : sheer.map(p => p[0]) }, b.far), S = h.sheerTrue, t = (z, y) => h.tAt(z, y), W = s.white ?? 0xf3f3f1;
  const line = H.colour && curve(H.colour); shell(b, h, { slot: line && H.above === undefined ? 'gel' : 'hull', side: line && H.above === undefined ? W : 0xffffff, boot: H.boot ?? [.02, .26], bootHex: H.bootHex ?? 0x1d1f22, bottom: 0x24262a, transom: H.transom ?? .1, waist: H.waist, upper: line && { y: q => line(h.zAt(q, 1.2)), hex: H.above ?? 0xffffff, slot: H.above === undefined ? 'hull' : 'gel' } });
  if (H.chrome) { const c = curve(H.chrome.line); strake(b, h, { t0: t(H.chrome.from, c(H.chrome.from)), t1: t(H.chrome.to, c(H.chrome.to)), y: q => c(h.zAt(q, 2)), r: H.chrome.r ?? [.035, .07], n: b.far ? 9 : 34, hex: H.chrome.hex ?? 0xd4d7d8, slot: H.chrome.slot ?? 'chrome' }); }
  for (const d of s.decks) { deck(b, h, { t0: d.from === undefined ? .01 : t(d.from, 2), t1: d.to === undefined ? 1 : t(d.to, 1.5), y: d.follow ? q => S(q) - d.follow : d.y, inset: d.inset ?? .06, edge: d.edge ?? 0, slot: d.slot ?? 'teak', hex: d.slot === 'gel' ? W : 0x997d5e }); bulwark(b, h, { t0: d.from === undefined ? 0 : t(d.from, 2), t1: d.to === undefined ? 1 : t(d.to, 1.5), y: d.follow ? q => S(q) - d.follow - .02 : d.y, thick: d.thick ?? .1, hex: W, cap: d.cap ?? 'hull', capHex: 0xffffff, capWide: .005, capHigh: .02 }); }
  for (const d of s.decks) if (!d.follow && d.slot !== 'gel') sprung(b, h, { z0: d.from ?? 0, z1: d.to - .15, y: d.y, inset: (d.thick ?? .1) + .06, rows: d.y < 1.9 ? 22 : 7 });
  const o = s.house, half = curve(o.side), side = skin((z, y) => half(z) - Math.max(0, y - o.base) * (o.tumble ?? .13));
  if (o.glass) ribbon(b, side, { z0: o.glass.low[0][0], z1: o.glass.low.at(-1)[0], low: o.glass.low, high: o.glass.high, thick: .06, slot: 'pane', hex: GLASS, n: b.far ? 9 : 34 });
  for (const p of o.plates || []) ribbon(b, side, { z0: p.low[0][0], z1: p.low.at(-1)[0], low: p.low, high: p.high, thick: p.thick ?? .1, off: p.off ?? .03, plump: p.plump ?? 0, slot: p.slot ?? 'gel', hex: p.hex ?? W, n: b.far ? p.far ?? 5 : p.n ?? 20 });
  if (s.screen) { const q = s.screen; tier(b, q.foot, [[0, q.y0], [0, mix(q.y0, q.y1, .5) + (q.bulge ?? .03), false, { front: mix(q.foot.front, q.head.front, .5), half: mix(q.foot.half, q.head.half, .5), nose: mix(q.foot.nose, q.head.nose, .5) }], [0, q.y1, false, q.head]], { slot: 'pane', hex: GLASS, under: false, top: false, end: q.end ?? .33 }); b.near('gel', () => [-.55, .55].map(x => rod([x, q.y0 + .06, q.foot.front + .12], [x * .75, mix(q.y0, q.y1, .62), mix(q.foot.front, q.head.front, .62) - .02], .012, BLACK, .01, 4))); }
  s.extras(b, { h, S, t, side, W });
  windlass(b, [0, S(.06) - (s.decks[0].follow ?? .1) + .02, H.form.z0 + s.length * .07], .8); for (const c of s.meta.hull.cleats) cleat(b, c, 0, 1.2);
  if (!b.far) for (const [x, y, z] of s.meta.hull.fenders) fender(b, [x - Math.sign(x) * .1, y, z], Math.sign(x) * (h.halfAt(t(z, .85), .85) + .16), .85, { r: .15, long: .72, hex: s.fenderHex ?? 0x1f2226 });
  return { ...b.done(), hull: h };
}

/** The flybridge of a yacht: a tinted screen, console, seats and rail on a floor at `y`. `screen` { shape, low, high, lean, end }; `rail` { path, high }; `seats` [[x, z, w, d, turn], ...]. */
export function upstairs(b, { y, floor, screen, consoleAt, rails, seats = [], tables = [], pads = [], cushion = 0xd9d4ca, console = 0xe9e8e4 }) {
  planks(b, floor, y); if (screen) tier(b, screen.shape, [[0, screen.low], [screen.lean ?? -.3, screen.high]], { slot: 'pane', hex: 0x24272a, under: false, top: false, end: screen.end ?? .7 }); if (screen && !b.far) tier(b, screen.shape, [[screen.lean ?? -.3, screen.high], [.012, screen.low]], { slot: 'pane', hex: 0x24272a, under: false, top: false, end: screen.end ?? .7 });
  if (consoleAt) { const [x, z] = consoleAt; b.near('gel', () => pad(1.5, .72, .6, console, x, y, z, { soft: .09, taper: .08 })); b.near('pane', () => put(box(1.1, .02, .34, 0x0b0d0f), { at: [x, y + .75, z], rot: [.4, 0, 0] })); wheel(b, [x, y + .74, z + .36], .19); for (const s of [-.33, .33]) helmseat(b, [x + s, y, z + 1.0], cushion); }
  if (rails) rail(b, rails.path, { h: rails.high ?? .7, gap: rails.gap ?? 1.1, wires: rails.wires ?? 2, hex: rails.hex, glass: rails.glass });
  if (!b.far) for (const [x, z, w, d, turn = 0] of seats) sofa(b, [x, y, z], w, d, { turn, hex: cushion }); for (const [x, z, w, d] of tables) table(b, [x, y, z], w, d, { high: .55 }); for (const [x, z, w, d] of pads) sunpad(b, [x, y, z], w, d, { hex: cushion, high: .36 });
}

/** A hardtop: outline, underside and upper side as lines over z. */
export function hardtop(b, shape, low, high, { hex = DARK, edge = .5, under = 0xdad7d0, lights = 1 } = {}) { const L = curve(low), H = curve(high), n = [...new Set([...low, ...high].map(p => p[0]))].sort((p, q) => p - q), at = u => n.map(z => [z, mix(L(z), H(z), u)]); tier(b, shape, [[.5, at(0)], [.1, at(.12)], [0, at(.45)], [.06, at(.8)], [edge, at(1)]], { hex, top: { hex }, under: { hex: under }, lights }); }

/** Radar, domes and aerials on a hardtop at height y. */
export function toplights(b, [x, y, z], { domes = [], radar = 1.2, high = .75, hex = BLACK, post = 0xe9e8e4, aerials = [[.9, .4, 2.2], [-.9, .4, 2.2]] } = {}) {
  b.add('gel', rod([x, y, z], [x, y + high, z + .1], .09, post, .06, b.far ? 4 : 8)); if (radar) radarbar(b, [x, y + high * .45, z - .12], radar, 1.2, { hex: post, drum: .15 }); toplight(b, [x, y + high + .05, z + .1]); horn(b, [x + .35, y + .06, z - .3]);
  for (const [dx, dz, r, colour = hex] of domes) radome(b, [x + dx, y - .02, z + dz], r, { hex: colour, skirt: .8, foot: .06 }); for (const [dx, dz, l] of aerials) aerial(b, [x + dx, y - .02, z + dz], l, l * .15);
}

/** The stern of a planing yacht: bathing platform, garage door between two flights of steps, light under the edge. Returns the point on the door at (x, u). */
export function bathing(b, h, { platform: p, y, thick = .3, step, stairsAt, gateAt, title, font, port = 'BARCELONA', titleHex = '#3b4045', teak = 0x997d5e, wings, under = 0x33373b, size = 1 }) {
  const W = 0xf3f3f1; tier(b, p, [[.22, y - thick], [.03, y - thick * .7, true], [0, y - .07], [.05, y]], { hex: W, top: { hex: W }, under: { hex: under } }); planks(b, p, y, { inset: .1, hex: teak }); if (wings) strake(b, h, { t0: h.tAt(wings, y - .1), t1: 1, y: y - thick * .45, r: [.12, thick * .75], slot: 'gel', hex: W, n: b.far ? 3 : 12 });
  platformgear(b, { y, z: p.back, half: p.aft ?? p.half, long: .9 }); strip(b, [[0, y - thick * .55, p.back - .012], [(p.aft ?? p.half) - (p.corner ?? .3) - .05, y - thick * .55, p.back - .012]], .012, 0x8fd8e6);
  const at = gate(b, { bow: .1, hex: 0xffffff, slot: 'hull', side: 1.2, seams: true, y0: y + .04, ...gateAt }); if (title) name(b, at(0, .42, .025), title, { w: 1.7 * size, h: .44 * size, tilt: -Math.atan2(gateAt.z0 - gateAt.z1, gateAt.y1 - y), sub: port, colour: titleHex, font });
  for (const s of [-1, 1]) if (stairsAt && b.far) b.add('gel', box(stairsAt.w, (step - y) / 2, stairsAt.run, W, s * stairsAt.x, y + (step - y) / 4, stairsAt.z - stairsAt.run / 2)); else if (stairsAt) stairs(b, [s * stairsAt.x, y, stairsAt.z], stairsAt.w, stairsAt.run, step - y, { n: Math.max(3, Math.round((step - y) / .24)), hex: W });
  b.near('chrome', () => [-1, 1].map(s => mirrorless(s, p, y))); return at;
}
const mirrorless = (s, p, y) => rod([s * ((p.aft ?? p.half) - .5), y + .02, p.back - .12], [s * ((p.aft ?? p.half) - .9), y + .02, p.back - .12], .014, STEEL, .014, 4);
/** The bow rail: `posts` lean forward from the sheer to a line `high` above it. */
export function pulpit(b, h, { from, to, high = .6, inset = .1, gap = 1.05, wires = 0, lean = .07, hex }) { rail(b, edge(h, from === undefined ? .012 : h.tAt(from, 2.5), h.tAt(to, 2.4), q => h.sheerTrue(q), inset, 18), { h: high, gap, wires, lean, hex }); }
/** A rail whose top follows the line `top` [[z, y], ...] from bow to stern, on posts that lean forward from the sheer; `mid` adds a second bar halfway as far as that z. */
export function bowrail(b, h, top, { inset = .1, gap = 1.3, lean = .35, mid, out = 0, hex = STEEL } = {}) {
  const z0 = top[0][0], z1 = top.at(-1)[0], y = curve(top), n = b.far ? 7 : 26, foot = z => { const t = h.tAt(z, 1.8), s = h.sheerTrue(t); return [Math.max(.02, h.halfAt(t, s) - inset), s, z]; }, at = (z, u) => { const f = foot(Math.max(z + lean * u, h.zAt(.01, 1.8))); return [f[0] + out * u, mix(f[1], y(z), u), z]; };
  const Z = Array.from({ length: n + 1 }, (_, i) => mix(z0, z1, i / n)); b.add('chrome', mirror(pipe([...(b.far ? [] : [[0, y(z0), z0 - .02]]), ...Z.map(z => at(z, 1))], b.far ? .025 : .017, hex, b.far ? 3 : 6))); if (b.far) return;
  const posts = Math.max(2, Math.round((z1 - z0) / gap)); b.add('chrome', mirror(Array.from({ length: posts }, (_, i) => { const z = mix(z0 + .15, z1, i / posts), a = foot(Math.max(z + lean, h.zAt(.012, 1.8))); return rod(a, at(z, 1), .013, hex, .013, 5); }))); if (mid) b.add('chrome', mirror(pipe(Z.filter(z => z < mid).map(z => at(z, .5)), .01, hex, 4)));
}
export { ensign, openings, bars, block, ribbon, tier, planks, skin, sunpad, sofa, table, stairs, cyl, box, rod, put, pipe, mirror, pad, sheet, mix, rail, aerial, name, DARK, BLACK, GLASS };
/** A sofa and a flight of open stairs that the far version leaves out. */
export const seat = (b, ...o) => { if (!b.far) sofa(b, ...o); }, steps = (b, ...o) => { if (!b.far) stairs(b, ...o); };
