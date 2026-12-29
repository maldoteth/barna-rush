import { yard } from './_port_kit.js';

const GLASS = [[-15, -7.8], [8, -3.4], [4.2, 8.4]],
  CORE = [[9.6, -3], [14.4, -2.1], [13.4, 3.4], [8.6, 2.5]],
  BASE = [[-16.6, -9], [25, -1.2], [23.8, 5.4], [12, 3.4], [10, 9.8], [2.6, 11.6]],
  FOOT = 4.4,
  TOP = 25.5,
  FLOORS = 6;

export const meta = {
  id: 'torre_one_ocean',
  name: 'Edifici OneOcean Port Vell',
  about: 'A sliver of mirror glass on a stone foot with portholes marks the corner where the yacht basin meets the fishermen’s quay.',
  kind: 'landmark',
  at: [41.37597903, 2.18678603],
  covers: [[[-18, -10], [10, -5], [10, 12], [-2, 12]]],
  solid: [[[-15, -7.8], [14.4, -2.1], [12, 3.6], [4.2, 8.4]]],
  hides: [[[[-10, -6], [6, -3], [3.6, 5.6]], 24]],
};

export function build(k, detail) {
  const { box, cyl, prism, put, card } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add, bar } = Y,
    STEP = (TOP - FOOT) / FLOORS,
    out = (a, b, d) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [((b[1] - a[1]) / l) * d, (-(b[0] - a[0]) / l) * d];
    };
  add('stone', prism(BASE, -1.2, FOOT - 0.3, 0xbfb59d));
  add('plain', prism(BASE, FOOT - 0.3, FOOT, 0xd6d0c0));
  add('glass', prism(GLASS, FOOT, TOP, 0x22343c));
  add('plain', prism(GLASS, TOP, TOP + 0.25, 0x6f7472));
  GLASS.forEach((a, i) => {
    const b = GLASS[(i + 1) % 3],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.round(l / 1.9),
      [ox, oz] = out(a, b, 0.04),
      A = [a[0] + ox, a[1] + oz],
      B = [b[0] + ox, b[1] + oz];
    for (let f = 0; f <= FLOORS; f++) {
      add('metal', bar(A, B, FOOT + f * STEP, 0.1, 0.05, 0x7f8c90));
      if (!far && f < FLOORS) add('metal', bar(A, B, FOOT + (f + 0.5) * STEP, 0.045, 0.04, 0x55636a));
      if (f < FLOORS && f % 2 === i % 2 && (i < 2 || !f)) add('room', bar([a[0] + (b[0] - a[0]) * 0.2 + ox * 0.6, a[1] + (b[1] - a[1]) * 0.2 + oz * 0.6], [a[0] + (b[0] - a[0]) * 0.8 + ox * 0.6, a[1] + (b[1] - a[1]) * 0.8 + oz * 0.6], FOOT + (f + 0.55) * STEP, STEP * 0.6, 0.04, 0x22343c));
    }
    if (!far) for (let j = 0; j <= n; j++) add('metal', box(0.045, TOP - FOOT, 0.045, 0x55636a, A[0] + ((B[0] - A[0]) * j) / n, (TOP + FOOT) / 2, A[1] + ((B[1] - A[1]) * j) / n));
  });
  add('plain', prism([CORE[0], [CORE[0][0] + 1, CORE[0][1] + 0.2], [CORE[3][0] + 1, CORE[3][1] + 0.2], CORE[3]], FOOT, TOP + 2.4, 0xa7a59c), prism([[CORE[1][0] - 1, CORE[1][1] - 0.2], CORE[1], CORE[2], [CORE[2][0] - 1, CORE[2][1] - 0.2]], FOOT, TOP + 2.4, 0xa7a59c));
  for (let f = 1; f <= FLOORS; f++) {
    add('plain', prism([[6.4, -3.6], CORE[1], CORE[2], [5, 5.4]], FOOT + f * STEP - 0.3, FOOT + f * STEP, 0xb7b5ab));
    if (!far) Y.rail([[7, -3.5], [9.6, -3]], FOOT + f * STEP, 0x8f9698, { wires: 2 });
  }
  const side = [BASE[5], BASE[0]],

    turn = Math.atan2(-(side[1][1] - side[0][1]), side[1][0] - side[0][0]),
    [nx, nz] = out(side[0], side[1], 0.03);
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.7) / 7.4;
    add('room', put(cyl(0.42, 0.42, 0.12, 0x2a3a40, far ? 7 : 16), { rot: [Math.PI / 2, 0, 0] }), [side[0][0] + (side[1][0] - side[0][0]) * t + nx, 2.2, side[0][1] + (side[1][1] - side[0][1]) * t + nz], turn + Math.PI);
  }
  const a = GLASS[2],
    b = GLASS[0],
    [mx, mz] = out(a, b, 0.12),
    ry = Math.atan2(mx, mz);
  Y.extra.push(
    k.decal(
      put(card(11, 8.2), { at: [(a[0] + b[0]) / 2 + mx, 18.6, (a[1] + b[1]) / 2 + mz], rot: [0, ry, 0] }),
      512,
      382,
      (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.strokeStyle = g.fillStyle = '#eef3f2';
        g.lineWidth = 17;
        g.beginPath();
        g.ellipse(w / 2, 118, 62, 96, 0, 0, 7);
        g.stroke();
        g.textAlign = 'center';
        g.font = '500 54px Georgia, serif';
        g.fillText('OneOcean Port Vell', w / 2, 290, w - 20);
        g.font = '500 30px Georgia, serif';
        g.fillText('BARCELONA', w / 2, 340);
      },
      { clear: 1, glow: 1.2, key: 'one-ocean-tower' }
    )
  );
  Y.rail([[-15.6, -8.2], [2.8, 10.6], [9.4, 9.2]], FOOT, 0xb9bcba, { wires: 2 });
  add('metal', box(2.6, 1.4, 2, 0xa9adab, 2, TOP + 0.9, -1), cyl(0.04, 0.05, 5, 0xc5c8c6, 5, -2, TOP + 2.6, -2));
  for (let i = 0; i < (far ? 0 : 8); i++) add('plain', box(1.6, 0.24, 0.36, 0xc9c3b4, 19 - i * 0.36, 0.4 + i * 0.5, 4.2));
  return Y.place(0);
}
