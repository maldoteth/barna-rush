// The cast-iron lamp of the Rambla, the Born and the old squares: bell-shaped foot, fluted shaft, four scrolled arms and five round lanterns with crowns.
// 4.6 m tall, 1.35 m across the arms, which start 3 m up. The frosted glass itself is the light.
export const meta = {
  id: 'fanal_antic', name: 'Old town lamp', kind: 'street',
  about: 'Look at the top of each lantern: it wears a small crown. A lamp with five of them outranks most of the people below.',
};
const IRON = 0x1d2021, EDGE = 0x2c3031, DEEP = 0x111314, FROST = 0xf3e2bd, TAU = Math.PI * 2, OUT = .53, ARM = 3.52, MID = 3.98;

export function build(k, detail) {
  const { lathe, skin, put, around, copy } = k, far = !!detail, paint = [], glow = [];
  if (far) {
    const lamp = (x, y, z) => { glow.push(lathe([[.085, y + .06], [.135, y + .4]], FROST, 5, x, 0, z)); paint.push(lathe([[.15, y + .4], [.15, y + .45], [.05, y + .56], [0, y + .64]], IRON, 5, x, 0, z)); };
    paint.push(lathe([[.27, 0], [.13, .5], [.09, .62]], DEEP, 6), lathe([[.07, .6], [.05, MID]], DEEP, 4)); lamp(0, MID, 0); for (let i = 0; i < 4; i++) { const a = i * TAU / 4, s = Math.sin(a), c = Math.cos(a); lamp(s * OUT, ARM, c * OUT); paint.push(k.rod([0, 3.2, 0], [s * OUT, ARM + .04, c * OUT], .03, IRON, .03, 3)); }
    return { parts: { paint, glow } };
  }
  const turn = (runs, hex, n, y = 0) => runs.map(r => lathe(r.map(([a, b]) => [a, b + y]), hex, n));
  const flutes = (n, r0, y0, r1, y1, deep) => Array.from({ length: n }, (_, i) => skin([[r0, y0], [r1, y1]].map(([r, y]) => [0, .3, .7, 1].map(u => { const a = (i + u) / n * TAU, q = r * (1 - (u % 1 ? deep : 0)); return [Math.sin(a) * q, y, Math.cos(a) * q]; })), IRON)).map(g => k.shade(g, (x, y, z, c) => { const u = (Math.atan2(x, z) / TAU * n + n * 2) % 1; c.multiplyScalar(u < .02 || u > .98 ? 1.7 : .75); }));
  /** Pointed cresting round a ring, seen from both sides: n teeth. */
  const crown = (n, r, y, h, lean, hex) => { const lo = [], hi = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, s = Math.sin(a), c = Math.cos(a), t = i % 2 ? h : h * .3, q = r + (i % 2 ? lean : lean * .3); lo.push([s * r, y, c * r]); hi.push([s * q, y + t, c * q]); } return [skin([lo, hi], hex, { closeU: true, smooth: false }), skin([lo, hi].map(L => L.map(([x, Y, z]) => [x * .97, Y - .001, z * .97]).reverse()), hex, { closeU: true, smooth: false })]; };

  // ---- foot like a bell, then the shaft
  paint.push(...turn([[[.29, -.02], [.29, .05], [.27, .075]], [[.27, .075], [.255, .1], [.215, .2], [.165, .36], [.14, .5]], [[.14, .5], [.162, .51], [.162, .54], [.135, .56]], [[.135, .56], [.112, .62], [.095, .7]], [[.095, .7], [.108, .71], [.108, .735], [.088, .75]]], EDGE, 18));
  for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * TAU; paint.push(...put([k.box(.022, .3, .012, IRON, 0, 0, 0)], { at: [Math.sin(a) * .2, .27, Math.cos(a) * .2], rot: [0, a, 0] }).map(g => g)); }
  paint.push(...flutes(12, .086, .75, .066, 1.62, .12), ...turn([[[.067, 1.6], [.087, 1.62], [.087, 1.65], [.067, 1.67]]], EDGE, 14), ...flutes(10, .06, 1.67, .05, 2.86, .13));
  paint.push(...turn([[[.05, 2.84], [.072, 2.86], [.072, 2.885], [.052, 2.9]], [[.052, 2.9], [.06, 2.98], [.095, 3.06]], [[.095, 3.06], [.1, 3.09], [.1, 3.17], [.09, 3.2]], [[.09, 3.2], [.055, 3.24], [.045, 3.34], [.042, 3.62]], [[.042, 3.62], [.062, 3.64], [.062, 3.665], [.042, 3.68]], [[.042, 3.68], [.034, 3.8], [.03, MID]]], EDGE, 14));
  paint.push(...around(8, .056, () => skin([[-.02, 0, 0, .02], [-.022, .1, .02, .022], [-.006, .17, .055, .006]].map(([a, y, z, b]) => [[a, 2.9 + y, z], [0, 2.9 + y, z + .008], [b, 2.9 + y, z]]), EDGE)));
  // ---- four arms: a long S with a curl above and one below, and a leaf where they meet
  const curl = (y, z, r, a0, a1, t) => k.tube(Array.from({ length: 9 }, (_, i) => { const u = i / 8, a = a0 + (a1 - a0) * u, q = r * (1 - u * .68); return [0, y + Math.sin(a) * q, z + Math.cos(a) * q]; }), t, IRON, 9, 4);
  const arm = [k.tube([[0, 3.13, .09], [0, 3.05, .2], [0, 3.06, .33], [0, 3.2, .46], [0, 3.36, .525], [0, ARM, OUT]], .0175, IRON, 13, 5), curl(3.2, .2, .1, -1.5, 3.4, .0115), curl(3.0, .4, .085, 1.5, -3.6, .0105), k.tube([[0, 3.5, .045], [0, 3.42, .14], [0, 3.32, .26], [0, 3.2, .36]], .009, IRON, 7, 4), lathe([[0, 3.178], [.02, 3.2], [0, 3.222]], EDGE, 6, 0, 0, .36)];
  for (let i = 0; i < 4; i++) paint.push(...put(copy(arm), { rot: [0, i * TAU / 4, 0] }));
  // ---- one lantern, five times
  const lamp = [...turn([[[.018, -.03], [.04, -.02], [.046, .005], [.03, .02]], [[.03, .02], [.06, .035], [.092, .05]], [[.092, .05], [.1, .056], [.1, .074], [.086, .078]]], EDGE, 9), ...turn([[[.134, .4], [.156, .4], [.162, .418], [.162, .436], [.14, .45]], [[.14, .45], [.128, .485], [.1, .525], [.062, .55]], [[.062, .55], [.066, .556], [.066, .568], [.048, .574]], [[.048, .574], [.046, .612]], [[.046, .612], [.056, .616], [.056, .624], [0, .632]]], EDGE, 10),
    ...crown(9, .158, .434, .05, .016, EDGE), ...crown(6, .05, .622, .045, .014, EDGE), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU, s = Math.sin(a), c = Math.cos(a); return k.rod([s * .09, .07, c * .09], [s * .14, .405, c * .14], .0045, IRON, .0045, 4); })];
  const glass = lathe([[.084, .074], [.099, .16], [.119, .29], [.134, .402]], FROST, 14); k.shade(glass, (x, y, z, c) => c.multiplyScalar(.72 + .28 * Math.min(1, (y - .07) / .22)));
  const spots = [[0, MID, 0], ...Array.from({ length: 4 }, (_, i) => [Math.sin(i * TAU / 4) * OUT, ARM, Math.cos(i * TAU / 4) * OUT])]; for (const at of spots) { paint.push(...put(copy(lamp), { at })); glow.push(put(glass.clone(), { at })); }

  const mud = new k.THREE.Color(0x544c3f); for (const g of paint) k.shade(g, (x, y, z, c) => { if (y < .75) c.lerp(mud, .5 * (1 - Math.max(0, y) / .75) ** 1.5); });
  const no = k.decal(k.paint(new k.THREE.CylinderGeometry(.0615, .063, .34, 12, 1, true), 0xffffff, 0, 1.95, 0), 512, 320, (c, w, h) => { c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; const st = (x, y, a, bw, bh, col, t, tc, px) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(-bw / 2, -bh / 2, bw, bh); c.fillStyle = tc; c.font = `700 ${px}px sans-serif`; c.fillText(t, 0, 2, bw * .88); c.restore(); }; st(256, 60, 0, 96, 50, '#e4e0d0', '0318', '#27405e', 32); st(120, 150, .1, 84, 60, '#c0402f', 'RAVAL', '#fff', 24); st(300, 230, -.12, 92, 60, '#dcd7c6', 'VEÏNES', '#20242a', 24); st(430, 130, .06, 60, 60, '#cda52b', '?', '#1c1c1c', 42); }, { key: 'fanal-antic-stickers', clear: 1, rough: .6 });
  return { parts: { paint, glow }, extra: [no] };
}
