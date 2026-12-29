// People at the stops: when the doors stand open some of those who wait step in at the front, and others come out in the middle and walk on.
import { angleTo, clamp, damp, hash } from '../../data.js';
import { FLOOR } from './inside.js';
const SEEN = 55; // metres from the eye beyond which nobody would notice

export class Boarding {
  constructor({ people, streets }) { this.people = people; this.s = streets; }
  /** A point beside bus v in the world: x to the right of its middle, z back from it. */
  at(v, x, z) { const s = Math.sin(v.yaw), c = Math.cos(v.yaw); return [v.x + c * x - s * z, v.z + s * x + c * z]; }
  /** Once a step for every bus with open doors; doors: [[front, back] ...] of its spec, metres from its middle. */
  tend(v, doors, dt, eye) {
    if (v.open < .7 || v.shut) { if (v.open < .1) v.served = undefined; return; } if (Math.hypot(v.x - eye.x, v.z - eye.z) > SEEN) return;
    if (v.served !== v.at) { v.served = v.at; v.steps = 0; const r = k => hash(Math.round(v.hue * 9999), v.at * 7 + k); v.out = v.at ? Math.floor(r(1) * 3.4) : 0; v.nextOut = .3; v.in = v.at < v.route.stops.length - 1 ? 1 + Math.floor(r(2) * 3) : 0; v.nextIn = .7; }
    v.nextOut -= dt; v.nextIn -= dt; if (v.out && v.nextOut < 0) { v.out--; v.nextOut = 1.1 + hash(v.out, 5) * .7; this.leave(v, doors[1 + v.out % (doors.length - 1)] || doors[0]); } if (v.in && v.nextIn < 0) { v.in--; v.nextIn = 1.3; this.enter(v, doors[0]); }
  }
  enter(v, door) {
    const z = (door[0] + door[1]) / 2, [x, y] = this.at(v, 1.7, z); let b = null, bd = 9; for (const p of this.people.p) { if (p.how !== 'bus' || p.ctl || p.fallen || p.R === 'push') continue; const d = Math.hypot(p.x - x, p.z - y); if (d < bd) { bd = d; b = p; } } if (!b) return;
    v.steps++; b.spot = undefined; b.t0 = 0; b.ctl = (p, dt) => { p.t0 += dt; if (v.gone || v.open < .4 || p.t0 > 14) { v.steps--; return this.free(p); } const [ox, oz] = this.at(v, 1.75, z), [ix, iz] = this.at(v, .5, z), out = Math.hypot(ox - p.x, oz - p.z), d = Math.hypot(ix - p.x, iz - p.z), near = p.over1 || out < .4; if (near) p.over1 = true; this.step(p, near ? ix : ox, near ? iz : oz, 1.15, dt); if (d < .45) { v.steps--; p.gone = 1; } };
  }
  leave(v, door) {
    const P = this.people, S = this.s, z = (door[0] + door[1]) / 2, [x, y] = this.at(v, .8, z), q = S.nearest(x, y, 24, 7); if (!q) return; const [ax, ay] = this.at(v, 2.6, z), sd = (ax - q.x) * -q.dz + (ay - q.z) * q.dx > 0 ? 1 : -1; if (S.surface(ax, ay) < 1 || S.resolve({ x: ax, z: ay }, .25)) return; const id = P.who(x, y), dir = hash(P.k, 3) < .5 ? 1 : -1, p = P.make({ id, x, z: y, yaw: v.yaw + Math.PI / 2, mode: 'walk', e: q.e, s: q.s, sd, dir, off: clamp(q.d - S.w[q.e] / 2 + 1, .7, 3), sp: 1.25 + hash(P.k, 4) * .25, v: .8, go: 1, room: 3 }); if (!p) return;
    v.steps++; p.t0 = 0; p.ctl = (p, dt) => { p.t0 += dt; const d = Math.hypot(ax - p.x, ay - p.z); this.step(p, ax, ay, 1.15, dt); if (d < .5 || p.t0 > 6) { v.steps--; p.ctl = null; p.hop = 1; p.no = 4; } };
  }
  /** Passengers of a bus that can be looked into: people of the street's own crowd, each on a seat. */
  fill(v) { const P = this.people, L = v.riders = []; for (const s of v.car.seats) { s.taken = false; if (s.up || L.length > 11 /* their legs would go through the box of the wheel */ || hash(Math.round(v.hue * 9999), 300 + s.id) > .4 || P.free.length < 30) continue; const p = P.make({ id: P.who(v.x, v.z, 'still'), x: v.x, z: v.z, yaw: v.yaw + s.yaw, mode: 'sit', sit: s.y - .02, deck: FLOOR, home: [v.x, v.z, v.yaw], ctl: () => {} }); if (!p) continue; s.taken = true; p.seat = s; L.push(p); } }
  empty(v) { for (const p of v.riders || []) p.gone = 1; v.riders = null; }
  /** They go with the bus, after it has moved. */
  carry(v) { for (const p of v.riders) { const [x, z] = this.at(v, p.seat.x, p.seat.z + (p.seat.yaw ? -.06 : .06)); p.x = p.ox = x; p.z = p.oz = z; p.yaw = v.yaw + p.seat.yaw; p.y = FLOOR + v.y; p.v = 0; p.each = false; } }
  /** Back to the life of the street. */
  free(p) { p.ctl = null; p.how = undefined; p.mode = 'walk'; p.over1 = false; const q = this.s.nearest(p.x, p.z, 30, 6); if (!q) { p.gone = 1; return; } p.e = q.e; p.s = q.s; p.sd = (p.x - q.x) * -q.dz + (p.z - q.z) * q.dx > 0 ? 1 : -1; p.dir = 1; p.off = clamp(q.d - this.s.w[q.e] / 2, .7, 3); p.sp ||= 1.25; p.hop = 1; }
  step(p, x, z, speed, dt) { const y = Math.atan2(x - p.x, p.z - z), t = angleTo(p.yaw, y); p.yaw += clamp(t * 5, -4, 4) * dt; p.v = damp(p.v, Math.abs(t) > 1.2 ? .25 : speed, 5, dt); const d = Math.hypot(x - p.x, z - p.z) || 1, m = Math.min(d, p.v * dt); p.x += (x - p.x) / d * m; p.z += (z - p.z) / d * m; }
}
