// The former telephone exchange on the corner of Fontanella and Portal de l'Àngel (Francesc Nebot, 1927-28): cream stone over a rusticated
// foot, a giant order through five floors, two floors set back, and a square tower with an arched belvedere over the corner.
const R = [[-.4, -18.8], [-11.2, -2.2], [-9.7, 14.4], [-1.1, 23.9], [26, -1], [22.9, -4.8]];

export const meta = {
  id: 'telefonica_bcn', name: 'Telefònica building',
  about: 'In May 1937 a fight for this telephone exchange began the street battles that George Orwell describes in Homage to Catalonia.',
  kind: 'landmark', at: [41.3870, 2.17179], covers: [[[-.4, -19.8], [-12.2, -2.3], [-10.6, 15], [-1.1, 25], [27, -.8], [23.3, -5.6]]],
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
  const C = 0xcfc3a8, T = 0xdad0b8, D = 0xb9ad93, o1 = { hex: C, trim: T, frame: 0x2f3a3c, d: .55 };
  // foot, 9.6 m: rusticated, square shop openings, the great arch in the middle of the corner front
  sides(R, 0, (l, i) => { if (i > 2 && i !== 3) return i === 4 || i === 5 ? null : null; const n = Math.max(2, Math.round(l / 4.4)), corner = i === 1; const g = wall(l, 9.6, corner ? [{ y: .1, h: 7.6, w: 5.8, rise: 'round', xs: [0], mull: 4, tran: 3 }, { y: .2, h: 4.2, w: 2.2, xs: [-l / 2 + 2.6, l / 2 - 2.6] }, { y: 6, h: 2.3, w: 1.9, xs: [-l / 2 + 2.6, l / 2 - 2.6] }] : [{ y: .2, h: 4.4, w: 2.7, n }, { y: 6, h: 2.4, w: 2.3, n }], { ...o1, trim: T, d: .8 }); if (!far) for (let y = .9; y < 9.4; y += .82) { const N = corner ? [[-l / 2 + .75, 1.5], [l / 2 - .75, 1.5], [-4, 1.1], [4, 1.1]] : Array.from({ length: n + 1 }, (_, j) => [(j / n - .5) * (l - .6), l / n - 3.1]); for (const [x, w] of N) if (w > .3) g.plain.push(box(w, .72, .16, y % 1.64 < .82 ? C : 0xc9bda2, x, y, .06)); } return g; });
  band(R, 9.6, .55, .55, T); band(R, 9.2, .4, .25, D);
  // five floors behind giant pilasters
  const y1 = 10.15, FL = [0, 3.75, 7.4, 11, 14.6];
  sides(R, y1, (l, i) => { if (i > 3) return null; const n = Math.max(2, Math.round(l / 4.4)), g = wall(l, 18.6, FL.map((y, f) => ({ y: y + .75, h: 2.35, w: f % 2 ? 2.35 : 2.35, n, mull: 3, tran: 1, sill: 1, balcony: f === 0 })), o1); for (let j = 0; j <= n; j++) { const x = (j / n - .5) * (l - 1.1); g.plain.push(box(1.05, 17.3, .42, T, x, 8.65, .16), box(1.3, .5, .55, T, x, 17.5, .2), box(1.3, .6, .55, T, x, .3, .2)); if (!far) g.plain.push(box(.1, 15.6, .06, D, x - .22, 8.6, .39), box(.1, 15.6, .06, D, x + .22, 8.6, .39)); } if (!far) for (let j = 0; j < n; j++) for (const y of FL.slice(1)) g.plain.push(box(l / n - 1.3, .5, .1, D, (j - (n - 1) / 2) * l / n, y + .15, .04)); return g; });
  const y2 = y1 + 18.6; band(R, y2 - .5, .5, .5, T); band(R, y2, .35, 1.05, T); band(R, y2 + .35, .4, .75, D); if (!far) sides(R, y2 - .28, (l, i) => i > 3 ? null : { plain: k.row(Math.floor(l / .62), [.62, 0, 0], () => box(.3, .28, .5, T, 0, 0, .72)) });
  // two floors set back, with a balustrade in front
  const B = grow(R, -2.3), y3 = y2 + .7; if (!far) sides(grow(R, -.35), y3, (l, i) => i > 3 ? null : { plain: k.balustrade(l - .2, 1, T, .42) }); else band(R, y3, .9, -.35, T);
  sides(B, y3, (l, i) => i > 3 ? null : wall(l, 7, [{ y: 1, h: 2, w: 1.9, n: Math.max(2, Math.round(l / 3.6)), mull: 2 }, { y: 4.3, h: 1.9, w: 1.9, n: Math.max(2, Math.round(l / 3.6)), mull: 2 }], o1)); band(B, y3 + 7, .5, .6, T); band(B, y3 + 3.4, .25, .2, T);
  add('stone', [prism(grow(R, -.9), 0, y3, 0xa79c86), prism(grow(B, -.6), y3 - .1, y3 + 7.2, 0xa79c86)]); add('stone', prism(R.slice(3).concat([R[0]]), .05, y2, 0xb3a78f));
  // the tower over the corner: a plinth with three windows, then the belvedere
  { const cx = -5.2, cz = 5.9, ry = Math.atan2(-16.6, 1.5), s1 = [[-4.6, -4.6], [4.6, -4.6], [4.6, 4.6], [-4.6, 4.6]], co = Math.cos(ry), si = Math.sin(ry), tw = Q => Q.map(([x, z]) => [cx + x * co + z * si, cz - x * si + z * co]), sq = a => tw([[-a, -a], [a, -a], [a, a], [-a, a]]), yt = y3 + 3.4;
    sides(sq(4.7), yt, l => wall(l, 7.4, [{ y: 4, h: 2.1, w: 1.7, n: 3, mull: 1 }], o1)); add('stone', prism(sq(4.2), yt, yt + 7.3, 0xb3a78f)); band(sq(4.7), yt + 2.9, .3, .3, T); band(sq(4.7), yt + 7.2, .5, .7, T); band(sq(4.7), yt + 7.7, .5, .2, D);
    sides(sq(3.7), yt + 8.2, l => { const g = wall(l, 8.2, [{ y: 1, h: 5.4, w: 2.7, xs: [0], rise: 'round', mull: 3, tran: 4 }], { ...o1, pane: 0x2a4a8c }); for (const s of [-1, 1]) g.plain.push(box(1.1, 7, .3, T, s * (l / 2 - .75), 3.6, .1)); if (!far) g.plain.push(box(3.6, .3, .3, T, 0, .85, .1)); return g; }); add('stone', prism(sq(3.2), yt + 8.2, yt + 16.2, 0xb3a78f)); band(sq(3.7), yt + 16.2, .4, .4, T); band(sq(3.7), yt + 16.6, .4, .85, T); add('plain', prism(sq(3.6), yt + 16.6, yt + 17.6, D)); add('metal', cyl(.05, .08, 6, 0x55585a, 6, cx, yt + 20.5, cz)); if (!far) add('metal', put(k.torus(.9, .05, 0x55585a), { at: [cx, yt + 21.6, cz] })); }
  if (!far) sides(R, 5.3, (l, i) => i > 2 ? null : { metal: [-1, 1].map(s => box(.12, .7, .5, 0x26282a, s * 3.7, .2, .35)), glow: [-1, 1].map(s => box(.32, .6, .32, 0xffd9a0, s * 3.7, .15, .68)) });
  return { parts: P };
}
