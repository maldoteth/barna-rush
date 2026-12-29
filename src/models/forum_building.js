// Edifici Fòrum (Jacques Herzog and Pierre de Meuron, 2004), now the Natural Science Museum: a flat triangle with sides of 180 m that floats over the
// square, its walls rough as a sponge in deep blue, slit by jagged bands of mirror glass; below, a ceiling of bent steel and courts that let the light through.
const A = [-93.6, 16.7], B = [79.5, -37.8], C = [27, 146.1], TRI = [A, B, C];
const CORE = [[-45, 8], [-39.4, 19.4], [-46, 28], [-43, 35], [-46, 58], [-30.6, 74], [-17.3, 75.6], [-17, 82], [30, 92], [66, -4], [70, -18], [27.2, -7.2], [10, -9.7], [-30, 4]];
const WEDGE = [[-44, 91, .5], [-19, 114, .62], [-53, 130, .4]], dia = ([x, z, a]) => [[0, 9.5], [8.5, 0], [0, -9.5], [-8.5, 0]].map(([p, q]) => [+(x + p * Math.cos(a) + q * Math.sin(a)).toFixed(2), +(z - p * Math.sin(a) + q * Math.cos(a)).toFixed(2)]);
export const meta = {
  id: 'forum_building', name: 'Edifici Fòrum (Museu de Ciències Naturals)',
  about: 'It holds the city’s natural science museum, where the skeleton of a whale stranded on the Catalan coast in 1862 hangs.',
  kind: 'landmark', at: [41.4115, 2.2210], covers: [TRI], solid: [CORE, ...WEDGE.map(dia)],
};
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
  const Y0 = 6.4, Y1 = 18.6, BL = 0x212b4c, mid = [4.3, 41.7];
  // rough blue walls with the glass set into them
  TRI.forEach((p, i) => {
    const q = TRI[(i + 1) % 3], l = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; let n = [t[1], -t[0]]; if ((p[0] - mid[0]) * n[0] + (p[1] - mid[1]) * n[1] < 0) n = n.map(v => -v);
    const st = far ? 6 : .95, nx = Math.round(l / st), ny = far ? 2 : 12, R = [], P3 = (u, y, d) => [p[0] + t[0] * u + n[0] * d, y, p[1] + t[1] * u + n[1] * d];
    for (let j = 0; j <= ny; j++) R.push(Array.from({ length: nx + 1 }, (_, a) => P3(a / nx * l, Y0 + (Y1 - Y0) * j / ny, a === 0 || a === nx || j === 0 || j === ny || far ? 0 : (hash(a + i * 300, j) - .6) * .42)));
    const cw = n[0] * t[1] - n[1] * t[0]; let g = k.skin(cw > 0 ? R.map(r => r.reverse()) : R, BL, { smooth: false }); shade(g, (x, y, z, c) => c.multiplyScalar(.72 + .6 * hash(Math.round(x * 1.05 + z * .4), Math.round(y * 1.05)))); add('plain', g);
    // slits: crowded by the corners, single ones along the side
    const ry = Math.atan2(n[0], n[1]), ux = Math.cos(ry) * t[0] - Math.sin(ry) * t[1] > 0 ? 1 : -1, cut = (u, w0, w1, w2, s, y0 = Y0, y1 = Y1) => { const m = y0 + (y1 - y0) * (.35 + .3 * hash(u | 0, 4)), pts = [[-w0 / 2, y0], [w0 / 2, y0], [w1 / 2 + s, m], [w2 / 2 + s * .3, y1], [-w2 / 2 + s * .3, y1], [-w1 / 2 + s, m]]; const c = P3(u, 0, .1); add('glass', put(k.plate(pts.map(([x, y]) => [x * ux, y]), .16, 0x8fa3b4), {}), [c[0], 0, c[2]], ry); };
    for (const e of [0, 1]) for (let a = 0; a < 6; a++) { const u = 3.4 + a * 3.7 + hash(a, i + e * 3) * 1.2; cut(e ? l - u : u, .9 + hash(a, 1) * 1.7, .7 + hash(a, 2) * 1.6, .8 + hash(a, 3) * 1.9, (hash(a, 5 + e) - .5) * 1.6); }
    for (let u = 32; u < l - 30; u += 9 + 12 * hash(u | 0, i)) cut(u, .8 + hash(u | 0, 1) * 2.4, .9 + hash(u | 0, 2) * 1.6, .7 + hash(u | 0, 3) * 2.6, (hash(u | 0, 6) - .5) * 2.4, hash(u | 0, 8) > .7 ? Y0 + 4 : Y0, hash(u | 0, 8) < .3 ? Y1 - 3 : Y1);
  });
  // ceiling of folded steel, roof with pink rim, gravel, planted part and light wells
  { const g = [], n = far ? 8 : 44, Y = (a, b) => Y0 + (far ? .1 : .05 + .5 * hash(a, b)), pt = (a, b) => { const f = a / n, h = b / n; return [A[0] + (B[0] - A[0]) * f + (C[0] - A[0]) * h, Y(a, b), A[1] + (B[1] - A[1]) * f + (C[1] - A[1]) * h]; }, T = []; for (let a = 0; a < n; a++) for (let b = 0; a + b < n; b++) { T.push(...pt(a, b), ...pt(a + 1, b), ...pt(a, b + 1)); if (a + b < n - 1) T.push(...pt(a + 1, b), ...pt(a + 1, b + 1), ...pt(a, b + 1)); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); q.computeVertexNormals(); add('metal', paint(q, 0x8b9094)); }
  const F = [-24, -4.6], F2 = [40, 100]; add('plain', prism(TRI, Y1 - .3, Y1 + .02, 0x9f9a90)); add('plain', prism(grow(TRI, .05), Y1 - .05, Y1 + .55, 0xb98c84, [grow(TRI, -1.6)])); add('matte', flat([[-82, 18.5], [-32, 3], [38, 94], [26, 138]], Y1 + .1, 0x6d6a3f)); if (!far) add('matte', [flat([[-20, 45], [-6, 32], [30, 78], [8, 100], [-8, 78]], Y1 + .13, 0x8fae86)]);
  for (const [x, z, s] of [[-45, 12, 6], [-48, 25, 6], [-35, 28, 6], [-56, 33, 5], [-27, 21, 5], [-44, 46, 6], [-31, 50, 5], [-18, 64, 6], [-12, 76, 11], [3, 67, 6], [12, 76, 6], [3, 84, 6], [33, 88, 6], [36, -4, 9], [50, -14, 4], [63, -10, 4], [28, 8, 4], [49, 12, 4], [3, 0, 4], [-10, 4, 4], [12, 33, 4], [24, 37, 4]]) { add('plain', box(s + 1, .7, s + 1, 0xc9b9a6, 0, Y1 + .35, 0), [x, 0, z], -.6); add('glass', box(s, .1, s, 0x15191d, 0, Y1 + .72, 0), [x, 0, z], -.6); }
  // what stands under it: glass foyers, dark walls, a few posts
  sides(CORE, 0, l => { const n = Math.max(1, Math.round(l / 3)); return { window: box(l, Y0 + .3, .2, 0x232c36, 0, (Y0 + .3) / 2, -.1), paint: far ? [] : Array.from({ length: n + 1 }, (_, i) => box(.09, Y0 + .2, .16, 0x3c4146, (i / n - .5) * l, (Y0 + .2) / 2, .04)) }; });
  for (const [x, z] of [[-66, 22], [-52, 45], [-20, 88], [18, 112], [27, 124], [46, 62], [58, 20], [68, -26]]) { add('plain', box(1.5, Y0 + .4, 1.1, 0x2a2c30, 0, Y0 / 2, 0), [x, 0, z], .7); }
  for (const w of WEDGE) { const d = dia(w), hs = [.5, 3.4, 4.6, 1.4], T = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, a = d[i], b = d[j]; T.push(a[0], 0, a[1], b[0], 0, b[1], b[0], hs[j], b[1], a[0], 0, a[1], b[0], hs[j], b[1], a[0], hs[i], a[1]); } T.push(d[0][0], hs[0], d[0][1], d[1][0], hs[1], d[1][1], d[2][0], hs[2], d[2][1], d[0][0], hs[0], d[0][1], d[2][0], hs[2], d[2][1], d[3][0], hs[3], d[3][1]); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); q.computeVertexNormals(); add('plain', paint(q, 0x2c4391)); }
  return { parts: P };
}
