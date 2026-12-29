// What she can walk on.
import { EDGE, WALL, WIDE, WHITEWALL, STEP, PLAIN, SEA, HILL } from './plan.js';

export function walk(k, S) {
  const F = S.floors;
  for (const s of [1, -1]) { const id = s > 0 ? 'p1' : 'p2'; F.in(id); const E = PLAIN[s], ST = STEP[s], W = WIDE[s] - .1, O = WHITEWALL[s] - .1; F.flat(s * EDGE, HILL, s * O, E, 0); F.flat(s * EDGE, E, s * W, ST, 0); F.flat(s * EDGE, ST, s * (WALL - .1), SEA, 0); F.wall([s * EDGE, HILL], [s * EDGE, SEA], -.5, 2.5, { edge: true }); F.wall([s * (WALL - .15), ST], [s * (WALL - .15), SEA], -.5, 3); F.wall([s * O, HILL], [s * O, E], -.5, 3); F.wall([s * O, E], [s * W, E], -.5, 3); F.wall([s * W, E], [s * W, ST], -.5, 3); F.wall([s * W, ST], [s * (WALL - .15), ST], -.5, 3); F.wall([s * EDGE, SEA], [s * 4.15, SEA], -.5, 3); F.wall([s * EDGE, HILL], [s * 3.7, HILL], -.5, 3); }
  F.in(null); S.start = S.world(-4.3, 0, HILL + 4, Math.PI);
}
