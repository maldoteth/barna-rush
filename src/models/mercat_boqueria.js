// Mercat de Sant Josep, la Boqueria: the iron hall of 1914 and the gate of iron and coloured glass on the Rambla (1913).
// Own frame: 0,0 on the pavement where the way in begins, x to the right for somebody who comes from the Rambla, z towards the Rambla.
const CX = 59.9, CZ = -31.5, CA = -.5505, SA = .8348;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const PLOT = [[-57.3, -.4], [-35.9, 34.8], [-32.3, 32.4], [-24.8, 44.7], [-17.9, 39.4], [-11.7, 50.4], [3.1, 43.3], [61.9, 7.8], [24, -49.7]];
const post = s => [[-.75, -.65], [.75, -.65], [.75, .65], [-.75, .65]].map(([a, b]) => toMap([s * 6.65 + a, -16.5 + b]));   // the pillars of the gate, where the scan has them

export const meta = {
  id: 'mercat_boqueria', name: 'La Boqueria',
  about: 'The Ionic columns around it belong to a grand square of the 1840s; stalls hid them until the works of the year 2000.',
  kind: 'landmark',
  at: [41.38174, 2.17155],
  covers: [PLOT],
  solid: [PLOT, post(-1), post(1)],
};

/** Shapes for old stone: arches, windows with tracery, pinnacles, figures. Everything faces +z with its foot at 0,0. */
function masonry(k, far) {
  const { THREE, box, plate, lathe, paint, put } = k, V = (...p) => new THREE.Vector3(...p);
  /** outline of an arched opening w wide and h high; r = rise of the arch: w / 2 is round, more is pointed, less is a flat ellipse */
  const arch = (w, h, r = w * .866, n = far ? 3 : 7) => { const a = w / 2, q = (r * r - a * a) / (2 * a), R = a + q, t = Math.atan2(r, q), p = [[-a, 0], [a, 0]], at = i => r < a - .001 ? [Math.cos(i / n * Math.PI / 2) * a, h - r + Math.sin(i / n * Math.PI / 2) * r] : [Math.cos(i / n * t) * R - q, h - r + Math.sin(i / n * t) * R]; for (let i = 0; i <= n; i++) p.push(at(i)); for (let i = n - 1; i >= 0; i--) { const [x, y] = at(i); p.push([-x, y]); } return p; };
  const move = (pts, x, y) => pts.map(p => [p[0] + x, p[1] + y]);
  const flat = (pts, hex, x = 0, y = 0, z = 0) => paint(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))), hex, x, y, z);
  const band = (w, h, t, d, hex, r = w * .866, n) => { const O = arch(w + 2 * t, h + t, r + t, n), I = arch(w, h, r, n); return plate([...O.slice(1), O[0], I[0], ...I.slice(1).reverse()], d, hex); };
  const knob = (r, hex, x = 0, y = 0, z = 0) => paint(new THREE.OctahedronGeometry(r, 0), hex, x, y, z);
  const rod = (a, b, r, hex, n = 5, r2 = r) => { const A = V(...a), d = V(...b).sub(A), g = new THREE.CylinderGeometry(r2, r, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); const m = A.addScaledVector(d, .5); return paint(g, hex, m.x, m.y, m.z); };
  const ringPts = (r, n = 6, x = 0, y = 0, a0 = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(a0 + i / n * 2 * Math.PI) * r, y + Math.sin(a0 + i / n * 2 * Math.PI) * r]);
  /** glass, frame, mullions and tracery; the glass lies `deep` behind z = 0 */
  const win = (w, h, hex, { r = w * .866, lights = 2, deep = .35, t = .16, glass = 0x2b3640, hood = 0 } = {}) => {
    const st = [], gl = [flat(arch(w, h, r), glass, 0, 0, -deep)], s = h - r; if (far) return { stone: [], glass: gl };
    st.push(put(band(w - t, h - t / 2, t, .22, hex, r), { at: [0, 0, -deep + .12] })); if (hood) st.push(put(band(w + .25, h + .12, hood, .3, hex, r + .12), { at: [0, 0, .1] }));
    const lw = w / lights; for (let i = 1; i < lights; i++) st.push(box(t * .7, s + lw * .3, .14, hex, -w / 2 + lw * i, (s + lw * .3) / 2, -deep + .1));
    for (let i = 0; i < lights; i++) st.push(put(band(lw - t * .6, s + lw * .42, t * .5, .12, hex, lw * .62, 4), { at: [-w / 2 + lw * (i + .5), 0, -deep + .1] }));
    const hub = (R, x, y) => st.push(paint(new THREE.TorusGeometry(R, t * .42, 4, 10), hex, x, y, -deep + .1)); hub(w * .19, 0, s + r * .55); if (lights > 2) { hub(w * .12, -w * .24, s + r * .3); hub(w * .12, w * .24, s + r * .3); }
    st.push(box(w + .3, .16, .4, hex, 0, -.08, 0)); return { stone: st, glass: gl };
  };
  /** pinnacle: square shaft, four small gables, crocketed spike */
  const pinn = (w, h, hex, n = 4) => { const s = h * .42, o = [box(w, s, w, hex, 0, s / 2, 0), k.spire(w * .46, s, h, hex, 4)]; if (far) return o; for (let i = 0; i < 4; i++) { o.push(put(plate([[-w * .56, 0], [w * .56, 0], [0, w * 1.25]], .08, hex), { at: [Math.sin(i * Math.PI / 2) * w * .5, s - w * .15, Math.cos(i * Math.PI / 2) * w * .5], rot: [0, i * Math.PI / 2, 0] })); const a = Math.PI / 4 + i * Math.PI / 2; for (let j = 0; j < n; j++) { const f = (j + .6) / (n + .4), R = w * .62 * (1 - f) + .05; o.push(knob(w * .13, hex, Math.sin(a) * R, s + (h - s) * f, Math.cos(a) * R)); } } o.push(knob(w * .2, hex, 0, h, 0)); return o; };
  /** crocketed gable over an opening, w wide, h high; hole = outline cut out of it */
  const gable = (w, h, d, hex, holes = [], n = 5) => { const o = [plate([[-w / 2, 0], [w / 2, 0], [0, h]], d, hex, holes)]; if (!far) for (const s of [-1, 1]) { o.push(put(box(.16, Math.hypot(w / 2, h), d + .16, hex), { at: [s * w / 4, h / 2, 0], rot: [0, 0, s * Math.atan2(w / 2, h)] })); for (let i = 0; i < n; i++) { const f = (i + .7) / (n + .3); o.push(knob(.17, hex, s * (w / 2 * (1 - f) + .13), h * f + .08, 0)); } } return o; };
  /** robed figure */
  const fig = (h, hex, x = 0, y = 0, z = 0) => far ? [box(h * .24, h, h * .2, hex, x, y + h / 2, z)] : [put(paint(new THREE.LatheGeometry([[.15, 0], [.13, .06], [.115, .35], [.105, .56], [.135, .72], [.14, .79], [.085, .835], [.05, .85], [.05, .87], [.066, .905], [.062, .955], [.03, .995], [0, 1]].map(p => new THREE.Vector2(p[0] * h, p[1] * h)), 8), hex), { at: [x, y, z], scale: [1, 1, .72] }), put(box(h * .2, h * .055, h * .07, hex), { at: [x + h * .02, y + h * .63, z + h * .1], rot: [0, 0, .3] }), box(h * .05, h * .5, h * .04, hex, x - h * .06, y + h * .27, z + h * .075)];
  /** pierced parapet along x */
  const parapet = (len, h, hex, step = 1) => { const n = Math.max(1, Math.round(len / step)), holes = far ? [] : Array.from({ length: n }, (_, i) => ringPts(h * .27, 6, (i - (n - 1) / 2) * len / n, h * .48)); return [plate([[-len / 2, 0], [len / 2, 0], [len / 2, h], [-len / 2, h]], .16, hex, holes), box(len, .14, .4, hex, 0, h, 0), box(len, .16, .34, hex, 0, .08, 0)]; };
  const corbels = (len, hex, step = .6) => far ? [box(len, .5, .3, hex, 0, -.05, .1)] : [box(len, .22, .5, hex, 0, .11, .18), ...Array.from({ length: Math.floor(len / step) }, (_, i) => box(.24, .32, .34, hex, (i - (Math.floor(len / step) - 1) / 2) * step, -.16, .14))];
  /** openwork spire on n sides, foot radius r at y0, r2 at y1 */
  const lace = (r, y0, y1, hex, { n = 8, r2 = .3, rows = 7, crockets = 9, size = .2 } = {}) => {
    const c = Math.cos(Math.PI / n), s = Math.sin(Math.PI / n), H = y1 - y0, lean = Math.atan2((r - r2) * c, H), L = Math.hypot(H, (r - r2) * c), hw = f => (r + (r2 - r) * f) * s, holes = []; if (!far) for (let i = 0; i < rows; i++) { const f = (i + .55) / (rows + .4), q = Math.min(hw(f) * .72, L / rows * .4); if (q > .07) holes.push(ringPts(q, 6, 0, f * L)); }
    const o = k.around(n, r * c, () => put(plate([[-hw(0), 0], [hw(0), 0], [hw(1), L], [-hw(1), L]], .14, hex, holes.map(p => p.map(q => [...q]))), { rot: [-lean, 0, 0], at: [0, y0, 0] })); if (far) return o;
    for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * Math.PI, S = Math.sin(a), C = Math.cos(a); o.push(rod([S * r, y0, C * r], [S * r2, y1, C * r2], size * .6, hex, 4, size * .4)); for (let j = 0; j < crockets; j++) { const f = (j + .5) / crockets, R = r + (r2 - r) * f + size * .7; o.push(knob(size, hex, S * R, y0 + H * f, C * R)); } } return o; };
  return { arch, move, flat, band, knob, rod, ringPts, win, pinn, gable, fig, parapet, corbels, lace };
}

// floodlight after dark: warm, strongest low on the walls and again on the crown
const lit = {};
function flood(k, slot, name, code) {
  if (lit[slot]) return lit[slot]; const base = k.materials()[slot], m = lit[slot] = base.clone(), was = base.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { was?.call(base, s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec3 N = normalize(kN); float y = kP.y, e = ${code}; totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .78, .5) * e * clamp(.9 - .5 * N.y, .3, 1.2) * uNight; }`); };
  m.customProgramCacheKey = () => name + '-' + slot; m.name = name + '-' + slot; return m;
}

export function build(k, detail) {
  const { THREE, box, cyl, lathe, plate, put, paint, spire, hash } = k, far = detail > 0, PI = Math.PI;
  const { knob, rod, flat } = masonry(k, far);
  const P = { stone: [], metal: [], paint: [], glow: [], clear: [], roof: [], plain: [], glass: [], matte: [], cloth: [] };
  const IRON = 0x24292c, IRON2 = 0x343b3e, ZINC = 0x9aa0a2, ZINC2 = 0xc4c8c6, ST = 0xb4a78f;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const sides = f => { for (const s of [-1, 1]) f(s); };
  const extra = [];

  // ---------- the gate, 16.5 m in from the Rambla (scan): pillars of broken tiles, a peaked frame of iron filled with discs of coloured glass, the arms of the city on chains
  { const GZ = -16.5, HW = 6.4, hi = x => 10.9 - 1.55 * Math.abs(x) / HW, lo = x => Math.abs(x) >= 5.55 ? 6.0 - (Math.abs(x) - 5.55) * .35 : 6.0 + 4.42 * Math.sqrt(1 - (x / 5.55) ** 2), n = far ? 10 : 40, X = i => -HW + 2 * HW * i / n, at = [0, 0, GZ];
    sides(s => { add('stone', [box(1.15, 3.3, 1.0, 0x8f9390, s * 6.65, 1.95, 0), box(1.5, .4, 1.35, 0xa99c86, s * 6.65, .55, 0), box(1.35, .3, 1.2, 0xa99c86, s * 6.65, .15, 0), box(1.3, .16, 1.15, 0x4a4f4c, s * 6.65, 3.68, 0)], at); add('paint', [box(.16, 5.8, .16, IRON, s * 6.3, 6.6, 0), box(.1, 2.6, .5, IRON, s * 6.9, 5.0, 0)], at); });
    // pillars dressed in shards, grey, white and rose
    if (!far) for (let i = 0; i < 170; i++) { const s = i % 2 ? 1 : -1, u = hash(i, 1) - .5, v = hash(i, 2), c = [0xc9c6ba, 0x7c8684, 0xa88f86, 0x5d6a6c, 0xd8d4c6][Math.floor(hash(i, 3) * 5)]; add('stone', put(paint(new THREE.CircleGeometry(.09 + hash(i, 4) * .07, 5), c), { at: [s * 6.65 + u * 1.0, .85 + v * 2.7, .507], rot: [0, 0, hash(i, 5) * 6] }), at); }
    for (let i = 0; i < n; i++) for (const f of [lo, hi]) for (const z of [-.16, .16]) add('paint', rod([X(i), f(X(i)), z], [X(i + 1), f(X(i + 1)), z], .062, IRON, 4), at); for (let i = 0; i <= n; i += far ? 5 : 2) add('paint', box(.05, .05, .36, IRON, X(i), hi(X(i)), 0), at);
    // struts that cut the band into triangles
    const K = [-6.3, -5.0, -4.0, -3.05, -2.1, -1.1, 0]; if (!far) sides(s => K.forEach((q, i) => { const x = s * q; add('paint', rod([x, lo(x), .06], [x, hi(x), .06], .035, IRON, 4), at); if (i < K.length - 1) add('paint', rod([x, i % 2 ? hi(x) : lo(x), .06], [s * K[i + 1], i % 2 ? lo(s * K[i + 1]) : hi(s * K[i + 1]), .06], .03, IRON, 4), at); }));
    const band = (z, turn) => { const p = [], u = [], N = []; for (let i = 0; i < n; i++) { const a = X(i), c = X(i + 1), Q = [[a, lo(a)], [c, lo(c)], [c, hi(c)], [a, hi(a)]]; for (const j of turn ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { p.push(Q[j][0], Q[j][1], z); u.push((Q[j][0] + HW) / (2 * HW), (Q[j][1] - 5.6) / 5.4); N.push(0, 0, turn ? -1 : 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return put(g, { at }); };
    const discs = (c, w, h) => { c.fillStyle = '#3f74a6'; c.fillRect(0, 0, w, h); const put1 = (x, y, r, i) => { const low = y / h, warm = hash(i, 7) < .25 + low * .75, A = warm ? ['#d8661f', '#e08a2a', '#c24d1c'] : ['#e9b93a', '#f0cf5a', '#d9a02a', '#e8e2c0'], q = Math.floor(hash(i, 8) * A.length); c.fillStyle = '#26394c'; c.beginPath(); c.arc(x, y, r + 2.5, 0, 7); c.fill(); c.fillStyle = A[q]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = A[(q + 1) % A.length]; c.beginPath(); c.arc(x, y, r * .62, 0, 7); c.fill(); c.fillStyle = hash(i, 9) > .5 ? '#7d2f1a' : '#f6e9a8'; c.beginPath(); c.arc(x, y, r * .24, 0, 7); c.fill(); }, D = []; for (let i = 0; i < 4200; i++) { const r = i < 160 ? 26 + hash(i, 3) * 10 : i < 900 ? 13 + hash(i, 3) * 8 : 5 + hash(i, 3) * 6, x = hash(i, 1) * w, y = hash(i, 2) * h; if (D.some(d => (d[0] - x) ** 2 + (d[1] - y) ** 2 < (d[2] + r + 3) ** 2)) continue; D.push([x, y, r]); put1(x, y, r, i); } };
    for (const t of [false, true]) extra.push(k.decal(band(t ? -.03 : .03, t), 1536, 640, discs, { glow: .95, key: 'boqueria-discs', rough: .2 }));
    // the arms of Barcelona in a ring of glass, crown and bat above, chains of iron balls, the names below
    const MY = 8.62; add('paint', [k.torus(1.16, .06, IRON).applyMatrix4(new THREE.Matrix4().makeTranslation(0, MY, 0)), k.torus(.86, .04, IRON).applyMatrix4(new THREE.Matrix4().makeTranslation(0, MY, 0)), lathe([[.42, 0], [.5, .1], [.4, .2]], 0x3a3428, 12, 0, MY + 1.18, 0), ...[-3, -2, -1, 0, 1, 2, 3].map(i => rod([i * .13, MY + 1.36, 0], [i * .17, MY + 1.78, 0], .03, IRON, 4)), ...(far ? [] : [-3, -2, -1, 0, 1, 2, 3].map(i => knob(.055, IRON, i * .17, MY + 1.82, 0)))], at);
    if (!far) { sides(s => add('paint', put(plate([[0, 0], [.3, .2], [.62, .1], [.5, -.02], [.36, -.12], [.18, -.06]], .04, IRON), { at: [0, MY + 1.92, 0], rot: [0, s > 0 ? 0 : PI, 0] }), at)); sides(s => { for (const [q, l] of [[1.32, 2.6], [1.12, 2.2]]) for (let i = 0; i < l / .17; i++) add('paint', knob(.066, IRON, s * (q - .03 * Math.sin(i * .5)), 10.0 - i * .17, 0), at); add('paint', [rod([s * 1.32, 7.55, 0], [s * 1.75, 7.35, 0], .04, IRON, 5), rod([s * 1.32, 7.55, 0], [s * .9, 7.35, 0], .04, IRON, 5), rod([s * 1.32, 7.7, 0], [s * 1.32, 7.0, 0], .04, IRON, 5), knob(.13, IRON, s * 1.32, 7.4, 0), knob(.08, IRON, s * 1.78, 7.35, 0), knob(.08, IRON, s * 1.32, 6.95, 0)], at); }); }
    const arms = (c, w, h) => { c.clearRect(0, 0, w, h); const R = w / 2; c.fillStyle = '#2f4f86'; c.beginPath(); c.arc(R, R, R - 3, 0, 7); c.fill(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; c.fillStyle = i % 2 ? '#d9b23c' : '#7fa6c4'; c.beginPath(); c.arc(R + Math.cos(a) * R * .86, R + Math.sin(a) * R * .86, R * .065, 0, 7); c.fill(); } c.fillStyle = '#d8d3c2'; c.beginPath(); c.arc(R, R, R * .74, 0, 7); c.fill(); c.save(); c.beginPath(); c.moveTo(R * .46, R * .5); c.lineTo(R * 1.54, R * .5); c.lineTo(R * 1.54, R * 1.1); c.quadraticCurveTo(R * 1.5, R * 1.5, R, R * 1.68); c.quadraticCurveTo(R * .5, R * 1.5, R * .46, R * 1.1); c.clip(); for (const [x, y] of [[0, 0], [1, 1]]) { c.fillStyle = '#e9e4d6'; c.fillRect(R * (.46 + x * .54), R * (.5 + y * .59), R * .54, R * .6); c.fillStyle = '#a3262a'; c.fillRect(R * (.46 + x * .54 + .21), R * (.5 + y * .59), R * .12, R * .6); c.fillRect(R * (.46 + x * .54), R * (.5 + y * .59 + .22), R * .54, R * .12); } for (const [x, y] of [[1, 0], [0, 1]]) { c.fillStyle = '#d9a83a'; c.fillRect(R * (.46 + x * .54), R * (.5 + y * .59), R * .54, R * .6); c.fillStyle = '#a3262a'; for (let i = 0; i < 4; i++) c.fillRect(R * (.46 + x * .54 + .04 + i * .135), R * (.5 + y * .59), R * .066, R * .6); } c.restore(); c.fillStyle = '#1d2a38'; c.textAlign = 'center'; c.font = `700 ${w * .1}px ${k.FONT}`; c.fillText('MERCAT', R, R * .44); };
    const words = (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#1b1d1f'; c.fillRect(0, 0, w, h * .52); c.fillRect(0, h * .6, w, h * .4); c.fillStyle = '#efeadb'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${h * .42}px ${k.FONT}`; c.fillText('Sᴛ JOSEP'.replace('ᴛ', 't'), w / 2, h * .28, w * .94); c.font = `700 ${h * .27}px ${k.FONT}`; c.fillText('LA BOQUERIA', w / 2, h * .81, w * .94); };
    for (const s of [1, -1]) { const g = q => put(q, { at: [0, 0, GZ + s * .05], rot: [0, s > 0 ? 0 : PI, 0] }); extra.push(k.decal(g(k.card(2.26, 2.26, 0, MY, 0)), 512, 512, arms, { glow: .9, key: 'boqueria-arms', clear: true }), k.decal(g(k.card(1.62, .86, 0, 6.95, 0)), 384, 204, words, { glow: .8, key: 'boqueria-words', clear: true })); } add('paint', [rod([0, 7.46, 0], [0, 7.36, 0], .03, IRON, 4), rod([-.7, 7.5, 0], [-.7, 6.5, -.03], .02, IRON, 4), rod([.7, 7.5, 0], [.7, 6.5, -.03], .02, IRON, 4)], at);
    // roof of dark sheet between gate and hall, and the painted sails that hang under it
    sides(s => { add('roof', put(box(6.75, .1, 3.6, 0x3c4244), { at: [s * 3.25, 10.0, -18.4], rot: [0, 0, -s * Math.atan2(1.55, HW)] })); if (!far) add('cloth', put(box(3.6, .04, .9, s > 0 ? 0xc9824a : 0xb56a3f), { at: [s * 1.7, 5.5, -17.6], rot: [0, 0, -s * .36] })); }); }
  // ---------- the way in between the houses: awnings of dark sheet over the shops, lamps under them
  sides(s => { add('roof', put(box(2.35, .1, 12.4, 0x35322e), { at: [s * 4.5, 4.5, -8.4], rot: [0, 0, -s * .22] })); add('paint', box(.1, .55, 12.4, 0x3b3129, s * 3.36, 4.1, -8.4)); if (!far) for (let i = 0; i < 5; i++) { add('glow', spire(.05, 3.55, 3.7, 0xffe2b0, 8, .2), [s * 3.7, 0, -3.4 - i * 2.5]); add('paint', rod([s * 3.7, 3.7, -3.4 - i * 2.5], [s * 3.7, 4.2, -3.4 - i * 2.5], .015, IRON, 4)); add('glass', box(.06, 2.7, 2.1, 0x2c3133, s * 5.5, 1.75, -3.4 - i * 2.5)); } });

  // ---------- the hall: five naves side by side, louvres in the gables, open below, stalls inside
  const N = 5, w = 13.8, z0 = -20, L = 72, eave = 7.6, top = 11.4;
  for (let i = 0; i < N; i++) { const x = (i - 2) * w; sides(s => { const g = put(box(Math.hypot(w / 2, top - eave) + .2, .12, L, s > 0 ? ZINC : ZINC2), { at: [x + s * w / 4, (eave + top) / 2, z0 - L / 2], rot: [0, 0, -s * Math.atan2(top - eave, w / 2)] }); add('roof', g); }); add('paint', [box(1.6, .7, L - 4, IRON2, x, top + .3, z0 - L / 2), box(2.2, .1, L - 3, ZINC, x, top + .7, z0 - L / 2), box(.4, .4, L, ZINC, x + w / 2, eave, z0 - L / 2)]);
    for (const z of [z0, z0 - L]) { const o = z === z0 ? .06 : -.06; add('paint', put(plate([[-w / 2, 0], [w / 2, 0], [0, top - eave]], .08, IRON2), { at: [x, eave, z] })); add('paint', [box(w, .5, .2, IRON, x, eave - .2, z + o), rod([x - w / 2, eave, z + 2 * o], [x, top, z + 2 * o], .1, IRON, 4), rod([x + w / 2, eave, z + 2 * o], [x, top, z + 2 * o], .1, IRON, 4)]); if (!far) for (let j = -5; j <= 5; j++) { const X = j * 1.2, h = (top - eave) * (1 - Math.abs(X) / (w / 2)) - .2; if (h > .2) add('glass', box(1, h, .05, 0x39484c, x + X, eave + h / 2 + .1, z + 2 * o)); } }
    if (!far) for (let j = 0; j < 7; j++) for (const s of i === N - 1 ? [-1, 1] : [-1]) { const X = x + s * w / 2, z = z0 - .3 - j * 11.8; add('paint', [cyl(.13, .17, eave, IRON, 8, X, eave / 2, z), cyl(.28, .3, .9, IRON2, 8, X, .45, z), box(.5, .2, .5, IRON2, X, eave - .5, z)]); if (j < 2) for (const q of [-1, 1]) add('paint', rod([X, eave - 1.6, z], [X + q * 1.5, eave - .2, z], .04, IRON, 4)); } }
  // side and back walls: low stone, louvres of green iron
  const wall = (x, z, len, ry) => { add('plain', box(len, 1.1, .3, ST, 0, .55, 0), [x, 0, z], ry); add('paint', box(len, eave - 1.1, .12, 0x3b4a45, 0, (eave + 1.1) / 2, 0), [x, 0, z], ry); if (!far) { for (let i = 1; i < 12; i++) add('paint', box(len, .05, .2, 0x4b5c55, 0, 1.1 + i * .52, .06), [x, 0, z], ry); for (let i = 0; i <= len / 6; i++) add('paint', box(.22, eave, .3, IRON, -len / 2 + i * 6, eave / 2, .08), [x, 0, z], ry); } };
  sides(s => wall(s * (2.5 * w), z0 - L / 2, L, s * PI / 2)); wall(0, z0 - L, 5 * w, PI);
  // stalls behind the opening: awnings, slopes of fruit, warm lamps
  const fruit = [0xc8321f, 0xe08a1c, 0xe3b92a, 0x6f9a34, 0x8a2f55, 0xd9d3b8, 0x3f6e2f, 0xb8441f], cl = [0xa3261f, 0x2d6a45, 0xc9a22a, 0x28507a, 0xe3ddcd];
  for (let r = 0; r < (far ? 1 : 3); r++) for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 5.7, z = z0 - 3.4 - r * 7.5; if (Math.abs(x) < 1.2) continue; add('matte', [box(4, .95, 2.6, 0xc6c2b8, x, .48, z), box(4.1, .1, 3, 0x86827a, x, .98, z)]); add('cloth', box(4.4, .5, 3.4, cl[(i * 3 + r) % 5], x, 2.95, z)); add('plain', box(3.6, 1.8, .1, 0xddd6c4, x, 1.95, z - 1.2)); add('glow', box(3.4, .05, .3, 0xffdfa8, x, 2.66, z + .5)); if (far) continue; for (const s of [-1, 1]) add('paint', box(.07, 1.8, .07, 0xd0d0cc, x + s * 1.95, 1.9, z + 1.2)); for (let c = 0; c < 6; c++) for (let j = 0; j < 2; j++) { const X = x - 1.65 + c * .66, Z = z + 1.15 - j * .62, Y = 1.06 + j * .22, f = fruit[Math.floor(hash(i * 7 + c, r * 3 + j) * 8)]; add('matte', [box(.6, .14, .56, 0x8a6a42, X, Y, Z), ...[-.16, .02, .18].map((d, q) => knob(.15, f, X + d, Y + .14, Z + (q % 2 ? .12 : -.1)))]); } }
  add('plain', box(5 * w, .06, L, 0x77736b, 0, .03, z0 - L / 2)); add('plain', box(5 * w - 1, eave, .1, 0x3a3833, 0, eave / 2, z0 - 26));
  // columns of the unfinished square of 1840, either side of the hall front
  if (!far) sides(s => { for (let i = 0; i < 5; i++) add('plain', k.column(6.6, .42, ST, 'ionic', 10), [s * (9 + i * 5.6), 0, z0 + 2.2]); add('plain', [box(27, 1, 1, ST, s * 20, 7.1, z0 + 2.2), box(27.4, .24, 1.4, 0xc3b79f, s * 20, 7.7, z0 + 2.2)]); });
  return { parts: {}, joints: { market: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra } } };
}
