// The mammoth of the Ciutadella, Miquel Dalmau, 1907: life size, in concrete, with a trunk that children sit in.
export const meta = {
  id: 'mamut_ciutadella', name: 'The mammoth', kind: 'landmark', at: [41.389046, 2.18712],
  about: 'The first of twelve extinct beasts planned for the park in 1907. Then the man behind it died, and it stayed the only one.',
  solid: [[[-1.5, -2.4], [1.5, -2.4], [1.5, 2.6], [-1.5, 2.6]]],
};
export function build(k, detail) {
  const far = !!detail, n = far ? 9 : 24, C = 0x857a69, body = (L, m = n) => k.body(L.map(([x, y, z, a, b = a]) => ({ at: [x, y, z], r: [a, b] })), C, m), G = [], ivory = [];
  G.push(body([[0, 2.2, 2.5, .3, .5], [0, 2.4, 2.25, .85, 1], [0, 2.75, 1.4, 1.2, 1.35], [0, 3.05, .3, 1.32, 1.5], [0, 3.2, -.6, 1.25, 1.45], [0, 3.35, -1.3, .9, 1.15], [0, 3.5, -1.7, .5, .7]]));
  G.push(body([[0, 4.5, -1.3, .35, .3], [0, 4.4, -1.6, .78, .85], [0, 4.1, -2.1, .85, 1.02], [0, 3.6, -2.5, .72, .8], [0, 3.05, -2.75, .46, .46], [0, 2.3, -2.95, .36, .36], [0, 1.5, -3.05, .3, .3], [0, .85, -3.2, .26, .24], [0, .5, -3.55, .24, .2], [0, .55, -4, .2, .16], [0, .85, -4.2, .14, .12]]));
  for (const s of [-1, 1]) {
    for (const [z, h] of [[-.95, 2.6], [1.65, 2.3]]) G.push(body([[s * .72, h, z, .55, .62], [s * .78, 1.5, z, .46, .5], [s * .78, .7, z, .4, .42], [s * .78, .22, z - .05, .46, .5], [s * .78, 0, z - .05, .47, .52]], far ? 7 : 16));
    G.push(k.put(k.ball(.55, C), { at: [s * .95, 3.75, -1.75], scale: [.25, 1.05, .8], rot: [0, s * .5, s * .15] }));
    ivory.push(k.body([[.42, 3.05, -2.7, .17], [.62, 2.3, -3.15, .16], [.95, 1.85, -3.7, .14], [1.12, 1.95, -4.3, .11], [.95, 2.4, -4.7, .07], [.72, 2.75, -4.75, .02]].map(([x, y, z, r]) => ({ at: [s * x, y, z], r: [r, r] })), 0xcfc4a8, far ? 5 : 12));
  }
  if (!far) for (let i = 0; i < 150; i++) { const s = i % 2 ? 1 : -1, z = -1.4 + k.hash(i, 1) * 3.7, y = 1.55 + k.hash(i, 2) * 1.1; G.push(k.put(k.cyl(.07, .015, .55 + k.hash(i, 3) * .35, C, 5), { at: [s * (1.24 - Math.abs(z) * .1 - (2.6 - y) * .16), y, z], rot: [.1, 0, s * .12] })); }
  const moss = new k.THREE.Color(0x5e6a48); for (const g of G) k.shade(g, (x, y, z, c) => { const t = k.hash(Math.round(x * 11 + z * 3), Math.round(y * 6)); c.multiplyScalar(.78 + t * .36); if (y > 4 || y < .5) c.lerp(moss, .25 * t); });
  return { parts: { plain: [...G, ...ivory, k.lathe([[3.3, 0], [3.2, .06], [0, .07]], 0x9a8d74, far ? 10 : 30)] } };
}
