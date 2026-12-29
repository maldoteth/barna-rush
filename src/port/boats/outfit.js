import { mirror, rod, cyl, ball, lathe, box, put, card, decal, torus, FONT } from '../../kit.js';
import { curve, mix, sheet, pipe } from './lines.js';
import { pad } from './boat.js';

const STEEL = 0xd3d7da, WHITE = 0xf2f1ec, CREAM = 0xe6dfd0, TEAK = 0x997d5e;
const sides = (g, twice) => twice ? mirror(g) : g;

/** Points on the starboard edge of a deck from t0 to t1, `inset` from the skin, at height y(t). */
export function edge(h, t0, t1, y, inset = .08, n = 16) { const f = curve(y); return Array.from({ length: n + 1 }, (_, i) => { const t = mix(t0, t1, i / n), s = f(t); return [Math.max(0, h.halfAt(t, Math.min(s, h.sheer(t))) - inset), s, h.zAt(t, s)]; }); }

/** Points spaced evenly, `gap` apart, along a path; the ends are kept. */
export function stations(path, gap) {
  const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(...path[i].map((q, k) => q - path[i - 1][k])));
  const total = L.at(-1), n = Math.max(1, Math.round(total / gap)); let j = 0;
  return Array.from({ length: n + 1 }, (_, i) => { const d = total * i / n; while (j < L.length - 2 && d > L[j + 1]) j++; const u = (d - L[j]) / (L[j + 1] - L[j] || 1); return path[j].map((q, k) => mix(q, path[j + 1][k], u)); });
}

/** A stainless rail along a path at deck height. `wires` between post and rail; `glass` fills it with panes; `twice` repeats it to port; `lean` tilts posts outward. */
export function rail(b, path, { h = .95, gap = 1.3, wires = 2, glass = false, twice = true, r = .02, slot = 'chrome', hex = STEEL, lean = 0, wood = false } = {}) {
  const up = (p, k) => [p[0] + (p[0] > .05 ? lean * k : 0), p[1] + h * k, p[2]];
  if (b.far) return b.add(wood ? 'gel' : slot, sides(pipe(stations(path, 5).map(p => up(p, 1)), Math.max(.028, r), wood ? TEAK : hex, 3), twice));
  const line = path.map(p => up(p, 1)), posts = stations(path, gap);
  b.add(wood ? 'timber' : slot, sides(pipe(line, wood ? .034 : r, wood ? 0x9a6636 : hex, 6), twice));
  b.add(slot, sides(posts.map(p => pipe([p, up(p, 1)], r * .72, hex, 4)), twice));
  if (glass) b.add('clear', sides(sheet([path.map(p => up(p, .1)), path.map(p => up(p, .92))], 0x1a2f1a), twice));
  else for (let i = 1; i <= wires; i++) b.add(slot, sides(pipe(line.map((_, j) => up(path[j], i / (wires + 1))), r * .32, hex, 3), twice));
}

export function cleat(b, [x, y, z], turn = 0, s = 1) { b.near('chrome', () => put([rod([0, .075, -.13], [0, .075, .13], .014, STEEL, .014, 5), rod([0, 0, -.05], [0, .075, -.05], .014, STEEL, .014, 4), rod([0, 0, .05], [0, .075, .05], .014, STEEL, .014, 4)], { at: [x, y, z], rot: [0, turn, 0], scale: s })); }

/** A fender on its line; `at` is where the line leaves the rail, the fender hangs against the skin at height `low`. */
export function fender(b, at, x, low, { r = .13, long = .6, hex = 0xf0efe9 } = {}) {
  if (b.far) return;
  const prof = [[.02, -.5], [.6, -.46], [1, -.36], [1, .36], [.6, .46], [.18, .5], [.12, .56]].map(([a, c]) => [a * r, c * long]);
  b.add('rubber', lathe(prof, hex, 9, x, low, at[2])); b.add('cloth', pipe([[at[0], at[1], at[2]], [x, low + long * .55, at[2]]], .008, 0xdcd6c6, 3));
}

/** Seats round a table: `runs` of [x, z, width, depth, turn]; each has a base, cushions and a back rest behind (towards +z before the turn). */
export function sofa(b, [x, y, z], w, d, { turn = 0, hex = CREAM, base = WHITE, back = true, high = .42, pillows = false } = {}) {
  b.group([x, y, z], turn, g => {
    if (g.far) return g.add('gel', box(w, high, d, hex, 0, high / 2, 0), back ? box(w, .4, .16, hex, 0, high + .18, d / 2 - .08) : null);
    g.add('gel', box(w, high - .13, d - .06, base, 0, (high - .13) / 2, 0)); const n = Math.max(1, Math.round(w / .8));
    for (let i = 0; i < n; i++) { const c = (i - (n - 1) / 2) * w / n; g.add('cloth', pad(w / n - .012, .15, d - (back ? .16 : .02), hex, c, high - .14, back ? -.07 : 0, { soft: .045 })); if (back) g.add('cloth', put(pad(w / n - .012, .4, .17, hex, 0, 0, 0, { soft: .055 }), { at: [c, high - .04, d / 2 - .1], rot: [.12, 0, 0] })); }
    if (pillows && back) for (const s of [-1, 1]) g.add('cloth', put(pad(.42, .34, .13, pillows === true ? 0x2f4a68 : pillows, 0, 0, 0, { soft: .06 }), { at: [s * (w / 2 - .3), high, d / 2 - .26], rot: [.3, 0, 0] }));
  });
}
/** A sun bed of several mattresses. */
export function sunpad(b, [x, y, z], w, d, { hex = CREAM, high = .3, parts = Math.max(1, Math.round(w / .8)), head = true, turn = 0, base = WHITE } = {}) {
  b.group([x, y, z], turn, g => { if (g.far) return g.add('gel', box(w, high, d, hex, 0, high / 2, 0)); g.add('gel', box(w * .97, high - .1, d * .97, base, 0, (high - .1) / 2, 0)); for (let i = 0; i < parts; i++) { const c = (i - (parts - 1) / 2) * w / parts; g.add('cloth', pad(w / parts - .015, .13, d, hex, c, high - .12, 0, { soft: .045 })); if (head) g.add('cloth', pad(w / parts * .7, .1, .3, 0xf4f1e8, c, high, d / 2 - .22, { soft: .045 })); } });
}
export function table(b, [x, y, z], w, d, { high = .72, hex = 0x9c6a3a, turn = 0, legs = w > 1.6 ? 2 : 1 } = {}) { b.near('timber', () => put(pad(w, .045, d, hex, 0, high - .045, 0, { soft: .015 }), { at: [x, y, z], rot: [0, turn, 0] })); b.near('chrome', () => put(Array.from({ length: legs }, (_, i) => cyl(.035, .05, high - .04, STEEL, 8, (i - (legs - 1) / 2) * w * .55, (high - .04) / 2, 0)), { at: [x, y, z], rot: [0, turn, 0] })); }
export function chair(b, [x, y, z], turn = 0, hex = CREAM, frame = 0x8a6238) { b.near('cloth', () => put([pad(.5, .08, .48, hex, 0, .4, 0, { soft: .03 }), put(pad(.5, .42, .07, hex, 0, 0, 0, { soft: .03 }), { at: [0, .48, .23], rot: [.16, 0, 0] })], { at: [x, y, z], rot: [0, turn, 0] })); b.near('timber', () => put([-1, 1].flatMap(s => [rod([s * .26, 0, -.22], [s * .26, .62, -.2], .018, frame, .018, 4), rod([s * .26, 0, .22], [s * .26, .62, .24], .018, frame, .018, 4), box(.05, .03, .5, frame, s * .26, .62, .02)]), { at: [x, y, z], rot: [0, turn, 0] })); }

/** Steps from [x, y, z] (middle of the lowest front edge) upward: n risers over `run` towards -z and `rise` up. */
export function stairs(b, [x, y, z], w, run, rise, { n = Math.max(2, Math.round(rise / .2)), hex = WHITE, tread = 'teak', open = false, turn = 0 } = {}) {
  b.group([x, y, z], turn, g => { if (g.far) { const k = 3; for (let i = 0; i < k; i++) g.add('gel', box(w, rise * (i + 1) / k, run / k, hex, 0, rise * (i + 1) / k / 2, -run * (i + .5) / k)); return; }
    for (let i = 0; i < n; i++) { const top = rise * (i + 1) / n, d = run / n; if (open) g.add('gel', box(w, .04, d * 1.1, hex, 0, top - .02, -d * (i + .5))); else g.add('gel', box(w, top, d, hex, 0, top / 2, -d * (i + .5))); if (tread) g.add(tread, box(w - .06, .012, d - .03, TEAK, 0, top + .006, -d * (i + .5))); }
    if (open) for (const s of [-1, 1]) g.add('chrome', rod([s * w / 2, 0, 0], [s * w / 2, rise, -run], .03, STEEL, .03, 5)); });
}

const FLAGS = {
  spain: (u, v) => v > .25 && v < .75 ? 0xf2b705 : 0xb3121c,
  red: (u, v) => { if (u > .5 || v < .5) return 0xb8142a; const a = Math.abs(u - .25) / .25, c = Math.abs(v - .75) / .25; return a < .12 || c < .17 ? 0xc8102e : a < .24 || c < .34 || Math.abs(a - c) < .17 ? 0xf0eee8 : 0x1c2f63; },
  malta: u => u < .5 ? 0xf0eee8 : 0xb8142a,
  netherlands: (u, v) => v > .667 ? 0xa91f32 : v > .333 ? 0xf0eee8 : 0x1e4785,
  france: u => u < .333 ? 0x1f3a7a : u < .667 ? 0xf0eee8 : 0xc0202c,
  germany: (u, v) => v > .667 ? 0x17181a : v > .333 ? 0xb8141c : 0xf0c400,
  vincent: (u, v) => { if (u < .25) return 0x1f4fa0; if (u > .75) return 0x1c7a3c; return [[.4, .66], [.6, .66], [.5, .38]].some(([x, y]) => Math.abs(u - x) / .085 + Math.abs(v - y) / .22 < 1) ? 0x1c7a3c : 0xf0cf1c; },
  italy: u => u < .333 ? 0x118a45 : u < .667 ? 0xf0eee8 : 0xc4212c,
};
/** The ensign on its staff at the stern. `cells` [along, up]: into how many patches the cloth is cut; fewer are cheaper but must still meet the stripes. */
export function ensign(b, [x, y, z], { kind = 'spain', long = .9, staff = 1.3, lean = .22, cells } = {}) {
  const tip = [x, y + staff, z + staff * lean]; b.add(b.far ? 'gel' : 'timber', pipe([[x, y, z], tip], b.far ? .03 : .016, 0x8a5a30, b.far ? 3 : 6));
  const n = cells?.[0] ?? (b.far ? 3 : kind === 'red' ? 26 : 12), m = cells?.[1] ?? (b.far ? 2 : kind === 'red' ? 18 : 8), high = long * .66, at = (u, v) => { const w = Math.sin(u * 7 + v * 1.6) * .07 * u * long, drop = u * u * .34 * long; return [x + w + u * long * .16, tip[1] - .06 - high * (1 - v) - drop - (1 - v) * 0, tip[2] - (staff * lean) * (1 - v) * high / staff + u * long * .86]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const hex = FLAGS[kind]((i + .5) / n, (j + .5) / m), q = [[at(i / n, j / m), at((i + 1) / n, j / m)], [at(i / n, (j + 1) / m), at((i + 1) / n, (j + 1) / m)]]; b.add(b.far ? 'gel' : 'cloth', sheet(q, hex), sheet(q, hex, true)); }
}

export function dome(b, [x, y, z], r = .3, { hex = 0xf4f4f1, foot = .12 } = {}) { const f = b.far; b.add('gel', lathe([[r * .5, 0], [r * .5, foot], [r * .92, foot + r * .25], [r, foot + r * .75], [r * .94, foot + r * 1.15], [r * .72, foot + r * 1.55], [r * .4, foot + r * 1.8], [.001, foot + r * 1.9]].filter((_, i) => !f || i % 2 === 1 || i === 0), hex, f ? 7 : 16, x, y, z)); }
/** An open radar scanner on its pedestal, `w` wide. */
export function scanner(b, [x, y, z], w = 1.8, turn = .5) { b.add('gel', cyl(.13, .17, .28, WHITE, b.far ? 5 : 10, x, y + .14, z), put(b.far ? box(w, .12, .1, WHITE) : pad(w, .11, .13, WHITE, 0, -.05, 0, { soft: .035 }), { at: [x, y + .36, z], rot: [0, turn, 0] })); }
export function aerial(b, [x, y, z], long = 2.4, lean = 0) { b.add('gel', pipe([[x, y, z], [x, y + long, z + lean]], b.far ? .02 : u => .014 * (1 - u * .6), 0xf0f0ee, b.far ? 3 : 4)); }
export function horn(b, [x, y, z]) { b.near('chrome', () => put([cyl(.03, .07, .34, STEEL, 10, -.07, 0, 0, Math.PI / 2), cyl(.03, .06, .26, STEEL, 10, .08, 0, 0, Math.PI / 2)], { at: [x, y, z] })); }
export function searchlight(b, [x, y, z]) { b.near('gel', () => [cyl(.13, .13, .2, WHITE, 12, x, y + .28, z, Math.PI / 2), cyl(.05, .07, .18, WHITE, 8, x, y + .09, z)]); b.near('pane', () => cyl(.115, .115, .01, 0x0b0d0f, 12, x, y + .28, z - .105, Math.PI / 2)); }
/** Navigation lights on the mast and at the bow. */
export function anchorlight(b, at) { b.add('glow', ball(b.far ? .09 : .045, 0xfff4dc, ...at)); }
/** A line of light that shows at night, under a rail or a step. */
export function strip(b, path, r = .012, hex = 0xffdca6, twice = true) { b.add('glow', sides(pipe(path, b.far ? r * 2.5 : r, hex, 3), twice)); }

/** Round or square deck hatch of dark glass. */
export function hatch(b, [x, y, z], w = .5, d = .5, tilt = 0) { b.near('gel', () => put(pad(w + .08, .05, d + .08, 0xdfe1e0, 0, 0, 0, { soft: .02 }), { at: [x, y, z], rot: [tilt, 0, 0] })); b.near('pane', () => put(box(w, .012, d, 0x14191d, 0, .052, 0), { at: [x, y, z], rot: [tilt, 0, 0] })); }

export function windlass(b, [x, y, z], s = 1) { b.near('chrome', () => put([cyl(.09, .11, .2, STEEL, 12, 0, .1, 0), cyl(.13, .13, .04, STEEL, 12, 0, .21, 0), box(.09, .04, .7, 0x9b9fa2, 0, .02, -.45)], { at: [x, y, z], scale: s })); }
/** Anchor in its roller at the stem. */
export function anchor(b, [x, y, z], s = 1) { b.near('metal', () => put([rod([0, 0, .5], [0, -.08, -.25], .025, 0xb9bdc0, .025, 6), put(sheet([[[0, 0, -.32], [.2, .02, .1]], [[0, -.16, .1], [.06, -.06, .16]]], 0xaeb3b6), {}), put(sheet([[[0, 0, -.32], [-.2, .02, .1]], [[0, -.16, .1], [-.06, -.06, .16]]], 0xaeb3b6, true), {})], { at: [x, y, z], scale: s })); }

export function wheel(b, [x, y, z], r = .22, { lean = .5, spokes = 3, hex = 0x25282a } = {}) { b.near('leather', () => put(torus(r, .016, hex), { at: [x, y, z], rot: [-lean, 0, 0] })); b.near('chrome', () => put(Array.from({ length: spokes }, (_, i) => { const a = i / spokes * Math.PI * 2 + Math.PI / 2; return rod([0, 0, -.03], [Math.cos(a) * r, Math.sin(a) * r, 0], .009, STEEL, .009, 4); }), { at: [x, y, z], rot: [-lean, 0, 0] })); }
/** A helm seat with a bolster, facing the bow. */
export function helmseat(b, [x, y, z], hex = CREAM, w = .55) { b.near('gel', () => box(w * .7, .5, .4, WHITE, x, y + .25, z)); b.near('leather', () => [pad(w, .16, .5, hex, x, y + .5, z, { soft: .05 }), put(pad(w, .55, .14, hex, 0, 0, 0, { soft: .05 }), { at: [x, y + .62, z + .22], rot: [.14, 0, 0] })]); }

/** An outboard motor hanging on a transom at [x, y, z]: y is the top of the transom. `tilt` lifts its leg out of the water. */
export function outboard(b, [x, y, z], s = 1, { hex = 0x17191b, tilt = .55, stripe = 0xc9ccce } = {}) {
  const parts = [], cap = (rows, colour) => { const R = rows.map(([yy, w, d, dz]) => Array.from({ length: 11 }, (_, j) => { const a = j / 10 * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), e = v => Math.sign(v) * Math.abs(v) ** .6; return [e(c) * w, yy, dz + e(q) * d]; })); return sheet(R, colour, true, true); };
  parts.push(cap([[.12, .001, .001, .22], [.12, .2, .3, .22], [.34, .21, .34, .22], [.56, .19, .31, .24], [.68, .13, .22, .25], [.72, .001, .001, .25]], hex));
  if (!b.far) parts.push(cap([[.3, .214, .344, .22], [.325, .214, .344, .22]], stripe));
  parts.push(cap([[-.75, .035, .16, .26], [-.5, .045, .14, .24], [.13, .09, .17, .22]], hex)); if (!b.far) { parts.push(cap([[-.42, .11, .26, .3], [-.405, .11, .26, .3]], hex), put(cap([[0, .001, .001, 0], [.06, .06, .06, 0], [.34, .055, .055, 0], [.42, .001, .001, 0]], hex), { at: [0, -.66, .08], rot: [Math.PI / 2, 0, 0] }), box(.26, .3, .1, 0x2b2d30, 0, 0, .02)); }
  b.add('gel', put(parts, { at: [x, y, z], rot: [-tilt, 0, 0], scale: s }));
}

/** Lettering on the stern or the side: `turn` 0 faces aft. */
export function name(b, at, text, { w = 2, h = .3, turn = 0, tilt = 0, colour = '#20262b', font = `600 78px ${FONT}`, sub, space = '10px', key = text } = {}) {
  if (b.far) return;
  b.extra.push(decal(put(card(w, h), { at, rot: [tilt, turn, 0] }), 1024, Math.max(32, Math.round(1024 * h / w)), (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = colour; c.textAlign = 'center'; c.textBaseline = 'middle'; try { c.letterSpacing = space; } catch {} const fit = (words, face, y, size) => { c.font = face.replace(/\d+px/, `${size}px`); const m = c.measureText(words).width; if (m > W * .96) c.font = face.replace(/\d+px/, `${size * W * .96 / m}px`); c.fillText(words, W / 2, y); }; if (sub) { fit(text, font, H * .36, H * .6); fit(sub, `500 40px ${FONT}`, H * .84, H * .24); } else fit(text, font, H * .53, H * .82); }, { clear: true, rough: .35, key: `boat-${key}-${colour}` }));
}

/** A white liferaft canister on its cradle. */
export function raft(b, [x, y, z], turn = 0, s = 1) { b.near('gel', () => put([-1, 0, 1].map(i => cyl(i ? .3 : .315, i ? .3 : .315, i ? .5 : .08, WHITE, 14, i * .29, .34, 0, 0, 0, Math.PI / 2)), { at: [x, y, z], rot: [0, turn, 0], scale: s })); }
export { STEEL, WHITE, CREAM, TEAK };
