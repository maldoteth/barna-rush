// L'Estel Ferit, "the wounded star" (Rebecca Horn, 1992): four rusty steel cubes with windows, piled crookedly to 10 m on the beach.
export const meta = {
  id: 'estel_ferit', name: "L'Estel Ferit",
  about: "The four leaning cubes remember the little restaurants and bath houses that once stood on the beach of Barceloneta.",
  kind: 'landmark', at: [41.3783, 2.1922], solid: [[[-2.6, -2.6], [2.6, -2.6], [2.6, 2.6], [-2.6, 2.6]]],
};
export function build(k, detail) {
  const { box, plate, put, hash, shade } = k, far = detail > 0, P = { plain: [], metal: [], window: [], glow: [] }, RUST = 0x6b3f2b, W = 2.55, H = 2.42;
  P.plain.push(box(5.4, .55, 5.2, 0xa59a86, 0, .27, 0)); if (!far) P.plain.push(box(5.5, .06, 5.3, 0xb1a692, 0, .57, 0));
  const lean = [[0, 0, .012, .1, .045], [.04, -.06, -.05, .16, .02], [.0, .05, .045, .05, -.035], [.16, .02, -.018, .12, .03]]; let y = .58;
  lean.forEach(([x, z, rx, ry, rz], i) => { const g = { metal: [], window: [], glow: [] }, t = .1; const rust = q => shade(q, (a, b, c, e) => e.multiplyScalar(.8 + hash(Math.round(a * 9) + i * 40, Math.round(b * 9 + c * 5)) * .4));
    for (let s = 0; s < 4; s++) { const turn = o => put(o, { rot: [0, s * Math.PI / 2, 0] }), open = s !== 1; const hole = [[-1.06, .3], [1.06, .3], [1.06, H - .34], [-1.06, H - .34]]; g.metal.push(...[plate([[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]], t, RUST, open ? [hole] : [])].map(q => turn(rust(q.translate(0, 0, W / 2 - t / 2))))); if (!open) continue;
      g.window.push(turn(k.paint(new k.THREE.PlaneGeometry(2.12, H - .64), i % 2 ? 0x55656a : 0x3d4c52, 0, H / 2 - .02, W / 2 - .16))); if (!far) { for (let j = 0; j <= 5; j++) g.metal.push(turn(box(.055, H - .64, .07, 0x3b2a22, -1.06 + j * .424, H / 2 - .02, W / 2 - .1))); for (const h of [.3, H / 2 - .02, H - .34]) g.metal.push(turn(box(2.12, .06, .07, 0x3b2a22, 0, h, W / 2 - .1))); } }
    g.metal.push(box(W - .02, .06, W - .02, 0x54311f, 0, H - .03, 0), box(W - .02, .06, W - .02, 0x54311f, 0, .03, 0)); for (const n in g) P[n].push(...put(g[n], { at: [x, y, z], rot: [rx, ry, rz] })); y += H + .02; });
  return { parts: P };
}
