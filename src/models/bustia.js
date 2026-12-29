// Yellow letter box: a drum on a wider foot, a cap like a mushroom, the slot under its own small hood. 1.45 m tall, .46 across; the slot looks to -z.
export const meta = {
  id: 'bustia', name: 'Letter box', kind: 'street',
  about: 'Spanish letter boxes are yellow, and in Barcelona they double as notice boards for the whole neighbourhood.',
  place: { order: 15, at: 'real', spots: ['here', 'kerb'], size: [.56, .56], tall: 1.45, out: .62, walk: 1.2, face: 'wall', turn: .06, near: 20, far: 130, maxNear: 4, maxFar: 16 },
};
const YELLOW = 0xe8b210, DEEP = 0xc7940c;

export function build(k, detail) {
  const far = !!detail, { lathe, put, box, THREE } = k, Q = Math.PI / 2, paint = [], matte = [], metal = [], R = .205, S = 30;
  if (far) return { parts: { paint: [lathe([[.25, 0], [.25, .27], [R, .33], [R, 1.24]], YELLOW, 9), lathe([[.25, 1.24], [.265, 1.3], [.2, 1.4], [0, 1.45]], YELLOW, 9), box(.24, .1, .08, DEEP, 0, 1.1, -.21)] }, extra: [word(k, 6)] };
  for (const r of [[[.256, -.01], [.256, .02], [.248, .03]], [[.248, .03], [.248, .255], [.238, .285], [.212, .315], [R, .325]], [[R, .325], [R, 1.225]], [[R, 1.225], [.215, 1.228], [.248, 1.24], [.266, 1.262], [.268, 1.285], [.258, 1.31]], [[.258, 1.31], [.22, 1.352], [.15, 1.395], [.07, 1.42], [0, 1.427]]]) paint.push(lathe(r, YELLOW, S));
  matte.push(lathe([[R + .0015, 1.03], [R + .0015, 1.034]], 0x4c3a08, S)); // joint of the lid
  // ---- slot: a raised box with a pitched top and two flaps
  const hood = k.plate([[-.115, 0], [.115, 0], [.115, .13], [0, .17], [-.115, .13]], .075, YELLOW, [], .008), to = { rot: [0, Math.PI, 0], at: [0, 1.02, -.212] }; paint.push(put(hood, to), put(k.plate([[-.125, .128], [0, .172], [.125, .128], [.125, .142], [0, .188], [-.125, .142]], .1, DEEP, [], .004), { rot: [0, Math.PI, 0], at: [0, 1.02, -.215] }));
  for (const y of [1.062, 1.112]) { matte.push(box(.19, .026, .004, 0x0c0a05, 0, y, -.2505)); paint.push(put(box(.2, .032, .006, 0xd9a30d), { rot: [.55, 0, 0], at: [0, y + .013, -.262] })); }
  // ---- collection door at the back with hinges and lock; steel plate with the times
  const door = (r, a, y0, y1, hex, at) => k.paint(new THREE.CylinderGeometry(r, r, y1 - y0, 12, 1, true, at - a, a * 2), hex, 0, (y0 + y1) / 2, 0); matte.push(door(R + .001, .62, .42, 1.0, 0x5a4509, 0)); paint.push(door(R + .004, .6, .427, .993, 0xe3ad0f, 0)); for (const y of [.52, .9]) paint.push(k.cyl(.01, .01, .07, DEEP, 8, .126, y, .168)); metal.push(k.cyl(.012, .012, .008, 0xaeb2b2, 12, -.075, .72, .1965, Q, 0, .36));
  const mud = new THREE.Color(0x5d5033), scar = new THREE.Color(0x8d8a80); for (const g of paint) k.shade(g, (x, y, z, c) => { if (y < .42) c.lerp(mud, .5 * (1 - Math.max(0, y) / .42) ** 1.4); if (y > 1.3) c.lerp(mud, .16); if (y > .02 && y < .06 && k.hash(Math.round(Math.atan2(x, z) * 9), 4) > .7) c.lerp(scar, .5); });
  return { parts: { paint, matte, metal }, extra: [word(k, 28)] };
}
/** Lettering, plate and other people's messages, one sheet wrapped round the drum; its middle is the front. */
function word(k, seg) {
  const w = k.paint(new k.THREE.CylinderGeometry(.2105, .2105, .88, seg, 1, true, 0, Math.PI * 2), 0xffffff, 0, .775, 0);
  return k.decal(w, 1024, 720, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.textBaseline = 'middle'; c.textAlign = 'center'; for (const x of [262, 762]) { c.save(); c.translate(x + (x < 500 ? 40 : -40), 400); c.rotate(-Math.PI / 2); c.fillStyle = '#1d3a6b'; c.font = `700 116px ${k.FONT}`; c.fillText('CORREUS', 0, 0, 560); c.restore(); }
    c.fillStyle = '#c4c6c2'; c.fillRect(460, 330, 104, 82); c.fillStyle = '#25282b'; c.font = '700 14px sans-serif'; c.fillText('Recollida', 512, 346); c.font = '600 12px sans-serif'; ['feiners 17.00', 'dissabte 13.00', 'districte 08007'].forEach((t, i) => c.fillText(t, 512, 368 + i * 16));
    c.strokeStyle = 'rgba(255,243,190,.95)'; c.lineWidth = 13; c.beginPath(); c.arc(512, 545, 60, 2.4, 6.9); c.arc(512, 545, 34, 6.9, 1.2, true); c.stroke(); c.beginPath(); c.moveTo(452, 470); c.lineTo(572, 470); c.stroke(); // a post horn of our own
    const st = (x, y, a, bw, bh, col, t, tc, px) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(-bw / 2, -bh / 2, bw, bh); c.fillStyle = tc; c.font = `700 ${px}px sans-serif`; c.fillText(t, 0, 2, bw * .88); c.restore(); }; st(640, 300, .1, 84, 54, '#c0402f', 'PROU!', '#fff', 24); st(398, 610, -.12, 70, 84, '#e6e2d4', 'CLASSES', '#7d2320', 15); st(618, 640, .05, 88, 36, '#24282c', 'GAT NEGRE', '#ddd', 14); st(90, 260, .08, 120, 150, '#e6e2d4', 'ES LLOGA', '#1f3f63', 24); st(950, 520, -.1, 80, 60, '#3d7f58', 'HORT', '#fff', 24);
    c.font = 'italic 900 88px "Brush Script MT", "Marker Felt", cursive'; c.fillStyle = '#17191e'; c.save(); c.translate(900, 380); c.rotate(-.1); c.fillText('Kroma', 0, 0); c.restore(); c.font = 'italic 900 54px "Marker Felt", cursive'; c.fillStyle = '#2b4d8e'; c.fillText('sab7', 512, 236);
  }, { key: 'bustia-sheet', clear: 1, rough: .4 });
}
