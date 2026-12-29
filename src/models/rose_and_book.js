// Treasure: a book with a red rose laid across it, wrapped in paper with a ribbon of the four bars.
export const meta = {
  id: 'rose_and_book', name: 'A book and a rose',
  about: 'On 23 April, Sant Jordi, people give each other books and roses. It is a working day, whatever it looks like.',
  kind: 'treasure',
};
export function build(k, detail) {
  const { box, rod, skin, tube, put, decal, card, FONT } = k, far = detail > 0, cloth = [], matte = [], paint = [];
  // the book: boards, pages set back, round spine
  matte.push(box(.19, .004, .27, 0x23435c, 0, .004, 0), box(.19, .004, .27, 0x23435c, 0, .046, 0), box(.182, .038, .26, 0xeee6d2, .003, .025, 0), k.put(k.cyl(.023, .023, .27, 0x1d3a50, 10), { at: [-.092, .025, 0], rot: [Math.PI / 2, 0, 0] })); if (!far) for (let i = 0; i < 9; i++) matte.push(box(.183, .0006, .261, 0xcfc4aa, .003, .009 + i * .004, 0));
  const extra = [decal(put(card(.18, .26), { at: [.002, .0485, 0], rot: [-Math.PI / 2, 0, Math.PI] }), 360, 520, (c, w, h) => { c.fillStyle = '#23435c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9b45a'; c.lineWidth = 6; c.strokeRect(18, 18, w - 36, h - 36); c.fillStyle = '#f0e6cc'; c.textAlign = 'center'; c.font = `700 52px ${FONT}`; c.fillText('EL DRAC', w / 2, 120); c.font = `500 25px ${FONT}`; c.fillText('la seva versió', w / 2, 160); c.strokeStyle = '#d9b45a'; c.lineWidth = 9; c.beginPath(); c.moveTo(70, 380); for (let i = 0; i <= 40; i++) c.lineTo(70 + i * 5.6, 380 - 60 * Math.sin(i / 6) * (1 - i / 60)); c.stroke(); }, { key: 'book-drac', rough: .6 })];
  // the rose lies slantwise: stem, leaves, petals wound round the bud
  const dir = [-.12, .058, .13], head = [.085, .085, -.115]; paint.push(rod(dir, head, .0032, 0x3d6b2e, .0036, 6)); for (const [t, s] of [[.35, 1], [.55, -1]]) { const p = dir.map((v, i) => v + (head[i] - v) * t); cloth.push(put([skin([[[0, 0, 0], [0, 0, 0]], [[-.014, .004, .02], [.014, .004, .02]], [[-.011, .006, .042], [.011, .006, .042]], [[0, .002, .06], [0, .002, .06]]], 0x2f5a28), skin([[[0, -.001, .06], [0, -.001, .06]], [[-.011, .004, .042], [.011, .004, .042]], [[-.014, .002, .02], [.014, .002, .02]], [[0, -.001, 0], [0, -.001, 0]]], 0x2f5a28)], { at: p, rot: [0, s * 1.2 + .8, 0] })); }
  const petals = []; const N = far ? 6 : 17; for (let i = 0; i < N; i++) { const t = i / N, a = i * 2.4, r = .004 + .024 * t, h = .036 - .012 * t, w = .5 + .5 * t, m = far ? 3 : 7, R = []; for (let j = 0; j <= m; j++) { const v = j / m; R.push(Array.from({ length: m + 1 }, (_, q) => { const u = (q / m - .5) * 2, b = a + u * w, rr = r * (.55 + .5 * v + .5 * v ** 4 * t) , e = 1 - .22 * u * u * v; return [Math.cos(b) * rr, h * v * e + .002, Math.sin(b) * rr]; })); } const c = [0x8d0f1c, 0xa3131f, 0xb81a26][i % 3]; petals.push(skin([...R].reverse(), c), skin(R.map(r => r.map(([x, y, z]) => [x * .94, y, z * .94])), c)); }
  cloth.push(put(petals, { at: head, rot: [-.95, .7, -.35] }));
  // the ribbon
  for (let i = 0; i < 9; i++) cloth.push(box(.2, .0012, .0032, i % 2 ? 0xb0151c : 0xe9b62c, 0, .0505, .062 + i * .0032)); for (const s of [-1, 1]) cloth.push(put(tube([[0, 0, 0], [s * .02, .016, .004], [s * .034, .01, .002], [s * .014, .002, 0], [0, 0, 0]], .0026, 0xe9b62c, far ? 6 : 14, 5), { at: [0, .052, .075] }));
  return { parts: { cloth, matte, paint }, extra };
}
