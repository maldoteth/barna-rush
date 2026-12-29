// Casa de Correus, the main post office by Josep Goday and Jaume Torres, 1926-27: a stone front with four giant Ionic columns
// at the foot of Via Laietana, round corners and two unequal towers. Own frame: x to the right for somebody on
// Plaça d'Antoni López, z out of the front.
const CX = 34.6, CZ = 27, CA = .5396, SA = .8419;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const toOwn = ([x, z]) => [(x - CX) * CA - (z - CZ) * SA, (x - CX) * SA + (z - CZ) * CA];
const PLOT = [[-49.1, -4.1], [-36.2, 3.4], [-38.6, 7.2], [-39.2, 12.4], [-37.3, 17.1], [-33.6, 20.8], [11.6, 42], [17.1, 44.5], [19.5, 45.3], [22.8, 44.5], [24.7, 42.5], [25.6, 39.7], [28, 37.2], [41.5, 15.1], [44, 12.6], [46.8, 5.6], [45.1, 1.9], [41.5, .5], [40.5, -2.2], [.8, -41.6], [-2.5, -44.4], [-5.1, -45.3], [-8.2, -44.3], [-10.3, -40.7], [-18.5, -27.8], [-34, -.6], [-46.9, -8]];

export const meta = {
  id: 'correus', name: 'Casa de Correus',
  about: 'Its architect, Josep Goday, is better known for the city\'s schools; he won the contest for this one but built it only by 1927.',
  kind: 'landmark',
  at: [41.38175, 2.18099],
  covers: [PLOT],
  solid: [PLOT.slice(2, 26), [[-11.5, 0], [11.5, 0], [11.5, 4.2], [-11.5, 4.2]].map(toMap)],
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
  const { THREE, box, cyl, lathe, plate, prism, put, paint, spire } = k, far = detail > 0, PI = Math.PI;
  const { arch, move, flat, band, knob, rod, fig } = masonry(k, far);
  const P = { stone: [], window: [], glass: [], paint: [], metal: [], roof: [], glow: [], timber: [] };
  const S0 = 0xb3a386, S1 = 0xc2b396, S2 = 0x998a70, GL = 0x28313a, FRAME = 0x4a4238, IRON = 0x1b1c1d;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const rect = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
  /** window with a stone frame: glass behind the wall plane z = 0, sill, lintel, optional head: 'arc' | 'tri' | 'flat' */
  const win2 = (x, y, w, h, at, ry, { head = '', deep = .3, shut = 0 } = {}) => { if (far) { add('window', flat(rect(x, y, w, h), GL, 0, 0, .03 - deep), at, ry); add('stone', box(w + .5, .24, .24, S1, x, y + h + .11, .05), at, ry); return; } add('window', box(w, h, .06, GL, x, y + h / 2, -deep), at, ry); add('stone', [box(w + .44, .22, .2, S1, x, y + h + .11, .05), box(w + .56, .16, .32, S1, x, y - .08, .1)], at, ry); if (!far) { add('stone', [box(.2, h, .18, S1, x - w / 2 - .1, y + h / 2, .04), box(.2, h, .18, S1, x + w / 2 + .1, y + h / 2, .04)], at, ry); add('paint', [box(.08, h, .08, FRAME, x, y + h / 2, -deep + .06), box(w, .07, .08, FRAME, x, y + h * .68, -deep + .06)], at, ry); if (shut) add('paint', [-1, 1].map(s => box(w * .3, h * .96, .05, shut, x + s * w * .34, y + h / 2, -.1)), at, ry); }
    if (head === 'tri') add('stone', put(plate([[-w * .85, 0], [w * .85, 0], [0, w * .45]], .46, S1), { at: [x, y + h + .4, .16] }), at, ry); if (head === 'arc') add('stone', put(plate([[-w * .85, 0], [w * .85, 0], [w * .66, w * .2], [w * .34, w * .33], [0, w * .38], [-w * .34, w * .33], [-w * .66, w * .2]], .46, S1), { at: [x, y + h + .4, .16] }), at, ry); if (head) add('stone', box(w * 1.8, .16, .52, S1, x, y + h + .34, .18), at, ry); };
  const urn = (x, y, z, h = 1.5) => add('stone', lathe([[.24, 0], [.24, .14], [.1, .3], [.3, .62], [.32, .8], [.14, .95], [.18, 1.1], [0, 1.4]].map(([r, q]) => [r * h / 1.4, q * h / 1.4]), S1, far ? 5 : 9, x, y, z));
  const rail = (len, at, ry, y, h = .95) => { add('stone', [box(len, .16, .34, S1, 0, y + h, 0), box(len, .14, .34, S1, 0, y + .07, 0)], at, ry); if (far) { add('stone', box(len, h, .12, S0, 0, y + h / 2, 0), at, ry); return; } const n = Math.round(len / .42); for (let i = 0; i < n; i++) if (i % 9 < 8) add('stone', box(.13, h - .2, .13, S1, (i + .5) * len / n - len / 2, y + h / 2, 0), at, ry); else add('stone', box(.4, h, .3, S0, (i + .5) * len / n - len / 2, y + h / 2, 0), at, ry); };
  const sides = f => { for (const s of [-1, 1]) f(s); }, C1 = 20.6, TOP = 26.6, HW = 17.4;
  // mouldings that run round the whole house
  const belt = (len, at, ry) => add('stone', [box(len, 2.2, .5, S2, 0, 1.1, .12), box(len, .3, .7, S1, 0, 2.3, .16), box(len, .3, .4, S1, 0, 17.4, .1), box(len + .2, 1, .3, S1, 0, 18.9, .08), box(len + .4, .4, 1.3, S1, 0, C1 - .3, .5), box(len + .3, .24, .9, S2, 0, C1, .34), box(len, .3, .4, S1, 0, TOP - 1.2, .1), box(len + .3, .34, 1, S1, 0, TOP - .3, .36)], at, ry);

  // ---------- front: porch with four Ionic columns, plain walls beside it, attic floor with small windows
  { const hole = []; for (const x of [-15.3, 15.3]) hole.push(rect(x, 3.4, 1.4, 2.6), rect(x, 8.4, 1.4, 3), rect(x, 13.4, 1.3, 2.2)); for (let i = 0; i < 9; i++) hole.push(rect((i - 4) * 3.9, 21.7, 1.4, 2.6)); add('stone', plate([[-HW, 0], [-9.9, 0], [-9.9, 17], [9.9, 17], [9.9, 0], [HW, 0], [HW, TOP], [-HW, TOP]], .8, S0, hole), [0, 0, -.4]); belt(7.5, [-13.65, 0, 0], 0); belt(7.5, [13.65, 0, 0], 0); belt(20.4, [0, 0, .5], 0);
    add('stone', [box(20.6, 1.9, 2, S0, 0, 18.4, .1), box(1.4, 17, 2.6, S0, -10.4, 8.5, -1), box(1.4, 17, 2.6, S0, 10.4, 8.5, -1), box(20, 17, .4, S0, 0, 8.5, -2.6)]); for (const x of [-15.3, 15.3]) { win2(x, 3.4, 1.4, 2.6, [0, 0, 0], 0, {}); win2(x, 8.4, 1.4, 3, [0, 0, 0], 0, { head: 'tri' }); win2(x, 13.4, 1.3, 2.2, [0, 0, 0], 0, {}); } for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 0) win2((i - 4) * 3.9, 21.7, 1.4, 2.6, [0, 0, 0], 0, {});
    for (const x of [-5.9, 0, 5.9]) { add('glass', box(3.2, 5.6, .1, 0x151a1d, x, 5.4, -2.36)); add('metal', [box(3.3, .2, .16, 0x3a342a, x, 8.2, -2.3), ...[-1.6, -.5, .5, 1.6].map(q => box(.12, 5.6, .16, 0x3a342a, x + q, 5.4, -2.3))]); win2(x, 10.6, 2.6, 4.2, [0, 0, -2.36], 0, { deep: 0 }); add('stone', [box(4.2, .5, .5, S1, x, 9.2, -2.2), box(.4, 6.4, .3, S1, x - 1.9, 5.8, -2.3), box(.4, 6.4, .3, S1, x + 1.9, 5.8, -2.3)]); }
    for (const x of [-9, -3, 3, 9]) { add('stone', [box(2, .5, 2, S1, x, 2.85, .3), lathe([[.96, 3.1], [.98, 3.3], [.84, 3.5], [.8, 3.8], [.8, 7.5], [.68, 15.9], [.76, 16.05], [.7, 16.2]], S1, far ? 9 : 24, x, 0, .3), box(1.9, .3, 1.7, S1, x, 16.9, .3)]); if (!far) sides(s => add('stone', put(cyl(.36, .36, 1.4, S1, 12), { at: [x + s * .68, 16.4, .3], rot: [PI / 2, 0, 0] }))); }
    // steps and side blocks with lamps
    for (let i = 0; i < 9; i++) add('stone', box(19, .3, 6.8 - i * .42, i % 2 ? S2 : S0, 0, .15 + i * .29, .6 + (-i * .42) / 2)); sides(s => { add('stone', [box(1.6, 2.4, 4.6, S0, s * 10.4, 1.2, 1.8), box(1.8, .24, 4.8, S1, s * 10.4, 2.5, 1.8)]); add('paint', lathe([[.4, 2.6], [.3, 2.9], [.12, 3.3], [.09, 5.2], [.16, 5.3]], IRON, far ? 5 : 10, s * 10.4, 0, 3.2)); add('glow', k.ball(.3, 0xffe2b4, s * 10.4, 5.6, 3.2)); });
    // the arms over the middle, figures and pinnacles on the parapet
    add('stone', [box(6.4, 2.4, 1, S0, 0, TOP + .9, -.2), put(plate([[-2.6, 0], [2.6, 0], [2.3, 2], [1.2, 3.2], [0, 3.6], [-1.2, 3.2], [-2.3, 2]], .8, S0), { at: [0, TOP + 2, -.2] }), put(plate([[-1, 1.1], [1, 1.1], [1, -.1], [0, -1.2], [-1, -.1]], .4, S1), { at: [0, TOP + 3.4, .3] }), cyl(.8, .6, .6, S1, 10, 0, TOP + 5, .2), knob(.36, S1, 0, TOP + 6, 0)]); sides(s => { add('stone', [...fig(2.8, S1, s * 3.6, TOP + 2.1, 0)]); urn(s * 1.9, TOP + 5, -.2, 1.4); });
    sides(s => rail(13.4, [s * 10.2, 0, 0], 0, TOP)); for (const x of [-15.6, -11.7, -7.8, 7.8, 11.7, 15.6]) { add('stone', box(.8, 1.4, .7, S1, x, TOP + .7, 0)); urn(x, TOP + 1.3, 0, 1.6); } if (!far) for (let i = 0; i < 44; i++) add('stone', box(.34, .3, .5, S1, (i - 21.5) * .8, C1 - .65, .8)); }
  // ---------- round corners, two towers: the one by Via Laietana is the taller
  const drum = (x, z, R, full) => { const n = 16, near = a => full || Math.cos(a) > -.3; add('stone', [cyl(R, R, TOP, S0, far ? 12 : 28, x, TOP / 2, z), cyl(R + .25, R + .25, 2.3, S2, far ? 12 : 28, x, 1.15, z), cyl(R + .3, R + .3, .3, S1, far ? 12 : 28, x, 17.4, z), cyl(R + 1, R + .7, .6, S1, far ? 12 : 28, x, C1 - .2, z), cyl(R + .7, R + .5, .5, S1, far ? 12 : 28, x, TOP - .3, z)]); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; for (const [y, h] of [[3.4, 2.6], [8.4, 3], [13.4, 2.2], [21.7, 2.6]]) if (i % 2 === 0) win2(0, y, 1.2, h, [x + Math.sin(a) * R, 0, z + Math.cos(a) * R], a, { deep: -.04 }); if (!far && i % 2) add('stone', box(.7, 14.6, .4, S1, x + Math.sin(a) * R, 10, z + Math.cos(a) * R)); } };
  const tower = (x, z, r, y1, y2, y3) => { add('stone', [cyl(r + .5, r + .7, 2.6, S0, far ? 10 : 20, x, TOP + 1.3, z), cyl(r + .8, r + .8, .4, S1, far ? 10 : 20, x, TOP + 2.7, z), cyl(r - .5, r - .4, y1 - TOP - 2, S0, far ? 8 : 16, x, (y1 + TOP + 2) / 2, z), cyl(r + .5, r, .7, S1, far ? 10 : 20, x, y1, z), cyl(r - 1.1, r - 1, y2 - y1, 0x4a4034, 12, x, (y1 + y2) / 2, z), cyl(r + .2, r - .1, .6, S1, far ? 10 : 20, x, y2, z), cyl(r - 1.5, r - 1.3, (y3 - y2) * .45, S0, 10, x, y2 + (y3 - y2) * .24, z), cyl(r - 1.1, r - 1.2, .4, S1, 12, x, y2 + (y3 - y2) * .48, z), spire(r - 1.6, y2 + (y3 - y2) * .48, y3 - .6, S1, 8, .3).translate(x, 0, z), knob(.4, S1, x, y3 - .3, z)]); add('metal', rod([x, y3 - .4, z], [x, y3 + 2.6, z], .06, IRON));
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, S = Math.sin(a), C = Math.cos(a), b = a + PI / 8; add('stone', [box(.62, y1 - TOP - 3.6, .5, S1, x + S * (r - .25), (y1 + TOP + 2.4) / 2, z + C * (r - .25)), lathe([[.3, y1 + .3], [.24, y1 + .6], [.2, y2 - .7], [.32, y2 - .3]], S1, far ? 5 : 8, x + Math.sin(b) * (r - .3), 0, z + Math.cos(b) * (r - .3))]); if (far) continue; for (let y = TOP + 5; y < y1 - 3; y += 4.6) if (i % 2 === 0) win2(0, y, .8, 2, [x + Math.sin(b) * (r - .4), 0, z + Math.cos(b) * (r - .4)], b, { deep: -.04 }); add('stone', put(band(1, y2 - y1 - .9, .2, .3, S1, .5, 5), { at: [x + S * (r - .55), y1 + .3, z + C * (r - .55)], rot: [0, a, 0] })); urn(x + S * (r - .1), y2 + .3, z + C * (r - .1), 1.5); add('stone', box(.24, (y3 - y2) * .42, .5, S1, x + S * (r - 1.3), y2 + (y3 - y2) * .23, z + C * (r - 1.3))); urn(x + S * (r - 1.4), y2 + (y3 - y2) * .5, z + C * (r - 1.4), 1); } };
  drum(21.4, -4.4, 4.9); drum(-21.4, -4.4, 4.9); tower(21.4, -4.4, 3.9, 45, 50, 57); tower(-21.4, -4.4, 3.6, 34.5, 39, 46); { const [x, z] = toOwn([-5, -40.7]); drum(x, z, 4.4, 1); tower(x, z, 3, 29.6, 33.4, 38.5); }
  // ---------- long sides, body, glass roof of the hall
  const run = (p, q) => { const a = toOwn(p), b = toOwn(q), L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2]; let ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); if (Math.sin(ry) * at[0] + Math.cos(ry) * (at[2] + 38) < 0) ry += PI; const n = Math.max(1, Math.round(L / (far ? 8 : 4.4))); belt(L, at, ry); rail(L, at, ry, TOP); for (let i = 0; i < n; i++) { const X = (i + .5) * L / n - L / 2; for (const [y, w, h, hd] of [[3.4, 1.5, 2.8, ''], [8.4, 1.5, 3.2, i % 2 ? 'tri' : 'arc'], [13.4, 1.4, 2.4, ''], [21.7, 1.4, 2.6, '']]) win2(X, y, w, h, at, ry, { deep: -.04, head: hd }); if (i) add('stone', box(.8, 14.4, .34, S1, X - L / n / 2, 10, .1), at, ry); } };
  run([40.5, -2.2], [.8, -41.6]); run([-10.3, -40.7], [-34, -.6]); run([-33.6, 20.8], [11.6, 42]);
  add('stone', prism([toOwn([14, 41.5]), [-HW - 1, -.8], [-10.4, -.8], [-10.4, -2.6], [10.4, -2.6], [10.4, -.8], [HW + 1, -.8], ...[[40.5, -2.2], [.8, -41.6], [-10.3, -40.7], [-34, -.6], [-38.6, 7.2], [-37.3, 17.1], [-33.6, 20.8]].map(toOwn)], 0, TOP, S0)); add('stone', prism([[-49.1, -4.1], [-36.2, 3.4], [-34, -.6], [-46.9, -8]].map(toOwn), 5.2, 10, S2)); // crosses carrer d'Àngel J. Baixer overhead add('stone', box(20.8, TOP - 17, 1.8, S0, 0, (TOP + 17) / 2, -1.7));
  add('roof', prism([[14, 38], [36, 12], [36, -2], [2, -37], [-9, -35], [-32, 0], [-34, 15], [-30, 19]].map(toOwn), TOP, TOP + .1, 0x8a6a58)); { const [x, z] = toOwn([17, 13]); add('glass', put(k.roof(24, 22, 6, 0x7d9096, 'hip'), { at: [x, TOP + .3, z], rot: [0, .1, 0] })); }
  const list = [k.decal(k.card(9, .9, 0, 18.5, 1.13), 1024, 102, (c, w, h) => { c.fillStyle = '#b9a98c'; c.fillRect(0, 0, w, h); c.fillStyle = '#4c4232'; c.font = `600 ${h * .66}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CORREUS I TELÈGRAFS', w / 2, h * .54, w * .94); }, { key: 'correus-sign' })];
  const g = P.stone; delete P.stone; list.push({ geo: k.merge(g.flat(3)), mat: flood(k, 'stone', 'correus', 'y > 28. ? .24 : .08 + .3 * exp(-y * .08)') });
  return { parts: {}, joints: { house: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra: list } } };
}
