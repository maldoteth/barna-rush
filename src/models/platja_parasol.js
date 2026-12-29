export const meta = {
  id: 'platja_parasol',
  name: 'Beach parasol',
  kind: 'street',
  about: 'Its foot is a heap of sand, which is why it lies in the sea on windy days.',
};
export function build(k, detail) {
  const far = detail > 0,
    P = { metal: [], canvas: [], timber: [], matte: [], cloth: [] },
    { rod, both, skin, lathe } = k,
    R = 1.32,
    H = 2.28,
    n = 8,
    seg = far ? 2 : 5,
    rad = far ? 2 : 6;
  P.timber.push(rod([0, 0, 0], [0, H + 0.06, 0], 0.02, 0xcdb58c, 0.018));
  P.matte.push(k.ball(0.03, 0xe9e2d0, 0, H + 0.1));
  if (!far)
    P.matte.push(
      lathe(
        [
          [0.36, 0],
          [0.24, 0.06],
          [0.1, 0.13],
          [0.02, 0.15],
        ],
        0xc9b38e,
        16
      )
    );
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2,
      a1 = ((i + 1) / n) * Math.PI * 2,
      rows = [],
      hem = [];
    for (let r = 0; r <= rad; r++) {
      const t = r / rad,
        row = [];
      for (let j = 0; j <= seg; j++) {
        const u = j / seg,
          a = a0 + (a1 - a0) * u,
          slack = Math.sin(Math.PI * u),
          d = R * t * (1 - 0.035 * slack),
          y = H - 0.52 * t ** 1.25 - 0.06 * slack * t;
        row.push([Math.cos(a) * d, y, -Math.sin(a) * d]);
        if (r === rad) hem.push([Math.cos(a) * d, y, -Math.sin(a) * d]);
      }
      rows.push(row);
    }
    P.canvas.push(...both(skin(rows, 0xffffff)));
    P.canvas.push(...both(skin([hem, hem.map(([x, y, z], j) => [x * 1.01, y - 0.13 - 0.025 * Math.sin(j * 2.5 + i), z * 1.01])], 0xf6f3ea)));
    if (!far)
      P.timber.push(
        rod([0, H - 0.04, 0], [Math.cos(a0) * R * 0.98, H - 0.545, -Math.sin(a0) * R * 0.98], 0.008, 0xbfa678),
        rod([0, H - 0.62, 0], [Math.cos(a0) * R * 0.5, H - 0.29, -Math.sin(a0) * R * 0.5], 0.007, 0xbfa678)
      );
  }
  if (!far) P.matte.push(k.cyl(0.035, 0.035, 0.07, 0xe3ddcd, 12, 0, H - 0.62));
  return { parts: P };
}
