// Camp Nou as it stands at the end of 2026: open again, but without its roof. The two old tiers are finished, the steep third tier is up and gets
// its first seats, steel posts for the coming roof stand on the rim and tower cranes over it all. Local frame: u across the pitch, v along it.
const C = [.3, 1], CA = .930, SA = .367, map = (u, v) => [C[0] + u * CA + v * SA, C[1] - u * SA + v * CA];
const oval = (a, b, n, t) => { const c = Math.cos(t), s = Math.sin(t), q = (Math.abs(c / a) ** n + Math.abs(s / b) ** n) ** (-1 / n); return map(c * q, s * q); };
const ringOf = (a, b, n, m) => Array.from({ length: m }, (_, i) => oval(a, b, n, i / m * Math.PI * 2).map(v => +v.toFixed(2)));
export const meta = {
  id: 'camp_nou', name: 'Camp Nou',
  about: 'Matches came back in November 2025 with the builders still at work; the roof is to be put together below and lifted in one go.',
  kind: 'landmark', at: [41.3809, 2.1228], covers: [ringOf(131, 154, 2.5, 40)], solid: [ringOf(127, 150, 2.5, 36)],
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
  const M = far ? 48 : 120, W = 0xc9c6bf, W2 = 0xb7b4ad, DK = 0x5d5e5f, GR = 0x5a2434, BL = 0x263251;
  const T = i => (i + .5) / M * PI * 2, at = (a, b, n, t, y) => { const [x, z] = oval(a, b, n, t); return [x, y, z]; };
  /** surface between ovals [[a, b, n, y], ...], from the inside out */
  const sweep = (L, hex, m = M, smooth = false) => { const g = k.skin(L.map(([a, b, n, y]) => Array.from({ length: m }, (_, j) => at(a, b, n, -j / m * PI * 2, y))), hex, { closeU: true, smooth }); return g; };
  // pitch, its edge and the players' surround
  const pit = (a, b) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(p => map(...p));
  add('matte', prism(pit(34, 52.5), 0, .16, 0x47702f)); add('plain', prism(ringOf(43, 61, 5, 48), 0, .1, 0x8c8f88));
  if (!far) for (let i = 0; i < 10; i += 2) { const v = -52.5 + i * 10.5; add('matte', prism([[-34, v], [34, v], [34, v + 10.5], [-34, v + 10.5]].map(p => map(...p)), .1, .17, 0x527d36)); }
  // stands: steps of concrete with seats. e = [a, b, n, y] inside, f = outside
  const stand = (e, f, n, hex, slot = 'matte') => { const L = []; for (let i = 0; i <= n; i++) { const q = j => e.map((v, c) => v + (f[c] - v) * j / n); L.push(q(i)); if (i < n) { const r = q(i), s = q(i + 1); L.push([r[0], r[1], r[2], s[3]]); } } const g = sweep(L.reverse(), hex, far ? 40 : 96); shade(g, (x, y, z, c) => { const [dx, dz] = [x - C[0], z - C[1]], t = Math.atan2(dx * SA + dz * CA, dx * CA - dz * SA), s = ((t / (PI * 2) * 40) % 1 + 1) % 1; if (s < .09) c.set(0xb9b5aa); }); add(slot, g); };
  stand([43, 61, 5, 1], [66, 86, 3.4, 11], far ? 4 : 14, GR); stand([68, 88, 3.3, 14.5], [91, 116, 2.8, 26], far ? 4 : 14, BL); stand([91, 116, 2.8, 30], [122, 146, 2.5, 48], far ? 4 : 16, 0xaeaaa1, 'plain');
  add('plain', sweep([[68, 88, 3.3, 14.5], [68, 88, 3.3, 11], [66, 86, 3.4, 11]], W)); add('window', sweep([[92, 117, 2.8, 30], [92, 117, 2.8, 26]], 0x26313a)); add('plain', sweep([[91, 116, 2.8, 31.2], [91, 116, 2.8, 29.8], [93, 118, 2.8, 29.8]], W));
  if (!far) { // the first seats of the third tier
    for (const [t0, hex] of [[.25, GR], [1.2, BL], [3.4, GR]]) for (let r = 1; r < 12; r++) for (let j = 0; j < 9; j++) { const q = r / 16, t = t0 + j * .035, [x, y, z] = at(91 + 31 * q + 1, 116 + 30 * q + 1, 2.8 - .3 * q, t, 30 + 18 * q + 1.5); add('matte', box(3.2, .5, .5, hex), [x, y, z], Math.atan2(x - C[0], z - C[1])); }
  }
  // the shell seen from the street: a dark steel frame on concrete columns, with broad white galleries round it
  const ST = 0x2b3038, lv = [[9, 1.5], [17.5, 3], [26, 3.6], [34.5, 2.6], [42, 1]], NET = 0x4f9fa3;
  add('plain', sweep([[122.2, 146.2, 2.5, 48], [110, 133, 2.5, 34.6], [108, 131, 2.5, 30]].reverse(), 0x9b9891, M, true));
  add('window', sweep([[116, 139, 2.5, 8.6], [116, 139, 2.5, .2]].reverse(), 0x232c33)); add('window', sweep([[113, 136, 2.5, 26], [113, 136, 2.5, 9.2]].reverse(), 0x2a343b)); add('plain', sweep([[111, 134, 2.5, 34.5], [111, 134, 2.5, 26.2]].reverse(), 0x6c6a66));
  for (const [y, o] of lv) { const a = 124 + o, b = 147 + o, i = y > 40 ? 119 : 108; add('plain', sweep([[i, i + 23, 2.5, y - .7], [a - 2.5, b - 2.5, 2.5, y - .7], [a, b, 2.5, y - .25], [a, b, 2.5, y + .2], [i, i + 23, 2.5, y + .2]], W)); if (!far) { add('clear', sweep([[a - .3, b - .3, 2.5, y + .2], [a - .3, b - .3, 2.5, y + 1.3]], y > 30 ? 0x3f7f86 : 0x31403a)); add('metal', sweep([[a - .35, b - .35, 2.5, y + 1.36], [a - .22, b - .22, 2.5, y + 1.36]], 0x9ea1a2)); } }
  if (!far) add('cloth', sweep([[127.05, 150.05, 2.5, 34.2], [127.05, 150.05, 2.5, 35.3]].reverse(), NET));
  add('paint', sweep([[122.4, 146.4, 2.5, 47.6], [123.4, 147.4, 2.5, 47.6], [123.4, 147.4, 2.5, 48.6], [122.2, 146.2, 2.5, 48.6]], ST));
  const N = far ? 36 : 72;
  for (let i = 0; i < N; i++) {
    const t = (i + .5) / N * PI * 2, t2 = (i + 1.5) / N * PI * 2, tm = (t + t2) / 2, p = (o, y, s = t) => at(124 + o, 147 + o, 2.5, s, y), th = Math.atan2(p(0, 0)[0] - C[0], p(0, 0)[2] - C[1]), sg = far ? 4 : 6;
    add('plain', k.rod(p(-1.4, 0), p(-1.4, 9), .55, 0xbdbab2, .55, far ? 4 : 10));
    add('paint', k.rod(p(-1.4, 9), p(-1.4, 48), .3, ST, .3, sg));
    add('paint', [k.rod(p(-1.2, 42), p(-1.2, 47.8, tm), .2, ST, .2, 4), k.rod(p(-1.2, 47.8, tm), p(-1.2, 42, t2), .2, ST, .2, 4)]); // the ring of triangles under the rim
    if (!far) { add('paint', [k.rod(p(-1.4, 34.4), p(-7, 41.5), .2, ST, .2, 4), k.rod(p(-1.4, 25.6), p(2.6, 26), .16, ST, .16, 4), k.rod(p(-1.4, 22.5), p(2.4, 25.6), .16, ST, .16, 4), k.rod(p(-1.4, 31), p(1.4, 34), .16, ST, .16, 4)]);
      if (i % 3) add('paint', [k.rod(p(-3, 17.7), p(-3, 25.4, t2), .15, ST, .15, 4), k.rod(p(-3, 26.2), p(-3, 33.9, i % 3 === 1 ? t2 : t), .15, ST, .15, 4), k.rod(p(-3, 34.7, t2), p(-3, 41.4), .15, ST, .15, 4)]); }
    if (i % 2 === 0) { add('paint', k.rod(p(-.6, 48), p(1.4, 58), .42, 0xd4d5d3, .32, far ? 5 : 10)); if (!far) add('paint', [k.rod(p(-6, 46.5), p(.6, 53), .18, 0xc7c8c6, .18, 6), k.rod(p(1.3, 57.4), p(-3.2, 56.4), .2, 0xc7c8c6, .2, 6)]); } // posts waiting for the roof
  }
  // site nets and scaffolding on parts of the north and east sides
  if (!far) for (const [t0, n, y, h] of [[4.3, 5, 26, 10], [5.6, 4, 31, 5], [1.9, 4, 21, 15]]) for (let j = 0; j < n; j++) { const a = at(126.6, 149.6, 2.5, t0 + j * .05, y), b = at(126.6, 149.6, 2.5, t0 + (j + 1) * .05, y), l = Math.hypot(b[0] - a[0], b[2] - a[2]), ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); add('cloth', box(l - .15, h, .06, j % 2 ? 0x6f8f7b : 0x7a9784), [(a[0] + b[0]) / 2, y + h / 2, (a[2] + b[2]) / 2], ry); for (let q = 0; q <= 5; q++) add('metal', box(l, .06, .9, 0x8b8d8d), [(a[0] + b[0]) / 2, y + q * h / 5, (a[2] + b[2]) / 2], ry); }
  // tower cranes, where the aerial picture shows them
  const crane = (x, z, h, ry, jib) => { const Y = 0xd08a24, lat = (l, w, y0, n) => { const o = []; for (const a of [-w, w]) for (const b of [-w, w]) o.push(box(.2, l, .2, Y, a, y0 + l / 2, b)); if (!far) for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u = y0 + i * l / n, v = y0 + (i + 1) * l / n; o.push(k.rod([-w, i % 2 ? u : v, s * w], [w, i % 2 ? v : u, s * w], .06, Y, .06, 4), k.rod([s * w, i % 2 ? u : v, -w], [s * w, i % 2 ? v : u, w], .06, Y, .06, 4)); } return o; };
    add('paint', lat(h, .9, 0, Math.round(h / 3)), [x, 0, z], ry); add('paint', put(lat(jib, .6, 0, Math.round(jib / 3)), { rot: [0, 0, -PI / 2] }), [x, h + 1.4, z], ry); add('paint', put(lat(15, .6, 0, 5), { rot: [0, 0, PI / 2] }), [x, h + 1.4, z], ry);
    add('plain', box(3, 3, 1.6, 0x8a8984, -13.5, h, 0), [x, 0, z], ry); add('paint', [box(.4, 8, .4, Y, 0, h + 5, 0), k.rod([0, h + 9, 0], [jib * .7, h + 2, 0], .07, 0x2a2b2c, .07, 4), k.rod([0, h + 9, 0], [-13, h + 2, 0], .07, 0x2a2b2c, .07, 4), box(1.5, 2, 1.5, 0xe6e6e2, 1.4, h - .4, 1.2), k.rod([jib * .55, h + .8, 0], [jib * .55, h - 24, 0], .05, 0x2a2b2c, .05, 4)], [x, 0, z], ry); add('plain', box(5, 1, 5, 0x9a9890, 0, .5, 0), [x, 0, z], ry); };
  for (const q of [[-140, -20, 72, -1.3, 58], [-57, -152, 78, .6, 60], [112, -96, 70, 2.5, 60], [128, 44, 76, .8, 55], [-68, 128, 74, .55, 60]]) crane(...q);
  return { parts: P };
}
