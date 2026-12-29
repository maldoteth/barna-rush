// The department store on the east side of Plaça de Catalunya: a long blind front of pale stone, rounded at both ends, with a few narrow
// windows, a blank stair tower, and at the Fontanella end five floors of dark strips that run round the corner. No sign.
const FRONT = [[43.4, 18.4, 0], [19.6, 54.4, 16], [-52, -22.2, 16.2], [-48.9, -38.3, 16.2], [-25.5, -49.9, 0]], REAR = [[-11, -20.9], [12, -1.9]];
/** corners rounded with the given radius, cut in pieces of about `step` metres */
const rounded = (P, step) => { const out = []; P.forEach(([x, z, r], i) => { if (!r) return out.push([x, z]); const [ax, az] = P[i - 1], [bx, bz] = P[i + 1], u = Math.hypot(ax - x, az - z), v = Math.hypot(bx - x, bz - z), a = [(ax - x) / u, (az - z) / u], b = [(bx - x) / v, (bz - z) / v], half = Math.acos(a[0] * b[0] + a[1] * b[1]) / 2, t = r / Math.tan(half), m = [a[0] + b[0], a[1] + b[1]], ml = Math.hypot(...m), c = [x + m[0] / ml * r / Math.sin(half), z + m[1] / ml * r / Math.sin(half)], s = [x + a[0] * t, z + a[1] * t], e = [x + b[0] * t, z + b[1] * t], a0 = Math.atan2(s[1] - c[1], s[0] - c[0]); let d = Math.atan2(e[1] - c[1], e[0] - c[0]) - a0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; const n = Math.max(2, Math.round(Math.abs(d) * r / step)); for (let j = 0; j <= n; j++) { const q = a0 + d * j / n; out.push([c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r]); } }); return out; };
const OUT = [...rounded(FRONT, 4), ...REAR].map(p => p.map(v => +v.toFixed(2))), BLOCK = [[-25.5, -49.9], [27.8, -76.3], [41, -49.9], [32.4, -42.7], [11.6, -32.4], [20.2, -22.4], [23.7, -11.5], [12, -1.9], [-11, -20.9]];

export const meta = {
  id: 'corte_ingles', name: 'Department store on Plaça de Catalunya',
  about: "Behind this long stone front with hardly a window lie nine floors of shop, one above the other.",
  kind: 'landmark', at: [41.3877, 2.1713],
  covers: [[[43.4, 18.4], [31, 39.5], [19.6, 46], [5, 40], [-53, -22], [-50, -39], [28.2, -77.2], [41.8, -50], [33, -42], [12.6, -32], [21.5, -22.5], [24.5, -11.5], [12.6, -1.6]]],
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
  const band = (R, y, h, out, hex, slot = 'plain') => add(slot, prism(grow(R, out), y, y + h, hex, [grow(R, -.3)]));
  const S = 0xbfb8ac, S2 = 0xb2aca0, DARK = 0x2a2c2e, H = 26.4, TOWER = 34, step = far ? 5 : 2.4;
  // the front as short pieces, so that it can bend
  const line = []; { const R = rounded(FRONT, step); for (let i = 0; i < R.length - 1; i++) { const [a, b] = [R[i], R[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / (far ? 9 : 3.3))); for (let j = 0; j < n; j++) line.push([0, 1].map(e => [a[0] + (b[0] - a[0]) * (j + e) / n, a[1] + (b[1] - a[1]) * (j + e) / n])); } }
  const toTower = p => ((p[0] + 10.9) * .683 + (p[1] - 21.8) * .73);                    // metres along the front from the south edge of the tower: positive towards Fontanella
  line.forEach(([a, b], i) => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * -1, nz = dx / l * -1, ry = Math.atan2(nx, nz), d = toTower(m), south = d > 0 || m[0] > 18, east = m[0] > 22 && m[1] < 45, tower = !south && d > -13 && m[0] < 0, o = { stone: [], window: [], metal: [], plain: [], glow: [], glass: [], paint: [] }, w = l + .03;
    o.window.push(card(w, 4.1, 0, 2.35, -.7)); o.metal.push(box(w, .35, .8, DARK, 0, .17, -.35)); if (!far) o.metal.push(box(.1, 4.1, .12, 0x6d7071, -l / 2, 2.35, -.66));
    o.plain.push(box(w, .42, 3, 0x8d8a83, 0, 4.75, .85)); o.metal.push(box(w, .5, .08, 0x55585a, 0, 4.76, 2.38)); if (!far) o.glow.push(box(w * .86, .04, .22, 0xffe3b0, 0, 4.53, 1.2), box(w * .5, .04, .16, 0xffe9c4, 0, 4.53, .2));
    if (south && (east || d > 17 || m[0] > 18)) {                                       // dark strips round the Fontanella corner; the stone steps down towards them
      const solid = east || m[0] > 18 || d > 23 ? 7.4 : 11.6; o.stone.push(box(w, solid - 4.9, .6, S, 0, (solid + 4.9) / 2, -.3)); const n = 5, dh = (H - 7.4) / n;
      for (let j = 0; j < n; j++) { const y = 7.4 + j * dh; if (y + dh * .5 < solid) continue; o.window.push(card(w, 1.7, 0, y + .85, -1.55)); o.stone.push(box(w, dh - 1.6, .5, S2, 0, y + 1.6 + (dh - 1.6) / 2, -.25)); o.plain.push(box(w, .14, 1.5, 0x4a4a48, 0, y + 1.62, -.85)); if (!far) o.metal.push(box(w, .1, .1, 0x3a3c3d, 0, y + .62, -.2)); }
      o.plain.push(box(w, .3, .9, S, 0, H + .1, -.35));
    } else {
      const top = tower ? TOWER : 23.1, h = top - 4.9, holes = []; if (!tower && !far && l > 1.7) for (let f = 0; f < 5; f++) if (hash(i, f + 3) > (Math.abs(d + 30) < 60 ? .52 : .7)) holes.push({ y: 2 + f * 3.25, w: .85, h: 2.3 });
      const c = hash(i, 9) > .5 ? S : 0xc4bdb1, g = k.wallWith(w, h, .6, c, holes.map(q => ({ x: 0, rise: 'flat', ...q }))); o.stone.push(put(g, { at: [0, 4.9, -.3] })); for (const q of holes) { o.window.push(card(q.w, q.h, 0, 4.9 + q.y + q.h / 2, -.45)); o.paint.push(box(.05, q.h, .05, DARK, 0, 4.9 + q.y + q.h / 2, -.42)); }
      if (far && !tower && i % 2) for (const y of [8, 11.3, 14.5, 17.8]) o.window.push(card(.9, 2.3, 0, y, .02));
      if (!tower) { o.window.push(card(w, 1.6, 0, 23.9, -.75)); o.plain.push(box(w, .16, 1.1, S2, 0, 23.12, -.45), box(w, 1.7, .6, S, 0, 25.55, -.2), box(w, .22, .9, 0xcfc5b5, 0, H + .1, -.15)); if (!far) o.metal.push(box(.09, 1.6, .1, DARK, -l / 2, 23.9, -.7)); }
    }
    for (const t in o) add(t, o[t], [m[0], 0, m[1]], ry);
  });
  // the tower stands a little forward and goes on behind the wall; roofs
  { const u = [.683, .73], n = [-.73, .683], q = (s, t) => [-10.9 + u[0] * s + n[0] * t, 21.8 + u[1] * s + n[1] * t]; add('stone', prism([q(0, .25), q(0, -8), q(-13, -8), q(-13, .25)], 4.95, TOWER, S)); add('plain', prism([q(.15, .4), q(.15, -8.2), q(-13.15, -8.2), q(-13.15, .4)], TOWER, TOWER + .3, 0xcfc5b5)); }
  const inner = grow(OUT, -.7), roof = grow(OUT, -6.5); add('plain', prism(inner, H - .5, H - .1, 0x86827a)); add('plain', prism(grow(OUT, -2.1), 0, H - .3, 0x8f8a80));
  add('metal', prism(roof, H - .1, H + 3.2, 0x9b9c98)); if (!far) for (let i = 0; i < 12; i++) add('metal', box(2 + hash(i, 1) * 2, 1.6, 2, 0x8c8f90), [-24 + i * 3.2 + hash(i, 2) * 2, H + 4, -14 + i * 3.1], .8);
  // the older house on the Ronda de Sant Pere, joined to the shop
  sides(BLOCK, 0, (l, i) => i > 1 ? null : wall(l, 27.5, [{ y: .4, h: 3.9, w: 2.9, n: Math.round(l / 4.3), mull: 1 }, ...[6, 9.6, 13.2, 16.8, 20.4, 24].map(y => ({ y, h: 2.4, w: 1.3, n: Math.round(l / 2.9), sill: 1 }))], { hex: 0xbdb19d }));
  add('stone', prism(grow(BLOCK, -.42), .1, 27.2, 0xa89c88)); band(BLOCK, 27.4, .7, .5, 0xc9bda8); band(BLOCK, 4.9, .4, .25, 0xc9bda8); add('metal', prism(grow(BLOCK, -6), 27.2, 30.4, 0x9b9c98));
  return { parts: P };
}
