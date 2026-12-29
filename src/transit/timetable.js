// Who is where: every train and bus of the city at any second of its clock, from public/data/transit (made by tools/transit.py).
// No drawing and no three.js here: it runs in tests and in workers too. Yaw is a compass bearing, pitch is up.
import { midnight, dayAfter, weekday } from './clock.js';

const G = { metro: 1, rail: .9, funicular: .5, bus: 1.1 }; // m/s2, setting off and braking
const LEAD = { metro: 40, rail: 60, funicular: 60, bus: 30 }, TAIL = { metro: 25, rail: 40, funicular: 40, bus: 20 }; // seconds a vehicle stands at its first stop before it leaves and at its last after it came
const WINDOW = 40, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sum = d => { let a = 0; return d.map(v => a += v); };
const breath = () => new Promise(r => setTimeout(r));

export const T = { ready: false, pieces: [], kinds: [], lines: [], stops: [], stations: new Map(), entrances: [], feeds: [], tracks: [], patterns: [], profiles: [], /** The height of the street, for buses; nought until the game gives it. */ ground: null };
let loading = null;

/** Loads the whole net, once, in small steps beside the game. `read(name)` gives the parsed file. */
export function net(read = async n => { const r = await fetch(`./data/transit/${n}.json`); if (!r.ok) throw new Error(`transit ${n}: ${r.status}`); return r.json(); }) { return loading ??= load(read).catch(e => { loading = null; throw e; }); }

async function load(read) {
  const N = await read('net'); T.lines = N.lines; T.lines.forEach((l, i) => { l.i = i; l.patterns = []; l.limit /= 3.6; }); T.entrances = N.entrances; T.feeds = N.feeds;
  T.stops = N.stops.map(([id, name, x, z, y, heading, station], i) => ({ i, id, name, x, z, y, heading, station: station || null, at: [] })); T.byId = new Map(T.stops.map(s => [s.id, s]));
  for (const s of N.stations) T.stations.set(s.id, { ...s, stops: [] });
  for (const s of T.stops) if (s.station) T.stations.get(s.station).stops.push(s);
  await breath(); const K = await read('track'); await breath(); T.pieces = K.pieces; T.kinds = K.kinds; T.tracks = K.tracks.map((t, i) => ({ ...t, id: i, stops: t.stops.map(([q, m]) => ({ stop: T.stops[q], m })) }));
  T.days = {}; T.groups = {}; // op > service > [profile, starts]
  await take(await read('rail'), 0); await breath();
  const [B, W] = [await read('bus'), await read('buspath')]; await breath(); T.ways = W; await take(B, 1); T.ready = true; return T;
}
async function take(D, bus) {
  const p0 = T.patterns.length, r0 = T.profiles.length;
  for (const op in D.days) { if (T.days[op]) continue; T.days[op] = D.days[op]; T.groups[op] = new Map(); }
  D.patterns.forEach(([line, dir, way, head, stops, at]) => {
    const L = T.lines[line], P = { id: T.patterns.length, line: L, dir, headsign: D.heads[head], way, bus: !!bus, stops: sum(stops).map(i => T.stops[i]), at: Float32Array.from(sum(at), v => bus ? v : v / 10), profiles: [], path: null }; T.patterns.push(P); L.patterns.push(P);
    P.to = P.stops[P.stops.length - 1].station && T.stations.get(P.stops[P.stops.length - 1].station).name || P.stops[P.stops.length - 1].name; P.stops.forEach((s, i) => { if (i < P.stops.length - 1) s.at.push(P, i); });
  });
  if (bus) await breath();
  let k = 0;
  for (const [p, q] of D.profiles) { let e = 0; for (let i = 0; i < q.length - 1; i++) if (q[i] > 0) e += q[i]; const P = T.patterns[p0 + p], R = { id: T.profiles.length, P, q, end: e, printed: e, arr: null, groups: [] }; T.profiles.push(R); P.profiles.push(R); if (bus && ++k % 2500 === 0) await breath(); }
  for (const [r, sv, starts] of D.trips) {
    const R = T.profiles[r0 + r], op = R.P.line.op, M = T.groups[op], g = { R, sv, starts: Int32Array.from(sum(starts)) }; R.groups.push(g); if (!M.has(sv)) M.set(sv, []); M.get(sv).push(g); if (bus && ++k % 2500 === 0) await breath();
  }
}

// ---- the days

/** The services that run on a day. Beyond the end of a feed, and before its beginning, the same weekday of its last whole week. */
export function services(op, day) {
  const D = T.days[op]; let i = Math.round((midnight(day) - midnight(D.first)) / 864e5); const n = D.day.length;
  if (i < 0 || i >= n) { D.sunday ??= (() => { for (let j = n - 1; j >= 0; j--) if (weekday(dayAfter(D.first, j)) === 0) return j; })(); i = D.sunday - (7 - weekday(day)) % 7; }
  return D.sets[D.day[i]] || [];
}

// ---- how a vehicle moves

/** Works out when a run stands and how it moves between: arrival and departure in seconds from its start, greatest speed and acceleration of each piece. */
export function ready(R) {
  const P = R.P, n = P.stops.length, arr = new Float32Array(n), dep = new Float32Array(n), v = new Float32Array(n), a = new Float32Array(n), kind = P.line.kind; let t = 0;
  for (let i = 0; i < n; i++) { const g = R.q[2 * i]; if (g < 0) arr[i] = -1; else { t += g; arr[i] = t; t += R.q[2 * i + 1]; dep[i] = t; } }
  if (P.bus) {
    for (let i = 1; i < n; i++) if (arr[i] < 0) { let j = i; while (arr[j] < 0) j++; const t0 = dep[i - 1], m0 = P.at[i - 1], q = (arr[j] - t0) / (P.at[j] - m0 || 1); for (; i < j; i++) arr[i] = dep[i] = t0 + (P.at[i] - m0) * q; }
  }
  R.late = 0; const V = P.bus ? 28 : P.line.limit, hard = P.bus ? 1.9 : G[kind];
  for (let i = 0; i < n - 1; i++) {
    const D = Math.max(0, P.at[i + 1] - P.at[i]), least = D < V * V / hard ? 2 * Math.sqrt(D / hard) : D / V + V / hard;
    if (P.bus && i < n - 2) arr[i + 1] = Math.min(arr[i + 1], Math.max(dep[i] + least, arr[i + 1] - Math.min(14, (arr[i + 1] - dep[i]) * .3))); // the timetable of a bus names only the moment it leaves
    if (arr[i + 1] >= dep[i] + least - .01) continue; // else it asks for more than the vehicle can do, which then comes later and stands for less time
    R.late++; arr[i + 1] = dep[i] + least; if (i < n - 2) dep[i + 1] = Math.max(dep[i + 1], arr[i + 1] + (P.bus ? 0 : 8));
  }
  R.end = Math.max(R.end, arr[n - 1]);
  for (let i = 0; i < n - 1; i++) {
    const D = P.at[i + 1] - P.at[i], S = arr[i + 1] - dep[i]; let A = G[kind]; if (S <= 0 || D <= 0) { v[i] = a[i] = 0; continue; }
    if (S * S * A < 4 * D * 1.0001) A = 4 * D / (S * S) * 1.0001;
    a[i] = A; v[i] = (S - Math.sqrt(S * S - 4 * D / A)) * A / 2;
  }
  R.arr = arr; R.dep = dep; R.v = v; R.a = a; return R;
}
/** Metres gone and speed, u seconds after leaving stop i. */
function gone(R, i, u) {
  const D = R.P.at[i + 1] - R.P.at[i], S = R.arr[i + 1] - R.dep[i], V = R.v[i], A = R.a[i]; if (!A) { out.d = u >= S ? D : 0; out.v = 0; return; }
  const w = V / A; if (u < w) { out.d = A * u * u / 2; out.v = A * u; } else if (u > S - w) { const r = Math.max(0, S - u); out.d = D - A * r * r / 2; out.v = A * r; } else { out.d = V * (u - w / 2); out.v = V; }
}
const out = { d: 0, v: 0 };

class Run {
  constructor(id, R, g, day, start) { this.id = id; this.R = R; this.line = R.P.line; this.pattern = R.P; this.dir = R.P.dir; this.headsign = R.P.headsign || R.P.to; this.to = R.P.to; this.day = day; this.start = start; this.i = 0; this.m = 0; this.v = 0; this.stop = null; this.open = 0; this.x = this.z = NaN; this.u = 0; this.key = null; }
  /** The stops still to come, with the second (of the clock's day) at which it arrives. */
  get next() { const L = []; for (let i = this.i + 1; i < this.pattern.stops.length; i++) L.push({ stop: this.pattern.stops[i], s: this.base + this.R.arr[i] }); return L; }
  /** The second at which it leaves the stop where it stands. */
  get leaves() { return this.stop && this.i < this.pattern.stops.length - 1 ? this.base + this.R.dep[this.i] : null; }
  move(u) {
    const R = this.R, P = this.pattern, n = P.stops.length; this.u = u; let i = this.i; if (u < R.arr[i]) i = 0; while (i < n - 1 && u >= R.arr[i + 1]) i++; this.i = i;
    if (u < R.dep[i] || i === n - 1) {
      this.stop = P.stops[i]; this.m = P.at[i]; this.v = 0; const stay = i === n - 1 ? TAIL[this.line.kind] : R.dep[i] - R.arr[i], q = i ? u - R.arr[i] : 9, left = i === n - 1 ? stay - (u - R.arr[i]) : R.dep[i] - u, w = Math.min(1.6, (i ? stay : 9) * .2); this.open = clamp(Math.min((q - w * .4) / w, (left - w * .6) / w), 0, 1);
    } else { gone(R, i, u - R.dep[i]); this.stop = null; this.m = P.at[i] + out.d; this.v = out.v; this.open = 0; }
  }
}

// ---- what is under way

const near = new Map(); let shelf = { day: '', from: 0, to: -1, runs: [] }, work = null;
/** Everything that is under way between two seconds of a day, in steps; a jump of the clock does it in one go. */
function* gather(day, from, to) {
  const L = [], m0 = midnight(day);
  for (const op in T.groups) for (let k = -1; k < 2; k++) {
    const d = dayAfter(day, k), off = (midnight(d) - m0) / 1000; if (from - off > 1.4 * 86400 || to - off < -120) continue;
    for (const sv of services(op, d)) {
      const M = T.groups[op].get(sv); if (!M) continue; let c = 0;
      for (const g of M) {
        const S = g.starts, kind = g.R.P.line.kind, a = from - off - g.R.end - TAIL[kind], b = to - off + LEAD[kind]; if (S[S.length - 1] < a || S[0] > b) { if ((++c & 511) === 0) yield; continue; }
        let lo = 0, hi = S.length; while (lo < hi) { const q = lo + hi >> 1; S[q] < a ? lo = q + 1 : hi = q; }
        for (; lo < S.length && S[lo] <= b; lo++) {
          let twin = 0; while (lo - twin > 0 && S[lo - twin - 1] === S[lo]) twin++;
          const id = `${op}.${g.R.P.line.id}.${d}.${S[lo]}.${g.R.id}${sv ? '.' + sv : ''}${twin ? '+' + twin : ''}`; let r = near.get(id); if (!r) { if (!g.R.arr) ready(g.R); r = new Run(id, g.R, g, d, S[lo]); near.set(id, r); } r.off = off; L.push(r);
        }
        if ((++c & 127) === 0) yield;
      }
      yield;
    }
  }
  return { day, from, to, runs: L };
}
function finish(s) { shelf = s; if (near.size > s.runs.length * 3 + 500) { near.clear(); for (const r of s.runs) near.set(r.id, r); } }
/** Every vehicle under way at this moment. The same objects come again each time, moved on: keep `id`, or the object, not a copy.
 *  filter: a function of a run, or { kind: ['metro', ...], op, line, near: { x, z, r } }. */
export function runs(clock, filter = null) {
  if (!T.ready) return []; const { day, s } = clock;
  if (day !== shelf.day || s < shelf.from || s > shelf.to) { work = null; const g = gather(day, s - 5, s + WINDOW); let q; do q = g.next(); while (!q.done); finish(q.value); } // the first time, and after a jump
  else if (s > shelf.to - WINDOW / 2) { // the next ones are looked for beside the game, a little in each frame
    work ??= { g: gather(day, shelf.to - 5, shelf.to + WINDOW), at: 0 }; if (!work.done) { const q = work.g.next(); if (q.done) work.done = q.value; }
    if (work.done && s >= work.done.from) { finish(work.done); work = null; }
  }
  const L = [], f = typeof filter === 'function' ? filter : null, F = f ? null : filter, C = F?.near;
  for (const r of shelf.runs) {
    const k = r.line.kind, u = s - r.off - r.start; if (u < -LEAD[k] || u > r.R.end + TAIL[k] || F?.kind && !F.kind.includes(k) || F?.op && F.op !== r.line.op || F?.line && F.line !== r.line.id) continue;
    r.base = r.off + r.start; r.move(u); if (C) { const p = place(r); if (Math.hypot(p.x - C.x, p.z - C.z) > C.r) continue; } if (f && !f(r)) continue; L.push(r);
  }
  return L;
}
export const run = (clock, id) => runs(clock).find(r => r.id === id) || null;

/** The next departures from a stop, a station or a list of stops: [{ run, line, dir, headsign, to, stop, s, wait }], s in seconds of the clock's day. */
export function departures(where, clock, n = 6, filter = null) {
  if (!T.ready) return []; const S = Array.isArray(where) ? where : typeof where === 'string' ? T.stations.get(where)?.stops || [T.byId.get(where)].filter(Boolean) : where.stops || [where], m0 = midnight(clock.day), L = [], live = {};
  for (let k = -1; k < 5; k++) {
    const d = dayAfter(clock.day, k), off = (midnight(d) - m0) / 1000; if (L.length >= n && off > L[n - 1].s) break;
    for (const stop of S) for (let j = 0; j < stop.at.length; j += 2) {
      const P = stop.at[j], i = stop.at[j + 1]; if (filter && !filter(P)) continue; const on = live[P.line.op + k] ??= new Set(services(P.line.op, d));
      for (const R of P.profiles) for (const g of R.groups) {
        if (!on.has(g.sv)) continue; if (!R.arr) ready(R); const a = clock.s - off - R.dep[i], Q = g.starts; let lo = 0, hi = Q.length; while (lo < hi) { const q = lo + hi >> 1; Q[q] < a ? lo = q + 1 : hi = q; }
        for (let c = 0; lo < Q.length && c < n; lo++, c++) { let twin = 0; while (lo - twin > 0 && Q[lo - twin - 1] === Q[lo]) twin++; const s = off + Q[lo] + R.dep[i]; if (L.length >= n * 3 && s > L[n - 1].s) break; L.push({ run: `${P.line.op}.${P.line.id}.${d}.${Q[lo]}.${R.id}${g.sv ? '.' + g.sv : ''}${twin ? '+' + twin : ''}`, line: P.line, dir: P.dir, headsign: P.headsign || P.to, to: P.to, stop, s, wait: s - clock.s }); }
        if (L.length > 400) { L.sort((a, b) => a.s - b.s); L.length = Math.max(n, 1); }
      }
    }
    L.sort((a, b) => a.s - b.s);
  }
  return L.slice(0, n);
}

// ---- where that is

const spread = v => { let d = 0, a = 0; return Float32Array.from(v, (q, i) => i ? a += d += q : (a = q, a)); };
const piece = i => { const p = T.pieces[i]; return p.done ??= level(i, apart({ x: second(p[0], 100), z: second(p[1], 100), y: second(p[2], 100), about: p[3] })); };
/** The shuttle L12 shares an island with the trains to town at Sarria, but the depths guessed for the two lines differ by 1.4 m: its track comes up to the platform, and eases back within half a kilometre. */
const level = (i, q) => { const s = T.tracks.some(t => t.lines.includes('L12') && (t.pieces.includes(i) || t.tail === i || t.head === i)); if (s) for (let k = 0; k < q.x.length; k++) q.y[k] += 1.4 * Math.max(0, Math.min(1, 1 - (Math.hypot(q.x[k] + 3752, q.z[k] + 1312) - 90) / 420)); for (const [x, z, rail, flat, ease] of FLAT) for (let k = 0; k < q.x.length; k++) { const d = Math.hypot(q.x[k] - x, q.z[k] - z); if (d < flat + ease && Math.abs(q.y[k] - rail) < 6) { const t = Math.max(0, (d - flat) / ease); q.y[k] = rail + (q.y[k] - rail) * t * t * (3 - 2 * t); } } return q; };
/** Stations in the open whose tracks climb and part along platforms that lie level: middle, height of the rail, how far level, how far to ease back. */
const FLAT = [[-7673, -9013, 131.04, 84, 150]];
/** Where OpenStreetMap draws both tracks side by side through a station whose platform really lies between them (la Sagrera, L1 and L5: 9 m wide): middle, way of the tracks, half the platform, how long they take to part, how far each moves to its right. */
const APART = [[1423.4, -3956.4, -.032, 47, 62, 4.2], [1386.2, -3809.2, .002, 49, 55, 2.25]];
function apart(q) { for (const [x0, z0, yaw, half, ease, by] of APART) { const C = Math.cos(yaw), S = Math.sin(yaw), n = q.x.length, X = [], Z = []; let any = false; for (let k = 0; k < n; k++) { X[k] = q.x[k]; Z[k] = q.z[k]; const dx = X[k] - x0, dz = Z[k] - z0, u = dx * C + dz * S, v = Math.abs(dz * C - dx * S); if (v > half + ease || Math.abs(u) > 9 + v * .1) continue; const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1), dz2 = q.z[b] - q.z[a], dx2 = q.x[b] - q.x[a], s = Math.sign(-(dz2 * C - dx2 * S)), t = Math.min(1, (half + ease - v) / ease), w = s * by * t * t * (3 - 2 * t); if (Math.abs(dz2 * C - dx2 * S) < .85 * Math.hypot(dx2, dz2)) continue; /* another line, crossing */ X[k] += C * w; Z[k] += S * w; any = true; } if (any) { q.was ??= [Float32Array.from(q.x), Float32Array.from(q.z)]; /* its metres stay those the timetable counts by */ for (let k = 0; k < n; k++) { q.x[k] = X[k]; q.z[k] = Z[k]; } } } return q; }
/** Undoes the differences of differences of tools/transit.py. */
function second(v, by) { const o = new Float32Array(v.length); let a = 0, d = 0; for (let i = 0; i < v.length; i++) { a += v[i]; d += a; o[i] = d / by; } return o; }
/** The way of a pattern: x, z, y and metres of each point, tx and tz the direction there. For rails `about` lists [metre, kind] from which one kind of surroundings holds. */
export function path(P) {
  if (P.path) return P.path; if (!P.bus) return P.path = track(P.way);
  const [a, b] = T.ways[P.way]; return P.path = lay(second(a, 2), second(b, 2), null, []);
}
/** The centre line of one track; `T.tracks[i]` says which lines use it and where they stop. */
export function track(i) {
  const t = T.tracks[i]; if (t.path) return t.path; const X = [], Z = [], Y = [], M = [[], []], about = []; let m = 0;
  const add = (q, back) => { const n = q.x.length, len = []; for (let k = 0; k < n; k++) { const j = back ? n - 1 - k : k; if (k) { const [x, z] = q.was || [q.x, q.z], o = back ? j + 1 : j - 1; m += Math.hypot(x[j] - x[o], z[j] - z[o]); } if (!k) { len.push(m); if (X.length) continue; } X.push(q.x[j]); Z.push(q.z[j]); Y.push(q.y[j]); M[0].push((q.was?.[0] || q.x)[j]); M[1].push((q.was?.[1] || q.z)[j]); } if (back) { const A = q.about; for (let k = A.length - 2; k >= 0; k -= 2) note(len[0] + (m - len[0]) - (k + 2 < A.length ? A[k + 2] : m - len[0]), A[k + 1]); } else for (let k = 0; k < q.about.length; k += 2) note(len[0] + q.about[k], q.about[k + 1]); };
  const note = (at, c) => { const k = T.kinds[c]; if (!about.length || about[about.length - 1][1] !== k) about.push([at, k]); };
  add(piece(t.tail), true); for (const p of t.pieces) add(piece(p)); add(piece(t.head)); return t.path = lay(X, Z, Y, about, M);
}
function lay(x, z, y, about, [mx, mz] = [x, z]) {
  const n = x.length, m = new Float32Array(n), tx = new Float32Array(n), tz = new Float32Array(n), ty = new Float32Array(n); for (let i = 1; i < n; i++) m[i] = m[i - 1] + Math.hypot(mx[i] - mx[i - 1], mz[i] - mz[i - 1]);
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = x[b] - x[a], dz = z[b] - z[a], l = Math.hypot(dx, dz) || 1; tx[i] = dx / l; tz[i] = dz / l; ty[i] = y ? (y[b] - y[a]) / (m[b] - m[a] || 1) : 0; }
  return { x: Float32Array.from(x), z: Float32Array.from(z), y: y && Float32Array.from(y), m, tx, tz, ty, about, length: m[n - 1] };
}
/** The point at metre m of a way, into o: { x, z, y, yaw, pitch }. */
export function point(W, m, o = {}) {
  const M = W.m, n = M.length; m = clamp(m, 0, M[n - 1]); let lo = 0, hi = n - 1; while (hi - lo > 1) { const q = lo + hi >> 1; M[q] <= m ? lo = q : hi = q; }
  const L = M[hi] - M[lo] || 1, t = (m - M[lo]) / L;
  if (W.y) { // on rails: a smooth curve
    const a = t * t, b = a * t, h0 = 2 * b - 3 * a + 1, h1 = (b - 2 * a + t) * L, h2 = 3 * a - 2 * b, h3 = (b - a) * L; o.x = h0 * W.x[lo] + h1 * W.tx[lo] + h2 * W.x[hi] + h3 * W.tx[hi]; o.z = h0 * W.z[lo] + h1 * W.tz[lo] + h2 * W.z[hi] + h3 * W.tz[hi]; o.y = W.y[lo] + (W.y[hi] - W.y[lo]) * t;
    o.yaw = Math.atan2(W.tx[lo] + (W.tx[hi] - W.tx[lo]) * t, -(W.tz[lo] + (W.tz[hi] - W.tz[lo]) * t)); o.pitch = Math.atan(W.ty[lo] + (W.ty[hi] - W.ty[lo]) * t);
  } else { o.x = W.x[lo] + (W.x[hi] - W.x[lo]) * t; o.z = W.z[lo] + (W.z[hi] - W.z[lo]) * t; o.y = T.ground ? T.ground(o.x, o.z) : 0; o.yaw = Math.atan2(W.x[hi] - W.x[lo], W.z[lo] - W.z[hi]); o.pitch = 0; }
  return o;
}
const A = {}, B = {};
/** Where a point `back` metres behind the front of a run is. A bus follows its axles round a corner. */
export function place(r, back = 0, o = {}) {
  const W = path(r.pattern); point(W, r.m - back, o);
  if (!W.y) { point(W, r.m - back + 2.5, A); point(W, r.m - back - 3.5, B); const dx = A.x - B.x, dz = A.z - B.z, l = Math.hypot(dx, dz); if (l > .5) { o.yaw = Math.atan2(dx, -dz); o.pitch = Math.atan((A.y - B.y) / l); } }
  return o;
}
