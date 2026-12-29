// Shapes leave the computer's memory once they are on the graphics card (src/lean.js). What a pigeon can fly into must stay: the points alone, in six bytes each.
/** Points and corners of a shape, small; null for what is not solid or not plain. */
export function keep(g) {
  const a = g.attributes.position, p = a?.array; if (!p || a.isInterleavedBufferAttribute || !(p instanceof Float32Array) || a.itemSize !== 3 || a.count < 3 || g.attributes.aG || g.attributes.aP) return null; if (!g.boundingBox) g.computeBoundingBox(); const { min, max } = g.boundingBox, n = a.count * 3, q = new Uint16Array(n), at = [min.x, min.y, min.z], k = [max.x - min.x, max.y - min.y, max.z - min.z].map(v => v / 65535 || 1e-9);
  const [x0, y0, z0] = at, kx = 1 / k[0], ky = 1 / k[1], kz = 1 / k[2]; for (let i = 0; i < n; i += 3) { q[i] = (p[i] - x0) * kx + .5; q[i + 1] = (p[i + 1] - y0) * ky + .5; q[i + 2] = (p[i + 2] - z0) * kz + .5; } return { q, at, k, step: 3, ix: g.index?.array || null };
}
/** Plain triangles, nine numbers each, out of kept points; moved by a matrix (or not). range: { v0, vn } picks a run of points. Takes a breath every few thousand. */
export function* triangles({ q, at = [0, 0, 0], k = [1, 1, 1], step, ix }, m, range) {
  const from = range?.v0 || 0, n = range ? range.vn : ix ? ix.length : q.length / step, T = new Float32Array(n * 3), e = m?.elements; for (let i = 0; i < n; i++) { const o = (range ? from + i : ix ? ix[i] : i) * step, x = at[0] + q[o] * k[0], y = at[1] + q[o + 1] * k[1], z = at[2] + q[o + 2] * k[2]; if (e) { T[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; T[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; T[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; } else { T[i * 3] = x; T[i * 3 + 1] = y; T[i * 3 + 2] = z; } if (i % 24000 === 23999) yield; } return T;
}
