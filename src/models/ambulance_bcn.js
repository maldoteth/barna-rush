// The body comes from tools/cars/cars.mjs; the livery is laid on its flat sides as pictures.
import { car } from './_car.js';
export const meta = {
  id: 'ambulance_bcn', name: 'Catalan ambulance',
  about: 'In Catalonia, as in all of the European Union, the number to call in an emergency is 112.',
  kind: 'vehicle', demo: { siren: 1, roll: .3, brake: 0 },
};
const YEL = '#e2dc12', RED = '#cc1f1a', BLUE = '#1c4fa8';
export const build = (k, detail) => car(k, 'ambulance_bcn', detail, {
  who: 2, mate: true, crew: { coat: 0xd2c81a, shirt: 0x20304e }, paints: [0xddd610], lamps: detail ? [[.5, .09, .2, .45, 2.63, -.95], [.18, .08, .1, .72, 2.62, 2.8]] : [[.2, .07, .02, .66, 2.63, -1.09], [.2, .07, .02, .4, 2.63, -1.09, 0], [.02, .07, .16, .82, 2.62, -.98, 0], [.16, .06, .02, .7, 2.62, 2.872], [.13, .04, .02, .2, .97, -2.978, .6]],
  more({ add, extra, far, wrap }) {
    const bar = k.rbox || k.box; add('matte', k.box(1.5, .05, .3, 0xd9d9d2, 0, 2.565, -.95)); for (const s of [-1, 1]) add('glass', far ? k.box(.52, .1, .22, 0x14309a, s * .55, 2.63, -.96) : bar(.54, .1, .24, .03, 0x14309a, s * .55, 2.63, -.96), far ? k.box(.24, .09, .14, 0x14309a, s * .7, 2.62, 2.78) : bar(.26, .1, .16, .03, 0x14309a, s * .7, 2.62, 2.78));
    if (!far) { add('paint', k.rbox(.5, .11, .24, .03, 0xddd610, 0, 2.63, -.96), k.box(.9, .11, .7, 0xe6e6e0, 0, 2.64, .9)); add('matte', k.box(1.62, .05, .22, 0x232527, 0, .44, 3.02)); for (const s of [-1, 1]) for (const z of [-.2, .9]) add('glow', k.box(.012, .05, .2, 0xd8d4c4, s * .992, 2.42, z)); }
    const uv = ([a, b, w, h]) => [a / 2048, 1 - (b + h) / 1024, (a + w) / 2048, 1 - b / 1024], P = [], n = far ? 3 : 14;
    for (const [s, r] of [['left', [0, 0, 2048, 512]], ['right', [0, 0, 2048, 512]]]) P.push(wrap(s, [-.38, 2.72, .79, 1.5], uv(r), n, far ? 1 : 5, far ? .02 : .005));
    P.push(wrap('back', [-.74, .74, .92, 1.29], uv([0, 520, 1000, 256]), far ? 2 : 10, far ? 1 : 3, far ? .02 : .006), wrap('back', [-.62, .62, 2.1, 2.27], uv([1024, 520, 1000, 130]), far ? 1 : 8, far ? 1 : 2, far ? .02 : .006)); if (!far) P.push(wrap('bonnet', [-.56, .56, -2.68, -2.42], uv([1024, 660, 1000, 130]), 10, 4, .006), wrap('left', [.95, 2.25, 1.62, 1.95], uv([0, 790, 1000, 230]), 8, 3), wrap('right', [.95, 2.25, 1.62, 1.95], uv([0, 790, 1000, 230]), 8, 3));
    extra.push(k.decal(k.merge(P), 2048, 1024, c => {
      const T = (t, x, y, px, f, w = 700, m) => { c.font = `${w} ${px}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(t, x, y, m); }, star = (x, y, r) => { c.fillStyle = BLUE; for (let i = 0; i < 3; i++) { c.save(); c.translate(x, y); c.rotate(i * Math.PI / 3); c.fillRect(-r * .17, -r, r * .34, r * 2); c.restore(); } };
      c.clearRect(0, 0, 2048, 1024); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? YEL : RED; c.fillRect(i * 171, 272 + j * 116, 171.5, 116.5); } T('EMERGÈNCIES MÈDIQUES', 860, 175, 122, BLUE, 700, 1500); star(1870, 140, 110);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? YEL : RED; c.fillRect(i * 125, 520 + j * 128, 125.5, 128.5); } T('AMBULÀNCIA', 1524, 592, 128, RED, 700, 980); c.save(); c.translate(1524, 730); c.scale(-1, 1); T('AMBULÀNCIA', 0, 0, 128, RED, 700, 980); c.restore(); T('112', 300, 905, 230, RED); star(700, 905, 100);
    }, { clear: true, key: 'ambulance-bcn', rough: .42, shiny: true }));
  },
});
