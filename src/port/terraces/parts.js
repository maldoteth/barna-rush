import { clump } from '../../models/_norrsken_leaves.js';

/** The furniture of the restaurant terraces. Each piece stands at the origin with its front to -z and y from the pavement. `canvas` and `tint` take the colour of the restaurant. build(k, far) hands back parts by slot. */
const LINEN = 0xf3f0e8,
  STEEL = 0xa9aeb0,
  DARK = 0x2b2c2c,
  CANE = 0x9a7a52,
  GREEN = [0x4c6338, 0x5f7544, 0x74824f, 0x3f5531],
  OLIVE = [0x7d8a68, 0x8f9a78, 0x68765a, 0xa0a888],
  Q = Math.PI / 2,
  /** Where the chairs of a table stand: x, z, and which way they look. The guests sit there too. */
  SEATS = [
    [-0.33, 0.7, 0],
    [0.33, 0.7, 0],
    [-0.33, -0.7, Math.PI],
    [0.33, -0.7, Math.PI],
  ];
export const GUESTS = SEATS.map(([x, z, turn]) => [x, z + Math.sign(z) * 0.03, turn]);

/** A square or eight-sided canopy between a rim at height `low` and a tip at `high`, with a loose valance. Upper side, lower side and valance. */
function canopy(k, { sides, reach, low, high, drop, far }) {
  const rim = Array.from({ length: sides }, (_, i) => {
      const a = ((i + 0.5) / sides) * Math.PI * 2,
        r = reach / Math.cos(Math.PI / sides);
      return [Math.sin(a) * r, Math.cos(a) * r];
    }),
    steps = far ? 1 : 4,
    along = far ? 1 : 12,
    top = [],
    under = [],
    skirt = [];
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % sides],
      at = (t, s, lift) => {
        const x = a[0] + (b[0] - a[0]) * s,
          z = a[1] + (b[1] - a[1]) * s,
          slack = far ? 0 : 0.09 * reach * Math.sin(Math.PI * s) * t * (1 - t * 0.55);
        return [x * t, high + (low - high) * t - slack + lift, z * t];
      },
      sheet = lift => Array.from({ length: steps + 1 }, (_, r) => Array.from({ length: along + 1 }, (_, s) => at(0.02 + (0.98 * (steps - r)) / steps, s / along, lift)));
    top.push(k.skin(sheet(0.004), 0xffffff));
    under.push(k.skin(sheet(-0.004).reverse(), 0xd9d3c6));
    const n = far ? 1 : 12,
      hem = down => Array.from({ length: n + 1 }, (_, s) => {
        const p = at(1, s / n, 0.004),
          wave = far || !down ? 0 : 0.02 * Math.sin(s * 2.1 + i) * Math.sin((Math.PI * s) / n);
        return [p[0] * (1 + wave), p[1] - down * (far ? 1 : 1 - 0.16 * (s % 2)), p[2] * (1 + wave)];
      });
    skirt.push(k.skin([hem(drop), hem(0)], 0xf6f4ee), k.skin([hem(0), hem(drop)], 0xcfc9bc));
  });
  return { cloth: [...top, ...under, ...skirt], rim };
}

function parasol(k, far, { sides, reach, low, high, drop, foot }) {
  const { cloth, rim } = canopy(k, { sides, reach, low, high, drop, far }),
    pole = far ? [k.cyl(0.035, 0.035, high, 0xd9d6cd, 4, 0, high / 2, 0)] : [k.cyl(0.032, 0.036, high + 0.12, 0xd9d6cd, 12, 0, high / 2 + 0.06, 0), k.ball(0.055, 0xd9d6cd, 0, high + 0.15, 0)],
    ribs = far
      ? []
      : rim.flatMap(([x, z]) => [
          k.rod([0, high - 0.06, 0], [x * 0.985, low - 0.03, z * 0.985], 0.013, 0xcfcbc0, 0.011, 5),
          k.rod([0, low - 0.32, 0], [x * 0.5, (high + low) / 2 - 0.09, z * 0.5], 0.011, 0xcfcbc0, 0.011, 5),
        ]),
    bulbs = rim.flatMap(([x, z], i) => {
      const [u, w] = rim[(i + 1) % sides],
        n = far ? 2 : sides === 4 ? 7 : 5;
      return Array.from({ length: n }, (_, j) => {
        const t = (j + 0.5) / n;
        return k.paint(far ? new k.THREE.TetrahedronGeometry(0.075) : new k.THREE.OctahedronGeometry(0.034), 0xffc685, (x + (u - x) * t) * 0.93, low - 0.05 - 0.07 * Math.sin(Math.PI * t), (z + (w - z) * t) * 0.93);
      });
    }),
    lamps = far ? [k.box(0.24, 0.05, 0.24, 0xffc98a, 0, low - 0.08, 0)] : [0, Q, 2 * Q, 3 * Q].map(a => k.cyl(0.05, 0.075, 0.07, 0xffc98a, 10, Math.sin(a) * 0.14, low - 0.12, Math.cos(a) * 0.14));
  return {
    parts: {
      canvas: cloth,
      metal: [...pole, ...ribs],
      matte: far ? [k.box(foot, 0.09, foot, 0x6d6a64, 0, 0.045, 0)] : [k.box(foot, 0.1, foot, 0x6d6a64, 0, 0.05, 0), k.box(foot * 0.55, 0.07, foot * 0.55, 0x55534e, 0, 0.13, 0), k.cyl(0.05, 0.06, 0.34, 0x8d8f8e, 10, 0, 0.3, 0)],
      glow: [...lamps, ...bulbs],
    },
  };
}

function chair(k, far, cane) {
  const frame = cane ? CANE : 0x3a3a39;
  if (far) return { matte: [k.box(0.44, 0.05, 0.42, frame, 0, 0.45, 0), k.box(0.42, 0.3, 0.03, frame, 0, 0.71, 0.21), ...[-0.2, 0.2].map(x => k.box(0.03, 0.62, 0.03, frame, x, 0.31, 0.2)), k.box(0.03, 0.62, 0.03, frame, -0.2, 0.31, -0.18)], canvas: [] };
  const legs = [-1, 1].flatMap(s => [
      k.tube([[s * 0.2, 0, -0.2], [s * 0.21, 0.3, -0.19], [s * 0.22, 0.62, -0.18], [s * 0.23, 0.66, -0.12], [s * 0.23, 0.66, 0.1], [s * 0.21, 0.68, 0.2]], 0.013, frame, 8, 5),
      k.tube([[s * 0.2, 0, 0.23], [s * 0.2, 0.44, 0.19], [s * 0.205, 0.7, 0.22], [s * 0.18, 0.86, 0.25]], 0.013, frame, 6, 5),
    ]),
    back = Array.from({ length: 6 }, (_, i) => k.box(0.39 - Math.max(0, i - 4) * 0.03, 0.045, 0.014, i % 2 ? 0xa98a60 : 0x8f7048, 0, 0.55 + i * 0.056, 0.205 + i * 0.009, -0.14));
  return {
    matte: [...legs, k.box(0.42, 0.03, 0.42, cane ? 0x8f7048 : 0x33312f, 0, 0.44, 0), k.tube([[-0.18, 0.86, 0.25], [-0.09, 0.89, 0.262], [0.09, 0.89, 0.262], [0.18, 0.86, 0.25]], 0.014, frame, 6, 5), ...(cane ? back : back.map(g => k.shade(g, (x, y, z, c) => c.multiplyScalar(0.36))))],
    canvas: [k.box(0.38, 0.035, 0.38, 0xf2f0ea, 0, 0.47, -0.01)],
  };
}

/** What lies on the cloth: plates, glasses, a bottle, bread, a paella pan on every other place. */
function laid(k, y) {
  const china = [],
    clear = [];
  SEATS.forEach(([x, z], i) => {
    const s = Math.sign(z),
      at = [x, y, s * 0.24];
    china.push(k.lathe([[0.075, 0.002], [0.128, 0.014], [0.13, 0.017], [0.078, 0.007], [0, 0.007]], 0xf7f6f2, 18, ...at));
    china.push(k.box(0.018, 0.004, 0.17, 0xc9cccd, x + s * 0.165, y + 0.004, s * 0.24), k.box(0.016, 0.004, 0.16, 0xc9cccd, x - s * 0.16, y + 0.004, s * 0.24));
    china.push(k.box(0.07, 0.008, 0.13, i % 2 ? 0xe9e4d6 : 0xfaf8f2, x - s * 0.21, y + 0.006, s * 0.24));
    const g = [x + s * 0.13, y, s * 0.09];
    clear.push(k.lathe([[0.03, 0.001], [0.004, 0.006], [0.004, 0.075], [0.028, 0.1], [0.036, 0.14], [0.031, 0.185]], 0xe9f1f0, 12, ...g));
    if (i % 3 !== 1) china.push(k.lathe([[0.005, 0.082], [0.027, 0.103], [0.032, 0.125], [0, 0.126]], i % 2 ? 0x5b1420 : 0xe2c676, 10, ...g));
  });
  china.push(k.lathe([[0.037, 0], [0.038, 0.17], [0.014, 0.225], [0.014, 0.29], [0, 0.291]], 0x20331f, 14, 0.04, y, 0.03), k.cyl(0.0385, 0.0385, 0.07, 0xefe9d8, 14, 0.04, y + 0.09, 0.03));
  china.push(k.lathe([[0.15, 0.012], [0.17, 0.045], [0.174, 0.045], [0.155, 0.005], [0, 0.005]], 0x2a2a2a, 22, -0.3, y, 0), k.cyl(0.152, 0.152, 0.012, 0xd9962f, 22, -0.3, y + 0.022, 0));
  for (let i = 0; i < 11; i++) china.push(k.paint(new k.THREE.OctahedronGeometry(0.018), [0x9c2f1f, 0x27251f, 0xe8a06a][i % 3], -0.3 + Math.cos(i * 2.4) * 0.04 * Math.sqrt(i), y + 0.032, Math.sin(i * 2.4) * 0.04 * Math.sqrt(i)));
  return { china, clear };
}

function table(cane) {
  return (k, far) => {
    const W = 1.32,
      D = 0.82,
      T = 0.745,
      seat = chair(k, far, cane),
      chairs = SEATS.map(([x, z, turn], i) => {
        const to = { at: [x + (k.hash(i, 3) - 0.5) * 0.05, 0, z + Math.sign(z) * k.hash(i, 7) * 0.05], rot: [0, turn + (k.hash(i, 5) - 0.5) * 0.22, 0] };
        return Object.fromEntries(Object.entries(seat).map(([slot, L]) => [slot, k.put(k.copy(L), to)]));
      }),
      all = slot => chairs.flatMap(c => c[slot]);
    if (far) return { parts: { canvas: [k.box(0.36, 0.25, D + 0.03, 0xffffff, 0.36, T - 0.12, 0)], matte: [k.box(W, 0.26, D, LINEN, 0, T - 0.13, 0), k.box(0.1, T, 0.1, DARK, 0, T / 2, 0), ...all('matte')] } };
    const n = 40,
      edge = (f, y) =>
        Array.from({ length: n }, (_, i) => {
          const u = (i / n) * 4,
            side = Math.floor(u),
            t = (u - side) * 2 - 1,
            [x, z] = [[t, 1], [1, -t], [-t, -1], [-1, t]][side],
            fold = f * (0.018 * Math.sin(i * 2.3) + 0.045 * Math.abs(t) ** 6),
            low = y - f * 0.07 * Math.abs(t) ** 4;
          return [x * (W / 2 + fold), low, z * (D / 2 + fold)];
        }),
      cloth = [k.skin([edge(1, T - 0.27), edge(0.55, T - 0.13), edge(0.1, T - 0.006), edge(0, T)], LINEN, { closeU: true }), k.box(W - 0.004, 0.004, D - 0.004, 0xfaf8f1, 0, T - 0.001, 0)],
      { china, clear } = laid(k, T + 0.006);
    return {
      parts: {
        cloth,
        canvas: [...all('canvas'), k.box(0.36, 0.003, D + 0.01, 0xffffff, 0.36, T + 0.0025, 0), ...[-1, 1].map(s => k.box(0.36, 0.24, 0.004, 0xffffff, 0.36, T - 0.12, s * (D / 2 + 0.022)))],
        matte: all('matte'),
        metal: [k.cyl(0.035, 0.035, T - 0.04, DARK, 10, 0, T / 2, 0), k.box(0.62, 0.025, 0.07, DARK, 0, 0.014, 0), k.box(0.07, 0.025, 0.56, DARK, 0, 0.014, 0)],
        paint: china,
        clear,
      },
    };
  };
}

/** The menu on its stand: a lit sheet behind glass. */
const menu = k =>
  k.decal(
    k.put(k.card(0.46, 0.64), { rot: [-0.3, Math.PI, 0], at: [0, 1.22, -0.048] }),
    384,
    536,
    (c, w, h) => {
      const line = (text, y, size, colour, weight = 600, align = 'center', x = w / 2) => {
        c.font = `${weight} ${size}px ${k.FONT}`;
        c.textAlign = align;
        c.fillStyle = colour;
        c.fillText(text, x, y, w - 60);
      };
      c.fillStyle = '#f6f1e4';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#1f3d5a';
      c.fillRect(0, 0, w, 84);
      line('Arrossos i peix', 56, 42, '#f6f1e4', 700);
      const dishes = [['Paella de marisc', '24'], ['Arròs negre', '22'], ['Fideuà', '21'], ['Bombes', '7'], ['Pop a la gallega', '19'], ['Musclos', '13'], ['Sípia a la planxa', '17'], ['Escalivada', '9'], ['Crema catalana', '6']];
      dishes.forEach(([dish, price], i) => {
        const y = 132 + i * 41;
        line(dish, y, 26, '#2a2622', 600, 'left', 28);
        line(price, y, 26, '#8a3324', 700, 'right', w - 28);
      });
      line('IVA inclòs', h - 24, 18, '#6b655a', 500);
    },
    { key: 'terrace-menu', glow: 0.8, rough: 0.3 }
  );

const crowd = (near, far, maxNear, maxFar, more = {}) => ({ near, far, maxNear, maxFar, farShadow: false, ...more });

export const PARTS = {
  taula: { solid: 0.55, crowd: crowd(22, 150, 24, 260), build: table(true) },
  taula_negra: { solid: 0.55, crowd: crowd(22, 150, 18, 200), build: table(false) },
  parasol: { solid: 0.3, crowd: crowd(26, 420, 22, 200, { farShadow: true }), build: (k, far) => parasol(k, far, { sides: 4, reach: 1.68, low: 2.32, high: 2.98, drop: 0.2, foot: 0.72 }) },
  parasol_gran: { solid: 0.35, crowd: crowd(34, 480, 8, 30, { farShadow: true }), build: (k, far) => parasol(k, far, { sides: 8, reach: 2.45, low: 2.45, high: 3.5, drop: 0.24, foot: 0.95 }) },
  mampara: {
    crowd: crowd(24, 170, 40, 260),
    build: (k, far) => {
      const L = 1.18;
      if (far) return { parts: { matte: [k.box(L, 0.44, 0.34, 0x4b4a47, 0, 0.22, 0)], cloth: [k.box(L * 0.96, 0.24, 0.26, 0x566b40, 0, 0.54, 0)], metal: [k.box(L, 0.04, 0.04, STEEL, 0, 1.52, 0.1)], clear: [k.box(L, 0.98, 0.012, 0xc4d8d4, 0, 1.02, 0.1)] } };
      return {
        parts: {
          matte: [k.box(L, 0.44, 0.36, 0x4b4a47, 0, 0.23, 0), k.box(L - 0.06, 0.02, 0.3, 0x3a2c20, 0, 0.44, 0)],
          cloth: [-0.44, -0.15, 0.15, 0.44].map((x, i) => clump(k, [x, 0.4, -0.05], 0.2, 0.24 + k.hash(i, 9) * 0.14, 34, 0.1, GREEN)),
          metal: [k.box(L, 0.035, 0.045, STEEL, 0, 1.52, 0.1), ...[-1, 1].map(s => k.box(0.035, 1.1, 0.045, STEEL, s * (L / 2 - 0.018), 0.98, 0.1))],
          clear: [k.box(L - 0.07, 1.03, 0.012, 0xc4d8d4, 0, 0.985, 0.1)],
        },
      };
    },
  },
  olivera: {
    solid: 0.32,
    crowd: crowd(26, 240, 12, 70, { farShadow: true }),
    build: (k, far) => {
      const heads = [[0, 1.75, 0, 0.52, 0.72], [0.3, 1.62, 0.14, 0.36, 0.52], [-0.3, 1.66, -0.1, 0.38, 0.56]];
      return {
        parts: {
          matte: [k.lathe(far ? [[0.26, 0], [0.33, 0.6], [0, 0.58]] : [[0.25, 0], [0.27, 0.02], [0.34, 0.58], [0.36, 0.6], [0.36, 0.64], [0.31, 0.64], [0.3, 0.57], [0, 0.57]], 0xb9a48a, far ? 7 : 22), ...(far ? [k.cyl(0.03, 0.05, 1.3, 0x7b7062, 4, 0, 1.15, 0)] : [k.tube([[0, 0.55, 0], [0.05, 0.95, 0.03], [-0.04, 1.35, 0.02], [0.03, 1.85, 0]], 0.042, 0x7b7062, 9, 7), k.rod([0, 1.3, 0], [0.28, 1.75, 0.12], 0.022, 0x7b7062, 0.012, 5), k.rod([-0.03, 1.25, 0], [-0.28, 1.8, -0.09], 0.022, 0x7b7062, 0.012, 5)])],
          cloth: heads.map(([x, y, z, r, h]) => clump(k, [x, y, z], r, h, far ? 16 : 130, far ? 0.34 : 0.1, OLIVE)),
        },
      };
    },
  },
  carta: {
    solid: 0.25,
    crowd: crowd(20, 90, 8, 40),
    build: (k, far) => {
      const post = [k.box(0.05, 1.05, 0.05, DARK, 0, 0.52, 0), k.box(0.42, 0.03, 0.36, DARK, 0, 0.015, 0), k.put(k.box(0.54, 0.72, 0.05, 0x3a2a1d), { rot: [0.3, 0, 0], at: [0, 1.22, -0.015] })];
      return far ? { parts: { matte: [...post, k.put(k.box(0.46, 0.64, 0.02, 0xf0ebdd), { rot: [0.3, 0, 0], at: [0, 1.22, -0.035] })] } } : { parts: { matte: post }, extra: [menu(k)] };
    },
  },
  servei: {
    solid: 0.5,
    crowd: crowd(20, 110, 6, 40),
    build: (k, far) => ({
      parts: {
        timber: [k.box(1.1, 0.86, 0.46, 0x6a4a30, 0, 0.45, 0), k.box(1.18, 0.04, 0.52, 0x7d5a3b, 0, 0.9, 0)],
        ...(!far && {
          paint: [0, 1, 2, 3, 4, 5, 6].map(i => k.lathe([[0.07, 0], [0.12, 0.012], [0.07, 0.004], [0, 0.004]], 0xf4f2ec, 14, -0.36, 0.92 + i * 0.011, 0)),
          clear: [0, 1, 2, 3, 4, 5].map(i => k.lathe([[0.03, 0], [0.036, 0.11]], 0xe8f0ef, 10, 0.05 + (i % 3) * 0.09, 0.92, (i > 2 ? 0.07 : -0.05))),
          matte: [k.box(0.24, 0.1, 0.2, 0xe9e3d3, 0.4, 0.97, 0), ...[-0.27, 0.27].map(x => k.box(0.5, 0.7, 0.012, 0x59402a, x, 0.45, -0.236))],
        }),
      },
    }),
  },
};
