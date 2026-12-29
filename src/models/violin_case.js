// Treasure: a violin in its open case, bow in the lid.
export const meta = {
  id: 'violin_case', name: 'Violin for the Liceu',
  about: 'The Gran Teatre del Liceu on the Rambla opened in 1847. For decades it was the largest opera house in Europe.',
  kind: 'treasure',
};
export function build(k, detail) {
  const { THREE, plate, box, rod, put, cyl, tube, shade, skin } = k, far = detail > 0, P = { leather: [], cloth: [], timber: [], matte: [], metal: [], gold: [] }, lie = { rot: [-Math.PI / 2, 0, 0] };
  const half = [[-.3, .055], [-.27, .1], [-.18, .112], [-.09, .1], [.0, .082], [.1, .062], [.27, .056], [.3, .044]], ring = s => [...half.map(([x, y]) => [x, y * s]), ...half.slice().reverse().map(([x, y]) => [x, -y * s])], out = f => ring(1).map(([x, y]) => [x * f, y * f]);
  const shell = (h, hex, y) => put(plate(out(1).reverse(), h, hex, [out(.93)], .003), { at: [0, y, 0], rot: [-Math.PI / 2, 0, 0] }), slab = (h, hex, y, f = .985) => put(plate(out(f).reverse(), h, hex), { at: [0, y, 0], rot: [-Math.PI / 2, 0, 0] });
  P.leather.push(shell(.07, 0x1c1a1b, .037), slab(.008, 0x1c1a1b, .004)); P.cloth.push(slab(.012, 0x6e1424, .014, .95)); // the lid stands open behind
  const lid = [plate(out(1).reverse(), .035, 0x1c1a1b, [out(.93)], .003), put(plate(out(.985).reverse(), .006, 0x1c1a1b), { at: [0, 0, .016] })], lining = put(plate(out(.95).reverse(), .006, 0x7a182a), { at: [0, 0, .01] }), up = { at: [0, .175, .125], rot: [.18, 0, 0] }; P.leather.push(put(lid, up)); P.cloth.push(put(lining, up));
  const bow = [rod([-.22, .045, -.012], [.24, .045, -.012], .0032, 0x5a2a14, .0026, 6), box(.02, .016, .008, 0x141210, -.2, .036, -.012), box(.42, .001, .006, 0xe8e2d2, .01, .031, -.012)]; P.timber.push(put(bow, up)); P.gold.push(cyl(.006, .006, .012, 0xc79a3c, 8, -.12, .072, -.108), cyl(.006, .006, .012, 0xc79a3c, 8, .12, .072, -.068));
  // the violin: body, waist, neck, scroll
  const V = [[-.178, 0], [-.174, .04], [-.15, .092], [-.105, .102], [-.066, .078], [-.03, .054], [.0, .055], [.03, .068], [.062, .082], [.098, .078], [.118, .05], [.124, .016]], hull = V.map(([x, y]) => new THREE.Vector3(x - .08, y * .93, 0)), c = new THREE.CatmullRomCurve3([...hull, ...hull.slice(1).reverse().map(q => new THREE.Vector3(q.x, -q.y, 0))], true, 'centripetal').getPoints(far ? 26 : 72).slice(0, -1).map(q => [q.x, q.y]); if (THREE.ShapeUtils.area(c.map(q => new THREE.Vector2(...q))) < 0) c.reverse();
  const deck = [1, .8, .5, .2].map((f, i) => c.map(([x, y]) => [(x + .1) * f - .1, y * f, .034 + [0, .006, .011, .013][i]])); P.timber.push(put([plate(c, .03, 0x6a2c12), put(shade(skin(deck, 0xb5652a, { closeU: true }), (x, y, z, q) => { const e = Math.min(1, Math.max(0, (z - .034) / .012)); q.multiplyScalar(.62 + .45 * e); }), { at: [0, 0, -.019] })], { at: [0, .038, 0], ...lie }));
  P.matte.push(box(.24, .008, .026, 0x15110f, .085, .068, 0, 0, 0, -.02), box(.1, .006, .024, 0x15110f, -.2, .061, 0, 0, 0, .12), put(box(.004, .026, .044, 0xc9a06a), { at: [-.092, .069, 0] })); P.timber.push(box(.13, .016, .02, 0x7a3616, .1, .054, 0), cyl(.013, .013, .02, 0x6a2c12, 12, .245, .056, 0, Math.PI / 2), box(.05, .018, .018, 0x6a2c12, .222, .054, 0)); for (let i = 0; i < 4; i++) P.matte.push(rod([.21 + i * .008, .057, (i % 2 ? 1 : -1) * .008], [.21 + i * .008, .057, (i % 2 ? 1 : -1) * .034], .0028, 0x15110f, .004, 5));
  if (!far) { for (let i = 0; i < 4; i++) P.metal.push(rod([-.2, .066, (i - 1.5) * .007], [-.092, .083, (i - 1.5) * .009], .0006, 0xc9ccce, .0006, 3), rod([-.092, .083, (i - 1.5) * .009], [.205, .071, (i - 1.5) * .005], .0006, 0xc9ccce, .0006, 3)); for (const s of [-1, 1]) P.matte.push(tube([[-.125, .058, s * .036], [-.11, .0585, s * .03], [-.09, .059, s * .033], [-.072, .058, s * .026]], .0016, 0x140d0a, 8, 4)); }
  return { parts: P };
}
