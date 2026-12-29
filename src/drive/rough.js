/** How uneven each ground is: metres of the long waves and of the short ones, about 1.7 m and 0.42 m from crest to crest. The first five are the kinds of streets.surface(). No three.js. */
const UNEVEN = [[.0032, .0007], [.0042, .0013], [.015, .005], [.008, .003], [.017, .003]], LAID = { setts: [.0075, .0036], paving: [.0045, .0016] }, LONG = 1 / .85, SHORT = 1 / .21;
const BUMPS = Float32Array.from({ length: 4096 }, (_, i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; });
const bump = (i, j) => BUMPS[Math.imul(i, 57) + Math.imul(j, 1013) & 4095], soft = t => t * t * (3 - 2 * t);
function waves(x, z) { const i = Math.floor(x), j = Math.floor(z), a = soft(x - i), b = soft(z - j), p = bump(i, j), q = bump(i, j + 1); return (p + (bump(i + 1, j) - p) * a) * (1 - b) + (q + (bump(i + 1, j + 1) - q) * a) * b; }
/** Metres above or below the smooth ground at x, z. laid: 'setts' or 'paving' where stones lie on a road or a pavement. */
export function rough(x, z, kind, laid) { const [a, b] = kind < 2 && LAID[laid] || UNEVEN[kind] || UNEVEN[0]; return waves(x * LONG, z * LONG) * a + waves(x * SHORT + 31, z * SHORT + 7) * b; }
