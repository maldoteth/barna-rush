export const meta = {
  id: 'platja_guingueta',
  name: 'Guingueta',
  kind: 'street',
  about: 'The beach bars come with the season and are taken away for the winter storms.',
};
const RED = 0x8f2323,
  DARK = 0x7a1d1f,
  WOOD = 0xb08a5c,
  PALE = 0xc9a878,
  STEEL = 0x8a9089;
export function build(k, detail) {
  const { box, cyl, rod, lathe, put, hash } = k,
    far = detail > 0,
    P = { paint: [], timber: [], metal: [], matte: [], glow: [], glass: [], cloth: [], leaf: [], plain: [] },
    extra = [];

  if (far) P.timber.push(box(15.4, 0.16, 7.2, 0x9d8868, 0, 0.08));
  else
    for (let i = 0; i < 50; i++) {
      const z = -3.55 + i * 0.1445,
        c = [0x9f8b6c, 0xa8957a, 0x927e61, 0xb09c7d][Math.floor(hash(i, 3) * 4)];
      for (const [a, b] of [
        [-7.7, -7.7 + 3 + 9 * hash(i, 5)],
        [0, 7.7],
      ]) {
        const x0 = b === 7.7 ? -4.66 + 9 * hash(i, 5) : a;
        P.timber.push(box(b - x0 - 0.008, 0.045, 0.136, c, (x0 + b) / 2, 0.137, z));
      }
    }
  P.timber.push(
    box(15.4, 0.1, 0.05, 0x7d6a50, 0, 0.06, -3.6),
    box(15.4, 0.1, 0.05, 0x7d6a50, 0, 0.06, 3.6),
    box(0.05, 0.1, 7.2, 0x7d6a50, -7.7, 0.06),
    box(0.05, 0.1, 7.2, 0x7d6a50, 7.7, 0.06)
  );

  const X = 4.7,
    W = 5.4,
    D = 2.5,
    H = 2.95,
    y0 = 0.16,
    wall = (w, h, x, y, z, c = RED) => P.paint.push(box(w, h, 0.07, c, x, y, z));
  for (const s of [-1, 1]) {
    const z = (s * D) / 2;
    wall(W, 1.0, X, y0 + 0.5, z);
    wall(W, 0.62, X, y0 + H - 0.31, z);
    wall(0.7, 1.4, X - W / 2 + 0.35, y0 + 1.66, z);
    wall(1.15, 1.4, X + W / 2 - 0.575, y0 + 1.66, z);
    if (!far) for (let i = 1; i < 14; i++) P.paint.push(box(0.018, 1, 0.012, DARK, X - W / 2 + (i * W) / 14, y0 + 0.5, z + s * 0.038));
    P.timber.push(box(3.62, 0.05, 0.52, PALE, X - 0.22, y0 + 1.09, z + s * 0.2));
    P.metal.push(box(3.55, 0.05, 0.05, 0xb8bcbc, X - 0.22, y0 + 2.36, z + s * 0.05));
    P.cloth.push(
      ...k.both(
        k.skin(
          [0, 0.33, 0.66, 1].map((t) =>
            Array.from({ length: 13 }, (_, i) => [
              X - 2.1 + i * 0.3125,
              y0 + 2.42 - t * 0.34 - 0.015 * Math.sin(i * 1.9) * t,
              z + s * (0.06 + t * 1.15),
            ])
          ),
          0xd8cfba
        )
      )
    );
  }
  for (const s of [-1, 1]) P.paint.push(box(0.07, H, D, s < 0 ? DARK : RED, X + (s * W) / 2, y0 + H / 2));
  P.paint.push(box(W + 0.1, 0.1, D + 0.1, 0x6d1a1c, X, y0 + H + 0.05), box(W - 0.1, 0.06, D - 0.1, 0x3c3f41, X, y0 + 0.03));
  P.plain.push(box(W - 0.1, 0.04, D - 0.1, 0xd9d2c4, X, y0 + H - 0.02));
  P.metal.push(box(0.9, 0.5, 0.7, 0xa9adad, X + 1.9, y0 + H + 0.33, 0.5), cyl(0.12, 0.12, 0.5, 0xa9adad, 12, X - 1.6, y0 + H + 0.3, 0.4));

  P.metal.push(box(1.0, 0.95, 1.7, 0xb9bdbd, X + 1.9, y0 + 0.5, 0), box(3.3, 0.04, 0.5, 0xc4c8c8, X - 0.3, y0 + 0.92, 0.35));
  P.matte.push(box(0.55, 1.9, 0.06, 0x2c2622, X - W / 2 + 0.1, y0 + 1.6, 0, 0, Math.PI / 2));
  for (let r = 0; r < 3; r++) {
    P.timber.push(box(0.24, 0.03, 1.7, WOOD, X + W / 2 - 0.2, y0 + 1.35 + r * 0.42, 0));
    if (!far)
      for (let i = 0; i < 15; i++) {
        const h = 0.2 + 0.1 * hash(i, r),
          c = [0x2f5a35, 0x7a3b16, 0xd9d4bf, 0xb5852f, 0x8b1f28, 0x3a6c8a][Math.floor(hash(i, r + 9) * 6)];
        P.glass.push(
          lathe(
            [
              [0.036, 0],
              [0.036, h * 0.62],
              [0.013, h * 0.78],
              [0.013, h],
            ],
            c,
            8,
            X + W / 2 - 0.2,
            y0 + 1.365 + r * 0.42,
            -0.76 + i * 0.108
          )
        );
      }
  }
  if (!far) {
    for (const s of [-1, 1]) {
      P.metal.push(
        cyl(0.035, 0.045, 0.42, 0xd0b25c, 12, X - 1.1, y0 + 1.3, s * 1.32),
        rod([X - 1.24, y0 + 1.5, s * 1.32], [X - 0.96, y0 + 1.5, s * 1.32], 0.03, 0xd0b25c)
      );
      for (let i = 0; i < 7; i++)
        P.matte.push(
          k.ball(0.04, [0xe0862a, 0xd9b13a, 0x9cb13c][i % 3], X + 0.65 + (i % 4) * 0.075, y0 + 1.16 + (i > 3 ? 0.06 : 0), s * (1.36 + 0.05 * (i & 1)))
        );
      P.matte.push(
        lathe(
          [
            [0.1, 0],
            [0.2, 0.06],
            [0.21, 0.08],
          ],
          0x8a5a32,
          16,
          X + 0.76,
          y0 + 1.115,
          s * 1.38
        )
      );
      for (let i = 0; i < 5; i++) P.glass.push(cyl(0.034, 0.028, 0.11, 0xdfe6e4, 10, X - 0.4 + i * 0.085, y0 + 1.17, s * 1.3));
    }
  }

  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const x = X - 1.75 + i * 1.02,
        z = s * (D / 2 + 0.85),
        c = PALE;
      P.timber.push(cyl(0.17, 0.17, 0.05, c, far ? 8 : 18, x, y0 + 0.76, z));
      for (const a of [0, 1, 2, 3]) {
        const u = Math.cos(a * 1.571 + 0.785),
          v = Math.sin(a * 1.571 + 0.785);
        P.timber.push(rod([x + u * 0.19, y0, z + v * 0.19], [x + u * 0.11, y0 + 0.74, z + v * 0.11], 0.018, WOOD, 0.018, far ? 4 : 7));
      }
      if (!far) P.metal.push(k.torus(0.155, 0.008, 0x9aa0a0, x, y0 + 0.28, z, Math.PI / 2));
    }

  for (const x of [-7.35, -2.85, 1.6])
    for (const z of [-3.3, 3.3]) {
      P.paint.push(box(0.1, 2.75, 0.1, STEEL, x, y0 + 1.375, z));
      if (!far) P.metal.push(box(0.2, 0.012, 0.2, 0x90969a, x, y0 + 0.006, z));
    }
  for (const z of [-3.3, 3.3]) P.paint.push(box(9.1, 0.16, 0.07, STEEL, -2.87, y0 + 2.75, z));
  for (const x of [-7.35, -2.85, 1.6]) P.paint.push(box(0.07, 0.16, 6.7, STEEL, x, y0 + 2.75, 0));
  const n = far ? 14 : 38;
  for (let i = 0; i < n; i++)
    P.timber.push(box((9.25 / n) * 0.52, 0.05, 7.1, [PALE, 0xb99868, 0xa98659][i % 3], -7.4 + ((i + 0.5) * 9.05) / n, y0 + 2.87, 0));
  P.cloth.push(
    ...k.both(
      k.skin(
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) =>
          Array.from({ length: 7 }, (_, j) => [
            -7.2 + i * 1.08,
            y0 + 2.66 - 0.09 * Math.abs(Math.sin((i * Math.PI) / 2 + 0.4)) - ((0.02 * j) % 2),
            -2.9 + j * 0.5,
          ])
        ),
        0xe9e0cc
      )
    )
  );

  for (const [x, z] of [
    [-5.9, -1.4],
    [-3.6, 1.2],
    [-1.1, -1.2],
    [-5.4, 1.9],
  ]) {
    P.matte.push(rod([x, y0 + 2.8, z], [x, y0 + 2.36, z], 0.006, 0x2a2624));
    P.cloth.push(
      ...k.both(
        lathe(
          [
            [0.27, 0],
            [0.26, 0.1],
            [0.2, 0.26],
            [0.07, 0.36],
            [0.05, 0.4],
          ],
          0xb98f55,
          far ? 8 : 18,
          x,
          y0 + 1.98,
          z
        )
      )
    );
    if (!far)
      for (let r = 0; r < 6; r++)
        P.timber.push(k.torus([0.272, 0.268, 0.25, 0.215, 0.16, 0.09][r], 0.008, 0x9c7340, x, y0 + 1.98 + r * 0.066, z, Math.PI / 2));
    P.glow.push(k.ball(0.055, 0xffd9a0, x, y0 + 2.1, z));
  }
  if (!far)
    for (const z of [-3.36, 3.36])
      for (let i = 0; i < 18; i++) P.glow.push(k.ball(0.022, 0xffdca8, -7.2 + i * 0.52, y0 + 2.5 - 0.1 * Math.sin(((i % 6) / 6) * Math.PI), z));

  for (const [x, z, a] of [
    [-6.1, -1.55, 0],
    [-3.4, -1.55, 0],
    [-0.7, -1.55, 0],
    [-5.3, 1.6, 0],
    [-2.2, 1.6, 0],
  ]) {
    const T = [
      box(1.7, 0.05, 0.34, WOOD, 0, 0.74, -0.18),
      box(1.7, 0.05, 0.34, PALE, 0, 0.74, 0.18),
      box(0.07, 0.7, 0.6, WOOD, -0.7, 0.36),
      box(0.07, 0.7, 0.6, WOOD, 0.7, 0.36),
    ];
    for (const s of [-1, 1])
      T.push(
        box(1.6, 0.045, 0.3, PALE, 0, 0.45, s * 0.68),
        box(0.06, 0.43, 0.26, WOOD, -0.62, 0.215, s * 0.68),
        box(0.06, 0.43, 0.26, WOOD, 0.62, 0.215, s * 0.68)
      );
    P.timber.push(...put(T, { at: [x, y0, z], rot: [0, a, 0] }));
    if (!far) {
      P.glass.push(
        cyl(0.033, 0.027, 0.13, 0xd8a640, 10, x - 0.4, y0 + 0.83, z - 0.12),
        cyl(0.033, 0.027, 0.13, 0xc9d6d2, 10, x + 0.3, y0 + 0.83, z + 0.14)
      );
      P.matte.push(cyl(0.12, 0.09, 0.025, 0xe9e5da, 16, x + 0.05, y0 + 0.78, z - 0.05), box(0.09, 0.13, 0.09, 0xb8322c, x + 0.62, y0 + 0.83, z));
    }
  }
  if (!far) {
    const board = (x, z, c, words, id) => {
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const t = i / 20,
          w = 0.23 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.92)) ** 0.5;
        pts.push([w, t * 1.7]);
      }
      const out = [...pts, ...pts.map(([a, b]) => [-a, b]).reverse()];
      const f = z < 0 ? Math.PI : 0;
      P.paint.push(...put([k.plate(out, 0.035, c)], { at: [x, y0 + 0.05, z], rot: [z < 0 ? 0.05 : -0.05, f, 0] }));
      extra.push(
        k.decal(
          put(k.card(0.36, 1.2), { at: [x, y0 + 0.92, z + (z < 0 ? -0.022 : 0.022) * 1.4], rot: [z < 0 ? 0.05 : -0.05, f, 0] }),
          128,
          420,
          (g, w, h) => {
            g.clearRect(0, 0, w, h);
            g.fillStyle = '#2a2320';
            g.textAlign = 'center';
            words.forEach((t, i) => {
              g.font = `${i ? 600 : 800} ${i ? 21 : 27}px ${k.FONT}`;
              g.fillText(t, w / 2, 40 + i * 37);
            });
          },
          { clear: 1, key: 'platja-board' + id }
        )
      );
    };
    for (const s of [-1, 1]) {
      board(X + 2.0, s * 1.34, 0xd9a95e, ['CÒCTELS', 'mojito', 'sangria', 'cava', 'vermut', '', 'GELATS'], 1);
      board(X + 2.48, s * 1.36, 0xe3bd7c, ['TAPES', 'braves', 'calamars', 'seitons', 'entrepans', 'amanides', 'paella'], 2);
    }
  }
  for (const s of [-1, 1])
    extra.push(
      k.decal(
        put(k.card(3.4, 0.5), { at: [X - 0.3, y0 + H - 0.3, s * (D / 2 + 0.04)], rot: [0, s < 0 ? Math.PI : 0, 0] }),
        1024,
        150,
        (g, w, h) => {
          g.clearRect(0, 0, w, h);
          g.fillStyle = '#f7f1e4';
          g.font = `italic 700 118px 'Brush Script MT', 'Snell Roundhand', ${k.FONT}`;
          g.textAlign = 'center';
          g.fillText('la guingueta', w / 2, 112);
        },
        { clear: 1, key: 'platja-guingueta' }
      )
    );

  for (const [x, z, s] of [
    [-7.35, -2.7, 1],
    [1.2, -2.85, 0.85],
    [-7.3, 2.75, 0.9],
    [1.2, 2.9, 1.05],
  ]) {
    P.plain.push(
      lathe(
        [
          [0.16, 0],
          [0.27, 0.1],
          [0.29, 0.34],
          [0.24, 0.46],
          [0.25, 0.5],
        ],
        0xe9e4d6,
        far ? 8 : 18,
        x,
        y0,
        z
      )
    );
    P.paint.push(
      lathe(
        [
          [0.292, 0.2],
          [0.294, 0.27],
        ],
        0x3d8a94,
        far ? 8 : 18,
        x,
        y0,
        z
      )
    );
    const L = far ? 7 : 13;
    P.timber.push(rod([x, y0 + 0.4, z], [x + 0.04, y0 + 0.95 * s, z], 0.05, 0x7a6144, 0.04));
    for (let i = 0; i < L; i++) {
      const a = i * 2.4 + x,
        up = 0.35 + 0.55 * hash(i, 4),
        R = (0.75 + 0.3 * hash(i, 8)) * s,
        spine = (t) => [Math.cos(a) * R * t, 0.95 * s + up * Math.sin(t * 1.9) * 0.62 - t * t * 0.32, Math.sin(a) * R * t];
      const N = far ? 4 : 11,
        G = [];
      for (let j = 1; j <= N; j++)
        for (const q of [-1, 1]) {
          const t = j / N,
            b = spine(t * 0.95),
            l = 0.26 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.2)) * s * (far ? 1.7 : 1),
            wd = far ? 0.07 : 0.017,
            dx = -Math.sin(a) * q,
            dz = Math.cos(a) * q,
            fx = Math.cos(a) * 0.6,
            fz = Math.sin(a) * 0.6,
            tip = [b[0] + (dx + fx) * l, b[1] - l * 0.28, b[2] + (dz + fz) * l];
          G.push([[b[0] - Math.cos(a) * wd, b[1], b[2] - Math.sin(a) * wd], [b[0] + Math.cos(a) * wd, b[1], b[2] + Math.sin(a) * wd], tip]);
        }
      const g = new k.THREE.BufferGeometry();
      g.setAttribute('position', new k.THREE.Float32BufferAttribute(G.flat(2), 3));
      g.computeVertexNormals();
      P.leaf.push(k.paint(g, [0x6f8f3e, 0x587a34, 0x82984a][i % 3], x, y0, z));
    }
  }
  return { parts: P, extra };
}
