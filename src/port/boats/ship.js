import { mirror, rod, box, cyl, ball, put } from '../../kit.js';
import { mix, sheet, pipe, curve } from './lines.js';
import { lines, shell, deck, bulwark, strake, inlay } from './hull.js';
import { house, slab, lid, plan, parapet, grid, within } from './house.js';
import { pad } from './boat.js';
import { rail, dome, scanner, aerial, anchorlight, sofa, sunpad, table, chair, strip, name, stairs, searchlight, WHITE, CREAM, STEEL, TEAK } from './outfit.js';

/** Rail round the open back of a deck, from u to the middle of the stern on both sides. */
export function sternrail(b, shape, y, { from = .6, to = 1, inset = .12, gap = 1.6, ...o } = {}) {
  const p = plan({ ...shape, half: shape.half - inset, aft: (shape.aft ?? shape.half) - inset, back: shape.back - inset, corner: Math.max(.05, (shape.corner ?? .2) - inset), tail: Math.max(.05, (shape.tail ?? shape.corner ?? .2) - inset) }), n = b.far ? 6 : 22;
  rail(b, Array.from({ length: n + 1 }, (_, i) => { const [x, z] = p(mix(from, to, i / n)); return [x, y, z]; }), { h: 1.0, wires: 2, gap, ...o });
}
/** A warm line of light under the edge of a roof. */
function rim(b, shape, y, { inset = .25, from = .3, r = .014, hex = 0xffd9a0 } = {}) { const p = plan({ ...shape, half: shape.half - inset, aft: (shape.aft ?? shape.half) - inset, back: shape.back - inset }), n = b.far ? 6 : 26; strip(b, Array.from({ length: n + 1 }, (_, i) => { const [x, z] = p(mix(from, 1, i / n)); return [x, y, z]; }), r, hex); }

/**
 * One storey: walls with glass, and the deck above it. `floor`, `ceil` heights; `walls` outline (as plan()), `rake` how far the top of the front leans aft, `tumble` how far the sides lean in;
 * `sill`, `head` of the window band above the floor; `posts` count or list of u; `roof` outline of the slab above, `thick`; `teak` its surface, from `teakFrom` aft;
 * `coaming` [[u, height]] a white band standing on it; `rails` u from which a rail runs aft; `under` lights every so many metres.
 */
export function storey(b, { floor, ceil, walls, rake = 0, tumble = .1, sill = .9, head = 2.25, start = .0, end = .92, posts = 8, post = .006, bands, hex = WHITE, glass = 0x14191d, roof, thick = .3, soft = .1, teak = true, coaming, coamingEnd = .9, lean = .1, rails, railing = {}, under = 2.6, droop = 0, camber = 0, screen, roofHex = hex, backGlass = true, frame, teakFrom }) {
  const low = { nose: walls.half * .9, square: 2.8, corner: .15, ...walls }, high = { ...low, front: low.front + rake, half: low.half - tumble, aft: (low.aft ?? low.half) - tumble, nose: Math.max(.2, low.nose - rake * .3) };
  const P = Array.isArray(posts) ? posts : Array.from({ length: posts }, (_, i) => mix(Math.max(start, .04), end, (i + .5) / posts));
  house(b, { y0: floor, y1: ceil - thick + .02, low, high, hex, bands: bands ?? [{ from: floor + sill, to: floor + head, start, end, posts: P, post, hex: glass, edge: frame }] });
  if (backGlass) b.near('pane', () => [-1, 1].map(s => box(((low.aft ?? low.half) - low.corner) * .92, ceil - thick - floor - .35, .04, glass, s * ((low.aft ?? low.half) - low.corner) * .47, (ceil - thick + floor) / 2 - .05, low.back + .015)));
  if (!roof) return lid(b, plan(high), ceil - thick + .02, { hex: roofHex, camber });
  slab(b, roof, ceil, { thick, soft, hex: roofHex, droop, camber, top: teak ? { margin: coaming ? .3 : .22, after: teakFrom } : undefined, lights: under });
  if (coaming) parapet(b, { ...roof, front: roof.front + .06, half: roof.half - .05, aft: (roof.aft ?? roof.half) - .05, back: roof.back - .05 }, ceil - .05, coaming, { end: coamingEnd, lean, thick: .14, hex: roofHex, inside: 0xe9e6de, glass: screen });
  if (rails !== undefined) sternrail(b, roof, ceil, { from: rails, ...railing });
  if (under) rim(b, roof, ceil - thick - .015);
}

/** Portholes or windows in the topsides, `n` of them from z0 to z1 at height y(z), each w by `high`, `off` in front of the skin; `groups` puts them together by so many. */
export function ports(b, h, { z0, z1, n, y, w = .45, high = .45, round = .5, groups = 0, frame = .05, hex, sides = 2, lean = 0, slot, off = .018 }) {
  if (b.far && high < .8) return; const f = curve(y);
  for (let i = 0; i < n; i++) { let u = n === 1 ? .5 : i / (n - 1); if (groups) { const g = Math.ceil(n / groups), k = Math.floor(i / groups), c = g === 1 ? .5 : k / (g - 1); u = c + (i % groups - (groups - 1) / 2) * (w * 1.55) / (z1 - z0); } const z = mix(z0, z1, u), m = f(z); inlay(b, h, { z0: z - w / 2, z1: z + w / 2, low: m - high / 2, high: m + high / 2, round, frame, hex, sides, lean, slot, off, n: 1 }); }
}

/**
 * The stern of a large yacht: a sloping transom between two flights of stairs, inside the shoulders of the hull, and the bathing platform.
 * `deckZ`, `deckY` the after edge of the main deck; `run` length of the slope; `platform` { y, back, half }; `stair` width; `inner` half breadth inside the shoulders at the top.
 */
export function transom(b, { deckZ, deckY, run, platform: p, stair = 1.4, inner, hex, panel, slot = 'hull', door, title, port, titleHex = '#d5dade', titleY = .72, letters = {}, red, band = WHITE, bandHigh = .16, corner = 1.2, stairHex = hex }) {
  const w = inner - stair, y0 = p.y, y1 = panel ?? deckY + .1, z0 = deckZ, z1 = deckZ + run, n = b.far ? 2 : 10, bow = .35;
  const face = (x, u) => { const e = Math.abs(x) > .82 ? (Math.abs(x) - .82) / .18 : 0; return [x * w, mix(y1, y0, u), mix(z0, z1, u ** 1.15) + bow * (1 - x * x) - e * e * .3]; }, X = Array.from({ length: n + 1 }, (_, i) => i / n * 2 - 1), U = b.far ? [0, 1] : [0, .25, .5, .75, 1];
  b.add(slot, sheet(U.map(u => X.map(x => face(x, u))), hex, true)); b.add(slot, mirror(sheet([U.map(u => face(1, u)), U.map(u => { const [x, y] = face(1, u); return [x, y, z0 - .6]; })], hex, true)));
  b.add('gel', sheet([X.map(x => { const q = face(x, 0); return [q[0], q[1], z0 - .5]; }), X.map(x => face(x, 0))], WHITE, true));
  for (const s of [-1, 1]) stairs(b, [s * (inner - stair / 2), y0, z1 - .15], stair - .04, run - .2, deckY - y0, { hex: stairHex });
  if (!b.far) for (const s of [-1, 1]) for (const x of [s * (inner - .1), s * (w + .12)]) b.add('chrome', pipe([[x, y0 + .1, z1 - .1], [x, y0 + 1.0, z1 - .15], [x, deckY + 1.0, z0 + .15], [x, deckY + 1.0, z0 - .5]], .022, STEEL, 5));
  if (door && !b.far) { const [dw, dh, open] = door, seam = (xa, ya, xb, yb) => { const q = (x, y) => { const u = (y1 - y) / (y1 - y0), f = face(x / w, u); return [f[0], f[1], f[2] + .012]; }; b.add('gel', pipe([q(xa, ya), q((xa + xb) / 2, (ya + yb) / 2), q(xb, yb)], .016, 0x15181b, 4)); }, a = y0 + .06, c = y0 + dh;
    if (open) { const q = (x, y, d = .02) => { const u = (y1 - y) / (y1 - y0), f = face(x / w, u); return [f[0], f[1], f[2] + d]; }; b.add('pane', sheet([0, .25, .5, .75, 1].map(r => Array.from({ length: 9 }, (_, i) => q(mix(-dw / 2, dw / 2, i / 8), mix(a, c, r), .05))), 0x1a1d20)); }
    seam(-dw / 2, a, -dw / 2, c); seam(dw / 2, a, dw / 2, c); seam(-dw / 2, c, dw / 2, c); }
  if (title) { const y = mix(y0, y1, titleY), u = (y1 - y) / (y1 - y0), q = face(0, u), wide = Math.min(w * 1.55, letters.w ?? title.length * .55), tall = letters.h ?? wide * .22; name(b, [0, y, q[2] + .035], title, { w: wide, h: tall * (port ? 1.55 : 1), tilt: -Math.atan(run * 1.1 / (y1 - y0)) * .92, sub: port, colour: titleHex, font: letters.font, space: letters.space }); }
  const deep = z1 - .9; slab(b, { front: deep, back: p.back, half: p.half, aft: p.half * (p.taper ?? .96), nose: .05, square: 30, corner }, y0, { thick: p.thick ?? .5, soft: .08, hex: p.hex ?? hex, top: { margin: .12 }, under: 0x3a3f44, lights: 0, slot: p.slot ?? slot });
  const ring = (yy, tall, colour, off) => { const f = plan({ front: deep, back: p.back + off, half: p.half + off, aft: p.half * (p.taper ?? .96) + off, nose: .05, square: 30, corner }), V = grid(b.far, [], f.corner).filter(v => Math.abs(v) > .36), L = [V.filter(v => v < 0), V.filter(v => v > 0)]; for (const side of L) b.add('gel', sheet([side.map(v => { const [x, z] = f(v); return [x, yy, z]; }), side.map(v => { const [x, z] = f(v); return [x, yy + tall, z]; })], colour, true)); };
  if (band) ring(y0 - .3, bandHigh, band, b.far ? .1 : .014); if (red) ring(y0 - .3 - bandHigh * .75, bandHigh * .45, red, b.far ? .1 : .014);
  strip(b, [[-p.half * .85, y0 - (p.thick ?? .5) + .05, p.back + .015], [p.half * .85, y0 - (p.thick ?? .5) + .05, p.back + .015]], .02, 0x8fd8e6, false);
  if (!b.far) { for (const s of [-1, 1]) for (const z of [z1 + .5, p.back - .5]) bollard(b, [s * (p.half - .45), y0 + .01, z], .8); b.add('gel', pipe([[-.7, y0 + .034, mix(z1, p.back, .3)], [.7, y0 + .034, mix(z1, p.back, .3)], [.7, y0 + .034, mix(z1, p.back, .8)], [-.7, y0 + .034, mix(z1, p.back, .8)], [-.7, y0 + .034, mix(z1, p.back, .3)]], .012, 0x4a4338, 3)); ladder(b, [p.half * .55, y0, p.back + .03], 1.1); }
}
/** Two steel posts on a plate for mooring lines. */
export function bollard(b, [x, y, z], s = 1) { b.near('chrome', () => put([-.16, .16].flatMap(d => [cyl(.075, .085, .3, STEEL, 9, 0, .15, d), cyl(.1, .1, .03, STEEL, 9, 0, .31, d)]).concat(box(.24, .03, .62, STEEL, 0, .015, 0)), { at: [x, y, z], scale: s })); }
function ladder(b, [x, y, z], long) { b.add('chrome', [-.2, .2].map(d => pipe([[x + d, y - long, z], [x + d, y + .5, z], [x + d, y + .6, z - .25]], .018, STEEL, 5)), [0, 1, 2, 3].map(i => box(.4, .025, .08, 0x9c6a3a, x, y - long + .15 + i * .27, z))); }

/** A mast for a large yacht: raked column with arms. `arms` [y, half width, [dome radii from the outside in], z shift]; `scanners` [[y, dz, width]]. */
export function tower(b, { z, y0, y1, foot = [1.1, 2.2], top = [.28, .5], rake = 1.2, hex = WHITE, arms = [], scanners = [], whips = [], crown, slot = 'gel' }) {
  const levels = b.far ? [0, .4, 1] : [0, .06, .16, .32, .5, 1], m = b.far ? 6 : 14, at = u => z + rake * u, slim = u => Math.min(1, u / .5) ** .5, wide = u => mix(foot[0], top[0], slim(u)), deep = u => mix(foot[1], top[1], slim(u));
  b.add(slot, sheet([...levels.map(u => Array.from({ length: m + 1 }, (_, i) => { const a = i / m * Math.PI * 2; return [Math.cos(a) * wide(u), mix(y0, y1, u), at(u) + Math.sin(a) * deep(u)]; })), Array.from({ length: m + 1 }, () => [0, y1 + .01, at(1)])], hex, true, true));
  const u = y => (y - y0) / (y1 - y0);
  for (const [y, half, radii = [], shift = 0, thick = .14] of arms) { const c = at(u(y)) + shift; b.add(slot, b.far ? box(half * 2, thick * 1.5, .5, hex, 0, y, c) : mirror(sheet([[0, thick * 1.2], [.7, thick * .8], [1, thick * .35]].map(([f, t]) => { const d = mix(.42, .24, f); return [[-d, 0], [-d * .5, t], [d * .5, t], [d, 0], [d * .5, -t], [-d * .5, -t], [-d, 0]].map(([dz, dy]) => [f * half, y + dy + f * .12, c + dz]); }), hex))); radii.forEach((r, i) => { const x = half - r * .55 - i * r * 2.4; for (const s of [-1, 1]) dome(b, [s * x, y + .12, c], r, { foot: .1, hex: 0xf4f4f1 }); }); }
  for (const [y, dz, w, turn = .4] of scanners) { b.add(slot, box(.5, .08, Math.abs(dz) + .3, hex, 0, y, at(u(y)) + dz / 2)); scanner(b, [0, y + .04, at(u(y)) + dz], w, turn); }
  for (const [x, y, long, dz = 0] of whips) aerial(b, [x, y, at(u(Math.min(y1, y))) + dz], long, .1); if (crown) dome(b, [0, y1 - .05, at(1)], crown, { foot: .15 }); anchorlight(b, [0, y1 + (crown ? crown * 2.2 : .15), at(1)]);
}
/** Helicopter landing mark: ring and H lying at height y. */
export function helipad(b, [x, height, z], r, hex = 0x2f5a55) { const y = height + (b.far ? .1 : .01); const ring = (a, c) => sheet(Array.from({ length: (b.far ? 12 : 40) + 1 }, (_, i, n = b.far ? 12 : 40) => { const t = i / n * Math.PI * 2; return [[x + Math.cos(t) * a, y, z + Math.sin(t) * a], [x + Math.cos(t) * c, y, z + Math.sin(t) * c]]; }), hex, true); const l = r * .42, w = r * .11; b.add('gel', ring(r * .86, r), box(w, .01, l * 1.7, hex, x - l * .62, y, z), box(w, .01, l * 1.7, hex, x + l * .62, y, z), box(l * 1.24, .01, w, hex, x, y, z)); }

/** What stands on the foredeck of a ship: windlasses, chain, bollards, hatches, the jackstaff. */
export function foredeck(b, h, { t0 = .035, t1 = .2, y, s = 1, staff = 3 }) {
  const f = curve(y), z = t => h.zAt(t, f(t)); if (!b.far) for (const side of [-1, 1]) { const x = h.halfAt(t0 + .05, f(t0)) * .38, c = z(t0 + .055); b.add('gel', pad(.8 * s, .55 * s, 1.1 * s, 0xe9e8e3, side * x, f(t0), c, { soft: .1 })); b.add('chrome', cyl(.3 * s, .36 * s, .5 * s, STEEL, 14, side * x, f(t0) + .75 * s, c), cyl(.42 * s, .42 * s, .08 * s, STEEL, 14, side * x, f(t0) + 1.0 * s, c)); b.add('metal', rod([side * x, f(t0) + .3 * s, c - .5 * s], [side * x * .45, f(t0) + .15, z(t0) - .3], .06 * s, 0x8b9093, .06 * s, 5)); for (const t of [t0 + .015, t1 * .75, t1]) bollard(b, [side * (h.halfAt(t, f(t)) - .7 * s), f(t), z(t)], 1.2 * s); }
  b.add('gel', rod([0, f(.01), z(.012)], [0, f(.01) + staff, z(.012) - .3], b.far ? .05 : .03, WHITE, .02, 5)); searchlight(b, [0, f(.01) + .2, z(.03)]);
}
/** An anchor lying in its pocket in the topsides. */
export function pocket(b, h, t, y, s = 1, { hex = 0x24282c } = {}) { if (b.far) return; const z = h.zAt(t, y); inlay(b, h, { z0: z - .8 * s, z1: z + .8 * s, low: y - .8 * s, high: y + .75 * s, round: .12, hex, slot: 'chrome', frame: .07 * s, n: 2 }); const p = h.at(t, y), o = h.out(t, y); for (const side of [-1, 1]) b.add('metal', put([box(.16 * s, 1.0 * s, .16 * s, 0xb4b8ba, 0, .1 * s, .1), box(1.05 * s, .26 * s, .2 * s, 0xb4b8ba, 0, -.42 * s, .12), rod([-.45 * s, -.4 * s, .12], [-.42 * s, .15 * s, .16], .08 * s, 0xb4b8ba, .03 * s, 5), rod([.45 * s, -.4 * s, .12], [.42 * s, .15 * s, .16], .08 * s, 0xb4b8ba, .03 * s, 5)], { at: [side * p[0], p[1], p[2]], rot: [-Math.asin(o[1]), Math.atan2(side * o[0], o[2]), 0] })); }

/** Sun loungers in rows facing aft; for the after decks. */
export function loungers(b, [x, y, z], n, gap = .95, hex = CREAM) { for (let i = 0; i < n; i++) b.group([x + (i - (n - 1) / 2) * gap, y, z], 0, g => { if (g.far) return; g.add('timber', box(.66, .05, 1.9, 0x9c6a3a, 0, .28, 0), box(.06, .26, .06, 0x9c6a3a, -.28, .13, .8), box(.06, .26, .06, 0x9c6a3a, .28, .13, .8), box(.06, .26, .06, 0x9c6a3a, -.28, .13, -.7), box(.06, .26, .06, 0x9c6a3a, .28, .13, -.7)); g.add('cloth', pad(.64, .1, 1.3, hex, 0, .31, .3, { soft: .04 }), put(pad(.64, .1, .72, hex, 0, 0, 0, { soft: .04 }), { at: [0, .42, -.62], rot: [.5, 0, 0] })); }); }
/** A dining table with chairs round it. */
export function dining(b, [x, y, z], w, d, hex) { if (b.far) return; table(b, [x, y, z], w, d, { turn: 0 }); const n = Math.max(1, Math.round(w / .8)); for (let i = 0; i < n; i++) for (const s of [-1, 1]) chair(b, [x + (i - (n - 1) / 2) * w / n, y, z + s * (d / 2 + .3)], s > 0 ? 0 : Math.PI, hex); }
/** Tender boat, about `long` metres, white with a dark collar, for a chock on deck or beside the stern. */
export function tender(b, at, turn = 0, long = 6, { hex = 0xf0f0ec, collar = 0x2a2e33 } = {}) { b.group(at, turn, g => { const l = long / 2, w = long * .19, S = g.far ? 5 : 14, half = t => w * Math.min(1, (1 - (1 - Math.min(1, t / .55)) ** 2.1) + .02), sheer = t => .75 - .15 * t, rows = [.02, .35, .75, 1].map(k => Array.from({ length: S + 1 }, (_, i) => { const t = i / S; return [half(t) * mix(.1, 1, k ** .6), sheer(t) * k, mix(-l + (1 - k) * .8 * (1 - t), l, t)]; })); g.add('gel', mirror(sheet(rows, hex, true)), sheet([Array.from({ length: S + 1 }, (_, i) => { const t = i / S; return [-half(t), sheer(t) - .03, mix(-l, l, t)]; }), Array.from({ length: S + 1 }, (_, i) => { const t = i / S; return [half(t), sheer(t) - .03, mix(-l, l, t)]; })], 0xcfc9bb), sheet([[[-w, 0, l], [w, 0, l]], [[-w, .6, l], [w, .6, l]]], hex)); g.add('rubber', mirror(pipe(Array.from({ length: S + 1 }, (_, i) => { const t = i / S; return [half(t), sheer(t), mix(-l, l, t)]; }), .07, collar, g.far ? 3 : 6))); if (!g.far) { g.add('gel', pad(.9, .5, .7, hex, 0, .6, -.2, { soft: .1 })); g.add('pane', put(box(.85, .4, .03, 0x0b0d0f), { at: [0, 1.25, -.45], rot: [-.5, 0, 0] })); g.add('cloth', pad(w * 1.5, .3, .6, CREAM, 0, .6, .9, { soft: .06 }), pad(w * 1.5, .3, .7, CREAM, 0, .6, l - .7, { soft: .06 })); } }); }


/** Furniture for the open back of a deck: `kind` 0 sofas round low tables, 1 a dining table, 2 loungers, 3 a round pool with beds. `z` is the back edge, `half` the half breadth there. */
function terrace(b, y, z, half, kind = 0, hex = CREAM, accent = 0x2f4a68) {
  if (b.far) return; const w = half - .9;
  if (kind === 0) { sofa(b, [0, y, z - 1.1], Math.min(3.6, w * 1.1), .95, { hex, pillows: accent }); for (const s of [-1, 1]) sofa(b, [s * (w - .35), y, z - 2.9], 2.6, .9, { turn: -s * Math.PI / 2, hex, pillows: accent }); table(b, [0, y, z - 2.7], 1.6, .9, { high: .42 }); }
  if (kind === 1) { dining(b, [0, y, z - 3.0], Math.min(4.8, w * 1.5), 1.3, hex); sofa(b, [0, y, z - .95], Math.min(3.6, w * 1.2), .8, { hex }); }
  if (kind === 2) loungers(b, [0, y, z - 1.7], Math.max(2, Math.floor(w * 2 / 1.1)), 1.05, hex);
  if (kind === 3) { const r = Math.min(1.7, w * .55); b.add('gel', cyl(r * 1.3, r * 1.36, .75, WHITE, 24, 0, y + .375, z - r * 1.3 - .8)); b.add('water', cyl(r, r, .04, 0x3aa0b5, 24, 0, y + .765, z - r * 1.3 - .8)); for (const s of [-1, 1]) sunpad(b, [s * (w - .5), y, z - r * 1.6], 1.6, 2, { hex, high: .4 }); }
}

/**
 * A motor yacht with two decks or more. See the model files for `s`: `hull` (lines()), `paint` (shell()), `fore` the foredeck, `main` the open after part of the main deck,
 * `shoulder` the thick ends of the bulwark beside the stairs, `stern` (transom()), `storeys` (storey(), with `seat` the furniture on the deck above), `mast` (tower()).
 */
export function ship(b, s) {
  const L = s.length, z1 = s.z1, h = lines({ z0: -L / 2, z1, beam: s.beam, stations: 52, depth: .8, bilge: 2.2, stem: .1, narrow: .92, ...s.hull }, b.far), S = h.sheerTrue, white = s.white ?? WHITE;
  shell(b, h, { slot: 'gel', transom: s.stern ? 'none' : .1, ...s.paint });
  const f = { t1: .3, drop: 1, slot: 'teak', gear: 1, ...s.fore }, fy = t => S(t) - f.drop; deck(b, h, { t1: f.t1, y: fy, inset: .16, slot: f.slot, hex: f.hex ?? (f.slot === 'teak' ? TEAK : 0xe6e4dd), edge: f.slot === 'teak' ? .25 : 0 }); if (f.drop > .3) bulwark(b, h, { t1: f.t1, y: fy, thick: .2, hex: white, cap: f.cap ?? 'gel', capHex: f.capHex ?? white, capHigh: .05 }); foredeck(b, h, { y: fy, s: f.gear, t1: f.t1 * .7, staff: f.staff ?? 2.4 });
  const m = s.main; if (m) { deck(b, h, { t0: m.t0, t1: m.t1, y: m.y, inset: .18, edge: .1 }); bulwark(b, h, { t0: m.wall ?? m.t0, t1: s.shoulder?.t0 ?? 1, y: m.y, thick: .2, hex: white, cap: m.cap ?? 'timber', capHex: m.capHex ?? 0x7d5230, capHigh: .05 }); }
  if (s.shoulder) bulwark(b, h, { t0: s.shoulder.t0, t1: 1, y: s.stern.platform.y, thick: s.shoulder.thick, slot: s.paint.slot || 'gel', hex: s.paint.side ?? 0xffffff, cap: s.paint.slot || 'gel', capHex: s.shoulder.hex ?? s.paint.side ?? 0xffffff, round: s.shoulder.round ?? .25 });
  { const w = s.storeys[0].walls, y = s.storeys[0].floor; while (h.halfAt(h.tAt(w.front, y), y) < w.half + .25 && w.front < w.back - 2) w.front += .25; }
  { const q = s.storeys[0], R = q.roof, y = q.ceil - .15; if (R.square > 5) { while (h.halfAt(h.tAt(R.front, y), Math.min(y, S(h.tAt(R.front, y)))) < R.half + .06 && R.front < 4) R.front += .25; const full = curve(q.coaming); q.coaming = [[0, .04], [.36, .05], [.5, full(.5)], ...q.coaming.filter(([u]) => u > .55)]; } }
  s.storeys.forEach((q, i) => { if (i) q.walls = within(h, { nose: q.walls.half * .9, square: 2.8, corner: .15, ...q.walls }, q.floor, .15); const next = s.storeys[i + 1]; q.teakFrom ??= next ? next.walls.back - 1 : q.roof ? mix(q.roof.front, q.roof.back, .3) : undefined; });
  for (const q of s.storeys) { storey(b, q); if (q.seat !== undefined && q.roof) terrace(b, q.ceil + .02, q.roof.back, (q.roof.aft ?? q.roof.half) * .92, q.seat, s.cushion, s.accent); }
  if (s.stern) transom(b, { hex: s.paint.side ?? 0xffffff, slot: s.paint.slot || 'gel', ...s.stern });
  if (s.mast) tower(b, s.mast); for (const p of s.ports || []) ports(b, h, p); for (const w of s.windows || []) inlay(b, h, w); for (const l of s.lines || []) strake(b, h, l);
  if (s.anchor) pocket(b, h, ...s.anchor);
  if (!b.far) for (const side of [-1, 1]) for (const t of s.fenders || []) { const y = S(t), low = 1.3, x = h.halfAt(t, low); b.add('rubber', put(cyl(.42, .42, 1.7, s.fenderHex ?? 0x15171a, 14), { at: [side * (x + .43), low, h.zAt(t, low)] }), ball(.42, s.fenderHex ?? 0x15171a, side * (x + .43), low + .85, h.zAt(t, low)), ball(.42, s.fenderHex ?? 0x15171a, side * (x + .43), low - .85, h.zAt(t, low))); b.add('cloth', rod([side * (x + .43), low + 1.2, h.zAt(t, low)], [side * h.halfAt(t, y), y, h.zAt(t, y)], .02, 0xdcd6c6, .02, 4)); }
  return h;
}
