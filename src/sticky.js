// A yes or no that hangs on a number, for one who hovers right at the limit: once it has changed, the number must go back by a good step before it changes again. Without this a pigeon at 60 m made half the town blink.
const was = new Map();
/** Is value above limit? name: whose question it is. band: how far it must cross the limit, either way, before the answer changes. The first answer goes by the limit alone. */
export function above(name, value, limit, band = limit * .12) { const w = was.get(name), now = w === undefined ? value > limit : w ? value > limit - band : value > limit + band; if (now !== w) was.set(name, now); return now; }
/** How far the eye is above the things of the street, for true distances: nothing at a rider's height, so that the street stays as it was. */
export const riseOf = y => Math.max(0, y - 12);
/** What is left of a reach of r metres along the ground, seen from that height. */
export const reachFrom = (r, rise) => rise < r ? Math.sqrt(r * r - rise * rise) : 0;
