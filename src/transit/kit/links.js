// From line to line without going up to the street: a corridor between two halls of one station. Which lines are joined stands in the facts (`links`); how the corridor runs is found here, for no survey tells it: short, straight where it can be, through no other room and no track, one floor lower or higher where the way is barred.
import { Way, breath } from './shape.js';
const HALF = 1.3, TALL = 2.6, OUT = 2.6, names = s => String(s).match(/\b(L\d+[NS]?|S\d+|FM|FV)\b/g) || (/FGC|Ferrocarrils/.test(s) ? ['L6', 'L7', 'L8', 'S1', 'S3', 'S4', 'S8'] : []);
const has = (P, l) => P.part.line.split(/[\/:, ]+/).some(q => q === l || q.replace(/[NS]$/, '') === l.replace(/[NS]$/, ''));

/** Pairs of platforms to be joined: those the facts name, then whatever would still lie apart from the rest. */
export function bonds(S) {
  const L = [], root = new Map(S.parts.map(P => [P, P])), top = P => { while (root.get(P) !== P) P = root.get(P); return P; }, middle = P => P.way.out(0, 0), far = (a, b) => { const p = middle(a), q = middle(b); return Math.hypot(p[0] - q[0], p[1] - q[1]) + Math.abs(a.y - b.y) * 2; }, tie = (a, b) => { L.push([a, b]); root.set(top(a), top(b)); };
  for (const l of S.facts.links || []) { const a = S.parts.find(P => names(l.from).some(q => has(P, q))), b = S.parts.find(P => P !== a && names(l.to).some(q => has(P, q))); if (a && b && top(a) !== top(b)) tie(a, b); }
  for (;;) { let best = null; for (const a of S.parts) for (const b of S.parts) if (top(a) !== top(b)) { const d = far(a, b); if (!best || d < best[2]) best = [a, b, d]; } if (!best) return L; tie(best[0], best[1]); }
}

/** Does a way turn back at q, coming from p and going to r? */
const sharp = (p, q, r) => { const a = [q[0] - p[0], q[1] - p[1]], b = [r[0] - q[0], r[1] - q[1]], l = Math.hypot(...a) * Math.hypot(...b); return l > .01 && (a[0] * b[0] + a[1] * b[1]) / l < -.35; };
/** Straight stretches of a way, [from, to] in metres. */
const straights = w => { const L = []; let a = 0; for (let i = 1; i <= w.leg.length; i++) if (i === w.leg.length || Math.abs(w.leg[i] - w.leg[i - 1]) > .02) { L.push([w.S[a], w.S[i]]); a = i; } return L.filter(q => q[1] - q[0] > .5); };

/** The way of one corridor. a, b: { at, n (out of the hall), y, zone } in the frame of the station; flights: how stairs are cut up. Resolves with { way, segs, cost }. */
export async function corridor(S, a, b, flights, back = false) {
  const F = S.floors, off = (q, d) => [q.at[0] + q.n[0] * d, q.at[1] + q.n[1] * d], pa = off(a, OUT), pb = off(b, OUT), marks = []; for (const P of S.parts) for (let z = -P.half - 28; z <= P.half + 28; z += 3) { const m = P.way.out((P.X0 + P.X1) / 2, z); marks.push([...m, Math.abs(z) > P.half ? 3.4 : (P.X1 - P.X0) / 2, P.y - 1.5, P.y + (Math.abs(z) > P.half ? 4.2 : P.h)]); }
  const mids = [[]], room = 20 + Math.abs(a.y - b.y) * 1.3, x0 = Math.min(pa[0], pb[0]) - room, x1 = Math.max(pa[0], pb[0]) + room, z0 = Math.min(pa[1], pb[1]) - room, z1 = Math.max(pa[1], pb[1]) + room, step = Math.max(5, (x1 - x0 + z1 - z0) / 18); for (let x = x0; x <= x1; x += step) for (let z = z0; z <= z1; z += step) mids.push([[x, z]]); for (const d of [5, 10, 16]) { mids.push([off(a, OUT + d)], [off(b, OUT + d)], [off(a, OUT + d), off(b, OUT + d)]); }
  let best = null; const lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y);
  for (const M of mids) { await breath(); const C = [a.at, pa, ...M, pb, b.at]; if (!back && C.some((c, i) => i > 1 && sharp(C[i - 2], C[i - 1], c))) continue; const way = Way.round(C, 3), G = straights(way); let turn = 0, tight = 0; for (let i = 1; i < way.leg.length; i++) { const v = Math.abs(way.leg[i] - way.leg[i - 1]); turn += v; if (v > .02 && v / ((way.S[i + 1] - way.S[i - 1]) / 2) > 1 / 1.7) tight++; } const base = way.s1 + turn * 3 + tight * 9; if (turn > 9 || best && base >= best.cost) continue;
    for (const mid of [null, lo - 4.6, hi + 4.2, lo - 9, (lo + hi) / 2]) {
      const D = mid === null ? [b.y - a.y] : [mid - a.y, b.y - mid], R = D.map(d => flights(d)), len = R.map(L => L.reduce((s, q) => s + q[0], 0)); let cross = false, cost = base + (mid === null ? 0 : 9) + len.reduce((s, q) => s + q, 0) * .3; if (best && cost >= best.cost) continue;
      const at = []; { const i = G.findIndex(g => g[1] - g[0] > len[0] + .4); if (i < 0) continue; at.push(Math.max(1.2, G[i][0] + .2)); if (at[0] + len[0] > G[i][1] - .1 && len[0]) continue; if (D.length > 1) { let j = G.length - 1; while (j >= 0 && G[j][1] - G[j][0] <= len[1] + .4) j--; if (j < 0) continue; at.push(Math.min(way.s1 - 1.2, G[j][1] - .2) - len[1]); if (at[1] < at[0] + len[0] + 1) continue; } }
      const segs = []; let s = 0; R.forEach((L, i) => { if (!L.length) return; segs.push([at[i] - s, 0], ...L); s = at[i] + len[i]; }); const P = [[0, a.y]]; { let q = 0, y = a.y; for (const [l, r] of segs) { q += l; y += r; P.push([q, y]); } P.push([way.s1 + .01, y]); }
      let k = 0; const trail = []; for (let q = .6; q < way.s1 - .5 && cost < (best?.cost ?? 1e9); q += .8) { while (P[k + 1][0] < q) k++; const [u, yu] = P[k], [v, yv] = P[k + 1], y = yu + (yv - yu) * (q - u) / (v - u || 1), o = way.at(q), [X, Z] = F.out(o.x, o.z), Y = y + F.fy; let hit = trail.some((t, i) => i < trail.length - 6 && Math.hypot(t[0] - o.x, t[1] - o.z) < HALF * 2 + .2); trail.push([o.x, o.z]);
        if (!hit) for (const m of marks) if (Math.abs(m[0] - o.x) < m[2] + HALF + .4 && Math.hypot(m[0] - o.x, m[1] - o.z) < Math.max(2.2, m[2] + HALF + .4) && y < m[4] + .3 && y + TALL + .3 > m[3]) { hit = true; break; }
        if (!hit) for (const f of F.P.near(X, Z, HALF + .4)) { if ((f.zone === a.zone && q < 2) || (f.zone === b.zone && q > way.s1 - 2)) continue; const h = F.on(f, X, Z, HALF + .2); if (h !== null && h < Y + TALL + .35 && h + Math.min(3.2, f.top || 3) + .35 > Y) { hit = true; break; } }
        if (hit) { cost += 14; cross = true; } }
      if (!best || cost < best.cost) best = { way, segs, cost, clear: !cross };
    } }
  return best || (back ? null : corridor(S, a, b, flights, true)); // one above the other there may be no room but for a way that turns back
}
