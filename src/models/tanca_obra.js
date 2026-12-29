// A hole in the pavement and what stands round it: four yellow barriers with red and white boards, orange netting, a heap of panots, sand in a bag and a cone. 4.1 x 2.4 m.
export const meta = {
  id: 'tanca_obra', name: 'Street works', kind: 'street',
  about: '"Disculpeu les molèsties." The city apologises on every barrier, and there is always a barrier.',
  place: { order: 18, at: 'kerb', every: 130, chance: .28, streets: ['main', 'high', 'side'], districts: { gotic: .5, born: .5, ciutadella: .3, '*': 1 }, size: [4.1, 2.3], tall: 1.15, out: 1.5, walk: 1.4, turn: .03, apart: 170, near: 24, far: 150, maxNear: 3, maxFar: 12, max: 130 },
};
const YELLOW = 0xe9b40f, DEEP = 0xc4930b;

export function build(k, detail) {
  const far = !!detail, { put, box, rod, THREE } = k, Q = Math.PI / 2, H = k.hash, paint = [], plain = [], matte = [], boards = [], nets = [], rubber = [];
  const cut = (g, x, y, w, h) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + u.getX(i) * w) / 512, 1 - (y + (1 - u.getY(i)) * h) / 512); return g; };
  /** One barrier: frame of round tube, bars, a board, two feet that anybody can trip over. */
  const barrier = (w, at, ry, lean = 0) => {
    const P = [], R = [], sg = far ? 3 : 8, tube = (a, b, r = .017, hex = YELLOW) => P.push(rod(a, b, r, hex, r, sg)); if (far) { tube([-w / 2, .1, 0], [-w / 2, 1.05, 0], .025); tube([w / 2, .1, 0], [w / 2, 1.05, 0], .025); } else { P.push(k.tube([[-w / 2, .1, 0], [-w / 2, .95, 0], [-w / 2 + .03, 1.035, 0], [-w / 2 + .11, 1.06, 0], [0, 1.06, 0], [w / 2 - .11, 1.06, 0], [w / 2 - .03, 1.035, 0], [w / 2, .95, 0], [w / 2, .1, 0]], .018, YELLOW, 50, 8)); tube([-w / 2, .2, 0], [w / 2, .2, 0]); const n = Math.round(w / .12); for (let i = 1; i < n; i++) tube([-w / 2 + i * w / n, .2, 0], [-w / 2 + i * w / n, .72, 0], .0075, DEEP); tube([-w / 2, .72, 0], [w / 2, .72, 0], .012); }
    for (const s of [-1, 1]) R.push(far ? box(.12, .09, .5, 0x26292a, s * (w / 2 - .18), .045, 0) : k.put(k.plate([[-.26, 0], [.26, 0], [.22, .1], [-.22, .1]], .13, 0x26292a, [], .012), { rot: [0, Q, 0], at: [s * (w / 2 - .02), 0, 0] }));
    P.push(box(w - .1, .19, .018, 0xe4e2da, 0, .88, 0)); const B = [cut(k.card(w - .1, .19, 0, .88, .0105), 0, 0, 512, 64), put(cut(k.card(w - .1, .19), 0, 0, 512, 64), { rot: [0, Math.PI, 0], at: [0, .88, -.0105] })], to = { at, rot: [lean, ry, 0] }; paint.push(...put(P, to)); rubber.push(...put(R, to)); boards.push(...put(B, to));
  };
  barrier(1.68, [-.87, 0, -.92], .02, .02); barrier(1.68, [.88, 0, -.9], -.03, -.03); barrier(1.72, [-1.76, 0, -.02], Q + .03); barrier(1.72, [1.76, 0, .02], Q - .05, .02); if (!far) barrier(1.6, [-.9, 0, .93], .04);
  // ---- the hole: edges of broken pavement, dark earth, two pipes; the tiles that came out of it
  const soil = k.paint(new THREE.CircleGeometry(1, far ? 7 : 26), 0x4d3d2c); put(soil, { rot: [-Q, 0, 0], scale: [1.05, .5, 1], at: [-.35, .012, .02] }); if (!far) k.shade(soil, (x, y, z, c) => { const d = Math.hypot((x + .35) / 1.05, (z - .02) / .5); c.multiplyScalar(d < .5 ? .16 : 1); }); matte.push(soil);
  const tile = (x, y, z, rx, ry, rz, i) => plain.push(far ? box(.2, .04, .2, 0x8f8d88, x, y, z, rx, ry, rz) : put(k.plate([[-.1, -.1], [.1, -.1], [.1, .1], [-.1, .1]], .04, new THREE.Color(0x918f89).multiplyScalar(.85 + H(i, 5) * .3), [], .004), { rot: [-Q + rx, ry, rz], at: [x, y, z] }));
  if (far) { plain.push(box(.65, .42, .44, 0x8a8883, 1.22, .21, .1)); matte.push(k.spire(.34, 0, .5, 0xb9a277, 5, .12).translate(.55, 0, .55)); }
  else {
    for (let i = 0; i < 30; i++) { const c = i % 3, r = Math.floor(i / 3) % 2, y = Math.floor(i / 6); tile(1.0 + c * .212 + H(i, 1) * .012, .022 + y * .042, .0 + r * .212 + H(i, 2) * .012, 0, 0, (H(i, 3) - .5) * .12, i); } for (let i = 0; i < 8; i++) tile(.55 + H(i, 21) * .42, .03 + H(i, 24) * .05, -.6 + H(i, 22) * .7, (H(i, 25) - .5) * .7, 0, H(i, 23) * 3, i + 40);
    for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283, r = .92 + H(i, 31) * .22, s = .025 + H(i, 32) * .06; matte.push(put(k.paint(new THREE.IcosahedronGeometry(s, 0), i % 4 ? 0x5b4934 : 0x8a877f), { scale: [1, .7, 1], rot: [i, i * 2, 0], at: [-.35 + Math.sin(a) * 1.03 * r, s * .4, .02 + Math.cos(a) * .5 * r] })); }
    matte.push(rod([-1.2, .02, .1], [.5, .025, -.06], .035, 0xb7532c, .035, 10), rod([-1.1, .015, -.12], [.45, .02, -.2], .02, 0x2a2e33, .02, 8));
    matte.push(k.body([{ at: [0, .01, 0], r: [.3, .3] }, { at: [0, .16, 0], r: [.36, .34] }, { at: [0, .4, 0], r: [.33, .32] }, { at: [0, .55, 0], r: [.3, .29] }], 0xd9d6cb, 16).translate(.62, 0, .56), k.lathe([[0, .67], [.15, .62], [.28, .54]].reverse(), 0xb9a277, 14, .62, 0, .56), rod([.44, .5, .42], [.98, 1.14, .74], .016, 0xa27b4c, .016, 7), put(k.plate([[-.11, -.02], [.11, -.02], [.1, .2], [0, .27], [-.1, .2]], .008, 0x7c8285, [], .002), { rot: [-.5, .9, 3.5], at: [.46, .56, .43] }));
    rubber.push(box(.36, .035, .36, 0x1f2122, -1.5, .018, .62)); matte.push(k.lathe([[.14, .035], [.03, .68], [0, .69]], 0xe4581f, 20, -1.5, 0, .62)); paint.push(k.lathe([[.103, .25], [.072, .43]], 0xeceae2, 20, -1.5, 0, .62));
  }
  // ---- orange net along the front, sagging between cable ties
  { const n = far ? 2 : 16, row = y => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, x = (u - .5) * 3.3; return [x, y > .5 ? y - Math.abs(Math.sin(u * Math.PI * 4)) * .07 : y + H(i, 3) * .03, -.965 - Math.sin(u * Math.PI * 7) * .018]; }), g = k.skin([row(.7).reverse(), row(.12).reverse()].reverse(), 0xffffff), p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / .3; uv[i * 2 + 1] = p.getY(i) / .3; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); nets.push(g); }
  const net = k.decal(k.merge(nets), 128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#ee6a1c'; c.lineWidth = 7; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(16 + i * 32, 16 + j * 32, 13, 11, 0, 0, 7); c.stroke(); } c.lineWidth = 9; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); } }, { key: 'tanca-net', clear: 1, double: 1, rough: .6 }); net.mat.map.wrapS = net.mat.map.wrapT = THREE.RepeatWrapping;
  // ---- notice of the works
  const sign = cut(k.card(.62, .78), 0, 80, 300, 378); paint.push(box(.64, .8, .012, 0xd6d7d3, -.9, .62, -1.0)); boards.push(put(sign, { rot: [0, Math.PI, 0], at: [-.9, .62, -1.0085] }));
  const mud = new THREE.Color(0x6d5a41); for (const g of paint) k.shade(g, (x, y, z, c) => { if (y < .45) c.lerp(mud, .5 * (1 - y / .45)); if (H(Math.round(x * 40), Math.round(y * 40)) > .93) c.lerp(mud, .5); });
  const sheet = k.decal(k.merge(boards), 512, 512, (c) => {
    const F = k.FONT; c.fillStyle = '#efeee8'; c.fillRect(0, 0, 512, 64); c.fillStyle = '#c4261d'; for (let i = -1; i < 9; i++) { c.beginPath(); c.moveTo(i * 64 + 34, 0); c.lineTo(i * 64 + 66, 0); c.lineTo(i * 64 + 32, 64); c.lineTo(i * 64, 64); c.fill(); } for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(94,78,56,.35)'; c.fillRect(H(i, 41) * 512, H(i, 42) * 64, 3 + H(i, 43) * 22, 2 + H(i, 44) * 5); }
    c.fillStyle = '#f0eee4'; c.fillRect(0, 80, 300, 378); c.fillStyle = '#c4261d'; c.fillRect(0, 80, 300, 74); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `700 46px ${F}`; c.fillText('OBRES', 150, 119); c.fillStyle = '#23262a'; c.font = `700 33px ${F}`; c.fillText('Disculpeu', 150, 190); c.fillText('les molèsties', 150, 226, 270); c.font = `500 21px ${F}`; ['Renovem la vorera', 'i la canonada d’aigua', '', 'Inici: 3 de febrer', 'Final: aviat'].forEach((t, i) => c.fillText(t, 150, 272 + i * 27, 276)); c.fillStyle = '#e9b40f'; c.beginPath(); c.moveTo(250, 392); c.lineTo(288, 452); c.lineTo(212, 452); c.fill(); c.strokeStyle = '#c4261d'; c.lineWidth = 6; c.stroke(); c.save(); c.translate(70, 424); c.rotate(-.15); c.fillStyle = '#24282c'; c.fillRect(-44, -16, 88, 32); c.fillStyle = '#e2b52d'; c.font = '700 17px sans-serif'; c.fillText('DES DE 2019', 0, 1, 80); c.restore();
  }, { key: 'tanca-sheet', rough: .45 });
  return { parts: { paint, plain, matte, rubber }, extra: [sheet, net] };
}
