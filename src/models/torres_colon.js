// Torre Colom by the Drassanes (Josep Anglada, Daniel Gelabert and Josep Ribas, 1965-71): 110 m, 28 floors of aluminium ribs over an irregular plan, with rounded balconies in the
// two notches and a crown whose floors step outwards like the bridge of a ship. Shaft from OpenStreetMap, crown from the aerial picture.
const SH = [[-16.9, 8.4], [-10.6, -8.2], [-3.1, -9.3], [.4, -13.2], [17.2, -9.1], [11.2, 9.3], [4.5, 7.3], [1.9, 13.4]], CR = [[-2.9, -12], [10, -14.5], [16.2, -.4], [5, 11.6], [-10.3, 14.3], [-18.2, .8]].map(([x, z]) => [x + .6, z - .4]), BASE = [[-24, 7], [-11, -40], [-2, -42], [21, -20], [15, -3], [9, 15], [-17, 8]];
export const meta = {
  id: 'torres_colon', name: 'Torre Colom',
  about: 'Beside the old shipyards, 110 metres tall. Its top floors step outwards like the bridge of a ship.',
  kind: 'landmark', at: [41.37657, 2.17518], covers: [BASE], solid: [BASE],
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
  const AL = 0xbdbab0, AL2 = 0xa8a59b, CO = 0xc6bfae, H0 = 11, F = 3.3, N = 26, H1 = H0 + N * F, GL = 0x2c353b;
  // podium on dark ground floor
  add('window', prism(grow(BASE, -1.6), 0, 4.4, 0x232a2f)); add('plain', prism(BASE, 4.4, H0 - .6, CO)); add('plain', prism(grow(BASE, .1), H0 - .6, H0 - .2, 0xb5ae9e)); sides(BASE, 0, l => { const n = Math.max(1, Math.round(l / 6)), m = Math.max(1, Math.round(l / 2.4)); return { plain: [...Array.from({ length: n + 1 }, (_, i) => box(.9, 4.6, 1, CO, (i / n - .5) * (l - 1), 2.3, -.55)), box(l, .3, .25, 0xb5ae9e, 0, 7.4, .06), ...(far ? [] : Array.from({ length: m + 1 }, (_, i) => box(.12, H0 - 5, .16, 0xb5ae9e, (i / m - .5) * (l - .2), (H0 + 3.8) / 2, .05)))] }; }); if (!far) add('plain', [box(12, 2.4, 8, 0xb9b3a6, 0, 0, 0)], [0, H0 + 1, -24], .5);
  // shaft: spandrels, ribbon windows, ribs. The short sides are the notches with their balconies
  sides(SH, 0, (l, i) => { const short = l < 8.2, o = { metal: [], curtain: [], plain: [], paint: [] }; o.curtain.push(card(l, H1 - H0, 0, (H0 + H1) / 2, -.16, GL)); if (short) { for (let f = 0; f <= N; f++) o.plain.push(far ? box(l, 1, .5, CO, 0, H0 + f * F, .3) : put(cyl(l * .5, l * .5, 1, CO, 16, 0, 0, 0), { scale: [1, 1, .42], at: [0, H0 + f * F + .1, 0] })); return o; }
    for (let f = 0; f <= N; f++) o.metal.push(box(l, 1.25, .3, f % 2 ? AL : AL2, 0, H0 + f * F, -.05)); const n = Math.round(l / (far ? 2.6 : 1.3)); for (let j = 0; j <= n; j++) o.metal.push(box(.16, H1 - H0 + .6, .34, 0xcfccc2, (j / n - .5) * (l - .16), (H0 + H1) / 2, .12)); return o; });
  add('plain', prism(SH, H1, H1 + .6, AL2));
  // crown: a recess, then rings that grow outwards, a deep roof slab, the pool on top
  const ring = f => grow(CR, f), C = [[-4.6, H1 + .6, 1.9, 0], [-3.4, H1 + 2.5, 1.5, 1], [-3.2, H1 + 4, 1.8, 0], [-2.1, H1 + 5.8, 1.5, 1], [-1.9, H1 + 7.3, 2.1, 0], [-.5, H1 + 9.4, 1.2, 1], [-1.8, H1 + 10.6, 2.6, 0]]; for (const [d, y, h, s] of C) add(s ? 'plain' : 'curtain', prism(ring(d), y, y + h, s ? CO : GL)); const T = H1 + 13.2;
  { const a = ring(-1), b = ring(.4), L = [a.map(([x, z]) => [x, T - .4, z]), b.map(([x, z]) => [x, T + .5, z]), b.map(([x, z]) => [x, T + 2, z])]; add('plain', k.skin(area(CR) > 0 ? L.map(r => r.slice().reverse()) : L, 0xd0c8b6, { closeU: true, smooth: false })); add('plain', prism(ring(.4), T + 1.5, T + 2, 0xd0c8b6, [ring(-4.4)])); add('plain', flat(ring(-4.3), T + 1, 0x4f9a9a)); if (!far) sides(ring(-.4), T + 2, l => ({ metal: [box(l, .06, .06, AL2, 0, 1, 0), box(l, .05, .05, AL2, 0, .55, 0)] })); }
  add('plain', [box(8, 3.4, 5.4, 0xa8896f, 0, T + 2.6, -.5), box(4, 1.8, 3.6, 0xc9c5ba, .6, T + 5, -.4)]); if (!far) for (const [x, z, h] of [[-2, 1, 7], [1.4, -2, 9], [3, .6, 6], [-3.4, -1.8, 5]]) add('metal', k.rod([x, T + 4, z], [x, T + 4 + h, z], .07, 0x8b8e8f, .04, 6)); add('signal', k.ball(.25, 0xd02a1c, 1.4, T + 13.2, -2));
  const g = merge(P.curtain); delete P.curtain; return { parts: P, extra: [{ geo: g, mat: quiet('colom', .7) }] };
}
