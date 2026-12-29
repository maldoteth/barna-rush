// The people of an interview: they stand, sit, walk and climb. What face, eyes and hands do is in acting.js, who they are in src/people/library.js.
import * as THREE from 'three'; import { HOLD, stride } from '../../people/pose.js'; import { Acting } from './acting.js'; import { TABLE } from './room.js';
const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ease = x => x * x * (3 - 2 * x);
HOLD.int_rail = { p: [.16, -.42, .24], n: [-.25, -1, 0], e: [.7, -.3, -1], f: [-.1, -.15, 1] };

/** Going along steps F [{ x, y, z, yaw (radians, like a compass), rail: [x, y, z] }], one foot on each, the left on the even ones. t counts the steps: foot k comes down at t = k and stays where it is until the next but one is near. */
export const TREAD = { on: 1.2, side: .082, back: .088, heel: .055 };
export function tread(F, t, J, k0, o = {}) {
  const n = F.length - 1, A = J[k0 ? 20 : 16], Q = J[k0 ? 21 : 17], sg = k0 ? 1 : -1; let k = Math.floor(t); if ((k & 1) !== k0) k--; const u = t - k, up = F[cl(k + 1, 0, n)].y - F[cl(k, 0, n)].y > .05, last = k + 2 > n + 1 || k >= n - 1, plant = (i, p) => {
    const q = F[cl(i, 0, n)], f = [Math.sin(q.yaw), -Math.cos(q.yaw)], a = Math.abs(p), c = Math.cos(a), s = Math.sin(a), dz = A[2] - Q[2], dy = A[1] - Q[1]; let fw = -TREAD.back, y = A[1]; if (p < 0) { fw += dz - dz * c + dy * s; y = Q[1] + dz * s + dy * c; } else if (p > 0) { fw -= TREAD.heel - TREAD.heel * c + A[1] * s; y = TREAD.heel * s + A[1] * c; }
    return { x: q.x + f[0] * fw - f[1] * sg * TREAD.side, y: q.y + y, z: q.z + f[1] * fw + f[0] * sg * TREAD.side, yaw: q.yaw + sg * .08 }; };
  const off = -(up ? .62 : .8), land = i => i <= 0 || F[cl(i, 0, n)].y - F[cl(i - 1, 0, n)].y > .05 ? 0 : i >= n - 1 ? .08 : .24; if (last || u <= TREAD.on) { const p = u < .22 ? land(k) * (1 - ease(u / .22)) : last ? 0 : off * ease(cl((u - .62) / (TREAD.on - .62))) ** 1.2; return { ...plant(k, p), p, toe: Math.max(0, p), on: 1 }; }
  const q = (u - TREAD.on) / (2 - TREAD.on), a = plant(k, off), l = land(k + 2), b = plant(k + 2, l), high = F[cl(k + 2, 0, n)].y - F[cl(k, 0, n)].y, e = high > .05 ? ease(cl((q - (high > .25 ? .22 : .36)) / (high > .25 ? .78 : .64))) : ease(q), h = high > .05 ? ease(cl(q / (high > .25 ? .58 : .36))) : ease(q), p = mix(off, l, ease(cl(high > .05 ? (q - .12) / .45 : q / .7))); let dy = b.yaw - a.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  return { x: mix(a.x, b.x, e), y: mix(a.y, b.y, h) + (high > .05 ? .12 : .05) * Math.sin(Math.PI * q) * (o.lift ?? 1), z: mix(a.z, b.z, e), yaw: a.yaw + dy * e, p, toe: p > 0 ? p : p * ease(cl((q - .12) / .4)), on: q < .35 ? 1 - ease(q / .35) : ease(cl((q - .9) / .1)) };
}
/** The body between the steps: the mean of the line over one step, so that a corner becomes a bow. */
export function between(F, u) { const n = F.length - 1, o = { x: 0, y: 0, z: 0, s: 0, c: 0, rail: [0, 0, 0], hold: 0 }, N = 8; for (let i = 0; i < N; i++) { const v = cl(u + (i + .5) / N - .5, 0, n), k = Math.min(n - 1, Math.floor(v)), t = v - k, a = F[k], b = F[k + 1]; o.x += mix(a.x, b.x, t) / N; o.y += mix(a.y, b.y, t) / N; o.z += mix(a.z, b.z, t) / N; o.s += mix(Math.sin(a.yaw), Math.sin(b.yaw), t); o.c += mix(Math.cos(a.yaw), Math.cos(b.yaw), t); for (const [q, w] of [[a, 1 - t], [b, t]]) if (q.rail) { o.hold += w / N; for (let j = 0; j < 3; j++) o.rail[j] += q.rail[j] * w / N; } } if (o.hold > 0) for (let j = 0; j < 3; j++) o.rail[j] /= o.hold; o.yaw = Math.atan2(o.s, o.c); return o; }

export class Actor {
  /** id: in src/people/head/looks.js; face: the function face() of src/people/face.js; seed: no two people do the same; mood: what the script says of them */
  static async load(id, { face, seed = 3, mood = '' }) { const one = face(id, { copy: true }); await one.ready; const a = new Actor(one, seed, mood); a.forget = () => face.forget(id); return a; }
  constructor(one, seed, mood) {
    this.one = one; this.seed = seed; this.person = one.person; this.root = new THREE.Group(); this.root.add(one); one.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
    const { drive } = this.person; this.life = new Acting(drive, this.root, seed, mood); this.M = drive.M; this.J = drive.body.J; this.H = drive.body.H; this.eye = drive.score.eyes[1];
    this.hands = [0, 1].map(() => { const h = new THREE.Group(); h.matrixAutoUpdate = false; this.root.add(h); return h; }); this.walkway = { ph: 0, v: 0, go: 0, lean: 0, own: null, at: null, feet: null, drop: 0 }; this.yaw = 0; this.sit = 0; this.path = null; this.stair = null; this.step = null;
  }
  /** Whom they look at: a point of the world, a function that gives one, or null for straight ahead. */
  set look(goal) { this.life.attend('you', goal); }
  /** Whom they exchange looks with. */
  set mate(goal) { this.life.attend('mate', goal); }
  /** Stands or sits at x, z; yaw in degrees like a compass (0 looks to -z); sit: height of the chair, table: of what is before them, 0 for none. */
  place(x, z, yaw = 0, sit = 0, table = sit ? TABLE.h : 0) { this.life.place(sit, table); this.root.position.set(x, 0, z); this.yaw = yaw; this.root.rotation.y = -yaw * Math.PI / 180; this.sit = sit; this.path = null; if (this.stair) { this.stair = null; Object.assign(this.walkway, { feet: null, at: null, own: null, go: 0, v: 0, lean: 0 }); } return this; }
  /** Walks through the points [[x, z], ...], then turns to `yaw`; resolves on arrival. */
  walk(points, yaw = null, speed = 1.25) { return new Promise(done => { this.sit = 0; this.path = { points: points.map(p => [...p]), yaw, speed, done }; }); }
  /** Goes up (or along) the steps F, see tread(), from step `from` on, `pace` steps a second, after `wait` seconds; resolves on the last one and stands there. */
  climb(F, { from = 0, pace = 1.85, wait = 0 } = {}) { return new Promise(done => { this.sit = 0; this.path = null; this.stair = { F, t: from, pace, wait, done }; this.goUp(0); }); }
  goUp(dt) {
    const c = this.stair, p = this.walkway, n = c.F.length - 1, k = Math.floor(c.t); if (c.wait > 0) c.wait -= dt; else c.t = Math.min(n, c.t + dt * c.pace); if (Math.floor(c.t) > k) this.step?.(this.root.position); const q = between(c.F, c.t - .46), w = q.yaw, C = Math.cos(w), S = Math.sin(w), R = this.root.position, own = (x, y, z) => [(x - R.x) * C + (z - R.z) * S, y - R.y, -(x - R.x) * S + (z - R.z) * C];
    R.set(q.x, q.y, q.z); this.yaw = w * 180 / Math.PI; this.root.rotation.y = -w; const move = cl((n - c.t) / 1.2), rise = cl((between(c.F, c.t + .5).y - between(c.F, c.t - 1.5).y) / .3); p.feet = [0, 1].map(i => { const f = tread(c.F, c.t, this.J, i), [x, y, z] = own(f.x, f.y, f.z); return { ...f, x, y, z, yaw: w - f.yaw }; }); p.drop = mix(.006, .03, move) + .012 * move * Math.cos((c.t - .15) * 2 * Math.PI); p.go = 1; p.v = .3 + .55 * move; p.ph = (c.t / 2) % 1; if (move < 1) p.v *= move; p.lean = .02 + .11 * rise;
    if (q.hold > .01) p.at = [own(...q.rail), null]; p.own = p.at ? [ease(cl(q.hold * 1.15)), 0] : null; if (c.t >= n && c.done) { const d = c.done; c.done = null; d(); }
  }
  goAlong(dt) {
    const q = this.path, p = this.walkway, k2 = 1 - Math.exp(-dt * 11), to = q.points[0];
    if (to) { const x = to[0] - this.root.position.x, z = to[1] - this.root.position.z, d = Math.hypot(x, z), want = Math.atan2(x, -z) * 180 / Math.PI; let dy = ((want - this.yaw + 540) % 360) - 180; this.yaw += cl(dy, -300 * dt, 300 * dt); const last = q.points.length === 1, v = q.speed * (last ? cl(d / .45, .35, 1) : 1) * (Math.abs(dy) > 70 ? .25 : 1); p.v = mix(p.v, v, k2); p.go = mix(p.go, 1, k2); const s = Math.min(d, p.v * dt); if (d > .03) { this.root.position.x += x / d * s; this.root.position.z += z / d * s; } const ph = p.ph; p.ph = (p.ph + s / stride(Math.max(.3, p.v), this.H)) % 1; if ((ph < .5) !== (p.ph < .5)) this.step?.(this.root.position); if (d < .07) q.points.shift(); } else { p.v = mix(p.v, 0, k2); p.go = mix(p.go, 0, k2); let dy = q.yaw == null ? 0 : ((q.yaw - this.yaw + 540) % 360) - 180; this.yaw += cl(dy, -260 * dt, 260 * dt) * Math.min(1, 6 * dt + .1); if (Math.abs(dy) < 2 && p.go < .06) { p.go = 0; if (q.yaw != null) this.yaw = q.yaw; this.path = null; q.done(); } } this.root.rotation.y = -this.yaw * Math.PI / 180;
  }
  /** Out of breath: one deep one in, one out. */
  puff() { this.life.puff(); }
  give(side, thing) { const i = side === 'R' ? 0 : 1; this.hands[i].clear(); if (thing) this.hands[i].add(thing); }
  /** Words with their length in seconds: lips follow the sounds. `loud`: a function that gives 0..1 from a real voice. */
  speak(text, secs, loud = null) { this.life.say(text, secs, loud); }
  hush() { this.life.hush(); }
  /** Somebody else talks for so many seconds. */
  listen(secs) { this.life.listen(secs); }
  /** One gesture of the scripts (`do`), kept until the next. */
  do(name) { this.life.do(name); }
  /** What they think of an answer: a kind of react.js. */
  react(kind, role = 'lead') { this.life.react(kind, role); }
  /** Says what comes in this tone. */
  tone(name) { this.life.tone(name); }
  /** A feeling of moods.js that stays. */
  feel(mood, much) { this.life.feel(mood, much); }
  /** Goes on unseen for so many seconds: a cut may land in the middle of a movement. */
  settle(s) { this.life.t += s; this.update(.001); }
  headAt(v = new THREE.Vector3()) { const M = this.M, y = this.eye[1], z = this.eye[2], o = 60; return v.set(M[o + 1] * y + M[o + 2] * z + M[o + 3], M[o + 5] * y + M[o + 6] * z + M[o + 7], M[o + 9] * y + M[o + 10] * z + M[o + 11]).applyMatrix4(this.root.matrixWorld); }
  /** So many metres from the camera: from about three on a simpler face will do. The two limits lie apart, so that nobody changes to and fro. */
  far(metres) { const { h } = this.person; h.detail(metres > (h.level ? 2.4 : 3.1) ? 1 : 0); }
  update(dt) {
    if (this.stair) this.goUp(dt); if (this.path) this.goAlong(dt); this.root.updateMatrixWorld(); const p = this.walkway, more = { ph: p.ph, v: p.v, go: p.go }; if (this.stair) Object.assign(more, { feet: p.feet, drop: p.drop }); if (p.at) Object.assign(more, { L: 'int_rail', at: p.at, own: p.own });
    this.life.update(dt, { go: p.go, more, lean: this.stair ? p.lean : 0 }); const B = this.M; for (let i = 0; i < 2; i++) { const o = (22 + i) * 12; this.hands[i].matrix.set(B[o], B[o + 1], B[o + 2], B[o + 3], B[o + 4], B[o + 5], B[o + 6], B[o + 7], B[o + 8], B[o + 9], B[o + 10], B[o + 11], 0, 0, 0, 1); this.hands[i].matrixWorldNeedsUpdate = true; }
  }
  dispose() { this.root.removeFromParent(); this.hands.forEach(h => h.clear()); this.one.dispose(); this.forget?.(); }
}
