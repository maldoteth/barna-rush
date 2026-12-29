import { mirror, rod, box, put, cyl, torus } from '../../kit.js';
import { mix, sheet, pipe } from './lines.js';
import { lines, shell, deck, strake, inlay, both } from './hull.js';
import { house, lid, plan } from './house.js';
import { Boat, pad } from './boat.js';
import { edge, cleat, fender, ensign, hatch, windlass, anchor, outboard, raft, name, stations, WHITE, STEEL, TEAK } from './outfit.js';
import { rig, hood, bimini } from './rig.js';

/** A large steering wheel of a sailing yacht on its pedestal, facing the bow. */
export function helm(b, [x, y, z], r = .45) { b.near('chrome', () => put([put(torus(r, .014, STEEL), {}), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return rod([0, 0, -.04], [Math.cos(a) * r, Math.sin(a) * r, 0], .007, STEEL, .007, 3); })], { at: [x, y + r + .22, z], rot: [-.12, 0, 0] })); b.near('gel', () => [pad(.3, r + .5, .3, WHITE, x, y, z - .22, { soft: .07, taper: .2 })]); b.near('pane', () => put(box(.26, .2, .02, 0x0b0d0f), { at: [x, y + r + .52, z - .2], rot: [-.5, 0, 0] })); }
export function winch(b, [x, y, z], s = 1) { b.near('chrome', () => put([cyl(.055, .075, .09, STEEL, 10, 0, .045, 0), cyl(.075, .055, .07, STEEL, 10, 0, .125, 0)], { at: [x, y, z], scale: s })); }

/**
 * Sailing yachts with one mast. Heights above the water, bow at -L/2 less the anchor roller. See the model files for `s`.
 * The hull goes to the slot `s.hullSlot`: `gel` keeps it white and leaves the colour of the copy to the canvas.
 */
export function sloop(detail, s) {
  const b = new Boat(detail), L = s.length, B = s.beam, z0 = -L / 2 + (s.roller ?? .12), z1 = L / 2 - (s.platform ?? 0), white = s.white ?? WHITE;
  const h = lines({ z0, z1, beam: B, sheer: s.sheer, bow: s.bow, aft: s.aft, deck: { widest: .62, entry: 1.95, stern: .8, ...s.deckLine }, water: { widest: .62, entry: 1.5, stern: .74, ...s.waterLine }, narrow: s.narrow ?? .84, flare: s.flare || [[0, 1.05], [.5, .62], [1, .6]], depth: s.depth ?? .5, bilge: 2, stem: .03, stations: 36 }, b.far);
  shell(b, h, { side: s.side ?? 0xffffff, slot: s.hullSlot || 'gel', boot: s.boot || [.06, .14], bootHex: s.bootHex ?? 0x22334e, bottom: s.bottom ?? 0x23303c, transom: s.bulge ?? .06, transomHex: s.side });
  const sheer = h.sheerTrue, C = s.cockpit, floor = C.floor ?? sheer(.8) - .62;
  deck(b, h, { y: t => sheer(t) - .015, inset: .02, hole: [C.front, Math.min(C.back ?? z1, h.zAt(1, floor) - .1), C.half], slot: s.teak ? 'teak' : 'gel', hex: s.teak ? TEAK : 0xe9e8e2, camber: .05 });
  strake(b, h, { y: t => sheer(t) + .012, r: b.far ? .022 : s.toe ?? .02, slot: s.teak ? 'timber' : 'gel', hex: s.teak ? 0x9c6a38 : s.toeHex ?? 0xcfd2d2, sides: 5 });
  if (s.cove) strake(b, h, { t0: .04, t1: .97, y: t => sheer(t) - (s.cove.y ?? .16), r: [.006, s.cove.high ?? .045], slot: s.cove.slot || 'canvas', hex: s.cove.hex ?? 0xffffff });
  for (const w of s.windows || []) inlay(b, h, { off: .014, ...w });
  well(b, h, C, floor, z1, s, white);
  const R = s.roof, y0 = sheer(.5) - .06, low = { front: R.front, back: R.back, half: R.half, aft: R.aft ?? R.half * .96, nose: R.nose ?? (R.back - R.front) * .55, square: R.square ?? 1.9, corner: .06 }, high = { ...low, front: R.front + (R.rake ?? .55), half: R.half - .2, aft: (R.aft ?? R.half * .96) - .16, nose: (R.nose ?? (R.back - R.front) * .55) * .95 };
  const top = y0 + R.high, eye = R.window || [.22, .72]; house(b, { y0, y1: top, low, high, hex: R.hex ?? white, slot: R.slot || 'gel', bands: R.bands ? R.bands(y0) : [{ from: [[0, y0 + R.high * .8], [.12, y0 + R.high * .55], [.5, y0 + R.high * eye[0]]], to: [[0, y0 + R.high * .82], [.12, y0 + R.high * .74], [.5, y0 + R.high * eye[1]]], start: R.glassFrom ?? .16, end: R.glassTo ?? .84, posts: R.posts || [], post: .015, inset: .012, edge: 0x33373a }] });
  lid(b, plan(high), top, { hex: s.teakRoof ? TEAK : R.topHex ?? white, slot: s.teakRoof ? 'teak' : 'gel', camber: R.camber ?? .1 });
  for (const [x, z, w = .5] of s.hatches || []) hatch(b, [x, top + .06, z], w, w); for (const [x, z, w = .55] of s.foreHatches || []) hatch(b, [x, sheer(.1) + .02, z], w, w);
  b.near('gel', () => [pad(.72, .05, R.slide ?? .9, 0xdcdedc, 0, top + .07, R.back - .5, { soft: .02 })]); b.near('pane', () => put(box(.62, .55, .02, 0x14191d), { at: [0, top - .22, R.back + .012] }));
  b.near('chrome', () => mirror(pipe([[high.half * .72, top + .06, mix(R.front, R.back, .45)], [high.half * .74, top + .15, mix(R.front, R.back, .48)], [high.half * .8, top + .15, R.back - .5], [high.half * .8, top + .06, R.back - .4]], .013, STEEL, 5)));
  for (const r of [s.rig].flat()) rig(b, { foot: top + .06, ...r }); s.above?.(b, h, { top, floor, z1, white });
  if (s.hood) hood(b, { y: top - .1, half: R.half * .96, ...s.hood }); if (s.bimini) bimini(b, { foot: sheer(.85) + .2, ...s.bimini });
  const E = edge(h, .035, .985, t => sheer(t) + .02, .06, 30), at = t => { const y = sheer(t) + .02; return [Math.max(.05, h.halfAt(t, sheer(t)) - .06), y, h.zAt(t, y)]; };
  if (!b.far) {
    const bow = at(.012), side = at(.13), tip = [0, bow[1] + .64, z0 - .02 + (h.zAt(0, bow[1]) - z0)]; const loop = [[side[0], side[1], side[2]], [side[0] * .96, side[1] + .62, side[2] - .1], [bow[0] + .16, bow[1] + .66, bow[2] + .12]];
    b.add('chrome', both(pipe([...loop, [.1, tip[1], tip[2] + .02], [.0, tip[1], tip[2]]], .014, STEEL, 5)), both(rod([at(.05)[0], at(.05)[1], at(.05)[2]], [at(.05)[0], at(.05)[1] + .64, at(.05)[2]], .013, STEEL, .013, 5)));
    for (const k of [.3, .6]) b.add('chrome', both(pipe(E.filter((_, i) => i > 2).map(p => [p[0], p[1] + k, p[2]]), .005, 0xb9bec1, 3)));
    b.add('chrome', both(stations(E.slice(5, 24), s.posts ?? 1.9).map(p => pipe([p, [p[0], p[1] + .61, p[2]]], .012, STEEL, 5))));
    const A = [.84, .9, .96, .99].map(at); b.add('chrome', both(pipe([[A[0][0], A[0][1], A[0][2]], ...A.map(p => [p[0], p[1] + .64, p[2]]), [Math.max(.5, A[3][0] - .5), A[3][1] + .64, A[3][2] + .03], [Math.max(.5, A[3][0] - .5), A[3][1], A[3][2]]], .014, STEEL, 5)), both(rod(A[2], [A[2][0], A[2][1] + .64, A[2][2]], .013, STEEL, .013, 5)));
  } else b.add('gel', both(pipe([.02, .3, .7, .98].map(at).map(p => [p[0], p[1] + .6, p[2]]), .016, 0xb4b9bb, 3)));
  windlass(b, [0, sheer(.06), z0 + L * .075], .7); anchor(b, [0, h.sheer(0) + .03, h.zAt(0, h.sheer(0)) + .1], .9);
  for (const side of [-1, 1]) for (const t of [.09, .55, .95]) { const p = at(t); cleat(b, [side * (p[0] - .05), p[1] - .01, p[2]], 0, .9); }
  for (const side of [-1, 1]) for (const t of s.fenders || [.45, .62, .8]) { const p = at(t), low = Math.max(.35, p[1] - .75); fender(b, [side * p[0], p[1] + .3, p[2]], side * (h.halfAt(t, low) + .14), low, { r: .115, long: .56, hex: s.fenderHex ?? 0xf0efe9 }); }
  if (s.outboard) outboard(b, [at(.98)[0] - .25, at(.98)[1] + .62, at(.98)[2] + .05], .42, { tilt: 0 }); if (s.raft) raft(b, s.raft);
  b.near('gel', () => put(torus(.24, .06, 0xe9a01c), { at: [-at(.97)[0] + .1, at(.97)[1] + .42, at(.97)[2]], rot: [0, Math.PI / 2 - .3, 0], scale: [1, 1.15, 1] }));
  ensign(b, [at(.985)[0] - .3, sheer(1) + .1, z1 - .03], { kind: s.flag || 'spain', long: L > 13 ? .85 : .65, staff: 1.25, lean: .3 });
  if (s.name) { const y = s.nameAt?.[1] ?? sheer(1) - .35, lean = Math.atan((h.zAt(1, y + .15) - h.zAt(1, y - .15)) / .3); name(b, [s.nameAt?.[0] ?? 0, y - Math.sin(lean) * .05, h.zAt(1, y) + (s.bulge ?? .06) + .03], s.name, { w: Math.min(1.8, B * .42), h: .24, tilt: lean, sub: s.port ?? 'BARCELONA', colour: s.nameColour }); }
  return { ...b.done(), hull: h };
}

/** The cockpit: a well in the deck with benches, a table and one or two wheels. */
function well(b, h, C, floor, z1, s, white) {
  const sheer = h.sheerTrue, sole = Math.max(floor, .15), back = Math.min(C.back ?? z1, h.zAt(1, sole) - .1), w = C.half, y = z => sheer(h.tAt(z, sheer(.8)));
  b.add('teak', sheet([[[-w, sole, C.front], [w, sole, C.front]], [[-w, sole, back], [w, sole, back]]], TEAK, true));
  const zs = b.far ? [C.front, back] : [0, .33, .66, 1].map(u => mix(C.front, back, u)); b.add('gel', both(sheet([zs.map(z => [w, sole, z]), zs.map(z => [w, y(z) + .02, z])], white)), sheet([[[-w, sole, C.front], [w, sole, C.front]], [[-w, y(C.front), C.front], [w, y(C.front), C.front]]], white));
  b.add('gel', box(w * 2, y(back) + .015 - sole, .05, white, 0, (y(back) + .015 + sole) / 2, back));
  const bench = C.bench ?? [C.front, mix(C.front, back, .62)], seat = Math.min(sole + .44, y(bench[0]) - .12), deep = C.deep ?? .52;
  for (const side of [-1, 1]) { const long = bench[1] - bench[0], x = side * (w - deep / 2), m = (bench[0] + bench[1]) / 2; b.add('gel', box(deep, seat - sole, long, white, x, (seat + sole) / 2, m)); if (b.far) continue; b.add('teak', box(deep - .04, .015, long - .04, TEAK, x, seat + .008, m)); if (s.cushions) b.add('cloth', pad(deep - .06, .07, long * .96, s.cushions, x, seat + .015, m, { soft: .025 }));
    b.add('gel', put(pad(.3, .3, long + .7, white, 0, 0, 0, { soft: .09, taper: .12 }), { at: [side * (w + .17), y(m) - .05, m + .1] })); winch(b, [side * (w + .17), y(m) + .25, bench[1] - .3], 1.15); winch(b, [side * (w + .17), y(m) + .25, bench[1] + .12], .9); }
  if (C.table !== false && !b.far) { const m = mix(bench[0], bench[1], .5); b.add('timber', pad(.5, .05, (bench[1] - bench[0]) * .62, 0xa87443, 0, sole + .68, m, { soft: .015 })); b.add('gel', pad(.18, .66, (bench[1] - bench[0]) * .4, white, 0, sole, m, { soft: .05 })); }
  for (const x of C.wheels || [0]) helm(b, [x, sole, C.helm ?? mix(bench[1], back, .45)], C.wheel ?? .45);
}
