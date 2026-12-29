// The other visitors: they stroll from place to place round the columns, stop and look up, take pictures, sit down on the benches. The crowd is that of the street (src/people.js), lent while one is inside.
import { angleTo, clamp, damp } from '../data.js'; import { H } from '../land.js'; import { now } from '../transit/clock.js'; import { bird } from '../pigeon/bird.js';
import { free, toOwn, toWorld, turned } from './plan.js';
const MOST = 46, STEP = 3.75, rnd = Math.random, BODY = .3;

/** Places one can stroll between, and which of them see each other: { list: [{ x, z, to: [index] }], way(a, b) }. breath: lets a picture pass, for this takes a fifth of a second. */
export async function paths(P, breath) {
  const X = P.outline.map(q => q[0]), Z = P.outline.map(q => q[1]), list = [], at = new Map(); for (let i = Math.ceil(Math.min(...X) / STEP); i * STEP < Math.max(...X); i++, await breath()) for (let j = Math.ceil(Math.min(...Z) / STEP); j * STEP < Math.max(...Z); j++) for (const [dx, dz] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) { const x = i * STEP + dx, z = j * STEP + dz; if (!free(P, x, z, .75)) continue; at.set(i + ',' + j, list.length); list.push({ x, z, i, j, to: [] }); break; }
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / .3); for (let k = 0; k <= n; k++) if (!free(P, a.x + (b.x - a.x) * k / n, a.z + (b.z - a.z) * k / n, .5)) return false; return true; };
  for (const a of list) { for (const [di, dj] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const k = at.get((a.i + di) + ',' + (a.j + dj)); if (k !== undefined && clear(a, list[k])) { a.to.push(k); list[k].to.push(list.indexOf(a)); } } await breath(); }
  // only what hangs together counts: a corner nobody can reach is no goal
  let best = []; const seen = new Set(); list.forEach((_, s) => { if (seen.has(s)) return; const L = [s]; seen.add(s); for (let i = 0; i < L.length; i++) for (const k of list[L[i]].to) if (!seen.has(k)) { seen.add(k); L.push(k); } if (L.length > best.length) best = L; }); const ok = new Set(best);
  return { list, goals: best, near(x, z) { let b = -1, bd = 1e9; for (const k of ok) { const d = Math.hypot(list[k].x - x, list[k].z - z); if (d < bd) { bd = d; b = k; } } return b; }, way(a, b) { const from = new Map([[a, -1]]), L = [a]; for (let i = 0; i < L.length && !from.has(b); i++) for (const k of list[L[i]].to) if (!from.has(k)) { from.set(k, L[i]); L.push(k); } if (!from.has(b)) return []; const W = []; for (let k = b; k !== -1; k = from.get(k)) W.push(list[k]); return W.reverse(); } };
}

/** From when to when visitors are let in on a day 'YYYYMMDD', in hours: the timetable of December 2026 on sagradafamilia.org. */
export function hours(day) { if (/^(1225|1226|0101|0106)$/.test(day.slice(4))) return [9, 14]; return new Date(Date.UTC(+day.slice(0, 4), day.slice(4, 6) - 1, +day.slice(6))).getUTCDay() ? [9, 18] : [10.5, 18]; }

export class Visitors {
  static async make(I, breath) { const P = I.room.plan, /* they keep off the steps of the altar */ plan = P.treads?.length ? { ...P, obstacles: [...P.obstacles, { ring: P.treads[0].ring, h: 0 }] } : P; return new Visitors(I, plan, await paths(plan, breath)); }
  constructor(I, plan, paths) { this.plan = plan; this.paths = paths; this.I = I; this.P = I.G.traffic.people; this.F = I.foot; this.mine = []; this.on = false; this.seats = new Set(); }
  /** Full in the hours the temple is open to visitors, a handful when it is not. */
  get want() { const { day, s } = now(), [a, b] = hours(day); return Math.round(MOST * (s > a * 3600 && s < b * 3600 ? 1 : .22)); }
  enter() { const P = this.P; if (this.on || !P.crowd) return; this.on = true; this.kept = P.p; this.seen = P.crowd.visible; P.p = this.mine = []; P.lent = true; this.I.scene.add(P.crowd); P.crowd.visible = true; for (let i = 0; i < this.want; i++) this.come(); }
  leave() { const P = this.P; if (!this.on) return; this.on = false; for (const p of this.mine) P.free.push(p.row); this.mine = []; this.seats.clear(); P.p = this.kept; P.lent = false; this.I.b.street.add(P.crowd); P.crowd.visible = this.seen; }
  drop() { this.leave(); }
  /** Somebody who has been here for a while: on a bench, or standing, or on the way. */
  come() {
    const { list, goals } = this.paths, P = this.P, me = this.I.own(), sit = rnd() < .3 && this.bench(); let x, z, yaw = rnd() * 6.283; if (sit) { ({ x, z, yaw } = sit); } else for (let i = 0; i < 12; i++) { const q = list[goals[Math.floor(rnd() * goals.length)]]; x = q.x + (rnd() - .5) * .8; z = q.z + (rnd() - .5) * .8; if (Math.hypot(x - me[0], z - me[1]) > 2.6 && !this.mine.some(o => Math.hypot(o.own[0] - x, o.own[1] - z) < 1.3)) break; }
    const [X, Z] = toWorld(x, z); let id = P.who(X, Z, sit || rnd() < .4 ? 'still' : 'tour'); if (id === 'guardia' || /runner|builder|sweeper|waiter/.test(id)) id = rnd() < .5 ? 'tourist_man' : 'tourist_woman'; const p = P.make({ id, x: X, z: Z, y: 0, yaw: turned(yaw), mode: sit ? 'sit' : 'stand', sit: sit ? sit.seat : 0, how: 'inside', home: [X, Z, turned(yaw)] }); if (!p) { if (sit) this.seats.delete(sit.id); return; }
    this.tidy(p, !!sit); p.own = [x, z]; p.true = this.I.y; p.y = p.true - H(X, Z); p.pace = .7 + rnd() * .5; if (sit) { p.seat = sit; p.what = 'sit'; p.left = 20 + rnd() * 90; p.gaze = rnd() < .5 ? -.35 : undefined; } else rnd() < .55 ? this.stop(p) : this.stroll(p);
  }
  /** Nobody keeps an umbrella open in here, or pushes a bike, or drinks coffee. */
  tidy(p, sit) { for (const k of ['R', 'L']) if (/umbrella|push|coffee|pull/.test(p[k] || '')) p[k] = p.s0[k] = sit ? 'lap' : null; p.has = p.has.filter(h => !/umbrella|pushchair|coffee|trolley|suitcase|skateboard|towel|beachbag|tray/.test(h)); p.R0 = p.R; p.L0 = p.L; p.has0 = p.has; }
  bench() { const L = this.I.room.plan.benches; for (let i = 0; i < 8 && L.length; i++) { const k = Math.floor(rnd() * L.length), b = L[k], n = Math.max(1, Math.floor((b.w - .5) / .72)), j = Math.floor(rnd() * n), id = k + ':' + j; if (this.seats.has(id) || this.seats.has(k + ':' + (j - 1)) && rnd() < .7) continue; const s = seatOf(b, j, n); if (Math.hypot(s.x - this.I.own()[0], s.z - this.I.own()[1]) < 1.4) continue; this.seats.add(id); return { ...s, id }; } return null; }
  hands(p, R, has) { p.R = p.s0.R = R; p.has = has; if (R !== p.R0) p.L = p.s0.L = R === 'camera' ? 'camera' : null; else p.L = p.s0.L = p.L0; }
  /** Stands a while: head back, or a picture, or both. */
  stop(p) { p.mode = 'stand'; p.what = 'look'; p.way = null; p.left = 5 + rnd() * 14; p.turn = p.yaw + (rnd() - .5) * 2.4; const k = rnd(); p.gaze = k < .72 ? -(.35 + rnd() * .4) : undefined; if (k > .45 && k < .82) { this.hands(p, 'film', ['phone', ...p.has0.filter(h => h.endsWith('L'))]); p.gaze = -(.15 + rnd() * .3); } else this.hands(p, p.R0, p.has0); }
  stroll(p) { const { goals, near, way } = this.paths, a = near(...p.own); let W = []; for (let i = 0; i < 4 && W.length < 3; i++) W = way.call(this.paths, a, goals[Math.floor(rnd() * goals.length)]); if (W.length < 2) return this.stop(p); W = W.slice(0, 3 + Math.floor(rnd() * 9)); p.off = [(rnd() - .5) * .6, (rnd() - .5) * .6]; p.way = W.slice(1).map(q => [q.x + p.off[0], q.z + p.off[1]]); p.mode = 'stand'; p.what = 'walk'; p.gaze = rnd() < .25 ? -.25 : undefined; p.still = 0; this.hands(p, p.R0, p.has0); }
  /** One step of everybody. */
  step(dt) {
    if (!this.on) return; const P = this.P, F = this.I.room.floors, me = this.I.own(), here = bird.on ? null : me; P.t += dt; P.ring++; for (let i = this.mine.length - 1; i >= 0; i--) if (!this.mine[i].own) { P.free.push(this.mine[i].row); this.mine.splice(i, 1); } /* somebody whom the street has made in the last moment */
    for (const p of this.mine) {
      if (p.what === 'sit') { p.v = 0; if ((p.left -= dt) < 0 && !p.held) p.left = 30 + rnd() * 90; continue; } let vx = 0, vz = 0, want = 0; const [x, z] = p.own;
      if (p.what === 'walk') { const q = p.way[0], dx = q[0] - x, dz = q[1] - z, d = Math.hypot(dx, dz); if (d < .5) { p.way.shift(); if (!p.way.length) { this.stop(p); continue; } } vx = dx / (d || 1); vz = dz / (d || 1); want = p.pace; if (p.v < .1) { if ((p.still += dt) > 2.2) { this.stop(p); continue; } } else p.still = 0; } else if ((p.left -= dt) < 0) { this.stroll(p); continue; }
      let sx = 0, sz = 0; for (const o of this.mine) { if (o === p || o.what === 'sit') continue; const ex = x - o.own[0], ez = z - o.own[1], r = Math.hypot(ex, ez); if (r > 1 || r < .01) continue; const w = 1 - r; sx += (ex / r - vz * .7) * w; sz += (ez / r + vx * .7) * w; if (want && -(ex * vx + ez * vz) / r > .6) want = Math.min(want, .3 + r * .4); }
      if (here) { const ex = x - here[0], ez = z - here[1], r = Math.hypot(ex, ez); if (r < .8 && r > .01) { const w = (.8 - r) * 4; sx += (ex / r + ez / r * .4) * w; sz += (ez / r - ex / r * .4) * w; } }
      const push = Math.hypot(sx, sz); p.v = damp(p.v, want, 5, dt); let mx = vx * p.v + sx * .8, mz = vz * p.v + sz * .8; if (!want && push < .12) mx = mz = 0; const m = Math.hypot(mx, mz), top = Math.max(p.pace, .9); if (m > top) { mx *= top / m; mz *= top / m; } if (!mx && !mz) { p.v = 0; if (p.turn !== undefined) { const a = angleTo(p.yaw, p.turn); p.yaw += clamp(a, -1.6 * dt, 1.6 * dt); if (Math.abs(a) < .05) p.turn = undefined; } continue; }
      const [X, Z] = toWorld(x + mx * dt, z + mz * dt), q = { x: X, z: Z }; F.resolve(q, BODY, this.I.y); const o = toOwn(q.x, q.z); if (!free(this.plan, o[0], o[1], .12)) { this.stop(p); continue; } if (want) { p.v = Math.min(p.v, Math.hypot(o[0] - x, o[1] - z) / dt + .05); p.yaw += clamp(angleTo(p.yaw, turned(Math.atan2(vx + sx * .5, -(vz + sz * .5)))), -4 * dt, 4 * dt); } p.own = o; p.x = q.x; p.z = q.z; p.y = p.true - H(q.x, q.z);
    }
  }
  /** After the camera has moved. Nobody is drawn from inside their own head. */
  frame(dt) { if (!this.on) return; const P = this.P, c = P.cam = this.I.G.camera, L = P.p; P.p = L.filter(p => p.own && Math.hypot(p.x - c.position.x, p.z - c.position.z) > .6 || Math.abs(p.y + 1.5 - c.position.y) > 1); P.draw(dt, bird.on ? bird.pos : this.I.foot.pos, P.clock || 0); P.p = L; }
}
/** Seat j of n on a bench of the plan: where its middle is, in the frame. */
export function seatOf(b, j, n) { const u = ((j + .5) / n - .5) * (b.w - .3), c = Math.cos(b.yaw), s = Math.sin(b.yaw); return { x: b.x + u * c, z: b.z + u * s, yaw: b.yaw, seat: b.seat }; }
