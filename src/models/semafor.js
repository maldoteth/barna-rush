// Barcelona traffic light: grey post, ochre-yellow head with a black face, a small head for bicycles below it and a pedestrian head on the side of the road (+x).
// The game puts its own lit lenses (balls, radius .088) at y 3.14, 2.86, 2.58 and z -0.25; the dark lens discs here sit so that they bulge out of them.
export const meta = {
  id: 'semafor', name: 'Traffic light', kind: 'street', far: 120,
  about: 'Barcelona paints its traffic lights ochre yellow, almost the yellow of its taxis.',
};
const YELLOW = 0xd99a1c, DEEP = 0xb87f14, BLACK = 0x131516, POST = 0x8b9193, LENS = [3.14, 2.86, 2.58];

export function build(k, detail) {
  const { THREE, box, cyl, lathe, skin, put, card, paint: ink } = k, far = !!detail, PI = Math.PI, paint = [], matte = [], metal = [], pics = [], face = [];
  const ring = (w, h, r, n) => { const p = [], a = w / 2 - r, b = h / 2 - r; [[a, b], [-a, b], [-a, -b], [a, -b]].forEach(([x, y], q) => { for (let i = 0; i <= n; i++) { const t = (q + i / n) * PI / 2; p.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } }); return p; };
  const at = (P, z) => P.map(([x, y]) => [x, y, z]), fill = (P, z, hex) => ink(new THREE.ShapeGeometry(new THREE.Shape(P.map(p => new THREE.Vector2(...p)))), hex, 0, 0, z);
  /** Moulded yellow housing, centred, back at z0 and front at z1 (facing +z), with a rim round a sunken black face. */
  const shell = (w, h, r, z0, z1) => { const n = far ? 1 : 4, o = ring(w, h, r, n), b = ring(w * .86, h - w * .14, r * .8, n), i = ring(w - .03, h - .03, r - .012, n), d = z1 - .014; return { yellow: [put(fill(b.map(([x, y]) => [-x, y]).reverse(), 0, DEEP), { rot: [0, PI, 0], at: [0, 0, z0] }), skin([at(b, z0), at(o, z0 + .05), at(o, z1)], YELLOW, { closeU: true, smooth: false }), skin([at(o, z1), at(i, z1), at(i, d)], YELLOW, { closeU: true, smooth: false })], black: fill(i, d, BLACK) }; };
  /** Hood over a lens: long at the top, cut away at the sides, yellow outside and black inside. */
  const hood = (r, y, z, long, short, n) => { const A = 2.15, L = (R, f) => Array.from({ length: n + 1 }, (_, i) => { const a = A - i / n * A * 2, u = Math.min(1, Math.max(0, (Math.abs(a) - .8) / (A - .8))), l = short + (long - short) * (1 - u * u * (3 - 2 * u)); return [Math.sin(a) * R, y + Math.cos(a) * R, z + (f ? l : 0)]; }), t = .005; return [[skin([L(r, 0), L(r, 1)], YELLOW), ...(far ? [] : [skin([L(r, 1), L(r - t, 1)], 0xf0b93a)])], skin([L(r - t, 1), L(r - t, 0)], 0x0b0c0d)]; };
  const place = (o, to) => { paint.push(...put(o.yellow, to)); matte.push(...put([o.black].flat(), to)); };

  // ---- post
  const mud = new THREE.Color(0x544c3f);
  if (far) paint.push(cyl(.05, .055, 3.42, POST, 6, 0, 1.71, 0));
  else {
    paint.push(lathe([[.0545, .02], [.0545, 3.42]], POST, 16), lathe([[.0545, 3.42], [.058, 3.42], [.058, 3.45], [.03, 3.47], [0, 3.472]], DEEP, 16), lathe([[.1, .012], [.085, .035], [.056, .06]], 0x767c7e, 16)); metal.push(k.rbox(.26, .26, .016, .015, 0x74797b, 0, .008, 0, PI / 2)); for (const x of [-1, 1]) for (const z of [-1, 1]) metal.push(cyl(.014, .014, .016, 0x9ea3a4, 6, x * .1, .024, z * .1), cyl(.007, .007, .034, 0x7a6a50, 6, x * .1, .034, z * .1));
    for (const y of [3.3, 2.42, 1.98, 1.62, 2.3, 1.86]) metal.push(lathe([[.0555, y - .008], [.0585, y - .008], [.0585, y + .008], [.0555, y + .008]], 0xa9aeb0, 14)); matte.push(ink(new THREE.CylinderGeometry(.0565, .0565, .22, 6, 1, true, PI - .5, 1), 0x7b8183, 0, .52, 0)); metal.push(cyl(.008, .008, .008, 0xc0c4c5, 5, 0, .59, .057, PI / 2)); // hatch with its screw
    matte.push(k.tube([[.03, 3.4, -.04], [.045, 3.44, -.09], [.03, 3.4, -.14], [.01, 3.3, -.15]], .009, 0x1a1b1c, 12, 5)); // cable into the head
  }
  // ---- the head for traffic: everything is built facing +z and turned
  const back = { rot: [0, PI, 0] }; { const o = shell(.3, .87, .05, .085, .284); for (const g of [...o.yellow, o.black]) g.translate(0, LENS[1], 0); place(o, back); }
  for (const y of LENS) { const [a, b] = hood(.117, y, .272, .2, .035, far ? 5 : 40); paint.push(...put(a, back)); if (!far) matte.push(put(b, back)); face.push([y, .106]); if (!far) paint.push(put(lathe([[.112, 0], [.12, .006], [.108, .012]], 0x24282a, 18), { rot: [PI / 2, 0, 0], at: [0, y, .27] }).rotateY(PI)); }
  for (const [y, r] of face) matte.push(put(ink(new THREE.CircleGeometry(r, far ? 8 : 18), 0x0d0e0f, 0, y, .286), back));
  if (!far) for (const y of [3.0, 2.72]) paint.push(put(box(.302, .006, .19, DEEP, 0, y, .18), back)); // joints between the three boxes
  if (!far) for (const y of [3.3, 2.42]) paint.push(put(box(.07, .05, .07, DEEP, 0, y, .075), back));
  // ---- small head for bicycles at the height of a rider's eye
  { const o = shell(.135, .37, .025, .075, .17); for (const g of [...o.yellow, o.black]) g.translate(0, 1.8, 0); place(o, back); if (!far) { for (const i of [-1, 0, 1]) { const [a, b] = hood(.05, 1.8 + i * .115, .158, .07, .012, 8); paint.push(...put(a, back)); matte.push(put(b, back)); } for (const y of [1.98, 1.62]) paint.push(put(box(.05, .03, .05, DEEP, 0, y, .07), back)); } }
  // ---- pedestrian head, towards the people on the other side of the road
  const side = { rot: [0, PI / 2, 0], at: [.09, 2.08, .1] }; place(shell(.27, .52, .04, 0, .19), side);
  if (!far) { for (const y of [.123, -.123]) { const f = (z, m) => [[.108, -.02], [.108, .108], [-.108, .108], [-.108, -.02]].map(([x, Y]) => [x * m, y + Y * m, z]), R = [[...f(.178, 1)], f(.178, 1).map(([x, Y], i) => [x, Y, i === 1 || i === 2 ? .285 : .2])], open = (rows, hex) => skin(rows, hex, { smooth: false }); paint.push(put(open(R, YELLOW), side)); matte.push(put(open([[...R[0]].reverse(), [...R[1]].reverse()], 0x0b0c0d), side)); } for (const y of [1.88, 2.29]) paint.push(box(.07, .035, .05, DEEP, .07, y, .06)); }
  for (const g of paint) k.shade(g, (x, y, z, c) => { if (y < .55) c.lerp(mud, .5 * (1 - y / .55) ** 1.4); if (y > 1.4 && Math.abs(x) + Math.abs(z) > .07) c.multiplyScalar(.93 + .1 * k.hash(Math.round(y * 14), Math.round(x * 20))); });
  if (far) return { parts: { paint, matte } };

  // ---- pictures: dark men and bicycles behind the lenses, post number, stickers
  const cut = (g, x, y, w, h) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + u.getX(i) * w) / 512, 1 - (y + (1 - u.getY(i)) * h) / 512); return g; };
  pics.push(put(cut(card(.2, .2, 0, .123, .1785), 0, 0, 128, 128), side), put(cut(card(.2, .2, 0, -.123, .1785), 128, 0, 128, 128), side)); [1, 0, -1].forEach((i, q) => pics.push(put(cut(ink(new THREE.CircleGeometry(.046, 16), 0xffffff, 0, 1.8 + i * .115, .1582), 256 + q * 85, 0, 85, 85), back)));
  pics.push(cut(ink(new THREE.CylinderGeometry(.0555, .0555, .62, 14, 1, true), 0xffffff, 0, 1.18, 0), 0, 128, 512, 384));
  const sheet = k.decal(k.merge(pics), 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512); const man = (x, col, walk) => { c.fillStyle = '#0a0b0b'; c.fillRect(x, 0, 128, 128); c.fillStyle = c.strokeStyle = col; c.lineCap = 'round'; c.beginPath(); c.arc(x + 64, 24, 11, 0, 7); c.fill(); c.lineWidth = 22; c.beginPath(); c.moveTo(x + 64, 50); c.lineTo(x + 64, 70); c.stroke(); c.lineWidth = 11; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(x + 64 + s * 4, 76); c.lineTo(x + 64 + s * (walk ? 22 : 7), 114); c.moveTo(x + 64 + s * 9, 46); c.lineTo(x + 64 + s * (walk ? 28 : 18), walk ? 70 : 78); } c.stroke(); }; man(0, '#7c1712'); man(128, '#0d5a35', 1);
    ['#8a1a15', '#8a5a10', '#0e6a3e'].forEach((col, q) => { const x = 298 + q * 85, y = 42; c.fillStyle = '#0a0b0b'; c.fillRect(256 + q * 85, 0, 85, 85); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(x + s * 17 + 11, y + 9); c.arc(x + s * 17, y + 9, 11, 0, 7); } c.moveTo(x - 17, y + 9); c.lineTo(x - 7, y - 8); c.lineTo(x + 10, y - 8); c.lineTo(x - 1, y + 9); c.lineTo(x - 17, y + 9); c.moveTo(x + 17, y + 9); c.lineTo(x + 8, y - 16); c.lineTo(x + 15, y - 17); c.moveTo(x - 1, y + 9); c.lineTo(x - 9, y - 13); c.stroke(); });
    c.textAlign = 'center'; c.textBaseline = 'middle'; const st = (x, y, a, w, h, col, t, tc, px) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = tc; c.font = `700 ${px}px sans-serif`; c.fillText(t, 0, 2, w * .88); c.restore(); };
    st(256, 170, 0, 118, 44, '#e6e4da', '1204-B', '#1c1f21', 28); st(100, 250, .09, 100, 60, '#2e6b99', 'BICI!', '#fff', 30); st(300, 270, -.06, 110, 90, '#e2ddcc', 'CLASSES', '#8d231e', 22); st(430, 300, .15, 74, 74, '#24272b', 'RUMBA', '#e9c33d', 20); st(170, 370, -.2, 96, 40, '#c3452f', 'OCUPAT', '#fff', 21); st(330, 400, .05, 88, 52, '#527f52', 'HORTS', '#f2efdf', 23);
    c.fillStyle = 'rgba(206,203,192,.9)'; for (let i = 0; i < 50; i++) c.fillRect(380 + k.hash(i, 1) * 90, 390 + k.hash(i, 2) * 80, 3 + k.hash(i, 3) * 14, 2 + k.hash(i, 5) * 8);
  }, { key: 'semafor-sheet', clear: 1, rough: .45 });
  return { parts: { paint, matte, metal }, extra: [sheet] };
}
