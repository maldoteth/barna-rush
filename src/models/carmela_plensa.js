// Carmela, Jaume Plensa, 2015: a girl's head with closed eyes, 4.5 m of cast iron, drawn out tall and narrow. Beside the Palau de la Música.
export const meta = {
  id: 'carmela_plensa', name: 'Carmela', kind: 'landmark', at: [41.38724, 2.17526],
  about: 'Walk round her: from the front she is a face, from the side hardly there. She came for a visit in 2016 and was allowed to stay.',
  solid: [[[-.7, -.9], [.7, -.9], [.7, .9], [-.7, .9]]],
};
export function build(k, detail) {
  const far = !!detail, n = far ? 16 : 72, m = far ? 14 : 80, H = 4.4, bump = (v, c, w) => Math.exp(-(((v - c) / w) ** 2)), C = 0x3d3733;
  const shape = (a, t) => { const f = Math.cos(a), side = Math.sin(a), chin = .5 + .5 * Math.min(1, Math.max(0, (t - .16) / .2)), neck = t < .2 ? .74 : 1, skull = Math.sqrt(Math.max(0, 1 - Math.max(0, (t - .72) / .28) ** 2)); let d = .82 * skull * (f > 0 ? chin * (t < .2 ? .72 : 1) : .95 * neck), w = .5 * skull * (t < .2 ? .72 : .84 + .16 * Math.sin((t - .2) * 3.2));
    if (f > 0) { const c = Math.exp(-((side / .2) ** 2)), e = Math.exp(-(((Math.abs(side) - .42) / .2) ** 2)); d += c * (.24 * bump(t, .47, .055) + .14 * bump(t, .55, .07) + .1 * bump(t, .355, .018) + .09 * bump(t, .32, .02) - .05 * bump(t, .337, .008) + .08 * bump(t, .22, .04)) + e * (.05 * bump(t, .585, .02) - .13 * bump(t, .61, .035) + .06 * bump(t, .655, .02)); }
    else d += .18 * bump(t, .78, .12) - .05 * Math.abs(Math.sin(a * 9)) * (t > .3 ? 1 : 0); return [side * w, t * H, -f * d]; };
  const g = k.skin(Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n }, (_, i) => shape(i / n * Math.PI * 2, j / m))).reverse(), C, { closeU: true });
  k.shade(g, (x, y, z, c) => c.multiplyScalar(.86 + .26 * k.hash(Math.round(x * 12 + z * 7), Math.round(y * 9))));
  return { parts: { matte: [g], stone: [k.box(1.7, .1, 2.2, 0x8a857b, 0, .03, 0)] } };
}
