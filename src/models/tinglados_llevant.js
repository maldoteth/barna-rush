import { yard, oblong, turner, arched, rect } from './_port_kit.js';

const YAW = Math.atan2(2.21, 15.92),
  toMap = turner(YAW),
  WIDE = 15.9,
  /** From north to south along the quay: z from, z to, x from, x to, what it is. */
  ROW = [
    [-74.8, -63.4, 1.4, 17.2, 'head'],
    [-52, -44.4, 0, WIDE, 'head'],
    [-44.4, 0, 0, WIDE, 'shed'],
    [0, 8.2, 0, WIDE, 'yard'],
    [8.2, 19.4, 0, WIDE, 'head'],
    [19.4, 27.8, 0, WIDE, 'head'],
    [27.8, 71.7, 0, WIDE, 'shed'],
    [71.7, 80, 0, WIDE, 'head'],
    [90.4, 118.8, 0.4, 13.8, 'shed'],
    [125, 134.8, -2.4, 11.2, 'shed'],
    [142.5, 176.8, -2.8, 9.4, 'head'],
  ];

export const meta = {
  id: 'tinglados_llevant',
  name: 'Tinglados del Moll de Llevant',
  about: 'These low sheds and their small two-storey heads served the port’s floating dock long before glass offices rose across the street.',
  kind: 'landmark',
  at: [41.3693904, 2.18727562],
  covers: ROW.map(([z0, z1, x0, x1]) => oblong(x0 - 0.8, z0 - 0.8, x1 + 0.8, z1 + 0.8).map(toMap)),
  solid: ROW.map(([z0, z1, x0, x1]) => oblong(x0, z0, x1, z1).map(toMap)),
  hides: ROW.filter(r => r[4] === 'shed').map(([z0, z1, x0, x1]) => [oblong(x0 + 0.5, z0 + 0.5, x1 - 0.5, z1 - 0.5).map(toMap), 4.4]),
};

export function build(k, detail) {
  const { box, prism, put, hash, cyl } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add, flat, reveal } = Y,
    SAND = 0xb7a07b,
    LIGHT = 0xc9b797,
    Q = Math.PI / 2;
  /** A stuccoed wall seen along +z with openings [x, y, w, h, arch]. */
  const front = (len, h, at, ry, holes, tone) => {
    const H = holes.map(([x, y, w, t, bow]) => (bow ? arched(x, y, w, t, w * 0.16, far ? 2 : 5) : rect(x, y, w, t)));
    add('plain', flat(rect(len / 2, 0, len, h), tone, 0, H), at, ry);
    H.forEach((p, i) => {
      const [x, y, w, t, , door] = holes[i];
      add('plain', reveal(p, 0.3, 0x9d8a69), at, ry);
      add(door ? 'timber' : 'window', flat(p, door ? [0x4a5a4e, 0x5a4636, 0x3e4d58][i % 3] : 0x35424a, -0.28), at, ry);
      if (far) return;
      add('plain', [box(w + 0.5, 0.16, 0.24, LIGHT, x, y + t + 0.2, 0.06), box(0.16, t, 0.12, LIGHT, x - w / 2 - 0.12, y + t / 2, 0.02), box(0.16, t, 0.12, LIGHT, x + w / 2 + 0.12, y + t / 2, 0.02)], at, ry);
      if (!door) add('paint', [box(0.07, t, 0.07, 0xd8d3c4, x, y + t / 2, -0.24), box(w, 0.06, 0.06, 0xd8d3c4, x, y + t * 0.65, -0.24)], at, ry);
    });
    add('plain', box(len, 0.6, 0.12, 0x988564, len / 2, 0.3, 0.03), at, ry);
  };
  const four = (x0, z0, x1, z1, f) => {
    f(x1 - x0, [x0, 0, z1], 0);
    f(z1 - z0, [x1, 0, z1], Q);
    f(x1 - x0, [x1, 0, z0], 2 * Q);
    f(z1 - z0, [x0, 0, z0], -Q);
  };
  for (const [r, [z0, z1, x0, x1, what]] of ROW.entries()) {
    const cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2;
    if (what === 'yard') {
      four(x0, z0, x1, z1, (l, at, ry) => ry % Math.PI && add('plain', box(l, 2.6, 0.3, SAND, l / 2, 1.3, -0.15), box(l, 0.2, 0.5, LIGHT, l / 2, 2.7, -0.15), at, ry));
      continue;
    }
    if (what === 'head') {
      const h = 7.6;
      four(x0, z0, x1, z1, (l, at, ry) => {
        const n = Math.max(2, Math.round(l / 3.3)),
          holes = [];
        for (let i = 0; i < n; i++) {
          const x = ((i + 0.5) * l) / n,
            door = i === Math.floor(n / 2);
          holes.push([x, door ? 0.05 : 1.1, 1.15, door ? 2.9 : 1.8, 1, door], [x, 4.75, 1.05, 1.9, 0, false]);
        }
        front(l, h, at, ry, holes, SAND);
        add('plain', box(l + 1.5, 0.26, 1.5, LIGHT, l / 2, 4.05, 0), box(l + 0.9, 0.3, 0.9, 0xab9672, l / 2, 3.78, 0), at, ry);
        add('plain', box(l + 0.9, 0.24, 0.9, LIGHT, l / 2, h + 0.05, 0), box(l + 0.2, 0.8, 0.26, SAND, l / 2, h + 0.55, -0.1), at, ry);
        if (!far) for (let i = 0; i < l / 0.9; i++) add('plain', box(0.2, 0.36, 0.5, 0xab9672, (i + 0.5) * 0.9, 3.5, 0.24), at, ry);
        for (const x of [0.3, l - 0.3]) add('plain', box(0.6, h, 0.12, LIGHT, x, h / 2, 0.03), box(0.8, 1.3, 0.5, LIGHT, x, h + 0.8, -0.1), at, ry);
        if (r % 2 === 0) add('glow', box(0.24, 0.34, 0.2, 0xffd9a0, l / 2 + 1.1, 3, 0.16), at, ry);
      });
      add('plain', prism(oblong(x0 + 0.2, z0 + 0.2, x1 - 0.2, z1 - 0.2), h - 0.2, h + 0.1, 0xa8674e));
      add('plain', box(3.4, 1.8, 2.6, SAND, cx, h + 1, cz));
      continue;
    }
    const h = r > 7 ? 4 : 4.6;
    four(x0, z0, x1, z1, (l, at, ry) => {
      const n = Math.max(2, Math.round(l / 5.4)),
        holes = [];
      for (let i = 0; i < n; i++) {
        const gate = hash(i, r * 3 + Math.round(ry * 2)) > 0.6;
        holes.push([((i + 0.5) * l) / n, gate ? 0.05 : 1.3, gate ? 2.6 : 1.1, gate ? 3 : 1.9, 1, gate]);
      }
      front(l, h, at, ry, holes, 0xbda784);
      add('plain', box(l + 0.7, 0.24, 0.7, LIGHT, l / 2, h, 0), at, ry);
      for (let i = 0; i <= n; i++) add('plain', box(0.6, h, 0.2, SAND, Math.min(l - 0.3, Math.max(0.3, (i * l) / n)), h / 2, 0.06), at, ry);
    });
    add('roof', put(k.roof(z1 - z0 + 0.6, x1 - x0 + 0.8, 2.1, [0xb07a52, 0xa9734d, 0xb58058][r % 3]), { at: [cx, h + 0.1, cz], rot: [0, Q, 0] }));
    if (!far) for (let z = z0 + 5; z < z1 - 3; z += 9) add('metal', cyl(0.24, 0.24, 0.6, 0x8d918f, 8, cx, h + 2.4, z));
  }
  if (!far)
    for (let i = 0; i < 12; i++) {
      const z = -40 + i * 10 + hash(i, 2) * 3;
      add('metal', box(2.4, 2.5, 5.6 + hash(i, 3) * 3, [0x3c6d95, 0x5a7f97, 0xa8adab, 0x35648a][i % 4], -5.2, 1.3, z));
    }
  for (let i = 0; i < 6; i++) {
    Y.parasol(20.2, 74 + i * 4.4, 0.12, 2.8, 0xefe9dc, {});
    Y.table(20.4, 75.4 + i * 4.4, 0.12, i, {});
  }
  return Y.place(YAW);
}
