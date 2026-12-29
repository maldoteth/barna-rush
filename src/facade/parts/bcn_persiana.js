// The blinds of a French window w wide and h high, y = 0 at the foot of the opening. The paint is q.color.
// kind: 'roll' a blind of wooden slats hung outside from the head, let down over the share `drop` of the height, the rest in a roll at the top. lay 1: hung out over the railing, which stands d from the wall and r high
//       'shut' louvred folding shutters, closed | 'open' the same, folded back to both sides
export const meta = { id: 'bcn_persiana', name: 'Wooden roll blind', size: { w: 1.1, h: 2.5, kind: 'roll', drop: .4, lay: 0, d: .5, r: 1 } };
import { solid, wires } from './bcn_balcony.js';
export function build(k, detail, { w, h, kind, drop, lay, d, r }) {
  const C = 0xffffff, A = [], B = [], q = (L, a, b, c, e) => L.push(...a, ...b, ...c, ...a, ...c, ...e), a = w / 2;
  if (kind === 'roll') {
    const path = lay ? [[h - .1, .07], [r + .05, d + .05], [r - .32, d + .075]] : [[h - .08, .07], [h * (1 - drop), .075]], roll = lay ? .055 : .06 + .08 * (1 - drop), W = a + .03, S = [];
    for (let i = 0; i + 1 < path.length; i++) { const [y0, z0] = path[i], [y1, z1] = path[i + 1]; q(S, [-W, y1, z1], [W, y1, z1], [W, y0, z0], [-W, y0, z0]); if (lay) q(B, [W, y1, z1 - .008], [-W, y1, z1 - .008], [-W, y0, z0 - .008], [W, y0, z0 - .008]); }
    const [ye, ze] = path[path.length - 1], out = [k.box(w + .05, .04, .03, 0xd0d0d0, 0, ye, ze)]; if (B.length) out.push(solid(k, B, 0x5e5e5e)); out.push(detail ? k.box(w + .08, roll * 2, roll * 1.7, 0xe0e0e0, 0, h - roll, roll * .85) : k.cyl(roll, roll, w + .08, 0xe6e6e6, 7, 0, h - roll + .01, roll + .012, 0, 0, Math.PI / 2)); return { tint: out, slats: solid(k, S, C) }; // the slats and the gaps between them are paint: see rail.js
  }
  // louvred leaves: dark gaps between pale slats inside a frame
  const leaf = (x0, z0, x1, z1) => { const g = (L, s, e, ya, yb, o) => { const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * o, nz = (x1 - x0) / l * o, X = t => x0 + (x1 - x0) * t + nx, Z = t => z0 + (z1 - z0) * t + nz; q(L, [X(s), ya, Z(s)], [X(e), ya, Z(e)], [X(e), yb, Z(e)], [X(s), yb, Z(s)]); }; g(B, 0, 1, .02, h - .02, 0); if (detail) return; for (const [s, e] of [[0, .13], [.87, 1]]) g(A, s, e, .02, h - .02, .014); for (const [s, e] of [[.02, .13], [h * .4, h * .46], [h - .12, h - .02]]) g(A, .13, .87, s, e, .014); };
  if (kind === 'shut') { const n = w > .95 && !detail ? 4 : 2; for (let i = 0; i < n; i++) leaf(-a + w * i / n + .008, .03 + (i & 1 ? .012 : 0), -a + w * (i + 1) / n - .008, .03 + (i & 1 ? 0 : .012)); }
  else for (const s of [-1, 1]) { const x = s * (a + .02), o = .3; if (s < 0) { leaf(x - .02, o + .02, x, .02); if (!detail) leaf(x, .02, x + .03, o); } else { leaf(x, .02, x + .02, o + .02); if (!detail) leaf(x - .03, o, x, .02); } B.push(); q(A, [x - .025, .02, o + .02], [x + .025, .02, o + .02], [x + .025, h - .02, o + .02], [x - .025, h - .02, o + .02]); }
  return { tint: A.length ? solid(k, A, C) : null, [detail ? 'slats' : 'louvres']: solid(k, B, C) }; // from afar the pale frame round the slats counts as part of them: fewer dark gaps
}
