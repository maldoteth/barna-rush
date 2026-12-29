// Treasure: a white box of this morning's catch from Barceloneta: sardines, a bream and a red prawn or two, on ice.
export const meta = {
  id: 'fish_crate', name: 'Fresh fish',
  about: 'Barcelona still has a working fishing harbour. The boats land at Barceloneta in the afternoon and the catch is sold by falling price.',
  kind: 'treasure',
};
export function build(k, detail) {
  const { box, body, shade, put, hash, paint, THREE, tube, skin } = k, far = detail > 0, P = { plain: [], paint: [], matte: [] }, ball = (r, hex, ...p) => paint(new THREE.SphereGeometry(r, 5, 4), hex, ...p), W = .4, D = .28, H = .1;
  P.plain.push(box(W, .012, D, 0xe9ecec, 0, .006, 0), box(.014, H, D, 0xeef0f0, -W / 2, H / 2, 0), box(.014, H, D, 0xeef0f0, W / 2, H / 2, 0), box(W, H, .014, 0xe6e9e9, 0, H / 2, -D / 2), box(W, H, .014, 0xe6e9e9, 0, H / 2, D / 2), box(W + .02, .012, .02, 0xf4f6f6, 0, H, -D / 2), box(W + .02, .012, .02, 0xf4f6f6, 0, H, D / 2), box(.02, .012, D, 0xf4f6f6, -W / 2, H, 0), box(.02, .012, D, 0xf4f6f6, W / 2, H, 0));
  for (let i = 0; i < (far ? 30 : 110); i++) { const s = .012 + hash(i, 1) * .013; P.paint.push(box(s, s * .8, s, hash(i, 5) > .5 ? 0xdfe9ec : 0xc4d6dc, (hash(i, 2) - .5) * (W - .04), .052 + hash(i, 3) * .016, (hash(i, 4) - .5) * (D - .04), hash(i, 6) * 3, hash(i, 7) * 3, 0)); } P.plain.push(box(W - .02, .04, D - .02, 0xcfdde0, 0, .034, 0));
  const fish = (L, h, back, side, belly) => { const R = [[0, .1, .12], [.06, .5, .5], [.2, .92, .95], [.36, 1, 1], [.55, .8, .82], [.74, .45, .48], [.88, .18, .24], [.93, .1, .22]].map(([t, w, v]) => ({ at: [0, 0, (t - .45) * L], r: [h * .42 * w, h * .5 * v] })), g = [shade(body(R, side, far ? 5 : 9), (x, y, z, c) => { const u = y / h; if (u > .18) c.setHex(back); else if (u < -.22) c.setHex(belly); c.multiplyScalar(.9 + .2 * hash(Math.round(y * 700), Math.round(z * 500))); })], tz = .48 * L; for (const s of [1, -1]) { const t = [[[0, -.012 * h / .05, tz - .02], [0, .012 * h / .05, tz - .02]], [[0, -h * .62, tz + h * .55], [0, h * .62, tz + h * .55]]], f = [[[0, h * .44, -.12 * L], [0, h * .3, .2 * L]], [[0, h * .72, -.02 * L], [0, h * .46, .22 * L]]]; for (const q of [t, f]) g.push(skin(s > 0 ? q : [...q].reverse(), back)); }
    for (const s of [-1, 1]) g.push(ball(h * .1, 0xd8c98a, s * h * .27, h * .1, -.36 * L), ball(h * .06, 0x0b0b0c, s * h * .33, h * .1, -.363 * L)); return g; };
  const lay = (g, x, y, z, yaw) => put(g, { at: [x, y, z], rot: [0, yaw, Math.PI / 2] });
  for (let i = 0; i < (far ? 5 : 9); i++) P.paint.push(put(lay(fish(.17, .032, 0x2f4a5c, 0xb9c4c8, 0xe6e9e6), 0, 0, 0, 0), { at: [-.15 + (i % 5) * .034 + (i > 4 ? .015 : 0), .08 + (i > 4 ? .014 : 0), -.02 + (hash(i, 9) - .5) * .03], rot: [0, (hash(i, 8) - .5) * .3, 0] }));
  P.paint.push(put(lay(fish(.25, .095, 0x7a7f86, 0xc4c0b8, 0xe9e4da), 0, 0, 0, 0), { at: [.095, .092, .0], rot: [0, .25, 0] }));
  if (!far) for (let i = 0; i < 3; i++) { const L = Array.from({ length: 8 }, (_, j) => { const t = j / 7, b = .2 + t * 2.4; return { at: [Math.cos(b) * .04, 0, Math.sin(b) * .04], r: .011 * (1 - t * .7) }; }); P.paint.push(put([body(L, 0xb8202a, 8), tube([[.038, .004, .006], [.07, .012, -.03], [.06, .01, -.075]], .001, 0x9a1a24, 8, 3)], { at: [.03 + i * .045, .092 + i * .003, .085 - i * .012], rot: [0, i * .9, 0] })); }
  for (const [x, z, r] of [[-.02, .1, .4], [.17, -.1, 1.8], [-.17, .1, 2.4]]) P.matte.push(put(paint(new THREE.CylinderGeometry(.024, .024, .006, far ? 8 : 16), 0xf0cf3a), { at: [x, .08, z], rot: [.4, r, .3] }));
  return { parts: P };
}
