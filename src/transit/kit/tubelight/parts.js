// Pieces the halls are put together from: steps, moving stairs, rails, gates, machines, panelled walls. Each stands in the frame it is given (Bag.frame): it begins at the origin and runs or climbs towards -z.
import { K } from './light.js';
import { board } from './mesh.js';

export const STEEL = { c: 0xc4c2bc, gl: .86, k: K.STEEL }, DULL = { c: 0x8f8d87, gl: .62, k: K.STEEL }, BLACK = { c: 0x17171a, gl: .5 }, RUBBER = { c: 0x111113, gl: .62 }, WHITE = { c: 0xdedbd2, gl: .55 };
const range = (a, b, d) => { const r = []; for (let v = a; v < b - 1e-6; v += d) r.push(v); return r; };

/** Fixed steps, x0 to x1, up by `rise` in n steps of depth d, with landings of 1.2 m after the steps named in `rest`. Gives how far they reach. kind: what tread and riser are made of. */
export function steps(B, x0, x1, rise, n, d, rest = [], tread = { c: 0x4a4a4d, gl: .42, k: K.STONE }, riser = { c: 0x232326, gl: .4, k: K.STONE }, nose = null, narrow = null) {
  const h = rise / n; let z = 0, y = 0;
  for (let i = 0; i < n; i++) { B.quad([[x0, y, -z], [x1, y, -z], [x1, y + h, -z], [x0, y + h, -z]], [0, 0, 1], riser); B.shade([[x0, y + h - .001, -z + .017], [x1, y + h - .001, -z + .017], [x1, y + h * .35, -z + .017], [x0, y + h * .35, -z + .017]], [0, 0, 1], .4); y += h; const w = d + (rest.includes(i + 1) ? 1.2 : 0); B.shade([[x0, y + .004, -z - w], [x1, y + .004, -z - w], [x1, y + .004, -z - w + .2], [x0, y + .004, -z - w + .2]], [0, 1, 0], .6); B.quad([[x0, y, -z + .015], [x1, y, -z + .015], [x1, y, -z - w], [x0, y, -z - w]], [0, 1, 0], tread); if (nose) B.box([x0, y - .012, -z], [x1, y + .003, -z + .04], nose, 'x-x+z-'); z += w; if (narrow && rest.includes(i + 1)) { const [a, b] = narrow; for (const [p, q, s] of [[x0, a, 1], [b, x1, -1]]) if (q - p > .02) { if (narrow[2] === 'low' && s < 0) { const e = -z - (n - i - 1) * d, k = { c: 0x5a5753, gl: .4 }; B.quad([[p, y, -z], [q, y, -z], [q, y + .75, -z], [p, y + .75, -z]], [0, 0, 1], k); B.quad([[p, y, -z], [p, rise, e], [p, rise + .75, e], [p, y + .75, -z]], [-1, 0, 0], k); B.quad([[p, y + .75, -z], [q, y + .75, -z], [q, rise + .75, e], [p, rise + .75, e]], [0, 1, 0], { c: 0xb0aea8, gl: .7, k: K.STEEL }); B.quad([[p, rise, e], [q, rise, e], [q, rise + .75, e], [p, rise + .75, e]], [0, 0, -1], k); continue; } B.quad([[p, y, -z], [q, y, -z], [q, rise + 2.3, -z], [p, rise + 2.3, -z]], [0, 0, 1], { c: 0xdedbd2, gl: .55 }); const w = s > 0 ? q : p; B.quad([[w, y, -z], [w, y, -z - (n - i - 1) * d], [w, rise + 2.3, -z - (n - i - 1) * d], [w, rise + 2.3, -z]], [s, 0, 0], { c: 0xdedbd2, gl: .55 }); } [x0, x1] = narrow; } }
  return z;
}
/** Where the steps lie at each step, for rails and walls: [[z, y], ...] of the slope. */
export const slope = (rise, n, d, rest = []) => { const p = [[0, 0]]; let z = 0, y = 0; for (let i = 0; i < n; i++) { y += rise / n; z += d; if (rest.includes(i + 1)) { p.push([z, y]); z += 1.2; p.push([z, y]); } } p.push([z, y]); return p; };

/** Two bars of steel along a slope, bent round at both ends. */
export function rail(B, x, line, { side = 1, wall = true, up = 1.0, low = .72, r = .021, posts = !wall } = {}) {
  const P = line.map(([z, y]) => [x, y, -z]), first = P[0], last = P[P.length - 1], over = [x, last[1], last[2] - .3], before = [x, first[1], first[2] + .32], all = [before, ...P, over], at = h => all.map(p => [p[0], p[1] + h, p[2]]);
  const a = at(up), b = at(low), m = (up + low) / 2, q = (up - low) / 2, cap = (z, y, s) => Array.from({ length: 5 }, (_, i) => { const t = (i + 1) / 6 * Math.PI; return [x, y + m + q * Math.cos(t), z + s * q * Math.sin(t)]; });
  B.tube([...a.slice().reverse(), ...cap(before[2], before[1], 1), ...b], r, STEEL, 9);
  for (let i = 1; i < all.length; i++) { const [p, e] = [all[i - 1], all[i]], L = Math.hypot(e[1] - p[1], e[2] - p[2]), n = Math.max(1, Math.round(L / 1.4)); for (let k = 0; k < n; k++) { const t = (k + .5) / n, y = p[1] + (e[1] - p[1]) * t, z = p[2] + (e[2] - p[2]) * t; if (posts) B.tube([[x, y - .02, z], [x, y + up, z]], .016, STEEL, 7); else { B.tube([[x, y + up - .03, z], [x + side * .07, y + up - .07, z]], .008, STEEL, 5); B.tube([[x, y + low - .02, z], [x + side * .07, y + low - .06, z]], .008, STEEL, 5); } } }
}

/** A moving stair 1 m wide in the clear: from the origin at its middle, climbing towards -z, with its glass and black hand rails. number: painted on its end. Its steps are in `moving` (one bag of steps that slides along the slope). */
export function escalator(B, M, rise, at, number = '', A = 1.0) {
  const run = rise / Math.tan(Math.PI / 6), Z = A + run + A, top = z => z < A ? 0 : z > A + run ? rise : (z - A) * Math.tan(Math.PI / 6);
  const soft = (z, h) => { let s = 0; for (let i = -4; i <= 4; i++) s += top(z + i * .14); return s / 9 + h; };
  const zs = range(-.35, Z + .36, .19); zs.push(Z + .35);
  for (const s of [1, -1]) { const x0 = s * .50, x1 = s * .60, x2 = s * .74; const line = h => zs.map(z => soft(z, h));
    const lo = line(.06), mid = line(.20), hi = line(.88); for (let i = 0; i + 1 < zs.length; i++) { const a = -zs[i], b = -zs[i + 1];
      B.quad([[x0, lo[i] - .30, a], [x0, lo[i + 1] - .30, b], [x0, mid[i + 1], b], [x0, mid[i], a]], [-s, 0, 0], { ...DULL, c: 0x3c3b39 }); B.quad([[x0, mid[i], a], [x0, mid[i + 1], b], [x1, mid[i + 1] + .02, b], [x1, mid[i] + .02, a]], [-s * .1, 1, 0], { ...DULL, c: 0x6f6c67, gl: .7 });
      for (const [x, to] of [[x1, -s], [x1 + s * .02, s]]) B.quad([[x, mid[i], a], [x, mid[i + 1], b], [x, hi[i + 1], b], [x, hi[i], a]], [to, 0, 0], { c: 0x39362f, gl: .86 }); B.quad([[x1 + s * .02, mid[i] + .02, a], [x1 + s * .02, mid[i + 1] + .02, b], [x2, mid[i + 1] + .02, b], [x2, mid[i] + .02, a]], [0, 1, 0], STEEL); B.quad([[x2, lo[i] - .35, a], [x2, lo[i + 1] - .35, b], [x2, mid[i + 1] + .02, b], [x2, mid[i] + .02, a]], [s, 0, 0], { c: 0x2a2a2c, gl: .5 }); }
    const X = x1 + s * .01, loop = zs.map((z, i) => [X, hi[i] + .02, -z]), end = (z, y, dir) => Array.from({ length: 13 }, (_, i) => { const t = (i + 1) / 14 * Math.PI; return [X, y + .56 + .34 * Math.cos(t), z + dir * .34 * Math.sin(t)]; });
    B.tube([[X, loop[0][1] - .68, loop[0][2] - .2], ...end(loop[0][2], hi[0] - .88, 1).reverse(), ...loop, ...end(loop[loop.length - 1][2], hi[hi.length - 1] - .88, -1), [X, loop[loop.length - 1][1] - .68, loop[loop.length - 1][2] + .2]], .042, RUBBER, 8); B.tube(loop.map(p => [p[0], p[1] - .05, p[2]]), .03, STEEL, 6);
    const disc = (z, y) => { for (const [x, to] of [[X - .012, -1], [X + .012, 1]]) B.shape(Array.from({ length: 28 }, (_, i) => { const t = i / 28 * 2 * Math.PI; return [z + .32 * Math.cos(t), y + .56 + .32 * Math.sin(t)]; }), [], (a, b) => [x, b, a], [to, 0, 0], { c: 0x39362f, gl: .86 }); }; disc(loop[0][2], hi[0] - .88); disc(loop[loop.length - 1][2], hi[hi.length - 1] - .88);
    B.box([Math.min(x0, x2) - .01, -.02, .30], [Math.max(x0, x2) + .01, .18, .62], RUBBER, 'y-'); board(B, at, 'steps', [x0 - s * .004, .20, .05], .62, .09, [-s, 0, 0], [0, 0, s]); board(B, at, 'noway', [x0 + s * .07, rise + .55, -Z - .34], .24, .24, [-s, 0, 0], [0, 0, s], { y: 2 }); }
  for (const [z, y] of [[0, 0], [-Z, rise]]) B.quad([[-.5, y + .006, z + (z ? .55 : 1.5)], [.5, y + .006, z + (z ? .55 : 1.5)], [.5, y + .006, z - (z ? 1.5 : .55)], [-.5, y + .006, z - (z ? 1.5 : .55)]], [0, 1, 0], { k: K.RUBBER, c: 0x9fa1a2, gl: .74, y: 82, z: 14 }, [[0, 0], [1, 0], [1, 2], [0, 2]].map(([a, b]) => [b * .5, a * .34]));
  const d = .40, h = d * Math.tan(Math.PI / 6), n = Math.ceil(run / d) + 1; for (let i = -3; i < n; i++) { const z = -A - i * d, y = i * h; M.quad([[-.49, y + h, z], [.49, y + h, z], [.49, y + h, z - d], [-.49, y + h, z - d]], [0, 1, 0], { k: K.RUBBER, c: 0x4c4b4e, gl: .5, y: 45, z: 13 }, [[0, 0], [.98, 0], [.98, .33], [0, .33]]); M.quad([[-.49, y, z], [.49, y, z], [.49, y + h, z], [-.49, y + h, z]], [0, 0, 1], { k: K.RUBBER, c: 0x38373a, gl: .5, y: 50, z: 13 }, [[0, .02], [.98, .02], [.98, .2], [0, .2]]); for (const e of [-1, 1]) M.box([e * .45 - .035, y + h + .001, z - .06], [e * .45 + .035, y + h + .003, z], { c: 0xb8a51c }, 'y-'); M.box([-.49, y + h + .001, z - .03], [.49, y + h + .003, z - .012], { c: 0x9a8c22 }, 'y-'); }
  return { length: Z, slide: [d, h] };
}

/** A wall from a to b ([x, z]), y0 to y1, of upright panels w wide. look: letters that come again and again: w white, y yellow, d dark; joints dark. */
export function panelled(B, a, b, y0, y1, to, look = 'w', w = .62, { joint = 0x2a2826, foot = true, gl = .62 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / w)), P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], N = [to[0], 0, to[1]];
  for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n), c = look[i % look.length], o = { gl, seed: i * 31 + look.length, c: c === 'y' ? 0xeebc0a : c === 'Y' ? 0xe9c010 : c === 'd' ? 0x232225 : i % 3 ? 0xdedbd3 : 0xd8d5cc }; B.quad([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], N, o); const e = .0075 / (L / n), r = P((i + e) / n), l = P((i - e) / n), f = (v, k) => [v[0] + to[0] * .003, k, v[1] + to[1] * .003]; if (i) B.quad([f(l, y0), f(r, y0), f(r, y1), f(l, y1)], N, { c: joint, gl: .3 }); }
  B.corner(a, b, y0, y1, to, .5); if (foot) B.quad([[a[0] + to[0] * .012, y0, a[1] + to[1] * .012], [b[0] + to[0] * .012, y0, b[1] + to[1] * .012], [b[0] + to[0] * .012, y0 + .10, b[1] + to[1] * .012], [a[0] + to[0] * .012, y0 + .10, a[1] + to[1] * .012]], N, { ...DULL, c: 0x817e78 });
}
/** A plain face from a to b. */
export const face = (B, a, b, y0, y1, to, o, len = Math.hypot(b[0] - a[0], b[1] - a[1])) => { if (y1 - y0 > 1.8) B.corner(a, b, y0, y1, to, .32); B.quad([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], [to[0], 0, to[1]], o, [[0, y0], [len, y0], [len, y1], [0, y1]]); };

/** A row of tubes from a to b ([x, y, z]) under a steel tray. */
export function tubes(B, a, b, { tray = 0x6b6964, wide = .16, y = 190, c = 0xfffcf2 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L / 1.26)), P = t => a.map((v, i) => v + (b[i] - v) * t), d = [(b[0] - a[0]) / L, (b[2] - a[2]) / L], s = [d[1] * wide / 2, -d[0] * wide / 2], u = (p, k, h) => [p[0] + s[0] * k, p[1] + h, p[2] + s[1] * k];
  for (let i = 0; i < n; i++) B.tube([P((i + .03) / n), P((i + .97) / n)], .016, { c, k: K.GLOW, y }, 6);
  B.quad([u(a, -1, .06), u(b, -1, .06), u(b, 1, .06), u(a, 1, .06)], [0, -1, 0], { c: 0xc9c7c0, gl: .7, k: K.STEEL }); for (const k of [-1, 1]) { B.quad([u(a, k, .02), u(b, k, .02), u(b, k, .14), u(a, k, .14)], [s[0] * k, 0, s[1] * k], { c: tray, gl: .5 }); B.quad([u(a, k, .02), u(b, k, .02), u(b, k * .94, .06), u(a, k * .94, .06)], [-s[0] * k, 0, -s[1] * k], { c: tray, gl: .5 }); } B.quad([u(a, -1, .14), u(b, -1, .14), u(b, 1, .14), u(a, 1, .14)], [0, 1, 0], { c: tray });
}
/** The light of such a row, for material(). */
export const glow = (a, b, power = 2, color = [1, .925, .83], o = {}) => ({ a, b, color, power, width: .016, every: 1.26, side: 3, ...o });

/** A way through the gates: cabinet i of a row along x, people pass along z; it stands from z 0 to 1.9 and one comes in from +z. sign: what its face shows, 'go' or 'stop' or nothing. */
export function cabinet(B, at, x, sign, sign2, number = '') {
  const w = .14, h = .98, S = { c: 0xb2b1af, gl: .84, k: K.STEEL }, o = (p, q, s) => B.box(p, q, { ...S, seed: x * 9 }, s);
  B.under(x - w, 0, x + w, 1.9, .003, .75, .28); o([x - w, .04, 0], [x + w, h, 1.90], 'y-'); B.box([x - w + .02, 0, .03], [x + w - .02, .04, 1.87], BLACK, 'y-y+'); for (const [z0, z1, f] of [[.52, .72, 1], [1.38, 1.18, -1]]) { const a = [x - w, h, z0], b = [x + w, h, z0], c = [x + w, h + .13, z1], d = [x - w, h + .13, z1]; B.quad([a, b, c, d], [0, 1, -f], { c: 0xb5b2ab, gl: .6 }); B.quad([[x - w * .5, h + .045, z0 + (z1 - z0) * .34], [x + w * .8, h + .045, z0 + (z1 - z0) * .34], [x + w * .8, h + .095, z0 + (z1 - z0) * .72], [x - w * .5, h + .095, z0 + (z1 - z0) * .72]].map(p => [p[0], p[1] + .006, p[2]]), [0, 1, -f], { c: 0x23262a, gl: .8 }); for (const e of [-1, 1]) B.quad([[x + e * w, h, z0], [x + e * w, h + .13, z1], [x + e * w, h + .13, .95], [x + e * w, h, .95]], [e, 0, 0], S); } B.quad([[x - w, h + .13, .72], [x + w, h + .13, .72], [x + w, h + .13, 1.18], [x - w, h + .13, 1.18]], [0, 1, 0], S);
  for (const e of [-1, 1]) for (const [y, zs] of [[.80, [.25, 1.0, 1.25, 1.5]], [.52, [.95, 1.2, 1.45]], [.48, [.25]]]) for (const z of zs) B.quad([[x + e * (w + .002), y, z - .07], [x + e * (w + .002), y, z + .07], [x + e * (w + .002), y + .022, z + .07], [x + e * (w + .002), y + .022, z - .07]], [e, 0, 0], BLACK);
  for (const [z, f, s] of [[-.003, -1, sign], [1.903, 1, sign2]]) if (s) board(B, at, s, [x, .72, z], .15, .15, [0, 0, f], [-f, 0, 0], { z: 55 }); B.box([x - .075, h - .06, -.012], [x + .075, h - .025, .0], { c: 0xe08a1a }, 'z+');
}
/** The panes over the gates: glass, for a bag of its own that is drawn last. */
export function panes(G, x, open = .0) { const o = { c: 0xb9c6c4, gl: .95, y: 62 }; for (const e of [-1, 1]) G.quad([[x + e * .10, 1.08, .72], [x + e * .10, 1.08, 1.2], [x + e * .10, 1.78, 1.2], [x + e * .10, 1.78, .72]], [e, 0, 0], o); G.quad([[x + .102, 1.56, .72], [x + .102, 1.56, 1.2], [x + .102, 1.78, 1.2], [x + .102, 1.78, .72]], [1, 0, 0], { ...o, c: 0xe6ecea, y: 175 }); }
export const posts = (B, x) => { for (const z of [.72, 1.2]) for (const e of [-1, 1]) B.box([x + e * .10 - .012, 1.05, z - .012], [x + e * .10 + .012, 1.80, z + .012], { c: 0x2b2a2a, gl: .6 }); };

/** A red ticket machine against a wall at z = 0, facing +z, its middle at x. */
export function machine(B, at, x, d = .72, tall = 1) {
  const w = .43, red = { c: 0xc0121f, gl: .72 }, wh = { c: 0xf6f3ec, gl: .6 }, top = 1.86 * tall, pro = [[0, .0], [d, .0], [d, .92], [d - .22, top], [0, top]]; for (const e of [-1, 1]) B.shape(pro.map(([z, y]) => [z, y]), [], (z, y) => [x + e * w, y, z], [e, 0, 0], e < 0 ? wh : wh);
  B.under(x - w, 0, x + w, d, .003, .7, .3); B.quad([[x - w, .10, d], [x + w, .10, d], [x + w, .92, d], [x - w, .92, d]], [0, 0, 1], red); const r = at.machine; B.quad([[x - w, .92, d], [x + w, .92, d], [x + w, top, d - .22], [x - w, top, d - .22]], [0, .2, 1], { k: K.SIGN, gl: .7 }, [[r[0], r[1] + (r[3] - r[1]) * .40], [r[2], r[1] + (r[3] - r[1]) * .40], [r[2], r[3]], [r[0], r[3]]]); B.quad([[x - w + .1, .52, d + .002], [x + w - .1, .52, d + .002], [x + w - .1, .68, d + .002], [x - w + .1, .68, d + .002]], [0, 0, 1], BLACK); B.box([x - w - .01, 0, 0], [x + w + .01, .10, d + .02], { c: 0x9d0d17, gl: .5 }, 'y-'); B.quad([[x - w, top, 0], [x + w, top, 0], [x + w, top, d - .22], [x - w, top, d - .22]], [0, 1, 0], red);
  for (const e of [-1, 1]) { const [u0, v0, u1, v1] = at['tmb-side']; B.quad([[x + e * (w + .003), .40, e > 0 ? d - .06 : .06], [x + e * (w + .003), .40, e > 0 ? .06 : d - .06], [x + e * (w + .003), 1.0, e > 0 ? .06 : d - .06], [x + e * (w + .003), 1.0, e > 0 ? d - .06 : .06]], [e, 0, 0], { k: K.SIGN, gl: .6 }, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
}
/** A flat floor of square tiles. */
export const floor = (B, x0, z0, x1, z1, y, o) => B.quad([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, 1, 0], o, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
export const ceiling = (B, x0, z0, x1, z1, y, o) => B.quad([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, -1, 0], o, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
/** The guiding strip for the blind, from a to b. */
export const guide = (B, [ax, az], [bx, bz], y, c = 0x8e867c, w = .34) => { const L = Math.hypot(bx - ax, bz - az), d = [(bx - ax) / L, (bz - az) / L], n = [-d[1] * w / 2, d[0] * w / 2]; B.quad([[ax - n[0], y + .004, az - n[1]], [ax + n[0], y + .004, az + n[1]], [bx + n[0], y + .004, bz + n[1]], [bx - n[0], y + .004, bz - n[1]]], [0, 1, 0], { k: K.RUBBER, c, gl: .55, z: c === 0x8e867c ? 23 : 0 }, [[0, 0], [w, 0], [w, L], [0, L]]); };
export { range };
