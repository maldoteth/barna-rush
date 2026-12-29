import { clump } from './_norrsken_leaves.js';

/** What stands before Hotel W, in metres from meta.at, x east and z south. The turning place lies between the hotel and Norrsken House, the marble columns at the foot of the wide steps. */
const ORIGIN = [1630, 2110],
  local = L => L.map(([x, z]) => [x - ORIGIN[0], z - ORIGIN[1]]),
  COLUMNS = local([
    [1666.4, 2143.6],
    [1668.5, 2144.4],
    [1670.6, 2145.2],
    [1672.7, 2146],
  ]),
  HIGH = 9.4,
  THICK = 0.92,
  /** The two kerbed islands of the turning place, each a chain of points round it. */
  ISLANDS = [
    local([[1567.6, 2047.8], [1573.6, 2047.6], [1577.6, 2049.6], [1579.4, 2053.4], [1578.4, 2057.6], [1575.4, 2059.8], [1569.4, 2059.6]]),
    local([[1583.6, 2050.4], [1588.6, 2051.6], [1592.6, 2054.4], [1594, 2058], [1592.4, 2061.4], [1588.8, 2062.4], [1582.8, 2061.4], [1581.6, 2058.4], [1583.2, 2054.6]]),
  ],
  PLANTERS = local([[1573, 2050.4], [1586.2, 2054], [1591, 2057.4], [1573.4, 2057.4]]),
  SIGN = local([[1569.6, 2053.4]])[0],
  VALET = local([[1610, 2064.4]])[0],
  /** Rows of bollards round the turning place. */
  BOLLARDS = [local([[1597, 2071.6], [1614.6, 2061.6]]), local([[1614.6, 2061.6], [1617.6, 2050.6]]), local([[1617.6, 2050.6], [1583, 2045.4]])];
const square = ([x, z], r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];

export const meta = {
  id: 'placa_rosa_dels_vents',
  name: 'Les quatre barres',
  about: 'Ricard Bofill set the four bars of the Catalan flag before his hotel: marble pillars, each with a twist at another height.',
  kind: 'landmark',
  at: [41.36800143, 2.18948805],
  covers: [],
  solid: [...COLUMNS.map(p => square(p, 0.55)), ...PLANTERS.map(p => square(p, 0.8)), square(SIGN, 1.1), square(VALET, 0.5)],
};

export function build(k, detail) {
  const { THREE, box, cyl, prism, put, hash, paint } = k,
    far = detail > 0,
    Y = 0.12,
    parts = { stone: [], plain: [], matte: [], paint: [], metal: [], cloth: [], glow: [] };
  const twisted = ([x, z], turnAt, seed) => {
    const rows = far ? 14 : 46,
      P = [],
      corner = (j, i) => {
        const y = (HIGH * i) / rows,
          t = Math.min(1, Math.max(0, (y - turnAt) / 1.75 + 0.5)),
          a = 0.35 + (t * t * (3 - 2 * t) * Math.PI) / 2 + (j * Math.PI) / 2,
          r = (THICK / Math.SQRT2) * (1 - 0.1 * Math.sin(Math.PI * t));
        return [x + Math.cos(a) * r, Y + y, z + Math.sin(a) * r];
      };
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < 4; j++) {
        const [a, b, c, d] = [corner(j, i), corner(j + 1, i), corner(j + 1, i + 1), corner(j, i + 1)];
        P.push(...a, ...c, ...b, ...a, ...d, ...c);
      }
    for (const j of [1, 2]) P.push(...corner(0, rows), ...corner(j + 1, rows), ...corner(j, rows));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    paint(g, 0xdedcd5);
    const rust = new THREE.Color(0x9c5a2c),
      joint = new THREE.Color(0x8f8d86);
    return k.shade(g, (px, py, pz, c) => {
      const y = py - Y;
      if (Math.abs((y + seed * 0.4) % 1.88) < 0.03) c.lerp(joint, 0.55);
      const stain = Math.exp(-(((y - turnAt + 0.8) / 0.35) ** 2)) * (hash(seed, Math.round(px * 3)) > 0.55 ? 0.5 : 0);
      c.lerp(rust, stain);
    });
  };
  COLUMNS.forEach((p, i) => {
    parts.plain.push(twisted(p, [7.2, 5.4, 3.6, 1.8][i], i + 1));
    parts.glow.push(cyl(0.09, 0.09, 0.02, 0xffe6c0, 8, p[0] + 0.1, Y + 0.02, p[1] + 1));
  });
  for (const L of ISLANDS) parts.stone.push(prism(L, 0, 0.26, 0xb9b4a8));
  PLANTERS.forEach(([x, z], i) => {
    parts.paint.push(box(1.35, 0.95, 1.35, 0xf1f1ee, x, 0.26 + 0.475, z));
    parts.matte.push(box(1.2, 0.02, 1.2, 0x3a2c20, x, 1.215, z), cyl(0.1, 0.14, 0.55, 0x6d5a45, far ? 5 : 9, x, 1.45, z), clump(k, [x, 1.35, z], 0.95, 1.15, far ? 26 : 150, far ? 0.6 : 0.24, [0x55703a, 0x6d8647, 0x456030]));
    if (!far) for (let j = 0; j < 11; j++) {
      const a = (j / 11) * Math.PI * 2 + i;
      parts.matte.push(put(box(0.1, 0.02, 1.15, 0x5e7a3e, 0, 0, 0.55), { rot: [-0.5 + hash(i, j) * 0.7, a, 0], at: [x, 1.8, z] }));
    }
  });
  {
    const [x, z] = SIGN;
    parts.paint.push(box(1.9, 1.7, 1.9, 0x9fd4cf, x, 0.26 + 0.95, z));
    parts.matte.push(box(1.7, 0.2, 1.7, 0x2a2c2d, x, 0.34, z));
  }
  {
    const [x, z] = VALET;
    parts.cloth.push(k.spire(1.55, 2.45, 3, 0xf4f3ef, 4, 0.04), box(3.1, 0.22, 3.1, 0xf4f3ef, 0, 2.4, 0));
    put(parts.cloth, { at: [x, Y, z] });
    parts.metal.push(cyl(0.04, 0.04, 2.9, 0xc9ccca, 8, x, Y + 1.45, z), cyl(0.45, 0.45, 0.08, 0xd8d9d6, 16, x, Y + 0.04, z));
    parts.matte.push(box(0.9, 1.1, 0.6, 0x4a3b30, x + 1.3, Y + 0.55, z + 0.4), box(1, 0.05, 0.7, 0x2c2a28, x + 1.3, Y + 1.12, z + 0.4));
    if (!far) for (const u of [2.6, 3.9]) {
      parts.metal.push(box(1.05, 0.06, 0.6, 0xbfa35c, x + u, Y + 0.2, z - 0.3), k.tube([[x + u - 0.5, Y + 0.2, z - 0.3], [x + u - 0.5, Y + 1.5, z - 0.3], [x + u, Y + 1.8, z - 0.3], [x + u + 0.5, Y + 1.5, z - 0.3], [x + u + 0.5, Y + 0.2, z - 0.3]], 0.022, 0xcdb066, 18, 6));
    }
  }
  for (const [a, b] of BOLLARDS) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.round(l / 1.9);
    for (let i = 0; i < n; i++) parts.metal.push(cyl(0.05, 0.05, 0.92, 0x2b2d2e, far ? 5 : 10, a[0] + ((b[0] - a[0]) * i) / n, Y + 0.46, a[1] + ((b[1] - a[1]) * i) / n));
  }
  const letters = [0, 1, 2, 3].map(i =>
      k.decal(put(k.card(1.5, 1.3), { rot: [0, (i * Math.PI) / 2, 0], at: [SIGN[0] + Math.sin((i * Math.PI) / 2) * 0.955, 1.25, SIGN[1] + Math.cos((i * Math.PI) / 2) * 0.955] }), 192, 168, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.fillStyle = '#16181a';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '700 150px Helvetica, Arial, sans-serif';
        c.fillText('W', w / 2, h * 0.54);
      }, { clear: 1, key: 'rosa-w' })
    ),
    merged = { geo: k.merge(letters.map(l => l.geo)), mat: letters[0].mat };
  return { parts, extra: [merged] };
}
