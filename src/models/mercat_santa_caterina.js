// Mercat de Santa Caterina: the white walls of 1848 under the waves by Enric Miralles and Benedetta Tagliabue (2005).
// Own frame: x to the right for somebody on Avinguda de Francesc Cambó, z out of the front.
const CX = -29.1, CZ = -25.65, CA = -.6153, SA = -.7883;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const PLOT = [[-50.6, 1.9], [11.9, 51.8], [17.3, 44], [8.2, 37.7], [5.9, 39.3], [-12.7, 26.5], [-5.1, 16], [5.5, 23.3], [10.6, 14], [21.2, 8.7], [30, 2.1], [39, 8.4], [50.2, 11.9], [53.4, 2.9], [48.5, -1], [51.6, -5], [-7.6, -53.2]];

export const meta = {
  id: 'mercat_santa_caterina', name: 'Mercat de Santa Caterina',
  about: 'Its waves carry 325,000 hexagonal tiles in 67 colours: a stall of fruit and vegetables, blown up to the size of the roof.',
  kind: 'landmark',
  at: [41.38614, 2.1785],
  covers: [PLOT],
  solid: [PLOT],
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
  const { THREE, box, plate, put, paint, skin, hash, spire } = k, far = detail > 0, PI = Math.PI;
  const { arch, move, flat, band, knob, rod } = masonry(k, far);
  const P = { plain: [], timber: [], metal: [], window: [], glass: [], glow: [], paint: [] }, WHITE = 0xd8d4c8, WHITE2 = 0xc6c1b3, STEEL = 0x4a4f52, WOOD = 0x9a6238, WOOD2 = 0x7c4d2b, GL = 0x2a3438;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };

  // ---------- the roof: three humps with sharp valleys, tall at the front, calmer behind; every tile field has one colour
  const X0 = -36.5, X1 = 36.5, Z0 = 3.4, Z1 = -76, edge = [X0, -13.5, 9.5, X1];
  const Y = (x, z) => { const f = (z - Z1) / (Z0 - Z1), wob = Math.sin(z * .075) * 2.4 * (1 - f * .4), v = [edge[0], edge[1] + wob, edge[2] - wob * .8, edge[3]], i = x < v[1] ? 0 : x < v[2] ? 1 : 2, t = Math.min(1, Math.max(0, (x - v[i]) / (v[i + 1] - v[i]))), amp = [4.6, 6.2, 5][i] * (f > .8 ? 1 - (f - .8) * 2.3 : .5 + .625 * f) + Math.sin(z * .11 + i * 2) * .5, lean = [.42, .45, .4][i], s = t < lean ? t / lean * .5 : .5 + (t - lean) / (1 - lean) * .5; return 8.3 - Math.max(0, f - .8) * 3.5 + .5 * Math.sin(z * .06 + 1) + amp * Math.pow(Math.sin(PI * s), .72); };
  const fruits = [[-24, -8, 10, 7, 0x8f251e], [-29, -26, 8, 10, 0xa84822], [-20, -46, 9, 8, 0x8a2430], [-27, -66, 8, 8, 0xab6422], [-6, -9, 8, 8, 0xb06022], [2, -24, 9, 7, 0x8c2a22], [-3, -42, 8, 9, 0x6f8a33], [3, -62, 9, 9, 0x9d3020], [20, -6, 9, 7, 0x7b9438], [28, -20, 8, 8, 0x942c24], [18, -34, 9, 9, 0xae6d22], [27, -52, 9, 9, 0x5f7f34], [19, -68, 8, 7, 0x993048]];
  const tint = (i, j, x, z) => { const h = hash(i, j), h2 = hash(j, i + 40); let c = h < .5 ? 0xa8973f : h < .75 ? 0x858c3c : 0xb5a04c, best = 9; for (const [fx, fz, rx, rz, col] of fruits) { const d = Math.hypot((x - fx) / rx, (z - fz) / rz) + (h2 - .5) * .28; if (d < 1 && d < best) { best = d; c = d < .45 ? col : h < .3 ? 0xb87230 : h < .5 ? 0x978434 : col; if (d < .3 && h2 > .7) c = 0xb55432; } } return c; };
  { const nx = far ? 26 : 88, nz = far ? 16 : 80, dx = (X1 - X0) / nx, dz = (Z1 - Z0) / nz, rows = []; for (let j = 0; j <= nz; j++) rows.push(Array.from({ length: nx + 1 }, (_, i) => { const z = Z0 + j * dz, x = X0 + i * dx + (j % 2 && i && i < nx ? dx * .5 : 0); return [x, Y(x, z), z]; })); const g = skin(rows, 0xffffff, { smooth: true }), col = g.attributes.color.array, c = new THREE.Color(); for (let q = 0; q < nz * nx; q++) { const j = Math.floor(q / nx), i = q % nx; c.set(tint(i, j, X0 + (i + .5) * dx, Z0 + (j + .5) * dz)); for (let v = 0; v < 6; v++) { col[(q * 6 + v) * 3] = c.r; col[(q * 6 + v) * 3 + 1] = c.g; col[(q * 6 + v) * 3 + 2] = c.b; } } add('paint', g);
    const mx = far ? 24 : 60, mz = far ? 6 : 20, under = Array.from({ length: mz + 1 }, (_, j) => Array.from({ length: mx + 1 }, (_, i) => { const x = X1 - (X1 - X0) * i / mx, z = Z0 + (Z1 - Z0) * j / mz; return [x, Y(x, z) - .42, z]; })); add('timber', skin(under, WOOD, {}));
    // the edge you see from the street: laminated timber with a zinc lip
    for (const z of [Z0, Z1]) for (let i = 0; i < mx; i++) { const a = X0 + (X1 - X0) * i / mx, b = X0 + (X1 - X0) * (i + 1) / mx; const s = z === Z0 ? 1 : -1, p = [[a, Y(a, z) - .44, z], [b, Y(b, z) - .44, z], [b, Y(b, z) + .02, z], [a, Y(a, z) + .02, z]]; add('timber', skin(s > 0 ? [[p[0], p[1]], [p[3], p[2]]] : [[p[1], p[0]], [p[2], p[3]]], WOOD2, { smooth: false })); }
    for (const x of [X0, X1]) for (let j = 0; j < mz; j++) { const a = Z0 + (Z1 - Z0) * j / mz, b = Z0 + (Z1 - Z0) * (j + 1) / mz, s = x > 0 ? 1 : -1, p = [[x, Y(x, a) - .44, a], [x, Y(x, b) - .44, b], [x, Y(x, b) + .02, b], [x, Y(x, a) + .02, a]]; add('timber', skin(s > 0 ? [[p[0], p[1]], [p[3], p[2]]] : [[p[1], p[0]], [p[2], p[3]]], WOOD2, { smooth: false })); }
    if (!far) for (const z of [2.6, .4, -1.8, -4]) for (let i = 0; i < 44; i++) { const a = X0 + (X1 - X0) * i / 44, b = X0 + (X1 - X0) * (i + 1) / 44; add('timber', rod([a, Y(a, z) - .56, z], [b, Y(b, z) - .56, z], .13, WOOD2, 4)); } }

  // ---------- white walls: round arches with timber shutters, balustrade, a porch with a pediment
  const wall = (len, at, ry, n, porch) => { const st = len / n, h = 6.4, o = []; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * st; if (porch && Math.abs(x) < 4.6) continue; o.push(move(arch(1.9, 4.3, .95), x, .02)); add('timber', flat(arch(1.9, 4.3, .95), WOOD, x, 0, -.2), at, ry); if (!far) { add('glass', box(1.2, 2.3, .06, GL, x, 1.2, -.16), at, ry); for (let j = 0; j < 6; j++) add('timber', box(1.8 - j * .16, .05, .1, WOOD2, x, 2.7 + j * .25, -.15), at, ry); add('plain', put(band(1.9, 4.3, .2, .16, WHITE2, .95, 6), { at: [x, 0, .06] }), at, ry); } add('plain', [box(.42, 5.4, .22, WHITE, x + st / 2, 2.7, .08), box(.52, .8, .3, 0x9a8a78, x + st / 2, .4, .1)], at, ry); }
    add('plain', [plate([[-len / 2, 0], [len / 2, 0], [len / 2, h - .8], [-len / 2, h - .8]], .5, WHITE, o), box(len + .3, .3, .8, WHITE2, 0, h - .75, .1), box(len, .14, .3, WHITE2, 0, h + .3, .05), box(len, .16, .34, WHITE2, 0, h - .5, .05)].map((g, i) => i ? g : put(g, { at: [0, 0, -.25] })), at, ry); if (!far) for (let i = 0; i < len / .5; i++) add('plain', k.lathe([[.05, 0], [.1, .14], [.045, .4], [.07, .66]], WHITE, 5), [at[0] + Math.cos(ry) * ((i + .5) * .5 - len / 2) + Math.sin(ry) * .05, h - .42, at[2] - Math.sin(ry) * ((i + .5) * .5 - len / 2) + Math.cos(ry) * .05]); };
  wall(68, [0, 0, -6], 0, 18, true); wall(74, [34, 0, -38.5], PI / 2, 20); wall(76, [-34, 0, -38.5], -PI / 2, 20); wall(60, [0, 0, -74], PI, 14);
  { const z = -5.6; add('plain', [plate([[-4.6, 0], [4.6, 0], [4.6, 7.6], [-4.6, 7.6]], .8, WHITE), ...[-1, 1].map(s => box(1.1, 7.6, 1.1, WHITE, s * 4, 3.8, .1)), box(10, .4, 1.4, WHITE2, 0, 7.7, .1), put(plate([[-5.1, 0], [5.1, 0], [0, 2.2]], 1, WHITE), { at: [0, 7.9, 0] }), put(plate([[-5.4, 0], [-5.1, 0], [0, 2.2], [5.1, 0], [5.4, 0], [0, 2.55]], 1.4, WHITE2), { at: [0, 7.9, 0] })], [0, 0, z]); add('timber', [flat(arch(4, 2.1, 1.98), WOOD, 0, 5.1, .42), ...Array.from({ length: 13 }, (_, i) => box(1.15, .16, .1, i % 2 ? WOOD : WOOD2, 1.35, .4 + i * .34, .46)), ...Array.from({ length: 13 }, (_, i) => box(1.15, .16, .1, i % 2 ? WOOD2 : WOOD, -1.35, .4 + i * .34, .46))], [0, 0, z]); add('glass', box(1.4, 4.2, .08, 0x15191b, 0, 2.1, .42), [0, 0, z]); add('metal', box(3.8, .5, .12, 0x2a2c2d, 0, 4.85, .5), [0, 0, z]); }
  // leaning steel trees that hold the front edge, and the great arches over the hall
  for (const x of far ? [-24, -2, 21] : [-27, -20, -5, 2, 17, 25]) { const f = [x, 0, .3]; for (const [dx, z] of [[-3.4, 2.6], [-1.2, 2.2], [1.4, 2.4], [3.6, 2.6], [.2, -3.4]]) { const X = x + dx; add('metal', rod([f[0] + dx * .1, 0, f[2]], [X, Y(X, z) - .6, z], .13, STEEL, 6, .09)); } add('metal', [box(1.1, .25, .9, STEEL, x, .12, .3)]); }
  for (const x of [-13.5, 9.5]) add('metal', [box(.5, .5, 70, STEEL, x, 7.7, -38), ...(far ? [] : Array.from({ length: 8 }, (_, i) => k.cyl(.22, .22, 7.6, STEEL, 8, x, 3.8, -8 - i * 9)))]);
  add('plain', box(66, .08, 68, 0x8f8b82, 0, .04, -40)); add('window', [box(66, 1.9, .06, GL, 0, 7.4, -6.6), box(.06, 1.9, 66, GL, 33.6, 7.4, -40), box(.06, 1.9, 66, GL, -33.6, 7.4, -40)]); if (!far) for (let i = 0; i < 9; i++) add('glow', spire(.06, 5.6, 5.8, 0xffe6bc, 8, .22), [(i - 4) * 7.4, 0, -2.4]);
  const list = [k.decal(k.card(3.7, .44, 0, 4.85, -5.03), 1024, 122, (c, w, h) => { c.fillStyle = '#2a2c2d'; c.fillRect(0, 0, w, h); c.fillStyle = '#eceae2'; c.font = `600 ${h * .58}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MERCAT DE SANTA CATERINA', w / 2, h * .54, w * .94); }, { glow: .5, key: 'caterina-sign' })];
  const g = P.plain; delete P.plain; list.push({ geo: k.merge(g.flat(3)), mat: flood(k, 'plain', 'caterina', '.05 + .2 * exp(-abs(y - 5.) * .3)') });
  return { parts: {}, joints: { market: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra: list } } };
}
