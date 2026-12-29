import { plate, mirror } from '../../kit.js';
import { curve, mix, sheet } from './lines.js';

const NOSE = .34, SIDE = .92;

/**
 * The outline of a deckhouse or roof seen from above, as a function of v in -1..1: 0 is the middle of the front, positive to starboard, +-1 the middle of the back.
 * `front`, `back` in z; `half` half breadth behind the rounded nose; `aft` half breadth at the back; `nose` length of the rounding; `square` 2 for an ellipse, more for a flatter front;
 * `corner` radius of the back corners, `tail` its length along the boat: as large as the half breadth they make a round stern.
 */
export function plan({ front, back, half, aft = half, nose = half, square = 2.3, corner = .2, tail = corner, belly = 0 }) {
  const long = back - front - nose - tail, f = v => {
    const u = Math.abs(v), s = v < 0 ? -1 : 1;
    if (u <= NOSE) { const a = u / NOSE * Math.PI / 2; return [s * half * Math.sin(a) ** (2 / square), front + nose * (1 - Math.cos(a) ** (2 / square))]; }
    if (u <= SIDE) { const q = (u - NOSE) / (SIDE - NOSE); return [s * (mix(half, aft, q) + belly * Math.sin(q * Math.PI)), front + nose + long * q]; }
    const q = (u - SIDE) / (1 - SIDE); if (q <= .7) { const a = q / .7 * Math.PI / 2; return [s * (aft - corner * (1 - Math.cos(a))), back - tail * (1 - Math.sin(a))]; }
    return [s * (aft - corner) * (1 - (q - .7) / .3), back];
  };
  f.corner = Math.max(corner, tail); return f;
}

/** The same outline with a longer or narrower nose, so that at height y it stays `gap` inside the hull `h` and does not show through the bow. */
export function within(h, shape, y, gap = .1) {
  const s = { nose: shape.half, ...shape }, most = (s.back - s.front - (s.tail ?? s.corner ?? .2)) * .96;
  const out = () => { const p = plan(s); for (let i = 1; i <= 24; i++) { const [x, z] = p(i / 24 * .9), t = h.tAt(z, y); if (h.sheer(t) > y && x > h.halfAt(t, y) - gap) return true; } return false; };
  for (let i = 0; i < 60 && out(); i++) if (s.nose < most) s.nose = Math.min(most, s.nose + most * .05); else { s.half -= .04; if (s.aft) s.aft -= .04; }
  return s;
}

/** v on a plan `p` where its starboard side has the given z. */
export function vAt(p, z) { let a = 0, b = SIDE; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (p(m)[1] < z) a = m; else b = m; } return (a + b) / 2; }

/** The values of v at which outlines are drawn; the same everywhere, so that what lies on an edge follows it exactly. */
export const grid = (far, extra = [], corner = 0) => {
  const u = []; const nose = far ? 3 : 11, side = far ? 2 : 8, bend = far ? corner > 1 ? 3 : 1 : corner > 1 ? 9 : 3;
  for (let i = 0; i <= nose; i++) u.push(NOSE * i / nose);
  for (let i = 1; i <= side; i++) u.push(mix(NOSE, SIDE, i / side));
  for (let i = 1; i <= bend; i++) u.push(mix(SIDE, SIDE + (1 - SIDE) * .7, i / bend));
  u.push(1); for (const e of extra) if (e > 0 && e < 1) u.push(e);
  const s = [...new Set(u.map(q => Math.round(q * 1e5) / 1e5))].sort((a, b) => a - b); return [...s.slice(1).reverse().map(q => -q), ...s];
};

const pillars = g => (g.posts || []).map(p => Array.isArray(p) ? p : [p, g.post ?? .01]);

/**
 * Walls between two outlines: `low` at y0, `high` at y1 (both from the same fields as plan()), with one or more bands of glass set back into them.
 * band: { from, to: heights, numbers or [[u, y]] over u = |v|; `start`, `end`: u between which the glass runs; `posts` u of pillars, or [u, width], `post` their usual width in u; `inset`; `hex` }.
 */
export function house(b, { y0, y1, low, high = low, bands = [], slot = 'gel', hex = 0xf2f1ec, back = true }) {
  const A = plan(low), B = plan(high), at = (v, y, d = 0) => { const q = (y - y0) / (y1 - y0), p = A(v), r = B(v), x = mix(p[0], r[0], q), z = mix(p[1], r[1], q); if (!d) return [x, y, z]; const e = 1e-3, p1 = A(v - e), p2 = A(v + e), nx = p2[1] - p1[1], nz = p1[0] - p2[0], l = Math.hypot(nx, nz) || 1; return [x - nx / l * d, y, z - nz / l * d]; };
  const cuts = []; for (const g of bands) { cuts.push(g.start ?? 0, g.end ?? SIDE); for (const [p, w] of pillars(g)) cuts.push(p - w / 2, p + w / 2); }
  const V = grid(b.far, cuts, A.corner), sorted = [...bands].sort((p, q) => curve(p.from)(.5) - curve(q.from)(.5));
  const wall = (lo, hi, vs = V) => { const k = b.far ? 1 : Math.max(1, Math.round((y1 - y0) / 1.4)); b.add(slot, sheet(Array.from({ length: k + 1 }, (_, i) => vs.map(v => at(v, mix(lo(Math.abs(v)), hi(Math.abs(v)), i / k)))), hex, true)); };
  let floor = () => y0;
  for (const g of sorted) {
    const lo = curve(g.from), hi = curve(g.to), a = g.start ?? 0, c = g.end ?? SIDE, d = g.inset ?? .035, e = 1e-6;
    wall(floor, lo); floor = hi;
    const glass = u => u >= a - e && u <= c + e && !pillars(g).some(([p, w]) => Math.abs(u - p) < w / 2 - e);
    let run = [V[0]], was = null;
    const close = () => {
      if (run.length < 2) return;
      if (!was) return wall(lo, hi, run);
      const inner = y => run.map(v => at(v, y(Math.abs(v)), d)), outer = y => run.map(v => at(v, y(Math.abs(v))));
      b.add(g.slot || 'pane', sheet([inner(lo), inner(hi)], g.hex ?? 0x14191d, true));
      if (b.far) return;
      const edge = g.edge ?? 0x26292c; b.add('gel', sheet([outer(lo), inner(lo)], edge, true), sheet([inner(hi), outer(hi)], edge, true));
      for (const [v, turn] of [[run[0], false], [run.at(-1), true]]) if (run.length < V.length) b.add('gel', sheet([[at(v, lo(Math.abs(v))), at(v, hi(Math.abs(v)))], [at(v, lo(Math.abs(v)), d), at(v, hi(Math.abs(v)), d)]], edge, turn));
    };
    for (let i = 1; i < V.length; i++) { const m = Math.abs((V[i] + V[i - 1]) / 2), now = glass(m); if (now !== was && was !== null) { close(); run = [V[i - 1]]; } was = now; run.push(V[i]); }
    close();
  }
  wall(floor, () => y1);
  return { at, low: A, high: B };
}

/** A flat top or ceiling over an outline: rungs from side to side. `camber` lifts its middle; `after` leaves out what lies before that z. */
export function lid(b, p, y, { slot = 'gel', hex = 0xf2f1ec, down = false, camber = 0, from = 0, to = 1, shrink = 0, after } = {}) {
  const f = typeof p === 'function' ? p : plan(p), cut = after === undefined ? 0 : vAt(f, after), us = grid(b.far, cut ? [cut] : [], f.corner).filter(u => u >= cut - 1e-5), height = typeof y === 'function' ? y : () => y;
  const row = us.map(u => { const [x, z] = f(u); const w = Math.max(0, x - shrink), q = z + (u < NOSE / 2 ? shrink : 0) - (u > .97 ? shrink : 0); return camber ? [[-w, height(z), q], [-w * .55, height(z) + camber * .75, q], [0, height(z) + camber, q], [w * .55, height(z) + camber * .75, q], [w, height(z), q]] : [[-w, height(z), q], [w, height(z), q]]; }).slice(from ? us.findIndex(u => u >= from) : 0, to < 1 ? us.findIndex(u => u > to) : undefined);
  b.add(slot, sheet(row, hex, !down));
}

/**
 * A deck slab or roof with a rounded edge: outline `shape` (as plan()), its top at y, `thick` deep, `soft` radius of its edge.
 * `top` { slot, hex, margin }: another surface on it, for teak inside a white edge. `under` colour of its ceiling. `droop` lowers the front, `rise` lifts the back.
 */
export function slab(b, shape, y, { thick = .18, soft = .07, slot = 'gel', hex = 0xf2f1ec, top, under = 0xe9e6de, camber = 0, lights = 0, droop = 0 } = {}) {
  const p = plan(shape), V = grid(b.far, [], p.corner), { front, back } = shape, bend = z => droop ? -droop * Math.max(0, 1 - (z - front) / ((back - front) * .45)) ** 2 : 0;
  const ring = (d, h) => V.map(v => { const [x, z] = p(v), e = 1e-3, p1 = p(v - e), p2 = p(v + e), nx = p2[1] - p1[1], nz = p1[0] - p2[0], l = Math.hypot(nx, nz) || 1; return [x - nx / l * d, h + bend(z), z - nz / l * d]; });
  const low = y - thick, edge = b.far ? [ring(soft, low), ring(0, y - soft), ring(soft * .5, y)] : [ring(soft * 1.5, low), ring(soft * .4, low + soft * .3), ring(0, low + soft), ring(0, y - soft), ring(soft * .3, y - soft * .3), ring(soft, y)];
  b.add(slot, sheet(edge, hex, true));
  lid(b, p, z => low + bend(z), { slot, hex: under, down: true, shrink: soft });
  lid(b, p, z => y + bend(z), { slot, hex, camber, shrink: soft * .7 });
  if (top) lid(b, plan({ ...shape, front: front + top.margin, back: back - (top.aft ?? top.margin), half: shape.half - top.margin, aft: (shape.aft ?? shape.half) - top.margin }), z => y + (b.far ? .1 : .03) + bend(z), { slot: top.slot || 'teak', hex: top.hex ?? 0x997d5e, after: top.after });
  if (lights && !b.far) for (let z = front + (shape.nose ?? 1) + .5, i = 0; z < back - .3; z += lights, i++) for (const s of [-1, 1]) { const x = p(s * vAt(p, z))[0]; b.lamp([x - s * .35, low - .004, z], .045); }
  return p;
}

/**
 * A low wall standing on an outline, open above: flybridge coamings, bulwarks of upper decks. `high` is its height, a number or [[u, h]] over u = |v|;
 * it runs from the front to u = `end`. `lean` moves its top inward. `glass` { from, high }: a tinted windscreen on it as far as u = `to`.
 */
export function parapet(b, shape, y, high, { thick = .08, end = 1, lean = 0, slot = 'gel', hex = 0xf2f1ec, inside = hex, glass, cap } = {}) {
  const p = plan(shape), H = curve(high), all = grid(b.far, [end, glass?.to ?? 0], p.corner), V = all.filter(v => Math.abs(v) <= end + 1e-6);
  const at = (v, h, d) => { const [x, z] = p(v), e = 1e-3, p1 = p(v - e), p2 = p(v + e), nx = p2[1] - p1[1], nz = p1[0] - p2[0], l = Math.hypot(nx, nz) || 1; return [x - nx / l * d, y + h, z - nz / l * d]; };
  const h = v => H(Math.abs(v)), row = f => V.map(f);
  b.add(slot, sheet([row(v => at(v, 0, 0)), row(v => at(v, h(v), lean))], hex, true));
  if (!b.far) { b.add(slot, sheet([row(v => at(v, h(v), lean + thick)), row(v => at(v, 0, thick))], inside, true)); b.add(cap?.slot || slot, sheet([row(v => at(v, h(v), lean - (cap ? .02 : 0))), row(v => at(v, h(v) + (cap ? .03 : 0), lean + thick / 2)), row(v => at(v, h(v), lean + thick + (cap ? .02 : 0)))], cap?.hex ?? hex, true)); }
  if (glass) { const G = V.filter(v => Math.abs(v) <= glass.to + 1e-6), t = v => (glass.high ?? .35) * Math.min(1, (glass.to - Math.abs(v)) / .06 + .02), lo = G.map(v => at(v, h(v), lean + thick / 2)), hi = G.map(v => at(v, h(v) + t(v), lean + thick / 2 + t(v) * (glass.rake ?? .5))); b.add(glass.slot || 'pane', sheet([lo, hi], glass.hex ?? 0x0b0d0f, true), sheet([lo, hi], glass.hex ?? 0x0b0d0f)); }
  return p;
}

/** Flat plates standing along the boat at x = +-`x` (a number or [[z, x]]): outline [[z, y], ...]. For wings, arches and pillars. `lean` tilts the top inward per metre above `foot`. */
export function fin(b, outline, x, { thick = .07, slot = 'gel', hex = 0xf2f1ec, lean = 0, foot = 0, soft = .02, twice = true } = {}) {
  const X = curve(x), area = outline.reduce((s, [z, y], i) => { const [q, r] = outline[(i + 1) % outline.length]; return s + z * r - q * y; }, 0), O = area > 0 ? outline : [...outline].reverse(), g = b.far ? plate(O, thick, hex) : plate(O, thick, hex, [], soft), P = g.attributes.position;
  g.rotateY(-Math.PI / 2);
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), z = P.getZ(i); P.setX(i, P.getX(i) + X(z) - lean * (y - foot)); }
  g.computeVertexNormals(); b.add(slot, twice ? mirror(g) : g);
}
