// The golden Fish by Frank Gehry (1992) on the Olympic Port: a headless body 56 m long and 35 m high, woven of bronzed steel strips,
// held up by a white steel frame over the arcade below Hotel Arts. Its front points out to sea, the tail towards the hotel.
const TURN = -Math.PI / 4;                                                          // built along x: front at +x, laid towards the south-east
export const meta = {
  id: 'peix_gehry', name: 'El Peix',
  about: "Frank Gehry's Fish was one of the first buildings drawn with software made for designing fighter jets.",
  kind: 'landmark', at: [41.38608, 2.19694],
  covers: [[[-22.5, -19.5], [-19, -22.5], [-1.5, -20.5], [15, -13], [22.5, -4.5], [21, 21], [5, 15], [2, 23], [-12.5, 15], [-21, -.5], [-11, -2.5]]],
  solid: [[-14, -5, 5], [-14, 5, 5], [2, -6.5, 5], [2, 6.5, 5], [14, 0, 5]].map(([u, v]) => { const c = Math.SQRT1_2, x = u * c - v * c, z = u * c + v * c; return [[x - .5, z - .5], [x + .5, z - .5], [x + .5, z + .5], [x - .5, z + .5]].map(p => p.map(q => +q.toFixed(2))); }),
};

export function build(k, detail) {
  const { THREE, rod, put, hash, paint, skin, box, lerp } = k, far = detail > 0, PI = Math.PI, P = { gold: [], metal: [], paint: [], plain: [] };
  // stations along the body: x, middle height, half height, half width, how pointed the back is
  const ST = [[28.6, 27.6, 6.9, .5], [28.1, 27.2, 7.6, 2.2], [24.6, 25.2, 9.6, 4.9], [18, 23.8, 10.9, 6.9], [9, 22.6, 11.1, 7.6], [0, 20.8, 9.8, 7], [-8, 19, 7.4, 5.2], [-14, 18.2, 5.1, 3.2], [-19, 18.6, 4.3, 1.8], [-23, 20.4, 5.6, 1], [-26, 22.6, 7.6, .6], [-28.6, 24.8, 9.4, .25]];
  const curve = c => new THREE.CatmullRomCurve3(ST.map(s => new THREE.Vector3(s[0], s[c], 0)));
  const at = t => { const f = t * (ST.length - 1), i = Math.min(ST.length - 2, Math.floor(f)), u = f - i, g = j => ST[Math.max(0, Math.min(ST.length - 1, j))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return b.map((v, e) => .5 * (2 * v + (c[e] - a[e]) * u + (2 * a[e] - 5 * v + 4 * c[e] - d[e]) * u * u + (3 * v - a[e] - 3 * c[e] + d[e]) * u ** 3)); };
  const body = (t, q) => { const [x, y, ry, rx] = at(t), a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), keel = s > 0 ? Math.abs(c) ** 1.25 * Math.sign(c) : c, tail = t > .8 ? (1 - Math.abs(s)) * (t - .8) * 14 : 0; return [x + tail, y + s * ry, keel * Math.max(.08, rx)]; };
  // two families of strips crossing on the skin; seen from both sides
  const strip = (pt, nu, nv, w, wrap, hexes) => { const T = hexes.map(() => []); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) for (const dir of [0, 1]) { const u = b => (i + b) / nu, v = b => (j + (dir ? 1 - b : b)) / nv, o = w / nv; const a = pt(u(0), v(0) - o), b = pt(u(0), v(0) + o), c = pt(u(1), v(1) + o), d = pt(u(1), v(1) - o), L = T[Math.floor(hash(i * 2 + dir, j) * hexes.length)]; L.push(...a, ...b, ...c, ...a, ...c, ...d, ...a, ...c, ...b, ...a, ...d, ...c); } T.forEach((t, i) => { if (!t.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(t, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(t.length / 3 * 2), 2)); g.computeVertexNormals(); P.gold.push(paint(g, hexes[i])); }); };
  const BRONZE = [0x7c5930, 0x664725, 0x97703f, 0x523a20];
  strip(body, far ? 22 : 62, far ? 16 : 44, far ? .3 : .24, true, BRONZE);
  // the two side fins, swept back and up like wings
  for (const s of [-1, 1]) strip((t, q) => { const r = 1 - t, c = lerp(9, 3.4, t); return [16 - t * 11 - q * c, 12.5 + t ** 1.6 * 7 + (q - .5) * (q - .5) * -2 * r, s * (3.4 + t * 17)]; }, far ? 5 : 14, far ? 4 : 12, .2, false, [0x8d7c66, 0xa39482]);
  // white steel: ribs inside the body, legs, struts, the deck
  const W = 0xd3d2cc, r = (a, b, w = .16) => P.paint.push(rod(a, b, w, W, w, far ? 4 : 6));
  if (!far) for (let i = 1; i < 11; i++) { const t = i / 12; for (let j = 0; j < 10; j++) { const f = q => { const p = body(t, q / 10), c = at(t); return [p[0], c[1] + (p[1] - c[1]) * .93, p[2] * .9]; }; r(f(j), f(j + 1), .1); } } for (let i = 1; i < 10; i++) for (const q of [0, .25, .5, .75]) { const f = t => { const p = body(t, q), c = at(t); return [p[0], c[1] + (p[1] - c[1]) * .9, p[2] * .86]; }; r(f(i / 12), f((i + 1) / 12), .11); }
  const legs = [[-14, 5], [2, 6.5], [14, 3]], deck = 7.6;
  for (const [x, z] of legs) for (const s of [-1, 1]) { r([x, 0, s * z], [x, 15.5, s * z * .7], .3); r([x, deck, s * z], [x + 5, 16, s * z * .8], .16); r([x, deck, s * z], [x - 5, 15, s * z * .5], .16); if (!far) { r([x, deck + .2, -z], [x, 14.5, z * .7], .12); r([x, deck + .2, z], [x, 14.5, -z * .7], .12); } }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = -16 + i * 5.2; r([x, deck, s * 7], [x + 5.2, deck, s * 7], .2); r([x, deck + 2.2, s * 7], [x + 5.2, deck + 2.2, s * 7], .14); if (!far) { r([x, deck, s * 7], [x + 2.6, deck + 2.2, s * 7], .1); r([x + 2.6, deck + 2.2, s * 7], [x + 5.2, deck, s * 7], .1); } } for (let i = 0; i < 8; i++) r([-16 + i * 5.2, deck, -7], [-16 + i * 5.2, deck, 7], .16);
  for (const n in P) put(P[n], { rot: [0, TURN, 0] });
  return { parts: P };
}
