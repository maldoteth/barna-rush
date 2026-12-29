// The Gamba, Javier Mariscal and Alfredo Arribas, 1989: a smiling prawn of glass fibre, 10 m long, that used to sit on the roof of a restaurant.
export const meta = {
  id: 'gamba_mariscal', name: 'The Prawn', kind: 'landmark', at: [41.380155, 2.181722],
  about: 'It advertised a restaurant that is long gone. The city asked to keep the prawn, and gave it a smile and a place by the sea.',
  solid: [[[-3.2, -1.1], [3.2, -1.1], [3.2, 1.1], [-3.2, 1.1]]],
};
export function build(k, detail) {
  const far = !!detail, n = far ? 9 : 26, C = 0xd8532f, P = [], M = [], W = [], arc = t => { const a = Math.PI * (.93 - t * 1.05); return [Math.cos(a) * 3.5, 2.1 + Math.sin(a) * 3.1]; }, S = far ? 8 : 22;
  P.push(k.body(Array.from({ length: S + 1 }, (_, i) => { const t = i / S, [x, y] = arc(t), r = i === 0 ? .2 : i === S ? .12 : 1.02 * Math.sin(Math.min(1, .22 + t * 1.6) * Math.PI / 2) * (1 - .72 * Math.max(0, t - .45) / .55) * (far ? 1 : 1 + .05 * (i % 3 === 0)); return { at: [x, y, 0], r: [r * .92, r] }; }), C, n));
  k.shade(P[0], (x, y, z, c) => { const a = Math.atan2(y - 2.1, x), b = Math.abs((a * 5.2 % 1 + 1) % 1 - .5); c.multiplyScalar(.9 + .16 * k.hash(Math.round(a * 9), 3)); if (b < .07) c.multiplyScalar(.62); if (Math.hypot(x / 3.5, (y - 2.1) / 3.1) < .82) c.lerp(new k.THREE.Color(0xf0a47c), .5); });
  const [hx, hy] = arc(.05); for (const s of [-1, 1]) { W.push(k.put(k.ball(.42, 0xf2efe6), { at: [hx - .35, hy + .85, s * .62] })); M.push(k.put(k.ball(.2, 0x131416), { at: [hx - .64, hy + .9, s * .72] })); }
  M.push(k.tube(Array.from({ length: 9 }, (_, i) => { const a = -1.1 + i / 8 * 2.2; return [hx - .72 + .16 * Math.abs(a), hy - .1 - .42 * Math.cos(a), Math.sin(a) * .74]; }), .06, 0x5c140c, far ? 6 : 20, 6));
  for (const s of [-1, 1]) { P.push(k.tube([[hx - .5, hy + .6, s * .3], [hx - 1.5, hy + 2.6, s * .8], [hx - .4, hy + 4.6, s * 1.4], [hx + 2, hy + 5.4, s * 1.7]], .05, C, far ? 7 : 26, 6), k.tube([[hx - .5, hy + .4, s * .2], [hx - 1.9, hy + 1.6, s * .5], [hx - 2.3, hy + 3, s * .9]], .045, C, far ? 5 : 16, 6)); for (let i = 0; i < 5; i++) { const [x, y] = arc(.14 + i * .1), q = [x * .7, 2.1 + (y - 2.1) * .66, s * .5]; P.push(k.rod(q, [q[0] * .82 - .3, q[1] - 1, s * .85], .09, C, .06, far ? 4 : 8), k.rod([q[0] * .82 - .3, q[1] - 1, s * .85], [q[0] * .7 - .5, Math.max(.5, q[1] - 1.9), s * .55], .06, C, .02, far ? 4 : 8)); } }
  const [tx, ty] = arc(1); for (const a of [-.7, -.25, .25, .7]) P.push(k.put(k.ball(.62, C), { at: [tx - .25, ty - .35, a], rot: [a, 0, .5], scale: [.95, .16, .42] }));
  M.push(k.box(.22, 1.5, .22, 0x4c5254, -2.9, .75, 0), k.box(.22, 1.2, .22, 0x4c5254, 2.8, .6, 0), k.box(.18, 4, .18, 0x4c5254, 0, 2.1, 0));
  return { parts: { paint: [...P, ...W], matte: M, stone: [k.box(7, .24, 2.2, 0x9c968b, 0, .12, 0)] } };
}
