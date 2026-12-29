import { yard, oblong, turner } from './_port_kit.js';
import { mirror } from './_port_mirror.js';

const YAW = Math.atan2(0.5132, 0.8584),
  WIDE = 109.5,
  DEEP = 126.7,
  TOP = 12.2,
  /** The mirror over the entrance: from x to x, and how far in and how low its glass sweeps. */
  MIRROR = { x0: 41, x1: 106.4, deep: 17, low: 4.4 },
  FIN = 3.5,
  toMap = turner(YAW);
/** Height of the mirror so far in from the edge of the roof: steep first, then flatter, like the belly of a ship. depthAt turns it round. */
const DROP = TOP - 0.5 - MIRROR.low,
  sweep = d => TOP - 0.5 - DROP * (1 - (1 - d / MIRROR.deep) ** 1.5),
  depthAt = y => MIRROR.deep * (1 - (1 - (TOP - 0.5 - y) / DROP) ** (1 / 1.5));

export const meta = {
  id: 'maremagnum',
  name: 'Maremàgnum',
  about: 'Under its curved mirror you see yourself upside down among the sails; Viaplana and Piñón built it with the bridge that leads here.',
  kind: 'landmark',
  at: [41.37494716, 2.18186978],
  covers: [oblong(-1, -DEEP - 1, WIDE + 1, 1).map(toMap)],
  solid: [
    [[3, -5], [MIRROR.x0, -5], [MIRROR.x0, -MIRROR.deep], [MIRROR.x1, -MIRROR.deep], [MIRROR.x1, -2], [WIDE - 2, -2], [WIDE - 2, -DEEP + 2], [3, -DEEP + 2]].map(toMap),
  ],
  hides: [[oblong(4, -DEEP + 3, WIDE - 4, -MIRROR.deep - 1).map(toMap), 10.8]],
};

export function build(k, detail) {
  const { THREE, box, cyl, prism, put, paint, card, skin, plate, ball, hash } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add, bar, rail, parasol, table, planter } = Y,
    STONE = 0xa9a69d,
    ROOF = 0xb9b1a1,
    STEEL = 0x9aa1a3,
    GLASS = 0x2b3f4d,
    Q = Math.PI / 2,
    { x0, x1, deep, low } = MIRROR;

  add('stone', prism(oblong(-0.5, -DEEP, WIDE, 3), 0.02, 0.12, 0x8d8a82));
  add('timber', prism(oblong(x0 - 14, -deep, x1 + 1, 5.5), 0.1, 0.2, 0x5e3f30));
  if (!far) for (let z = -deep + 0.6; z < 5.4; z += 0.6) add('timber', box(x1 - x0 + 15, 0.012, 0.05, 0x38251c, (x0 + x1) / 2 - 6.5, 0.205, z));

  /** One side of the house that looks along +z in its own metres: shops at the foot, a band of blue glass above, set back under the roof on slim columns. */
  const side = (len, at, ry, { back = 2.4, shops = 0x343d40, terrace = false } = {}) => {
    const n = Math.round(len / 3),
      step = len / n,
      g0 = 4.3,
      g1 = TOP - 1.3;
    add('stone', box(len, 0.5, 0.5, STONE, len / 2, g0 + 0.1, -back + 0.6), at, ry);
    add('room', box(len, g0, 0.1, shops, len / 2, g0 / 2, -back), at, ry);
    add('glass', box(len, g1 - g0, 0.1, GLASS, len / 2, (g0 + g1) / 2, -back + (terrace ? -3 : 0.4)), at, ry);
    for (let i = 0; i <= n; i += far ? 4 : 1) {
      add('metal', box(0.09, g1 - g0, 0.16, STEEL, i * step, (g0 + g1) / 2, -back + (terrace ? -2.9 : 0.52)), at, ry);
      add('plain', box(0.32, g0, 0.3, 0x8b8981, i * step, g0 / 2, -back + 0.12), at, ry);
    }
    for (let y = g0 + 1.35; y < g1; y += far ? 4.05 : 1.35) add('metal', box(len, 0.06, 0.12, 0xc3c7c6, len / 2, y, -back + (terrace ? -2.9 : 0.5)), at, ry);
    for (let i = 0; i <= n; i += 2) add('paint', cyl(0.16, 0.16, TOP - 0.8 - (terrace ? g0 : 0), 0xb9bcba, far ? 5 : 10, i * step, (TOP - 0.8 + (terrace ? g0 : 0)) / 2, terrace ? -0.8 : -0.7), at, ry);
    if (terrace) {
      add('plain', box(len, 0.35, 3.4, STONE, len / 2, g0, -1.6), at, ry);
      add('clear', box(len, 1.05, 0.03, 0xb9d0cb, len / 2, g0 + 0.7, -0.15), at, ry);
      add('metal', box(len, 0.05, 0.06, STEEL, len / 2, g0 + 1.25, -0.15), at, ry);
    }
    if (!far) for (let i = 0; i < n; i++) add('glow', box(1.5, 0.05, 0.25, 0xffd6a0, (i + 0.5) * step, g0 - 0.35, -back + 0.5), at, ry);
  };
  side(DEEP, [WIDE, 0, 0], Q, { terrace: false });
  side(WIDE, [WIDE, 0, -DEEP], Math.PI, { shops: 0x343d40 });
  side(DEEP, [0, 0, -DEEP], -Q, { shops: 0x343d40 });
  side(x0 - 1, [0, 0, 0], 0, { back: 3.2, terrace: true });

  add('plain', prism(oblong(-1.2, -DEEP - 1.2, WIDE + 1.2, 1.2), TOP - 0.35, TOP, 0xc4beb1));
  add('plain', prism(oblong(-0.2, -DEEP - 0.2, WIDE + 0.2, 0.1), TOP - 0.95, TOP - 0.35, 0x8d887d));
  add('plain', prism(oblong(1.2, -DEEP + 1.2, WIDE - 1.2, -1.2), TOP - 0.05, TOP + 0.04, ROOF));

  {
    const nd = far ? 7 : 16,
      nx = far ? 6 : 24,
      D = Array.from({ length: nd + 1 }, (_, i) => deep * (1 - Math.cos((i / nd) * Q)) ),
      rows = D.map(d => Array.from({ length: nx + 1 }, (_, j) => [x1 - ((x1 - x0) * j) / nx, sweep(d), -d]));
    Y.extra.push({ geo: skin(rows, 0xffffff), mat: mirror(k, YAW, deep) });
    const mull = far ? 0 : 23;
    for (let j = 0; j <= mull && mull; j++) {
      const x = x0 + ((x1 - x0) * j) / mull;
      for (let i = 0; i < nd; i++) {
        const [a, b] = [D[i], D[i + 1]],
          dy = sweep(b) - sweep(a),
          l = Math.hypot(b - a, dy);
        add('metal', put(box(0.035, 0.03, l, 0x59636a), { at: [x, (sweep(a) + sweep(b)) / 2 - 0.02, -(a + b) / 2], rot: [Math.atan2(dy, b - a), 0, 0] }));
      }
    }
    for (let i = 1; i < nd; i += 2) add('metal', box(x1 - x0, 0.03, 0.035, 0x59636a, (x0 + x1) / 2, sweep(D[i]) - 0.02, -D[i] + 0.02));

    const P = [[0, FIN], [0, TOP - 0.4]];
    for (const d of D) P.push([d, sweep(d)]);
    P.push([deep, FIN]);
    for (const x of [x0 - 0.6, x1 + 0.6]) add('stone', put(plate([...P].reverse(), 1.2, 0xbdbab0), { at: [x, 0, 0], rot: [0, Q, 0] }));
    for (const x of [x0 - 0.6, x1 + 0.6]) add('plain', box(1, FIN, 2.4, 0x8f8c84, x, FIN / 2, -deep + 1.2), cyl(0.3, 0.3, FIN, 0xb9bcba, far ? 6 : 12, x, FIN / 2, -1));
    if (!far) for (const x of [x0 + 0.01, x1 - 0.01]) for (let y = 5; y < TOP - 1; y += 1.25) add('metal', box(0.02, 0.025, depthAt(y) * 0.98, 0x77756e, x, y, -depthAt(y) / 2));

    const word = (g, x, y, s, white, red) => {
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      g.font = `600 ${s}px "Helvetica Neue", Arial, sans-serif`;
      g.fillStyle = white;
      g.fillText('mare', x, y);
      const w = g.measureText('mare').width;
      g.font = `700 ${s * 1.02}px "Bodoni 72", "Didot", Georgia, serif`;
      g.fillStyle = red;
      g.fillText('magnum', x + w + 2, y);
    };
    const a = 53,
      b = 69,
      S = Array.from({ length: 7 }, (_, i) => 0.9 + i * 0.75),
      V = [],
      U = [];
    for (let i = 0; i < 6; i++) {
      const p = (x, d, u, v) => [[x, sweep(d) - 0.1, -d + 0.2], [u, v]],
        c = [p(a, S[i], 0, 1 - i / 6), p(a, S[i + 1], 0, 1 - (i + 1) / 6), p(b, S[i + 1], 1, 1 - (i + 1) / 6), p(b, S[i], 1, 1 - i / 6)];
      for (const q of [0, 1, 2, 0, 2, 3]) {
        V.push(...c[q][0]);
        U.push(...c[q][1]);
      }
    }
    const strip = new THREE.BufferGeometry();
    strip.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
    strip.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    strip.computeVertexNormals();
    Y.extra.push(
      k.decal(
        paint(strip, 0xffffff),
        1024,
        256,
        (g, w, h) => {
          g.clearRect(0, 0, w, h);
          word(g, 14, 168, 158, '#fbfbf8', '#ff3440');
        },
        { clear: 1, glow: 1, key: 'maremagnum-mirror' }
      ),
      k.decal(
        put(card(10.6, 7.5), { at: [x1 - 0.03, 6.9, -6.2], rot: [0, -Q, 0] }),
        1024,
        724,
        (g, w, h) => {
          g.clearRect(0, 0, w, h);
          g.fillStyle = '#e4354a';
          g.beginPath();
          g.moveTo(812, 520);
          g.bezierCurveTo(800, 380, 742, 250, 752, 170);
          g.bezierCurveTo(764, 88, 880, 88, 890, 170);
          g.bezierCurveTo(898, 250, 846, 380, 834, 520);
          g.fill();
          g.beginPath();
          g.arc(822, 616, 58, 0, 7);
          g.fill();
          word(g, 60, 640, 146, '#a93a42', '#2c3238');
        },
        { clear: 1, key: 'maremagnum-wall' }
      )
    );
  }

  const inner = -deep + 0.2;
  add('room', box(x1 - x0, low - 0.6, 0.12, 0x3b3f3c, (x0 + x1) / 2, (low - 0.4) / 2 + 0.2, inner));
  add('plain', box(x1 - x0, 0.7, 0.5, 0x3a3d3e, (x0 + x1) / 2, low - 0.3, inner + 0.2));
  for (let i = 0, n = far ? 6 : 13; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    add('glow', box(3.6, 0.6, 0.06, [0xffd6a0, 0xff9a5a, 0xfff0d8, 0xffb066][Math.floor(hash(i, 4) * 4)], x, low - 0.72, inner + 0.5));
    if (!far) add('metal', box(0.12, low - 0.8, 0.16, 0x4a4d4e, x + 2.5, (low - 0.8) / 2 + 0.2, inner + 0.12), box(0.06, low - 0.8, 0.12, 0x4a4d4e, x, (low - 0.8) / 2 + 0.2, inner + 0.12));
  }
  for (let i = 0; i < 8; i++) {
    const x = x0 + 4 + i * 8.2;
    for (const z of [-3.4, -10.4]) {
      const h = sweep(-z);
      add('paint', cyl(0.2, 0.24, h, 0xd9dbd8, far ? 6 : 12, x, h / 2, z));
      if (far) continue;
      add('glow', box(0.34, 0.16, 0.34, 0xffe2b4, x, 4.6, z));
      if (z < -5) continue;
      if (i % 2) continue;
      add('cloth', box(1.1, 2.2, 0.03, 0xa82f36, x - 0.95, 5.2, z), box(1.1, 2.2, 0.03, 0xa82f36, x + 0.95, 5.2, z));
      add('metal', box(3.1, 0.05, 0.05, STEEL, x, 6.34, z), box(3.1, 0.05, 0.05, STEEL, x, 4.08, z));
    }
  }

  const booth = (a, b, z0, z1, hex, shade) => {
    for (const [p, q] of [[[a, z1], [b, z1]], [[a, z0], [a, z1]], [[b, z0], [b, z1]]]) add('paint', bar(p, q, 0.75, 1.05, 0.08, hex));
    const n = Math.round((b - a) / 3.6);
    for (let i = 0; i < n; i++) {
      const x = a + ((i + 0.5) * (b - a)) / n;
      for (const z of [z0 + 1.6, z1 - 1.6]) {
        if (shade) parasol(x, z, 0.2, 2.8, shade);
        for (const d of [-0.9, 0.9]) table(x + d, z, 0.2, x + z, { chair: 0x4a3c33, top: 0xb7aa94 });
      }
      if (!far) add('paint', cyl(0.03, 0.04, 2.9, 0x3b3d3d, 6, x + 1.7, 1.6, z1 - 0.2));
      if (!far || i % 2) add('glow', paint(new THREE.SphereGeometry(0.24, far ? 5 : 10, far ? 4 : 7), 0xfff0d8, x + 1.7, 3.2, z1 - 0.2));
    }
  };
  booth(x0 + 1, x0 + 17, -9.5, -1.2, 0xc2521f, 0xf0ede4);
  booth(x1 - 22, x1 - 1, -9, 1.2, 0xe0b72c, 0);
  booth(6, 32, 0.6, 6.4, 0xb5472a, 0xe8e2d4);
  if (!far)
    Y.extra.push(
      k.decal(
        card(6, 0.86, x1 - 11.5, 0.78, 1.26),
        512,
        74,
        (g, w, h) => {
          g.fillStyle = '#e8c02e';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#b3202a';
          g.font = '800 54px Arial, sans-serif';
          g.textAlign = 'center';
          g.fillText('TAPAS  ·  CERVESA  ·  VI', w / 2, 56, w - 20);
        },
        { key: 'maremagnum-tapas' }
      )
    );
  for (const [a, b] of [[34, 38.6], [62, 66], [78, 81]]) planter([a, 4.6], [b, 4.6], 0.12, 0x6a6862, { h: 0.6, tall: 0.9, w: 1 });

  {
    const face = (hexSlot, hex, ...L) => {
        const g = new THREE.BufferGeometry(),
          T = [];
        for (let i = 1; i < L.length - 1; i++) T.push(...L[0], ...L[i], ...L[i + 1]);
        g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3));
        g.computeVertexNormals();
        add(hexSlot, paint(g, hex));
      },
      hi = TOP + 7,
      a = [37.4, TOP + 0.2, -90.4],
      b = [37.6, TOP + 0.2, -38.5],
      c = [45.9, hi, -39.6],
      d = [52.6, hi, -90],
      e = [93.6, TOP + 1.4, -84],
      f = [92.4, TOP + 1.4, -41];
    face('glass', 0x55788f, a, b, c, d);
    face('plain', 0xe6e3db, d, c, f, e);
    face('glass', 0x55788f, b, [f[0], TOP, f[2]], f, c);
    face('glass', 0x4d6e84, [e[0], TOP, e[2]], a, d, e);
    face('plain', 0xdedad0, [f[0], TOP, f[2]], [e[0], TOP, e[2]], e, f);
    face('glass', 0x44667c, [62, hi - 1.62, -52], [60.5, hi - 1.34, -66], [73, hi - 3.35, -47]);
    face('glass', 0x44667c, [70, hi - 2.7, -74], [82, hi - 4.4, -74], [80, hi - 4.2, -57]);
    if (!far)
      for (let i = 1; i < 22; i++) {
        const t = i / 22,
          m = (p, q) => p.map((v, j) => v + (q[j] - v) * t);
        add('metal', k.rod(m(a, b), m(d, c), 0.05, 0xc9cfd0, 0.05, 4));
      }
    if (!far)
      for (let i = 1; i < 6; i++) {
        const t = i / 6,
          m = (p, q) => p.map((v, j) => v + (q[j] - v) * t);
        add('metal', k.rod(m(a, d), m(b, c), 0.05, 0xc9cfd0, 0.05, 4));
      }
    add('plain', k.spire(9.4, TOP + 1.2, TOP + 3.4, 0xe9e6de, 4, 2.4).translate(21, 0, -20));
    add('plain', box(18.8, 1.2, 18.8, 0xd9d5ca, 21, TOP + 0.6, -20));
    for (let i = 0; i < 5; i++) add('plain', k.spire(3.6, TOP + 0.8, TOP + 2.4, 0xe9e6de, 4, 0.4).translate(99, 0, -48 - i * 8));
    Y.solar(3.5, -122, 15.5, -36, TOP, { rows: far ? 6 : 26, tilt: 0.06 });
    Y.solar(16, -122, 34, -98, TOP, { rows: far ? 2 : 8, tilt: 0.06 });
    Y.plant(40, -120, 103, -96, TOP, far ? 10 : 44, 5);
    Y.plant(18, -90, 32, -38, TOP, far ? 5 : 18, 9);
    Y.plant(38, -33, 104, -8, TOP, far ? 6 : 24, 13);
    add('plain', box(0.4, 1.6, 90, 0xcfc9bb, 34.6, TOP + 0.8, -66), box(70, 1.6, 0.4, 0xcfc9bb, 69.5, TOP + 0.8, -94), box(70, 1.6, 0.4, 0xcfc9bb, 69.5, TOP + 0.8, -35));
  }

  const flight = (x, z, a, dir) => {
    const n = far ? 5 : 18;
    for (let i = 0; i < n; i++) add('plain', box(2.4, 0.2, (dir * a) / n + 0.02, 0xaba79c, x, 0.3 + (4.1 * (i + 0.5)) / n, z - (dir * a * (i + 0.5)) / n));
    add('metal', k.rod([x - 1.2, 1.2, z], [x - 1.2, 5.3, z - dir * a], 0.05, STEEL, 0.05, 5), k.rod([x + 1.2, 1.2, z], [x + 1.2, 5.3, z - dir * a], 0.05, STEEL, 0.05, 5));
  };
  flight(WIDE + 1.6, -58, 9, 1);
  add('plain', box(2.4, 0.25, 6, 0xaba79c, WIDE + 1.6, 4.3, -70));
  rail([[WIDE + 2.7, -67], [WIDE + 2.7, -73]], 4.4, STEEL);
  if (!far) for (const [x, z] of [[2, 9], [38, 9], [74, 9], [104, 9]]) add('metal', cyl(0.07, 0.12, 9, STEEL, 8, x, 4.5, z));
  if (!far) for (const [x, z] of [[2, 9], [38, 9], [74, 9], [104, 9]]) add('glow', put(ball(0.22, 0xffe6bd), { at: [x, 9, z] }));
  return Y.place(YAW);
}
