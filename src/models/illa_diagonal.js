// L'Illa Diagonal (Rafael Moneo and Manuel de Solà-Morales, 1993): a "skyscraper lying down", 329 m of pale travertine with rows of square windows, cut into steps
// against the sky, shops at street level. u along the avenue from the west end, v away from it. Outline from OpenStreetMap, the steps after photographs.
const O = [-163, -4], U = [.948, -.319], V = [.319, .948], map = (u, v) => [+(O[0] + U[0] * u + V[0] * v).toFixed(2), +(O[1] + U[1] * u + V[1] * v).toFixed(2)], q4 = (a, b, c, d) => [map(a, c), map(b, c), map(b, d), map(a, d)];
const STEPS = [[0, 20, 52.2], [20, 42, 45.4], [42, 64, 38.6], [64, 100, 35.2], [100, 238, 31.8], [238, 287, 35.2], [287, 329, 42]], DEEP = 26;
const WING = [map(0, DEEP), [-118, 57], [-22, 25], map(118, DEEP)], MALL = [map(118, DEEP), [-22, 25], [-35, 6], [132, -50], [140, -28], [196, -47], map(329, DEEP)];
export const meta = {
  id: 'illa_diagonal', name: "L'Illa Diagonal",
  about: 'Its architects thought of a skyscraper lying on its side: stood on end, it would be about twice as tall as the Torre Mapfre.',
  kind: 'landmark', at: [41.3893, 2.1350], covers: [[O, map(329, 0), [196, -47], [140, -28], [132, -50], [-35, 6], [-22, 25], [-118, 57]]], solid: [q4(0, 329, 0, DEEP), WING, MALL],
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
  const TR = 0xd3cbbb, TR2 = 0xc4bba9, F = 3.4, G = 5.2, RY = Math.atan2(-U[1], U[0]);
  // cheap wall: window, deep reveal, one bar. Local x along the side
  const face = (l, h, base = 0, y0 = 0) => { const n = Math.max(1, Math.floor((l - 1) / 3.75)), xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * 3.75), rows = []; for (let y = y0 + 1; y + 2.6 < h; y += F) rows.push(y); const o = { plain: [], window: [], paint: [], matte: [] };
    if (far) { o.plain.push(box(l, h, .4, TR, 0, h / 2, -.2)); for (const y of rows) for (let i = 0; i < n; i += 1) o.window.push(card(1.9, 1.9, xs[i], y + .95, .03, 0x2b3640)); }
    else { const step = 6; for (let a = 0; a < n; a += step) { const x0 = a ? xs[a] - 1.875 : -l / 2, b = Math.min(n, a + step), x1 = b < n ? xs[b] - 1.875 : l / 2, c = (x0 + x1) / 2, H = []; for (let i = a; i < b; i++) for (const y of rows) { H.push({ x: xs[i] - c, y, w: 1.9, h: 1.9, rise: 'flat' }); } o.plain.push(put(k.wallWith(x1 - x0, h, .5, TR, H), { at: [c, 0, -.25] })); } for (const y of rows) for (const x of xs) { o.window.push(card(1.92, 1.92, x, y + .95, -.46, 0x2b3640)); o.paint.push(box(.07, 1.9, .06, 0x3f4549, x - .35, y + .95, -.43)); } for (const y of rows) o.matte.push(box(l, .03, .012, 0x9d9584, 0, y - .55, .003), box(l, .03, .012, 0x9d9584, 0, y + 2.3, .003)); }
    return o; };
  const lay = (o, at, ry) => { for (const t in o) add(t, o[t], at, ry); };
  STEPS.forEach(([a, b, h], i) => {
    const m = (a + b) / 2, w = b - a, [fx, fz] = map(m, 0), [bx, bz] = map(m, DEEP);
    lay(face(w, h - G), [fx, G, fz], RY + PI); lay(face(w, h - 9, 0, 0), [bx, 9, bz], RY);
    for (const [u, s, nb] of [[a, -1, STEPS[i - 1]], [b, 1, STEPS[i + 1]]]) { const low = nb ? nb[2] : 0; if (low >= h) continue; const [x, z] = map(u, DEEP / 2), y = Math.max(low, nb ? low : G); lay(face(DEEP, h - y), [x, y, z], RY + s * PI / 2); }
    if (i < 3) for (const u of i ? [b - 2.6] : [b - 2.6, b - 7.2]) { const [x, z] = map(u, 0); add('window', box(2.5, 6.6, .1, 0x2b3a44, 0, 0, 0), [x, h - 4.6, z], RY); if (!far) add('paint', [box(.08, 6.6, .16, 0x50575b, 0, 0, 0), box(2.5, .08, .16, 0x50575b, 0, 1, 0), box(2.8, .3, .3, TR2, 0, -3.4, 0)], [x, h - 4.6, z], RY); } // tall loggias at each step
    add('plain', prism(q4(a, b, .4, DEEP - .4), h - .5, h - .05, 0xa9a294)); add('plain', prism(q4(a, b, 0, DEEP), h - .05, h + .55, TR2, [q4(a + .4, b - .4, .4, DEEP - .4)])); if (!far) for (let u = a + 6; u < b - 5; u += 11) add('plain', prism(q4(u, u + 5 + 3 * hash(u | 0, 1), 8, 14 + 4 * hash(u | 0, 2)), h - .1, h + 1.6 + hash(u | 0, 3), 0x9a978e)); });
  // street level: shopfronts behind square piers, the wide entrances
  add('window', prism(q4(.8, 328.2, 1.6, DEEP - .3), 0, G + .1, 0x27313a)); add('plain', prism(q4(0, 329, 0, 2.2), G - .5, G + .05, TR2)); const np = far ? 30 : 60; for (let i = 0; i <= np; i++) { const [x, z] = map(.5 + 328 * i / np, .5); add('plain', box(.95, G, 1, TR, 0, G / 2, 0), [x, 0, z], RY); if (!far && i < np) { const [u, v] = map(.5 + 328 * (i + .5) / np, 1.5); add('paint', [box(4.6, .9, .15, 0x3a3f42, 0, 4.1, 0), box(.07, 3.6, .1, 0x5a6064, -1.4, 1.8, 0), box(.07, 3.6, .1, 0x5a6064, 1.4, 1.8, 0)], [u, 0, v], RY); add('glow', box(3.6, .06, .06, 0xffe9c8, 0, 3.55, -.1), [u, 0, v], RY); } }
  add('plain', prism(q4(0, 329, DEEP - .5, DEEP), 0, 9, TR));
  // lower parts behind: the western wing and the roof of the shopping street
  { const h = 24; sides(WING, G, (l, i) => i === 3 ? null : face(l, h - G)); add('plain', prism(WING, h - .4, h, 0xa9a294)); band(WING, h - .1, .6, .02, TR2); sides(WING, 0, (l, i) => i === 3 ? null : ({ window: box(l, G, .2, 0x27313a, 0, G / 2, -.6), plain: Array.from({ length: Math.floor(l / 5.6) + 1 }, (_, j, a) => box(.9, G, .9, TR, (j / Math.floor(l / 5.6) - .5) * (l - .9), G / 2, -.45)) })); }
  add('plain', prism(MALL, 0, 8.6, TR)); add('plain', prism(MALL, 8.6, 8.7, 0x9c9a92)); band(MALL, 8.6, .7, .05, TR2); if (!far) add('glass', prism([map(125, DEEP + 3), map(322, DEEP + 3), map(322, DEEP + 7), map(125, DEEP + 7)], 8.7, 10.2, 0x5a7078));
  return { parts: P };
}
