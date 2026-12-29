import { rod, box, put } from '../../kit.js';
import { mix } from './lines.js';
import { lines, shell, deck, bulwark, strake, inlay } from './hull.js';
import { house, slab, lid, plan, parapet, fin, within } from './house.js';
import { Boat, pad } from './boat.js';
import { rail, edge, cleat, fender, sofa, sunpad, table, stairs, ensign, dome, scanner, aerial, horn, searchlight, anchorlight, strip, hatch, windlass, anchor, wheel, helmseat, name, WHITE, CREAM, TEAK } from './outfit.js';


/**
 * Motor yachts of about 12 to 25 m: a planing hull with a deckhouse, and above it a flybridge or a hardtop.
 * All heights are above the water, all places in z with the bow at -L/2. See the model files for examples of `s`.
 */
export function cruiser(detail, s) {
  const b = new Boat(detail), L = s.length, B = s.beam, zb = -L / 2, P = s.platform, z1 = L / 2 - P.long, white = s.white ?? WHITE, glass = s.glass ?? 0x14191d;
  const h = lines({ z0: zb, z1, beam: B, sheer: s.sheer, bow: s.bow, aft: s.aft, deck: { widest: .56, entry: 2.35, stern: .93, ...s.deckLine }, water: { widest: .72, entry: 1.55, stern: .95, ...s.waterLine }, narrow: s.narrow ?? .88, flare: s.flare || [[0, 1.7], [.35, 1.2], [.7, .8]], depth: .55, bilge: 1.15, stem: .035, knuckle: s.knuckle, stations: 40 }, b.far);
  shell(b, h, { side: s.side ?? 0xffffff, slot: s.hullSlot || 'hull', boot: s.boot || [.08, .2], bootHex: s.bootHex ?? 0x20262c, bottom: s.bottom ?? 0x20303f, transom: .12, transomHex: s.transomHex, transomSlot: s.transomSlot });
  const dk = s.deckAt, D = t => dk.fore ? mix(dk.aft, h.sheerTrue(t) - (dk.step ?? .12), t < dk.break ? 1 : Math.max(0, 1 - (t - dk.break) / .04)) : h.sheerTrue(t) - (dk.step ?? .12);
  deck(b, h, { t1: dk.break ?? 1, y: t => h.sheerTrue(t) - (dk.step ?? .12), slot: s.foredeckTeak ? 'teak' : 'gel', hex: s.foredeckTeak ? TEAK : 0xe7e6e0, inset: .05 });
  if (dk.break) deck(b, h, { t0: dk.break, y: dk.aft, inset: .06, edge: .12 });
  bulwark(b, h, { t1: 1, y: t => t < (dk.break ?? 1) ? h.sheerTrue(t) - (dk.step ?? .12) - .02 : dk.aft, hex: white, cap: s.cap || 'gel', capHex: s.capHex ?? white, capWide: .02, capHigh: .03 });
  strake(b, h, { y: t => h.sheerTrue(t) - (s.rub ?? .1), r: b.far ? .03 : .024 });
  if (!b.far) for (const y of s.sprays || [.42]) strake(b, h, { t0: .12, t1: .97, y: t => y + (1 - t) ** 3 * .9, r: [.05, .06], slot: s.hullSlot || 'hull', hex: s.side ?? 0xffffff });
  for (const w of s.windows || []) inlay(b, h, { hex: glass, ...w });
  const half = h.halfAt(1, .5) * (P.wide ?? .97), py = P.y ?? .42;
  slab(b, { front: z1 - .3, back: L / 2, half, aft: half * .94, nose: .02, square: 40, corner: Math.min(.5, P.long * .4) }, py, { thick: P.thick ?? .24, soft: .06, hex: P.hex ?? white, under: 0x8f9396, top: { margin: .07 } });
  const drop = dk.aft - py; for (const side of P.stairs ?? [-1, 1]) stairs(b, [side * (half - .45), py, z1 + .1 + Math.min(1.0, P.long - .35)], .62, Math.min(1.0, P.long - .35), drop, { n: Math.max(3, Math.round(drop / .24)), hex: white });
  b.near(P.doorHex ? 'gel' : s.hullSlot || 'hull', () => { const y0 = py + .1, y1 = dk.aft + .32, w = half - .86; return [put(pad(w * 2, y1 - y0, .16, P.doorHex ?? s.side ?? 0xffffff, 0, 0, 0, { soft: .05 }), { at: [0, y0, z1 + .16], rot: [0, 0, 0] })]; });
  if (P.underglow !== false) strip(b, [[-half * .8, py - .1, L / 2 + .012], [half * .8, py - .1, L / 2 + .012]], .012, 0x8fd8e6, false);
  const H = s.house, low = within(h, { front: H.front, back: H.back, half: H.half, aft: H.aftHalf ?? H.half, nose: H.nose ?? H.half * 1.1, square: H.square ?? 2.5, corner: .12 }, H.y0), high = { ...low, front: H.front + H.rake, half: low.half - (H.tumble ?? .22), aft: low.aft - (H.tumble ?? .22), nose: low.nose * .92, back: H.back + (H.backRake ?? 0) };
  house(b, { y0: H.y0, y1: H.y1, low, high, hex: H.hex ?? white, bands: H.bands || [{ from: [[0, H.sill], [.34, H.sill], [.9, H.sillAft ?? H.sill]], to: H.head ?? H.y1 - .12, start: 0, end: .9, posts: H.posts || [.34, .56], post: H.post ?? .012, hex: glass }] });
  b.near('pane', () => put(box((H.aftHalf ?? H.half) * 1.5, H.y1 - dk.aft - .25, .03, glass), { at: [0, (H.y1 + dk.aft) / 2 - .06, H.back + .02 + (H.backRake ?? 0) * .5] }));
  if (s.trunk) { const y0 = Math.max(s.trunk.y0, D(h.tAt(s.trunk.back, 2)) - .12), T = { ...within(h, { square: 2.2, corner: .05, ...s.trunk }, y0), y0 }; house(b, { y0: T.y0, y1: T.y1, low: { front: T.front, back: T.back, half: T.half, nose: T.nose ?? T.half, square: 2.2, corner: .05 }, high: { front: T.front + .35, back: T.back, half: T.half - .18, nose: (T.nose ?? T.half) * .95, square: 2.2, corner: .05 }, hex: white }); lid(b, plan({ front: T.front + .35, back: T.back, half: T.half - .18, nose: (T.nose ?? T.half) * .95, square: 2.2, corner: .05 }), T.y1, { hex: white, camber: .06 }); if (T.pad) sunpad(b, [0, T.y1 + .02, T.pad[0]], T.pad[1], T.pad[2], { hex: s.cushion ?? CREAM, high: .16 }); if (T.seat) sofa(b, [0, T.y1 - .15, T.seat], T.half * 1.5, .7, { turn: Math.PI, hex: s.cushion ?? CREAM }); for (const [x, z] of T.hatches || []) hatch(b, [x, T.y1 + .03, z], .5, .5); }
  s.above?.(b, h, { white, glass, D, half, py, z1 });
  if (s.rail) { const r = s.rail; rail(b, edge(h, r.from ?? .01, r.to, t => h.sheer(t) + .02, .07, 18), { h: r.high ?? .62, gap: 1.15, wires: 1, lean: r.lean ?? .06 }); }
  windlass(b, [0, D(.07) + .02, zb + L * .075], .8); anchor(b, [0, h.sheer(0) - .1, zb + .05], 1.1);
  for (const side of [-1, 1]) for (const t of [.12, .52, .955]) { const y = h.sheer(t) + .03; cleat(b, [side * (h.halfAt(t, h.sheer(t)) - .06), y, h.zAt(t, y)], 0, 1.2); }
  for (const side of [-1, 1]) for (const t of s.fenders || [.42, .6, .8]) { const y = h.sheer(t), low = Math.min(y - .75, .85); fender(b, [side * h.halfAt(t, y), y + .05, h.zAt(t, y)], side * (h.halfAt(t, low) + .16), low, { r: .15, long: .72, hex: s.fenderHex ?? 0x1f2a3a }); }
  ensign(b, [s.flagAt ?? half * .62, dk.aft + .55, z1 + .02], { kind: s.flag || 'spain', long: L > 19 ? 1.1 : .85, staff: L > 19 ? 1.5 : 1.2 });
  if (s.name) name(b, [0, mix(py, dk.aft, .62), z1 + .26], s.name, { w: Math.min(2.2, half), h: .3, sub: s.port ?? 'BARCELONA', colour: s.nameColour });
  return { ...b.done(), hull: h };
}

/** A flybridge over the saloon: slab, coaming with a low windscreen, helm, seats, and a hardtop on raked fins when `top` is given. */
export function flybridge(b, f, { white, cushion = CREAM, glass = 0x14191d }) {
  const shape = { front: f.front, back: f.back, half: f.half, aft: f.aft ?? f.half * .94, nose: f.nose ?? f.half * 1.25, square: 2.4, corner: .35 };
  slab(b, shape, f.y, { thick: f.thick ?? .2, hex: white, top: { margin: .14, slot: 'teak' }, lights: 1.3 });
  parapet(b, { ...shape, front: f.front + .08, half: shape.half - .05, aft: shape.aft - .05 }, f.y - .02, f.coaming || [[0, .5], [.34, .66], [.62, .6], [.8, .16], [.92, .12]], { end: f.open ?? .9, lean: .12, hex: white, inside: 0xe8e6df, glass: { to: .42, high: f.screen ?? .34, rake: 1.1 } });
  const railFrom = f.railFrom ?? .62, p = plan({ ...shape, half: shape.half - .1, aft: shape.aft - .1, back: shape.back - .1 });
  rail(b, Array.from({ length: 13 }, (_, i) => { const v = mix(railFrom, 1, i / 12), [x, z] = p(v); return [x, f.y, z]; }), { h: .92, gap: .95, wires: 2 });
  const z = f.helm ?? f.front + shape.nose * .75; b.near('gel', () => [pad(1.5, .85, .7, white, f.helmX ?? .5, f.y, z, { soft: .1, taper: .1 })]); b.near('pane', () => put(box(1.1, .02, .4, 0x0b0d0f), { at: [f.helmX ?? .5, f.y + .87, z], rot: [.35, 0, 0] })); wheel(b, [f.helmX ?? .5, f.y + .88, z + .4], .2); helmseat(b, [(f.helmX ?? .5) - .32, f.y, z + 1.05], cushion); helmseat(b, [(f.helmX ?? .5) + .32, f.y, z + 1.05], cushion);
  const m = f.seats ?? z + 2.6, w = shape.half - .35; if (!b.far) { sofa(b, [-w + .38, f.y, m], 2.0, .72, { turn: -Math.PI / 2, hex: cushion }); sofa(b, [-w + 1.25, f.y, m + 1.15], 1.7, .72, { hex: cushion }); table(b, [-w + 1.25, f.y, m], .8, 1.3); b.near('gel', () => pad(.65, .92, 1.7, white, w - .35, f.y, m, { soft: .06 })); sunpad(b, [-w + 1.2, f.y, z + .4], 1.6, 1.3, { hex: cushion, high: .5 }); }
  if (f.lounge) sunpad(b, [0, f.y, f.back - 1.2], shape.aft * 1.1, 1.5, { hex: cushion });
  const T = f.top; if (T) {
    slab(b, { front: T.front, back: T.back, half: T.half, aft: T.aft ?? T.half * .95, nose: T.nose ?? T.half * .8, square: 3, corner: .4 }, T.y, { thick: .13, soft: .055, hex: T.hex ?? white, camber: .06, lights: 1.1 });
    if (T.roof) lid(b, { front: T.front + .7, back: T.back - 1, half: T.half - .45, nose: .4, square: 6, corner: .2 }, T.y + .06, { slot: 'pane', hex: 0x0b0d0f });
    for (const [z0, zt, w] of T.fins) fin(b, [[z0, f.y], [z0 + w, f.y], [zt + w * .8, T.y - .1], [zt, T.y - .1]], shape.half - .16, { thick: .09, hex: T.finHex ?? white, lean: (shape.half - .16 - T.half + .1) / (T.y - f.y), foot: f.y });
    mast(b, [0, T.y + .05, T.mast ?? mix(T.front, T.back, .62)], T.gear || {});
  }
}

/** The short mast on a hardtop: radar, domes, aerials, lights. */
export function mast(b, [x, y, z], { high = .7, radar = 1.3, domes = [[-.75, .1, .26], [.75, .1, .26]], aerials = [[-1, .3, 2.2], [1, .3, 2.2]], hex = WHITE } = {}) {
  fin(b, [[z - .25, y - .06], [z + .45, y - .06], [z + .5, y + high], [z + .18, y + high]], .16, { thick: .06, hex }); b.add('gel', box(.62, .05, .5, hex, x, y + high, z + .3));
  if (radar) scanner(b, [x, y + high + .02, z + .28], radar); for (const [dx, dz, r] of domes) dome(b, [x + dx, y - .04, z + dz], r); for (const [dx, dz, l] of aerials) aerial(b, [x + dx, y - .04, z + dz], l, l * .12);
  b.add('gel', rod([x, y + high, z + .52], [x, y + high + 1.0, z + .56], b.far ? .03 : .016, hex, .016, 4)); anchorlight(b, [x, y + high + 1.04, z + .56]); horn(b, [x - .3, y + .06, z - .5]); searchlight(b, [x + .35, y, z - .5]);
}
