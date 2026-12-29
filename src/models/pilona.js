// Iron bollard with a ball top, 95 cm tall: what keeps vans off the pavements of the old town. Hundreds of copies: 700 triangles near, 40 far.
export const meta = {
  id: 'pilona', name: 'Bollard', kind: 'street',
  about: 'Pilona: one of the first Catalan words a van driver learns in the old town, usually by ear.',
};
const IRON = 0x33383a, EDGE = 0x43494b, WORN = 0x7d8283;

export function build(k, detail) {
  const { lathe } = k, H = k.hash;
  if (detail) return { parts: { paint: [lathe([[.07, 0], [.052, .06], [.05, .8], [.06, .86], [.05, .93], [0, .95]], IRON, 5)] } };
  const runs = [[[.085, -.02], [.085, .022], [.074, .032]], [[.074, .032], [.062, .06], [.056, .095]], [[.056, .095], [.052, .4], [.05, .7]], [[.05, .7], [.059, .708], [.059, .73], [.05, .738]], [[.05, .738], [.049, .795], [.036, .81]], [[.036, .81], [.034, .822]]];
  const paint = runs.map((r, i) => lathe(r, i % 2 ? IRON : EDGE, 20)), ball = lathe(Array.from({ length: 10 }, (_, i) => { const a = -1.12 + i / 9 * (Math.PI / 2 + 1.12); return [Math.cos(a) * .068, .882 + Math.sin(a) * .068]; }), EDGE, 20); paint.push(ball);
  const rust = new k.THREE.Color(0x6e452b), mud = new k.THREE.Color(0x565044), bare = new k.THREE.Color(WORN);
  for (const g of paint) k.shade(g, (x, y, z, c) => { const a = Math.atan2(x, z); if (y < .32) c.lerp(mud, .6 * (1 - Math.max(0, y) / .32)); if (y > .5 && y < .68 && Math.abs(a - 2.6) < .5) c.lerp(rust, .5); if (y > .9) c.lerp(bare, .45 * (y - .9) / .05); if (y > .7 && y < .74) c.lerp(bare, .3 * H(Math.round(a * 4), 2)); });
  const band = k.paint(new k.THREE.CylinderGeometry(.0512, .0518, .1, 20, 1, true), 0xffffff, 0, .62, 0);
  const mark = k.decal(band, 512, 128, (c, w, h) => { c.fillStyle = '#c9cbc6'; c.fillRect(0, 0, w, h); c.fillStyle = '#b52a22'; for (let i = -1; i < 9; i++) { c.beginPath(); c.moveTo(i * 64, h); c.lineTo(i * 64 + 32, h); c.lineTo(i * 64 + 72, 0); c.lineTo(i * 64 + 40, 0); c.fill(); } c.fillStyle = '#3b4042'; for (let i = 0; i < 90; i++) { const x = H(i, 1) * w, r = 1 + H(i, 3) ** 3 * 13; c.fillRect(x, H(i, 2) * h, r * 1.8, r); } c.fillStyle = '#f0e9cf'; c.fillRect(300, 26, 66, 52); c.fillStyle = '#1f2224'; c.font = '700 20px sans-serif'; c.fillText('CLAUS', 303, 50); c.fillText('24 h', 312, 70); }, { key: 'pilona-band', rough: .35 }); // reflecting band, rubbed by bumpers, with a locksmith's sticker
  return { parts: { paint }, extra: [mark] };
}
