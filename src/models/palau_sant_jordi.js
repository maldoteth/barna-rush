// Palau Sant Jordi (Arata Isozaki, 1990): a turtle's back of dark zinc in four shells with pale seams between them, a raised middle full of round
// skylights, a waving metal skirt, and a portico of reddish stone. Behind it, to the south, the smaller Sant Jordi Club under solar panels.
const RIM = [[-49.5, -7.5], [-48, 14.9], [-46.1, 27.5], [-43.1, 39.8], [-38, 45], [-28.6, 47.3], [-2.9, 51], [11.6, 51.2], [23.5, 50.4], [46.5, 46.7], [52.1, 41.5], [56.7, 24.2], [59.5, 5.7], [60.2, -9.9], [59.4, -29.5], [55.5, -55.3], [49.5, -71.7], [44.4, -76.1], [29.3, -78.9], [13.1, -80.7], [-4.9, -80.6], [-31, -77.4], [-36.8, -72.7], [-42.6, -55.9], [-46, -40.7], [-48.5, -24.5]];
const TOP = [[-19.6, 8], [-17.6, 19.9], [5.6, 21.9], [27.3, 20.8], [29.3, 8.6], [30.4, -5.3], [30.4, -20.6], [29.1, -35.5], [26.4, -50.3], [10, -52.1], [-.8, -52.1], [-14, -51], [-17.3, -34.4], [-19.2, -18.1]];
const BASE = [[-53.5, 51.3], [-46.2, 51.6], [-47.3, 109.1], [53.9, 110.9], [55.1, 53.3], [62.4, 53.2], [65, -91.1], [42.5, -91.7], [42.3, -84.5], [-28.9, -85.7], [-28.9, -92.6], [-51.1, -93.1]];
export const meta = {
  id: 'palau_sant_jordi', name: 'Palau Sant Jordi',
  about: 'The roof was put together folded near the ground, then pushed up on jacks until it opened into a dome: a Japanese method.',
  kind: 'landmark', at: [41.3633, 2.1525], covers: [grown(BASE, 1.5)], solid: [BASE],
};
function grown(R, d) { const c = [5, 0]; return R.map(([x, z]) => { const l = Math.hypot(x - c[0], z - c[1]); return [+(x + (x - c[0]) / l * d).toFixed(2), +(z + (z - c[1]) / l * d).toFixed(2)]; }); }
export function build(k, detail) {
  // ---------- walls with real openings. Local frame: x along the wall, +z out of it, base at y = 0
  const { THREE, paint, box, cyl, lathe, prism, put, merge, shade, hash, copy } = k, far = detail > 0, PI = Math.PI, P = {};
  const card = (w, h, x = 0, y = 0, z = 0, hex = 0x26313a) => paint(new THREE.PlaneGeometry(w, h), hex, x, y, z);
  const add = (slot, g, at, ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at || ry) put(a, { at: at || [0, 0, 0], rot: [0, ry, 0] }); (P[slot] ||= []).push(...a); };
  const flat = (R, y, hex, holes = []) => { const f = r => r.map(p => new THREE.Vector2(p[0], -p[1])), s = new THREE.Shape(f(R)); for (const h of holes) s.holes.push(new THREE.Path(f(h))); const g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); return paint(g, hex, 0, y, 0); };
  const area = R => R.reduce((a, p, i) => { const q = R[(i + 1) % R.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
  const grow = (R, d) => { const n = R.length, s = area(R) > 0 ? 1 : -1, N = R.map((p, i) => { const q = R[(i + 1) % n], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z) || 1; return [s * z / l, -s * x / l]; }); return R.map((p, i) => { const u = N[(i + n - 1) % n], v = N[i], q = Math.max(1 + u[0] * v[0] + u[1] * v[1], .4); return [p[0] + (u[0] + v[0]) / q * d, p[1] + (u[1] + v[1]) / q * d]; }); };
  /** each side of an outline: f(length, i) builds it in the local frame as {slot: geometry}; it is laid on the side */
  const sides = (R, y, f) => { const s = area(R) > 0 ? 1 : -1; R.forEach((p, i) => { const q = R[(i + 1) % R.length], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z); if (l < .05) return; const o = f(l, i); if (!o) return; const ry = Math.atan2(s * z, -s * x); for (const t in o) add(t, o[t], [(p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2], ry); }); };
  /** wall of width w and height h; rows [{y, h, w, n or step, rise, sill, head, balcony, bars, xs}] */
  const wall = (w, h, rows, { hex = 0xc9bda5, trim = 0xd6ccb8, slot = 'stone', frame = 0x3a3530, d = .4, pane = 0x26313a, edge = 1 } = {}) => {
    const o = { [slot]: [], plain: [], window: [], paint: [] }, holes = [];
    for (const r of rows) { const n = r.xs ? r.xs.length : r.n ?? Math.max(0, Math.floor((w - edge) / r.step)), st = r.n ? w / r.n : n ? (w - edge) / n : 0; for (let i = 0; i < n; i++) { const x = r.xs ? r.xs[i] : (i - (n - 1) / 2) * st; if (Math.abs(x) + r.w / 2 > w / 2 - .05) continue; holes.push({ x, y: r.y, w: r.w, h: r.h, rise: r.rise || 'flat' }); const top = r.y + r.h;
      o.window.push(card(r.w + .02, r.h + .02, x, r.y + r.h / 2, far ? .04 : -d + .03, pane)); if (far) continue;
      const m = r.mull ?? 2, t = r.tran ?? 1; for (let j = 0; m && j <= m; j++) o.paint.push(box(.07, r.h, .06, frame, x + (j / m - .5) * (r.w - .07), r.y + r.h / 2, -d + .07)); for (let j = 0; j <= t; j++) o.paint.push(box(r.w, .07, .06, frame, x, r.y + .04 + j / (t || 1) * (r.h - .08) * (j && j < t ? 1.15 : 1), -d + .07));
      if (r.sill) o.plain.push(box(r.w + .35, .14, .3, trim, x, r.y - .07, .08)); if (r.head) o.plain.push(box(r.w + .5, .2, .34, trim, x, top + .28, .12), box(r.w + .3, .18, .14, trim, x, top + .09, .04)); if (r.jamb) for (const s of [-1, 1]) o.plain.push(box(.2, r.h, .12, trim, x + s * (r.w / 2 + .1), r.y + r.h / 2, .04));
      if (r.balcony) { o.plain.push(box(r.w + .7, .16, .8, trim, x, r.y - .06, .38)); for (let j = 0, q = Math.ceil((r.w + .6) / .16); j <= q; j++) o.paint.push(box(.022, .95, .022, 0x1b1c1d, x + (j / q - .5) * (r.w + .6), r.y + .48, .74)); o.paint.push(box(r.w + .66, .045, .045, 0x1b1c1d, x, r.y + .98, .74)); } } }
    const g = far ? box(w, h, d, hex, 0, h / 2, -d / 2) : put(k.wallWith(w, h, d, hex, holes), { at: [0, 0, -d / 2] }); o[slot].push(g); return o;
  };
  /** the glass of office towers with fewer lamps on than usual */
  const quiet = (id, less = .66) => { const b = k.materials().curtain, m = b.clone(), was = b.onBeforeCompile; m.onBeforeCompile = (q, r) => { was?.call(b, q, r); q.fragmentShader = q.fragmentShader.replace('step(.42, h * .6 + r * .4)', `step(${less}, h * .6 + r * .4) * .7`); }; m.customProgramCacheKey = () => 'quiet-' + id; m.name = 'quiet-' + id; return m; };
  /** warm floodlights after dark: the named slots leave the shared material for one of their own; e = strength, h = height over which it fades */
  const flood = (id, slots, e = .22, h = 40) => slots.filter(s => P[s]).map(s => { const b = k.materials()[s], m = b.clone(), was = b.onBeforeCompile; m.onBeforeCompile = (q, r) => { was?.call(b, q, r); q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .01) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .76, .46) * (${e.toFixed(3)} * (.5 + .9 * exp(-kP.y / ${h.toFixed(1)}))) * clamp(1. - kN.y * .7, .2, 1.3) * uNight;`); }; m.customProgramCacheKey = () => id + s; m.name = id + '-' + s; const g = merge(P[s]); delete P[s]; return { geo: g, mat: m }; });
  const band = (R, y, h, out, hex, slot = 'plain') => add(slot, prism(grow(R, out), y, y + h, hex, [grow(R, -.3)]));
  const C = [5.4, -15], ST = 0xbf9581, ST2 = 0xcba896, ZN = 0x33353d, RIB = 0x6d6f78, PALE = 0xb9b7a6, M = far ? 48 : 128;
  /** distance from the middle to an outline in direction t */
  const ray = (R, t) => { const c = Math.cos(t), s = Math.sin(t); let b = 1; R.forEach((p, i) => { const q = R[(i + 1) % R.length], ex = q[0] - p[0], ez = q[1] - p[1], dx = p[0] - C[0], dz = p[1] - C[1], d = c * ez - s * ex; if (Math.abs(d) < 1e-6) return; const r = (dx * ez - dz * ex) / d, u = (dx * s - dz * c) / d; if (r > 0 && u >= -1e-3 && u <= 1.001) b = r; }); return b; };
  const pt = (t, r, y) => [C[0] + Math.cos(t) * r, y, C[1] + Math.sin(t) * r], ang = p => Math.atan2(p[1] - C[1], p[0] - C[0]);
  // stone plinth and flat terrace roof round the shell
  add('stone', prism(BASE, 0, 7.4, ST)); add('plain', prism(grow(BASE, .35), 7.4, 8.1, ST2)); add('plain', flat(BASE, 8.12, 0xa3a39b));
  sides(BASE, 0, l => { if (l < 20) return; const n = Math.floor(l / 6), g = []; for (let i = 0; i < n; i++) g.push(card(4.4, 2.6, (i - (n - 1) / 2) * 6, 4.6, .03)); return { window: g }; });
  // the drum with its waving skirt
  const wave = t => 1.25 * Math.sin(t * 2 * 4 + .6), sk = []; for (const [f, y, w] of [[1.02, 8.1, 0], [1.075, 10.6, 1], [1.05, 13.1, .3], [1.03, 13.3, .3]]) sk.push(Array.from({ length: M }, (_, j) => { const t = -j / M * PI * 2; return pt(t, ray(RIM, t) * f, y + w * wave(t)); }));
  add('plain', k.skin(sk, 0xa6a8aa, { closeU: true })); add('window', k.skin([0, 1].map(i => Array.from({ length: M }, (_, j) => { const t = -j / M * PI * 2; return pt(t, ray(RIM, t) * .985, 12 + i * 3); })), 0x1d2328, { closeU: true }));
  const lip = [[.98, 14.6], [1.012, 14.6], [1.012, 15.3], [.99, 15.5]].map(([f, y]) => Array.from({ length: M }, (_, j) => { const t = -j / M * PI * 2; return pt(t, ray(RIM, t) * f, y); })); add('paint', k.skin(lip, 0xd9d9d4, { closeU: true }));
  // four shells, a pale seam at each corner
  const rows = []; const N = far ? 5 : 12, H0 = 15.4, H1 = 33; for (let i = 0; i <= N; i++) rows.push(Array.from({ length: M }, (_, j) => { const t = -j / M * PI * 2, a = ray(RIM, t), b = ray(TOP, t), f = i / N; return pt(t, a + (b - a) * f, H0 + (H1 - H0) * Math.sin(f * PI / 2 * .93) / Math.sin(PI / 2 * .93)); }));
  const shell = k.skin(rows, ZN, { closeU: true }); add('roof', shell);
  const upon = (t, f) => { const a = ray(RIM, t), b = ray(TOP, t); return pt(t, a + (b - a) * f, H0 + (H1 - H0) * Math.sin(f * PI / 2 * .93) / Math.sin(PI / 2 * .93)); };
  const strip = (t0, t1, w0, w1, up, hex, slot, n = 10) => { const L = []; for (let i = 0; i <= n; i++) { const f = i / n, a = t0 + (t1 - t0) * f, p = upon(a, f), q = [Math.sin(a), -Math.cos(a)], w = w0 + (w1 - w0) * f; L.push([-1, 1].map(s => [p[0] + q[0] * w * s, p[1] + up, p[2] + q[1] * w * s])); } add(slot, k.skin(L, hex)); };
  for (const [a, b] of [[[-34.5, -75.2], [-15.6, -51.5]], [[47.5, -74], [28, -51]], [[-41, 43], [-18, 20]], [[50, 44.5], [28.5, 21]]]) { const ta = ang(a), tb = ang(b); strip(ta, ta + Math.atan2(Math.sin(tb - ta), Math.cos(tb - ta)), 2.5, 2.3, .45, PALE, 'plain', far ? 4 : 12); }
  if (!far) for (let i = 0; i < 64; i++) { const t = i / 64 * PI * 2; strip(t, t, .17, .13, .24, i % 2 ? RIB : 0x7c7f88, 'metal', 8); }
  // the raised middle: a white band, then a shallow cap with rows of round skylights
  const cap = [[1, 32.9], [1.02, 34.4], [.94, 34.9], [.9, 34.5]].map(([f, y]) => Array.from({ length: M }, (_, j) => { const t = -j / M * PI * 2; return pt(t, ray(TOP, t) * f, y); })); add('paint', k.skin(cap, 0xdedfda, { closeU: true }));
  const cy = f => 34.4 + 5 * Math.cos(f * PI / 2) ** .9, tp = [.92, .7, .45, .2, .02].map(f => Array.from({ length: M / 2 }, (_, j) => { const t = -j / (M / 2) * PI * 2; return pt(t, ray(TOP, t) * f, cy(f)); })); add('roof', k.skin(tp, 0x8c8f8e, { closeU: true }));
  if (!far) for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) { const x = -13 + j * 7.4 + (i % 2) * 3.4, z = -47 + i * 7, t = Math.atan2(z - C[1], x - C[0]), f = Math.hypot(x - C[0], z - C[1]) / ray(TOP, t); if (f > .86) continue; const y = cy(f); add('metal', cyl(1.15, 1.35, .9, 0xb4b7b6, 12, x, y + .35, z)); add('glass', cyl(.95, .95, .1, 0x1a2024, 12, x, y + .83, z)); }
  // portico to the esplanade and the corner blocks beside it
  const port = (x0, x1, z, d, name) => { const w = x1 - x0, n = Math.round(w / 7.1), xm = (x0 + x1) / 2, h = 9.4; add('stone', box(w, 1.7, d, ST, xm, h + .85, z + d / 2)); add('plain', box(w + .5, .35, d + .5, ST2, xm, h + 1.85, z + d / 2)); for (let i = 0; i <= n; i++) for (const q of [.55, d - .55]) add('stone', box(1.1, h, 1.1, i % 2 ? ST : ST2, x0 + .55 + (w - 1.1) * i / n, h / 2, z + q)); add('window', box(w - 1.4, h - 1.2, .2, 0x232c33, xm, (h - 1.2) / 2, z + d - 1.2)); };
  port(-51, -28.9, -101, 9); port(42.5, 65, -100, 9);
  { const n = 9, x0 = -28.9, x1 = 42.4, z = -88.5; add('stone', box(x1 - x0, 1.5, 4, ST, (x0 + x1) / 2, 9, z)); add('plain', box(x1 - x0, .3, 4.4, ST2, (x0 + x1) / 2, 9.9, z)); for (let i = 0; i <= n; i++) add('stone', box(1, 8.3, 1, ST2, x0 + .5 + (x1 - x0 - 1) * i / n, 4.15, z - 1.3)); add('window', box(x1 - x0, 7, .2, 0x222a30, (x0 + x1) / 2, 3.5, -86)); if (!far) for (let i = 0; i < n * 4; i++) add('paint', box(.1, 7, .1, 0x4a4d50, x0 + (i + .5) * (x1 - x0) / n / 4, 3.5, -86.15)); }
  // the small hall behind, under its panels
  add('stone', prism([[-46, 65], [-47.2, 109], [53.8, 110.8], [54.9, 67]], 7.4, 13.2, ST)); add('plain', prism([[-46.4, 64.6], [-47.6, 109.4], [54.2, 111.2], [55.3, 66.6]], 13.2, 13.7, 0x9b9c98));
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const x = -34 + i * 25.2, z = 77.5 + j * 20.5 + x * .018; add('glass', box(23.6, .3, 18.6, 0x17202c, x + .4, 14.1, z)); if (!far) { for (let q = 1; q < 8; q++) add('paint', box(.16, .06, 18.6, 0x8f959b, x + .4 - 11.8 + q * 2.95, 14.28, z)); for (let q = 1; q < 6; q++) add('paint', box(23.6, .06, .16, 0x8f959b, x + .4, 14.28, z - 9.3 + q * 3.1)); } }
  const extra = far ? [] : [k.decal(k.card(17, 1.1, 0, 0, 0), 1024, 66, (c, w, h) => { c.fillStyle = '#bf9581'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a4a2a'; c.font = 'bold 52px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PALAU  •  SANT  •  JORDI', w / 2, h / 2); }, { key: 'jordi-name' })].map(m => { put(m.geo || m, { at: [-40, 10.25, -101.03], rot: [0, PI, 0] }); return m; });
  return { parts: P, extra };
}
