// The bench-lamp of Passeig de Gràcia, Pere Falqués, 1906: a double bench of white broken tiles that rises to a saddle in the middle, and out of it a tree of wrought iron
// whose long arm holds a lantern over the road (-z), with the arms of the city and a crown at the top. 3.9 m long, 5.7 m tall.
export const meta = {
  id: 'banc_fanal', name: 'Bench-lamp of Passeig de Gràcia', kind: 'street',
  about: 'Not by Gaudí, whatever the guide says: the municipal architect Pere Falqués drew these bench-lamps in 1906.',
  // tall is given as 1.9 on purpose: taller things keep 95 m away from the sights, and these belong right in front of them. `named` and `regular` need the change to placing.js in the report.
  place: { order: 8, at: 'kerb', every: 42, chance: 1, named: /^Passeig de Gr[àa]cia$/, regular: true, districts: { passeig: 1 }, streets: ['main', 'high', 'side'], size: [3.95, 1.1], tall: 1.9, out: 1.15, walk: 1.8, clear: .3, apart: 28, solid: .5, near: 34, far: 260, maxNear: 8, maxFar: 40, max: 40, farShadow: true },
};
const IRON = 0x24292a, EDGE = 0x343b3b, GOLD = 0xb08a3c, FROST = 0xf4e6c6, HALF = 1.95;

/** White shards laid in grey cement; repeats every tile. */
function shards(c, w, h, k) {
  c.fillStyle = '#8f8b81'; c.fillRect(0, 0, w, h); const n = 11, H = k.hash, p = (i, j) => { const a = (i + n) % n, b = (j + n) % n; return [(i + .5 + (H(a, b) - .5) * .8) * w / n, (j + .5 + (H(b, a + 50) - .5) * .8) * h / n]; };
  for (let i = -1; i <= n; i++) for (let j = -1; j <= n; j++) { const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], a = (i + n) % n, b = (j + n) % n, two = H(a + 7, b + 3) > .5, sets = two ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]; (H(a + 1, b + 9) > .55 ? [q] : sets).forEach((P, t) => { const cx = P.reduce((s, v) => s + v[0], 0) / P.length, cy = P.reduce((s, v) => s + v[1], 0) / P.length, v = 214 + Math.floor(H(a * 2 + t, b + 21) * 34), warm = H(a + t, b + 31) * 12; c.fillStyle = `rgb(${v},${v - warm * .4},${v - warm})`; c.beginPath(); P.forEach(([x, y], i) => { const l = Math.hypot(x - cx, y - cy) || 1, s = 1 - 2.6 / l; i ? c.lineTo(cx + (x - cx) * s, cy + (y - cy) * s) : c.moveTo(cx + (x - cx) * s, cy + (y - cy) * s); }); c.fill(); if (H(a + 3, b + 41 + t) > .84) { c.strokeStyle = 'rgba(120,112,98,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(...P[0]); c.lineTo(cx, cy); c.lineTo(...P[2]); c.stroke(); } }); }
}

export function build(k, detail) {
  const far = !!detail, { THREE, put, box, tube, lathe } = k, Q = Math.PI / 2, paint = [], glow = [], gold = [], plain = [], S = 1.1;
  // ---- the bench: one cross-section, swept from end to end; the back climbs towards the middle
  const rows = [], uvs = [], N = far ? 9 : 34; for (let i = 0; i <= N; i++) {
    const x = -HALF + i / N * HALF * 2, t = Math.abs(x) / HALF, end = Math.sqrt(Math.max(0, 1 - Math.max(0, (t - .86) / .14) ** 2)), up = Math.exp(-((x / .42) ** 2)), d = .5 - .07 * t * t, slim = .62 + .38 * end, back = .47 + (.2 + .5 * up) * Math.max(.6, end) * (1 - .35 * t), b = .06 + .16 * up, seat = .45 - .02 * (1 - end);
    const half = far ? [[d - .06, 0], [d, seat - .03], [b + .06, seat - .01], [b, back]] : [[d - .1, 0], [d - .085, .12], [d - .075, .3], [d - .02, seat - .085], [d, seat - .04], [d - .025, seat], [d - .1, seat + .004], [b + .15, seat - .012], [b + .085, seat + .015], [b + .05, seat + .08], [b + .015, back - .05], [b - .012, back]], P = [...half.map(([z, y]) => [z * slim, y]), ...half.map(([z, y]) => [-z * slim, y]).reverse()];
    let l = 0; rows.push(P.map(([z, y]) => [x, y, z])); uvs.push(P.map((q, j) => { if (j) l += Math.hypot(q[0] - P[j - 1][0], q[1] - P[j - 1][1]); return [x / S, l / S]; }));
  }
  const m = rows[0].length, pos = [], uv = [], ix = []; rows.forEach((r, i) => r.forEach((p, j) => { pos.push(...p); uv.push(...uvs[i][j]); if (i < N && j < m - 1) { const a = i * m + j, b = a + m; ix.push(a, b, a + 1, b, b + 1, a + 1); } })); const ends = far ? [] : [[0, 1], [N, -1]].map(([i, q]) => k.paint(put(new THREE.ShapeGeometry(new THREE.Shape(rows[i].map(([, y, z]) => new THREE.Vector2(z * q, y)))), { rot: [0, -q * Q, 0], at: [-q * HALF, 0, 0] }), 0xffffff));
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); g = k.paint(g, 0xffffff);
  const tiles = k.decal(k.merge([g, ...ends]), 512, 512, (c, w, h) => shards(c, w, h, k), { key: 'banc-fanal-tiles', rough: .22, shiny: true }), T = tiles.mat; T.map.wrapS = T.map.wrapT = THREE.RepeatWrapping; T.polygonOffset = false; T.userData.noShadow = false;
  plain.push(k.prism([[-1.9, -.36], [-1.72, -.47], [1.72, -.47], [1.9, -.36], [1.9, .36], [1.72, .47], [-1.72, .47], [-1.9, .36]], 0, .05, 0x77736a)); // worn cement foot

  // ---- iron: flat bars that grow out of the tiles, wind together into a stem, and leave it again as arms
  const bar = (pts, r, n = 20, hex = IRON) => paint.push(tube(pts, r, hex, far ? Math.min(5, n) : n, far ? 3 : 6)), spiral = (x, y, z, r, a0, a1, th, plane, close = .72) => bar(Array.from({ length: 13 }, (_, i) => { const u = i / 12, a = a0 + (a1 - a0) * u, q = r * (1 - u * close); return plane === 'x' ? [x + Math.cos(a) * q, y + Math.sin(a) * q, z] : [x, y + Math.sin(a) * q, z + Math.cos(a) * q]; }), th, 22);
  for (const s of [-1, 1]) { bar([[s * .62, .62, 0], [s * .45, .98, 0], [s * .2, 1.12, 0], [s * .085, 1.5, 0], [s * .055, 2.2, 0], [s * .05, 3.1, 0]], .03, 24); if (!far) { spiral(s * .72, .76, 0, .14, s > 0 ? Math.PI : 0, s > 0 ? Math.PI + 5.2 : -5.2, .017, 'x'); bar([[s * .3, 1.02, s * .12], [s * .16, 1.3, s * .1], [s * .06, 1.9, s * .055], [s * -.04, 2.6, s * .05], [0, 3.3, s * .05]], .018, 26); } }
  bar([[0, .95, 0], [0, 2, 0], [0, 3.1, 0], [0, 4.2, 0], [0, 5.05, 0]], .04, 10); if (!far) { for (const y of [1.42, 2.12, 2.92, 3.52]) paint.push(lathe([[.05, y - .035], [.09, y - .025], [.095, y], [.09, y + .025], [.05, y + .035]], EDGE, 12)); for (const y of [1.42, 2.92]) gold.push(lathe([[.092, y - .008], [.1, y], [.092, y + .008]], GOLD, 12)); }
  // the long arm over the road and the short one over the walk
  bar([[0, 3.05, -.03], [0, 3.75, -.14], [0, 4.55, -.5], [0, 5.02, -1.05], [0, 5.0, -1.55], [0, 4.72, -1.78]], .032, 30); bar([[0, 3.4, .03], [0, 3.85, .16], [0, 4.2, .5], [0, 4.18, .82], [0, 4.0, .92]], .024, 22);
  if (!far) {
/** A curl that starts on an arm at [y, z]; to = the direction of its middle from there. */
    const curl = (y, z, to, r, sweep, th) => spiral(0, y + Math.sin(to) * r, z + Math.cos(to) * r, r, to + Math.PI, to + Math.PI + sweep, th, 'z');
    curl(4.5, -.47, 3.75, .27, 5.6, .017); curl(4.95, -.9, 4.25, .17, 5.6, .013); curl(3.8, -.16, 3.3, .17, -5.4, .013); curl(4.08, .33, -.7, .14, 5.4, .012); curl(4.55, 0, .1, .15, 5.6, .012); curl(4.16, -.98, 1.7, .07, -4.4, .012); bar([[0, 3.35, -.05], [0, 3.7, -.42], [0, 4.1, -.72], [0, 4.16, -.98]], .014, 16);
    for (const [y, z, a] of [[4.86, -.76, .7], [4.42, -.42, 1.1], [4.99, -1.35, .1], [4.08, .36, -.8]]) for (const s of [-1, 1]) paint.push(put(k.skin([[[-.004, 0, 0], [.004, 0, 0]], [[-.05, .09, .03], [.05, .09, .03]], [[-.03, .18, .02], [.03, .18, .02]], [[-.003, .24, -.03], [.003, .24, -.03]]].map(r => s > 0 ? r : r.map(([x, Y, Z]) => [x, Y, Z - .004]).reverse()), EDGE), { rot: [-a, 0, 0], at: [0, y, z] })); // iron leaves, both faces
  }
  // ---- lanterns
  const lamp = (y, z, s) => { const at = { at: [0, y, z], scale: s }; glow.push(put(lathe([[.07, -.62], [.15, -.5], [.19, -.3], [.17, -.16]], FROST, far ? 6 : 16), at)); paint.push(...put([lathe([[.17, -.165], [.235, -.15], [.235, -.12], [.15, -.06], [.06, -.02], [.03, .05], [0, .06]], IRON, far ? 6 : 16), ...(far ? [] : [lathe([[0, -.72], [.02, -.69], [.045, -.66], [.075, -.625], [.075, -.605]], EDGE, 12), ...k.around(8, 0, () => tube([[0, -.62, .076], [0, -.5, .155], [0, -.3, .195], [0, -.16, .176]], .006, IRON, 6, 4))])], at)); };
  lamp(4.7, -1.8, 1); lamp(3.98, .93, .72);
  // ---- the city's shield under a crown, and the bat above it
  const sh = [[0, -.2], [.12, -.1], [.15, .05], [.15, .17], [-.15, .17], [-.15, .05], [-.12, -.1]]; paint.push(put(k.plate(sh, .04, EDGE, [], far ? 0 : .008), { rot: [0, Q, 0], at: [0, 5.12, 0] })); gold.push(lathe([[.1, 5.31], [.115, 5.33], [.115, 5.36], [.1, 5.37]], GOLD, far ? 5 : 14)); if (!far) { gold.push(...k.around(8, .105, i => put(lathe([[.014, 0], [.02, .05], [0, .1]], GOLD, 5), { at: [0, 5.365, 0] }))); for (const s of [-1, 1]) paint.push(put(k.plate([[0, 0], [.07, .1], [.2, .16], [.17, .06], [.12, .05], [.1, -.01], [.05, .01], [.03, -.05]].map(([x, y]) => [x * s, y]).sort(() => 0), .012, IRON), { rot: [0, Q, 0], at: [0, 5.52, 0] })); paint.push(lathe([[0, 5.38], [.035, 5.46], [.03, 5.55], [.018, 5.6], [0, 5.66]], IRON, 8)); }
  if (!far) { const arms = k.decal(k.merge([1, -1].map(s => put(k.card(.25, .29), { rot: [0, s * Q, 0], at: [s * .0215, 5.135, 0] }))), 128, 148, (c, w, h) => { c.clearRect(0, 0, w, h); c.beginPath(); c.moveTo(4, 4); c.lineTo(124, 4); c.lineTo(124, 70); c.quadraticCurveTo(116, 116, 64, 144); c.quadraticCurveTo(12, 116, 4, 70); c.clip(); for (let q = 0; q < 4; q++) { const x = q % 2 * 64, y = q > 1 ? 70 : 0; if (q === 0 || q === 3) { c.fillStyle = '#d8d3c4'; c.fillRect(x, y, 64, 78); c.fillStyle = '#9d2320'; c.fillRect(x + 25, y, 14, 78); c.fillRect(x, y + 28, 64, 14); } else { c.fillStyle = '#c69a34'; c.fillRect(x, y, 64, 78); c.fillStyle = '#9d2320'; for (let i = 0; i < 4; i++) c.fillRect(x + 6 + i * 16, y, 7, 78); } } }, { key: 'banc-fanal-shield', clear: 1, rough: .5 }); return { parts: { paint, glow, gold, plain }, extra: [tiles, arms] }; }
  return { parts: { paint, glow, gold, plain }, extra: [tiles] };
}
