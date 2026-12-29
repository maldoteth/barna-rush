import { mirror } from '../../kit.js';
import { mix, sheet } from './lines.js';

/**
 * A flat wall between its lower corners `a`, `c` and its upper ones `d`, `e` (left and right as seen from outside), with openings let into it.
 * openings: [{ u: [from, to], v: [from, to], slot, hex, frame, frameHex, lean, up }] in shares of the wall; they stand as framed panes a hand's breadth of paint before it.
 */
export function wall(b, [a, c, d, e], { slot = 'gel', hex = 0xf0efea, openings = [], twice = false } = {}) {
  const add = (s, g) => b.add(s, twice ? mirror(g) : g), p = (u, v) => a.map((q, k) => mix(mix(q, c[k], u), mix(d[k], e[k], u), v));
  add(slot, sheet([[a, c], [d, e]], hex));
  const s = c.map((q, k) => q - a[k]), t = d.map((q, k) => q - a[k]), n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]], l = Math.hypot(...n) || 1, wide = Math.hypot(...s), high = Math.hypot(...t), out = (q, w) => q.map((k, i) => k + n[i] / l * w);
  for (const { u: [u0, u1], v: [v0, v1], slot: own = 'pane', hex: tint = 0x12181d, frame = .05, frameHex = 0x9aa0a3, lean = 0, up = .012 } of openings) {
    const cut = Math.min(.3 * (u1 - u0), .07 / wide), ring = grow => { const f = grow / wide, g = grow / high, U0 = u0 - f, U1 = u1 + f, V0 = v0 - g, V1 = v1 + g, y = cut * wide / high; return [[U0 + cut, V0], [U1 - cut, V0], [U1, V0 + y], [U1, V1 - y], [U1 - cut, V1], [U0 + cut, V1], [U0, V1 - y], [U0, V0 + y], [U0 + cut, V0]].map(([x, y1]) => p(x + lean * (y1 - V0), y1)); };
    const inner = ring(0), middle = p((u0 + u1) / 2 + lean * (v1 - v0) / 2, (v0 + v1) / 2), lift = b.far ? .05 : up;
    if (frame && !b.far) add('gel', sheet([inner.map(q => out(q, .03)), ring(frame).map(q => out(q, .025)), ring(frame).map(q => out(q, -.01))], frameHex, true));
    add(own, sheet([inner.map(q => out(q, lift)), inner.map(() => out(middle, lift))], tint));
  }
  return p;
}

/**
 * The topsides painted in bands that lean along the hull: `edges` [z at the height `low`, z at the height `high`] from forward aft, `colours` one more than edges. Heights run from `foot` to the sheer.
 */
export function banded(b, h, { foot, low, high, edges, colours, slot = 'gel', rows = b.far ? 3 : 10, step = b.far ? 4 : .9 }) {
  const lines = [null, ...edges, null], z = (e, y) => mix(e[0], e[1], (y - low) / (high - low));
  colours.forEach((hex, i) => {
    const from = lines[i], to = lines[i + 1], a = from ? z(from, 2) : h.zAt(0, 2), c = to ? z(to, 2) : h.zAt(1, 2), inside = h.stations.map(t => h.zAt(t, 2)).filter(q => q > a + .12 && q < c - .12), n = Math.max(1, Math.ceil((c - a) / step));
    const marks = from && to && c - a < 3 ? Array.from({ length: n + 1 }, (_, k) => k / n) : [0, ...inside.map(q => (q - a) / (c - a)), 1], grid = [];
    for (let j = 0; j <= rows; j++) grid.push(marks.map(u => { let y = foot; for (let k = 0; k < 4; k++) { const A = from ? z(from, y) : h.zAt(0, y), C = to ? z(to, y) : h.zAt(1, y), t = u === 0 && !from ? 0 : u === 1 && !to ? 1 : h.tAt(mix(A, C, u), y); y = mix(foot, h.sheer(t), j / rows); } const A = from ? z(from, y) : h.zAt(0, y), C = to ? z(to, y) : h.zAt(1, y); return h.at(u === 0 && !from ? 0 : u === 1 && !to ? 1 : h.tAt(mix(A, C, u), y), y); }));
    b.add(slot, mirror(sheet(grid, hex, true)));
  });
}

/**
 * A house of flat walls on both sides of the middle line. `low` at height y0 and `high` at y1 are the starboard halves of its outline, [[x, z], ...] from the middle of the front (x = 0) to the middle of the back;
 * `openings` holds for every wall between two points a list as wall() takes it, u counted from the first point. `roof` closes it: { over, thick, hex, crown }.
 */
export function prism(b, low, high, y0, y1, openings = [], { slot = 'gel', hex = 0xf0efea, roof } = {}) {
  for (let i = 0; i < low.length - 1; i++) {
    const at = s => [[low[i], y0], [low[i + 1], y0], [high[i], y1], [high[i + 1], y1]].map(([[x, z], y]) => [s * x, y, z]), [a, c, d, e] = at(1), o = (openings[i] || []).map(q => ({ up: .028, ...q }));
    wall(b, at(-1), { slot, hex, openings: o }); wall(b, [c, a, e, d], { slot, hex, openings: o.map(q => ({ ...q, u: [1 - q.u[1], 1 - q.u[0]], lean: -(q.lean || 0) })) });
  }
  if (!roof) return;
  const { over = .12, thick = .1, hex: tone = hex, crown = .06, under = 0xd9d7ce } = roof, mid = (high[0][1] + high.at(-1)[1]) / 2, rim = (d, y) => high.map(([x, z]) => [x ? x + d : 0, y, z + Math.sign(z - mid) * d]);
  b.add(slot === 'timber' ? 'gel' : slot, mirror(sheet([rim(over, y1), rim(over, y1 + thick), rim(over, y1 + thick), rim(over * .4, y1 + thick + crown * .5), rim(over, 0).map(([, , z]) => [0, y1 + thick + crown, mix(z, mid, .3)])], tone, true)), mirror(sheet([rim(over, y1).map(([, , z]) => [0, y1, z]), rim(over, y1)], under, true)));
}
