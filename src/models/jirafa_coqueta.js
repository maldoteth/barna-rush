// Coqueta, Josep Granyer, 1972: a giraffe lying down like a Venus, at the upper end of the Rambla de Catalunya.
import { plinth, BRONZE } from './_escultura.js';
export const meta = {
  id: 'jirafa_coqueta', name: 'The flirting giraffe', kind: 'landmark', at: [41.395673, 2.15714],
  about: 'She lies as Canova’s Pauline Bonaparte did, and has been waiting for the bull at the other end of the avenue since 1972.',
  solid: [[[-1.4, -.6], [1.4, -.6], [1.4, .6], [-1.4, .6]]],
};
export function build(k, detail) {
  const far = !!detail, n = far ? 7 : 16, Y = 1.35, body = (L, m = n) => k.body(L.map(([x, y, z, a, b = a]) => ({ at: [x, Y + y, z], r: [a, b] })), BRONZE, m), G = [];
  G.push(body([[-.95, .3, .1, .12], [-.8, .34, .08, .27, .26], [-.35, .34, .04, .27, .25], [.1, .42, .02, .26, .25], [.45, .62, .02, .26, .22], [.62, .85, .02, .18, .16], [.68, 1.2, 0, .11, .11], [.66, 1.6, -.02, .085, .085], [.6, 1.95, -.04, .08, .08], [.55, 2.06, -.06, .05, .05]]), body([[.68, 2.14, .06, .06], [.6, 2.13, -.04, .12, .11], [.48, 2.06, -.18, .1, .09], [.38, 1.98, -.3, .07, .06], [.35, 1.96, -.34, .03, .03]]));
  for (const s of [-1, 1]) G.push(k.rod([.62 + s * .05, Y + 2.22, .02], [.66 + s * .07, Y + 2.38, .05], .015, BRONZE, .022, 5), k.put(k.ball(.08, BRONZE), { at: [.68 + s * .13, Y + 2.2, .08], scale: [1.3, .4, .7], rot: [0, .3, s * .4] }));
  G.push(body([[-.8, .36, -.1, .2], [-.35, .52, -.3, .13], [.05, .34, -.36, .09], [-.35, .12, -.42, .07], [-.75, .08, -.46, .06], [-.85, .08, -.48, .03]], far ? 5 : 11), body([[-.8, .24, -.12, .18], [-1.15, .16, -.3, .1], [-.7, .1, -.44, .07], [-.2, .08, -.5, .06], [-.1, .08, -.5, .03]], far ? 5 : 11), body([[.5, .68, -.14, .12], [.72, .42, -.24, .085], [.62, .12, -.36, .065], [.36, .08, -.42, .06], [.28, .08, -.42, .03]], far ? 5 : 11), body([[.5, .72, .14, .11], [.86, .5, .1, .08], [.95, .9, 0, .06], [.78, 1.45, -.06, .05], [.7, 1.55, -.08, .02]], far ? 5 : 11));
  const green = new k.THREE.Color(0x5f7f70); for (const g of G) k.shade(g, (x, y, z, c) => { const t = k.hash(Math.round(x * 18), Math.round(y * 9 + z * 14)); c.lerp(green, t * .3).multiplyScalar(.86 + t * .28); });
  return { parts: { metal: [...G, k.box(2.2, .08, .95, BRONZE, -.05, Y + .02, -.05)], stone: plinth(k, 2.3, Y, 0xa59c88, 1.05) } };
}
