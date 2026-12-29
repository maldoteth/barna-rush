// El Gat, Fernando Botero, about 1987: a fat bronze cat, 7 m from nose to tail, on the Rambla del Raval.
export const meta = {
  id: 'gat_botero', name: 'Botero’s Cat', kind: 'landmark', at: [41.37881, 2.169078],
  about: 'Two tonnes of bronze cat. It moved house three times before the Raval kept it, and children have polished the back.',
  solid: [[[-.95, -3], [.95, -3], [.95, 2.6], [-.95, 2.6]]],
};
export function build(k, detail) {
  const far = !!detail, n = far ? 9 : 26, C = 0x23211d, body = (L, m = n) => k.body(L.map(([x, y, z, a, b = a]) => ({ at: [x, y, z], r: [a, b] })), C, m), G = [];
  G.push(body([[0, 1.3, 2.5, .3, .35], [0, 1.34, 2.3, .72, .72], [0, 1.38, 1.7, .98, .92], [0, 1.4, .8, 1.02, .94], [0, 1.4, -.2, .98, .9], [0, 1.42, -1, .92, .86], [0, 1.46, -1.45, .68, .7], [0, 1.5, -1.65, .4, .45]]));
  G.push(body([[0, 1.8, -1.3, .34, .34], [0, 1.86, -1.5, .7, .62], [0, 1.88, -1.9, .84, .74], [0, 1.84, -2.35, .8, .68], [0, 1.74, -2.7, .55, .46], [0, 1.68, -2.86, .28, .24]]));
  for (const s of [-1, 1]) {
    G.push(k.put(k.ball(.95, C), { at: [s * .42, 1.2, 1.55], scale: [.72, 1, 1.05] }), k.put(k.ball(.8, C), { at: [s * .42, 1.12, -.95], scale: [.75, 1, .9] }));
    for (const z of [-1.05, 1.65]) G.push(body([[s * .55, 1.2, z, .36, .42], [s * .58, .7, z, .3, .34], [s * .58, .3, z - .02, .27, .3], [s * .58, .13, z - .12, .29, .42], [s * .58, 0, z - .12, .28, .41]], far ? 7 : 16));
    G.push(k.put(k.cyl(.02, .27, .42, C, far ? 5 : 14), { at: [s * .48, 2.62, -1.85], rot: [-.1, 0, -s * .22], scale: [1, 1, .5] }));
    if (!far) { G.push(k.put(k.ball(.1, C), { at: [s * .3, 1.98, -2.62], scale: [1.1, .75, .6] }), k.put(k.ball(.19, C), { at: [s * .16, 1.66, -2.76], scale: [1, .75, .8] })); for (let i = 0; i < 3; i++) G.push(k.rod([s * .22, 1.68 + i * .05, -2.84], [s * (.72 + i * .03), 1.56 + i * .14, -2.98], .011, C, .004, 5)); }
  }
  G.push(k.put(k.ball(.08, C), { at: [0, 1.8, -2.92], scale: [1.2, .8, .7] }), body([[0, 1.5, 2.4, .2], [.05, 1.7, 2.8, .19], [.2, 2.1, 3.1, .18], [.3, 2.6, 3.1, .17], [.22, 2.95, 2.85, .16], [.1, 3.02, 2.55, .13], [.04, 2.96, 2.35, .05]], far ? 6 : 14));
  const worn = new k.THREE.Color(0x8a6a3c); for (const g of G) k.shade(g, (x, y, z, c) => { const t = k.hash(Math.round(x * 14), Math.round(z * 12 + y * 5)); c.multiplyScalar(.85 + t * .3); if (y > 2.14 && z > -1.2 && z < 2.3) c.lerp(worn, Math.min(.65, (y - 2.14) * 4)); if (z < -2.6 && y > 1.6) c.lerp(worn, .3); });
  return { parts: { metal: G, stone: [k.box(2.6, .1, 6.6, 0x99938a, 0, .02, 0)] } };
}
