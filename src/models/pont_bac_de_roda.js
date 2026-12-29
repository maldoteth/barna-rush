// Bac de Roda bridge (Santiago Calatrava, 1987), 128 m over the railway: on each side an upright arch by the road and a second one leaning against it, with
// a footway that swells out between them. The road surface is the game's ground, so only what stands above it is built. d along the bridge, n across it.
const D = [.7071, .7071], N = [.7071, -.7071], at2 = (d, n) => [+(D[0] * d + N[0] * n).toFixed(2), +(D[1] * d + N[1] * n).toFixed(2)];
const SIDES = [[1, -6.7], [-1, 3]], HL = 23, rect = (d0, d1, n0, n1) => [at2(d0, n0), at2(d1, n0), at2(d1, n1), at2(d0, n1)];
export const meta = {
  id: 'pont_bac_de_roda', name: 'Pont de Bac de Roda',
  about: 'One of Santiago Calatrava’s first bridges, from 1987. It joined two districts that the railway had kept apart.',
  kind: 'landmark', at: [41.41618, 2.19247], covers: [],
  solid: SIDES.flatMap(([s, c]) => [rect(c - HL - 1, c + HL + 1, s * 7.4, s * 8.5), rect(c - 29, c - 23, s * 12.5, s * 16.5), rect(c + 23, c + 29, s * 12.5, s * 16.5)]),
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
  const W = 0xe6e5df, W2 = 0xd2d0c8, RISE = 11.2, P3 = (d, n, y) => { const [x, z] = [D[0] * d + N[0] * n, D[1] * d + N[1] * n]; return [x, y, z]; }, m = far ? 10 : 36, ry = Math.atan2(-D[1], D[0]);
  /** box beam along a list of points; section turned to lean by the given sideways vector */
  const beam = (pts, w, h, lean, s, hex) => { const R = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t); t.forEach((v, j) => t[j] = v / l); const c = [N[0] * Math.cos(lean), Math.sin(lean) * -s, N[1] * Math.cos(lean)], u = [c[1] * t[2] - c[2] * t[1], c[2] * t[0] - c[0] * t[2], c[0] * t[1] - c[1] * t[0]], k0 = typeof w === 'function' ? w(i / (pts.length - 1)) : w, k1 = typeof h === 'function' ? h(i / (pts.length - 1)) : h; return [[-1, -.55], [-.6, -1], [.6, -1], [1, -.55], [1, .55], [.6, 1], [-.6, 1], [-1, .55]].map(([p0, q]) => p.map((v, j) => v + c[j] * p0 * k0 / 2 + u[j] * q * k1 / 2)); }); add('paint', k.skin(R.map(r => r.reverse()), hex, { closeU: true, smooth: false })); };
  for (const [s, c] of SIDES) {
    const nIn = s * 7.95, arch = f => 1 - (2 * f - 1) ** 2, inner = [], outer = [];
    for (let i = 0; i <= m; i++) { const f = i / m; inner.push(P3(c - HL + f * 2 * HL, nIn, .75 + RISE * arch(f) ** .93)); const q = arch(f); outer.push(P3(c - 27.5 + f * 55, nIn + s * (1.15 + 6.6 * (1 - q ** .95)), .2 + (RISE + .55) * q ** .9)); }
    const thick = f => 1.0 - .35 * arch(f); beam(inner, .62, thick, 0, s, W); beam(outer, .8, f => 1.35 - .6 * arch(f), .9, s, W);
    // ties between the two arches near the crown, and one flat plate where they meet
    for (let i = 0; i <= (far ? 4 : 12); i++) { const f = .22 + .56 * i / (far ? 4 : 12), a = inner[Math.round(f * m)], b = outer[Math.round(f * m)]; add('paint', k.rod(a, b, .14, W, .14, 6)); }
    // foot walk: a leaf-shaped deck with a ribbed rim
    const edge = f => s * (11.6 + 5.6 * Math.sin(f * PI) ** 1.1), deck = [], n = far ? 8 : 30, d0 = c - 25, L = 50; for (let i = 0; i <= n; i++) deck.push(at2(d0 + L * i / n, s * 8.5)); for (let i = n; i >= 0; i--) deck.push(at2(d0 + L * i / n, edge(i / n))); add('plain', prism(deck, .02, .16, 0xc6bca9));
    const rim = (y0, y1, o, w, hex, slot) => { const a = []; for (let i = 0; i <= n; i++) a.push(at2(d0 + L * i / n, edge(i / n) + s * o)); for (let i = n; i >= 0; i--) a.push(at2(d0 + L * i / n, edge(i / n) + s * (o + w))); add(slot, prism(a, y0, y1, hex)); };
    rim(.02, .42, 0, .5, W2, 'plain'); rim(.02, .2, .5, 1.1, W, 'paint'); if (!far) { rim(1.12, 1.2, .34, .09, W, 'metal'); for (const y of [.6, .78, .96]) rim(y, y + .03, .3, .03, W, 'metal'); for (let i = 0; i <= 34; i++) { const [x, z] = at2(d0 + L * i / 34, edge(i / 34) + s * .32); add('paint', box(.08, .85, .16, W, 0, .75, 0), [x, 0, z], ry); if (i < 34) { const [u, v] = at2(d0 + L * (i + .5) / 34, edge((i + .5) / 34) + s * 1.05); add('matte', box(.5, .02, .8, 0x4b4a46, 0, .21, 0), [u, 0, v], ry); } } }
    // girder by the road that takes the upright hangers, with its dark grille
    { const [x, z] = at2(c, nIn); add('paint', box(2 * HL + 2, .7, .95, W, 0, .37, 0), [x, 0, z], ry); add('matte', box(2 * HL - 1, .3, 1, 0x3a3a38, 0, .36, 0), [x, 0, z], ry); add('paint', box(2 * HL + 2.4, .08, 1.2, W, 0, .74, 0), [x, 0, z], ry); }
    for (const e of [-1, 1]) { const [x, z] = at2(c + e * (HL + 1.6), nIn); add('plain', box(3.4, 1.5, 1.3, W2, 0, .75, 0), [x, 0, z], ry); const [u, v] = at2(c + e * 26.6, s * 15); add('plain', box(4.6, .9, 2.6, W2, 0, .45, 0), [u, 0, v], ry); }
    // hangers: upright pairs from the inner arch, slanting ones from the outer arch to the rim
    const h = far ? 8 : 26; for (let i = 1; i < h; i++) { const f = i / h, a = P3(c - HL + f * 2 * HL, nIn, .75 + RISE * arch(f) ** .93 - .3); if (a[1] < 1.6) continue; add('metal', far ? k.rod(P3(c - HL + f * 2 * HL, nIn, .7), a, .05, W, .05, 3) : [k.rod(P3(c - HL + f * 2 * HL, nIn - .16, .7), a, .032, W, .032, 5), k.rod(P3(c - HL + f * 2 * HL, nIn + .16, .7), a, .032, W, .032, 5)]); const q = arch(f), o = P3(c - 27.5 + f * 55, nIn + s * (1.15 + 6.6 * (1 - q ** .95)), .1 + (RISE + .55) * q ** .9), dd = (c - 27.5 + f * 55 - d0) / L; if (dd > .06 && dd < .94) add('metal', k.rod(P3(d0 + dd * L, edge(dd) + s * .8, .2), o, .04, W, .04, far ? 3 : 6)); }
  }
  // approaches: solid parapets on both sides up to the ends
  for (const [s, c] of SIDES) for (const [a, b] of [[-63, c - HL - 3.2], [c + HL + 3.2, 63]]) { const [x, z] = at2((a + b) / 2, s * 7.95); add('plain', box(b - a, .8, .5, W2, 0, .4, 0), [x, 0, z], ry); if (!far) { add('metal', box(b - a, .1, .14, 0xb9bcbc, 0, 1.05, 0), [x, 0, z], ry); for (let i = 0; i < (b - a) / 2.5; i++) add('metal', box(.1, .3, .1, 0xb9bcbc, i * 2.5 + 1 - (b - a) / 2, .9, 0), [x, 0, z], ry); } }
  return { parts: P, extra: flood('bacroda', ['paint'], .35, 12) };
}
