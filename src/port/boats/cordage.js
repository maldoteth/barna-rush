import { put, cyl, box, mirror, torus } from '../../kit.js';
import { mix, sheet, pipe } from './lines.js';
import { pad, hoop } from './boat.js';

export const TARRED = 0x2a2521, HEMP = 0xb3a589, OCHRE = 0xb98237;
/** Any number of shapes, each with its mirror image to port. */
export const twin = (...shapes) => mirror(shapes.flat(3).filter(Boolean));
const along = (a, b, u) => a.map((v, k) => mix(v, b[k], u));

/**
 * One rope, wire or chain between points. `r` is its true radius: the near version draws it 1.5 times and the far one, only with `far`, much thicker, because a true rope vanishes at a distance.
 * `sag` lets a span of two points hang by that many metres.
 */
export function line(b, path, { r = .011, hex = HEMP, slot = 'cloth', sag = 0, far = 0 } = {}) {
  if (b.far && !far) return;
  const n = sag ? b.far ? 2 : b.close ? 9 : 5 : 1, points = sag ? Array.from({ length: n + 1 }, (_, i) => { const p = along(path[0], path[1], i / n); p[1] -= sag * 4 * (i / n) * (1 - i / n); return p; }) : path;
  b.add(slot, pipe(points, b.far ? far : b.close ? r : r * 1.5, hex, b.close && r > .012 ? 5 : 3));
}

/** A wooden block, seen as a dark oval, with the sheave in it when one stands close by. */
export function block(b, at, s = .2, hex = 0x33241a) { b.near('timber', () => pad(s * .55, s, s * .8, hex, at[0], at[1] - s / 2, at[2], { soft: s * .24 })); b.fine('metal', () => cyl(s * .2, s * .2, s * .6, 0x7f8386, 8, ...at, 0, 0, Math.PI / 2)); }

/** Where a point of the shroud from `foot` to `head` lies at height y. */
export const climb = (foot, head, y) => along(foot, head, (y - foot[1]) / (head[1] - foot[1]));

/**
 * The shrouds of one side of a mast with their deadeyes, lanyards, sheer pole and ratlines. `feet` [[x, y, z], ...] at the rail from forward aft, `head` the point they meet, `shift` how far apart they stay there;
 * `rungs` { pair: [i, j], every, from, to, wide }: a ladder between two of them, each fifth rung reaching as far as shroud `wide`; `lash` height of the lower ends of the wires above the rail.
 */
export function shrouds(b, { feet, head, shift = .05, rungs, lash = 1.05, r = .018, hex = TARRED }) {
  const heads = feet.map((_, i) => [head[0], head[1], head[2] + (i - (feet.length - 1) / 2) * shift]);
  if (b.far) { b.add('gel', twin([0, feet.length - 1].map(i => pipe([feet[i], heads[i]], .03, 0x3b342d, 3)))); return heads; }
  const own = b.close ? r : r * 1.4;
  feet.forEach((foot, i) => {
    const up = u => along(foot, heads[i], u), at = lash / (heads[i][1] - foot[1]), low = up(.012), high = up(at);
    b.add('timber', twin(pipe([high, heads[i]], own, hex, b.close ? 5 : 3)));
    if (b.close) for (const d of [-.055, 0, .055]) b.add('cloth', twin(pipe([[low[0], low[1] + .1, low[2] + d], [high[0], high[1] - .06, high[2] + d]], .011, HEMP, 3))); else b.add('cloth', twin(sheet([[[low[0], low[1], low[2] - .06], [low[0], low[1], low[2] + .06]], [[high[0], high[1], high[2] - .06], [high[0], high[1], high[2] + .06]]], 0x8f836c), sheet([[[low[0], low[1], low[2] - .06], [low[0], low[1], low[2] + .06]], [[high[0], high[1], high[2] - .06], [high[0], high[1], high[2] + .06]]], 0x8f836c, true)));
    for (const p of [[low[0], low[1] + .1, low[2]], high]) b.add('timber', twin(put(cyl(.1, .1, .1, 0x241c17, b.close ? 12 : 7), { at: p, rot: [0, 0, Math.PI / 2 - .12] })));
  });
  const bar = feet.map((foot, i) => climb(foot, heads[i], foot[1] + lash + .16)); b.add('timber', twin(pipe([[bar[0][0], bar[0][1], bar[0][2] - .35], ...bar, [bar.at(-1)[0], bar.at(-1)[1], bar.at(-1)[2] + .3]], .032, 0x2c211a, 5)));
  if (rungs) { const [p, q] = rungs.pair, step = rungs.every ?? .4; let n = 0; for (let y = rungs.from; y < rungs.to; y += step, n++) { const wide = n % 5 === 2 && rungs.wide !== undefined ? rungs.wide : q, a = climb(feet[p], heads[p], y), c = climb(feet[wide], heads[wide], y + (n % 3 - 1) * .015); b.add('cloth', twin(pipe([a, c], b.close ? .012 : .017, 0xc3b79c, 3))); if (b.close) b.add('cloth', twin([a, c].map(e => box(.05, .065, .05, 0xcfc4ab, ...e)))); } }
  return heads;
}

/** A belaying pin standing in its rail, `at` the top of the rail; `coil` hangs a coil of rope on it. */
export function pin(b, [x, y, z], coil = 0, out = 0) {
  b.near('timber', () => pipe([[x, y - .2, z], [x, y + .02, z], [x, y + .05, z], [x, y + .2, z]], u => u < .5 ? .014 : .024, 0x3d2a1c, b.close ? 7 : 4, true));
  if (coil) b.near('cloth', () => put([0, 1, 2].slice(0, b.close ? 3 : 1).map(i => put(hoop(.11, b.close ? .02 : .04, i % 2 ? 0xc2b69b : HEMP, b.close ? 10 : 7, b.close ? 4 : 3), { at: [0, 0, i * .03 - .03], scale: [1, coil * (1 + i * .08), 1] })), { at: [x + out, y - .06 - coil * .11, z], rot: [0, out ? Math.PI / 2 : 0, 0] }));
}

/** A coil of rope lying flat. */
export function coil(b, at, r = .3, hex = HEMP) { b.near('cloth', () => Array.from({ length: b.close ? 5 : 2 }, (_, i) => put(hoop(r * (1 - i * (b.close ? .16 : .4)), b.close ? .028 : .05, hex, b.close ? 18 : 10, b.close ? 5 : 4), { at: [at[0], at[1] + .03 + (i % 2) * .02, at[2]], rot: [Math.PI / 2, 0, 0] }))); }

/**
 * A lowered sail bundled along a boom from `a` to `c` (points at the top of the boom). `fat` heights of the bundle from the first end to the last; `sink` share of it that hangs below the boom;
 * `ties` number of gaskets round it; `lump` roughness of the folds.
 */
export function bundle(b, a, c, fat, { hex = 0xcbbf9f, slot = 'cloth', sink = .15, wide = .62, ties = 6, lump = .1, seed = 1, pinch = .16 } = {}) {
  const n = b.far ? 4 : b.close ? 54 : 26, m = b.far ? 5 : b.close ? 16 : 10, size = u => { const k = u * (fat.length - 1), i = Math.min(fat.length - 2, Math.floor(k)); return mix(fat[i], fat[i + 1], k - i); };
  const wave = (u, q) => Math.sin(u * 41 + seed + q * 2) * .5 + Math.sin(u * 97 + seed * 3 - q) * .3 + Math.sin(u * 17 + q * 5 + seed) * .5;
  const rows = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, p = along(a, c, u), h = size(u) * (i === 0 || i === n ? .55 : 1), tie = b.far ? 1 : 1 - pinch * Math.max(0, Math.cos((u * ties % 1 - .5) * Math.PI * 2)) ** 6; return Array.from({ length: m + 1 }, (_, j) => { const q = j / m * Math.PI * 2, s = Math.sin(q), k = b.far ? 1 : (1 + lump * wave(u, q)) * tie; return [p[0] + Math.cos(q) * h * wide * .5 * k * (s > 0 ? 1 - .35 * s : 1), p[1] + h * (.5 - sink) + s * h * .5 * k, p[2]]; }); });
  for (const r of rows) r[m] = r[0];
  b.add(slot, sheet([rows[0].map(() => along(a, c, 0).map((v, k) => k === 1 ? v + size(0) * (.5 - sink) : v)), ...rows, rows[n].map(() => along(a, c, 1).map((v, k) => k === 1 ? v + size(1) * (.5 - sink) : v))], hex, false, true));
  if (!b.far) for (let i = 0; i < ties; i++) { const row = rows[Math.round((i + .5) / ties * n)]; b.add('cloth', pipe(row.map(p => [p[0] * 1.02, p[1], p[2]]), b.close ? .014 : .02, 0x9d8f73, 3)); }
}

/** Laid rope of three strands along a path, for mouldings one sees from close by. */
export function twisted(path, r, hex, turns = 9) { const n = path.length * 4; const at = u => { const k = u * (path.length - 1), i = Math.min(path.length - 2, Math.floor(k)); return along(path[i], path[i + 1], k - i); }; return [0, 1, 2].map(s => pipe(Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = u * turns * Math.PI * 2 + s * Math.PI * 2 / 3, p = at(u), q = at(Math.min(1, u + .02)), o = at(Math.max(0, u - .02)), d = q.map((v, k) => v - o[k]), l = Math.hypot(...d) || 1, up = [0, 1, 0], side = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]].map(v => v / l); return [p[0] + (Math.cos(a) * side[0]) * r * .55, p[1] + Math.sin(a) * r * .55, p[2] + Math.cos(a) * side[2] * r * .55]; }), r * .62, hex, 4)); }

/** Chain from `a` to `c`, a link every `step` metres when one stands close by, else a dark line. */
export function chain(b, a, c, { sag = 0, r = .045, hex = 0x24211f, far = 0, step = r * 2.1 } = {}) {
  const at = u => { const p = along(a, c, u); p[1] -= sag * 4 * u * (1 - u); return p; };
  if (!b.close) return b.far && !far ? undefined : b.add('metal', pipe(Array.from({ length: b.far ? 3 : sag > .3 ? 9 : 3 }, (_, i, { n } = { n: b.far ? 2 : sag > .3 ? 8 : 2 }) => at(i / n)), b.far ? far : r * .72, hex, b.far ? 3 : 4));
  const long = Math.hypot(...a.map((v, k) => v - c[k])) + sag * 1.2, n = Math.round(long / step);
  for (let i = 0; i <= n; i++) { const u = i / n, p = at(u), q = at(Math.min(1, u + .01)), o = at(Math.max(0, u - .01)), d = q.map((v, k) => v - o[k]), flat = Math.hypot(d[0], d[2]); b.add('metal', put(put(hoop(r, r * .34, hex, 8, 4), { rot: [0, i % 2 ? Math.PI / 2 : 0, 0], scale: [.75, 1.45, .75] }), { at: p, rot: [Math.atan2(flat, d[1]), Math.atan2(d[0], d[2]), 0].map((v, k) => k === 2 ? 0 : v) })); }
}

/** A flag hanging from a halyard: `colours` (u, v) => hex with v = 1 at its head. */
export function flag(b, [x, y, z], w, h, colours, { turn = .6, droop = .35 } = {}) {
  const n = b.far ? 3 : b.close ? 18 : 7, m = b.far ? 3 : b.close ? 12 : 9, c = Math.cos(turn), s = Math.sin(turn), at = (u, v) => { const f = Math.sin(u * 6 + v * 2) * .07 * w * u, d = u * w * .9; return [x + d * s + f * c, y - h * (1 - v) - u * u * droop * w, z + d * c - f * s]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const hex = colours((i + .5) / n, (j + .5) / m), q = [[at(i / n, j / m), at((i + 1) / n, j / m)], [at(i / n, (j + 1) / m), at((i + 1) / n, (j + 1) / m)]]; b.add('cloth', sheet(q, hex), sheet(q, hex, true)); }
}
export const SPAIN = (u, v) => v > .25 && v < .75 ? 0xf2b705 : 0xb3121c, SENYERA = (u, v) => Math.floor(v * 9) % 2 ? 0xc4161c : 0xf4c20d;

/** The white light at the top of a mast; from afar a few triangles are enough. */
export function masthead(b, at, r = b.far ? .08 : .045) { b.add('glow', cyl(r, r, r * 2.4, 0xfff4dc, b.far ? 4 : 10, ...at)); }

/** An orange lifebuoy with its four white bands; `turn` 0 faces along the boat. */
export function lifebuoy(b, at, turn = 0, r = .3, hex = 0xe04a1c) { b.near('gel', () => put([torus(r, r * .23, hex), ...[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + Math.PI / 4; return put(cyl(r * .245, r * .245, r * .3, 0xf1efe8, b.close ? 10 : 6), { at: [Math.cos(a) * r, Math.sin(a) * r, 0], rot: [0, 0, a] }); })], { at, rot: [0, turn, 0] })); }

/** A brass or white rimmed round window in a flat wall facing `turn` (0 faces aft). */
export function porthole(b, at, turn, r = .13, rim = 0xb48a45) { b.near('pane', () => put(cyl(r, r, .02, 0x0c1013, b.close ? 18 : 10, 0, 0, 0, Math.PI / 2), { at, rot: [0, turn, 0] })); b.near('gel', () => put(hoop(r * 1.08, r * .16, rim, b.close ? 18 : 10, 4), { at, rot: [0, turn, 0] })); }

/** A white liferaft drum lying along the boat on its cradle. */
export function drum(b, [x, y, z], r = .32, long = 1.15) { b.add('gel', put(cyl(r, r, long, 0xecebe5, b.far ? 6 : b.close ? 20 : 12), { at: [x, y + r + .12, z], rot: [Math.PI / 2, 0, 0] })); b.near('gel', () => [-.33, 0, .33].map(d => put(cyl(r * 1.02, r * 1.02, .05, d ? 0x2b2d2f : 0xd8d6cf, b.close ? 20 : 12), { at: [x, y + r + .12, z + d * long], rot: [Math.PI / 2, 0, 0] }))); b.near('timber', () => [-.3, .3].map(d => box(r * 1.9, .2, .09, 0x6d2f22, x, y + .1, z + d * long))); }
