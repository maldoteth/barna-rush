// A parapet on the edge of the flat roof or of a long stone balcony, len long and h high; y = 0 is its foot. n: stretches between piers.
// kind: 'baluster' (turned stone) | 'ring' (pierced circles) | 'panel' (solid, sunk panels). urn 1: a ball on each pier
export const meta = { id: 'bcn_balustrade', name: 'Roof balustrade', size: { len: 6, h: .9, n: 2, kind: 'baluster', urn: 0 } };
import { solid } from './bcn_balcony.js';
export function build(k, detail, { len, h, n, kind, urn }) {
  const C = 0xffffff, o = [], q = len / n, t = .16, pw = .34, y0 = .12, y1 = h - .13; o.push(k.box(len, y0, t + .08, C, 0, y0 / 2, 0), k.box(len, .13, t + .1, C, 0, h - .065, 0));
  for (let i = 0; i <= n; i++) { const x = Math.max(-len / 2 + pw / 2, Math.min(len / 2 - pw / 2, -len / 2 + i * q)); o.push(k.box(pw, h + .05, t + .14, C, x, (h + .05) / 2, 0)); if (urn && (!detail || i % 2 === 0)) o.push(k.lathe(detail ? [[.12, 0], [.17, .25], [0, .45]] : [[.13, 0], [.07, .09], [.17, .24], [.16, .34], [.05, .44], [0, .52]], C, detail ? 4 : 7, x, h + .05, 0)); }
  for (let i = 0; i < n; i++) { const a = -len / 2 + i * q + pw * .75, b = a + q - pw * 1.5, L = b - a; if (L < .2) continue;
    if (kind === 'panel') { o.push(k.box(q - .1, y1 - y0, t * .7, 0xf0f0f0, (a + b) / 2, (y0 + y1) / 2, 0)); if (!detail) o.push(k.box(L - .3, y1 - y0 - .2, t * .7 + .04, C, (a + b) / 2, (y0 + y1) / 2, 0)); continue; }
    const s = kind === 'ring' ? y1 - y0 : .21, m = Math.max(1, Math.round(L / s)); if (detail) { const V = [], q = (A, B, D, E) => V.push(...A, ...B, ...D, ...A, ...D, ...E), r = kind === 'ring' ? .13 : .055; for (let j = 0; j < m; j++) { const x = a + (j + .5) * L / m, l = x - r, e = x + r, f = .05; q([l, y0, f], [e, y0, f], [e, y1, f], [l, y1, f]); q([e, y0, f], [e, y0, -f], [e, y1, -f], [e, y1, f]); q([l, y0, -f], [l, y0, f], [l, y1, f], [l, y1, -f]); } o.push(solid(k, V, C)); continue; } for (let j = 0; j < m; j++) { const x = a + (j + .5) * L / m; if (kind === 'ring') o.push(k.torus((y1 - y0) / 2 - .04, .045, C, 4, 9, x, (y0 + y1) / 2, 0)); else o.push(k.lathe([[.045, y0], [.075, y0 + (y1 - y0) * .32], [.035, y0 + (y1 - y0) * .72], [.06, y1]], C, 5, x, 0, 0)); } }
  return { trim: o };
}
