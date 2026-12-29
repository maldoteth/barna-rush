// The body comes from tools/cars/cars.mjs; here it gets its black and yellow, the lit sign, the licence numbers and the stickers.
import { car } from './_car.js';
export const meta = {
  id: 'taxi_bcn', name: 'Barcelona taxi',
  about: 'Barcelona taxis have been black and yellow for about a century. A green light on the roof means that the taxi is free.',
  kind: 'vehicle', demo: { roll: .3, brake: 0 },
};
export const build = (k, detail) => car(k, 'taxi_bcn', detail, { who: 1, taxi: true, paints: [0x0b0c0e, 0xf6b200], more({ add, extra, far, wrap }) {
  const y = 1.505, z = .1; // the sign: a flat box across the roof, TAXI on both faces, the green lamp on the driver's side
  add('matte', far ? k.box(.6, .15, .13, 0x121315, 0, y + .095, z) : [k.rbox(.62, .15, .13, .028, 0x121315, 0, y + .105, z), k.box(.66, .02, .16, 0x1c1e20, 0, y + .022, z)]);
  if (!far) for (const s of [-1, 1]) add('matte', k.box(.05, .035, .2, 0x0c0d0e, s * .24, y + .004, z));
  add('signal', far ? k.box(.14, .1, .14, 0x18d24a, -.205, y + .105, z) : [k.rbox(.115, .098, .138, .012, 0x10b43c, -.225, y + .105, z)]);
  const sign = [k.card(.415, .112, .055, y + .105, z + .067), k.card(.415, .112, .055, y + .105, z - .067, 0, Math.PI)];
  extra.push(k.decal(k.merge(sign), 512, 138, (c, w, h) => { c.fillStyle = '#f3f4ea'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * .55); g.addColorStop(0, 'rgba(255,255,240,.5)'); g.addColorStop(1, 'rgba(150,160,130,.35)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#111214'; c.font = `700 124px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; [...'TAXI'].forEach((q, i) => c.fillText(q, 86 + [0, 108, 226, 318][i], h / 2 + 8)); }, { glow: 1.1, key: 'taxi-bcn-sign' }));
  if (far) return;
  // one sheet: number on the front doors, tariff notice on the back doors, number on the boot, notice on the back window
  const S = [[0, 0, 512, 128], [0, 128, 256, 200], [512, 0, 512, 128], [256, 128, 512, 100]], uv = ([a, b, w, h]) => [a / 1024, 1 - (b + h) / 512, (a + w) / 1024, 1 - b / 512], P = [];
  for (const s of ['left', 'right']) P.push(wrap(s, [-.62, -.2, .70, .805], uv(S[0]), 6, 3), wrap(s, [.52, .74, .68, .85], uv(S[1]), 4, 3)); P.push(wrap('back', [.26, .6, .775, .855], uv(S[2]), 6, 3));
  extra.push(k.decal(k.merge(P), 1024, 512, c => {
    const T = (t, x, y, px, f = '#121315', w = 700) => { c.font = `${w} ${px}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(t, x, y); }; c.clearRect(0, 0, 1024, 512);
    T('LLICÈNCIA', 256, 26, 34); T('4 8 2 1', 256, 84, 88); T('4821', 768, 66, 110); c.fillStyle = '#f4f3ec'; c.beginPath(); c.roundRect(4, 132, 248, 192, 10); c.fill(); c.fillStyle = '#17409a'; c.fillRect(4, 132, 248, 40); T('TARIFES', 128, 154, 30, '#fff'); for (let i = 0; i < 5; i++) { T(`T-${i + 1}`, 40, 194 + i * 27, 22, '#23262a', 600); c.fillStyle = '#8b8f92'; c.fillRect(76, 190 + i * 27, 150 - i * 14, 7); }
  }, { clear: true, key: 'taxi-bcn-marks', rough: .4, shiny: true }));
} });
