import { mirror, rod, box, cyl, ball, lathe } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { strake } from './hull.js';
import { Boat, pad, hoop } from './boat.js';
import { ensign } from './outfit.js';
import { measured, skin, stern, face, pane } from './club_hull.js';
import { winch, clutches, hank, spiral, wheel, pedestal, stanchion, fender, hatch, anchor, sprayhood, bimini, sailbag, LINES, STEEL, WHITE, TEAK, BLACK, set } from './club_gear.js';
import { letter, oddments } from './club_variety.js';

const DECK = 0xe6e4dc, both = g => mirror(g);

/**
 * A sailing yacht with one mast, drawn from the plans of its maker. Everything is in metres: x to starboard, y above the water, z aft; curves are [[z, value], ...].
 * hull, stripes, side: see measured() and skin(). roof, cockpit, rig: see roofOf(), wellOf(), standing(). `after(b, h, own)` adds what only this boat has.
 */
export function yacht(detail, s) {
  const b = new Boat(detail), few = b.few = s.length < 11.6, lite = b.lite = few && !b.close, h = measured({ stations: b.close ? 30 : lite ? 12 : 24, farStations: few ? 6 : 9, ...s.hull }, b.far), deckY = z => h.sheerZ(z) - (s.toe ?? .03), white = s.white ?? WHITE;
  skin(b, h, { stripes: s.stripes, side: s.side, slot: s.hullSlot, bottom: s.bottom, upper: s.upper });
  const aft = stern(b, h, { hex: s.sternHex ?? s.side ?? 0xf3f3f0, slot: s.sternSlot ?? s.hullSlot, ...s.stern });
  for (const w of s.windows || []) pane(b, h, w);
  if (s.cove && !(few && b.far)) strake(b, h, { t0: s.cove.t0 ?? .05, t1: s.cove.t1 ?? .97, y: t => h.sheerTrue(t) - s.cove.y, r: [.004, s.cove.high ?? .02], slot: 'gel', hex: s.cove.hex ?? 0x33383d });
  strake(b, h, { y: t => h.sheerTrue(t) + .004, r: b.far ? .03 : s.rail ?? .022, slot: s.railSlot ?? 'gel', hex: s.railHex ?? 0xdedfdc, sides: b.close ? 8 : lite ? 4 : 5, ...(b.far && { n: 5 }) });
  const roof = roofOf(b, s.roof, deckY, white), well = wellOf(b, h, s.cockpit, roof, deckY, white, s);
  decks(b, h, s, roof, well, deckY);
  rails(b, h, s, deckY);
  const rigged = standing(b, h, s, roof, deckY);
  fittings(b, h, { ...s, letters: s.letters?.map(c => c.stern === undefined ? c : astern(aft, c)) }, roof, well, deckY);
  s.after?.(b, h, { roof, well, deckY, rigged, aft, white });
  return { ...b.done(), hull: h };
}

/** Coachroof as one moulding. `base`, `top` half breadths at deck and roof, `high` height of the roof; `soft` radius of its shoulder, `camber` how much its middle is higher; glass { z0, z1, low, high [[z, y]], posts, hex } lies in its slanting sides. */
export function roofOf(b, R, deckY, white) {
  const base = curve(R.base), top = curve(R.top), high = curve(R.high), crown = curve(R.camber ?? .06), { front, back } = R;
  const shoulder = z => { const y0 = deckY(z) - .02, Y = high(z), r = Math.max(.004, Math.min(R.soft ?? .07, (Y - y0) * .6, top(z) * .5)); return { y0, Y, r, X: base(z), T: top(z) }; };
  const section = z => { const { y0, Y, r, X, T } = shoulder(z), k = b.far ? 1 : 4; return [[X, y0, z], [mix(X, T, .5), mix(y0, Y - r, .5), z], ...Array.from({ length: k + 1 }, (_, i) => { const a = i / k * Math.PI / 2; return [T - r * (1 - Math.cos(a)), Y - r * (1 - Math.sin(a)), z]; }), [(T - r) * .5, Y + crown(z) * .75, z], [0, Y + crown(z), z]]; };
  const n = b.far ? b.few ? 4 : 5 : b.close ? 26 : b.lite ? 9 : 16, zs = [...new Set([...Array.from({ length: n + 1 }, (_, i) => mix(front, back, (i / n) ** (R.crowd ?? 1.25))), ...(b.far ? [] : R.marks ?? [])])].sort((p, q) => p - q);
  face(b, R.slot || 'gel', zs.map(section), R.hex ?? white, [0, 1, 0], true);
  const side = (z, y, lift = 0) => { const { y0, Y, r, X, T } = shoulder(z), u = Math.min(1, (y - y0) / Math.max(.01, Y - r - y0)), l = Math.hypot(X - T, Y - r - y0) || 1; return [mix(X, T, u) + lift * (Y - r - y0) / l, y + lift * (X - T) / l, z]; };
  const at = (x, z, lift = 0) => { const { Y, r, T } = shoulder(z), u = Math.min(1, Math.abs(x) / Math.max(.01, T - r)); return [x, Y + crown(z) * (u < .5 ? 1 - u * .5 : 1.5 - u * 1.5) + lift, z]; };
  for (const g of R.glass || []) {
    const lo = curve(g.low), hi = curve(g.high), k = b.far ? 3 : Math.max(5, Math.round((g.z1 - g.z0) * 4)), lean = g.lean ?? 0, patch = (grow, lift, slot, hex) => { const row = up => Array.from({ length: k + 1 }, (_, i) => { const z = mix(g.z0 - grow, g.z1 + grow, i / k), y = up ? hi(z) + grow : lo(z) - grow; return side(z + (up ? lean : 0) * (1 - i / k * 2), y, lift); }); face(b, slot, [row(0), row(1)], hex, [1, .3, 0], true); };
    if (!b.far) patch(.014, .004, 'gel', g.edge ?? 0x2b2f33); patch(0, b.far ? .03 : .008, 'pane', g.hex ?? 0x161d23);
  }
  return { ...R, section, side, at, high, base, top };
}

/**
 * The cockpit as a moulded well open aft. `front` the bulkhead (leaning by `rake`), `back` end of the coamings; coaming: `out` half breadth of its foot, `edge` of its outer shoulder, `top` its height, `in` its inner edge;
 * `seat` height and `knee` half breadth between the seats; `sole`; `wide` half breadth of the helmsman's floor aft of the coamings, `end` where it stops; door { w, sill }, `ports` windows in the bulkhead [[x0, x1, y0, y1]].
 */
function wellOf(b, h, C, roof, deckY, white, s) {
  const inn = curve(C.in), edge = curve(C.edge), out = curve(C.out), top = curve(C.top), knee = curve(C.knee), seat = curve(C.seat), { front, back, sole } = C, end = C.end ?? h.zAt(1, sole) - .03, n = b.far ? 2 : b.lite ? 5 : 8, zs = Array.from({ length: n + 1 }, (_, i) => mix(front, back, i / n)), r = .05;
  const lip = z => [[out(z), deckY(z) - .02, z], [edge(z), top(z) - r, z], [edge(z) - r * .3, top(z) - r * .3, z], [edge(z) - r, top(z), z], [inn(z) + r * .6, top(z), z], [inn(z), top(z) - r * .6, z], [inn(z) - .05, seat(z), z]];
  face(b, 'gel', [roof.back, ...zs].map(lip), white, [0, 1, 0], true);
  const wood = C.teak === false ? ['gel', DECK] : ['teak', TEAK], slats = (rows, up = .012) => face(b, wood[0], rows.map(q => q.map(([x, y, z]) => [x, y + up, z])), wood[1], [0, 1, 0], true);
  face(b, 'gel', zs.map(z => [[inn(z) - .05, seat(z), z], [knee(z), seat(z), z], [knee(z), seat(z), z], [knee(z) - .02, sole, z]]), white, [-1, .6, 0], true);
  if (!b.far) slats(zs.filter(z => z > front + .04 && z < back - .04).map(z => [[inn(z) - .09, seat(z), z], [knee(z) + .03, seat(z), z]]));
  face(b, wood[0], [front, back].map(z => [[-inn(z) + .06, sole, z], [inn(z) - .06, sole, z]]), wood[1]);
  const wide = Math.min(C.wide ?? knee(back), h.edge(back) - .12), wide1 = Math.min(C.wideAft ?? wide, h.edge(end) - .1); if (end > back) { face(b, wood[0], [[[-wide, sole, back], [wide, sole, back]], [[-wide1, sole, end], [wide1, sole, end]]], wood[1]); face(b, 'gel', [[[wide, sole, back], [wide1, sole, end]], [[wide, deckY(back), back], [wide1, deckY(end), end]]], white, [-1, 0, 0], true); }
  face(b, 'gel', [[[Math.min(wide, knee(back)), sole, back], [edge(back), sole, back]], [[knee(back), seat(back), back], [out(back), Math.max(seat(back), deckY(back) - .02), back]], [[inn(back) - .05, seat(back) + .01, back], [out(back), deckY(back) - .01, back]], [[inn(back), top(back) - .02, back], [edge(back), top(back) - r, back]], [[inn(back) + .03, top(back), back], [edge(back) - r, top(back), back]]], white, [0, 0, 1], true);
  if (C.closed) { face(b, 'gel', [[[-wide1, sole, end], [wide1, sole, end]], [[-wide1, deckY(end), end], [wide1, deckY(end), end]]], white, [0, 0, -1]); }
  const rake = C.rake ?? .12, ceiling = x => { const S = roof.section(roof.back); for (let i = S.length - 1; i > 0; i--) if (x <= S[i - 1][0] && x >= S[i][0]) return mix(S[i][1], S[i - 1][1], (x - S[i][0]) / (S[i - 1][0] - S[i][0] || 1)); return S[0][1]; };
  const wallZ = y => front - rake * (y - sole) / (roof.high(roof.back) - sole), xs = [0, .3, knee(front) - .02, knee(front), inn(front) - .05, inn(front) + .02, edge(front) - .03, roof.top(roof.back), roof.base(roof.back)].sort((p, q) => p - q), floor = x => x < knee(front) - .001 ? sole : x < inn(front) - .04 ? seat(front) : top(front) - .06;
  face(b, 'gel', [xs.map(x => { const y = Math.min(floor(x), ceiling(x)); return [x, y, wallZ(y)]; }), xs.map(x => [x, ceiling(x), wallZ(ceiling(x))])], white, [0, 0, 1], true);
  if (rake) face(b, 'gel', [xs.map(x => [x, ceiling(x), roof.back]), xs.map(x => [x, ceiling(x), wallZ(ceiling(x))])], white, [0, 1, 0], true);
  const plate = (x0, x1, y0, y1, off, slot, hex) => face(b, slot, [[[x0, y0, wallZ(y0) + off], [x1, y0, wallZ(y0) + off]], [[x0, y1, wallZ(y1) + off], [x1, y1, wallZ(y1) + off]]], hex, [0, 0, 1]);
  const D = C.door ?? { w: .56, sill: .45 }, lid = ceiling(0) - .01; if (D.boards && !b.far) { const w0 = D.w / 2, w1 = w0 * .8, y0 = sole + D.sill, n = 6; for (let i = 0; i < n; i++) { const ya = mix(y0, lid - .02, i / n) + .004, yc = mix(y0, lid - .02, (i + 1) / n) - .004, wa = mix(w1, w0, i / n), wc = mix(w1, w0, (i + 1) / n); face(b, 'timber', [[[-wa, ya, wallZ(ya) + .02], [wa, ya, wallZ(ya) + .02]], [[-wc, yc, wallZ(yc) + .02], [wc, yc, wallZ(yc) + .02]]], i % 2 ? 0x6e4a2a : 0x7a5330, [0, 0, 1]); } } plate(-D.w / 2 - .035, D.w / 2 + .035, sole + D.sill - .03, lid, .006, 'gel', 0xd4d6d4); plate(-D.w / 2, D.w / 2, sole + D.sill, lid - .015, .012, 'pane', 0x1b2024);
  b.fine('gel', () => box(.05, .1, .015, BLACK, D.w * .28, mix(sole + D.sill, lid, .7), wallZ(mix(sole + D.sill, lid, .7)) + .022));
  for (const [x0, x1, y0, y1] of C.ports || []) for (const k of [-1, 1]) { const [p, q] = k > 0 ? [x0, x1] : [-x1, -x0]; plate(p - .015, q + .015, y0 - .015, y1 + .015, .005, 'gel', 0x2b2f33); plate(p, q, y0, y1, .01, 'pane', 0x161d23); }
  if (!b.far) for (const [x, y, w = .11] of C.dials || []) { const z = wallZ(y) + .012; b.add('gel', set(pad(w, w, .03, BLACK, 0, -w / 2, 0, { soft: .01 }), { at: [x, y, z] })); b.add('pane', box(w * .78, w * .6, .008, 0x2b3a3f, x, y + .008, z + .018)); }
  if (C.slide !== false) { const z0 = roof.back - (C.garage ?? 1.35), Y = z => roof.at(0, z)[1], w = D.w / 2 + .1; if (!b.far) face(b, 'gel', [z0, roof.back - .62].map(z => [[-w, Y(z) - .015, z], [-w + .015, Y(z) + .035, z], [w - .015, Y(z) + .035, z], [w, Y(z) - .015, z]]), white, [0, 1, 0]); face(b, 'pane', [roof.back - .66, roof.back - .01].map(z => [[-w + .04, Y(z) + .022, z], [w - .04, Y(z) + .022, z]]), 0x1b2024); b.near('gel', () => both(box(.03, .04, 1.32, 0xc9ccce, w - .01, Y(roof.back - .66) + .012, roof.back - .68))); b.fine('chrome', () => pipe([[-.12, Y(roof.back) + .03, roof.back - .06], [-.12, Y(roof.back) + .06, roof.back - .06], [.12, Y(roof.back) + .06, roof.back - .06], [.12, Y(roof.back) + .03, roof.back - .06]], .008, STEEL, 6)); }
  if (C.table) { const T = C.table, m = (T.z0 + T.z1) / 2, l = T.z1 - T.z0, y = sole + (T.h ?? .7); b.add(b.far ? 'gel' : 'timber', b.far ? box(T.w, .05, l, 0xb08a5c, 0, y, m) : [pad(T.w * .42, .035, l, 0xb98f5e, 0, y, m, { soft: .01 }), both(set(box(T.leaf ?? .3, .028, l * .96, 0xb98f5e), { at: [T.w * .23, y - (T.leaf ?? .3) / 2 + .02, m], rot: [0, 0, Math.PI / 2 + .04] }))]); if (!b.far) { b.add('gel', pad(T.w * .36, y - sole, l * .62, white, 0, sole, m, { soft: .05, taper: -.12 })); b.add('chrome', both(pipe([[T.w * .16, y + .03, T.z0 + .1], [T.w * .16, y + .1, T.z0 + .14], [T.w * .16, y + .1, T.z1 - .14], [T.w * .16, y + .03, T.z1 - .1]], .011, STEEL, b.close ? 7 : 4))); b.fine('timber', () => [-.28, .28].map(k => set(hoop(.045, .006, 0x6f4e2c, 14, 5), { at: [0, y + .036, m + l * k], rot: [Math.PI / 2, 0, 0] }))); } }
  for (const [x, z, R = .45, foot] of C.wheels || []) { const hub = (foot ?? sole) + (C.hub ?? .86); wheel(b, [x, hub, z], R, { cover: C.covers, ...C.wheel }); if (C.stand !== false) pedestal(b, [x, foot ?? sole, z - .28], hub - .02, { throttle: x > 0 ? 1 : 0, ...C.pod }); }
  if (s.cushions && !b.far) for (const side of [-1, 1]) for (const [a, c] of [[0, .5], [.5, 1]]) { const za = mix(front + .1, back - .12, a), zc = mix(front + .1, back - .12, c) - .02, m = (za + zc) / 2, w = inn(m) - knee(m) - .14; b.add('cloth', pad(w, .07, zc - za, s.cushions, side * (knee(m) + .04 + w / 2), seat(m) + .014, m, { soft: .025 })); }
  return { ...C, inn, edge, out, top, knee, seat, end, wide, wallZ, lip };
}

function decks(b, h, s, roof, well, deckY) {
  const { front, back } = roof, zb = h.zAt(0, h.sheerTrue(0)) + .02, ze = h.zAt(1, h.sheerTrue(1)), steps = (a, c, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, c, i / n)), edge = z => Math.max(.01, h.edge(z) - .012);
  const inner = z => z < well.front ? roof.base(z) - .03 : z <= well.back ? well.out(z) - .03 : mix(well.wide, Math.min(well.wideAft ?? well.wide, h.edge(well.end) - .1), (z - well.back) / (well.end - well.back)) - .004;
  const lay = (zs, a, c, slot, hex, up = 0) => face(b, slot, zs.map(z => [[a(z), deckY(z) + up, z], [c(z), deckY(z) + up, z]]), hex, [0, 1, 0], true), fore = steps(zb, front, b.far ? 3 : 10), side = steps(front, well.back, b.far ? 3 : 12);
  lay(fore, () => 0, edge, 'gel', DECK); lay(side, inner, edge, 'gel', DECK);
  if (ze > well.back + .05) lay([well.back, mix(well.back, well.end, .5), well.closed ? well.end : ze], inner, edge, 'gel', DECK);
  if (well.closed) lay(steps(well.end, ze, 3), () => 0, edge, 'gel', DECK);
  if (b.far) return;
  const m = .11; if (s.teakDeck) { const f = [...fore.filter(z => edge(z) > m + .12 && z < front - .1), front - .02], q = [front - .02, ...side.filter(z => z > front + .1)]; if (well.closed) lay(steps(well.end + .04, ze - .1, 3), () => 0, z => edge(z) - m, 'teak', TEAK, .008); lay(f, () => 0, z => edge(z) - m, 'teak', TEAK, .008); lay(q, z => inner(z) + .06, z => edge(z) - m, 'teak', TEAK, .008); }
  else if (!s.plainDeck) { const f = fore.filter(z => edge(z) > m + .12 && z < front - .03); lay(f, () => .012, z => edge(z) - m, 'gel', 0xd9d7ce, .005); for (const [a, c] of [[0, .36], [.37, .68], [.69, 1]]) lay(steps(mix(front, well.back, a), mix(front, well.back, c), 5), z => inner(z) + .07, z => Math.max(inner(z) + .08, edge(z) - m), 'gel', 0xd9d7ce, .005); }
  if (s.locker) { const [z0, z1] = s.locker, w = z => Math.max(.05, edge(z) - .16), L = [z0, mix(z0, z1, .5), z1]; lay(L, () => 0, w, s.teakDeck ? 'teak' : 'gel', s.teakDeck ? 0xa98a62 : DECK, .014); b.fine('gel', () => both([pipe(L.map(z => [w(z), deckY(z) + .016, z]), .004, 0x8a8d8c, 3), pipe([[0, deckY(z1) + .016, z1], [w(z1), deckY(z1) + .016, z1]], .004, 0x8a8d8c, 3)])); }
}

/** Pulpit, pushpit, stanchions, gates and two wires a side, at the places the drawings give. */
function rails(b, h, s, deckY) {
  const P = s.rails, at = (z, inset = .05) => [Math.max(.05, h.edge(z) - inset), deckY(z) + .02, z], H = P.h ?? .62, up = (p, k = 1, lean = .02) => [p[0] + lean * k, p[1] + H * k, p[2]], sides = b.lite ? 3 : b.few || !b.close ? 5 : 8, posts = P.posts.map(z => at(z)), A = at(P.pulpit[0]), F = at(P.pulpit[1], .04), Q = at(P.pushpit[0]);
  if (b.far) return b.add('gel', both(pipe([up(F, 1), up(A, 1), ...posts.map(p => up(p, 1)), up(Q, 1), up(at(P.pushpit[1]), 1)], .014, 0xaeb4b6, 3)), b.few ? null : both([A, ...posts, Q].map(p => rod(p, up(p), .02, 0xb9bec1, .02, 3))));
  const hoopOf = (a, f, r = .014) => pipe([a, up(a, .82), [mix(up(a)[0], up(f)[0], .1), up(a, 1.04)[1], mix(a[2], f[2], .1)], [mix(up(a)[0], up(f)[0], .88), up(f, 1.04)[1], mix(a[2], f[2], .88)], up(f, .85), f], r, STEEL, sides);
  b.add('chrome', both(hoopOf(A, F))); if (P.closed) { const top = up(F, 1.03), nose = [0, top[1], P.closed]; b.add('chrome', both(pipe([up(F, .97), [top[0] * .8, top[1], mix(F[2], P.closed, .55)], nose], .014, STEEL, sides)), both(pipe([up(A, .5, .03), up(F, .5, .03)], .011, STEEL, sides))); } else b.fine('chrome', () => both(pipe([up(A, .5, .03), up(F, .46, .03)], .01, STEEL, 6)));
  for (const p of posts) for (const k of [1, -1]) stanchion(b, [p[0] * k, p[1], p[2]], H);
  for (const z of P.gates || []) { const g = at(z - .16), q = at(z + .16); b.add('chrome', both(pipe([g, up(g, .93), up([mix(g[0], q[0], .2), g[1], z - .1], 1.06), up([mix(g[0], q[0], .8), q[1], z + .1], 1.06), up(q, .93), q], .0125, STEEL, sides))); }
  const E = at(P.pushpit[1], .06), inner = [P.inner ?? E[0] * .62, E[1] - (P.drop ?? 0), P.pushpit[1] + .02];
  for (const k of [1, .52]) b.add('chrome', both(pipe([up(Q, k), up([mix(Q[0], E[0], .9), E[1], mix(Q[2], E[2], .9)], k), up([E[0] - .06, E[1], E[2] + .01], k), up([inner[0], E[1], inner[2]], k, 0)], k === 1 ? .014 : .011, STEEL, sides)));
  b.add('chrome', both([rod(Q, up(Q), .014, STEEL, .014, sides), rod(E, up([E[0], E[1], E[2]]), .013, STEEL, .013, sides), rod(inner, [inner[0], E[1] + H, inner[2]], .014, STEEL, .014, sides)]));
  const run = [A, ...posts, ...(P.gates || []).map(z => at(z)), Q].sort((p, q) => p[2] - q[2]), wire = b.close ? .0035 : .005;
  for (const k of [.98, .5]) b.add('chrome', both(pipe(run.map(p => up(p, k)), wire, 0xb4babd, b.close ? 5 : 3)));
  b.fine('chrome', () => both([1, .5].flatMap(k => { const q = up(Q, k * .98), p = [q[0], q[1], q[2] - .16]; return rod(p, [q[0], q[1], q[2] - .03], .007, STEEL, .007, 6); })));
}

/**
 * Mast, boom, wires, furled genoa and the mainsail in its bag. rig: `z`, `top` heights as on the sail plan, `r` half breadth of the mast; `spreaders` [[y, half breadth, sweep]]; `chain` [x, y, z] of the outer shroud, `lower` of the inner ones;
 * `stem` [y, z] and `hang` height of the forestay; `aft` [x, y, z] of a split backstay; `boom` { from: [y, z], to: [y, z] }; `bag` size of the sail bag, or { bare: true } for a sail tied up on the boom.
 */
export function standing(b, h, s, roof, deckY) {
  const R = s.rig, foot = R.foot ?? roof.at(0, R.z)[1], tall = R.top - foot, rake = R.rake ?? .012, lean = y => R.z + (y - foot) * rake, hex = R.hex ?? 0xc9cdd0, r = R.r, k = b.far ? 1.9 : 1, sides = b.far ? 4 : b.close ? 18 : 10, taper = y => { const u = (y - foot) / tall; return u < .72 ? 1 : mix(1, .62, (u - .72) / .28); };
  const oval = (y, q = 1) => Array.from({ length: sides + 1 }, (_, i) => { const a = i / sides * Math.PI * 2; return [Math.cos(a) * r * .68 * k * q * taper(y), y, lean(y) + Math.sin(a) * r * 1.15 * k * q * taper(y)]; });
  b.add('gel', sheet([...(b.far ? [foot, R.top] : [foot, foot + tall * .72, foot + tall * .86, R.top]).map(y => oval(y)), oval(R.top + .005, .02)], hex, true, true));
  const gauge = s.length > 20 ? 2.4 : 1, wire = (p, q, w0 = .005, w = w0 * gauge) => b.add('chrome', rod(p, q, b.close ? w : w * 1.35, 0xa9afb2, b.close ? w : w * 1.35, b.close ? 6 : 3)), pair = (p, q, w) => { wire(p, q, w); wire([-p[0], p[1], p[2]], [-q[0], q[1], q[2]], w); }, on = (y, x = 0, z = 0) => [x, y, lean(y) + z];
  const tips = R.spreaders.map(([y, x, sweep]) => [x, y + x * .05, lean(y) + sweep]);
  for (const [i, t] of tips.entries()) b.add('gel', both(b.far ? rod(on(R.spreaders[i][0]), t, .045, hex, .04, 3) : sheet([0, 1].map(u => { const c = on(R.spreaders[i][0], r * .5).map((v, q) => mix(v, t[q], u)), w = mix(.085, .04, u); return Array.from({ length: 7 }, (_, j) => { const a = j / 6 * Math.PI * 2; return [c[0], c[1] + Math.sin(a) * .014, c[2] + Math.cos(a) * w]; }); }), hex, true, true)));
  const tack = [0, ...R.stem], head = on(R.hang, 0, -r * 1.1), along = u => tack.map((v, q) => mix(v, head[q], u)), fat = R.genoa ?? .075;
  if (!R.noGenoa) { const n = b.far ? 2 : b.close ? 24 : 12, width = u => fat * (b.far ? 1.7 : 1) * mix(.95, .45, u ** 1.4) * (u < .02 ? .5 : 1) * (1 + (b.far ? 0 : .05 * Math.sin(u * 47))); b.add(b.far ? 'gel' : 'cloth', pipe(Array.from({ length: n + 1 }, (_, i) => along(mix(.03, .955, i / n))), width, R.sail ?? 0xefece2, b.far ? 3 : b.close ? 12 : 7, true)); if (!b.far && R.strip !== null) b.add(R.stripSlot || 'canvas', helix(along, width, R.strip ?? 0xffffff, b.close ? b.few ? 54 : 90 : 44)); }
  if (b.far) { if (R.aft) b.add('gel', rod([0, R.aft[1], R.aft[2]], on(R.top - .05), .02, 0xa9afb2, .02, 3)); }
  else {
    wire(along(0), along(.03), .008); wire(along(.95), head, .006); const drum = along(.02); b.add('gel', set(lathe([[.03, -.06], [.1, -.055], [.1, -.045], [.045, -.035], [.045, .03], [.1, .04], [.1, .05], [.03, .07]], BLACK, b.close ? 18 : 9), { at: drum, rot: [Math.atan2(head[2] - tack[2], head[1] - tack[1]), 0, 0] }));
    const C = R.chain, L = R.lower ?? [C[0] - .06, C[1], C[2] + .02]; let last = C;
    for (const t of tips) { pair(last, t, .006); last = t; } pair(last, on(R.hang - .1, r * .4), .006); for (const [i, t] of tips.entries()) pair(i ? tips[i - 1] : L, on(R.spreaders[i][0] - .1, r * .5), .005);
    b.add('chrome', both([C, L].map(p => rod(p, [mix(p[0], tips[0][0], .045), mix(p[1], tips[0][1], .045), mix(p[2], tips[0][2], .045)], .014, STEEL, .011, b.close ? 7 : 4)))); b.fine('chrome', () => both(box(.012, .12, .1, STEEL, C[0], C[1], C[2])));
    if (R.aft) { const m = [0, mix(R.aft[1], R.top, .32), mix(R.aft[2], lean(R.top), .32)]; wire(m, on(R.top - .04, 0, r), .005); pair(R.aft, m, .005); b.fine('chrome', () => both(rod(R.aft, R.aft.map((v, i) => mix(v, m[i], .1)), .011, STEEL, .011, 6))); }
    b.add('gel', [rod(on(R.top, 0, -.1), on(R.top, 0, .28), .02, hex, .015, 4), rod(on(R.top), on(R.top + .42, .05), .004, BLACK, .004, 3), rod(on(R.top + .1, 0, -.1), on(R.top + .14, 0, -.52), .006, BLACK, .006, 3)]); b.add('gel', both(rod(on(R.top + .14, 0, -.5), on(R.top + .14, .1, -.62), .004, 0xb3242c, .004, 3))); b.add('glow', cyl(.032, .032, .06, 0xfff4dc, 7, ...on(R.top + .06, 0, .16)));
    b.add('gel', cyl(.03, .035, .08, 0xe9e9e4, 7, ...on(foot + tall * .6, 0, -r * 1.3))); b.fine('gel', () => [lathe([[r * 1.7, 0], [r * 1.75, .03], [r * 1.2, .07], [r * .9, .08]], 0x8f9598, 18, R.z * 0, foot - .01, R.z), box(.02, tall * .94, .012, 0x8a9094, 0, foot + tall * .5, lean(foot + tall * .5) + r * 1.16)]);
    for (const [i, x] of (b.close ? [-.7, -.45, .45, .7] : [-.7, .7]).entries()) b.add('cloth', rod([x * r, foot + .1, R.z - r * .6], [x * r * .6, R.top - .3, lean(R.top) - r * .3], b.close ? .0055 : .008, LINES[(i * 2 + (R.salt ?? 0)) % LINES.length], .004, 3));
  }
  const B = R.boom; if (!B) return { lean, foot };
  const [y0, z0] = B.from, [y1, z1] = B.to, on2 = (u, dy = 0, x = 0) => [x, mix(y0, y1, u) + dy, mix(z0, z1, u)], br = B.r ?? .075, spar = (n, q) => sheet([0, 1].map(u => Array.from({ length: n + 1 }, (_, j) => { const a = j / n * Math.PI * 2; return on2(u, Math.sin(a) * br * q, Math.cos(a) * br * .72 * q); })), hex, false, true);
  b.add('gel', spar(b.far ? 4 : b.close ? 14 : 8, b.far ? 1.3 : 1)); b.near('gel', () => pad(br * 1.4, br * 2, .03, BLACK, 0, y1 - br, z1, { soft: .01 }));
  if (R.bag !== null) sailbag(b, [y0 + br * .7, z0 + .06], [y1 + br * .7, z1 - (B.bare ?? .12)], { big: .3, hex: 0xffffff, ...R.bag });
  if (b.far) return { lean, foot };
  b.add('metal', box(.05, .09, .12, 0x9aa0a3, 0, y0, z0 - .04)); const vang = on2(.27, -br); b.add('gel', rod(on(foot + .12, 0, r), vang, .024, hex, .03, b.close ? 10 : 6)); b.fine('cloth', () => [-1, 1].map(q => rod(on(foot + .1, q * .03, r), [q * .03, vang[1] - .02, vang[2]], .004, LINES[q > 0 ? 1 : 0], .004, 4)));
  const jack = foot + tall * .5; if (!R.bag?.bare) for (const u of [.24, .52, .8]) pair(on2(u, (R.bag?.big ?? .3) * mix(1.2, .7, u) + br, (R.bag?.big ?? .3) * .42), on(jack, r * .5), .0028);
  for (const [x, y, z] of R.sheet || []) { const p = on2((z - z0) / (z1 - z0) + (R.sheetAt ?? 0), -br), q = [x, y, z], hexS = R.sheetHex ?? 0xe8e4d6; b.add('cloth', (b.close ? [-.02, .007, .034] : [0, .03]).map(d => rod([p[0] + d, p[1] - .06, p[2]], [q[0] + d, q[1] + .06, q[2]], .0055, hexS, .0055, b.close ? 5 : 3))); b.add('gel', [pad(.045, .09, .06, BLACK, p[0], p[1] - .11, p[2], { soft: .012 }), pad(.045, .09, .06, BLACK, q[0], q[1], q[2], { soft: .012 })]); }
  if (R.topping !== false) wire(on2(.98, br), on(R.top - .1, 0, r), .003);
  return { lean, foot };
}
function helix(along, width, hex, n) { return sheet(Array.from({ length: n + 1 }, (_, i) => { const u = i / n, c = along(mix(.035, .94, u)), a = u * n * .62, w = width(u) * 1.05; return [-.5, 0, .5].map(d => [c[0] + Math.cos(a + d) * w, c[1] + d * w * 2, c[2] + Math.sin(a + d) * w]); }), hex, true); }

function fittings(b, h, s, roof, well, deckY) {
  const edge = z => [h.edge(z) - .05, deckY(z) + .012, z];
  for (const [x, z, w, d, flush = true] of s.hatches || []) { const [, y] = roof.at(x, z); const slope = (roof.at(x, z + .1)[1] - roof.at(x, z - .1)[1]) / .2; hatch(b, [x, y - .004, z], w, d, { tilt: Math.atan(slope) * -1, flush, roll: x ? -Math.sign(x) * .035 : 0 }); }
  for (const [x, z, w, d, flush = true] of s.foreHatches || []) hatch(b, [x, deckY(z) + .006, z], w, d, { flush });
  for (const z of s.cleats || []) { const p = edge(z); if (!b.far) b.add('chrome', both(set([rod([0, .06, -.12], [0, .06, .12], .011, STEEL, .011, b.close ? 7 : 4), rod([0, 0, -.045], [0, .06, -.045], .012, STEEL, .011, 5), rod([0, 0, .045], [0, .06, .045], .012, STEEL, .011, 5)], { at: [p[0] - .05, p[1], z] }))); b.fine('chrome', () => both(box(.05, .006, .3, STEEL, p[0] + .035, p[1] + .012, z))); }
  for (const [x, z, k = 1, rope] of s.winches || []) for (const q of [-1, 1]) { const y = z < roof.back ? roof.at(x, z)[1] : well.top(z); winch(b, [q * x, y - .004, z], k, { rope, handle: q > 0, bright: s.bright }); }
  for (const [x, z, n = 4] of s.clutches || []) for (const q of [-1, 1]) { const y = roof.at(x, z)[1], M = s.rig.z + .35; clutches(b, [q * x, y - .004, z], n, { lead: [q * (s.lead ?? .5), roof.at(.5, M)[1] + .02, M] }); if (!b.far) { b.add('gel', pad(.16, .03, .07, BLACK, q * (s.lead ?? .5), roof.at(.5, M)[1], M, { soft: .01 })); b.fine('cloth', () => [0, 1, 2].map(i => rod([q * ((s.lead ?? .5) + (i - 1) * .034), roof.at(.5, M)[1] + .02, M], [q * (.05 + i * .02), roof.at(0, s.rig.z)[1] + .05, s.rig.z], .0055, LINES[i], .0055, 4))); } }
  for (const [x, z, long, hex = 0xe8e4d6] of s.hanks || []) { const y = z < roof.back ? roof.at(Math.abs(x), z)[1] + .13 : well.top(z) + .12; hank(b, [x, y, z + .07], hex, { long }); }
  for (const [x, z0, z1] of s.handrails || []) { const p = z => roof.at(x, z); b.near('chrome', () => both(pipe([[x, p(z0)[1], z0], [x, p(z0)[1] + .07, z0 + .06], [x, p((z0 + z1) / 2)[1] + .075, (z0 + z1) / 2], [x, p(z1)[1] + .07, z1 - .06], [x, p(z1)[1], z1]], .0115, STEEL, b.close ? 7 : 4))); }
  for (const [half, z] of s.jibTrack || []) b.near('gel', () => pipe(Array.from({ length: 7 }, (_, i) => { const x = mix(-half, half, i / 6); return [x, roof.at(x, z)[1] + .035, z + .04 * (1 - (x / half) ** 2)]; }), .016, BLACK, 4));
  for (const [x, z0, z1] of s.tracks || []) b.near('gel', () => both([pipe([z0, (z0 + z1) / 2, z1].map(z => { const p = roof.base(z) > x ? roof.side(z, deckY(z) + .3) : [x, deckY(z), z]; return [x, Math.max(p[1] * 0 + deckY(z) + .02, deckY(z) + .02), z]; }), .014, BLACK, 4), pad(.05, .06, .12, BLACK, x, deckY((z0 + z1) / 2) + .03, (z0 + z1) / 2, { soft: .015 })]));
  if (s.windlass) { const [x, z] = s.windlass, y = deckY(z) + .02; b.near('gel', () => pad(.2, .05, .26, 0x3a3f43, x, y, z, { soft: .02 })); b.near('chrome', () => lathe([[.075, .05], [.085, .09], [.06, .11], [.06, .13], [.08, .15], [.07, .18], [0, .185]], STEEL, b.close ? 18 : 9, x, y, z)); }
  if (s.anchor) anchor(b, s.anchor.at, s.anchor.s ?? 1);
  if (s.hood) sprayhood(b, { y: roof.at(0, roof.back)[1] - .03, half: roof.top(roof.back) - .12, ...s.hood });
  if (s.awning) bimini(b, { foot: deckY(s.awning.z1) + .1, ...s.awning });
  for (const [z, side = 0, low, own = {}] of s.fenders || []) for (const q of side ? [side] : [-1, 1]) { const p = edge(z), y = low ?? .62, t = h.tAt(z, y), r = own.r ?? .11; fender(b, [q * (p[0] + .04), p[1] + .3, z], q * (h.halfAt(t, y) + r + .015), y, { hex: 0xf0efe9, ...s.fender, ...own, r }); }
  if (s.flag) ensign(b, s.flag.at, { kind: 'spain', long: .62, staff: 1.15, lean: .28, ...s.flag });
  if (s.letters) letter(b, s.letters.map(c => c.side ? { ...onSide(h, c.z, c.y, c.side), w: c.w, number: c.number } : c), s.ink);
  if (s.dice && !b.far) oddments(b, s.dice(b, h, { roof, well, deckY, edge }));
  if (s.spirals) for (const [x, z, hex, r] of s.spirals) spiral(b, [x, deckY(z) + .012, z], hex, r);
}

/** A card of letters on the transom at the height `stern`, lying in its slope. */
function astern(aft, c) { const x = c.x ?? 0, p = aft(x, c.stern - .05), q = aft(x, c.stern + .05), slope = (q[2] - p[2]) / .1, l = Math.hypot(1, slope), m = aft(x, c.stern); return { ...c, at: [x, m[1] - slope / l * .014, m[2] + .014 / l], tilt: Math.atan(slope) }; }

/** A place on the topsides for a card of letters: where, and how it is turned. */
/** Net against children and dogs falling through, laced between toe rail and upper wire from z0 to z1. */
export function netting(b, { edge, h = .6 }, z0, z1) {
  if (b.far) return; const gap = b.close ? .2 : .34, n = Math.round((z1 - z0) / gap), p = (i, k) => { const z = mix(z0, z1, Math.max(0, Math.min(1, i / n))), q = edge(z); return [q[0] + .02 * k, q[1] + .03 + (h - .04) * k, z]; }, lean = Math.round(h / gap * .75);
  const cord = []; for (let i = -lean; i <= n; i++) for (const s of [1, -1]) { const a = Math.max(0, i), c = Math.min(n, i + lean), ka = (a - i) / lean, kc = (c - i) / lean; cord.push(rod(p(a, s > 0 ? ka : 1 - ka), p(c, s > 0 ? kc : 1 - kc), .0028, 0xe9e8e2, .0028, 3)); }
  b.add('cloth', both(cord));
}

export function onSide(h, z, y, side) { const t = h.tAt(z, y), p = h.at(t, y), o = h.out(t, y); return { at: [side * (p[0] + o[0] * .012), p[1] + o[1] * .012, p[2] + o[2] * .012], turn: side * Math.atan2(o[0], o[2]), tilt: -Math.asin(Math.max(-1, Math.min(1, o[1]))) }; }
