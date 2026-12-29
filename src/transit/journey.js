// "Go there by metro": the quickest way from here to there on foot, by metro, FGC and bus, out of the real timetable (timetable.js), and the guide that leads her along it leg by leg.
//   await plan(from, to, clock, { bus })   -> { legs, leave, arrive, walk } or null; it works a few milliseconds at a time beside the game
//   leg: { how: 'walk', from, to: [x, z], m, s0, s1, entrance?, station? } or { how: 'ride', line, P, i, j, stop, off, dir, dep, arr, run }      no three.js and no page here: tests use it too
import { T, services, ready } from './timetable.js';
import { midnight, dayAfter } from './clock.js';
/** Metres a second on foot; how much longer streets are than the crow flies; seconds between the street and a platform, and from one line's platform to another's. */
export const FEET = 1.45, ROUND = 1.27, DOWN = 95, CHANGE = 150; const REACH = { rail: 1500, bus: 550 }, HOP = 260, ROUNDS = 4, DEAR = 150; // metres to a stop; metres between two stops one changes at; a change must save so many seconds
const crow = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz) * ROUND, breath = () => new Promise(r => setTimeout(r));

/** The first trip of a pattern that leaves its stop i at or after second t of the clock's day: { R, start, off }. */
function first(P, i, t, days) {
  let b = null, bs = Infinity; for (const R of P.profiles) { if (!R.arr) ready(R); for (const g of R.groups) for (const D of days[P.line.op]) { if (!D.on.has(g.sv)) continue; const Q = g.starts, a = t - D.off - R.dep[i]; if (Q[Q.length - 1] < a) continue; let lo = 0, hi = Q.length; while (lo < hi) { const q = lo + hi >> 1; Q[q] < a ? lo = q + 1 : hi = q; } const s = Q[lo] + D.off + R.dep[i]; if (s < bs) { bs = s; b = { R, start: Q[lo], off: D.off, dep: s, sv: g.sv, day: D.day }; } } } return b;
}
/** The nearest way into a station from x, z: its entrances, or the stop itself where the map knows none. */
export function door(station, x, z) { let b = null, bd = Infinity; for (const e of doors().get(station.id) || []) { const d = Math.hypot(e.x - x, e.z - z); if (d < bd) { bd = d; b = e; } } return b; }
let byStation = null; const doors = () => { if (byStation?.of === T.entrances) return byStation; byStation = new Map(); byStation.of = T.entrances; for (const e of T.entrances) { const L = byStation.get(e.station); L ? L.push(e) : byStation.set(e.station, [e]); } return byStation; };

export async function plan(from, to, clock, { bus = true, late = clock.s } = {}) {
  if (!T.ready) return null; const t0 = late, m0 = midnight(clock.day), days = {}, n = T.stops.length; for (const op in T.groups) days[op] = [-1, 0, 1].map(k => { const day = dayAfter(clock.day, k); return { day, off: (midnight(day) - m0) / 1000, on: new Set(services(op, day)) }; });
  const best = new Float64Array(n).fill(Infinity), how = Array.from({ length: ROUNDS + 1 }, () => new Map()), rail = s => !!s.station; let mark = new Set(), t1 = performance.now(); const pause = async () => { if (performance.now() - t1 > 5) { await breath(); t1 = performance.now(); } };
  // where one can get on, and how long it takes from the last stop to the goal
  const end = new Map(); for (const s of T.stops) { if (!s.at.length && !s.station) continue; if (!bus && !rail(s)) continue; const far = rail(s) ? REACH.rail : REACH.bus; for (const [q, out] of [[from, 0], [to, 1]]) { if (Math.hypot(s.x - q[0], s.z - q[1]) > far) continue; const e = rail(s) ? door(T.stations.get(s.station), q[0], q[1]) : null, m = crow(e?.x ?? s.x, e?.z ?? s.z, q[0], q[1]), sec = m / FEET + (rail(s) ? DOWN : 0); if (out) end.set(s.i, { sec, m, e }); else { best[s.i] = t0 + sec; how[0].set(s.i, { walk: m, e }); mark.add(s.i); } } }
  await pause(); const walk = crow(...from, ...to); let goal = { t: t0 + walk / FEET, sum: t0 + walk / FEET, stop: null, k: 0 }; const near = grid();
  for (let k = 1; k <= ROUNDS && mark.size; k++) {
    const lines = new Map(), now = new Set(), old = best.slice(); for (const i of mark) { const L = T.stops[i].at; for (let j = 0; j < L.length; j += 2) { const P = L[j], q = lines.get(P); if (P.bus && !bus) continue; if (q === undefined || L[j + 1] < q) lines.set(P, L[j + 1]); } }
    for (const [P, i0] of lines) {
      let on = null, at = 0; for (let i = i0; i < P.stops.length; i++) { const s = P.stops[i].i; if (on) { const a = on.off + on.start + on.R.arr[i]; if (a < best[s] && a < goal.sum) { best[s] = a; how[k].set(s, { P, i: at, j: i, on }); now.add(s); const e = end.get(s); if (e && a + e.sec + (k - 1) * DEAR < goal.sum) goal = { t: a + e.sec, sum: a + e.sec + (k - 1) * DEAR, stop: s, k }; } } const t = old[s]; if (i < P.stops.length - 1 && t < Infinity && (!on || t <= on.off + on.start + on.R.dep[i]) && how[k - 1].has(s)) { const q = first(P, i, t, days); if (q && (!on || q.dep < on.off + on.start + on.R.dep[i] - 1)) { on = q; at = i; } } }
      await pause();
    }
    // changes: within a station, and on foot to the stops close by
    for (const i of [...now]) { const s = T.stops[i], t = best[i], h = how[k].get(i); if (h.foot) continue; const go = (o, sec, m) => { if (o.i !== i && (bus || rail(o)) && t + sec < best[o.i]) { best[o.i] = t + sec; how[k].set(o.i, { foot: i, m, was: h }); now.add(o.i); } }; if (s.station) for (const o of T.stations.get(s.station).stops) go(o, CHANGE, 170); for (const o of near(s.x, s.z)) { const d = crow(s.x, s.z, o.x, o.z); if (d <= HOP * ROUND && !(s.station && o.station === s.station)) go(o, d / FEET + 25 + (rail(s) ? DOWN : 0) + (rail(o) ? DOWN : 0), d); } await pause(); }
    mark = now;
  }
  const base = { leave: t0, walk: { m: walk, s: walk / FEET } }; if (goal.stop === null) return { ...base, legs: [{ how: 'walk', from, to, m: walk, s0: t0, s1: goal.t }], arrive: goal.t };
  // back from the goal, leg by leg
  const L = [], stop = T.stops[goal.stop], e = end.get(goal.stop); L.push({ how: 'walk', from: [e.e?.x ?? stop.x, e.e?.z ?? stop.z], to, m: e.m, s0: goal.t - e.sec, s1: goal.t, exit: e.e, station: stop.station, last: true }); let s = goal.stop, k = goal.k;
  while (k > 0) { let h = how[k].get(s); if (h.foot !== undefined) { const a = T.stops[h.foot], b = T.stops[s]; L.unshift({ how: 'walk', from: [a.x, a.z], to: [b.x, b.z], m: h.m, s0: 0, s1: 0, change: true, station: b.station, inside: !!a.station && a.station === b.station, stop: b }); s = h.foot; h = h.was; } const o = h.on.off + h.on.start; L.unshift({ how: 'ride', line: h.P.line, P: h.P, i: h.i, j: h.j, stop: h.P.stops[h.i], off: h.P.stops[h.j], dir: h.P.dir, to: h.P.to, n: h.j - h.i, dep: o + h.on.R.dep[h.i], arr: o + h.on.R.arr[h.j], run: `${h.P.line.op}.${h.P.line.id}.${h.on.day}.${h.on.start}.${h.on.R.id}${h.on.sv ? '.' + h.on.sv : ''}` }); s = h.P.stops[h.i].i; k--; }
  const h0 = how[0].get(s), a = T.stops[s]; L.unshift({ how: 'walk', from, to: [h0.e?.x ?? a.x, h0.e?.z ?? a.z], m: h0.walk, s0: t0, s1: t0 + h0.walk / FEET, entrance: h0.e, station: a.station, stop: a });
  for (let i = 1; i < L.length; i++) if (L[i].change) { L[i].s0 = L[i - 1].arr; L[i].s1 = L[i + 1].dep; } return { ...base, legs: L, arrive: goal.t };
}
let cells = null; const grid = () => { if (cells?.of !== T.stops) { cells = new Map(); cells.of = T.stops; for (const s of T.stops) { const k = Math.floor(s.x / HOP) * 4096 + Math.floor(s.z / HOP), L = cells.get(k); L ? L.push(s) : cells.set(k, [s]); } } return function* (x, z) { const a = Math.floor(x / HOP), b = Math.floor(z / HOP); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) yield* cells.get(i * 4096 + j) || []; }; };
