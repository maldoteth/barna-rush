// Treasure: the painted hand of a parade giant, papier-mâché on a wooden wrist, with a lace cuff.
export const meta = {
  id: 'giant_hand', name: 'Hand of a gegant',
  about: 'Gegants, figures up to four metres tall, dance through the streets at every feast, each with one person inside, seeing very little.',
  kind: 'treasure',
};
export function build(k, detail) {
  const { body, put, shade, cyl, skin, hash, ball, torus } = k, far = detail > 0, tone = 0xd9a07c, seg = far ? 6 : 12, flesh = [], cloth = [], timber = [], gold = [];
  const mottled = g => shade(g, (x, y, z, c) => c.multiplyScalar(.9 + .16 * hash(Math.round(x * 90), Math.round((y + z) * 90))));
  // lying on its back, fingers to the front and curled up a little
  flesh.push(mottled(body([{ at: [0, .05, .1], r: [.045, .036] }, { at: [0, .052, .06], r: [.058, .04] }, { at: [0, .055, 0], r: [.078, .042] }, { at: [0, .055, -.05], r: [.08, .038] }, { at: [0, .055, -.075], r: [.07, .03] }], tone, far ? 8 : 18)));
  const finger = (x, len, r, a, lift) => { const L = []; for (let i = 0; i <= 5; i++) { const t = i / 5, b = lift * t * t; L.push({ at: [x + Math.sin(a) * len * t, .056 + Math.sin(b) * len * t * .8, -.066 - Math.cos(b) * Math.cos(a) * len * t], r: r * (1 - .28 * t) * (i === 5 ? .7 : 1) }); } const e = L[5].at; const g = [mottled(body(L, tone, seg))]; if (!far) g.push(put(ball(r * .62, 0xe9c0a6), { at: [e[0], e[1] - r * .4, e[2] + .004], scale: [1, .4, 1.2] })); return g; };
  for (const q of [[-.06, .1, .0175, -.12, .75], [-.021, .125, .019, -.03, .6], [.02, .118, .019, .05, .7], [.057, .092, .0165, .16, .9]]) flesh.push(finger(...q));
  flesh.push(mottled(body([{ at: [-.06, .052, .035], r: .026 }, { at: [-.095, .062, .005], r: .025 }, { at: [-.122, .078, -.03], r: .021 }, { at: [-.13, .094, -.06], r: .014 }], tone, seg)));
  // cuff: ruffled lace, then the red sleeve, then the wooden peg
  const ruff = (r0, r1, z, hex, n = 9) => { const rows = [0, 1].map(j => Array.from({ length: far ? 18 : 54 }, (_, i) => { const a = i / (far ? 18 : 54) * Math.PI * 2, w = j * .011 * Math.sin(a * n); return [Math.cos(a) * (j ? r1 : r0), .055 + Math.sin(a) * (j ? r1 : r0) * .85, z + w - j * .02]; })); return [skin(rows, hex, { closeU: true }), skin([...rows].reverse().map(r => r.map(([x, y, z]) => [x, y, z + .002])), hex, { closeU: true })]; };
  cloth.push(ruff(.05, .088, .105, 0xf1ede2), ruff(.05, .076, .118, 0xe6e0d0, 8), body([{ at: [0, .055, .11], r: [.056, .05] }, { at: [0, .055, .16], r: [.064, .058] }, { at: [0, .055, .19], r: [.066, .06] }], 0x8c1a22, far ? 10 : 20)); gold.push(put(torus(.062, .005, 0xd0a040), { at: [0, .055, .15], scale: [1, .92, 1] })); timber.push(cyl(.02, .02, .07, 0xa9814e, 10, 0, .055, .215, Math.PI / 2)); gold.push(put(torus(.0185, .004, 0xd0a040), { at: [.036, .07, -.105], rot: [.25, 0, 0] }));
  return { parts: { matte: flesh, cloth, timber, gold } };
}
