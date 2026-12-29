export const meta = {
  id: 'platja_ombrella',
  name: 'Beach umbrella',
  kind: 'street',
  about: 'Ten euros at the bazaar in August. It lasts until September.',
};
export function build(k, detail) {
  const far = detail > 0,
    P = { metal: [], canvas: [], cloth: [], matte: [] },
    { rod, both, skin, lathe, put } = k,
    R = 0.98,
    H = 1.86,
    n = 8,
    seg = far ? 2 : 4,
    rad = far ? 2 : 6,
    T = { canvas: [], cloth: [] };
  const M = [rod([0, 0, 0], [0, 1.0, 0], 0.014, 0xe4e6e6, 0.014), rod([0, 0.96, 0], [0, H + 0.05, 0], 0.011, 0xd4d8d8, 0.011)];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2,
      a1 = ((i + 1) / n) * Math.PI * 2,
      rows = [];
    for (let r = 0; r <= rad; r++) {
      const t = r / rad,
        row = [];
      for (let j = 0; j <= seg; j++) {
        const u = j / seg,
          a = a0 + (a1 - a0) * u,
          slack = Math.sin(Math.PI * u),
          d = ((R * Math.sin(t * 1.12)) / Math.sin(1.12)) * (1 - 0.05 * slack * t);
        row.push([Math.cos(a) * d, H - (0.42 * (1 - Math.cos(t * 1.12))) / (1 - Math.cos(1.12)) - 0.035 * slack * t, -Math.sin(a) * d]);
      }
      rows.push(row);
    }
    T[i & 1 ? 'cloth' : 'canvas'].push(...both(skin(rows, i & 1 ? 0xf3f0e6 : 0xffffff)));
    if (!far) M.push(rod([0, H - 0.36, 0], [Math.cos(a0) * R * 0.55, H - 0.14, -Math.sin(a0) * R * 0.55], 0.004, 0xc9cdcd, 0.004, 5));
  }
  const lean = { rot: [0.16, 0, 0.1] };
  P.metal.push(...put(M, lean));
  for (const s in T) P[s].push(...put(T[s], lean));
  if (!far) {
    P.matte.push(
      lathe(
        [
          [0.2, 0],
          [0.12, 0.04],
          [0.02, 0.07],
        ],
        0xc9b38e,
        14
      )
    );
    P.matte.push(...put([k.ball(0.016, 0xf0ede4, 0, H + 0.06)], lean));
  }
  return { parts: P };
}
