// Hotel Arts (SOM, Bruce Graham, 1992-94): 154 m, a blue-green glass box standing free inside a white steel cage with crosses four floors high.
const Q = [[0, 24.4], [24.4, 0], [0, -24.4], [-24.4, 0]];
export const meta = {
  id: 'hotel_arts', name: 'Hotel Arts',
  about: "The steel frame stands outside the glass without any cladding, and its pillars rest in a sheet of water below the street.",
  kind: 'landmark', at: [41.38689, 2.19622], covers: [Q.map(p => p.map(v => v * 1.05))],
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
  const H = 146, F = 3.32, W = 0xd4d6d4, core = grow(Q, -1.7), y0 = 9;
  const glass = []; { const n = Math.round((H - y0) / F); sides(core, 0, l => { const g = card(l, H, 0, H / 2, 0, 0x55808c); return { curtain: g, plain: far ? [] : Array.from({ length: n }, (_, j) => box(l, .85, .12, j % 4 === 3 ? 0xb9c4c3 : 0x8fa5a6, 0, y0 + j * F + .4, .06)) }; }); }
  sides(Q, 0, l => { const o = [], bays = 4, x = i => (i / bays - .5) * (l - .7), b4 = F * 4; for (let i = 0; i <= bays; i++) o.push(box(i % bays ? .42 : .7, H + 5, i % bays ? .42 : .7, W, x(i), (H + 5) / 2, -.35)); for (let y = y0, j = 0; y < H + 5; y += F, j++) if (j % 4 === 0) o.push(box(l, .55, .4, W, 0, y, -.3)); else if (!far) o.push(box(l, .16, .22, 0xc4c8c7, 0, y, -.35));
    for (let y = y0; y + b4 < H + 4; y += b4) for (const [i, e] of [[0, 1], [3, 4]]) for (const [a, b] of [[x(i), x(e)], [x(e), x(i)]]) o.push(k.rod([a, y, -.3], [b, y + b4, -.3], .19, W, .19, far ? 3 : 5)); if (!far) for (let i = 0; i <= bays; i++) for (let y = y0; y < H; y += b4) o.push(box(.18, .18, 1.5, W, x(i), y, -1.1)); return { paint: o }; });
  add('metal', prism(core, H - .2, H + .2, 0x7d8586)); add('paint', prism(grow(Q, -9), H, H + 6.5, 0xb7bcbb)); add('metal', cyl(.12, .18, 8, W, 6, 2, H + 10, -3)); band(Q, H + 4.6, .5, .05, W, 'paint'); add('plain', prism(grow(Q, -.2), 0, .6, 0xa9a397)); add('window', prism(grow(Q, -3), .5, y0, 0x26343a)); band(Q, y0 - .7, .7, .8, 0xc8c8c2);
  if (!far) sides(Q, y0 - .75, l => ({ glow: k.row(5, [6.4, 0, 0], () => box(1.6, .05, .2, 0xffe2b0, 0, 0, -.8)) }));
  const g = P.curtain; delete P.curtain; return { parts: P, extra: [{ geo: merge(g), mat: quiet('arts', .6) }] };
}
