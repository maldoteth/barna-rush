// Treasure: a coca de Sant Joan on its paper: a long flat brioche with custard, cherries, candied orange and pine nuts.
export const meta = {
  id: 'coca_sant_joan', name: 'Coca de Sant Joan',
  about: 'The cake of midsummer night, 23 June. It should be twice as long as it is wide, and it never lasts until morning.',
  kind: 'treasure',
};
export function build(k, detail) {
  const { skin, shade, hash, put, box } = k, far = detail > 0, A = .23, B = .115, matte = [], paint = [], cloth = [], n = far ? 24 : 48, m = far ? 4 : 8; const bead = (r, hex, ...p) => k.paint(new k.THREE.SphereGeometry(r, 6, 4), hex, ...p);
  const edge = (a, f) => [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .62 * A * f, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .72 * B * f];
  cloth.push(box(.52, .004, .29, 0xefe9da, 0, .002, 0)); const rows = []; for (let i = 0; i <= m; i++) { const f = i / m; rows.push(Array.from({ length: n }, (_, j) => { const a = -j / n * Math.PI * 2, r = 1 - f, [x, z] = edge(a, r || .001), h = .032 * Math.sqrt(Math.max(0, 1 - r ** 5)); return [x, .006 + h * (1 + .1 * Math.sin(x * 40) * Math.cos(z * 50)) , z]; })); }
  matte.push(shade(skin(rows, 0xb9702a, { closeU: true }), (x, y, z, c) => { const g = hash(Math.round(x * 260), Math.round(z * 260)); c.multiplyScalar(.78 + .4 * g * (y > .03 ? 1 : .5)); if (g > .82 && y > .03) c.setHex(0xeadfca); }));
  // three stripes of custard in a lattice, each cooked brown on top
  for (let q = -2; q <= 2; q++) matte.push(shade(put(k.capsule([0, 0, -B * .74], [0, 0, B * .74], .0095, 0xe6b93c), { at: [q * .078, .038, 0], rot: [0, .5, 0], scale: [1, .55, 1] }), (x, y, z, c) => { if (hash(Math.round(x * 180), Math.round(z * 180)) > .7) c.multiplyScalar(.6); }));
  for (let i = 0; i < 10; i++) { const x = ((i % 5) - 2) * .08 + .035, z = i < 5 ? -.048 : .05; if (Math.abs(x) > .19) continue; paint.push(put(bead(.0125, i % 3 === 2 ? 0x2f7a35 : 0xb3131c), { at: [x, .044, z], scale: [1, .8, 1] })); }
  for (let i = 0; i < 4; i++) paint.push(put(k.paint(new k.THREE.TorusGeometry(.018, .005, 5, 12), 0xe58a1e), { at: [(i - 1.5) * .1, .041, (i % 2 ? .012 : -.012)], rot: [Math.PI / 2, 0, 0], scale: [1, 1, .7] })); for (let i = 0; i < (far ? 12 : 60); i++) { const a = hash(i, 1) * 6.28, r = Math.sqrt(hash(i, 2)) * .86, [x, z] = edge(a, r); matte.push(put(k.paint(new k.THREE.OctahedronGeometry(.0046), 0xe9d2a2), { at: [x, .0405 + .002 * hash(i, 4), z], scale: [1, .8, 1.9], rot: [0, hash(i, 3) * 6, 0] })); }
  const light = []; for (const g of matte) light.push(g); return { parts: { matte: light, paint, cloth } };
}
