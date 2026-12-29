// The Barcelona balcony: a thin stone or iron slab on brackets with a wrought-iron railing, w wide and d deep. y = 0 is the top of the slab, the floor line of the window.
// kind: 'plain' (bars) | 'belly' (bars that swell out at the foot) | 'scroll' (rings and S-scrolls between bars). slab: 'stone' | 'iron'. br: number of brackets, spread evenly (0 none). brk: 'stone' | 'iron'
export const meta = { id: 'bcn_balcony', name: 'Barcelona balcony', size: { w: 1.7, d: .6, h: 1, kind: 'plain', slab: 'stone', br: 2, brk: 'stone' } };

/** Thin three-sided bars along runs of points [[pts, r], ...] in one geometry: six triangles a stretch, closed, so that they cast a shadow. */
export function wires(k, runs, hex) {
  const P = [], T = k.THREE, d = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3(); for (const [pts, r] of runs) for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (d.lengthSq() < 1e-8) continue; d.normalize(); u.crossVectors(d, Math.abs(d.y) > .7 ? v.set(1, 0, 0) : v.set(0, 1, 0)).normalize(); v.crossVectors(d, u);
    const c = [0, 1, 2].map(j => { const t = j * 2.0944 + .52, x = Math.cos(t) * r, y = Math.sin(t) * r; return [u.x * x + v.x * y, u.y * x + v.y * y, u.z * x + v.z * y]; }), at = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]]; for (let j = 0; j < 3; j++) { const m = c[j], n = c[(j + 1) % 3], A = at(a, m), B = at(a, n), C = at(b, n), D = at(b, m); P.push(...A, ...B, ...C, ...A, ...C, ...D); } }
  return solid(k, P, hex);
}
/** Triangles from a flat list of numbers, painted. */
export function solid(k, P, hex) { const g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return k.paint(g, hex); }
/** Flat bands along runs [[[x, y], ...], t] at depth z, facing the street: two triangles a stretch. put(x, y, z) may lay them on another plane. */
export function ribbons(k, runs, z, hex, put = (x, y) => [x, y, z]) { const P = []; for (const [pts, t] of runs) for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l * t, ny = (bx - ax) / l * t, A = put(ax - nx, ay - ny), B = put(bx - nx, by - ny), C = put(bx + nx, by + ny), D = put(ax + nx, ay + ny); P.push(...A, ...B, ...C, ...A, ...C, ...D); } return solid(k, P, hex); }
export const arc = (x, y, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; });

import { sheet } from '../rail.js';
export function build(k, detail, { w, d, h, kind, slab, br, brk }) {
  const I = 0x1b1c1d, bel = kind === 'belly' ? .13 : 0, a = w / 2 - .045, z = d - .045 - bel, R = [], S = [], flat = [], rail = [], step = kind === 'plain' ? .13 : kind === 'belly' ? .19 : .3;
  // one side of the railing, from (x0, z0) to (x1, z1); its outside is on the right of that line as seen from above
  const side = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); if (L < .08) return; if (detail) { rail.push(sheet(k, [x0, z0], [x1, z1], bel ? [[0, .02], [.22, bel], [.6, 0], [h, 0]] : [[0, 0], [h, 0]], h, step, kind, x0 === x1)); return; } const tx = (x1 - x0) / L, tz = (z1 - z0) / L, ox = -tz, oz = tx, at = (s, y, q = 0) => [x0 + tx * s + ox * q, y, z0 + tz * s + oz * q], n = Math.max(1, Math.round(L / step));
    R.push([[at(0, h), at(L, h)], .024], [[at(0, .06), at(L, .06)], .014], [[at(0, h - .11), at(L, h - .11)], .01]);
    for (let i = 0; i <= n; i++) { const s = L * i / n, r = i % n ? .0085 : .015; if (bel) R.push([[at(s, 0, .02), at(s, .22, bel), at(s, .6), at(s, h)], r]); else R.push([[at(s, 0), at(s, h)], r]);
      if (kind === 'scroll' && i < n && L > .9) { const c = L / n, m = s + c / 2, q = c * .27, g = h - .11; flat.push(ribbons(k, [[arc(m, g - q - .02, q, 0, 6.2832, 6), .012], [[...arc(m + q * .35, .17 + q * .9, q * .8, -2.6, 1.6, 4), ...arc(m - q * .35, g - q * 3.3, q * .8, -1.5, 2.8, 4).reverse().slice(1)], .011]], 0, I, (x, y) => at(x, y, .004))); } } };
  side(-a, .02, -a, z); side(-a, z, a, z); side(a, z, a, .02);
  // the right hand of the walk above is the outside for the left and front sides alike, since x runs right and z out
  const iron = detail ? [] : [wires(k, R, I), ...flat], trim = [], put = slab === 'iron' ? iron : trim, C = slab === 'iron' ? 0x2a2b2b : 0xffffff;
  if (slab === 'iron') put.push(k.box(w, .05, d, C, 0, -.025, d / 2)); else { put.push(k.box(w, .08, d, C, 0, -.04, d / 2)); if (!detail) put.push(k.box(w - .09, .06, d - .05, 0xe2e2e2, 0, -.11, (d - .05) / 2)); }
  const under = slab === 'iron' ? -.05 : detail ? -.08 : -.14, m = detail ? Math.min(br, Math.ceil(w / 3)) : br; for (let i = 0; i < m; i++) { const x = m < 2 ? 0 : (i / (m - 1) - .5) * (w - .34); if (brk === 'iron') { if (!detail) S.push([[[x, under, d * .86], [x, under - .1, d * .5], [x, under - .34, .06], [x, under - .42, .02]], .015], [[[x, under - .02, .02], [x, under - .4, .02]], .013], [[[x, under - .02, d * .5], [x, under - .16, d * .28], [x, under - .06, d * .16]], .01]); } else trim.push(detail ? k.box(.13, .24, d * .6, 0xe6e6e6, x, under - .12, d * .3) : k.bracket(.14, .36, d * .82, 0xf4f4f4, x, under, 0)); }
  if (S.length) iron.push(wires(k, S, I)); return trim.length ? { iron, trim, rail } : { iron, rail };
}
