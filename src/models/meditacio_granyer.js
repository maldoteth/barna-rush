// Meditació, Josep Granyer, 1972: a bull who sits and thinks, at the lower end of the Rambla de Catalunya.
import { plinth, BRONZE } from './_escultura.js';
export const meta = {
  id: 'meditacio_granyer', name: 'The thinking bull', kind: 'landmark', at: [41.388621, 2.166814],
  about: 'Rodin’s Thinker, as a bull. At the other end of the avenue his neighbour, a giraffe, is lying about like a Venus.',
  solid: [[[-.7, -.7], [.7, -.7], [.7, .7], [-.7, .7]]],
};
export function build(k, detail) {
  const far = !!detail, n = far ? 7 : 18, Y = 1.5, body = (L, m = n) => k.body(L.map(([x, y, z, a, b = a]) => ({ at: [x, Y + y, z], r: [a, b] })), BRONZE, m), G = [];
  G.push(body([[0, .42, .34, .2], [0, .5, .28, .34, .32], [0, .8, .2, .36, .33], [0, 1.15, .06, .42, .36], [0, 1.4, -.1, .34, .28], [0, 1.55, -.22, .2, .2]]), body([[0, 1.75, -.02, .1], [0, 1.72, -.12, .22, .2], [0, 1.62, -.36, .22, .22], [0, 1.45, -.56, .15, .15], [0, 1.36, -.66, .14, .11], [0, 1.33, -.72, .06, .05]]));
  for (const s of [-1, 1]) { G.push(body([[s * .2, .5, .2, .19], [s * .26, .56, -.18, .17], [s * .28, .58, -.46, .14], [s * .28, .3, -.44, .1], [s * .28, .06, -.44, .08], [s * .28, .0, -.5, .1]], far ? 5 : 12), k.tube([[s * .16, Y + 1.8, -.12], [s * .34, Y + 1.86, -.14], [s * .42, Y + 2, -.2], [s * .38, Y + 2.12, -.26]], .035, 0xb9ac8d, far ? 4 : 12, far ? 4 : 8), k.put(k.ball(.1, BRONZE), { at: [s * .3, Y + 1.7, -.08], scale: [1.4, .5, .7], rot: [0, 0, -s * .3] })); }
  G.push(body([[.36, 1.25, -.05, .14], [.42, .9, -.22, .11], [.3, .72, -.44, .1], [.12, 1, -.56, .08], [.04, 1.26, -.62, .08], [0, 1.32, -.62, .04]], far ? 5 : 12), body([[-.36, 1.25, -.05, .14], [-.46, .9, -.12, .11], [-.36, .7, -.36, .09], [-.1, .72, -.48, .08], [.06, .72, -.46, .04]], far ? 5 : 12), k.shade(k.box(.62, .5, .5, 0x9c917c, 0, Y + .22, .24), () => {}));
  const green = new k.THREE.Color(0x5f7f70); for (const g of G) k.shade(g, (x, y, z, c) => { const t = k.hash(Math.round(x * 20), Math.round(y * 9 + z * 14)); c.lerp(green, t * .3).multiplyScalar(.86 + t * .28); });
  return { parts: { metal: G, stone: plinth(k, 1.05, Y, 0xa59c88) } };
}
