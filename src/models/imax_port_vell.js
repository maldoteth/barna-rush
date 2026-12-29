import { yard } from './_port_kit.js';

const BOX = [[-34.97, 25.56], [-20.89, 43.41], [-20.25, 40.09], [-6.3, 42.82], [8.52, 18.03], [-2.63, 4.12], [-20.14, 0.96]],
  WING = [[-20.14, 0.96], [-2.63, 4.12], [8.52, 18.03], [18.6, 1.16], [19.04, 0.48], [18.34, -0.01], [5.92, -42.25]],
  TERRACE = [[3.2, -34], [-10, -11.6], [-3, -2], [11, 5.4], [14.4, -1]],
  TOP = 24,
  LOW = 9.6;

export const meta = {
  id: 'imax_port_vell',
  name: 'IMAX Port Vell',
  about: 'This blind white box held a cinema until 2014; the Liceu opera plans a second house by the water in its place.',
  kind: 'landmark',
  at: [41.37765378, 2.18422747],
  covers: [[[-36, 26], [-21, 45], [-5, 44], [21, 1], [6, -45]]],
  solid: [BOX, WING],
  hides: [[[[-32, 25], [-20, 39], [-7, 40], [6, 18], [-4, 6], [-19, 3]], 23.4]],
};

export function build(k, detail) {
  const { box, prism, put } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add, bar } = Y,
    WHITE = 0xd3d5d1,
    area = P => P.reduce((t, p, i) => t + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0),
    around = (P, f) => {
      const L = area(P) > 0 ? [...P].reverse() : P;
      L.forEach((a, i) => f(a, L[(i + 1) % L.length]));
    };
  /** Sheets of white metal, 1.2 m high and four or five times as long, every one a little different. */
  const clad = (P, y0, y1) => {
    add('plain', prism(P, y0, y1, WHITE));
    if (far) return;
    around(P, (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        at = t => [a[0] + u[0] * t, a[1] + u[1] * t];
      for (let y = y0 + 1.2, r = 0; y < y1; y += 1.2, r++) {
        add('metal', bar(a, b, y, 0.03, 0.03, 0x8f9493));
        for (let t = (r % 2) * 2.4 + 2.4; t < l; t += 4.8) {
          const p = at(t);
          add('metal', box(0.03, 1.2, 0.03, 0x9a9f9e, p[0], y - 0.6, p[1]));
        }
      }
    });
  };
  clad(BOX, 0, TOP);
  clad(WING, 0, LOW);
  around(BOX, (a, b) => add('plain', bar(a, b, TOP + 0.25, 0.7, 0.4, 0xc3c5c0)));
  around(WING, (a, b) => add('plain', bar(a, b, LOW + 0.45, 0.95, 0.3, 0xc3c5c0)));
  add('plain', prism(BOX, TOP, TOP + 0.05, 0x74736f), prism(TERRACE, LOW, LOW + 0.05, 0x9c4a48));
  add('plain', put(box(3.6, 0.8, 3, 0xb9bab5), { at: [-4, TOP + 0.4, 15] }));
  Y.plant(-9, -9, 2, -3, LOW, far ? 3 : 12, 21);
  for (let i = 0, n = far ? 3 : 7; i < n; i++) add('glass', put(box(5.6, 0.08, 20 / n, 0x7f98a4), { at: [-10 + ((i + 0.5) * 24) / n, LOW + 1.9, -4 + ((i + 0.5) * 13) / n], rot: [0, -0.42, 0] }));

  const a = [-20.14, 0.96],
    b = [-34.97, 25.56],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    ry = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  add('window', put(box(11, 2.7, 0.3, 0x2b3438, l * 0.5, 1.4, 0.1), { rot: [0, ry, 0], at: [a[0], 0, a[1]] }));
  add('metal', put(box(13, 0.22, 2.2, 0x9aa09f, l * 0.5, 3, 1), { rot: [0, ry, 0], at: [a[0], 0, a[1]] }));
  add('window', put(box(26, 2.4, 0.2, 0x2f4148, 24, 6, 0.06), { rot: [0, Math.atan2(42.25, 12.42) * -1 + Math.PI, 0], at: [18.4, 0, 0] }));
  for (const [x, z] of [[-30, 32], [8.6, 22]]) {
    add('metal', k.cyl(0.08, 0.13, 10, 0x9aa09f, far ? 5 : 8, x, 5, z), box(1.6, 0.08, 0.08, 0x9aa09f, x, 10, z));
    if (!far) for (const d of [-0.7, 0.7]) add('glow', box(0.5, 0.34, 0.2, 0xfff0d2, x + d, 10.2, z));
  }
  return Y.place(0);
}
