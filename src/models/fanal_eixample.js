// The tall grey street column of the Eixample: a long arm over the carriageway (-z) and a short one, lower, over the pavement (+z), both with flat LED heads.
// Very many copies: about 4,500 triangles near, 66 far.
export const meta = {
  id: 'fanal_eixample', name: 'Eixample street lamp', kind: 'street',
  about: 'One post, two lamps: the high one lights the traffic, the low one behind it is for people on foot.',
};
const GREY = 0x7f8587, DARK = 0x565b5e, PALE = 0x9a9fa0, WARM = 0xffe3bb;
const TOP = 8.3, LOW = 4.55, TAU = Math.PI * 2;

export function build(k, detail) {
  const { box, rbox, cyl, lathe, put, rod } = k, Q = Math.PI / 2;
  if (detail) {
    const tube = (r0, y0, r1, y1, n) => k.paint(new k.THREE.CylinderGeometry(r1, r0, y1 - y0, n, 1, true), GREY, 0, (y0 + y1) / 2, 0);
    return { parts: { paint: [tube(.095, 0, .085, 3.2, 5), tube(.07, 3.2, .05, TOP, 5), rod([0, TOP, 0], [0, TOP + .22, -1.5], .035, GREY, .03, 3), rod([0, LOW - .16, .05], [0, LOW + .11, .68], .024, GREY, .02, 3), box(.28, .07, .62, DARK, 0, TOP + .25, -1.75, .1), box(.2, .06, .42, DARK, 0, LOW + .12, .86, -.08)],
      glow: [k.card(.22, .5, 0, TOP + .21, -1.75, Q + .1), k.card(.15, .32, 0, LOW + .085, .86, Q - .08)] } };
  }
  const paint = [], metal = [], matte = [], glow = [];
  // ---- column: thick foot, one step at first-floor height, then a taper to the arm
  paint.push(lathe([[.092, .02], [.088, 3.14]], GREY, 18), lathe([[.088, 3.14], [.096, 3.15], [.096, 3.22], [.072, 3.27]], DARK, 18), lathe([[.071, 3.27], [.05, TOP - .06]], GREY, 14), lathe([[.05, TOP - .06], [.06, TOP - .05], [.06, TOP + .05], [.045, TOP + .075], [0, TOP + .08]], DARK, 14));
  // ---- foot plate with its bolts, half sunk in cement
  metal.push(rbox(.36, .36, .022, .02, 0x6b6f70, 0, .012, 0, Q)); paint.push(lathe([[.13, .022], [.1, .06], [.093, .09]], DARK, 18));
  for (const x of [-1, 1]) for (const z of [-1, 1]) metal.push(cyl(.02, .02, .018, 0x8d9293, 6, x * .135, .032, z * .135), cyl(.01, .01, .04, 0x77684f, 7, x * .135, .05, z * .135)), paint.push(rod([x * .06, .03, z * .06], [x * .1, .03, z * .1], .012, DARK, .012, 4));
  // ---- service door, on the pavement side
  const shell = (r, a, y0, y1, hex, at = 0) => k.paint(new k.THREE.CylinderGeometry(r, r, y1 - y0, 7, 1, true, at - a, a * 2), hex, 0, (y0 + y1) / 2, 0);
  matte.push(shell(.0935, .66, .46, .94, 0x1c1e1f)); paint.push(shell(.0965, .6, .475, .925, 0x888e90)); metal.push(cyl(.011, .011, .012, 0xb8bcbd, 5, 0, .87, .098, Q), cyl(.011, .011, .012, 0xb8bcbd, 5, 0, .53, .098, Q));
  // ---- steel bands, one with a forgotten cable tie
  for (const y of [2.42, 2.56]) metal.push(lathe([[.0895, y - .009], [.092, y - .009], [.092, y + .009], [.0895, y + .009]], 0xa4a9ab, 16)); matte.push(cyl(.0925, .0925, .006, 0xe5e5df, 14, 0, 2.05, 0), rod([.09, 2.05, .02], [.16, 2.09, .05], .003, 0xe5e5df, .002, 4));
  // ---- arms
  const arm = (pts, r) => paint.push(k.tube(pts, r, GREY, 14, 9)); arm([[0, TOP - .02, 0], [0, TOP + .06, -.12], [0, TOP + .15, -.55], [0, TOP + .22, -1.5]], .034); arm([[0, LOW - .22, .05], [0, LOW - .06, .13], [0, LOW + .06, .33], [0, LOW + .11, .7]], .024);
  paint.push(lathe([[.064, LOW - .3], [.082, LOW - .29], [.082, LOW - .13], [.064, LOW - .12]], DARK, 14)); for (const y of [LOW - .26, LOW - .16]) metal.push(cyl(.009, .009, .03, 0xb0b4b5, 6, 0, y, -.082, Q));
  /** Flat LED lamp: ribs for cooling on its back, rows of small lenses beneath. */
  const head = (w, l, z, y, tilt, dir) => {
    const at = { at: [0, y, z], rot: [tilt, 0, 0] }, P = [put(rbox(w, l, .055, .035, DARK), { rot: [Q, 0, 0] }), box(.075, .06, .16, DARK, 0, .005, -dir * (l / 2 + .02))], G = [], N = [];
    for (let i = 0; i < 7; i++) P.push(box(.008, .022, l * .62, PALE, (i - 3) * w * .11, .036, dir * l * .05)); N.push(box(w * .82, .006, l * .8, 0x202325, 0, -.029, 0));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) G.push(box(w * .19, .008, l * .075, WARM, (i - 1) * w * .26, -.033, (j - 3) * l * .11)); paint.push(...put(P, at)); matte.push(...put(N, at)); glow.push(...put(G, at));
  };
  head(.29, .64, -1.76, TOP + .255, .1, -1); head(.21, .44, .88, LOW + .115, -.08, 1);
  // ---- what the street does to the first two metres
  const mud = new k.THREE.Color(0x4d4539), old = new k.THREE.Color(0x6a7072); for (const g of paint) k.shade(g, (x, y, z, c) => { if (y < .6) c.lerp(mud, .55 * (1 - y / .6) ** 1.5); else if (y < 2.4) c.lerp(old, k.hash(Math.round(x * 90), Math.round(z * 90)) * .25); });
  const wrap = k.paint(new k.THREE.CylinderGeometry(.0915, .0925, 1.05, 18, 1, true), 0xffffff, 0, 1.5, 0);
  const stuck = k.decal(wrap, 512, 1024, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; const st = (x, y, a, bw, bh, col, t, tc = '#fff', px = bh * .5) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(-bw / 2, -bh / 2, bw, bh); c.fillStyle = tc; c.font = `700 ${px}px sans-serif`; c.fillText(t, 0, 2, bw * .88); c.restore(); };
    st(256, 90, 0, 104, 52, '#e9e7dd', '12-0417', '#26292b', 25); st(120, 330, .06, 88, 62, '#d8b233', 'BARRI', '#1c1c1c'); st(145, 415, -.12, 74, 50, '#2f6f9a', 'SOROLL'); st(330, 300, -.04, 120, 168, '#e6e2d4', 'ES LLOGA', '#8e2320', 24);
    c.fillStyle = '#55585a'; for (let i = 0; i < 6; i++) c.fillRect(284, 322 + i * 8, 92 - k.hash(i, 4) * 30, 3); for (let i = 0; i < 7; i++) { c.fillStyle = '#e6e2d4'; c.fillRect(271 + i * 17, 380, 15, 30 + (i === 2 || i === 5 ? -28 : 0)); } // paper with strips to tear off
    st(330, 560, .16, 70, 70, '#c2453a', 'PROU!', '#fff', 22); st(210, 610, -.2, 92, 34, '#23262a', 'GAT NEGRE'); st(455, 470, .1, 60, 80, '#5b8c5a', 'HORT', '#f3f0df', 22);
    c.fillStyle = 'rgba(214,212,204,.95)'; for (let i = 0; i < 60; i++) c.fillRect(60 + k.hash(i, 1) * 110, 700 + k.hash(i, 2) * 70, 3 + k.hash(i, 3) * 15, 2 + k.hash(i, 5) * 9); // a sticker somebody scraped off
    c.strokeStyle = '#1d1f24'; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(260, 800); c.bezierCurveTo(290, 720, 310, 880, 340, 780); c.bezierCurveTo(370, 700, 372, 880, 420, 770); c.stroke();
  }, { key: 'fanal-eixample', clear: 1, rough: .65 });
  return { parts: { paint, metal, matte, glow }, extra: [stuck] };
}
