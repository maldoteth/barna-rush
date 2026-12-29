// The grass of the dry hills in winter. 0: a tussock of straw, knee high; 1: a small tuft; 2: a low mat, half of it green; 3: dry stalks of fennel and wild carrot over a little grass.
import { Green, stand, TILE } from '../green/grow.js';
export const meta = { id: 'wild_grass', name: 'Hill grass', about: 'Llistó, the false brome of the dry hills. It is green for a few weeks after the autumn rain and straw for the rest of the year.', kind: 'street' };
const STRAW = b => { const k = b.r(.8, 1.2); return [k * .92, k * .92, k * 1.42]; }, LIVE = b => { const k = b.r(.75, 1.1); return [k * .95, k * .74, k * 1]; };
const blades = (b, n, r, h, live, wide) => { for (let i = 0; i < n; i++) { const a = b.r(0, 6.283), q = Math.sqrt(b.r()) * r, l = b.r(), out = q / r, green = b.r() < live; b.card([Math.cos(a) * q, -.035, Math.sin(a) * q], [Math.cos(a) * (.1 + out * .5) + b.r(-.2, .2), 1, Math.sin(a) * (.1 + out * .5) + b.r(-.2, .2)], [Math.cos(a + 1.57 + b.r(-.9, .9)), .12, Math.sin(a + 1.57 + b.r(-.9, .9))], h * (.45 + .75 * l), { tile: green ? TILE.tall : TILE.straw, wide: wide * b.r(.7, 1.15), n: [Math.cos(a) * .45, 1, Math.sin(a) * .45], tint: green ? LIVE(b) : STRAW(b), sky: .55 + .45 * out, sway: .22, flutter: .5, rank: i / n }); } };
const make = v => { const b = new Green(701 + v);
  if (v === 0) blades(b, 17, .14, .5, .1, .95);
  else if (v === 1) blades(b, 8, .11, .25, .12, 1.2);
  else if (v === 2) for (let k = 0; k < 4; k++) { const n = b.cards.length, a = k * 1.9, x = Math.cos(a) * .2, z = Math.sin(a) * .2, from = b.p.length; blades(b, 4, .14, .15, .34, 1.45); for (let i = from; i < b.p.length; i += 3) { b.p[i] += x; b.p[i + 2] += z; } for (let i = from; i < b.c.length; i += 3) { b.c[i] += x; b.c[i + 2] += z; } }
  else { blades(b, 6, .12, .34, .1, 1); for (let i = 0; i < 3; i++) { const a = b.r(0, 6.283); b.card([Math.cos(a) * .05, -.03, Math.sin(a) * .05], [Math.cos(a) * .16, 1, Math.sin(a) * .16], [b.r(-1, 1), .05, b.r(-1, 1)], b.r(.55, .85), { tile: TILE.weeds, wide: .8, n: [Math.cos(a) * .5, .8, Math.sin(a) * .5], tint: [.95, .93, .9], sky: .9, sway: .3, flutter: .3, rank: i / 3 }); } }
  return b.done({ h: [.55, .26, .18, .8][v], girth: 0 }); };
export const green = { variants: 4, make, see: 46, max: 520, maxMid: 2100, shadow: false };
export const build = (k, detail) => stand(green, detail);
