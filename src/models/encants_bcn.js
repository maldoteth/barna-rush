// Mercat dels Encants (b720, 2013): the old flea market under a canopy of folded strips 25 m up, mirrored on the underside, on slender posts.
// Frame: u runs south-east along the Carrer dels Castillejos side, v north-east; the fourth side follows the tram.
const S2 = Math.SQRT1_2, xz = (u, v) => [+(S2 * (u + v)).toFixed(2), +(S2 * (u - v)).toFixed(2)], U0 = -43.6, U1 = 92.7, V0 = -78.6, vMax = u => u < -20.9 ? 36.3 : 36.3 - 1.006 * (u + 20.9);
const PLOT = [[U0, V0], [U1, V0], [-20.9, 36.3], [U0, 36.3]].map(p => xz(...p));

/** The canopy's folded strips; hash: the city's own dice. For each strip its two edges A and B, and its triangles seen from below. */
const N = 8, DU = (U1 - U0) / N, RIBBON = hash => Array.from({ length: N }, (_, s) => {
  const a = U0 + s * DU + .25, b = a + DU - .5, ta = Math.max(V0 + 2, vMax(a)), tb = Math.max(V0 + 2, vMax(b)), m = Math.max(2, Math.round((ta - V0) / 19)), base = 17.5 + [1.5, 4.2, .5, 5.2, 2, 4.8, 1, 3][s], Q = (u, v, y) => { const [x, z] = xz(u, v); return [x, y, z]; };
  const h = (i, e) => base + (hash(s * 5 + i, e + 3) - .5) * 9.5 + (i === 0 ? 1.5 : 0) + (i === m ? 3.2 : 0), A = [], B = [], T = []; for (let i = 0; i <= m; i++) { const t = i / m; A.push(Q(a, V0 + (ta - V0) * t, h(i, 0))); B.push(Q(b, V0 + (tb - V0) * t, h(i, 1))); }
  const e = p => [p[0] - A[0][0], p[2] - A[0][2]], [bx, bz] = e(B[0]), [ax, az] = e(A[1]), down = bz * ax - bx * az < 0;
  for (let i = 0; i < m; i++) { const [p, q, r, t] = [A[i], B[i], B[i + 1], A[i + 1]], F = (i + s) % 2 ? [[p, q, r], [p, r, t]] : [[p, q, t], [q, r, t]]; for (const f of F) T.push(down ? f : [f[0], f[2], f[1]]); }
  return { A, B, m, T };
});
/** All triangles of the canopy from below, for the film's true mirror (src/film/props.js). */
export const soffits = hash => RIBBON(hash).flatMap(r => r.T);

export const meta = {
  id: 'encants_bcn', name: 'Mercat dels Encants',
  about: "The mirrored roof hangs 25 metres above the stalls: from the street you can watch the flea market in it, upside down.",
  kind: 'landmark', at: [41.4013, 2.1866], covers: [PLOT],
};

export function build(k, detail) {
  const { THREE, paint, box, cyl, hash, put, prism } = k, far = detail > 0, P = { metal: [], plain: [], paint: [], glow: [], cloth: [], timber: [] }, n = 8, du = (U1 - U0) / n;
  const tri = (T, hex) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(T.length / 3 * 2), 2)); g.computeVertexNormals(); return paint(g, hex); };
  const Q = (u, v, y) => { const [x, z] = xz(u, v); return [x, y, z]; }, GOLD = [0x8c7447, 0x6b5633, 0xa88d58, 0x40341f, 0xc2ab7c];
  // each strip is a ribbon of big triangles; neighbours fold differently, so sky shows between them
  const strips = RIBBON(hash);
  for (let s = 0; s < n; s++) {
    const { A, B, m, T } = strips[s];
    const up = p => [p[0], p[1] + .55, p[2]], face = (p, q, r, i) => { soffit(p, q, r, i * 31 + s * 7); const [x, y, z] = [up(p), up(r), up(q)]; P.metal.push(tri([...x, ...y, ...z], 0x9b9f9e)); };
    // the mirror shows the market in pieces: gold sheet, broken by dark and bright patches
    const soffit = (p, q, r, id) => { const n = far ? 3 : 9, at = (a, b) => p.map((v, c) => v + (q[c] - v) * a / n + (r[c] - v) * b / n), T = [[], [], [], [], []]; for (let a = 0; a < n; a++) for (let b = 0; b < n - a; b++) { const f = h => T[Math.min(4, Math.floor(h * 5))]; f(hash(id + a, b)).push(...at(a, b), ...at(a + 1, b), ...at(a, b + 1)); if (b < n - a - 1) f(hash(id + a, b + 50)).push(...at(a + 1, b), ...at(a + 1, b + 1), ...at(a, b + 1)); } T.forEach((t, c) => t.length && P.paint.push(tri(t, GOLD[c]))); };
    T.forEach((f, i) => face(...f, i));
    const rim = [...A, ...B.slice().reverse()]; for (let i = 0; i < rim.length; i++) { const p = rim[i], q = rim[(i + 1) % rim.length]; for (const [c, d] of [[p, q], [q, p]]) P.metal.push(tri([...c, ...d, ...up(d), ...c, ...up(d), ...up(c)], 0x74797a)); }
    // posts under the folds
    for (let i = 0; i <= m; i++) for (const [p, e] of [[A[i], 1.2], [B[i], -1.2]]) { if (s % 2 && i % 2) continue; P.metal.push(cyl(.17, .2, p[1] + .1, 0x4f5455, far ? 5 : 10, p[0] + S2 * e, p[1] / 2, p[2] + S2 * e)); }
  }
  // the market: a floor in the plaza, rows of stalls with shutters up, an upper gallery at the back
  const at = (g, u, v, y = 0, r = Math.PI / 4) => { const [x, z] = xz(u, v); return put([g].flat(), { at: [x, y, z], rot: [0, -r, 0] }); };
  P.plain.push(prism([[U0 + 1, V0 + 1], [U1 - 3, V0 + 1], [-20.9, 34.5], [U0 + 1, 34.5]].map(p => xz(...p)), .02, .15, 0x8c8a85));
  const CLOTH = [0x8f3a34, 0x2f4f6b, 0xb99a5b, 0x5a6b4a, 0x77706a, 0xc7c0b2, 0x3a3a44, 0x9c6b3c];
  let id = 0; for (let v = V0 + 7; v < 32; v += 11.5) for (let u = U0 + 6; u < U1 - 6; u += 4.4) { if (v > vMax(u + 4) - 5 || (Math.round((u - U0) / 4.4) % 7 === 6)) continue; id++; const back = hash(id, 1) > .42;
    if (far) { if (back) P.metal.push(...at(box(4.2, 3, 2.6, 0x8d9192, 0, 1.6, 0), u, v)); continue; }
    if (back) { P.metal.push(...at([box(4.2, 2.9, .12, 0x8d9192, 0, 1.6, 1.3), box(.12, 2.9, 2.6, 0x8d9192, -2.1, 1.6, 0), box(4.36, .14, 3.3, 0xa3a7a7, 0, 3.1, -.3)], u, v)); P.glow.push(...at(box(1.3, .05, .1, 0xfff1d6, 0, 2.95, -.6), u, v)); }
    P.timber.push(...at([box(3.5, .08, 1.2, 0x8b6b45, 0, .95, -.9), box(3.4, .8, 1.06, 0x5d5146, 0, .55, -.9)], u, v)); for (let j = 0; j < 6; j++) { const c = CLOTH[Math.floor(hash(id, j + 5) * 8)], w = .28 + hash(id, j + 20) * .4, y = .12 + hash(id, j + 30) * .4; P.cloth.push(...at(box(w, y, .3 + hash(id, j + 9) * .5, c, -1.45 + j * .57, 1 + y / 2, -.9 + (hash(id, j) - .5) * .5), u, v)); if (back && j < 5) P.cloth.push(...at(box(.5, .9 + hash(id, j + 50) * .5, .1, CLOTH[Math.floor(hash(id, j + 60) * 8)], -1.5 + j * .75, 2.05, 1.12), u, v)); } }
  for (const [u, v, l, r] of [[U0 + 20, 34.6, 40, 0], [U0 + .9, -22, 108, 1]]) P.metal.push(...at(box(l, 1.1, .1, 0x6f7475, 0, .75, 0), u, v, 0, Math.PI / 4 - r * Math.PI / 2));
  return { parts: P };
}
