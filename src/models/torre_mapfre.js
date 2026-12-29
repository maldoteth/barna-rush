// Torre Mapfre (Iñigo Ortiz and Enrique de León, 1992): the darker twin of Hotel Arts, 154 m, forty floors that each lean out like a tray.
const Q = [[0, 23.4], [23.5, 0], [0, -23.4], [-23.5, 0]];
export const meta = {
  id: 'torre_mapfre', name: 'Torre Mapfre',
  about: "It is exactly as tall as Hotel Arts beside it, 154 metres, and has the highest helicopter landing pad in Spain.",
  kind: 'landmark', at: [41.38778, 2.19735], covers: [Q.map(p => p.map(v => v * 1.05))],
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
  const band = (R, y, h, out, hex, slot = 'plain') => add(slot, prism(grow(R, out), y, y + h, hex, [grow(R, -.3)]));
  const F = 3.5, n = 39, y0 = 8.4, H = y0 + n * F, S = 0xaaa69c;
  sides(grow(Q, -1.5), 0, l => ({ curtain: card(l, H, 0, H / 2, 0, 0x33444c) }));
  // spandrels: each a sloping apron, wider at the top
  for (let j = 0; j <= n; j++) { const y = y0 + j * F - 1.1; if (far && j % 2) { continue; } const a = grow(Q, -1.35), b = grow(Q, -.35), h = far ? 1.9 : 1.55, V = []; a.forEach((p, i) => { const i2 = (i + 1) % 4, q = a[i2], r = b[i2], s = b[i]; V.push(p[0], y, p[1], q[0], y, q[1], r[0], y + h, r[1], p[0], y, p[1], r[0], y + h, r[1], s[0], y + h, s[1]); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); if (area(Q) > 0) for (let i = 0; i < V.length; i += 9) for (let c = 0; c < 3; c++) { const t = g.attributes.position.array; [t[i + 3 + c], t[i + 6 + c]] = [t[i + 6 + c], t[i + 3 + c]]; } g.computeVertexNormals(); add('metal', paint(g, j % 2 ? S : 0xb3afa5)); add('plain', prism(b, y + h - .06, y + h, 0x8d8a82, [grow(Q, -1.6)])); }
  if (!far) sides(grow(Q, -1.42), y0, l => ({ metal: k.row(14, [l / 14, 0, 0], () => box(.09, H - y0, .1, 0x3a4246, 0, (H - y0) / 2, 0)) }));
  const T = grow(Q, -5.5); add('metal', prism(T, H - .5, H + 9.2, 0x9d988d)); band(T, H + 9.2, .5, .3, S, 'metal'); band(Q, H + .3, .6, -.2, S, 'metal'); add('metal', cyl(.1, .16, 9, 0x8a8d8d, 6, 1, H + 13.5, 0));
  add('window', prism(grow(Q, -3.4), .3, y0 - 1, 0x232d32)); sides(grow(Q, -.8), 0, l => ({ plain: k.row(6, [(l - 1.2) / 5, 0, 0], () => box(1.1, y0 - .9, 1.1, 0xa39f95, 0, (y0 - .9) / 2, -.5)) })); add('plain', prism(grow(Q, .6), 0, .3, 0xa39f95));
  const g = P.curtain; delete P.curtain; return { parts: P, extra: [{ geo: merge(g), mat: quiet('mapfre', .6) }] };
}
