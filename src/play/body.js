// What people of the crowd do with their bodies when something happens: fists, raised arms, clapping, filming, a start, a fall and getting up again. Works on people/pose.js.
import { HOLD, GRIP, NB, solve } from '../people/pose.js'; import { clamp, damp, angleTo } from '../data.js';
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
Object.assign(HOLD, {
  fist: { p: [.13, .14, .24], n: [-.5, 0, -.85], e: [.8, -1, -.1], f: [0, 1, .1] }, up: { p: [.19, .43, .1], n: [0, .1, 1], e: [.8, -.3, -.1], f: [.1, 1, .1] }, clap: { p: [-.1, -.14, .3], n: [-1, 0, 0], e: [.7, -1, -.2], f: [0, .5, .85] },
  film: { p: [-.1, .12, .33], n: [-.15, .15, -.97], e: [.5, -1, -.1], f: [-.1, .95, .3] }, point: { p: [.04, .02, .53], n: [-.3, -.9, 0], e: [.4, -1, -.2], f: [0, .05, 1] }, brace: { p: [.05, .16, .42], n: [0, .2, 1], e: [.8, -.6, -.1], f: [.1, 1, .3] }, shin: { p: [-.05, -.4, .4], n: [0, -.8, -.6], e: [.9, -.3, -.4], f: [-.3, -.4, .85] }, clutch: { p: [-.14, -.22, .2], n: [-.3, .1, -.95], e: [.7, -1, -.4], f: [-.9, .2, .3] },
});
Object.assign(GRIP, { fist: [1.25, 1.55], up: [-.15, -.1], clap: [-.2, -.15], film: [-.3, -.35], point: [.15, .2], brace: [-.2, -.2], shin: [.3, .4], clutch: [.6, .9] });
const BASE = { fist: [...HOLD.fist.p], up: [...HOLD.up.p], clap: [...HOLD.clap.p] }, FULL = new Set(['push', 'pull', 'umbrella', 'stick', 'tray', 'strum', 'fret', 'ring']), BOTH = new Set(['up', 'clap', 'brace']);
/** Keeps the fists shaking and the hands clapping. t: seconds. */
export function beat(t) { const s = Math.sin(t * 17); HOLD.fist.p[1] = BASE.fist[1] + s * .055; HOLD.fist.p[2] = BASE.fist[2] + s * .07; HOLD.up.p[1] = BASE.up[1] + Math.sin(t * 9) * .035; HOLD.up.p[0] = BASE.up[0] + Math.sin(t * 7) * .03; HOLD.clap.p[0] = BASE.clap[0] - .055 + .055 * Math.abs(Math.sin(t * 13)); }

export class Bodies {
  constructor(people, streets) { this.P = people; this.s = streets; this.on = new Set(); this.down = new Set(); this.held = new Set(); }
  clear() { this.on.clear(); this.held.clear(); this.down.clear(); }
  /** Looks at the bike for so many seconds. The people of people.js then also step out of its way. */
  look(p, sec) { const t = this.P.t; if (!(p.stop > t)) p.heed = t - .01; p.stop = Math.max(p.stop || 0, t + sec); }
  /** One gesture: fist, up, clap, film or point. Full hands stay full. Returns false if there is no hand for it. */
  gest(p, kind, sec) {
    if (p.fallen) return false; const q = p.s0; if (p.g) { if (p.g.kind === kind) { p.g.sec = Math.max(p.g.sec, p.g.t + sec); return true; } return false; } const free = { L: !FULL.has(q.L), R: !FULL.has(q.R) }; if (!free.L && !free.R) return false; const g = p.g = { kind, t: 0, sec, L: q.L, R: q.R, has: p.has, l: false, r: false };
    if (BOTH.has(kind)) { g.l = free.L; g.r = free.R; } else if (free.R) g.r = true; else g.l = true; if (g.l) q.L = kind; if (g.r) q.R = kind; q.own = [undefined, undefined]; if (kind === 'film') { const phone = g.r ? 'phone' : 'phoneL'; if (!p.has.includes(phone)) p.has = [...p.has.filter(h => h.endsWith('L') === g.r), phone]; } this.on.add(p); this.move(p, 0); return true;
  }
  move(p, dt) { const g = p.g, q = p.s0; g.t += dt; const w = clamp(Math.min(g.t / .16, (g.sec - g.t) / .3), 0, .995); q.own[0] = g.l ? w : undefined; q.own[1] = g.r ? w : undefined; if (g.t >= g.sec || p.gone) this.drop(p); }
  drop(p) { const g = p.g; if (!g) return; p.s0.L = g.L; p.s0.R = g.R; p.s0.own = undefined; if (g.kind === 'film') p.has = g.has; p.g = null; this.on.delete(p); }
  /** Hands somebody over to fn(p, dt) for sec seconds, instead of the walk of people.js. */
  lead(p, sec, fn, then) { p.ctl = fn; p.lede = { t: sec, then }; this.held.add(p); }
  /** Back to an ordinary walk from wherever they are now. */
  free(p, walk) { p.ctl = null; this.held.delete(p); if (walk || (p.mode === 'walk' && p.stray)) { p.mode = 'walk'; p.sp ||= p.C.speed || 1.3; p.lead = { gone: 1 }; p.team = null; p.hop = 1; p.at = null; p.over = 0; p.stray = 0; } }
  /** Stops, turns to the bike and stays so for a moment. */
  face(p, sec) { if (p.ctl || p.sit || p.mode === 'cross' || p.fallen) return; const P = this.P; this.lead(p, sec, (q, dt) => { q.v = damp(q.v, 0, 9, dt); this.step(q, Math.sin(q.yaw) * q.v * dt, -Math.cos(q.yaw) * q.v * dt); q.yaw += clamp(angleTo(q.yaw, Math.atan2(P.B0.x - q.x, q.z - P.B0.z)), -6 * dt, 6 * dt); }); }
  /** Jumps back from the bike: a short hop away from its way. */
  start(p, side, bf) { if (p.ctl || p.sit || p.fallen) return; let t = 0; p.y = Math.max(p.y, .2); const x = -bf[1] * side, z = bf[0] * side; this.lead(p, .75, (q, dt) => { t += dt; q.dg = 0; q.v = 0; q.yaw += clamp(angleTo(q.yaw, Math.atan2(-x, z)), -5 * dt, 5 * dt); const v = 3.4 * Math.max(0, 1 - t / .5); this.step(q, x * v * dt, z * v * dt); if (t < .16) q.y = Math.max(q.y, .12 + 1.5 * t * (1 - t / .3)); }); }
  step(p, dx, dz) { const q = { x: p.x + dx, z: p.z + dz }; this.s.resolve(q, .27); this.s.bumpPosts(q, .22); p.x = q.x; p.z = q.z; }
  /** Goes to x, z at speed v. True once there. */
  go(p, x, z, v, dt, near = .5) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < near) { p.v = damp(p.v, 0, 10, dt); if (p.v < .05) p.v = 0; return true; } p.yaw += clamp(angleTo(p.yaw, Math.atan2(dx, -dz)), -7 * dt, 7 * dt); p.v = damp(p.v, Math.min(v, .6 + d * 2), 5, dt); this.step(p, Math.sin(p.yaw) * p.v * dt, -Math.cos(p.yaw) * p.v * dt); return false; }
  /** Knocks somebody over along (dx, dz) with so many metres a second. lie, sit: seconds on the ground and sitting up; sit may be Infinity, until rise() is called. */
  knock(p, dx, dz, v, { lie = 1, sit = 1.6, then } = {}) {
    if (p.fallen || p.sit) return false; this.drop(p); if (p.at) { p.at.wait = 0; p.at = null; p.mode = 'walk'; p.over = 0; } const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw), on = fx * dx + fz * dz > -.1 ? 1 : -1, F = p.fallen = { t: 0, on, yaw: Math.atan2(dx * on, -dz * on), v: Math.min(v * .55, 3.6), dx, dz, lie, sit, then, k: 0, u: 0, off: -on * .85 * p.body.H / 1.75 }; p.has = p.has.filter(h => h === 'pushchair'); p.v = 0; p.stray = 1; this.down.add(p);
    this.lead(p, Infinity, (q, dt) => { F.v *= Math.exp(-3.2 * dt); q.v = 0; q.dg = 0; this.step(q, dx * F.v * dt, dz * F.v * dt); q.yaw += angleTo(q.yaw, F.yaw) * Math.min(1, dt * 14); }); return true;
  }
  rise(p) { const F = p.fallen; if (F && F.sit === Infinity) { F.sit = 0; F.t = Math.max(F.t, .5 + F.lie + .5); } }
  /** Lays the fallen on the ground: runs after the crowd has been posed, and before it is drawn. */
  fall(p, dt) {
    const F = p.fallen; if (p.gone) { this.down.delete(p); return; } F.t += dt; const b = p.body, C = this.P.crowd, t1 = .5 + F.lie, t2 = t1 + .55 + F.sit; const a = Math.min(1, (F.t / .5) ** 2) * Math.PI / 2 - (F.t > .5 ? .07 * Math.exp(-(F.t - .5) * 7) * Math.abs(Math.sin((F.t - .5) * 13)) : 0); F.k = sm((F.t - t1) / .55); F.u = sm((F.t - t2) / .75);
    const q = { ...p.s0, v: 0, go: 0, run: 0, ph: 0, look: 0, nod: 0, twist: 0, sip: 0, gest: 0, stoop: 0, lean: 0, own: undefined, L: 'brace', R: 'brace', sit: 0 }; if (F.k < 1) { q.own = [.95, .95].map(x => x * (F.on > 0 ? 1 : 1 - .6 * sm((F.t - .4) / .4))); solve(b, q, LIE); tilt(LIE, -F.on * a, (F.on > 0 ? .17 : .13) * a / 1.571); }
    if (F.k > 0) { solve(b, { ...q, own: undefined, sit: .07, L: 'lap', R: 'shin', nod: .25 }, SIT); shift(SIT, F.off); } if (F.u > 0) { solve(b, { ...q, own: undefined, L: null, R: null }, UP); shift(UP, F.off); }
    const out = C.bonesOf(p.row); if (F.k <= 0) out.set(LIE); else if (F.u <= 0) F.k >= 1 ? out.set(SIT) : blend(b, LIE, SIT, F.k, out); else blend(b, SIT, UP, F.u, out);
    if (F.u >= 1) { const m = F.off * p.scale * p.wide; p.x -= Math.sin(p.yaw) * m; p.z += Math.cos(p.yaw) * m; p.ox = undefined; p.fallen = null; this.down.delete(p); this.free(p); F.then?.(p); }
  }
  /** Where the middle of a body on the ground is. */
  middle(p) { const m = p.fallen ? p.fallen.off * p.scale : 0; return [p.x - Math.sin(p.yaw) * m, p.z + Math.cos(p.yaw) * m]; }
  update(dt, t) { beat(t); for (const p of this.on) this.move(p, dt); for (const p of this.held) { if (p.gone) { this.held.delete(p); continue; } const l = p.lede; if ((l.t -= dt) <= 0) { this.free(p); l.then?.(p); } } for (const p of this.down) this.fall(p, dt); }
}
const LIE = new Float32Array(NB * 12), SIT = new Float32Array(NB * 12), UP = new Float32Array(NB * 12), zero = [0, 0, 0];
/** Tips a posed body about the line under its feet by a radians (positive: on its back), and lifts it a little. */
function tilt(o, a, lift) { const c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < NB * 12; i += 12) { for (let k = 0; k < 4; k++) { const y = o[i + 4 + k], z = o[i + 8 + k]; o[i + 4 + k] = c * y - s * z; o[i + 8 + k] = s * y + c * z; } o[i + 7] += lift; } }
const shift = (o, z) => { for (let i = 11; i < NB * 12; i += 12) o[i] += z; };
const jointOf = (b, i) => i < 22 ? b.J[i] : i > 27 ? b.eyes?.[i - 28] || b.J[5] : i > 23 ? (b.fing ? b.fing[i > 25 ? 1 : 0][i & 1] : b.J[i > 25 ? 13 : 9]) : zero;
/** From one pose to another: joints go straight across, and each bone stays a proper turn. */
function blend(b, A, B, k, out) {
  for (let i = 0; i < NB; i++) { const o = i * 12, j = jointOf(b, i), m = [], P = []; for (let r = 0; r < 3; r++) { const q = o + r * 4; P[r] = 0; for (const [X, w] of [[A, 1 - k], [B, k]]) P[r] += w * (X[q] * j[0] + X[q + 1] * j[1] + X[q + 2] * j[2] + X[q + 3]); for (let c = 0; c < 3; c++) m[r * 3 + c] = A[q + c] * (1 - k) + B[q + c] * k; }
    let l = Math.hypot(m[0], m[1], m[2]) || 1; m[0] /= l; m[1] /= l; m[2] /= l; const d = m[0] * m[3] + m[1] * m[4] + m[2] * m[5]; m[3] -= d * m[0]; m[4] -= d * m[1]; m[5] -= d * m[2]; l = Math.hypot(m[3], m[4], m[5]) || 1; m[3] /= l; m[4] /= l; m[5] /= l; m[6] = m[1] * m[5] - m[2] * m[4]; m[7] = m[2] * m[3] - m[0] * m[5]; m[8] = m[0] * m[4] - m[1] * m[3];
    for (let r = 0; r < 3; r++) { const q = o + r * 4; for (let c = 0; c < 3; c++) out[q + c] = m[r * 3 + c]; out[q + 3] = P[r] - (m[r * 3] * j[0] + m[r * 3 + 1] * j[1] + m[r * 3 + 2] * j[2]); } }
}
