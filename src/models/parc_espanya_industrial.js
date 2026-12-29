// Parc de l'Espanya Industrial (Luis Peña Ganchegui, 1985): the nine towers like lighthouses that stand over the steps and the boating lake behind Sants station:
// rough pink stone, a fluted shaft, a gallery on brackets with hoops, a cabin with an orange crown, and a mast under a white cap that lights the park.
const T = [[-128.1, -2.5], [-80.5, -28], [-62.3, -38.9], [-44.6, -50.4], [-28.3, -63.7], [-11.5, -76.6], [4.5, -90.6], [31.8, -111.7], [57.6, -92.9]];
const oct = (x, z, r, n = 10) => Array.from({ length: n }, (_, i) => [+(x + Math.sin(i / n * 2 * Math.PI) * r).toFixed(2), +(z + Math.cos(i / n * 2 * Math.PI) * r).toFixed(2)]);
export const meta = {
  id: 'parc_espanya_industrial', name: "Parc de l'Espanya Industrial",
  about: 'The park took the place of a great cotton mill; the neighbours of Sants fought for years to have it instead of flats.',
  kind: 'landmark', at: [41.3775, 2.1410], covers: T.map(([x, z]) => oct(x, z, 4.2)), solid: T.map(([x, z]) => oct(x, z, 2.15)),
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
  const G = 0xb5b8ab, G2 = 0xc4c6ba, PK = 0xa58478, OR = 0xc9622c, WH = 0xdfe0db, sg = far ? 8 : 24;
  const S = {}, put1 = (slot, g) => (S[slot] ||= []).push(...[g].flat(3)), fl = (r, y0, y1, hex, n) => { const R = Array.from({ length: n * 4 }, (_, i) => { const a = i / (n * 4) * PI * 2, q = r + [0, .09, .09, 0][i % 4]; return [Math.sin(a) * q, Math.cos(a) * q]; }); return prism(R, y0, y1, hex); };
  put1('stone', cyl(2.02, 2.08, 2.5, PK, sg, 0, 1.25, 0)); put1('plain', cyl(2.08, 2.08, .16, 0xb89a8c, sg, 0, 2.55, 0)); put1('plain', far ? cyl(1.78, 1.86, 6.1, G, sg, 0, 5.65, 0) : fl(1.8, 2.6, 8.7, G, 22)); put1('plain', cyl(1.86, 1.86, .2, G2, sg, 0, 8.8, 0));
  // cabin above, windows, orange crown
  put1('plain', cyl(1.66, 1.7, 5.6, G2, sg, 0, 11.6, 0)); put1('paint', cyl(1.86, 1.7, .55, OR, sg, 0, 14.6, 0)); put1('paint', cyl(1.92, 1.92, .1, WH, sg, 0, 14.9, 0)); put1('plain', cyl(1.72, 1.72, .08, 0x9c8a7c, sg, 0, 14.95, 0)); if (!far) for (let i = 0; i < 36; i++) put1('paint', put(box(.1, .5, .08, i % 2 ? 0xe0a03a : OR, 0, 14.6, 1.8), { rot: [0, i / 36 * PI * 2, 0] }));
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + .2; put1('window', put(card(.72, .8, 0, 13.3, 1.7, 0x26313a), { rot: [0, a, 0] })); if (!far) put1('paint', [[0, 13.75, .86, .09], [0, 12.86, .86, .09]].map(([x, y, w, h]) => put(box(w, h, .1, WH, x, y, 1.7), { rot: [0, a, 0] })).concat([-.4, 0, .4].map(x => put(box(.06, .85, .1, WH, x, 13.3, 1.7), { rot: [0, a, 0] })))); }
  for (const a of [.2, .2 + PI]) put1('window', put(card(.95, 1.9, 0, 10.2, 1.74, 0x2c3436), { rot: [0, a, 0] }));
  // gallery
  put1('plain', cyl(3.25, 3.25, .16, WH, sg, 0, 9.05, 0)); if (!far) { for (const y of [9.4, 9.65, 9.9, 10.15]) put1('metal', put(k.torus(3.2, .025, WH), { rot: [PI / 2, 0, 0], at: [0, y, 0] })); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, s = Math.sin(a), c = Math.cos(a), p = (r, y) => [s * r, y, c * r]; put1('metal', k.rod(p(3.2, 9.1), p(3.2, 10.2), .025, WH, .025, 5)); if (i % 2 === 0) { put1('paint', k.tube([p(1.86, 7.4), p(2, 8.2), p(2.5, 8.75), p(3.2, 9)], .05, WH, 8, 5)); put1('metal', k.tube([p(3.2, 10.15), p(3.1, 11.1), p(2.6, 11.75), p(1.72, 11.9)], .035, WH, 10, 5)); } } }
  // mast, lamps, cap
  put1('paint', cyl(.42, .46, 4.6, WH, far ? 6 : 14, 0, 17.2, 0)); if (!far) { for (const [y, h] of [[18.6, 0xe0b53a], [18.85, 0x5a7d62], [19.1, 0xe0b53a], [18.35, 0x5a7d62]]) put1('paint', cyl(.47, .47, .12, h, 14, 0, y, 0)); put1('paint', [cyl(.9, .5, .3, WH, 14, 0, 19.6, 0), cyl(.95, .95, .08, WH, 14, 0, 19.8, 0)]); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; put1('metal', k.rod([Math.sin(a) * .85, 19.8, Math.cos(a) * .85], [Math.sin(a) * 1, 20.9, Math.cos(a) * 1], .03, WH, .03, 5)); put1('glow', put(cyl(.2, .26, .3, 0xffe6bd, 8, 0, 0, 0), { rot: [1.1, 0, 0], at: [0, 20.2, .8] })), S.glow.push(put(S.glow.pop(), { rot: [0, a, 0] })); } }
  put1('paint', lathe([[1.18, 0], [1.16, .3], [.98, .72], [.6, 1.04], [.02, 1.18]], WH, far ? 8 : 18, 0, 20.9, 0)); put1('paint', cyl(1.18, 1.1, .08, 0xb9bab5, far ? 8 : 18, 0, 20.9, 0));
  const one = Object.fromEntries(Object.entries(S).map(([s, g]) => [s, merge(g)])); T.forEach(([x, z], i) => { for (const s in one) add(s, one[s].clone(), [x, 0, z], i * .7); });
  return { parts: P, extra: flood('industrial', ['plain'], .22, 12) };
}
