// The round grey litter bin of Barcelona: a slatted steel drum hung between two posts so that it can be tipped, with a ring that holds the bag. .95 m tall.
export const meta = {
  id: 'paperera', name: 'Litter bin', kind: 'street',
  about: 'It hangs between two posts because it is emptied by turning it upside down, a hundred times a night.',
};
const GREY = 0x858b8c, DARK = 0x5d6364, LITE = 0xa9aeaf, TAU = Math.PI * 2;

export function build(k, detail) {
  const { lathe, box, cyl, put, paint: ink, THREE } = k, far = !!detail, Q = Math.PI / 2, paint = [], metal = [], matte = [], R = .19, Y0 = .3, Y1 = .84;
  if (far) return { parts: { paint: [lathe([[.15, Y0], [R, Y0 + .02], [R, Y1], [.17, Y1 + .02]], DARK, 8), ...[-1, 1].map(s => box(.035, .95, .05, GREY, s * .225, .475, 0))], matte: [ink(new THREE.CircleGeometry(.17, 6), 0x0c0d0d, 0, Y1 + .01, 0, -Q)] } };
  // ---- frame: two posts, a foot plate, and the pivots
  for (const s of [-1, 1]) { paint.push(k.rbox(.03, .94, .055, .008, GREY, s * .235, .48, 0), box(.05, .012, .075, LITE, s * .235, .955, 0)); metal.push(k.rbox(.11, .014, .13, .006, 0x777d7e, s * .235, .007, 0), cyl(.022, .022, .022, 0xb3b8b9, 12, s * .258, .64, 0, 0, 0, Q), cyl(.012, .012, .05, 0x8f9495, 8, s * .205, .64, 0, 0, 0, Q)); for (const z of [-.045, .045]) metal.push(cyl(.008, .008, .012, 0xb0b4b5, 6, s * .262, .02, z)); }
  paint.push(box(.45, .035, .02, DARK, 0, .16, 0)); metal.push(box(.02, .05, .035, 0xb3b8b9, .212, .8, .02)); // the catch that takes the key
  // ---- drum: upright slats on three hoops round a dark liner
  const slat = R + .004; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; paint.push(put(box(.0245, Y1 - Y0 - .03, .005, k.hash(i, 3) > .5 ? GREY : 0x7f8586), { at: [Math.sin(a) * slat, (Y0 + Y1) / 2, Math.cos(a) * slat], rot: [0, a, 0] })); }
  const hoop = (y, h, r = R + .008) => paint.push(lathe([[r - .006, y], [r, y + .003], [r, y + h - .003], [r - .006, y + h]], DARK, 28)); hoop(Y0, .035); hoop(.55, .02); hoop(Y1 - .045, .05); matte.push(lathe([[.05, Y0 + .012], [R - .006, Y0 + .016], [R - .006, Y1 - .02]], 0x17191a, 20)); paint.push(lathe([[0, Y0 + .002], [R + .002, Y0 + .001]].reverse(), DARK, 20));
  // ---- mouth: rolled rim, the bag folded over it, and what is in it
  paint.push(put(ink(new THREE.TorusGeometry(R + .001, .009, 6, 28), LITE), { rot: [Q, 0, 0], at: [0, Y1 + .006, 0] })); const bag = []; for (let r = 0; r < 4; r++) bag.push(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU, w = k.hash(i, r) * .012, [q, y] = [[R + .013 + w * .5, Y1 - .06 - w * 2.4], [R + .013, Y1 + .008], [R - .012, Y1 + .014], [R - .035 - w, Y1 - .13]][r]; return [Math.sin(a) * q, y, Math.cos(a) * q]; })); matte.push(k.skin(bag, 0x3c4145, { closeU: true }));
  matte.push(ink(new THREE.CircleGeometry(R - .03, 16), 0x121313, 0, Y1 - .125, 0, -Q), put(cyl(.032, .032, .12, 0xb7332a, 12), { rot: [1.1, .4, 0], at: [.05, Y1 - .085, -.03] }), put(box(.15, .05, .1, 0xc6a878), { rot: [.3, .8, .2], at: [-.06, Y1 - .09, .03] }), put(k.lathe([[.026, 0], [.037, .1], [.039, .104], [.034, .106]], 0xe7e2d6, 12), { rot: [.5, 0, -.5], at: [.02, Y1 - .11, .07] }), put(k.skin([[[-.05, 0, -.03], [.04, .02, -.05], [.06, .0, .04]], [[-.06, .03, .0], [0, .05, 0], [.05, .03, .03]], [[-.05, .0, .05], [0, .02, .06], [.05, -.01, .07]]], 0xdad8cd, { smooth: false }), { at: [-.04, Y1 - .06, -.07], rot: [0, 0, 0] }));
  for (let i = 0; i < 5; i++) matte.push(put(cyl(.0042, .0042, .03, i % 2 ? 0xc9a878 : 0xe3e0d6, 6), { rot: [Q, k.hash(i, 8) * 6, 0], at: [(k.hash(i, 1) - .5) * .5, .006, (k.hash(i, 2) - .5) * .4] })); // cigarette ends that missed
  const mud = new THREE.Color(0x524a3d); for (const g of paint) k.shade(g, (x, y, z, c) => { if (y < .45) c.lerp(mud, .55 * (1 - y / .45)); if (y > .5 && y < .8 && k.hash(Math.round(x * 60), Math.round(z * 60)) > .86) c.lerp(mud, .3); });
  const tag = k.decal(k.merge([put(k.card(.13, .15), { rot: [0, Math.PI, 0], at: [0, .68, -R - .0095] }), put(k.card(.13, .15), { at: [0, .68, R + .0095] })]), 256, 296, (c, w, h) => { c.clearRect(0, 0, w, h); const st = (x, y, a, bw, bh, col, t, tc, px) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.roundRect(-bw / 2, -bh / 2, bw, bh, 5); c.fill(); c.fillStyle = tc; c.font = `700 ${px}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 2, bw * .88); c.restore(); }; st(118, 70, -.08, 190, 84, '#e4e0d2', 'PAPERERA', '#2a5a3c', 32); st(170, 160, .12, 116, 60, '#d3a62a', 'NETA!', '#1d1d1d', 32); st(80, 226, -.16, 110, 58, '#262a2e', 'GAT NEGRE', '#ddd', 20); }, { key: 'paperera-tag', clear: 1, rough: .6 });
  return { parts: { paint, metal, matte }, extra: [tag] };
}
