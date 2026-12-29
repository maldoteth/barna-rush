// The body comes from tools/cars/cars.mjs; here it gets its white, blue and yellow-green, the light bar and the lettering.
import { car } from './_car.js';
export const meta = {
  id: 'guardia_urbana', name: 'Guàrdia Urbana car',
  about: 'The Guàrdia Urbana is the city police of Barcelona. Officers wear a chequered band on the cap and on the jacket.',
  kind: 'vehicle', demo: { siren: 1, roll: .3, brake: 0 },
};
const Y = 1.735, Z = .18, NAVY = '#16296e';
export const build = (k, detail) => car(k, 'guardia_urbana', detail, {
  who: 0, mate: true, crew: { coat: 0xc3d41c, shirt: 0x141a26, hat: 'cap', hatHex: 0x10141c }, paints: [0xeeefee, 0x12226a, 0xc6dc16], lamps: detail ? [[.42, .085, .24, .37, Y, Z]] : [[.13, .06, .012, .52, Y, Z - .137], [.13, .06, .012, .37, Y, Z - .137], [.13, .06, .012, .52, Y, Z + .137, 0], [.13, .06, .012, .37, Y, Z + .137, 0], [.012, .06, .2, .612, Y, Z, 0], [.1, .035, .016, .2, .765, -2.262, .6]],
  more({ add, extra, far, wrap }) {
    if (far) { add('paint', k.box(1.2, .09, .27, 0x1436a0, 0, Y, Z), k.box(.26, .1, .28, 0xe8eaea, 0, Y, Z)); return; }
    add('matte', k.rbox(1.24, .035, .29, .012, 0x17191b, 0, Y - .05, Z)); for (const s of [-1, 1]) add('matte', k.box(.06, .07, .22, 0x17191b, s * .5, Y - .085, Z), k.box(.12, .045, .02, 0x0b1230, s * .2, .765, -2.25));
    for (const s of [-1, 1]) add('glass', k.rbox(.47, .075, .26, .025, 0x14309a, s * .38, Y + .005, Z)); add('paint', k.rbox(.26, .1, .275, .03, 0xe8eaea, 0, Y + .012, Z)); add('matte', k.cyl(.012, .02, .03, 0x111315, 8, .3, 1.65, 1.1), k.rod([.3, 1.65, 1.1], [.3, 2.05, 1.28], .004, 0x111315, .003, 5));
    const uv = ([a, b, w, h]) => [a / 1024, 1 - (b + h) / 512, (a + w) / 1024, 1 - b / 512], P = [];
    for (const s of ['left', 'right']) P.push(wrap(s, [-.28, 1.1, .77, .93], uv([0, 0, 1024, 120]), 12, 3), wrap(s, [-.86, 1.9, .665, .735], uv([0, 130, 1024, 26]), 26, 1));
    P.push(wrap('bonnet', [-.5, .5, -1.86, -1.66], uv([0, 170, 700, 100]), 10, 3, .005), wrap('back', [-.36, .36, .615, .71], uv([0, 170, 700, 100]), 8, 2), wrap('top', [-.42, .42, .62, 1.12], uv([0, 280, 380, 226]), 6, 4)); 
    extra.push(k.decal(k.merge(P), 1024, 512, c => {
      const T = (t, x, y, px, f, w) => { c.font = `700 ${px}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(t, x, y, w); }; c.clearRect(0, 0, 1024, 512); T('GUÀRDIA URBANA', 512, 66, 118, '#f4f5f4', 1000);
      for (let i = 0; i < 78; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#f0f1f0' : NAVY; c.fillRect(i * 13.13, 130 + j * 13, 13.2, 13); } T('GUÀRDIA URBANA', 350, 224, 84, NAVY, 680); T('U-27', 190, 400, 170, '#f4f5f4', 360);
    }, { clear: true, key: 'guardia-urbana', rough: .4, shiny: true }));
  },
});
