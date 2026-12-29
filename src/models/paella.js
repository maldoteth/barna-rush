// Treasure: a small paella in its pan, with prawns, mussels and lemon. Two red handles, one of them warm.
export const meta = {
  id: 'paella', name: 'Paella',
  about: 'Paella is the name of the pan. The rice is Valencian, and Barcelona adds the sea to it on Thursdays.',
  kind: 'treasure',
};
export function build(k, detail) {
  const { THREE, lathe, tube, shade, hash, put, body, box, paint } = k, far = detail > 0, S = far ? 14 : 34, R = .235, ball = (r, hex, ...p) => paint(new THREE.SphereGeometry(r, 6, 4), hex, ...p), parts = { metal: [], matte: [], paint: [] };
  parts.metal.push(lathe([[0, 0], [.19, 0], [.215, .012], [R, .045], [R + .004, .047], [R - .004, .044], [.208, .016], [0, .012]], 0x4a4a4c, S));
  for (const s of [-1, 1]) parts.paint.push(tube([[s * (R - .004), .04, -.045], [s * (R + .035), .052, -.03], [s * (R + .035), .052, .03], [s * (R - .004), .04, .045]], .007, 0xa81d1a, 12, 6));
  // rice: a low heap with a grain
  const rows = []; for (let i = 0; i <= (far ? 4 : 11); i++) { const r = .214 * i / (far ? 4 : 11); rows.push(Array.from({ length: S }, (_, j) => { const a = -j / S * Math.PI * 2, n = hash(i * 31 + j, 5) - .5; return [Math.cos(a) * r, .034 + .008 * (1 - (r / .214) ** 2) + n * (i && i < 11 ? .006 : 0), Math.sin(a) * r]; })); }
  parts.matte.push(shade(k.skin(rows.reverse(), 0xcf9222, { closeU: true, smooth: false }), (x, y, z, c) => { const n = hash(Math.round(x * 220), Math.round(z * 220) + 9); c.multiplyScalar(.72 + .5 * n); if (n > .93) c.setHex(0x8e2a14); if (n < .05) c.setHex(0x5d7a2c); }));
  // prawns, curled, in a ring
  const shrimp = (a, r, i) => { const L = Array.from({ length: 7 }, (_, j) => { const t = j / 6, b = -.6 + t * 3.1; return { at: [Math.cos(b) * .032, .01 + .008 * Math.sin(t * 3.1), Math.sin(b) * .032], r: [.0105 * (1 - t * .72), .012 * (1 - t * .7)] }; }), g = [shade(body(L, 0xd9603a, far ? 5 : 7), (x, y, z, c) => { if (Math.sin(Math.atan2(z, x) * 16) > .5) c.multiplyScalar(1.22); })]; if (!far) for (const q of [-1, 1]) g.push(tube([[.026, .014, -.018], [.05, .03, -.036 + q * .006], [.07, .022, -.04 + q * .02]], .0009, 0xb8482a, 6, 3), ball(.0022, 0x14100e, .03 + q * .003, .02, -.021)); return put(g, { at: [Math.cos(a) * r, .045, Math.sin(a) * r], rot: [0, -a + 1.2 + hash(i, 2), 0] }); };
  for (let i = 0; i < 6; i++) parts.matte.push(shrimp(i * 1.047 + .2, .125 + hash(i, 1) * .02, i));
  // open mussels standing between them
  const shell = (a, r, i) => { const half = s => put(paint(new THREE.SphereGeometry(1, far ? 5 : 7, far ? 3 : 5, 0, Math.PI), 0x1d2030), { scale: [.014, .03, .009], rot: [s * .42, 0, 0], at: [0, .022, s * .007] }); return put([half(1), put(half(1), { scale: [1, 1, -1] }), put(ball(.008, 0xd98a3a), { scale: [1, 1.6, .7], at: [0, .018, 0] })], { at: [Math.cos(a) * r, .04, Math.sin(a) * r], rot: [0, -a + hash(i, 7) * 2, 0] }); };
  for (let i = 0; i < 7; i++) parts.paint.push(shell(i * .898 + .6, .175 - (i % 3) * .035, i));
  // lemon in the middle, and beans
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + .5; parts.matte.push(put([paint(new THREE.CylinderGeometry(.026, .026, .012, far ? 8 : 14, 1, false, 0, Math.PI), 0xf0cf3a)], { rot: [Math.PI / 2, 0, a], at: [Math.cos(a) * .035, .056, Math.sin(a) * .035] })); }
  if (!far) for (let i = 0; i < 14; i++) { const a = hash(i, 11) * 6.28, r = .05 + hash(i, 12) * .14; parts.matte.push(put(box(.045, .007, .008, 0x55752c), { at: [Math.cos(a) * r, .046, Math.sin(a) * r], rot: [0, hash(i, 13) * 6, .1] })); }
  return { parts };
}
