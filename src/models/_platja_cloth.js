/** size: [across, along] metres; seed; colour(u, v) -> sRGB hex for 0..1 across and along, or null for the part that is tinted. -> { canvas: [...], cloth: [...] } */
export function spread(k, detail, { size: [W, L], seed = 1, colour, round = false }) {
  const { hash, both, skin } = k,
    nx = detail ? 4 : 16,
    nz = detail ? 6 : 34,
    n = (a, b) => {
      const i = Math.floor(a),
        j = Math.floor(b),
        f = a - i,
        g = b - j,
        s = (t) => t * t * (3 - 2 * t),
        h = (p, q) => hash(p + seed * 13, q + seed * 7);
      return (h(i, j) * (1 - s(f)) + h(i + 1, j) * s(f)) * (1 - s(g)) + (h(i, j + 1) * (1 - s(f)) + h(i + 1, j + 1) * s(f)) * s(g);
    };
  const at = (u, v) => {
    let x = (u - 0.5) * W,
      z = (v - 0.5) * L;
    if (round) {
      const a = u * Math.PI * 2,
        r = (v * W) / 2;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
    }
    const edge = round ? v : Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2;
    if (!round) {
      x += (n(v * 4 + 9, 3) - 0.5) * 0.05;
      z += (n(u * 4, 21) - 0.5) * 0.06;
    }
    const fold = Math.max(0, 1 - Math.hypot((u - (seed & 1)) * W, (v - (seed & 2 ? 1 : 0)) * L) / 0.2) * (round ? 0 : 1);
    const wrinkle = Math.max(0, 0.5 - Math.abs((((x * 0.8 + z * 0.6 + n(z * 3, x * 3) * 0.3) * 5) % 1) - 0.5) * 3) * 0.012 * n(x * 2 + 40, z * 2);
    return [x, 0.02 + 0.026 * n(x * 2.6 + 5, z * 2.6 + 5) + wrinkle - 0.012 * edge ** 8 + fold * 0.05, z];
  };
  const out = { canvas: [], cloth: [] },
    rows = round ? (detail ? 3 : 14) : nz,
    cols = round ? (detail ? 12 : 44) : nx,
    cell = new Map();
  for (let i = 0; i < rows; i++) {
    const v0 = i / rows,
      v1 = (i + 1) / rows;
    let from = 0,
      kind = null;
    const flush = (to) => {
      if (to > from) {
        const c = kind;
        const g = both(
          skin(
            [v0, v1].map((v) => Array.from({ length: to - from + 1 }, (_, j) => at((from + j) / cols, v))),
            c ?? 0xffffff
          ),
          0.006
        );
        const key = c === null ? 'canvas' : 'cloth';
        if (!cell.has(key)) cell.set(key, []);
        cell.get(key).push(...g);
      }
    };
    for (let j = 0; j <= cols; j++) {
      const c = j < cols ? colour((j + 0.5) / cols, (v0 + v1) / 2) : undefined;
      if (j === 0) kind = c;
      else if (c !== kind) {
        flush(j);
        from = j;
        kind = c;
      }
    }
  }
  for (const [key, L] of cell) {
    const g = k.merge(L);
    smooth(g);
    out[key].push(g);
  }
  return out;
}
/** Corners at one place share one normal, front and back apart. */
function smooth(g) {
  const P = g.attributes.position.array,
    N = g.attributes.normal.array,
    m = new Map(),
    key = (i) => `${Math.round(P[i] * 400)},${Math.round(P[i + 2] * 400)},${N[i + 1] > 0}`;
  for (let i = 0; i < P.length; i += 3) {
    const k = key(i),
      a = m.get(k) || [0, 0, 0];
    a[0] += N[i];
    a[1] += N[i + 1];
    a[2] += N[i + 2];
    m.set(k, a);
  }
  for (let i = 0; i < P.length; i += 3) {
    const a = m.get(`${Math.round(P[i] * 400)},${Math.round(P[i + 2] * 400)},${N[i + 1] > 0}`),
      l = Math.hypot(...a) || 1;
    N[i] = a[0] / l;
    N[i + 1] = a[1] / l;
    N[i + 2] = a[2] / l;
  }
}
