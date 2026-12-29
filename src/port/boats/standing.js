import { rod, cyl, put, box } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { twin, line, masthead } from './cordage.js';

/** A hollow spar of oval section along [[x, y, z], ...]; `rx`, `rz` its half thickness across and along the boat, numbers or functions of 0..1; `rise` true for a spar that lies along the boat, so that rz counts upward. */
export function spar(b, path, rx, rz, hex, { slot = 'gel', lying = false, sides = b.far ? 4 : b.close ? 22 : 12, square = 1, steps = path.length - 1 } = {}) {
  const f = q => typeof q === 'function' ? q : () => q, X = f(rx), Z = f(rz), e = v => Math.sign(v) * Math.abs(v) ** square;
  const at = u => { const k = u * (path.length - 1), i = Math.min(path.length - 2, Math.floor(k)); return path[i].map((v, j) => mix(v, path[i + 1][j], k - i)); };
  const rows = Array.from({ length: steps + 1 }, (_, i) => { const u = i / steps, p = at(u); return Array.from({ length: sides + 1 }, (_, j) => { const a = j / sides * Math.PI * 2 + (b.far ? Math.PI / 4 : 0), c = e(Math.cos(a)) * X(u), s = e(Math.sin(a)) * Z(u); return lying ? [p[0] + c, p[1] + s, p[2]] : [p[0] + c, p[1], p[2] + s]; }); });
  const lid = (r, p) => r.map(() => p); b.add(slot, sheet([lid(rows[0], path[0]), rows[0], ...rows, rows.at(-1), lid(rows[0], path.at(-1))], hex, !lying, true));
}

/**
 * Mast and standing rigging of a yacht. `mast` [[y, z], ...] its axis; `half` [across, along] half thickness; `spreaders` [{ y, x, back }] tips: half span and how far they are swept aft;
 * `chain` [[x, y, z], ...] chainplates from forward aft, the first carries the cap shroud; `top` height the cap shrouds reach. Returns the axis as a function of the height.
 */
export function standing(b, { mast, half: [hx, hz], hex, slot = 'gel', spreaders, chain, top, wire = 0x2a2d30, r = .016, taper = .55, wind = true, lights = true }) {
  const z = curve(mast), foot = mast[0][0], head = mast.at(-1)[0], n = b.far ? 3 : 12, narrow = u => 1 - (1 - taper) * Math.max(0, (u - .72) / .28) ** 1.3, thick = b.far ? 1.25 : 1;
  spar(b, Array.from({ length: n + 1 }, (_, i) => { const y = mix(foot, head, i / n); return [0, y, z(y)]; }), u => hx * narrow(u) * thick, u => hz * narrow(u) * thick, hex, { slot });
  const far = b.far ? r * 2.2 : 0, run = (p, q, w = r) => { for (const s of [-1, 1]) line(b, [[s * p[0], p[1], p[2]], [s * q[0], q[1], q[2]]], { r: w, hex: wire, slot: b.far ? 'gel' : 'metal', far }); };
  const tips = spreaders.map(s => [s.x, s.y + .012 * s.x, z(s.y) + s.back]);
  spreaders.forEach((s, i) => { const root = [hx * .5, s.y, z(s.y)], tip = tips[i]; b.add(slot, twin(b.far ? rod(root, tip, .07, hex, .05, 3) : sheet([0, .5, 1].map(u => { const p = root.map((v, k) => mix(v, tip[k], u)), w = mix(hz * .42, hz * .2, u), t = mix(.06, .035, u) * Math.max(1, hz * 2); return [[p[0], p[1], p[2] - w], [p[0], p[1] + t, p[2] - w * .3], [p[0], p[1] + t * .8, p[2] + w * .5], [p[0], p[1], p[2] + w], [p[0], p[1] - t * .8, p[2] + w * .5], [p[0], p[1] - t, p[2] - w * .3], [p[0], p[1], p[2] - w]]; }), hex))); if (lights && !b.far && i === 0) b.add('glow', twin(cyl(.07, .07, .04, 0xffecc8, 8, s.x * .35, s.y - .08, mix(root[2], tip[2], .35)))); });
  run(chain[0], tips[0]); tips.forEach((p, i) => run(p, tips[i + 1] || [hx * .4, top, z(top)], r * (1 - i * .08)));
  chain.slice(1).forEach((c, i) => run(c, [hx * .7, spreaders[Math.min(i, 1)].y - .25, z(spreaders[Math.min(i, 1)].y) + (i ? .1 : -.1)], r * .9)); if (!b.far) tips.slice(0, -1).forEach((p, i) => run(p, [hx * .7, spreaders[i + 1].y - .2, z(spreaders[i + 1].y)], r * .7));
  if (!b.far) for (const c of chain) b.add('chrome', twin(rod(c, [c[0] - (c[0] - tips[0][0]) * .04, c[1] + .55, c[2] + .02], r * 2.1, 0xc3c8cb, r * 1.6, b.close ? 8 : 5), box(.05, .06, .22, 0xaab0b3, c[0], c[1] + .02, c[2])));
  if (wind) { b.near('metal', () => [rod([0, head, z(head)], [0, head + 1.1, z(head) - .15], .014, 0x33373a, .01, 4), rod([0, head + .1, z(head)], [.25, head + .8, z(head) - .5], .01, 0x33373a, .01, 3), box(.03, .12, .32, 0x33373a, .25, head + .85, z(head) - .5)]); masthead(b, [0, head + .12, z(head) + .15]); }
  return { z, tips, head };
}

/** A headsail rolled on its stay from `foot` to `top`; `fat` half thickness of the roll low down; `clew` the length of cloth that stands off near the foot; `strip` colour of the sun strip that spirals round it. */
export function furled(b, foot, top, { fat = .14, hex = 0xf0eee6, strip, from = .03, to = .97, drum = true, wire = 0x2a2d30, clew = 0, slot = 'cloth' } = {}) {
  const at = u => foot.map((v, k) => mix(v, top[k], u)), n = b.far ? 3 : b.close ? 26 : 14, shape = u => fat * (b.far ? 1.35 : 1) * (.55 + .6 * Math.sin(Math.min(1, u * 1.3 + .1) * Math.PI * .8)) * (1 - .62 * u); line(b, [foot, top], { r: .012, hex: wire, slot: b.far ? 'gel' : 'metal', far: .02 });
  b.add(b.far ? 'gel' : slot, pipe(Array.from({ length: n + 1 }, (_, i) => at(mix(from, to, i / n))), shape, hex, b.far ? 4 : b.close ? 14 : 8, true));
  if (strip !== undefined && !b.far) { const long = Math.hypot(...top.map((v, k) => v - foot[k])), turns = long / (fat * 9), m = Math.round(turns * (b.close ? 12 : 7)), rows = Array.from({ length: m + 1 }, (_, i) => { const u = i / m, c = at(mix(from, to, u)), a = u * turns * Math.PI * 2, s = shape(u) * 1.05; return [-.5, .5].map(d => [c[0] + Math.cos(a + d) * s, c[1] + d * fat * 1.2, c[2] + Math.sin(a + d) * s]); }); b.add(slot, sheet(rows, strip, true), sheet(rows, strip)); }
  if (clew) { const p = at(.045), q = at(.16), s = b.far ? 0 : .04, k = [s, p[1] + clew * .75, p[2] + clew]; b.add(b.far ? 'gel' : slot, sheet([[p, q], [k, k]], hex), sheet([[p, q], [k, k]], hex, true)); }
  if (drum) b.near('chrome', () => { const p = at(from * .55), a = Math.atan2(top[2] - foot[2], top[1] - foot[1]); return put([cyl(fat * 1.1, fat * 1.1, .06, 0xc9cdd0, b.close ? 18 : 10, 0, .12, 0), cyl(fat * .6, fat * .6, .24, 0x2a2d30, 10, 0, 0, 0), cyl(fat * 1.1, fat * 1.1, .06, 0xc9cdd0, b.close ? 18 : 10, 0, -.12, 0)], { at: p, rot: [a, 0, 0] }); });
}

/** Guard rail with posts and wires that follow a path at deck height, as yachts have it: `wires` heights above the path. */
export function lifelines(b, path, { wires = [.32, .62], high = .64, hex = 0xb9bec1, skip } = {}) {
  if (b.far) return b.add('gel', twin(pipe([path[0], path[Math.floor(path.length / 2)], path.at(-1)].map(p => [p[0], p[1] + high, p[2]]), .014, 0xaeb3b6, 3)));
  for (const w of wires) b.add('chrome', twin(pipe(path.map(p => [p[0], p[1] + w, p[2]]), b.close ? .005 : .008, hex, 3))); path.forEach((p, i) => { if (!skip?.(p, i)) b.add('chrome', twin(pipe([p, [p[0], p[1] + high, p[2]]], .013, 0xd3d7da, b.close ? 6 : 4))); });
}
/** A bent stainless tube with round corners through the given points, mirrored to port. */
export function tube(b, points, r = .02, twice = true) {
  if (b.far) return; const path = [points[0]]; for (let i = 1; i < points.length - 1; i++) { const p = points[i], a = points[i - 1], c = points[i + 1], cut = q => { const l = Math.hypot(...q.map((v, k) => v - p[k])), t = Math.min(.45, .16 / l); return p.map((v, k) => mix(v, q[k], t)); }; path.push(cut(a), p.map((v, k) => v * .5 + (cut(a)[k] + cut(c)[k]) * .25), cut(c)); } path.push(points.at(-1));
  const g = pipe(path, r, 0xd3d7da, b.close ? 8 : 5); b.add('chrome', twice ? twin(g) : g);
}
