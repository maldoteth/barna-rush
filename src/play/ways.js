// The way from here to there along the streets. No drawing and no three.js, so that it runs in the worker of the maps (src/play/map-worker.js) and under node.
//   bike, obey:      keeps one-way streets, likes bike lanes and quiet streets, goes round steep climbs when that is not much longer
//   bike, shortest:  the fewest metres; only the ring roads stay taboo
//   foot:            every street both ways, best where no cars are
//   car:             keeps one-way streets, likes wide ones and the ring roads, never enters a street for walkers
//   siren:           as car, but against the one-way streets too
const WIDE = 64, key = (i, j) => (i + 4096) * 8192 + j + 4096, TAU = Math.PI * 2; export const wrap = a => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
/** Metres a second: by bike on the flat, on foot. */
export const PACE = { bike: 4, foot: 1.35 };
const AUTO_TURN = Math.acos(-.65), AUTO_REACH = 250;
const CAR = { toll: [.5, .62, .7, .8, .95, 1.05, 1.35, 1.6], pace: [19, 11, 10, 9, 8, 6.5, 4, 3.5] };

export class Ways {
  /** g: at, xy (the lines), a, b, rank, one, w, name (typed arrays, an entry an edge), names; perhaps bikeinfo and nobike as in streets.json, signals; height(x, z) in metres. */
  constructor(g, height = () => 0) {
    Object.assign(this, g); const n = this.n = this.a.length; this.height = height; this.len = new Float32Array(n); this.up = new Float32Array(n * 2); this.grid = new Map(); this.seg = [];
    let top = 0; for (let e = 0; e < n; e++) top = Math.max(top, this.a[e], this.b[e]); this.nn = top + 1;
    for (let e = 0; e < n; e++) { const o = this.at[e], m = this.at[e + 1]; let s = 0; for (let k = o; k < m - 1; k++) { const x1 = this.xy[k * 2], z1 = this.xy[k * 2 + 1], x2 = this.xy[k * 2 + 2], z2 = this.xy[k * 2 + 3], L = Math.hypot(x2 - x1, z2 - z1); if (L > 1e-3) { this.put(this.seg.length, x1, z1, x2, z2); this.seg.push([e, x1, z1, x2, z2, L, s]); } s += L; } this.len[e] = s; }
    const deg = this.first = new Uint32Array(this.nn + 1); for (let e = 0; e < n; e++) { deg[this.a[e] + 1]++; deg[this.b[e] + 1]++; } for (let i = 0; i < this.nn; i++) deg[i + 1] += deg[i]; const fill = deg.slice(), out = this.out = new Uint32Array(n * 2); for (let e = 0; e < n; e++) { out[fill[this.a[e]]++] = e * 2; out[fill[this.b[e]]++] = e * 2 + 1; } // out: the edge times two, plus one if it is ridden from b to a
    this.lane = new Uint8Array(n); this.side = new Float32Array(n * 2).fill(NaN); // lane: 1 along the edge, 2 against it
    if (g.bikeinfo) for (let i = 0; i + 4 < g.bikeinfo.length; i += 5) { const [e, sd, ways, wide, off] = g.bikeinfo.subarray(i, i + 5); if (e < 0 || e >= n) continue; const with_ = sd >= 0 || this.one[e], m = ways === 2 ? 3 : with_ ? 1 : 2, x = off ? (this.w[e] / 2 + 1.6) * (sd || 1) : (this.w[e] / 2 - wide / 20 - .2) * (sd || 1); this.lane[e] |= m; if (m & 1) this.side[e * 2] = x; if (m & 2) this.side[e * 2 + 1] = x; }
    this.dirs = new Float32Array(n * 4); for (let e = 0; e < n; e++) { const h = this.bearing(e, 0, 9), t = this.bearing(e, 1, 9); this.dirs.set([h, t, wrap(t + Math.PI), wrap(h + Math.PI)], e * 4); } // for each direction: the bearing on going in and on coming out
    this.climbs(); this.town();
  }
  put(v, x1, z1, x2, z2) { for (let i = Math.floor(Math.min(x1, x2) / WIDE); i <= Math.floor(Math.max(x1, x2) / WIDE); i++) for (let j = Math.floor(Math.min(z1, z2) / WIDE); j <= Math.floor(Math.max(z1, z2) / WIDE); j++) { const k = key(i, j), a = this.grid.get(k); a ? a.push(v) : this.grid.set(k, [v]); } }
  /** Bearing (clockwise from north) over the first or the last r metres of an edge. */
  bearing(e, end, r) { const o = this.at[e], m = this.at[e + 1] - 1, X = this.xy; let i = end ? m : o, d = 0; const s = end ? -1 : 1; let j = i; while (j !== (end ? o : m) && d < r) { d += Math.hypot(X[(j + s) * 2] - X[j * 2], X[(j + s) * 2 + 1] - X[j * 2 + 1]); j += s; } const [p, q] = end ? [j, i] : [i, j]; return Math.atan2(X[q * 2] - X[p * 2], -(X[q * 2 + 1] - X[p * 2 + 1])); }
  /** Metres of climb in each direction; call again when the heights have come. */
  climbs(height = this.height) { this.height = height; this.up.fill(0); const o = {}; for (let e = 0; e < this.n; e++) { const m = Math.max(1, Math.round(this.len[e] / 25)); let h0 = null; for (let i = 0; i <= m; i++) { this.point(e, this.len[e] * i / m, o); const h = height(o.x, o.z); if (h0 !== null) h > h0 ? this.up[e * 2] += h - h0 : this.up[e * 2 + 1] += h0 - h; h0 = h; } } }
  /** Marks the one big net of streets; the islands of a few metres lead nowhere. */
  town() { const c = this.isle = new Int32Array(this.nn).fill(-1), size = []; for (let i = 0; i < this.nn; i++) { if (c[i] >= 0) continue; const S = [i], k = size.length; let n = 0; c[i] = k; while (S.length) { const v = S.pop(); n++; for (let q = this.first[v]; q < this.first[v + 1]; q++) { const s = this.out[q], w = s & 1 ? this.a[s >> 1] : this.b[s >> 1]; if (c[w] < 0) { c[w] = k; S.push(w); } } } size.push(n); } this.main = size.indexOf(Math.max(...size)); }
  point(e, s, o = {}) { const X = this.xy, m = this.at[e + 1] - 1; for (let k = this.at[e]; k < m; k++) { const dx = X[k * 2 + 2] - X[k * 2], dz = X[k * 2 + 3] - X[k * 2 + 1], L = Math.hypot(dx, dz); if (s <= L || k === m - 1) { const t = L ? Math.min(1, s / L) : 0; o.x = X[k * 2] + dx * t; o.z = X[k * 2 + 1] + dz * t; return o; } s -= L; } o.x = X[m * 2]; o.z = X[m * 2 + 1]; return o; }
  *near(x, z, r) {
    const seen = new Set();
    for (let i = Math.floor((x - r) / WIDE); i <= Math.floor((x + r) / WIDE); i++) for (let j = Math.floor((z - r) / WIDE); j <= Math.floor((z + r) / WIDE); j++) for (const q of this.grid.get(key(i, j)) || []) {
      if (seen.has(q)) continue; seen.add(q); const g = this.seg[q], e = g[0]; if (this.isle[this.a[e]] !== this.main) continue;
      const dx = g[3] - g[1], dz = g[4] - g[2], t = Math.max(0, Math.min(1, ((x - g[1]) * dx + (z - g[2]) * dz) / (g[5] * g[5]))), px = g[1] + dx * t, pz = g[2] + dz * t, d = Math.hypot(px - x, pz - z);
      if (d < r) yield { e, s: g[6] + t * g[5], x: px, z: pz, d };
    }
  }
  /** The spot on a street nearest to x, z: { e, s, x, z, d }. */
  nearest(x, z, r = 60, mode = 'obey') {
    for (; r < 3000; r *= 2.2) {
      let b = null, bd = r;
      for (const p of this.near(x, z, r)) {
        const e = p.e;
        if (mode === 'auto') { if (!this.drivable(e * 2) && !this.drivable(e * 2 + 1)) continue; }
        else p.d += mode === 'car' || mode === 'siren' ? this.rank[e] > 7 ? 60 : 0 : mode !== 'foot' && (this.nobike?.[e] || !this.rank[e]) ? 25 : 0;
        if (p.d < bd) { bd = p.d; b = p; }
      }
      if (b) return b;
    }
    return null;
  }
  drivable(s) {
    const e = s >> 1, d = s & 1, only = this.only?.[e];
    return this.rank[e] <= 6 && this.len[e] > .05 && this.w[e] >= (this.one[e] ? 3 : 5) && !(d && this.one[e]) && (!only || only === (d ? -1 : 1));
  }
  departure([x, z], heading) {
    let best = Infinity, start = null;
    for (const p of this.near(x, z, 10)) {
      const e = p.e, len = this.len[e]; if (p.d > this.w[e] / 2 + 3) continue;
      p.s = Math.min(len, p.s);
      for (const d of [0, 1]) {
        if (!this.drivable(2 * e + d) || (d ? p.s : len - p.s) < .1) continue;
        const q = this.point(e, d ? p.s - .1 : p.s + .1), turn = heading === undefined ? 0 : Math.abs(wrap(Math.atan2(q.x - p.x, p.z - q.z) - heading));
        if (turn > Math.PI / 2) continue;
        const score = p.d + 6 * (1 - Math.cos(turn));
        if (score < best) { best = score; start = { ...p, dir: heading === undefined ? undefined : d }; }
      }
    }
    return start;
  }
  /** What a metre of this edge counts, ridden in this direction. */
  toll(s, mode) {
    const e = s >> 1, d = s & 1, r = this.rank[e], no = this.nobike?.[e]; if (mode === 'auto') return this.drivable(s) ? CAR.toll[r] : Infinity; if (mode === 'foot') return r === 0 ? 5 : r === 1 ? 1.1 : r === 8 || r === 6 ? .92 : 1; if (mode === 'car') return (CAR.toll[r] ?? 30) * (d && this.one[e] ? 40 : 1); if (mode === 'siren') return (CAR.toll[r] ?? 12) * (d && this.one[e] ? 1.25 : 1); const L = this.lane[e], mine = L >> d & 1, shy = no ? 6 : r === 0 && !L ? 5 : 1; if (mode === 'shortest') return shy;
    const k = mine ? .74 : [1.6, 1.5, 1.3, 1.12, 1.04, 1, 1.02, 1.4, 1.6, 1, 1.9, 1.7][r] ?? 1.5; return k * shy * (d && this.one[e] && !mine ? 7 : 1);
  }
  /** from, to: [x, z]; heading: where the rider looks (bearing), so that the way does not begin with a turn on the spot. Null if there is none. */
  find(from, to, mode = 'obey', heading) {
    const auto = mode === 'auto', A = auto ? this.departure(from, heading) : this.nearest(from[0], from[1], 40, mode), B = this.nearest(to[0], to[1], 40, mode);
    if (!A || !B || auto && B.d > AUTO_REACH) return null;
    const N = this.n * 2, D = this.D ??= new Float64Array(N), P = this.P ??= new Int32Array(N); D.fill(Infinity); P.fill(-1);
    const retraces = (s, t) => {
      const reverse = t ^ 1;
      if (D[reverse] < Infinity) for (; s >= 0; s = P[s]) if (s === reverse) return true;
      return false;
    };
    const H = [], push = (f, s) => { let i = H.length; H.push(null); while (i) { const p = i - 1 >> 1; if (H[p][0] <= f) break; H[i] = H[p]; i = p; } H[i] = [f, s]; }, pop = () => { const r = H[0], l = H.pop(); if (H.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= l[0]) break; H[i] = H[c]; i = c; } H[i] = l; } return r; };
    const hill = mode === 'obey' ? 9 : mode === 'foot' ? 5 : 0, low = mode === 'obey' ? .74 : mode === 'foot' ? .92 : auto || mode === 'car' || mode === 'siren' ? .5 : 1, cost = (s, m) => m * this.toll(s, mode) + this.up[s] * hill * m / (this.len[s >> 1] || 1), guess = s => { const e = s >> 1, m = (s & 1 ? this.at[e] : this.at[e + 1] - 1) * 2; return Math.hypot(this.xy[m] - B.x, this.xy[m + 1] - B.z) * low; };
    let best = Infinity, last = -1, via = -1, goal = B;
    const endNode = !auto ? -1 : B.s < .05 ? this.a[B.e] : this.len[B.e] - B.s < .05 ? this.b[B.e] : -1;
    const wrong = s => mode === 'car' && s & 1 && this.one[s >> 1] ? 160 : mode === 'obey' && s & 1 && this.one[s >> 1] && !(this.lane[s >> 1] & 2) ? 160 : 0, against = s => wrong(s) + (heading === undefined ? 0 : Math.abs(wrap(this.course(A, s) - heading)) > 1.9 ? 70 : 0);
    for (const d of [0, 1]) {
      const s = A.e * 2 + d, rest = d ? A.s : this.len[A.e] - A.s, c = auto ? 0 : against(s);
      if (auto && (!this.drivable(s) || rest < .1 || A.dir !== undefined && d !== A.dir)) continue;
      if (B.e === A.e && (d ? B.s <= A.s : B.s >= A.s)) { const q = c + cost(s, Math.abs(B.s - A.s)); if (q < best) { best = q; last = s; } }
      D[s] = c + cost(s, rest); push(D[s] + guess(s), s);
    }
    while (H.length) {
      const [f, s] = pop(), g = D[s]; if (f >= best) break; if (f > g + guess(s) + 1e-6) continue; const e = s >> 1, v = s & 1 ? this.a[e] : this.b[e], end = this.dirs[s * 2 + 1], alone = this.first[v + 1] - this.first[v] === 1;
      if (v === endNode) { goal = { e, s: s & 1 ? 0 : this.len[e] }; best = g; last = s; via = P[s]; break; }
      for (let k = this.first[v]; k < this.first[v + 1]; k++) {
        const t = this.out[k], turn = Math.abs(wrap(this.dirs[t * 2] - end)), back = t >> 1 === e;
        if (auto ? back || turn > AUTO_TURN || !this.drivable(t) || retraces(s, t) : back && !alone && e !== A.e) continue;
        const c = g + (back ? 60 : mode === 'foot' ? 0 : turn > 2.6 ? 45 : turn > .8 ? 11 : 0);
        if (t >> 1 === B.e && endNode < 0) { const q = c + cost(t, t & 1 ? this.len[B.e] - B.s : B.s); if (q < best) { best = q; last = t; via = s; } }
        const q = c + cost(t, this.len[t >> 1]); if (q < D[t]) { D[t] = q; P[t] = s; push(q + guess(t), t); }
      }
    }
    if (auto && best === Infinity && A.e !== B.e && B.d > .05) {
      let distance = AUTO_REACH;
      for (const p of this.near(to[0], to[1], distance)) for (const d of [0, 1]) {
        const s = p.e * 2 + d;
        if (p.d > distance || D[s] === Infinity || p.e === A.e && (d ? p.s > A.s : p.s < A.s)) continue;
        const q = D[s] - cost(s, d ? p.s : this.len[p.e] - p.s);
        if (p.d < distance || q < best) { goal = p; distance = p.d; best = q; last = s; via = P[s]; }
      }
    }
    if (best === Infinity) return null;
    const S = [last];
    for (let s = via; s >= 0; s = P[s]) S.push(s);
    return this.tell(S.reverse(), A, goal, mode);
  }
  course(A, s) { const p = this.point(A.e, Math.max(0, A.s - 4), {}), q = this.point(A.e, Math.min(this.len[A.e], A.s + 4), {}), h = Math.atan2(q.x - p.x, -(q.z - p.z)); return s & 1 ? wrap(h + Math.PI) : h; }

  /** The list of edges as a line and a list of turns. pts: x, z, how far right of the line one rides, metres so far. */
  tell(S, A, B, mode) {
    const P = [], cuts = []; let L = 0, t = 0, climb = 0, lane = 0; const X = this.xy, foot = mode === 'foot', car = mode === 'auto' || mode === 'car' || mode === 'siren'; const add = (x, z, o) => { const n = P.length; if (n) { const d = Math.hypot(x - P[n - 4], z - P[n - 3]); if (d < .05) return; L += d; } P.push(x, z, o, L); };
    S.forEach((s, i) => {
      const e = s >> 1, d = s & 1, len = this.len[e]; let a = 0, b = len; if (i === 0) a = d ? len - A.s : A.s; if (i === S.length - 1) b = d ? len - B.s : B.s; const r = this.rank[e], w = this.w[e], sd = this.side[s], o = foot ? r < 6 ? w / 2 + 1.6 : 0 : !car && this.lane[e] >> d & 1 && !Number.isNaN(sd) ? d ? -sd : sd : r >= 6 ? 0 : this.one[e] ? 0 : w / 4;
      if (mode === 'auto' && b - a < .05) return;
      cuts.push([L, e, d]); const n = this.at[e + 1] - this.at[e]; let m = 0, x0, z0; for (let k = 0; k < n; k++) { const q = (d ? this.at[e + 1] - 1 - k : this.at[e] + k) * 2, x = X[q], z = X[q + 1]; if (k) { const l = Math.hypot(x - x0, z - z0) || 1e-6; if (m < a && m + l > a) { const f = (a - m) / l; add(x0 + (x - x0) * f, z0 + (z - z0) * f, o); } if (m < b && m + l > b) { const f = (b - m) / l; add(x0 + (x - x0) * f, z0 + (z - z0) * f, o); } m += l; } if (m >= a - .01 && m <= b + .01) add(x, z, o); x0 = x; z0 = z; }
      const part = Math.max(0, b - a), up = this.up[s] * part / (len || 1); climb += up; if (this.lane[e] >> d & 1) lane += part; const v = foot ? PACE.foot : car ? CAR.pace[r] ?? 3 : PACE.bike * (r === 8 || r === 10 ? .6 : r === 6 ? .8 : this.lane[e] >> d & 1 ? 1.08 : 1); t += part / v + up * (foot ? 5 : car ? 0 : 7) + (r < 5 && i && this.first[this.b[e] + 1] - this.first[this.b[e]] > 2 ? 5 : 0);
    });
    if (mode === 'auto' && !L) return null;
    if (P.length === 4) P.push(P[0] + .1, P[1], P[2], .1);
    const way = { mode, pts: Float32Array.from(P), len: L, seconds: t, climb, lane, steps: [] };
    if (mode === 'auto') { way.cuts = cuts; way.startS = S[0] & 1 ? this.len[A.e] - A.s : A.s; }
    way.steps = this.steps(cuts, way, S); way.hills = this.hills(way); return way;
  }
  steps(cuts, way, S) {
    const T = [], nm = e => this.name[e] ? this.names[this.name[e] - 1] : '', o = {}, p = {}, q = {};
    for (let i = 1; i < cuts.length; i++) {
      const [m, e] = cuts[i], prev = cuts[i - 1][1], v = S[i] & 1 ? this.b[e] : this.a[e]; at(way, m, o); at(way, Math.max(0, m - 11), p); at(way, Math.min(way.len, m + 11), q); const turn = wrap(Math.atan2(q.x - o.x, -(q.z - o.z)) - Math.atan2(o.x - p.x, -(o.z - p.z))), fork = this.first[v + 1] - this.first[v] > 2; if (!fork) continue; const L = T.at(-1);
      if (L && m - L.m < 24 && L.sum) { L.turn += turn; L.end = m; if (nm(e)) L.name = nm(e); L.seen = true; continue; } if (Math.abs(turn) > (nm(e) !== nm(prev) ? .5 : .75)) T.push({ m, end: m, turn, name: nm(e), sum: true });
    }
    // a street without a name lends that of the next one that has one, if it comes soon
    for (const s of T) if (!s.name) for (const [m, e] of cuts) if (m >= s.m && m < s.m + 80 && nm(e)) { s.name = nm(e); break; }
    const R = T.filter(s => Math.abs(wrap(s.turn)) > .42).map(s => ({ m: s.m, turn: +wrap(s.turn).toFixed(2), name: s.name })); R.push({ m: way.len, turn: 0, name: '', there: true }); return R;
  }
  /** Stretches of 80 m and more that climb over 4 in a hundred: { m, len, up, grade }. */
  hills(way) {
    const o = {}, R = [], D = 40; let run = null; for (let m = 0; m + D <= way.len; m += D) { at(way, m, o); const h = this.height(o.x, o.z); at(way, m + D, o); const g = (this.height(o.x, o.z) - h) / D; if (g > .035) { run ??= { m, len: 0, up: 0 }; run.len += D; run.up += g * D; } else if (run) { R.push(run); run = null; } } if (run) R.push(run); return R.filter(r => r.len >= 80 && r.up / r.len > .04).map(r => ({ ...r, grade: r.up / r.len }));
  }
}

/** The place m metres along a way: x, z, and the unit direction there. */
export function at(way, m, o = {}, hint = 0) {
  const P = way.pts, n = P.length / 4; let i = hint; if (P[i * 4 + 3] > m) i = 0; if (n - i > 24) { let a = i, b = n - 1; while (b - a > 1) { const c = a + b >> 1; P[c * 4 + 3] <= m ? a = c : b = c; } i = a; } while (i < n - 2 && P[i * 4 + 7] < m) i++;
  const k = i * 4, l = P[k + 7] - P[k + 3] || 1e-6, t = Math.max(0, Math.min(1, (m - P[k + 3]) / l)); o.x = P[k] + (P[k + 4] - P[k]) * t; o.z = P[k + 1] + (P[k + 5] - P[k + 1]) * t; o.dx = (P[k + 4] - P[k]) / l; o.dz = (P[k + 5] - P[k + 1]) / l; o.o = P[k + 6]; o.i = i; return o;
}
/** Where on the way someone at x, z is: { m, d }. Looks near m0 only, so that a way that crosses itself does not jump. */
export function onWay(way, x, z, m0 = 0, back = 40, ahead = 120) {
  const P = way.pts, n = P.length / 4; let bd = 1e9, m = m0; let i = at(way, Math.max(0, m0 - back)).i; for (; i < n - 1; i++) { const k = i * 4; if (P[k + 3] > m0 + ahead) break; const dx = P[k + 4] - P[k], dz = P[k + 5] - P[k + 1], L = dx * dx + dz * dz || 1e-9, t = Math.max(0, Math.min(1, ((x - P[k]) * dx + (z - P[k + 1]) * dz) / L)), d = Math.hypot(P[k] + dx * t - x, P[k + 1] + dz * t - z); if (d < bd) { bd = d; m = P[k + 3] + t * Math.sqrt(L); } } return { m, d: bd };
}
