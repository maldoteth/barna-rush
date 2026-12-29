// The small sounds of the mischief, worked out as numbers in the way of src/play/noise.js.
import { bq, dice } from '../sound/cook.js';
const TAU = Math.PI * 2, SR = 32000, F = sec => new Float32Array(Math.round(sec * SR)), done = d => { let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] *= .5 / (m || 1); return { sr: SR, ch: [d], loop: false }; };
/** A note that slides through the pitches of f, each [seconds, hertz], with body b (share of overtones) and breath. */
function voice(sec, f, { b = .4, breath = 0, trem = 0, seed = 1, on = .01, off = .04 }) { const r = dice(seed), d = F(sec); let p = 0, j = 0; for (let i = 0; i < d.length; i++) { const t = i / SR; while (j < f.length - 2 && t > f[j + 1][0]) j++; const [t0, a] = f[j], [t1, c] = f[j + 1], h = a + (c - a) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0))); p += h / SR; const w = TAU * p; d[i] = (Math.sin(w) + b * Math.sin(w * 2) + b * b * Math.sin(w * 3) + b * b * .8 * Math.sin(w * 4) + (r() * 2 - 1) * breath) * Math.min(1, t / on) * Math.min(1, (sec - t) / off) * (1 - trem * (.5 + .5 * Math.sin(TAU * 27 * t))); } return d; }
const join = (...L) => { const d = F(Math.max(...L.map(([at, q]) => at + q.length / SR)) + .01); for (const [at, q, g = 1] of L) for (let i = 0, o = Math.round(at * SR); i < q.length; i++) d[o + i] += q[i] * g; return d; };
const wet = (sec, f0, f1, seed) => { const r = dice(seed), d = F(sec); let s = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length, c = f0 + (f1 - f0) * u; s += ((r() * 2 - 1) - s) * c; d[i] = s * (1 - u) ** 2.6 * Math.min(1, i / 30); } return d; };
const RECIPES = {
  plip: () => voice(.09, [[0, 900], [.09, 380]], { b: .1, on: .004, off: .05 }), // it leaves
  splat: () => join([0, bq(wet(.16, .75, .12, 11), SR, 'bp', 900, .5, true), 1], [.012, voice(.07, [[0, 240], [.07, 95]], { b: .2, on: .002 }), .5], [.05, bq(wet(.12, .5, .1, 12), SR, 'bp', 2300, 1.2, true), .5], [.11, bq(wet(.06, .5, .1, 13), SR, 'bp', 3000, 2, true), .25]),
  peck: () => join([0, bq(wet(.03, .9, .4, 21), SR, 'bp', 2600, 2, true)], [.09, bq(wet(.03, .9, .4, 22), SR, 'bp', 2300, 2, true), .8]),
  gulp: () => join([0, voice(.08, [[0, 210], [.08, 420]], { b: .15 })], [.1, voice(.1, [[0, 330], [.1, 160]], { b: .2 }), .9]),
  coo: () => bq(join([0, voice(.3, [[0, 270], [.12, 340], [.3, 300]], { b: .22, breath: .06, trem: .5 })], [.36, voice(.62, [[0, 300], [.2, 390], [.62, 285]], { b: .22, breath: .06, trem: .55, seed: 2 })]), SR, 'bp', 420, .8, true),
  mew: () => bq(join(...[0, .34, .62, .86].map((t, i) => [t, voice(.3 - i * .04, [[0, 760 + i * 30], [.07, 1180], [.26, 820]], { b: .75, breath: .1, seed: 30 + i }), 1 - i * .15])), SR, 'bp', 1900, .5, true),
  kek: () => join(...Array.from({ length: 9 }, (_, i) => [i * .125, voice(.085, [[0, 1500], [.03, 2050], [.085, 1450]], { b: .8, breath: .35, seed: 40 + i, on: .004, off: .03 }), .7 + .3 * Math.sin(i / 8 * Math.PI)])),
  whistle: () => join([0, voice(.22, [[0, 2750], [.05, 2950], [.22, 2920]], { b: .15, breath: .16, trem: .75, seed: 51 })], [.3, voice(.5, [[0, 2780], [.08, 2980], [.5, 2900]], { b: .15, breath: .16, trem: .75, seed: 52 })]),
  hiss: () => { const r = dice(61), d = F(.5); for (let i = 0; i < d.length; i++) d[i] = (r() * 2 - 1) * Math.sin(Math.PI * Math.min(1, i / d.length)) ** .6; return bq(d, SR, 'bp', 4200, .8, true); },
};
/** Puts them into the bank, one at a time so that no frame waits long. */
export async function cookMischief(bank, rest = () => new Promise(r => setTimeout(r))) { for (const k in RECIPES) { bank['pigeon-' + k] ??= done(RECIPES[k]()); await rest(); } }
