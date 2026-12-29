// Poble Espanyol (Puig i Cadafalch, Folguera, Reventós and the painter Utrillo, 1929): the gate of Sant Vicent from the walls of Ávila, two round towers joined
// by a high arch, and the town wall with its half-round towers along the road. The houses behind it stay as the map has them.
const G = [-107.6, -15.6], N = [-.45, -.893], R1 = Math.atan2(N[0], N[1]), loc = (x, z) => [+(G[0] + Math.cos(R1) * x + Math.sin(R1) * z).toFixed(2), +(G[1] - Math.sin(R1) * x + Math.cos(R1) * z).toFixed(2)];
const GR = [[-10, -8.4], [-10, 1.5], [-8.6, 4.2], [-6, 5.2], [-3.6, 4.2], [-2.4, 1.5], [2.4, 1.5], [3.6, 4.2], [6, 5.2], [8.6, 4.2], [10, 1.5], [10, -8.4]].map(p => loc(...p));
const WEST = [[-114.6, -11.2], [-129.2, 5.8], [-139.2, 10.8], [-141.8, 16], [-147.2, 20.2]], EAST = [[-100, -19.6], [-94.8, -20.6], [-74, -29.2], [-52.7, -29.9], [-47.7, -32.2], [-38.5, -25.7], [-20.3, -24.7], [-7.6, -21.7], [-1, -23.2], [4.8, -18], [25.4, -10.4]];
const strip = (L, d) => [...L, ...L.map(([x, z]) => [x + N[0] * d, z + N[1] * d]).reverse()];
export const meta = {
  id: 'poble_espanyol', name: 'Poble Espanyol',
  about: 'The gate copies one in the walls of Ávila. Behind it stand copies of houses from all over Spain, built for the fair of 1929.',
  kind: 'landmark', at: [41.3690, 2.1480], covers: [GR], solid: [GR, strip(WEST, .9), strip(EAST, .9)],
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
  const S = 0xa38c7d, S2 = 0x94806f, S3 = 0xb09a8a, sg = far ? 12 : 36;
  const at = (g, slot = 'stone') => add(slot, g, [G[0], 0, G[1]], R1);
  /** rough courses: shade blocks by place */
  const rough = g => shade(g, (x, y, z, c) => c.multiplyScalar(.9 + .2 * hash(Math.round(x * 1.3 + z), Math.round(y * 1.6))));
  const merl = (x, z, ry, w = .95) => [box(w, 1.05, .6, S3, 0, 0, 0), put(k.spire(w * .5, 0, .35, S3), { at: [0, .52, 0], scale: [1, 1, .62] })].map(g => put(g, { at: [x, 17.9, z], rot: [0, ry, 0] }));
  for (const s of [-1, 1]) { const x = s * 6, z = 1.5; at(rough(cyl(3.7, 3.95, 17.4, S, sg, x, 8.7, z))); at(rough(box(7.6, 17.4, 9.6, S, x, 8.7, -3.4))); at(cyl(3.85, 3.85, .3, S3, sg, x, 16.4, z)); at(cyl(3.3, 3.3, .1, 0x7a6d62, sg, x, 17.42, z), 'plain'); for (let i = 0; i < (far ? 5 : 9); i++) { const a = (i / (far ? 4 : 8) - .5) * PI * 1.12; at(merl(x + Math.sin(a) * 3.45, z + Math.cos(a) * 3.45, a)); } for (const q of [-2.4, -5, -7.6]) for (const e of [-1, 1]) at(merl(x + e * 3.5, q, PI / 2)); if (!far) for (const [a, y] of [[-.5, 11.5], [.55, 7], [.1, 14]]) at(card(.28, 1.2, Math.sin(a) * 0 + 0, y, 3.86, 0x15181a).rotateY ? put(card(.28, 1.2, 0, y, 3.86, 0x15181a), { at: [x, 0, z], rot: [0, a, 0] }) : [], 'window'); }
  // wall between them with the door, and the bridge on its high arch
  at(far ? box(5.4, 11.4, .8, S2, 0, 5.7, 0) : put(k.wallWith(5.4, 11.4, .8, S2, [{ x: 0, y: 0, w: 2.7, h: 3.5, rise: 'round' }]), { at: [0, 0, 0] })); at(card(2.8, 3.6, 0, 1.75, -.1, 0x2b1d14), 'timber'); if (!far) { for (let i = 0; i < 9; i++) at(box(.24, .5, .12, S3, Math.cos(i / 8 * PI) * 1.55, 2.15 + Math.sin(i / 8 * PI) * 1.55, .44, 0, 0, i / 8 * PI - PI / 2)); at(k.row(5, [.55, 0, 0], () => box(.04, 3.2, .06, 0x140e0a, 0, 1.6, -.06)), 'timber'); for (let i = -2; i <= 2; i++) at(box(.62, .8, .6, S3, i * 1.1, 11.8, 0)); }
  { const w = 5.2, h = 4.4, a = k.archPts(4.6, 5.2, 'round', 14).slice(2), pts = [[2.6, 0], [2.6, 6.6], [-2.6, 6.6], [-2.6, 0], [-2.3, 0], ...a.slice().reverse(), [2.3, 0]]; at(put(k.plate(pts, 2.6, S), { at: [0, 10.8, 1.9] })); at(box(w, .25, 2.9, S3, 0, 17.2, 1.9)); for (let i = -2; i <= 2; i++) at(merl(i * 1.1, 3.05, 0, .72)); }
  for (let i = 0; i < 6; i++) at(box(12 - i * .3, .15 * (6 - i), .42, i % 2 ? 0x9c9084 : 0xa79b8f, 0, .075 * (6 - i), 5.6 + i * .42), 'plain'); at(box(12, .9, 4.8, 0xa09488, 0, .45, 3.2), 'plain');
  // town wall and its half-round towers
  const H = 8.2, run = L => { for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), m = [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], n = Math.floor(l / 1.75); add('stone', rough(box(l + .5, H, 1.1, S2, 0, H / 2, 0)), m, ry); add('stone', box(l + .5, .25, 1.3, S3, 0, H - .6, 0), m, ry); for (let j = 0; j < n; j++) add('stone', far ? (j % 2 ? [] : box(1.7, .9, .5, S3, (j - (n - 1) / 2) * 1.75, H + .45, 0)) : [box(.95, .9, .5, S3, (j - (n - 1) / 2) * 1.75, H + .45, 0), put(k.spire(.46, 0, .3, S3), { at: [(j - (n - 1) / 2) * 1.75, H + .9, 0], scale: [1, 1, .6] })], m, ry); } };
  run(WEST); run(EAST); for (const [x, z] of [[-139.8, 11.6], [-74, -28.6], [-47.5, -30.4], [-20.3, -23.6], [4.4, -17]]) { add('stone', rough(cyl(3, 3.2, H + 2.2, S, sg, x, (H + 2.2) / 2, z))); add('stone', cyl(3.15, 3.15, .25, S3, sg, x, H + 1.6, z)); for (let i = 0; i < (far ? 6 : 11); i++) add('stone', box(.95, .95, .5, S3, 0, H + 2.6, 2.78), [x, 0, z], i / (far ? 6 : 11) * PI * 2); }
  return { parts: P, extra: flood('poble', ['stone'], .3, 14) };
}
