// Treasure: two glasses of red vermouth with ice, orange and an olive, a soda siphon, and a dish of olives, on a tin tray.
export const meta = {
  id: 'vermouth_tray', name: 'The hour of the vermouth',
  about: 'Fer el vermut means the drink, the olives and the hour before lunch. The hour may take two.',
  kind: 'treasure',
};
export function build(k, detail) {
  const { lathe, cyl, box, put, tube, hash, rod, paint, THREE } = k, far = detail > 0, S = far ? 9 : 18, ball = (r, hex, ...p) => paint(new THREE.SphereGeometry(r, 7, 5), hex, ...p), torus = (R, r, hex, ...p) => paint(new THREE.TorusGeometry(R, r, 4, 20), hex, ...p), P = { metal: [], clear: [], glass: [], matte: [], paint: [] };
  P.metal.push(lathe([[0, 0], [.172, 0], [.189, .016], [.185, .016], [.169, .003], [0, .003]], 0xb9bcbf, far ? 14 : 36));
  const glass = (x, z, i) => { P.clear.push(lathe([[0, .004], [.029, .004], [.0365, .1], [.034, .1], [.0275, .01]], 0xdfe8ea, S, x, 0, z)); P.paint.push(lathe([[0, .012], [.0265, .012], [.0315, .072], [0, .073]], 0x9a2a10, S, x, 0, z)); for (let j = 0; j < 3; j++) P.clear.push(box(.02, .02, .02, 0xf2f7f8, x + (hash(i, j) - .5) * .026, .076 + j * .004, z + (hash(j, i + 4) - .5) * .026, j, j * 2, .4)); P.matte.push(put(paint(new THREE.CylinderGeometry(.024, .024, .004, 14, 1, false, 0, Math.PI), 0xe07a1c), { at: [x + .024, .1, z], rot: [Math.PI / 2, 0, .5] }), rod([x - .03, .115, z], [x + .012, .06, z], .0011, 0xcbb489, .0011, 4), ball(.0085, 0x6f7a2c, x - .017, .1, z), ball(.0025, 0xb8321c, x - .021, .106, z)); };
  glass(-.075, .055, 1); glass(.03, .09, 2);
  // the siphon: green glass, a net of wire, a head with its spout
  const sx = .05, sz = -.06; P.glass.push(lathe([[0, .004], [.038, .004], [.041, .012], [.041, .13], [.03, .165], [.014, .182], [.014, .196], [0, .196]], 0x2f5f4a, S, sx, 0, sz)); P.metal.push(cyl(.018, .018, .03, 0xaeb3b6, 14, sx, .208, sz), cyl(.012, .016, .022, 0xaeb3b6, 14, sx, .232, sz), tube([[sx, .225, sz], [sx - .03, .236, sz + .012], [sx - .052, .226, sz + .02], [sx - .056, .205, sz + .021]], .0052, 0xaeb3b6, 12, 7), put(box(.012, .006, .058, 0xc4312a), { at: [sx + .016, .24, sz - .01], rot: [.25, 1.2, 0] })); if (!far) for (let i = 0; i < 9; i++) P.metal.push(torus(.0418, .0009, 0x9a9ea2, sx, .022 + i * .0125, sz, Math.PI / 2));
  // olives and a bowl of crisps
  P.paint.push(lathe([[0, 0], [.026, 0], [.047, .026], [.045, .026], [.024, .004], [0, .004]], 0xf2efe8, S, -.085, .003, -.07)); for (let i = 0; i < (far ? 5 : 15); i++) { const a = i * 2.4, r = Math.sqrt(i / 15) * .034; P.matte.push(put(ball(.0088, i % 4 ? 0x77823a : 0x55302a), { scale: [1, .9, 1.2], at: [-.085 + Math.cos(a) * r, .024 + .006 * (1 - r / .034), -.07 + Math.sin(a) * r], rot: [0, a, 0] })); }
  return { parts: P };
}
