import { yard } from './_port_kit.js';
import { sheets } from './_port_lattice.js';

const WEST_N = [-56.7, -18.5],
  NORTH = [4.9, -37.1],
  CORNER = [0, 0],
  WEST_S = [-56.3, -11],
  BODY = [WEST_N, NORTH, CORNER, WEST_S],
  TOP = 9.1,
  LOW = 3.75,
  /** From here to the corner by the quay the ground floor is glass, set back under the white skin. */
  SHOP = 0.58;
const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export const meta = {
  id: 'port_vell_marina',
  name: 'Marina Port Vell',
  about: 'The office of the yacht harbour is a wedge between two berths; its pierced white skin lifts at the corner to let the quay in.',
  kind: 'landmark',
  at: [41.37724220, 2.18720685],
  covers: [[[-58, -19.5], [6, -38], [1, 1.5], [-58, -10]]],
  solid: [BODY],
};

export function build(k, detail) {
  const { box, prism } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add, bar } = Y,
    L = sheets(k),
    WHITE = 0xe8e5dd,
    start = along(WEST_S, CORNER, SHOP);
  add('plain', prism([[-66, -19], [-58, -22], [6.2, -38.6], [1.2, 1.6], [-57, -9.6], [-66, -9.6]], -1.15, 0.2, 0xb9b5aa));
  const skin = (a, b, y0, y1) => {
    L.upright(a, b, y0, y1);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(l / 4));
    for (const y of [y0, y1]) add('paint', bar(a, b, y, 0.16, 0.22, WHITE));
    if (!far)
      for (let i = 0; i <= n; i++) {
        const p = along(a, b, i / n);
        add('paint', box(0.09, y1 - y0, 0.09, WHITE, p[0], (y0 + y1) / 2, p[1]));
      }
  };
  const view = [along(WEST_S, CORNER, 0.17), along(WEST_S, CORNER, 0.3)];
  skin(WEST_S, view[0], 0.35, TOP);
  skin(view[0], view[1], 0.35, 5.2);
  skin(view[0], view[1], 7.6, TOP);
  skin(view[1], start, 0.35, TOP);
  skin(start, CORNER, LOW, TOP);
  skin(CORNER, NORTH, LOW, TOP);
  skin(NORTH, WEST_N, 0.35, TOP);
  skin(WEST_N, WEST_S, 0.35, TOP);

  const inner = [[-54.9, -17.6], [3.2, -35.1], [-1.4, -1.8], [-54.9, -12.2]],
    glazed = [[-24.2, -7.1], [-2.6, -2.9], [1.7, -33], [-24.2, -26.5]];
  add('plain', prism([start, [0.05, 0], [4.8, -36.9], [-22.6, -28.6]], LOW - 0.35, LOW - 0.05, 0xe2dfd6));
  add('plain', prism([...inner.slice(0, 1), [-24.2, -26.9], [-24.2, -6.4], inner[3]], 0.3, LOW, 0xcfc9bc));
  add('window', prism(inner, LOW + 0.2, TOP - 0.7, 0x3a4a50));
  if (!far) for (const y of [5.9, 6.6]) add('plain', prism([[-54.95, -17.7], [3.3, -35.2], [-1.35, -1.7], [-54.95, -12.1]], y, y + 0.12, 0xd8d3c7));
  add('timber', prism(glazed, 0.19, 0.24, 0x8d7a62));
  add('timber', prism([[-22, -14], [-9, -12], [-7, -24], [-22, -21]], 0.24, 3.3, 0x8f7152));
  add('glow', prism([[-21.9, -13.9], [-9.1, -11.9], [-9, -11.8], [-21.9, -13.8]], 0.4, 3.2, 0x6b4c2c));
  glazed.forEach((a, i) => {
    const b = glazed[(i + 1) % 4],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.round(l / (far ? 4.5 : 1.5));
    if (i === 3) return;
    add('clear', bar(a, b, 1.85, 3.2, 0.03, 0xa9c4c0));
    for (let j = 0; j <= n; j++) {
      const p = along(a, b, j / n);
      add('metal', box(0.06, 3.2, 0.06, 0x565957, p[0], 1.85, p[1]));
    }
    add('metal', bar(a, b, 0.32, 0.12, 0.1, 0x565957));
  });
  for (let i = 0; i < (far ? 5 : 12); i++) for (let j = 0; j < 3; j++) add('glow', box(1.3, 0.05, 0.3, 0xffd9a8, -21.5 + (i * 19) / (far ? 5 : 12), LOW - 0.38, -6.6 - j * 6.4));

  add('plain', prism([[-55.6, -18], [4.1, -36], [-0.6, -0.7], [-55.6, -11.8]], TOP - 0.7, TOP - 0.25, 0x9b988f));
  add('plain', prism([[-29.6, -21], [-6.4, -27.8], [-6.4, -19.2], [-29.6, -18.2]], TOP - 0.3, TOP + 0.55, 0xdcd9d0));
  add('metal', prism([[-28.6, -20.4], [-7.2, -26.6], [-7.2, -20], [-28.6, -19]], TOP + 0.5, TOP + 0.6, 0x80837f));
  Y.plant(-26, -23, -8.5, -20.6, TOP + 0.4, 8, 11);
  Y.solar(-30, -13.4, -2.6, -4.4, TOP - 0.2, { rows: 3 });
  Y.solar(-18, -18, -9.6, -16.2, TOP - 0.2, { rows: 1 });

  Y.extra.push(L.done());
  if (!far)
    for (let i = 0; i < 4; i++) {
      const [x, z] = along([2.6, -4], [6, -31], (i + 0.5) / 4);
      add('metal', k.cyl(0.07, 0.07, 0.95, 0x3b3d3d, 8, x, 0.58, z));
    }
  add('paint', box(0.34, 1.7, 0.3, 0x8d2b24, -7.5, 1.05, 0.55));
  for (const [x, z] of [[-50, -8.6], [-30, -4.6], [-16, -2]]) add('metal', k.cyl(0.16, 0.2, 0.42, 0x2a2c2d, far ? 6 : 10, x, 0.4, z));
  return Y.place(0);
}
