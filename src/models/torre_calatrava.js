// Montjuïc Communications Tower (Santiago Calatrava, 1992), 136 m: a white leaning stem like a kneeling athlete holding up the torch. Its plane of symmetry
// runs north to south at x = AX: three feet to the south, the stem's root to the north, the open side of the antenna ring to the south again.
const AX = -10.5, NZ = -21, circ = (x, z, r, n = 32) => Array.from({ length: n }, (_, i) => [+(x + Math.sin(i / n * 2 * Math.PI) * r).toFixed(2), +(z + Math.cos(i / n * 2 * Math.PI) * r).toFixed(2)]);
export const meta = {
  id: 'torre_calatrava', name: 'Torre de comunicacions de Montjuïc',
  about: 'It stands for an athlete holding up the Olympic flame, and it is a sundial too: its shadow tells the hour on the square.',
  kind: 'landmark', at: [41.3640, 2.1507], covers: [circ(-8, -28, 26)], solid: [circ(-8, -32, 17.5, 20), [[-28, -2], [-22, -2], [-4, -20], [-16, -20]], [[11, -2], [5, -2], [-16, -20], [-4, -20]]],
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
  const W = 0xe9e9e4, W2 = 0xdcdcd6, G = 0xb9bab6;
  /** loft through level sections [x, y, z, half width in x, half depth in z] */
  const loft = (L, hex, slot = 'paint', smooth = false) => { const r = L.map(([x, y, z, a, b]) => [[x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b]]); add(slot, k.skin(r, hex, { closeU: true, smooth })); };
  // stem: the outer (north) edge is straight, the inner one curves out into the feet
  const S = []; const n = far ? 8 : 28; for (let i = 0; i <= n; i++) { const f = i / n, y = 5 + f * 68.5, zb = -31.6 + f * 22.4, curl = Math.max(0, 1 - f / .24) ** 2.2 * 9, dep = 7.6 - f * 2.3; S.push([AX, y, zb + (dep + curl) / 2, 3 - f * .9 + Math.max(0, 1 - f / .12) * .5, (dep + curl) / 2]); }
  loft(S, W); // hip: the stem closes in a sharp corner to the south
  add('paint', k.skin([[73.5, -9.2, -3.9], [77.2, -9.6, -3], [77.6, -6, -3]].map(([y, a, b]) => [[AX - 2.1, y, b], [AX + 2.1, y, b], [AX + 2.1, y, a], [AX - 2.1, y, a]]), W, { closeU: true, smooth: false }));
  if (!far) for (let i = 2; i < 25; i++) { const f = i / 26, y = 5 + f * 68.5; add('glass', cyl(.34, .34, .06, 0x1d2226, 10), [AX, 0, 0]); const g = P.glass.at(-1); put(g, { at: [-AX, 0, 0] }); put(g, { rot: [PI / 2, 0, 0] }); put(g, { at: [AX, y, -31.6 + f * 22.4 - .02] }); }
  // feet and the tent between them
  const foot = (x, z, w) => { const a = [AX + (x - AX) * .12, 17, -24.5], L = [], m = far ? 4 : 12; for (let i = 0; i <= m; i++) { const f = i / m, e = 1 - (1 - f) ** 2.1; const px = a[0] + (x - a[0]) * f, pz = a[2] + (z - a[2]) * f, py = a[1] * (1 - e), th = 3.6 * (1 - f) + .5, d = [x - a[0], z - a[2]], l = Math.hypot(...d), s = [d[1] / l, -d[0] / l], q = w * (.8 + .35 * f); L.push([[px + s[0] * q, py + .05, pz + s[1] * q], [px + s[0] * q * .7, py + th, pz + s[1] * q * .7], [px - s[0] * q * .7, py + th, pz - s[1] * q * .7], [px - s[0] * q, py + .05, pz - s[1] * q]]); } add('paint', k.skin(L, W2, { closeU: true, smooth: false })); };
  foot(-25, -3.6, 2.3); foot(8, -3.6, 2.3); foot(AX, -7, 2);
  // round house below, its lid tilted like an eyelid
  add('stone', cyl(16.2, 17.2, 4.6, 0xb98a74, far ? 20 : 56, -8, 2.3, -33)); add('window', cyl(16.6, 16.6, 1, 0x232b31, far ? 20 : 56, -8, 4.9, -33)); { const g = lathe([[17.2, 0], [17.4, .5], [14, 1.9], [8, 3], [.02, 3.5]], 0xeceae2, far ? 20 : 56); put(g, { rot: [.05, 0, 0] }); add('plain', g, [-8, 5.3, -33]); }
  add('plain', prism(circ(-8, -28, 25), 0, .1, 0xa5806f)); if (!far) for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; if (Math.cos(a) > .45) continue; add('plain', box(4.1, .9, .5, 0xcdbfa6, 0, .45, 25.2), [-8, 0, -28], a); }
  // arms from the hip to the ring
  const beam = (a, b, w0, h0, w1, h1, hex, slot = 'paint') => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), g = k.skin([[a, w0, h0], [b, w1, h1]].map(([p, w, h]) => { const hz = Math.hypot(d[0], d[2]) || 1, s = [d[2] / hz, 0, -d[0] / hz], u = [-d[0] * d[1] / hz / l, hz / l, -d[2] * d[1] / hz / l]; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [0, 1, 2].map(c => p[c] + s[c] * w * i / 2 + u[c] * h * j / 2)); }), hex, { closeU: true, smooth: false }); add(slot, g); };
  const RY = 97, RR = 13.6; for (const s of [-1, 1]) { beam([AX + s * 1.1, 72.5, -7.2], [AX + s * 5, 86, -15.5], 2, 5, 2.1, 3.4, W); beam([AX + s * 5, 86, -15.5], [AX + s * 11, RY - .6, NZ - 2.5], 2.1, 3.4, 2.4, 2.4, W); beam([AX + s * 1.2, 70, -9], [AX + s * 3.4, 80, -13], 1.8, 3, 1.8, 2.4, W2); }
  // antenna ring, open to the south
  const R = [], m = far ? 16 : 56, A = 2.18; for (let i = 0; i <= m; i++) { const f = i / m * 2 - 1, t = PI + f * A, q = Math.min(1, ((1 - Math.abs(f)) / .3)) ** .6; R.push({ at: [AX + Math.sin(t) * RR, RY + .4 * (1 - q), NZ + Math.cos(t) * RR], r: [.35 + 2.35 * q, .3 + 1.75 * q] }); } add('paint', k.body(R, W, far ? 8 : 18));
  if (!far) for (let i = 4; i < 52; i++) { const t = PI + (i / m * 2 - 1) * A; if (i % 4 === 0) add('metal', k.rod([AX + Math.sin(t) * (RR - 2.4), RY, NZ + Math.cos(t) * (RR - 2.4)], [AX + Math.sin(t) * (RR - 3.3), RY - .3, NZ + Math.cos(t) * (RR - 3.3)], .08, G)); }
  if (!far) for (let i = 6; i < 51; i += 5) { const t = PI + (i / m * 2 - 1) * A; add('paint', box(5.0, .05, .07, 0xc3c4c0, 0, RY + 2.02, RR), [AX, 0, NZ], t); }
  // needle: a spindle hanging in the ring, stayed by a truss and a thin strut
  add('paint', lathe([[.02, 0], [.62, 4], [1.05, 12], [1.35, 24], [1.3, 34], [1.02, 48], [.62, 63], [.24, 73], [.02, 74]], W, far ? 8 : 20), [AX, 62, NZ]);
  if (!far) for (const y of [8, 18, 30, 40, 50, 60]) add('paint', cyl(1, 1, .12, G, 20), [AX, 62 + y, NZ]), put(P.paint.at(-1), { at: [0, 0, 0] });
  add('metal', k.rod([AX, 62.4, NZ], [AX, 66, -14], .2, G, .2, 6)); for (const s of [-1, 1]) { const a = [AX, 92, NZ], b = [AX + s * 11.4, RY - .5, NZ - 3]; add('metal', [k.rod(a, b, .22, W, .22, 6), k.rod([AX, 88.6, NZ], b, .22, W, .22, 6)]); if (!far) for (let i = 1; i < 6; i++) { const f = i / 6, p = a.map((v, c) => v + (b[c] - v) * f), q = [AX, 88.6, NZ].map((v, c) => v + (b[c] - v) * f); add('metal', k.rod(p, q, .1, W, .1, 5)); } }
  add('signal', k.ball(.35, 0xd02a1c, AX, 136.1, NZ)); if (!far) add('metal', cyl(.5, .5, .3, 0x4a4c4d, 10, AX, 135.4, NZ));
  return { parts: P, extra: flood('calatrava', ['paint', 'plain'], .3, 160) };
}
