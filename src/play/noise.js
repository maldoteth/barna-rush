// The short sounds of a street that answers, worked out as numbers in the way of src/sound/cook.js: five horns, two dogs, hands that clap, somebody who hits the ground.
import { bq, dice } from '../sound/cook.js';
const TAU = Math.PI * 2, SR = 32000, F = n => new Float32Array(Math.round(n));
/** One steady tone added to d, swelling in and dying off. */
function tone(d, f, a, q, on, off) { const n = d.length, w = TAU * f / SR, k = 2 * Math.cos(w), A = on * SR, B = off * SR; let y1 = Math.sin(q - w), y2 = Math.sin(q - 2 * w); for (let i = 0; i < n; i++) { const y = k * y1 - y2; y2 = y1; y1 = y; d[i] += y * a * Math.min(1, i / A) * Math.min(1, (n - i) / B); } }
const done = d => { let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] *= .5 / (m || 1); return { sr: SR, ch: [d], loop: false }; };
/** A horn: notes in hertz; mid and wide say where its rasp lies; low: how much body it has under that; air: hiss of a horn blown with air. */
function horn({ notes, mid, wide, low, air = 0, on = .004, off = .03 }, sec, seed) {
  const r = dice(seed), d = F(sec * SR); for (const f of notes) for (let h = 1; h * f < 8000 && h < 26; h++) { const a = Math.exp(-(Math.log(h * f / mid) ** 2) / wide) + low / h; if (a > .02) for (const s of [-1, 1]) tone(d, f * h * (1 + s * .0007 * r()), a / 2, r() * TAU, on + h * .001, off); }
  if (air) { const n = F(d.length); for (let i = 0; i < n.length; i++) n[i] = (r() * 2 - 1) * Math.min(1, i / 900) * Math.min(1, (n.length - i) / 2600); const b = bq(n, SR, 'bp', 1500, .7, true); for (let i = 0; i < d.length; i++) d[i] += b[i] * air; } return done(d);
}
/** small: one thin note. big: two full ones, a third apart. taxi: two hard bright ones. bus: low, blown with air. scooter: a squeak from a small plate. */
export const HORNS = {
  small: { notes: [415], mid: 2500, wide: .5, low: .12 }, big: { notes: [349, 440], mid: 1500, wide: .7, low: .5 }, taxi: { notes: [494, 622], mid: 3000, wide: .55, low: .15 },
  bus: { notes: [185, 233, 277], mid: 800, wide: .8, low: .9, air: 1.4, on: .03, off: .09 }, scooter: { notes: [587], mid: 3900, wide: .22, low: .05 },
};
/** A bark: a throat whose note jumps up and falls, with breath in it. */
function bark(f0, sec, seed) { const r = dice(seed), d = F(sec * SR); let p = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length, f = f0 * (1 + .55 * Math.sin(Math.PI * Math.min(1, u * 1.5)) - .3 * u), e = Math.min(1, u * 22) * (1 - u) ** 1.6; p += f / SR; const saw = 2 * (p % 1) - 1; d[i] = (saw + (r() * 2 - 1) * .55) * e; } const a = bq(d, SR, 'bp', f0 * 2.6, 1.6, true), b = bq(d, SR, 'bp', f0 * 5.2, 1.8, true); for (let i = 0; i < d.length; i++) d[i] = a[i] + b[i] * .6; return done(d); }
/** A dozen people clapping: hands of all sizes, each at their own pace, all stopping one after another. */
function claps() { const r = dice(911), d = F(2.6 * SR); for (let p = 0; p < 9; p++) { const gap = .19 + r() * .09, f = .5 + r() * .4, end = 1.5 + r(); for (let t = r() * .3; t < end; t += gap * (.94 + r() * .12)) { let s = 0, e = .5 + r() * .5; const at = t * SR | 0; for (let i = 0; i < 700 && at + i < d.length; i++) { s += ((r() * 2 - 1) - s) * f; d[at + i] += s * e; e *= .9935; } } } return done(bq(d, SR, 'bp', 1500, .5, true)); }
/** Somebody goes down: cloth and a shoulder on paving stones. */
function thump() { const r = dice(915), d = F(.5 * SR); for (const [at, a, len] of [[0, 1, 900], [.11, .55, 700], [.2, .3, 1500]]) { let s = 0, e = a; for (let i = 0; i < len * 6 && at * SR + i < d.length; i++) { s += ((r() * 2 - 1) - s) * .09; d[at * SR + i | 0] += (s * 2.4 + Math.sin(i * TAU * 74 / SR) * .4) * e; e *= 1 - 1 / len; } } return done(d); }
/** Puts them all into the bank the mixer plays from, one at a time so that nothing waits long. */
export async function cookStreet(bank, rest) { let seed = 900; for (const k in HORNS) { bank['toot-' + k] = horn(HORNS[k], k === 'bus' ? .3 : .15, seed++); await rest(); bank['honk-' + k] = horn(HORNS[k], k === 'scooter' ? .5 : .95, seed++); await rest(); } bank.bark0 = bark(330, .19, 905); bank.bark1 = bark(560, .13, 906); await rest(); bank.claps = claps(); await rest(); bank.thump = thump(); }
