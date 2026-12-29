// Duana Vella, the old custom house by the Comte de Roncali, 1790-92, now the seat of the State's delegate: cream walls,
// blue-grey panels, curved gables and small domes at the corners. Own frame: the long front on
// avinguda del Marquès de l'Argentera, x to the right for somebody who stands on it, z out of the front.
const CX = -9.5, CZ = -13.65, CA = -.538, SA = -.843;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const PLOT = [[-26.7, 13.3], [5.9, 33.9], [40.5, -20.2], [7.7, -40.6]];

export const meta = {
  id: 'duana_vella', name: 'Duana Vella',
  about: 'A count drew the plans for this custom house of 1790-92: Juan Miguel de Roncali. Today it is an office of the Spanish government.',
  kind: 'landmark',
  at: [41.38331, 2.1844],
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
  const { THREE, box, cyl, lathe, plate, put, paint, spire } = k, far = detail > 0, PI = Math.PI;
  const { arch, move, flat, band, knob, rod } = masonry(k, far);
  const P = { stone: [], plain: [], window: [], timber: [], paint: [], metal: [], roof: [], glow: [] };
  const S0 = 0xb5aa95, S1 = 0xc6bca7, S2 = 0x9d937f, CREAM = 0xcfc09c, BLUE = 0x868d92, GL = 0x29333b, FRAME = 0x6a5a48, IRON = 0x1b1c1d, DOOR = 0x4a3424;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const rect = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
  /** window with a stone frame: glass behind the wall plane z = 0, sill, lintel, optional head: 'arc' | 'tri' | 'flat' */
  const win2 = (x, y, w, h, at, ry, { head = '', deep = .3, shut = 0 } = {}) => { if (far) { add('window', flat(rect(x, y, w, h), GL, 0, 0, .03 - deep), at, ry); add('stone', box(w + .5, .24, .24, S1, x, y + h + .11, .05), at, ry); return; } add('window', box(w, h, .06, GL, x, y + h / 2, -deep), at, ry); add('stone', [box(w + .44, .22, .2, S1, x, y + h + .11, .05), box(w + .56, .16, .32, S1, x, y - .08, .1)], at, ry); if (!far) { add('stone', [box(.2, h, .18, S1, x - w / 2 - .1, y + h / 2, .04), box(.2, h, .18, S1, x + w / 2 + .1, y + h / 2, .04)], at, ry); add('paint', [box(.08, h, .08, FRAME, x, y + h / 2, -deep + .06), box(w, .07, .08, FRAME, x, y + h * .68, -deep + .06)], at, ry); if (shut) add('paint', [-1, 1].map(s => box(w * .3, h * .96, .05, shut, x + s * w * .34, y + h / 2, -.1)), at, ry); }
    if (head === 'tri') add('stone', put(plate([[-w * .85, 0], [w * .85, 0], [0, w * .45]], .46, S1), { at: [x, y + h + .4, .16] }), at, ry); if (head === 'arc') add('stone', put(plate([[-w * .85, 0], [w * .85, 0], [w * .66, w * .2], [w * .34, w * .33], [0, w * .38], [-w * .34, w * .33], [-w * .66, w * .2]], .46, S1), { at: [x, y + h + .4, .16] }), at, ry); if (head) add('stone', box(w * 1.8, .16, .52, S1, x, y + h + .34, .18), at, ry); };
  const urn = (x, y, z, h = 1.5) => add('stone', lathe([[.24, 0], [.24, .14], [.1, .3], [.3, .62], [.32, .8], [.14, .95], [.18, 1.1], [0, 1.4]].map(([r, q]) => [r * h / 1.4, q * h / 1.4]), S1, far ? 5 : 9, x, y, z));
  const rail = (len, at, ry, y, h = .95) => { add('stone', [box(len, .16, .34, S1, 0, y + h, 0), box(len, .14, .34, S1, 0, y + .07, 0)], at, ry); if (far) { add('stone', box(len, h, .12, S0, 0, y + h / 2, 0), at, ry); return; } const n = Math.round(len / .42); for (let i = 0; i < n; i++) if (i % 9 < 8) add('stone', box(.13, h - .2, .13, S1, (i + .5) * len / n - len / 2, y + h / 2, 0), at, ry); else add('stone', box(.4, h, .3, S0, (i + .5) * len / n - len / 2, y + h / 2, 0), at, ry); };
  const LX = 32, D = 38.6, F1 = 6.2, F2 = 7, TOP = 17;
  /** one front: n bays, the middle m of them under a gable */
  const front = (len, at, ry, n, m) => {
    const st = len / n, holes = []; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * st, mid = i === (n - 1) / 2; holes.push(mid ? move(arch(2.9, 5, 1.45), x, .02) : rect(x, 1.5, 1.5, 3.1), rect(x, F2 + .6, 1.5, 3.3), rect(x, 14, 1.4, 1.2)); }
    add('plain', plate([[-len / 2, 0], [len / 2, 0], [len / 2, TOP], [-len / 2, TOP]], .6, CREAM, holes), [at[0] - Math.sin(ry) * .3, 0, at[2] - Math.cos(ry) * .3], ry);
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * st, c = Math.abs(i - (n - 1) / 2), mid = c < .1, inner = c < m / 2; if (mid) { add('timber', flat(arch(2.9, 5, 1.45), DOOR, x, 0, -.35), at, ry); add('stone', put(band(2.9, 5, .4, .3, S1, 1.45, 8), { at: [x, 0, .1] }), at, ry); } else win2(x, 1.5, 1.5, 3.1, at, ry, {}); win2(x, F2 + .6, 1.5, 3.3, at, ry, { head: i % 2 ? 'arc' : 'tri', shut: 0x4f5a4a }); win2(x, 14, 1.4, 1.2, at, ry, {});
      add('stone', box(2.3, .2, 1, S1, x, F2 + .45, .5), at, ry); if (!far) { for (let j = 0; j < 14; j++) add('metal', box(.025, .95, .025, IRON, x + (j - 6.5) * .165, F2 + 1.02, .94), at, ry); add('metal', [box(2.2, .05, .05, IRON, x, F2 + 1.5, .94), ...[-1, 1].map(s => box(.03, .05, .9, IRON, x + s * 1.09, F2 + 1.5, .5))], at, ry); }
      // flat pilasters with panels like marble
      if (i) for (const o of inner || c <= m / 2 ? [-.42, .42] : [0]) { const X = x - st / 2 + o; add('stone', [box(.72, TOP - F2 - 1.3, .16, S1, X, (TOP + F2) / 2 - .1, .05), box(.86, .5, .26, S1, X, TOP - .9, .1), box(.74, F1 - .4, .2, S2, X, F1 / 2, .06)], at, ry); if (!far) add('plain', [box(.46, TOP - F2 - 2.1, .05, BLUE, X, (TOP + F2) / 2 - .15, .14), box(.46, 3.6, .05, BLUE, X, 3.5, .17)], at, ry); } }
    add('stone', [box(len, 1.2, .3, S2, 0, .6, .08), box(len + .2, .4, .5, S1, 0, F1 + .1, .16), box(len + .2, .2, .7, S1, 0, F1 + .4, .22), box(len + .2, .3, .3, S1, 0, TOP - .5, .1), box(len + .9, .34, 1.1, S1, 0, TOP - .05, .36), box(len + .5, .18, .8, S2, 0, TOP + .2, .24)], at, ry); if (!far) { for (let y = 1.6; y < F1 - .2; y += .55) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * st; add('stone', [-1, 1].map(s => box(st / 2 - 1.75, .05, .02, S2, x + s * (st / 4 + .65), y, .012)), at, ry); } for (let i = 0; i < len / .8; i++) add('stone', box(.3, .24, .4, S1, (i + .5) * .8 - len / 2, TOP - .3, .5), at, ry); }
    rail(len, at, ry, TOP + .3); for (let i = 0; i <= n; i += far ? 3 : 1) { const X = (i - n / 2) * st; if (Math.abs(X) < m * st / 2 - .5) continue; urn(at[0] + Math.cos(ry) * X, TOP + 1.3, at[2] - Math.sin(ry) * X, 1.5); } };
  front(64, [0, 0, 0], 0, 13, 3); front(D, [LX, 0, -D / 2], PI / 2, 7, 3); front(64, [0, 0, -D], PI, 13, 1); front(D, [-LX, 0, -D / 2], -PI / 2, 7, 1);
  // long front: clock storey over the door, with coupled columns below
  add('plain', [box(9.4, 6, 1.6, CREAM, 0, TOP + 3, -.9), put(plate([[-3.6, 0], [3.6, 0], [3, .9], [1.7, 1.55], [0, 1.8], [-1.7, 1.55], [-3, .9]], 1.5, CREAM), { at: [0, TOP + 6.2, -.9] })]); add('stone', [box(10.2, .4, 2.2, S1, 0, TOP + 6, -.9), box(9.8, .3, 1.9, S1, 0, TOP + 1.2, -.9), put(k.torus(1.35, .2, S1), { at: [0, TOP + 3.6, -.05] }), ...[-3.9, -2.7, 2.7, 3.9].map(x => box(.7, 4.4, .3, S1, x, TOP + 3.6, 0)), knob(.5, S1, 0, TOP + 8.1, -.9)]); for (const s of [-1, 1]) { urn(s * 4.5, TOP + 6.2, -.9, 1.7); add('stone', put(plate([[0, 0], [2.6, 0], [2.4, .7], [1.2, 1.2], [.6, 2.2], [0, 3]], .8, S1), { at: [s * 4.7, TOP + 1.2, -.9], rot: [0, s > 0 ? 0 : PI, 0] })); for (const x of [2.15, 3]) add('stone', [box(.8, 1, .9, S2, s * x, .5, .75), lathe([[.36, 1], [.36, 1.15], [.29, 1.25], [.29, 3], [.25, 5.3], [.33, 5.5], [.36, 5.8]], S1, far ? 7 : 14, s * x, 0, .75)]); }
  add('stone', [box(7.6, .5, 1.6, S1, 0, 6.05, .7), box(8, .2, 1.9, S1, 0, 6.4, .8)]);
  // short front on Pla de Palau: two curved gables over the middle and a column-framed door
  add('plain', put(plate([[-8.4, 0], [8.4, 0], [6.6, 1.5], [3.6, 2.5], [0, 2.9], [-3.6, 2.5], [-6.6, 1.5]], .8, CREAM), { at: [LX - .3, TOP + .3, -D / 2], rot: [0, PI / 2, 0] })); add('stone', put(plate([[-8.8, 0], [-8.4, 0], [-6.6, 1.5], [-3.6, 2.5], [0, 2.9], [3.6, 2.5], [6.6, 1.5], [8.4, 0], [8.8, 0], [6.8, 1.9], [3.7, 2.95], [0, 3.35], [-3.7, 2.95], [-6.8, 1.9]], 1.2, S1), { at: [LX - .2, TOP + .3, -D / 2], rot: [0, PI / 2, 0] })); add('stone', put(plate([[-.8, .8], [.8, .8], [.8, -.1], [0, -.9], [-.8, -.1]], .3, S1), { at: [LX + .2, TOP + 1.6, -D / 2], rot: [0, PI / 2, 0] })); urn(LX - .3, TOP + 3.5, -D / 2, 1.8); for (const s of [-1, 1]) for (const x of [2.15, 3]) add('stone', [box(.9, 1, .8, S2, LX + .7, .5, -D / 2 + s * x), lathe([[.36, 1], [.36, 1.15], [.29, 1.25], [.29, 3], [.25, 5.3], [.33, 5.5], [.36, 5.8]], S1, far ? 7 : 14, LX + .7, 0, -D / 2 + s * x)]); add('stone', box(1.6, .5, 7.6, S1, LX + .7, 6.05, -D / 2));
  // small octagonal domes at the corners towards the avenue
  for (const [x, z] of [[LX - 2.6, -2.6], [-LX + 2.6, -2.6], [LX - 2.6, -D + 2.6]]) { add('plain', [spire(1.8, TOP, TOP + 3.4, CREAM, 8, 1.8)], [x, 0, z]); add('stone', [spire(2.1, TOP + 3.3, TOP + 3.7, S1, 8, 2.1), knob(.3, S1, 0, TOP + 6.2, 0), rod([0, TOP + 5.6, 0], [0, TOP + 7.3, 0], .05, IRON)], [x, 0, z]); add('roof', lathe([[1.95, TOP + 3.7], [1.8, TOP + 4.5], [1.3, TOP + 5.3], [.6, TOP + 5.8], [0, TOP + 6]], 0x8a9094, 8), [x, 0, z]); for (let i = 0; i < 8; i += 2) add('window', flat(arch(.9, 2.2, .45), GL), [x + Math.sin(i * PI / 4) * 1.69, TOP + .8, z + Math.cos(i * PI / 4) * 1.69], i * PI / 4); }
  // roofs around the yard
  for (const [w, d, x, z] of [[63, 12, 0, -6.4], [63, 9, 0, -D + 4.9], [12, 17, 25, -D / 2 - .5], [20, 17, -21, -D / 2 - .5]]) add('roof', box(w, .2, d, 0xa56a4e, x, TOP + .3, z)); for (const [w, z, ry] of [[36, -12.6, PI], [36, -29.4, 0]]) add('plain', box(w, TOP, .3, CREAM, 3, TOP / 2, z), [0, 0, 0]); add('plain', [box(.3, TOP, 17, CREAM, 19.2, TOP / 2, -21), box(.3, TOP, 17, CREAM, -11, TOP / 2, -21), box(30, .1, 17, 0x9c9488, 4, .05, -21)]);
  add('paint', rod([0, TOP + 8, -.9], [0, TOP + 13, -.9], .06, 0xd8d8d4)); for (let i = 0; i < (far ? 0 : 3); i++) add('paint', box(1.7, i === 1 ? .56 : .28, .03, i === 1 ? 0xe0b030 : 0xa81e22, .9, TOP + 12.4 - [0, .42, .84][i], -.9));
  const list = [k.decal(paint(new THREE.CircleGeometry(1.2, 24), 0xffffff, 0, TOP + 3.6, -.06), 128, 128, (c, w) => { c.fillStyle = '#efe9d8'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.fillStyle = c.strokeStyle = '#201c18'; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.fillRect(-2, -w * .45, 4, w * .11); c.restore(); } c.lineWidth = 5; c.beginPath(); c.moveTo(w * .18, w * .12); c.lineTo(0, 0); c.lineTo(-w * .08, -w * .36); c.stroke(); }, { glow: .8, key: 'duana-clock' })];
  for (const slot of ['stone', 'plain']) { const g = P[slot]; delete P[slot]; list.push({ geo: k.merge(g.flat(3)), mat: flood(k, slot, 'duana-vella', '.05 + .22 * exp(-abs(y - 7.) * .14)') }); }
  return { parts: {}, joints: { house: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra: list } } };
}
