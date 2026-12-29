// Trade towers (José Antonio Coderch and Manuel Valls, 1966-69): four office towers in a row by the Gran Via de Carles III, their black glass laid in waves like a
// curtain, held by thin pale bars. Places and sizes from OpenStreetMap: 12, 12, 11 and 11 floors.
const T = [[-90.3, -21.6, 46], [-112.5, 6.9, 46], [-85.2, 32.8, 42], [-108.8, 61.8, 42]].map(([x, z, h]) => [x + 98, z - 14, h]), A0 = Math.PI / 4 + .3;
const wave = (x, z, o, n) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = 11.85 + 1.55 * Math.cos(4 * (a - A0)) + o; return [+(x + Math.sin(a) * r).toFixed(2), +(z + Math.cos(a) * r).toFixed(2)]; });
const POD = [[-125.3, -8], [-103, -28], [-78, -30], [-70, 20], [-67, 60], [-81, 70], [-122, 71], [-118, 40]].map(([x, z]) => [x + 98, z - 14]);
export const meta = {
  id: 'torres_trade', name: 'Edificis Trade',
  about: 'They were planned two floors taller. The glass seems to flow, but every pane is flat: many narrow strips follow the curve.',
  kind: 'landmark', at: [41.386074, 2.127828], covers: [...T.map(([x, z]) => wave(x, z, 1.5, 24)), POD], solid: T.map(([x, z]) => wave(x, z, 0, 24)),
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
  const n = far ? 32 : 80, F = 3.55;
  T.forEach(([x, z, h], t) => {
    const R = wave(x, z, 0, n), fl = Math.round((h - 4.4) / F), ys = [0, 4.4, ...Array.from({ length: fl }, (_, i) => 4.4 + (i + 1) * (h - 4.4) / fl)];
    // panes, each a shade of its own
    const V = [], C = [], c = new THREE.Color(); for (let j = 0; j + 1 < ys.length; j++) for (let i = 0; i < n; i++) { const p = R[i], q = R[(i + 1) % n], a = ys[j], b = ys[j + 1], r = hash(i * 7 + t * 31, j * 13), hex = r > .985 ? 0x8f8c7e : r > .8 ? 0x39403f : r > .4 ? 0x272d2e : 0x1e2425; V.push(p[0], a, p[1], q[0], a, q[1], q[0], b, q[1], p[0], a, p[1], q[0], b, q[1], p[0], b, p[1]); c.set(hex); for (let e = 0; e < 6; e++) C.push(c.r, c.g, c.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); (P.curtain ||= []).push(g);
    // upright bars and level bars
    const AL = 0xb9b9b0; for (let i = 0; i < n; i++) { const p = R[i], q = R[(i + 1) % n], a = Math.atan2(p[0] - x, p[1] - z); if (!far || i % 2 === 0) add('metal', box(.07, h - .1, .13, AL, 0, h / 2, 0), [p[0], 0, p[1]], a); }
    const O = wave(x, z, .05, n); for (let j = 1; j < ys.length; j++) for (const [y, w] of far ? [[ys[j], .2]] : [[ys[j], .14], [ys[j] - F * .62, .06]]) add('metal', k.skin([[y - w / 2], [y + w / 2]].map(([v]) => O.slice().map(([a, b]) => [a, v, b])), AL, { closeU: true }));
    add('plain', prism(R, h - .3, h, 0x9a5a44)); add('metal', prism(wave(x, z, .12, n), h, h + .5, AL, [wave(x, z, -.25, n)])); const U = wave(x, z, -3.6, n); add('paint', prism(U, h, h + 3.1, 0x1d2022)); if (!far) for (let i = 0; i < n; i += 1) { const p = U[i]; add('paint', box(.1, 3.1, .22, 0x34383a, 0, h + 1.55, 0), [p[0], 0, p[1]], Math.atan2(p[0] - x, p[1] - z)); }
    add('paint', prism(wave(x, z, .8, n), 3.7, 4.4, 0x2a2d2f, [wave(x, z, -.2, n)])); if (!far) { add('metal', k.rod([x, h + 3, z], [x, h + 8, z], .06, 0x9a9d9e)); for (let i = 0; i < n; i += 8) { const p = wave(x, z, .5, n)[i]; add('paint', cyl(.28, .28, 3.8, 0x2a2d2f, 10, p[0], 1.9, p[1])); } }
  });
  // garden terrace that joins them
  add('plain', prism(POD, 0, .14, 0xb8b1a2)); if (!far) for (const [x, z, a, b] of [[0, -2, 9, 5], [18, 6, 4, 9], [-6, 26, 7, 4], [14, 40, 7, 4]]) { add('plain', put(cyl(1, 1, .5, 0xcfc8b8, 24), { scale: [a, 1, b], at: [x, .3, z] })); add('cloth', put(k.ball(1, 0x4c6638), { scale: [a * .9, .5, b * .9], at: [x, .52, z] })); }
  const g = merge(P.curtain); delete P.curtain; return { parts: P, extra: [{ geo: g, mat: quiet('trade', .72) }] };
}
