// The solar pergola of the Fòrum (Elías Torres and José Antonio Martínez Lapeña, 2004): a sheet of solar cells as big as a football pitch, tilted 35 degrees
// to the south on four leaning concrete piers. s runs along it, eastwards, t up the slope, northwards; plan taken from OpenStreetMap.
const AX = [.9886, .1511], HL = 57.6, DZ = 39, LOW = 11, TAN = Math.tan(35 * Math.PI / 180), SLOPE = DZ / Math.cos(35 * Math.PI / 180);
const at3 = (s, t, up = 0) => [AX[0] * s, LOW + t / SLOPE * DZ * TAN + up, AX[1] * s + 19.6 - t / SLOPE * DZ];
const PIERS = [[-31, 1], [-20, -1], [18, 1], [29, -1]], foot = (s, z, a, b) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([x, y]) => [+(AX[0] * s + x).toFixed(2), +(AX[1] * s + z + y).toFixed(2)]);
export const meta = {
  id: 'placa_fotovoltaica', name: 'Placa fotovoltaica del Fòrum',
  about: 'A tilted roof of solar cells nearly as big as a football pitch, high above the boats of Port Fòrum.',
  kind: 'landmark', at: [41.41147, 2.22811], covers: [[[-57, -28.5], [-57, 11], [57.5, 28.8], [57, -11]]], solid: PIERS.map(([s, d]) => foot(s, d > 0 ? 6 : -9, 2.6, 3)),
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
  const CO = 0xb9b4a8, ST = 0x9da2a4, up = [0, Math.cos(35 * PI / 180), Math.sin(35 * PI / 180)];
  /** bar between two points with a rectangular section: w level, h across */
  const bar = (a, b, w, h, hex, slot = 'paint', w1 = w, h1 = h) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), hz = Math.hypot(d[0], d[2]) || 1e-6, s = hz < 1e-3 ? [1, 0, 0] : [d[2] / hz, 0, -d[0] / hz], u = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]].map(v => v / l); add(slot, k.skin([[a, w, h], [b, w1, h1]].map(([p, W, H]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => p.map((v, c) => v + s[c] * W * i / 2 + u[c] * H * j / 2))), hex, { closeU: true, smooth: false })); };
  // ten long strips of cells with gaps between them
  const n = 10, gap = .9, w = (SLOPE - 5.2 - gap * (n - 1)) / n; for (let i = 0; i < n; i++) { const t0 = i * (w + gap), t1 = t0 + w, q = (s, t, o) => { const p = at3(s, t); return [p[0], p[1] + up[1] * o, p[2] + up[2] * o]; };
    const top = k.skin([[q(-HL, t0, .3), q(HL, t0, .3)], [q(-HL, t1, .3), q(HL, t1, .3)]], 0x1b2c4d), bot = k.skin([[q(-HL, t1, .12), q(HL, t1, .12)], [q(-HL, t0, .12), q(HL, t0, .12)]], 0x77808a); add('glass', top); add('matte', bot);
    for (const t of [t0, t1]) bar(q(-HL, t, .2), q(HL, t, .2), .22, .34, 0xc6c9c8); if (!far) { for (let s = -HL; s <= HL + .1; s += HL / 24) bar(q(s, t0, .33), q(s, t1, .33), .09, .05, 0xaeb4b8); bar(q(-HL, (t0 + t1) / 2, .33), q(HL, (t0 + t1) / 2, .33), .07, .05, 0xaeb4b8); } }
  // open ladder along the top edge
  for (let i = 0; i <= 14; i++) { const s = -HL + i * HL * 2 / 14; bar(at3(s, 0, -.7), at3(s, SLOPE, -.7), .5, .8, ST); if (i < 14 && !far) { const a = at3(s, 6, -.8), b = at3(s + HL / 7, 14, -.8); bar(a, b, .16, .16, ST); bar(at3(s + HL / 7, 24, -.8), at3(s, 32, -.8), .16, .16, ST); } }
  bar(at3(-HL, SLOPE, 0), at3(HL, SLOPE, 0), 1, .9, 0xd9d9d2); bar(at3(-HL, SLOPE - 4.6, 0), at3(HL, SLOPE - 4.6, 0), .6, .6, 0xd9d9d2); for (const t of [8, 20, 32, 42]) bar(at3(-HL, t, -1.7), at3(HL, t, -1.7), .7, 1.3, ST);
  // piers: broad slabs that lean towards each other, a deep beam on their heads
  for (const [s, d] of PIERS) { const z = AX[1] * s + (d > 0 ? 6 : -9), x = AX[0] * s, t = d > 0 ? 15 : 36, h = at3(s + (d > 0 ? 5 : -5), t, -2.4); bar([x, .9, z], h, 4.6, 5.4, CO, 'plain', 2.6, 3); add('plain', box(6, .5, 7, 0xa8a397, x, .25, z)); if (d > 0) bar([x, .9, z], at3(s + 5, 33, -2.4), 3.6, 4, CO, 'plain', 2.2, 2.4); }
  for (const s of [-26, 24]) bar(at3(s, 5, -2.9), at3(s, 40, -2.9), 2, 1.8, CO, 'plain');
  // rail of the raised square below it
  if (!far) for (let i = 0; i <= 2; i++) bar(at3(-HL, SLOPE - i * .8, 1.1), at3(HL, SLOPE - i * .8, 1.1), .06, .06, 0xc3c6c6);
  return { parts: P };
}
