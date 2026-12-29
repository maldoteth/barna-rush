// Mercat del Born, Josep Fontserè and Josep Maria Cornet, 1874-76: the first great iron hall of the city, today over the ruins of 1714.
// Own frame: x along the hall, to the right for somebody who comes from Passeig del Born, z towards the Passeig, 0,0 under the lantern.
const CX = .1, CZ = -.15, CA = .7095, SA = -.7047;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const PLOT = [[-69.5, -28.2], [28.4, 69.1], [69.6, 27.9], [-28.2, -69.4]];

export const meta = {
  id: 'mercat_born', name: 'Mercat del Born',
  about: 'Under its iron roof lie the streets and cellars of a whole quarter pulled down after the siege of 1714.',
  kind: 'landmark',
  at: [41.38583, 2.1838],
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
  const { THREE, box, cyl, lathe, plate, put, paint, spire, skin } = k, far = detail > 0, PI = Math.PI;
  const { arch, move, flat, band, knob, rod } = masonry(k, far);
  const P = { paint: [], brick: [], roof: [], glass: [], plain: [], glow: [], metal: [] };
  const IRON = 0x3a4446, IRON2 = 0x4b575a, LOUV = 0x56645f, PALE = 0x6d7a78, BR = 0xa4876a, BR2 = 0x94674f, TILE = 0x80594a, TILE2 = 0x6c4a3f, GL = 0x3b4a50, ST = 0xa49a88;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const sides = f => { for (const s of [-1, 1]) f(s); };
  const LX = 69, LZ = 29, EV = 7.4, TW = 8.6, NH = 10;                                    // half length, half width, eaves, half width of the cross hall, half width of the nave
  // one bay of the outer wall: brick, then louvres between iron posts
  const wall = (len, at, ry) => { const n = Math.max(1, Math.round(len / (far ? 16 : 5))), st = len / n; add('plain', box(len, .5, .5, ST, 0, .25, 0), at, ry); add('brick', box(len, 2.5, .36, BR, 0, 1.75, 0), at, ry); add('paint', [box(len, .24, .5, IRON, 0, 3.05, 0), box(len, EV - 3.2, .1, LOUV, 0, (EV + 3.1) / 2, -.05), box(len + .2, .5, .7, IRON2, 0, EV, .06), box(len + .5, .14, 1.1, IRON, 0, EV + .3, .2)], at, ry); if (far) return; add('brick', box(len, .16, .39, BR2, 0, 2.6, 0), at, ry);
    for (let j = 0; j < 15; j++) add('paint', put(box(len, .16, .03, j % 2 ? LOUV : PALE), { at: [0, 3.35 + j * .245, .04], rot: [-.6, 0, 0] }), at, ry); for (let i = 0; i <= n; i++) { const x = -len / 2 + i * st; add('paint', [box(.34, EV, .5, IRON, x, EV / 2, .06), box(.5, 1, .66, IRON2, x, .5, .06), box(.44, .24, .7, IRON2, x, EV - .5, .1)], at, ry); if (i < n) add('paint', [box(.1, EV - 3.2, .2, IRON, x + st / 2, (EV + 3.1) / 2, .02), ...[0, 1, 2, 3, 4].map(j => knob(.1, IRON2, x + (j + .5) * st / 5, EV + .5, .5))], at, ry); } };
  const side = LX - TW; sides(s => { sides(t => wall(side, [t * (TW + side / 2), 0, s * LZ], s > 0 ? 0 : PI)); wall(2 * LZ, [s * LX, 0, 0], s * PI / 2); });

  // ---------- roofs: aisles, higher nave with skylights, all in brown and red tile
  const slope = (x0, x1, za, ya, zb, yb, hex) => { const g = skin([[x0, x1].map(x => [x, ya, za]), [x0, x1].map(x => [x, yb, zb])], hex, { smooth: false }); return za > zb ? g : skin([[x1, x0].map(x => [x, ya, za]), [x1, x0].map(x => [x, yb, zb])], hex, { smooth: false }); };
  sides(t => { const a = t > 0 ? TW - 1 : -LX - .3, b = t > 0 ? LX + .3 : -TW + 1; sides(s => { add('roof', slope(a, b, s * (LZ + .5), EV + .4, s * NH, 11.2, TILE)); if (!far) for (let i = 0; i < 6; i++) { const x = a + (b - a) * (i + .5) / 6; add('roof', put(box(3.4, .06, 1.2, TILE2), { at: [x, 9.7, s * 18.4], rot: [s * .2, 0, 0] })); } add('paint', [box(b - a, 1.9, .14, LOUV, (a + b) / 2, 12.1, s * (NH - .3)), box(b - a, .2, .4, IRON, (a + b) / 2, 13, s * (NH - .2)), box(b - a, .2, .3, IRON, (a + b) / 2, 11.25, s * (NH - .25))]); if (!far) for (let i = 0; i <= 15; i++) add('paint', box(.16, 1.9, .3, IRON, a + (b - a) * i / 15, 12.1, s * (NH - .2)));
      add('roof', slope(a, b, s * (NH + .6), 13, 0, 17, TILE)); const m = (a + b) / 2, gw = (b - a) * .46; add('glass', put(box(gw, .1, 4, 0x8ea1a4), { at: [m, 15.4, s * 4.3], rot: [s * .358, 0, 0] })); add('glass', put(box((b - a) * .7, .1, 1.8, 0x8ea1a4), { at: [m, 9.5, s * 20.2], rot: [s * .2, 0, 0] })); });
    add('paint', box(b - a, .3, .3, IRON, (a + b) / 2, 17.1, 0)); if (!far) for (let i = 0; i < 26; i++) add('paint', knob(.18, IRON2, a + (b - a) * (i + .5) / 26, 17.4, 0));
    // gable ends
    const ry = t * PI / 2; add('paint', [plate([[-LZ, EV + .2], [LZ, EV + .2], [NH, 11.2], [NH, 13], [0, 16.9], [-NH, 13], [-NH, 11.2]], .14, LOUV), ...(far ? [] : Array.from({ length: 23 }, (_, i) => { const x = (i - 11) * 2.5, q = Math.abs(x), h = (q < NH ? 16.9 - q * .39 : 11.2 - (q - NH) * .2) - EV; return box(.14, h, .26, IRON, x, EV + h / 2, .08); }))], [t * LX, 0, 0], ry); });

  // ---------- cross hall: a gable with a great arch of glass on each long side
  sides(s => { const z = s * (LZ + 1.2), ry = s > 0 ? 0 : PI, top = 14.4; add('paint', [plate([[-TW, 0], [TW, 0], [TW, 9.4], [0, top], [-TW, 9.4]], .3, LOUV, [move(arch(9.4, 10, 4.7), 0, .02)]), put(band(9.4, 10, .7, .5, IRON, 4.7, far ? 6 : 14), { at: [0, 0, .1] }), put(band(8.3, 9.4, .3, .3, IRON2, 4.15, far ? 6 : 12), { at: [0, 0, 0] })], [0, 0, z], ry); add('brick', sides0(q => box(2.6, 2.6, .5, BR, q * (TW - 1.6), 1.6, .06)), [0, 0, z], ry); add('plain', sides0(q => box(2.9, .5, .6, ST, q * (TW - 1.6), .25, .08)), [0, 0, z], ry);
    add('glass', flat(arch(9.6, 10.1, 4.8), GL, 0, 0, -.16), [0, 0, z], ry); add('paint', [box(8.4, .3, .3, IRON, 0, 4.3, -.1), box(8.4, .16, .2, IRON, 0, 6.8, -.1), ...[-2.8, -1, 1, 2.8].map(x => box(.16, 8.4 - Math.abs(x) * .3, .2, IRON, x, 4.2, -.1))], [0, 0, z], ry);
    sides(q => { add('paint', [box(.8, 9.6, .9, IRON, q * (TW - .1), 4.8, .1), box(1.1, .4, 1.2, IRON2, q * (TW - .1), 9.6, .1), lathe([[.35, 9.8], [.15, 10.2], [.32, 10.7], [.1, 11.3], [0, 11.6]], IRON2, 6, q * (TW - .1), 0, .1), put(box(Math.hypot(TW, top - 9.4) + .4, .4, .9, IRON), { at: [q * TW / 2, (top + 9.4) / 2 + .1, .2], rot: [0, 0, -q * Math.atan2(top - 9.4, TW)] })], [0, 0, z], ry); if (!far) for (let i = 0; i < 9; i++) { const f = (i + .5) / 9, x = q * TW * (1 - f), y = 9.4 + (top - 9.4) * f; add('paint', [knob(.24, IRON2, x, y + .55, .3), knob(.16, PALE, x, y - .35, .5), rod([x, y - .4, .3], [x, y - 1, .3], .04, IRON2, 4)], [0, 0, z], ry); } if (!far) for (let i = 0; i < 5; i++) add('paint', k.torus(.34, .05, IRON2, q * 5.7, 10.4 - Math.abs(i - 2) * .1 + 0, .24).translate(q * -i * .75, i * .62, 0), [0, 0, z], ry); });
    add('paint', [lathe([[.5, top], [.2, top + .5], [.4, top + 1], [.1, top + 1.7], [0, top + 2]], IRON2, 8)], [0, 0, z]); const zz = s * (LZ + 1.4); sides(q => add('roof', skin(q * s > 0 ? [[[q * (TW + .3), 9.3, zz], [q * (TW + .3), 9.3, 0]], [[0, 14.5, zz], [0, 14.5, 0]]] : [[[q * (TW + .3), 9.3, 0], [q * (TW + .3), 9.3, zz]], [[0, 14.5, 0], [0, 14.5, zz]]], TILE, { smooth: false }))); });
  function sides0(f) { return [f(-1), f(1)]; }

  // ---------- octagon and lantern with its scales of yellow and green tile
  { const R = 15.6, ap = R * Math.cos(PI / 8), w = 2 * R * Math.sin(PI / 8); add('paint', [spire(R, 10, 14.2, IRON, 8, R), spire(R, 14.2, 18.4, LOUV, 8, R), spire(R + .5, 18.4, 18.8, IRON, 8, R + .5), spire(R + .2, 14, 14.4, IRON, 8, R + .2)]); add('roof', spire(R + .9, 18.8, 25, TILE, 8, 3.3));
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, S = Math.sin(a), C = Math.cos(a), b = a + PI / 8; add('paint', [box(.5, 5, .5, IRON, 0, 16.2, 0), rod([0, 18.9, .7], [0, 25.1, -12.2], .13, IRON, 4)], [Math.sin(b) * R, 0, Math.cos(b) * R], b); if (far) continue; for (let j = 1; j < 9; j++) add('paint', box(.12, 4, .2, IRON, -w / 2 + j * w / 9, 16.4, .04), [S * ap, 0, C * ap], a); for (let j = 0; j < 9; j++) add('paint', box(w, .05, .16, PALE, 0, 14.8 + j * .4, .03), [S * ap, 0, C * ap], a); for (let j = 0; j < 8; j++) add('paint', [knob(.16, IRON2, -w / 2 + (j + .5) * w / 8, 19.6, .6), rod([-w / 2 + (j + .5) * w / 8, 18.8, .6], [-w / 2 + (j + .5) * w / 8, 19.6, .6], .03, IRON, 4)], [S * ap, 0, C * ap], a); add('paint', box(w + .4, .06, .06, IRON, 0, 19.4, .6), [S * ap, 0, C * ap], a); }
    add('paint', [spire(3.6, 24.8, 25.3, IRON, 8, 3.6), spire(2.35, 25.3, 26.2, IRON2, 8, 2.35), spire(2.2, 26.2, 29.6, LOUV, 8, 2.2), spire(2.7, 29.6, 29.9, IRON, 8, 2.7)]); for (let i = 0; i < 8; i++) { const b = (i + .5) * PI / 4, a = i * PI / 4; add('paint', [cyl(.12, .12, 3.5, IRON, 6, Math.sin(b) * 2.3, 27.9, Math.cos(b) * 2.3), rod([Math.sin(b) * 3.5, 25.3, Math.cos(b) * 3.5], [Math.sin(b) * 3.5, 26.3, Math.cos(b) * 3.5], .05, IRON, 4)]); if (!far) add('glass', flat(arch(1.2, 2.7, .6), GL), [Math.sin(a) * 2.06, 26.5, Math.cos(a) * 2.06], a); }
    const n = far ? 8 : 32, m = far ? 3 : 9; for (let i = 0; i < m; i++) { const rr = f => 2.45 * Math.cos(f * PI / 2 * .96), yy = f => 29.9 + 2.7 * Math.sin(f * PI / 2), f0 = i / m, f1 = (i + 1) / m; for (let j = 0; j < n; j++) { const a0 = j / n * 2 * PI, a1 = (j + 1) / n * 2 * PI; add('roof', skin([[rr(f0), yy(f0)], [rr(f1), yy(f1)]].map(([r, y]) => [a0, a1].map(a => [Math.sin(a) * r, y, Math.cos(a) * r])), (Math.abs(j % 4 - 2) + i) % 3 ? 0xc29a2e : (i + j) % 2 ? 0x3d6b4a : 0x9a5a34, { smooth: false })); } } add('metal', [rod([0, 32.4, 0], [0, 38, 0], .06, 0x2a2c2d), knob(.3, 0x2a2c2d, 0, 33, 0), knob(.16, 0x2a2c2d, 0, 35, 0)]); }
  add('plain', box(2 * LX, .06, 2 * LZ, 0x8a8378, 0, .03, 0)); if (!far) sides(s => { for (const x of [-52, -32, -15, 15, 32, 52]) { add('metal', [rod([x, 5.4, s * (LZ + .3)], [x, 5.6, s * (LZ + 1.2)], .04, IRON, 5), spire(.3, 5.45, 5.7, IRON, 8).translate(x, 0, s * (LZ + 1.25))]); add('glow', spire(.16, 5.1, 5.45, 0xffe2b0, 8, .26), [x, 0, s * (LZ + 1.25)]); } });
  const sign = k.decal(k.card(3.4, 1.3, 0, 5.55, LZ + 1.12), 512, 196, (c, w, h) => { c.fillStyle = '#20282b'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0eee6'; c.font = `700 ${h * .4}px ${k.FONT}`; c.textBaseline = 'middle'; c.fillText('EL BORN', w * .05, h * .3); c.fillText('CCM', w * .05, h * .74); }, { glow: .6, key: 'born-sign' });
  return { parts: {}, joints: { market: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra: [sign] } } };
}
