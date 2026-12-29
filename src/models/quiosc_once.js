// The small green booth where lottery tickets are sold: one seat, one window, one heater. 1.35 x 1.15 m, 2.45 tall; the window looks to -z.
export const meta = {
  id: 'quiosc_once', name: 'Lottery booth', kind: 'street',
  about: 'Many of the people who sell the daily ticket from these booths are blind. They know their customers by the step.',
  place: { order: 11, at: 'real', spots: ['here', 'kerb'], quarter: true, size: [1.5, 1.35], tall: 2.45, out: 1.15, walk: 1.5, face: 'wall', near: 24, far: 150, maxNear: 3, maxFar: 12 },
};
const GREEN = 0x1f6a43, DEEP = 0x17492f, PALE = 0xd8dcd5, STEEL = 0xa2a8a9;

export function build(k, detail) {
  const far = !!detail, { put, box, cyl, THREE } = k, Q = Math.PI / 2, paint = [], metal = [], matte = [], clear = [], glow = [], prints = [], W = 1.3, D = 1.1, z0 = -D / 2;
  const slab = (w, h, d, hex, x, y, z, b = .01) => far ? box(w, h, d, hex, x, y, z) : put(k.plate([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, hex, [], b), { at: [x, y, z] }), cut = (g, x, y, w, h) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + u.getX(i) * w) / 512, 1 - (y + (1 - u.getY(i)) * h) / 512); return g; };
  paint.push(slab(W + .06, .1, D + .06, 0x2a2f2d, 0, .05, 0), slab(W, .95, D, GREEN, 0, .575, 0, .03), slab(W + .22, .3, D + .22, GREEN, 0, 2.22, 0, .05), slab(W + .1, .06, D + .1, DEEP, 0, 2.4, 0, .02), slab(W, 1.05, .05, GREEN, 0, 1.56, -z0 - .025)); for (const x of [-1, 1]) for (const z of [-1, 1]) paint.push(box(.06, 1.05, .06, DEEP, x * (W / 2 - .03), 1.56, z * (D / 2 - .03)));
  // ---- windows: the front one with a hatch and a dished steel tray, one in each side, a door behind
  clear.push(box(W - .12, .98, .012, 0x1a2b1a, 0, 1.56, z0 + .02), ...[-1, 1].map(s => box(.012, .98, D - .12, 0x1a2b1a, s * (W / 2 - .02), 1.56, 0)));
  glow.push(box(W - .35, .025, .05, 0xfff4dc, 0, 2.05, z0 - .06));
  if (!far) {
    metal.push(slab(.74, .025, .24, STEEL, 0, 1.075, z0 - .1, .006), box(.7, .012, .012, 0xc3c8c9, 0, 1.09, z0 - .215), put(k.plate([[-.21, 0], [.21, 0], [.21, .24], [-.21, .24]], .016, STEEL, [[[-.18, .02], [.18, .02], [.18, .215], [-.18, .215]]], .003), { at: [0, 1.09, z0 + .004] })); matte.push(box(.36, .19, .006, 0x070908, 0, 1.2, z0 + .008));
    paint.push(put(k.plate([[-.36, .15], [.36, .15], [.36, 2.0], [-.36, 2.0]], .02, 0x24744b, [], .005), { at: [.12, 0, -z0 + .008] })); metal.push(cyl(.013, .013, .05, STEEL, 9, -.17, 1.05, -z0 + .04, Q), box(.02, .1, .014, STEEL, -.17, 1.02, -z0 + .064)); for (const y of [.45, 1.08, 1.7]) metal.push(cyl(.011, .011, .08, 0x828988, 7, .49, y, -z0 + .018));
    for (let i = 0; i < 8; i++) paint.push(box(.4, .012, .014, DEEP, .12, .3 + i * .026, -z0 + .022, -.5)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) paint.push(box(.012, .5, .03, DEEP, s * (W / 2 + .004), .6, -.33 + i * .22));
    metal.push(slab(.52, .3, .34, 0xb9bebc, .25, 2.57, .15, .015)); for (let i = 0; i < 6; i++) metal.push(box(.44, .012, .008, 0x7f8685, .25, 2.48 + i * .034, -.024)); // the air conditioner sits on the roof
    matte.push(put(k.body([{ at: [0, 1.12, -.02], r: [.2, .13] }, { at: [0, 1.32, -.03], r: [.22, .12] }, { at: [0, 1.45, -.04], r: [.12, .08] }, { at: [0, 1.52, -.05], r: [.05, .05] }], 0x3c4f66, 10), { at: [.02, 0, .1] }), put(k.ball(.095, 0xa67456), { at: [.02, 1.63, .04] }), put(k.ball(.1, 0x4a4642), { scale: [1, .8, 1], at: [.02, 1.67, .06] })); // somebody at work behind the glass
  }
  matte.push(box(W - .1, .02, D - .1, 0x1c1f1e, 0, 1.06, 0), box(W - .1, 1, .01, 0x2d332f, 0, 1.56, -z0 - .056)); // the inside, seen through dark glass
  if (far) { for (const g of clear) k.shade(g, (x, y, z, c) => c.set(0x121815)); paint.push(...clear.splice(0)); } // from afar the glass is just dark
  // ---- lettering: fascia on four sides, strings of tickets in the window, today's number
  for (const [w, x, z, r] of [[W + .1, 0, z0 - .1125, Math.PI], [W + .1, 0, -z0 + .1125, 0], [D + .1, W / 2 + .1125, 0, Q], [D + .1, -W / 2 - .1125, 0, -Q]]) prints.push(put(cut(k.card(w, .2), 0, 0, 512, 80), { rot: [0, r, 0], at: [x, 2.22, z] }));
  prints.push(put(cut(k.card(.24, .84), 0, 96, 128, 416), { rot: [0, Math.PI, 0], at: [.44, 1.6, z0 + .012] }), put(cut(k.card(.24, .84), 0, 96, 128, 416), { rot: [0, Math.PI, 0], at: [-.44, 1.6, z0 + .012] }), put(cut(k.card(.6, .3), 144, 96, 256, 128), { rot: [0, Math.PI, 0], at: [0, 1.78, z0 + .012] }), put(cut(k.card(.5, .62), 144, 240, 210, 260), { rot: [0, Q, 0], at: [W / 2 - .012, 1.6, .1] }));
  const mud = new THREE.Color(0x544c3e); for (const g of paint) k.shade(g, (x, y, z, c) => { if (y < .55) c.lerp(mud, .5 * (1 - y / .55)); });
  const sheet = k.decal(k.merge(prints), 512, 512, (c) => {
    const F = k.FONT; c.fillStyle = '#1b5c3a'; c.fillRect(0, 0, 512, 512); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f3f1e4'; c.font = `700 58px ${F}`; c.fillText('LOTERIA', 256, 44); const V = ['#d9e5c9', '#f1dca4', '#e8c3b4', '#c4d9e4'];
    for (let j = 0; j < 8; j++) for (let i = 0; i < 2; i++) { const x = 4 + i * 62, y = 100 + j * 51; c.fillStyle = V[(i + j) % 4]; c.fillRect(x, y, 58, 47); c.fillStyle = '#2a5a3c'; c.fillRect(x, y, 58, 9); c.fillStyle = '#1d2021'; c.font = `700 17px ${F}`; c.fillText(String(Math.floor(k.hash(i + 3, j) * 89999 + 10000)), x + 29, y + 24); c.fillStyle = '#8c8a7c'; c.fillRect(x + 6, y + 36, 46, 4); }
    c.fillStyle = '#0c0e0d'; c.fillRect(144, 96, 256, 128); c.fillStyle = '#ffb02e'; c.font = '700 26px Menlo, monospace'; c.fillText('AVUI', 272, 122); c.font = '700 56px Menlo, monospace'; c.fillText('35.000 €', 272, 178, 244); c.fillStyle = '#f2ead2'; c.fillRect(144, 240, 210, 260); c.fillStyle = '#1b5c3a'; c.font = `700 40px ${F}`; c.fillText('Avui', 249, 278); c.fillText('pot ser', 249, 322); c.fillText('el dia', 249, 366); c.fillStyle = '#d8a526'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Q, r = i % 2 ? 19 : 46; c.lineTo(249 + Math.cos(a) * r, 440 + Math.sin(a) * r); } c.fill();
  }, { key: 'quiosc-once', rough: .4, glow: .55 });
  return { parts: { paint, ...(far ? {} : { clear }), glow, matte, ...(far ? {} : { metal }) }, extra: [sheet] };
}
