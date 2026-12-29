export const meta = { id: 'platja_coses', name: 'Beach bag', kind: 'street', about: 'Keep a hand on it.' };
export const flipflops = (k, x, z, a, c, far) => {
  const S = [];
  for (const s of [-1, 1]) {
    const sole = [];
    for (let i = 0; i < (far ? 8 : 20); i++) {
      const t = (i / (far ? 8 : 20)) * Math.PI * 2,
        y = Math.sin(t) * 0.13,
        w = 0.042 + 0.009 * Math.sin(y * 13);
      sole.push([Math.cos(t) * w, y]);
    }
    S.push(
      ...k.put(
        [
          k.prism(
            sole.map(([p, q]) => [p, q]),
            0,
            0.016,
            c
          ),
        ],
        { at: [s * 0.065, 0, s * 0.025], rot: [0, s * 0.16, 0] }
      )
    );
    if (!far)
      S.push(
        ...k.put(
          [
            k.tube(
              [
                [-0.035, 0.012, 0.035],
                [-0.02, 0.045, -0.02],
                [0, 0.02, -0.07],
                [0.02, 0.045, -0.02],
                [0.035, 0.012, 0.035],
              ],
              0.006,
              0x23262b,
              18,
              6
            ),
          ],
          { at: [s * 0.065, 0, s * 0.025], rot: [0, s * 0.16, 0] }
        )
      );
  }
  return k.put(S, { at: [x, 0.006, z], rot: [0, a, 0] });
};
export const bottle = (k, x, z, h, c, cap, lying) =>
  k.put(
    [
      k.lathe(
        [
          [0.0, 0],
          [h * 0.15, 0.004],
          [h * 0.16, h * 0.62],
          [h * 0.06, h * 0.8],
          [h * 0.06, h * 0.92],
        ],
        c,
        14
      ),
      k.cyl(h * 0.07, h * 0.07, h * 0.08, cap, 12, 0, h * 0.95),
    ],
    lying ? { at: [x, h * 0.16, z], rot: [Math.PI / 2, 0, lying] } : { at: [x, 0, z] }
  );
export function build(k, detail) {
  if (detail)
    return {
      parts: {
        timber: [k.cyl(0.215, 0.17, 0.31, 0xc09a5e, 9, 0, 0.16)],
        canvas: [k.box(0.25, 0.085, 0.15, 0xffffff, 0, 0.31, 0, 0.15, 0.5, 0.2)],
      },
    };
  const { put, both, skin } = k,
    P = { timber: [], matte: [], cloth: [], canvas: [], glass: [], paint: [] },
    n = 30,
    rows = [];
  for (let i = 0; i <= 7; i++) {
    const t = i / 7,
      r = [];
    for (let j = 0; j < n; j++) {
      const a = (-j / n) * Math.PI * 2;
      r.push([
        Math.cos(a) * (0.17 + 0.055 * t) * (1 + 0.03 * Math.sin(a * 3 + t * 4)),
        0.01 + t * 0.3 + 0.012 * Math.sin(a * 2 + 1) * t,
        Math.sin(a) * (0.1 + 0.03 * t),
      ]);
    }
    rows.push(r);
  }
  const bag = [...both(skin(rows, 0xc09a5e, { closeU: true }), 0.006)],
    trim = [];
  for (let i = 0; i < 8; i++)
    trim.push(
      k.skin(
        [0, 1].map((d) => rows[Math.min(7, i)].map(([x, y, z]) => [x * 1.02, y + d * 0.008 - 0.004, z * 1.03])),
        i === 2 || i === 5 ? 0x2f5f74 : 0xa67f46,
        { closeU: true }
      )
    );
  for (const s of [-1, 1])
    trim.push(
      k.tube(
        [
          [-0.1, 0.29, s * 0.12],
          [-0.08, 0.47, s * 0.1],
          [0, 0.54, s * 0.08],
          [0.08, 0.47, s * 0.1],
          [0.1, 0.29, s * 0.12],
        ],
        0.009,
        0x7a4f2a,
        20,
        7
      )
    );
  P.timber.push(...put([...bag, ...trim], { rot: [0.1, 0.4, 0.05] }));
  P.canvas.push(...put([k.rbox(0.27, 0.12, 0.15, 0.05, 0xffffff)], { at: [0, 0.31, 0], rot: [0.15, 0.5, 0.2] }));
  P.matte.push(...flipflops(k, 0.42, 0.12, 0.5, 0x3a7f96, false));
  {
    P.paint.push(...bottle(k, -0.34, 0.1, 0.19, 0xe8862a, 0xf6f2e8, 0.7));
    P.glass.push(...bottle(k, 0.24, -0.18, 0.23, 0xa9c4cc, 0x2f6fb0));
    P.matte.push(
      ...put([k.box(0.13, 0.022, 0.2, 0xe9e4d6), k.box(0.134, 0.003, 0.205, 0xb23a3a, 0, 0.0125)], { at: [-0.3, 0.02, -0.16], rot: [0, 0.7, 0] })
    );
  }
  return { parts: P };
}
