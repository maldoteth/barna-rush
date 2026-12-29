export const meta = {
  id: 'platja_dutxa',
  name: 'Beach shower',
  kind: 'street',
  about: 'One push, nine seconds of cold water. Soap has been forbidden since the droughts.',
};
export function build(k, detail) {
  const far = detail > 0,
    { box, cyl, rod, tube, hash } = k,
    P = { metal: [], timber: [], plain: [], paint: [], glass: [], matte: [] };
  P.plain.push(box(2.7, 0.1, 2.7, 0x9b968a, 0, 0.05));
  if (far) P.timber.push(box(2.4, 0.05, 2.4, 0x6f5d47, 0, 0.12));
  else
    for (let i = 0; i < 19; i++) {
      const x = -1.17 + i * 0.13,
        d = Math.abs(x) < 0.8;
      P.timber.push(box(0.112, 0.04, 2.42, d ? [0x5b4a38, 0x524232, 0x64523e][i % 3] : [0x857055, 0x7b674e][i % 2], x, 0.125));
    }
  P.metal.push(
    cyl(0.075, 0.08, 2.25, 0xb9bebf, far ? 8 : 20, 0, 1.25),
    k.lathe(
      [
        [0.076, 0],
        [0.08, 0.02],
        [0.05, 0.07],
        [0, 0.085],
      ],
      0xc4c9ca,
      far ? 8 : 20,
      0,
      2.37
    ),
    cyl(0.15, 0.15, 0.02, 0xa3a8a9, far ? 8 : 20, 0, 0.155)
  );
  P.paint.push(cyl(0.0815, 0.0815, 0.22, 0x1b4c9a, far ? 8 : 20, 0, 1.72));
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4,
      c = Math.cos(a),
      s = Math.sin(a),
      high = i % 2 ? 2.2 : 2.12;
    P.metal.push(
      tube(
        [
          [0, high - 0.06, 0],
          [c * 0.18, high + 0.05, s * 0.18],
          [c * 0.42, high + 0.02, s * 0.42],
        ],
        0.016,
        0xb9bebf,
        far ? 4 : 14,
        far ? 4 : 8
      ),
      k.lathe(
        [
          [0.016, 0.05],
          [0.03, 0.03],
          [0.075, 0.0],
          [0.075, -0.012],
          [0, -0.012],
        ],
        0xaeb3b4,
        far ? 8 : 18,
        c * 0.43,
        high - 0.02,
        s * 0.43
      )
    );
    if (far) continue;
    P.metal.push(
      cyl(0.024, 0.024, 0.03, 0xd2d6d6, 14, c * 0.085, 1.12, s * 0.085, 0, -a, Math.PI / 2),
      rod([c * 0.08, 0.42, s * 0.08], [c * 0.2, 0.36, s * 0.2], 0.013, 0xb9bebf),
      cyl(0.02, 0.016, 0.04, 0xb9bebf, 10, c * 0.2, 0.335, s * 0.2)
    );
  }
  if (!far)
    for (let i = 0; i < 26; i++) {
      const a = hash(i, 1) * 6.3,
        r = 0.25 + hash(i, 2) * 0.85;
      P.glass.push(
        k.put(cyl(1, 1, 0.002, 0x2f2b25, 14, 0, 0, 0), {
          at: [Math.cos(a) * r, 0.1462, Math.sin(a) * r],
          scale: [0.03 + 0.05 * hash(i, 3), 1, 0.05 + 0.09 * hash(i, 4)],
        })
      );
    }
  return { parts: P };
}
