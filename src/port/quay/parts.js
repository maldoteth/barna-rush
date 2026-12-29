/** The things that repeat on quays and pontoons. Each stands at the origin with its front to -z, y from the deck it stands on. build(k, far) hands back parts by slot. */
const STEEL = 0xaeb4b8,
  DARK = 0x24272a;

export const PARTS = {
  cleat: {
    crowd: { near: 14, far: 60, maxNear: 60, maxFar: 260, shadow: false, farShadow: false },
    build: (k, far) => ({
      parts: {
        metal: far
          ? [k.box(0.34, 0.05, 0.05, STEEL, 0, 0.1, 0), k.box(0.14, 0.09, 0.07, STEEL, 0, 0.045, 0)]
          : [k.capsule([-0.17, 0.1, 0], [0.17, 0.1, 0], 0.022, STEEL), k.cyl(0.026, 0.034, 0.1, STEEL, 8, -0.06, 0.05, 0), k.cyl(0.026, 0.034, 0.1, STEEL, 8, 0.06, 0.05, 0), k.box(0.24, 0.012, 0.09, STEEL, 0, 0.006, 0)],
      },
    }),
  },
  bollard: {
    solid: 0.24,
    crowd: { near: 26, far: 190, maxNear: 30, maxFar: 260, farShadow: false },
    build: (k, far) => {
      const n = far ? 8 : 18,
        profile = [
          [0.27, 0],
          [0.27, 0.05],
          [0.17, 0.1],
          [0.15, 0.3],
          [0.19, 0.38],
          [0.25, 0.42],
          [0.25, 0.48],
          [0.16, 0.54],
          [0, 0.56],
        ];
      return { parts: { paint: [k.lathe(far ? profile.filter((_, i) => i % 2 === 0) : profile, DARK, n)], ...(!far && { metal: k.around(6, 0.225, () => k.cyl(0.016, 0.016, 0.03, 0x6d6f70, 6, 0, 0.06, 0)) }) } };
    },
  },
  pedestal: {
    solid: 0.16,
    crowd: { near: 22, far: 170, maxNear: 40, maxFar: 400, farShadow: false },
    build: (k, far) => {
      const white = 0xe4e6e4;
      if (far) return { parts: { paint: [k.box(0.22, 0.96, 0.2, white, 0, 0.48, 0)], glow: [k.box(0.2, 0.09, 0.18, 0xfff0d0, 0, 1.0, 0)] } };
      return {
        parts: {
          paint: [k.rbox(0.23, 0.95, 0.2, 0.03, white, 0, 0.475, 0), k.rbox(0.25, 0.05, 0.22, 0.02, 0x2f5f86, 0, 1.075, 0)],
          matte: [k.box(0.28, 0.03, 0.26, 0x6b6e6e, 0, 0.015, 0), ...[0.72, 0.56].flatMap(y => [k.box(0.16, 0.12, 0.02, 0x3a63a0, 0, y, -0.103), k.cyl(0.036, 0.036, 0.03, 0x1b2c48, 12, 0, y, -0.112, Math.PI / 2)]), k.box(0.12, 0.05, 0.012, 0x20272b, 0, 0.88, -0.102)],
          glow: [k.cyl(0.088, 0.088, 0.09, 0xfff0d0, 14, 0, 1.0, 0)],
          chrome: [k.cyl(0.012, 0.012, 0.08, 0xc9cdd0, 8, -0.135, 0.42, 0, 0, 0, Math.PI / 2), k.cyl(0.02, 0.02, 0.02, 0xb03030, 8, -0.17, 0.42, 0, 0, 0, Math.PI / 2)],
        },
      };
    },
  },
  pile: {
    crowd: { near: 40, far: 420, maxNear: 30, maxFar: 260 },
    build: (k, far) => ({
      parts: {
        metal: [k.cyl(0.2, 0.2, 5.6, 0x7b8387, far ? 8 : 18, 0, -0.6, 0)],
        paint: [k.cyl(0.02, 0.225, 0.3, 0xe9e9e6, far ? 8 : 18, 0, 2.35, 0)],
        ...(!far && { rubber: [k.cyl(0.212, 0.212, 0.7, 0x23261f, 18, 0, -1.5, 0)], matte: [k.torus(0.27, 0.035, 0x2b2d2e, 0, 0.42, 0, Math.PI / 2)] }),
      },
    }),
  },
  lifering: {
    solid: 0.14,
    crowd: { near: 30, far: 180, maxNear: 10, maxFar: 80, farShadow: false },
    build: (k, far) => {
      const orange = 0xe2501c;
      return {
        parts: {
          metal: [k.cyl(0.03, 0.03, 1.45, 0x8d9497, 8, 0, 0.72, 0.06)],
          paint: far
            ? [k.cyl(0.36, 0.36, 0.07, orange, 12, 0, 1.12, -0.04, Math.PI / 2)]
            : [k.torus(0.3, 0.062, orange, 0, 1.12, -0.05), ...k.around(4, 0, i => k.put(k.box(0.13, 0.135, 0.135, 0xf1efe8), { at: [Math.cos((i * Math.PI) / 2) * 0.3, 1.12 + Math.sin((i * Math.PI) / 2) * 0.3, -0.05], rot: [0, 0, (i * Math.PI) / 2] })).slice(0, 4), k.rbox(0.4, 0.5, 0.05, 0.02, 0xe9ebe8, 0, 1.12, 0.03)],
        },
      };
    },
  },
  ladder: {
    crowd: { near: 26, far: 120, maxNear: 14, maxFar: 60, shadow: false, farShadow: false },
    build: (k, far) => {
      const rail = s => [k.rod([s * 0.21, -2.3, -0.12], [s * 0.21, 0.32, -0.12], 0.02, 0xc7a21c, 0.02, far ? 4 : 8), k.rod([s * 0.21, 0.32, -0.12], [s * 0.21, 0.32, 0.36], 0.02, 0xc7a21c, 0.02, far ? 4 : 8)];
      return { parts: { paint: [...rail(-1), ...rail(1), ...Array.from({ length: 8 }, (_, i) => k.box(0.42, 0.025, 0.04, 0xc7a21c, 0, -2.1 + i * 0.29, -0.12))] } };
    },
  },
  tyre: {
    crowd: { near: 22, far: 130, maxNear: 30, maxFar: 160, shadow: false, farShadow: false },
    build: (k, far) => ({ parts: { rubber: [far ? k.paint(new k.THREE.TorusGeometry(0.42, 0.15, 5, 10), 0x141516, 0, -0.85, -0.17) : k.torus(0.42, 0.15, 0x141516, 0, -0.85, -0.17)], matte: [k.box(0.03, 0.62, 0.03, 0x4a4038, 0, -0.16, -0.05)] } }),
  },
  ring: {
    crowd: { near: 26, far: 26, maxNear: 30, maxFar: 0, shadow: false },
    build: k => ({ parts: { metal: [k.torus(0.13, 0.018, 0x5a4334, 0, -0.62, -0.06, 0.12), k.box(0.09, 0.09, 0.05, 0x4c3a2e, 0, -0.48, -0.03)] } }),
  },
  fence: {
    crowd: { near: 26, far: 260, maxNear: 60, maxFar: 400, farShadow: false },
    build: (k, far) => {
      const zinc = 0x9da1a2,
        slats = far ? 10 : 20;
      return { parts: { plain: [k.box(2, 0.14, 0.24, 0xb4aea1, 0, 0.07, 0)], metal: [k.box(0.07, 1.9, 0.07, zinc, -1, 0.95, 0), k.box(2, 0.05, 0.03, zinc, 0, 0.34, 0.03), k.box(2, 0.05, 0.03, zinc, 0, 1.7, 0.03), ...Array.from({ length: slats }, (_, i) => k.box(far ? 0.09 : 0.06, 1.7, 0.012, zinc, -1 + (2 * (i + 0.5)) / slats, 1.03, 0))] } };
    },
  },
  horn: {
    solid: 0.2,
    crowd: { near: 24, far: 170, maxNear: 40, maxFar: 340, farShadow: false },
    build: (k, far) => {
      const black = 0x1b1d1f;
      if (far) return { parts: { paint: [k.box(0.46, 0.05, 0.26, black, 0, 0.025, 0), k.box(0.26, 0.2, 0.12, black, 0, 0.14, 0), k.box(0.6, 0.08, 0.1, black, 0, 0.26, 0)] } };
      return {
        parts: {
          paint: [k.rbox(0.48, 0.05, 0.28, 0.02, black, 0, 0.025, 0), ...[-1, 1].flatMap(s => [k.cyl(0.055, 0.085, 0.22, black, 14, s * 0.11, 0.15, 0), k.tube([[0, 0.255, 0], [s * 0.16, 0.255, 0], [s * 0.27, 0.27, 0], [s * 0.34, 0.31, 0]], 0.045, black, 12, 10), k.ball(0.05, black, s * 0.34, 0.312, 0)])],
          metal: [-1, 1].flatMap(s => [-1, 1].map(t => k.cyl(0.018, 0.018, 0.03, 0x777b7d, 6, s * 0.2, 0.06, t * 0.1))),
        },
      };
    },
  },
  cabinet: {
    solid: 0.3,
    crowd: { near: 26, far: 200, maxNear: 30, maxFar: 240, farShadow: false },
    build: (k, far) => {
      const grey = 0xa4a59f;
      if (far) return { parts: { paint: [k.box(0.62, 1.3, 0.42, grey, 0, 0.67, 0)], glow: [k.box(0.5, 0.05, 0.03, 0xfff0d0, 0, 1.18, -0.21)] } };
      return {
        parts: {
          paint: [k.rbox(0.62, 1.24, 0.42, 0.025, grey, 0, 0.7, 0), k.box(0.66, 0.05, 0.46, 0x8b8d89, 0, 1.33, 0), k.box(0.6, 0.08, 0.4, 0x3d4042, 0, 0.04, 0), k.box(0.27, 0.95, 0.012, 0xb1b2ac, -0.145, 0.68, 0.214), k.box(0.27, 0.95, 0.012, 0xb1b2ac, 0.145, 0.68, 0.214)],
          matte: [...[0.92, 0.68, 0.44].flatMap(y => [k.box(0.02, 0.17, 0.15, 0x2b62a8, 0.318, y, -0.08), k.cyl(0.05, 0.05, 0.05, 0x173a68, 12, 0.34, y, -0.08, 0, 0, Math.PI / 2)]), ...[0.92, 0.68].flatMap(y => [k.box(0.02, 0.17, 0.15, 0xb8322b, 0.318, y, 0.1)]), k.box(0.03, 0.06, 0.02, 0x222426, 0.03, 0.72, 0.225)],
          chrome: [k.cyl(0.014, 0.014, 0.1, 0xc9cdd0, 8, -0.34, 0.55, 0, 0, 0, Math.PI / 2)],
          glow: [k.box(0.5, 0.05, 0.02, 0xfff0d0, 0, 1.24, -0.212)],
        },
      };
    },
  },
  column: {
    solid: 0.12,
    crowd: { near: 30, far: 260, maxNear: 14, maxFar: 90, farShadow: false },
    build: (k, far) => ({ parts: { paint: [k.box(0.14, 3.36, 0.14, 0x33383b, 0, 1.68, 0), k.box(0.26, 0.36, 0.26, 0x33383b, 0, 3.6, 0)], glow: [k.box(0.2, 0.2, 0.02, 0xfff1d6, 0, 3.6, -0.132), k.box(0.2, 0.2, 0.02, 0xfff1d6, 0, 3.6, 0.132)], ...(!far && { plain: [k.box(0.34, 0.06, 0.34, 0x9d988c, 0, 0.03, 0)] }) } }),
  },
  floodlight: {
    solid: 0.2,
    crowd: { near: 50, far: 520, maxNear: 8, maxFar: 60, farShadow: false },
    build: (k, far) => {
      const n = far ? 6 : 16,
        steel = 0x7d8386,
        heads = [
          [0, 11.6],
          [1, 11.2],
          [2.1, 10.7],
          [3.1, 11.4],
        ];
      return { parts: { paint: [k.cyl(0.09, 0.17, 11.8, steel, n, 0, 5.9, 0), ...heads.flatMap(([a, y]) => [k.put(k.box(0.05, 0.05, 1.1, steel, 0, y, -0.5), { rot: [0, a, 0] }), k.put(k.box(0.5, 0.2, 0.36, 0x4d5355, 0, y, -1.1), { rot: [0, a, 0] })])], glow: heads.map(([a, y]) => k.put(k.box(0.42, 0.02, 0.3, 0xfff1d6, 0, y - 0.105, -1.1), { rot: [0, a, 0] })) } };
    },
  },
  finger: {
    crowd: { near: 60, far: 700, maxNear: 60, maxFar: 160, farShadow: false },
    build: k => ({ parts: { timber: [k.box(0.62, 0.07, 1, 0x8f8574, 0, -0.035, -0.5)], paint: [k.box(0.04, 0.16, 1, 0xb9bdbd, -0.33, -0.09, -0.5), k.box(0.04, 0.16, 1, 0xb9bdbd, 0.33, -0.09, -0.5)], rubber: [k.box(0.5, 0.5, 0.17, 0x2a2d2f, 0, -0.42, -0.88), k.box(0.5, 0.5, 0.1, 0x2a2d2f, 0, -0.42, -0.45)] } }),
  },
};
/** A small tower with a lamp and a gallery, 5 m high, in the colour of the side of the harbour mouth on which it stands. */
const beacon = (tone, lamp) => ({
  solid: 0.5,
  crowd: { near: 90, far: 1500, maxNear: 2, maxFar: 6 },
  build: (k, far) => {
    const n = far ? 8 : 24;
    return {
      parts: {
        paint: [k.lathe([[0.62, 0], [0.62, 0.12], [0.4, 0.2], [0.3, 4], [0.5, 4.06], [0.5, 4.14], [0.16, 4.16]], tone, n), k.cyl(0.2, 0.24, 0.1, tone, n, 0, 4.72, 0), k.cyl(0.02, 0.02, 0.4, 0xdedede, 6, 0, 4.95, 0)],
        ...(!far && { metal: [k.torus(0.48, 0.014, 0xd5d9da, 0, 4.62, 0, Math.PI / 2), ...k.around(8, 0.48, () => k.cyl(0.011, 0.011, 0.48, 0xd5d9da, 6, 0, 4.38, 0)), ...Array.from({ length: 13 }, (_, i) => k.box(0.3, 0.02, 0.03, 0xd5d9da, 0, 0.5 + i * 0.27, -0.44 + i * 0.008))] }),
        signal: [k.cyl(0.12, 0.12, 0.44, lamp, n, 0, 4.4, 0)],
      },
    };
  },
});
PARTS.beacon_green = beacon(0x1c6b45, 0x30ff90);
PARTS.beacon_red = beacon(0xb3231c, 0xff3020);
PARTS.beacon_yellow = beacon(0xd9a514, 0xffd040);
