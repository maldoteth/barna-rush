export const meta = {
  id: 'platja_torre',
  name: 'Lifeguard tower',
  kind: 'street',
  about: 'In August twenty-one of these look out over the water, each with its flag: green, yellow or red.',
};
const WHITE = 0xe9ebe8,
  ORANGE = 0xd9521f,
  STEEL = 0xb4b9ba;
export function build(k, detail) {
  const { box, rod, plate, put } = k,
    far = detail > 0,
    P = { paint: [], metal: [], glass: [], cloth: [], matte: [], timber: [] },
    extra = [],
    Y = 1.75;
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      P.paint.push(rod([x * 1.75, 0, z * 1.6], [x * 1.25, Y, z * 1.2], 0.05, WHITE, 0.05, far ? 5 : 10));
      P.paint.push(box(0.3, 0.03, 0.3, WHITE, x * 1.75, 0.015, z * 1.6));
    }
  for (const [a, b] of [
    [
      [-1.68, 0.28, -1.55],
      [1.3, 1.6, -1.25],
    ],
    [
      [1.68, 0.28, -1.55],
      [-1.3, 1.6, -1.25],
    ],
    [
      [-1.68, 0.28, 1.55],
      [1.3, 1.6, 1.25],
    ],
    [
      [-1.68, 0.28, -1.55],
      [-1.3, 1.6, 1.25],
    ],
    [
      [1.68, 0.28, 1.55],
      [1.3, 1.6, -1.25],
    ],
  ])
    P.paint.push(rod(a, b, 0.02, WHITE, 0.02, far ? 4 : 7));

  const S = [
    [-1.75, -1.35],
    [-1.45, -1.65],
    [1.45, -1.65],
    [1.75, -1.35],
    [1.75, 1.35],
    [1.45, 1.65],
    [-1.45, 1.65],
    [-1.75, 1.35],
  ];
  P.paint.push(
    k.prism(S, Y - 0.42, Y, ORANGE),
    k.prism(
      S.map((q) => q.map((v) => v * 1.015)),
      Y,
      Y + 0.035,
      WHITE
    )
  );
  P.matte.push(
    k.prism(
      S.map((q) => q.map((v) => v * 0.97)),
      Y + 0.035,
      Y + 0.05,
      0x6f7472
    )
  );
  const word = (x, z, a, w) =>
    extra.push(
      k.decal(
        put(k.card(w, 0.34), { at: [x, Y - 0.21, z], rot: [0, a, 0] }),
        1024,
        130,
        (g, W, H) => {
          g.fillStyle = '#d9521f';
          g.fillRect(0, 0, W, H);
          g.save();
          g.translate(120, H / 2);
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(0, 0, 54, 0, 7);
          g.fill();
          g.fillStyle = '#1b4c9a';
          for (let i = 0; i < 3; i++) {
            g.rotate(Math.PI / 3);
            g.fillRect(-13, -44, 26, 88);
          }
          g.restore();
          g.fillStyle = '#fff';
          g.font = `800 100px ${k.FONT}`;
          g.textBaseline = 'middle';
          g.letterSpacing = '6px';
          g.fillText('SALVAMENT', 200, H / 2 + 6);
        },
        { key: 'platja-salvament' }
      )
    );
  word(0, 1.662, 0, 2.7);
  word(0, -1.662, Math.PI, 2.7);
  word(1.762, 0, Math.PI / 2, 2.5);
  word(-1.762, 0, -Math.PI / 2, 2.5);

  const cw = 1.95,
    cd = 1.75,
    z0 = 0.55,
    h = 2.05,
    y = Y + 0.05,
    side = [
      [-cd / 2, 0],
      [cd / 2, 0],
      [cd / 2, h * 0.96],
      [-cd / 2 - 0.16, h],
    ],
    hole = [
      [-cd / 2 + 0.02, 0.95],
      [cd / 2 - 0.35, 0.95],
      [cd / 2 - 0.35, 1.72],
      [-cd / 2 - 0.02, 1.78],
    ];
  for (const s of [-1, 1]) {
    P.paint.push(...put([plate(side, 0.06, WHITE, [hole], 0.012)], { at: [(s * cw) / 2, y, z0], rot: [0, -Math.PI / 2, 0] }));
    P.glass.push(
      ...put(
        [
          plate(
            hole.map(([a, b]) => [a * 0.99, b]),
            0.02,
            0x26343c
          ),
        ],
        { at: [(s * cw) / 2, y, z0], rot: [0, -Math.PI / 2, 0] }
      )
    );
  }
  P.paint.push(
    box(cw, h * 0.97, 0.06, WHITE, 0, y + h * 0.485, z0 + cd / 2),
    box(0.62, 0.95, 0.06, WHITE, -0.66, y + 0.475, z0 - cd / 2),
    box(0.62, 0.95, 0.06, WHITE, 0.66, y + 0.475, z0 - cd / 2),
    box(cw, 0.24, 0.06, WHITE, 0, y + h - 0.12, z0 - cd / 2 - 0.14)
  );
  P.glass.push(
    box(0.6, 0.86, 0.03, 0x26343c, -0.66, y + 1.4, z0 - cd / 2 - 0.08, 0.08),
    box(0.6, 0.86, 0.03, 0x26343c, 0.66, y + 1.4, z0 - cd / 2 - 0.08, 0.08)
  );
  P.matte.push(box(cw - 0.1, 0.03, cd - 0.1, 0xc9cbc6, 0, y + 0.02, z0), box(0.5, 0.5, 0.5, 0x31373a, 0.5, y + 0.27, z0 + 0.4));
  P.paint.push(...put([k.rbox(3.1, 2.9, 0.09, 0.12, WHITE, 0, 0, 0, Math.PI / 2)], { at: [0, y + h + 0.1, z0 - 0.35], rot: [0.1, 0, 0] }));
  if (!far) P.paint.push(...put([box(3.0, 0.05, 0.5, 0xdfe2df, 0, 0, 0)], { at: [0, y + h + 0.12, z0 - 1.98], rot: [-0.32, 0, 0] }));

  const rail = (a, b) => {
    for (const r of [0.5, 1]) P.metal.push(rod([a[0], y + r, a[1]], [b[0], y + r, b[1]], 0.02, STEEL, 0.02, far ? 5 : 9));
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.1));
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n,
        z = a[1] + ((b[1] - a[1]) * i) / n;
      P.metal.push(rod([x, y, z], [x, y + 1, z], 0.02, STEEL, 0.02, far ? 5 : 9));
    }
  };
  rail([-1.65, -1.5], [-0.5, -1.5]);
  rail([0.5, -1.5], [1.65, -1.5]);
  rail([1.65, -1.5], [1.65, 1.5]);
  rail([-1.65, 1.5], [-1.65, -1.5]);
  for (let i = 0; i < 8; i++) P.metal.push(box(0.92, 0.035, 0.24, 0xa9aeae, 0, Y - 0.1 - i * 0.215, -1.78 - i * 0.235));
  for (const s of [-1, 1]) {
    P.paint.push(rod([s * 0.48, Y - 0.06, -1.62], [s * 0.48, 0.02, -3.62], 0.035, WHITE, 0.035, far ? 5 : 8));
    P.metal.push(
      rod([s * 0.5, Y + 1.04, -1.5], [s * 0.5, 0.95, -3.55], 0.02, STEEL, 0.02, far ? 5 : 8),
      rod([s * 0.5, 0.95, -3.55], [s * 0.5, 0.05, -3.6], 0.02, STEEL, 0.02, far ? 5 : 8)
    );
  }

  P.metal.push(rod([-1.5, y, 1.45], [-1.5, y + 3.4, 1.45], 0.022, STEEL, 0.016));
  const F = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10,
      wv = Math.sin(t * 6 + 0.5) * 0.07 * t;
    F.push([
      [-1.48 + t * 0.95, y + 3.35 - t * 0.3, 1.45 + wv],
      [-1.48 + t * 0.95, y + 2.75 + t * 0.27, 1.45 + wv * 1.2],
    ]);
  }
  P.cloth.push(...k.both(k.skin(F, 0x1f8a4c)));
  if (!far) {
    P.matte.push(
      ...put([k.rbox(0.16, 0.95, 0.09, 0.05, 0xd8321f)], { at: [1.7, y + 0.55, -0.4], rot: [0, Math.PI / 2, 0.1] }),
      k.torus(0.24, 0.055, 0xe5e2da, -1.72, y + 0.55, -0.3, 0, Math.PI / 2)
    );
    for (const a of [0, 1, 2, 3]) P.matte.push(k.torus(0.24, 0.058, 0xd9521f, -1.72, y + 0.55, -0.3, 0, Math.PI / 2).clone());
    P.matte.length -= 4;
  }
  return { parts: P, extra };
}
