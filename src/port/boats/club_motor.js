import { THREE, mirror, rod, box, cyl, lathe } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { strake } from './hull.js';
import { Boat, pad, hoop } from './boat.js';
import { house } from './house.js';
import { face } from './club_hull.js';
import { onSide } from './club_sail.js';
import { fender, set, STEEL, WHITE, TEAK, BLACK } from './club_gear.js';

/** A line along the topsides through [[z, y], ...]: `size` [out, high] in metres. */
export function stripe(b, h, points, hex, size = [.006, .03], slot = 'gel') {
  const Y = curve(points), a = h.tAt(points[0][0], points[0][1]), c = h.tAt(points.at(-1)[0], points.at(-1)[1]);
  strake(b, h, { t0: a, t1: c, y: t => Y(h.zAt(t, Y(mix(h.zAt(0, points[0][1]), h.zAt(1, points.at(-1)[1]), t)))), r: size, slot, hex });
}

/**
 * An open well inside the gunwales from z0 to z1: `half` its half breadth [[z, x]], `floor` its height; the gunwale lies between it and the edge of the hull at the height of the sheer.
 * `front`, `back` close it with a wall up to that height; `wood` lays teak.
 */
export function openWell(b, h, { z0, z1, half, floor, front, back, wood = false, hex = WHITE, floorHex = 0xdcdad2, lip = .03 }) {
  const w = curve(half), zs = [z0, ...h.stations.map(t => h.zAt(t, h.sheer(t))).filter(z => z > z0 + .02 && z < z1 - .02), z1], top = z => h.sheerZ(z), low = z => Math.min(w(z), h.halfAt(h.tAt(z, floor), floor) - .04);
  face(b, 'gel', zs.map(z => [[low(z), floor, z], [w(z), top(z) - lip, z], [w(z) + lip, top(z), z], [Math.max(w(z) + lip, h.edge(z)), top(z), z]]), hex, [-.3, 1, 0], true);
  face(b, wood ? 'teak' : 'gel', zs.map(z => [[-low(z), floor, z], [low(z), floor, z]]), wood ? TEAK : floorHex);
  for (const [z, y, look] of [[z0, front, 1], [z1, back, -1]]) if (y) face(b, 'gel', [[[-low(z), floor, z], [low(z), floor, z]], [[-w(z), y, z], [w(z), y, z]]], hex, [0, 0, look]);
}

/** A foredeck or side deck from z0 to z1 at the height of the sheer, less `inner` half breadth in the middle. */
export function deckBand(b, h, z0, z1, { inner = 0, hex = 0xe6e4dc, slot = 'gel', up = 0, inset = .01 } = {}) {
  const w = curve(inner), ends = [z0, z1], own = h.stations.map(t => h.zAt(t, h.sheer(t))).filter(z => z > z0 + .02 && z < z1 - .02); face(b, slot, [ends[0], ...own, ends[1]].map(z => { const x = Math.max(.01, h.edge(z) - inset); return [[Math.min(w(z), x), h.sheerZ(z) + up, z], [x, h.sheerZ(z) + up, z]]; }), hex, [0, 1, 0], true);
}

/** A bow rail: from z0 (forward, closed round the stem at `nose`) to z1 where it comes down; `high` [[z, height]] above the deck, `posts` z of its stanchions, `wires` rails between. */
export function bowRail(b, h, { nose, z0, z1, high, posts, wires = 1, inset = .07, r = .0135, out = .03 }) {
  const H = curve(high), at = (z, k = 1) => [Math.max(.02, h.edge(z) - inset + out * k), h.sheerZ(z) + H(z) * k, z], n = b.far ? 3 : 10, zs = Array.from({ length: n + 1 }, (_, i) => mix(z0, z1, i / n)), sides = b.close ? 8 : 4;
  const line = k => [...(nose === undefined ? [] : [[0, h.sheerZ(nose) + H(nose) * k, nose], [at(z0, k)[0] * .62, h.sheerZ(z0) + H(z0) * k, mix(nose, z0, .3)]]), ...zs.map(z => at(z, k))];
  if (b.far) return b.add('gel', mirror(pipe(line(1), .018, 0xb9bec1, 3)));
  b.add('chrome', mirror(pipe([...line(1), at(z1, 0)], r, STEEL, sides)), mirror(posts.map(z => rod(at(z, 0), at(z), r * .9, STEEL, r * .9, sides)))); for (let i = 1; i <= wires; i++) b.add('chrome', mirror(pipe(line(i / (wires + 1)), r * .7, STEEL, b.close ? 6 : 3)));
  b.fine('chrome', () => mirror(posts.map(z => { const p = at(z, 0); return cyl(.028, .032, .012, STEEL, 10, p[0], p[1] + .006, p[2]); })));
}

/** A small steering wheel, `lean` tilted towards the helmsman. */
export function helm(b, [x, y, z], r = .19, lean = .5) {
  if (b.far) return; const place = { at: [x, y, z], rot: [-lean, 0, 0] };
  b.add('leather', set(hoop(r, .015, BLACK, b.close ? 26 : 12, b.close ? 7 : 4), place)); b.add('chrome', set([...[.52, 2.62, 4.71].map(a => rod([0, 0, -.04], [Math.cos(a) * r, Math.sin(a) * r, 0], .011, STEEL, .009, 4)), cyl(.03, .035, .05, BLACK, 7, 0, 0, -.03, Math.PI / 2)], place));
}

/** A helmsman's bucket seat on its foot, facing the bow. */
export function bucket(b, [x, y, z], hex = 0x55585b, { high = .52, w = .5, accent } = {}) {
  if (b.far) return b.add('gel', box(w, .55, .5, hex, x, y + high + .15, z)); b.add('gel', cyl(.05, .09, high, WHITE, b.close ? 12 : 6, x, y + high / 2, z));
  b.add('leather', [pad(w, .13, .48, hex, x, y + high, z, { soft: .045 }), set(pad(w * .92, .56, .11, hex, 0, 0, 0, { soft: .045, taper: .14 }), { at: [x, y + high + .08, z + .22], rot: [.16, 0, 0] })]); b.fine('leather', () => [mirror(pad(.09, .1, .4, accent ?? hex, w * .44, 0, 0, { soft: .035 })).map(g => set(g, { at: [x, y + high + .1, z] })), set(pad(w * .5, .34, .03, accent ?? 0x8d9092, 0, 0, 0, { soft: .012 }), { at: [x, y + high + .22, z + .165], rot: [.16, 0, 0] })].flat(2));
}

/** A row of cushions with a back, simple and cheap: from [x, y, z] in the middle, `w` wide, `d` deep, facing -z before `turn`. */
export function bench(b, [x, y, z], w, d, { hex = 0xc9c4b8, turn = 0, back = .34, base = .3, baseHex = WHITE, parts = Math.max(1, Math.round(w / .75)) } = {}) {
  if (b.far) return b.add('gel', set(box(w, base + .12 + back * .5, d, hex, 0, (base + .12 + back * .5) / 2, 0), { at: [x, y, z], rot: [0, turn, 0] })); const P = [], place = { at: [x, y, z], rot: [0, turn, 0] };
  if (base) b.add('gel', set(box(w, base, d - .03, baseHex, 0, base / 2, .01), place)); const n = b.close ? parts : 1;
  for (let i = 0; i < n; i++) { const c = (i - (n - 1) / 2) * w / n; P.push(pad(w / n - .012, .12, d - (back ? .1 : 0), hex, c, base, back ? -.05 : 0, { soft: .035 })); if (back) P.push(set(pad(w / n - .012, back, .11, hex, 0, 0, 0, { soft: .04 }), { at: [c, base + .06, d / 2 - .07], rot: [.12, 0, 0] })); } b.add('cloth', set(P, place));
}

/** A curved windscreen: `v` runs -1..1 round the front. `foot` and `top` are functions of v giving [x, y, z]. */
export function screen(b, foot, top, { slot = 'pane', hex = 0x1a2126, rim = BLACK, r = .012, n = b.far ? 4 : b.close ? 18 : 9 } = {}) {
  const V = Array.from({ length: n + 1 }, (_, i) => i / n * 2 - 1), lo = V.map(foot), hi = V.map(top); b.add(slot, sheet([lo, hi], hex, true), sheet([lo, hi], hex)); if (b.far) return;
  b.add('gel', pipe(hi, r, rim, b.close ? 6 : 3)); b.fine('gel', () => [rod(lo[0], hi[0], r, rim, r, 6), rod(lo.at(-1), hi.at(-1), r, rim, r, 6)]);
}

/** A cleat on the gunwale at each z, both sides. */
export function cleats(b, h, places, inset = .08) { if (b.far) return; const n = b.close ? 6 : 3; for (const z of places) b.add('chrome', mirror(set([rod([0, .045, -.1], [0, .045, .1], .011, STEEL, .011, n), rod([0, 0, -.04], [0, .045, -.04], .011, STEEL, .011, n), rod([0, 0, .04], [0, .045, .04], .011, STEEL, .011, n)], { at: [h.edge(z) - inset, h.sheerZ(z) + .005, z] }))); }

export function fenders(b, h, places, low, { r = .1, long = .5, hex = 0xf0efe9, sock, inset = .05 } = {}) { for (const z of places) for (const q of [-1, 1]) { const t = h.tAt(z, low); fender(b, [q * (h.edge(z) - inset), h.sheerZ(z) + .05, z], q * (h.halfAt(t, low) + r + .02), low, { r, long, hex, sock }); } }

/** Cards of letters for both sides of the bow. */
export const numbers = (h, z, y, w = .5) => [1, -1].map(s => ({ ...onSide(h, z, y, s), w, number: true }));

/** Winter cover of a small open boat: laced at the gunwales, held up by `ridge` [[z, y]] in the middle, from z0 to z1; `full` above 2 squares its shoulders. Shapes for oddments(). */
export function winterCover(b, h, z0, z1, ridge, hex = 0x27406b, { over = .03, hang = .1, width, full = 1.7 } = {}) {
  const Y = curve(ridge), n = b.close ? 18 : 9, m = b.close ? 14 : 8, W = width ? curve(width) : z => h.edge(z) + over;
  const rows = Array.from({ length: n + 1 }, (_, i) => { const z = mix(z0, z1, i / n), w = W(z), g = h.sheerZ(z) + .02, rise = Y(z) - g, sag = Math.sin(i * 2.4) * .015; return [[-w, g - hang, z], ...Array.from({ length: m + 1 }, (_, j) => { const u = j / m * 2 - 1; return [u * w, g + rise * Math.max(0, 1 - Math.abs(u) ** full) + sag * (1 - u * u), z]; }), [w, g - hang, z]]; });
  const flat = [z0, z1].map((z, k) => { const r = rows[k ? n : 0]; return r.map(([x, , q]) => [x, h.sheerZ(z) - hang, q + (k ? .03 : -.03)]); }), all = [flat[0], ...rows, flat[1]];
  return [sheet(all, hex, true), ...(b.close ? [1, -1].map(s => pipe(rows.map(r => { const p = s > 0 ? r.at(-1) : r[0]; return [p[0], p[1] + .015, p[2]]; }), .006, 0xe8e4d6, 4)) : [])];
}

/** A round drinks table on one leg, or a square one with `d`. */
export function stand(b, [x, y, z], w = .7, d, hex = 0xf0efe9) { if (b.far) return; b.add('gel', d ? pad(w, .03, d, hex, x, y + .66, z, { soft: .012 }) : cyl(w / 2, w / 2, .03, hex, b.close ? 22 : 12, x, y + .67, z)); b.add('chrome', cyl(.03, .035, .66, STEEL, b.close ? 10 : 5, x, y + .33, z)); }

/** A light mast, aerial and a small dome for a roof. */
export function whip(b, [x, y, z], long = 1.6, lean = .3) { b.near('gel', () => pipe([[x, y, z], [x, y + long * .1, z + lean * .1], [x, y + long, z + lean]], u => .011 * (1 - u * .7), 0xf4f4f1, b.close ? 6 : 3)); }
export function puck(b, [x, y, z], r = .09, hex = WHITE) { b.near('gel', () => lathe([[r * .8, 0], [r, r * .25], [r * .95, r * .8], [r * .5, r * 1.15], [0, r * 1.2]], hex, b.close ? 14 : 7, x, y, z)); }

/** Dark glass lying in a cambered roof: half breadth `half` of the roof, height `y` of its edge along z, `camber` as given to wing(). x0 to x1 may cross the middle. */
export function skylight(b, y, [x0, x1, z0, z1], half, { camber = .07, hex = 0x171d22, slot = 'pane' } = {}) {
  if (b.far) return; const up = (x, z) => [x, y(z) + camber * (1 - (x / half) ** 2) + .014, z], lay = (g, d, name, colour) => face(b, name, [0, .5, 1].map(u => [0, .25, .5, .75, 1].map(v => { const p = up(mix(x0 - g, x1 + g, v), mix(z0 - g, z1 + g, u)); return [p[0], p[1] + d, p[2]]; })), colour);
  lay(.03, -.005, 'gel', 0x2b2f33); lay(0, 0, slot, hex);
}

/** Black mullions on the glass of a cabin made by house(): at each v of its outline, from height y0 to y1, `w` wide in v. */
export function mullions(b, walls, places, y0, y1, w = .006, hex = 0x15171a) {
  if (b.far) return; for (const v of places) for (const q of v ? [v, -v] : [0]) { const p = (d, y) => walls.at(q + d, y, .006), a = walls.at(q, (y0 + y1) / 2, 0), c = walls.at(q, (y0 + y1) / 2, .1); face(b, 'gel', [[p(-w, y0), p(w, y0)], [p(-w, y1), p(w, y1)]], hex, [a[0] - c[0], 0, a[2] - c[2]]); }
}

/** A cabin made by house() that stands open at the back: what lies aft of `z` is cut away and the walls get an inner side. Returns what house() returns. */
export function openCabin(b, z, spec) {
  const own = new Boat(b.level), walls = house(own, spec);
  for (const [slot, list] of Object.entries(own.parts)) for (const g of list) {
    const { position: P, normal: N, color: C } = g.attributes, keep = [];
    for (let i = 0; i < P.count; i += 3) if (Math.min(P.getZ(i), P.getZ(i + 1), P.getZ(i + 2)) < z) keep.push(i);
    const turn = flip => { const o = g.clone(); for (const [name, from, sign] of [['position', P, 1], ['normal', N, flip ? -1 : 1], ['color', C, 1], ['uv', g.attributes.uv, 1]]) { const size = from.itemSize, a = new Float32Array(keep.length * 3 * size); keep.forEach((i, k) => (flip ? [0, 2, 1] : [0, 1, 2]).forEach((q, j) => { for (let c = 0; c < size; c++) a[(k * 3 + j) * size + c] = from.array[(i + q) * size + c] * sign; })); o.setAttribute(name, new THREE.BufferAttribute(a, size)); } return o; };
    if (keep.length) b.add(slot, turn(false), b.far ? null : turn(true));
  }
  return walls;
}
