import { angleTo, clamp } from '../data.js';

const MARGIN = .55, NOTICE = 1.25;

/** Nobody is ever run over. Whoever stands in the way of a car leaps to the side in time; should a wall stop them, `blocked` asks the driver's foot to brake. movers: bodies with { x, z, vx, vz, fx, fz, hl, hw, speed }. */
export class Leap {
  constructor({ people, bodies, streets }) { this.people = people; this.bodies = bodies; this.streets = streets; this.blocked = false; this.saved = 0; }

  update(dt, movers) {
    this.blocked = false; this.cars = movers;
    for (const c of movers) {
      const speed = c.speed, going = speed > 1.2, dx = going ? c.vx / speed : c.fx, dz = going ? c.vz / speed : c.fz, reach = c.hl + 2 + speed * NOTICE;
      const long = c.hl * Math.abs(dx * c.fx + dz * c.fz) + c.hw * Math.abs(dx * c.fz - dz * c.fx), wide = c.hw * Math.abs(dx * c.fx + dz * c.fz) + c.hl * Math.abs(dx * c.fz - dz * c.fx);
      for (const p of this.people.p) {
        const x = p.x - c.x, z = p.z - c.z; if (p.gone || Math.abs(x) > reach || Math.abs(z) > reach) continue;
        const ahead = x * dx + z * dz - long, across = z * dx - x * dz, need = wide + MARGIN - Math.abs(across);
        if (need <= 0 || ahead < -2 * long - .3) continue;
        const side = Math.abs(across) < .2 ? this.open(p, dx, dz) : Math.sign(across);
        if (ahead < .35) { this.clear(p, -dz * side, dx * side, need); continue; }
        if (!going) { if (ahead < 1.3) this.blocked = true; continue; }
        const eta = ahead / speed; if (eta > NOTICE || p.leaping > 0) continue;
        this.jump(p, -dz * side, dx * side, need + .35, eta, c);
      }
    }
    for (const p of this.people.p) if (p.leaping > 0) p.leaping -= dt;
  }

  /** The side with more room for somebody right before the bonnet. */
  open(p, dx, dz) { const S = this.streets, room = s => { const q = { x: p.x - dz * s * 1.9, z: p.z + dx * s * 1.9 }; return (S.resolve({ ...q }, .3) || S.bumpPosts({ ...q }, .3) ? 0 : 1) + (S.surface(q.x, q.z) > 0 ? .5 : 0); }; return room(1) >= room(-1) ? 1 : -1; }

  jump(p, ux, uz, far, eta, c) {
    if (p.fallen) return this.clear(p, ux, uz, far);
    if (p.sit) { p.sit = 0; p.spot = null; } if (p.at) { p.at.wait = 0; p.at = null; p.over = 0; }
    const sec = clamp(eta * .72, .22, .6), v = far / sec, high = clamp(v * .035, .06, .22), foot = p.y; let t = 0; p.mode = 'walk'; p.stray = 1; p.leaping = sec + .5; this.saved++; this.bodies.drop(p);
    this.bodies.lead(p, sec + 1.1, (q, dt) => {
      const was = t; t += dt; const left = clamp((sec - was) / Math.max(dt, 1e-3), 0, 1);
      if (left > 0) { this.bodies.step(q, ux * v * dt * left, uz * v * dt * left); q.y = foot + high * Math.sin(Math.PI * clamp(t / sec, 0, 1)); q.v = Math.min(v, 5); q.yaw += clamp(angleTo(q.yaw, Math.atan2(ux, -uz)), -11 * dt, 11 * dt); }
      else { q.v = 0; q.yaw += clamp(angleTo(q.yaw, Math.atan2(c.x - q.x, q.z - c.z)), -6 * dt, 6 * dt); }
    }, q => this.bodies.gest(q, 'fist', 1.8));
  }

  /** Last resort: out from under the bumper at once, never through a wall. If there is no way out the car has to stop. */
  clear(p, ux, uz, need) {
    const x = p.x, z = p.z; this.bodies.step(p, ux * need, uz * need); const got = (p.x - x) * ux + (p.z - z) * uz;
    if (got >= need * .7) return;
    this.blocked = true; const S = this.streets;
    for (let r = 1.2; r < 5; r += .6) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, q = { x: x + Math.cos(a) * r, z: z + Math.sin(a) * r }, w = { ...q }; if (S.resolve(w, .28) || S.bumpPosts(w, .25) || this.cars.some(c => Math.abs((q.x - c.x) * c.fx + (q.z - c.z) * c.fz) < c.hl + .4 && Math.abs((q.z - c.z) * c.fx - (q.x - c.x) * c.fz) < c.hw + .4)) continue; p.x = q.x; p.z = q.z; return; }
  }
}
