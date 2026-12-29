// Treasure: six bottles of cava in a tin tub of ice.
export const meta = {
  id: 'cava_bucket', name: 'Six bottles of cava',
  about: 'Nearly all cava comes from the hills of the Penedès, an hour from Barcelona. The first was made there in 1872.',
  kind: 'treasure',
};
export function build(k, detail) {
  const { lathe, box, put, hash, tube, cyl, torus } = k, far = detail > 0, S = far ? 8 : 16, P = { metal: [], glass: [], paint: [], gold: [], matte: [] };
  P.metal.push(lathe([[0, .003], [.13, .003], [.165, .15], [.171, .152], [.171, .158], [.16, .155], [.127, .01], [0, .01]], 0xa9aeb1, far ? 14 : 34), torus(.146, .0028, 0x969b9f, 0, .062, 0, Math.PI / 2), torus(.156, .0028, 0x969b9f, 0, .108, 0, Math.PI / 2)); for (const s of [-1, 1]) P.metal.push(tube([[s * .166, .13, -.03], [s * .19, .122, -.022], [s * .19, .122, .022], [s * .166, .13, .03]], .0045, 0x8d9296, 10, 5));
  P.matte.push(cyl(.148, .148, .02, 0xbfd0d6, far ? 12 : 24, 0, .115, 0)); for (let i = 0; i < (far ? 24 : 110); i++) { const a = i * 2.4, r = Math.sqrt(i / 110) * .143, s = .014 + hash(i, 1) * .012; P.paint.push(box(s, s * .8, s, hash(i, 2) > .5 ? 0xe3edf0 : 0xc6d8de, Math.cos(a) * r, .128 + hash(i, 3) * .014, Math.sin(a) * r, i, i * 2, 0)); }
  const bottle = i => { const g = { a: lathe([[0, 0], [.04, 0], [.043, .006], [.043, .15], [.035, .185], [.018, .22], [.0155, .25]], 0x16281a, S), foil: lathe([[.0185, .212], [.0172, .235], [.0158, .268], [.0175, .272], [.0165, .295], [.008, .305], [0, .305]], i % 2 ? 0xc9a23c : 0xb9bcc0, S), label: lathe([[.0438, .092], [.0438, .147]], 0xf0eadb, S), neck: lathe([[.0312, .194], [.0268, .204]], 0x7a1522, S) }; return g; };
  for (let i = 0; i < 6; i++) { const c = i === 5, a = i * 1.2566 + .3, r = c ? 0 : .088, at = { at: [Math.cos(a) * r, .045, Math.sin(a) * r], rot: [Math.sin(a) * (c ? .05 : .26), i, -Math.cos(a) * (c ? .05 : .26)], }, b = bottle(i); P.glass.push(put(b.a, at)); P.gold.push(put(b.foil, at)); P.paint.push(put(b.label, at), put(b.neck, at)); }
  return { parts: P };
}
