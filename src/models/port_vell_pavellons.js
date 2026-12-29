import { yard, joined, oblong, turner } from './_port_kit.js';
import { sheets } from './_port_lattice.js';

/** The low houses on the quay between the gangways, in metres of the map from meta.at: from, to, width, and how far along the door is. */
const HOUSES = [
    [[-25, -94], [-16, -68], 4.2, 0.5],
    [[-8, -41], [0, -16], 4.4, 0.32],
    [[-0.6, -9], [10, 13.4], 5, 0.62],
    [[7.4, 17], [17, 40], 4.4, 0.4],
    [[8.4, 112], [2.2, 136.4], 4.6, 0.55],
    [[-2, 157], [-8.8, 182], 4.6, 0.45],
  ],
  frame = ([a, b, w]) => {
    const yaw = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return { yaw, len: Math.hypot(b[0] - a[0], b[1] - a[1]), w, to: turner(yaw, a[0], a[1]), a };
  };

export const meta = {
  id: 'port_vell_pavellons',
  name: 'Pavellons de Marina Port Vell',
  about: 'Between the gangways stand small houses in the same pierced white skin: guards, lockers and workshops for the crews.',
  kind: 'landmark',
  at: [41.37799594, 2.18712079],
  covers: HOUSES.map(h => {
    const f = frame(h);
    return oblong(-1, -f.w / 2 - 1, f.len + 1, f.w / 2 + 1).map(f.to);
  }),
  solid: HOUSES.map(h => {
    const f = frame(h);
    return oblong(0, -f.w / 2, f.len, f.w / 2).map(f.to);
  }),
};

export function build(k, detail) {
  const { THREE, box, prism, put, paint } = k,
    far = detail > 0,
    WHITE = 0xe8e5dd,
    TOP = 3.7,
    house = (h, nr) => {
      const Y = yard(k, far),
        { add, bar } = Y,
        S = sheets(k),
        { len, w, yaw, a } = frame(h),
        z = w / 2,
        door = h[3] * len;
      add('plain', prism(oblong(-0.3, -z - 0.3, len + 0.3, z + 0.3), 0, 0.2, 0xb9b5aa), prism(oblong(-0.1, -z - 0.1, len + 0.1, z + 0.1), TOP - 0.16, TOP, WHITE), prism(oblong(0.5, -z + 0.5, len - 0.5, z - 0.5), 0.2, TOP - 0.2, 0xb5afa2));
      const side = (p, q) => {
        S.upright(p, q, 0.24, TOP - 0.12);
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          n = Math.max(1, Math.round(l / 2.4));
        for (let i = 0; i <= n; i += far ? n : 1) add('paint', box(0.08, TOP - 0.3, 0.08, WHITE, p[0] + ((q[0] - p[0]) * i) / n, TOP / 2, p[1] + ((q[1] - p[1]) * i) / n));
        for (const y of [0.24, TOP - 0.12]) add('paint', bar(p, q, y, 0.1, 0.12, WHITE));
      };
      for (const s of [-1, 1]) {
        const line = [[0, s * z], [door - 1.7, s * z], [door + 1.7, s * z], [len, s * z]];
        for (const [p, q] of [[line[0], line[1]], [line[2], line[3]]]) s > 0 ? side(p, q) : side(q, p);
        add('timber', box(3.3, TOP - 0.36, 0.12, 0x8f7152, door, TOP / 2, s * (z - 0.42)));
        add('room', box(1.9, 2.3, 0.1, 0x39464c, door + 0.3, 1.4, s * (z - 0.34)));
        add('glow', box(2.4, 0.05, 0.2, 0xffd6a0, door, TOP - 0.24, s * (z - 0.2)));
        const ring = new THREE.TorusGeometry(0.34, 0.03, 5, far ? 10 : 24);
        ring.scale(0.42, 1, 1);
        add('glow', put(paint(ring, 0xfff0d4), { at: [door - 1.15, 2.3, s * (z - 0.33)] }));
      }
      side([0, -z], [0, z]);
      side([len, z], [len, -z]);
      if (nr % 2) Y.solar(1, -z + 0.5, len - 1, z - 0.5, TOP, { rows: 2, tilt: 0.05 });
      else Y.plant(2, -z + 1, len - 2, z - 1, TOP, far ? 1 : 4, nr + 70);
      Y.extra.push(S.done());
      return Y.place(yaw, a[0], a[1]);
    };
  return joined(k, ...HOUSES.map(house));
}
