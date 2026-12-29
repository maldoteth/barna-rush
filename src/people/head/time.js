/** Chance and curves that depend on nothing but their numbers, so that the same second always looks the same. */
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** 0 to 1, starts and ends without a jerk. */
export const ease = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
/** 0 to 1, leaves fast and settles slowly, as muscles do. */
export const spring = x => { x = clamp(x); return ease(1 - (1 - x) ** 1.7); };
/** Comes and goes: 0 before 0 and after 1. */
export const bump = u => u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2;
/** 0 to 1 by chance, always the same for the same numbers. */
export const chance = (seed, i = 0) => { let h = Math.imul(Math.round(seed * 977) + 0x9e3779b9 | 0, 0x85ebca6b) ^ Math.imul(i + 0x7f4a7c15 | 0, 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
/** A slow wandering between -1 and 1, about `pace` turns a second. */
export const wander = (seed, t, pace = 1) => { const x = t * pace, i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10); return 2 * mix(chance(seed, i), chance(seed, i + 1), u) - 1; };
/** Things that happen again and again but never at a constant pace: one in every slot of `every` seconds, somewhere in it. -> the last one before t: { i, at, next } */
export function lately(seed, t, every, spreadOut = .8) {
  const at = i => (i + .5 + (chance(seed, i) - .5) * spreadOut) * every;
  let i = Math.floor(t / every);
  if (at(i) > t) i--;
  return { i, at: at(i), next: at(i + 1) };
}
