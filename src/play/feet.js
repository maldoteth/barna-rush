import { clamp, damp, lerp, angleTo } from '../data.js'; import { STANCE } from './gait.js';
const S = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, LR = ['L', 'R'], side = s => s === 'L' ? -1 : 1;
const FAR = .42, NEAR = .075, TWIST = .36, STILL = .32;
const blank = () => ({ held: false, x: 0, z: 0, yaw: 0, ox: 0, oz: 0, oy: 0, down: 0, slope: 0, step: null, at: null });

export class Feet {
  constructor() { this.reset(); }
  reset() { this.f = { L: blank(), R: blank() }; this.body = this.adjust = null; this.rise = 0; this.new = true; }
  /** What she stands on went from (x0, z0) to (x1, z1), turned by `turn` and rose by `up`. */
  ride(x0, z0, x1, z1, turn = 0, up = 0) { if (this.body !== null) this.body += up; const c = Math.cos(turn), s = Math.sin(turn); for (const f of [this.f.L, this.f.R]) for (const p of [f, f.at, f.step]) if (p) { const dx = p.x - x0, dz = p.z - z0; p.x = x1 + dx * c - dz * s; p.z = z1 + dx * s + dz * c; p.yaw += turn; } }
  /** D: from draft(). at: { x, z, yaw, y: true height of her own origin, v, spin: radians a second to the right, ground(x, z): true height of the ground there } */
  settle(D, at, dt) {
    const { x, z, yaw, y, v, spin, ground } = at, c = Math.cos(yaw), n = Math.sin(yaw), world = (a, b, k = c, m = n) => [x + k * a - m * b, z + m * a + k * b], under = (a, b) => clamp(ground(a, b) - y, -.75, .75), stands = Math.abs(v) < STILL && !D.air, lost = f => f.at && Math.hypot(f.at.x - x, f.at.z - z) > 1.6;
    if (this.new || lost(this.f.L) || lost(this.f.R)) { this.f = { L: blank(), R: blank() }; this.new = false; }
    let descent = 0;
    for (const s of LR) {
      const f = this.f[s], g = D.feet[s], m = side(s);
      if (!D.air && g.ground && f.held && !f.step) {
        const [tx, tz] = world(g.x, g.z);
        if (Math.hypot(f.x - tx, f.z - tz) > FAR) f.step = { t: 0, x: f.x, z: f.z, yaw: f.yaw, y: 0, lift: f.lift };
      }
      if (stands || (f.step && !D.air)) this.stand(s, f, g, m, { x, z, yaw, spin, under }, dt);
      else this.go(f, g, m, { D, yaw, v, world, under }, dt);
      f.at = { x: f.px, z: f.pz, yaw: f.pyaw };
      const dx = f.px - x, dz = f.pz - z;
      g.x = c * dx + n * dz; g.z = -n * dx + c * dz; g.y = f.y;
      g.ground = f.held && !f.step; g.out = m * angleTo(yaw, f.pyaw); g.lift = f.lift; g.slope = f.slope;
      if (!stands && !D.air) descent = Math.min(descent, g.ground ? f.y : f.down || 0);
    }
    this.carry(D.air, y, dt);
    if (!D.air) {
      const level = (this.f.L.y + this.f.R.y) / 2;
      const target = stands ? clamp(level, -.12, .2) : Math.max(-.28, descent) * .8;
      this.adjust = damp(this.adjust ?? target, target, 22, dt);
      D.body[1] += clamp(this.body - y, -.1, .1) + this.adjust;
      if (stands) for (const s of LR) if (this.f[s].step) D.body[0] -= side(s) * .022 * Math.sin(Math.min(1, this.f[s].step.t) * Math.PI);
    } else this.adjust = 0;
    return D;
  }
  /** The height her body has: a step in the ground is softened, a long slope followed without delay. */
  carry(air, level, dt) { if (this.body === null || air || Math.abs(this.body - level) > .5) { this.body = level; this.rise = 0; return; } if (!dt) return; const k = 1 - Math.exp(-11 * dt), to = this.body + this.rise * dt, d = level - to; this.body = to + k * d; this.rise += k * k / (2 - k) * d / dt; }
  /** Walking, running, jumping. */
  go(f, g, m, { D, yaw, v, world, under }, dt) {
    const [wx, wz] = world(g.x, g.z), way = yaw + m * g.out;
    if (f.step) { f.held = false; f.step = null; f.ox = f.px - wx; f.oz = f.pz - wz; f.oy = angleTo(way, f.pyaw); }
    let tilt = 0;
    if (g.ground) {
      if (!f.held) { f.held = true; f.x = wx; f.z = wz; f.yaw = way; }
      f.ox = f.x - wx; f.oz = f.z - wz; f.oy = angleTo(way, f.yaw);
      f.px = f.x; f.pz = f.z; f.pyaw = f.yaw; f.y = f.h = under(f.x, f.z); f.lift = g.lift;
      f.slope = this.slope(f.x, f.z, f.yaw, under);
      return;
    } else {
      const w = v < 0 ? 1 - g.w : g.w, k = D.air ? 1 - S(0, .12, D.air) : 1 - S(0, .8, w);
      if (f.held && !D.air) { f.ox = f.x - wx; f.oz = f.z - wz; f.oy = angleTo(way, f.yaw); }
      f.held = false; f.px = wx + f.ox * k; f.pz = wz + f.oz * k; f.pyaw = way + f.oy * k; f.lift = g.lift;
      if (D.air) { f.y = g.y; f.h = 0; } else {
        const [tx, tz] = world(g.x, g.next ?? g.z), to = under(tx, tz), from = f.h ?? 0, floor = under(f.px, f.pz);
        const rise = to > from ? S(0, .5, w) : S(.35, .95, w), base = lerp(from, to, rise);
        const above = Math.max(.2, g.y);
        f.down = to * S(.45, .97, w);
        f.y = clamp(base + g.y, floor + Math.min(g.y, .015), floor + above);
        tilt = w > .7 ? this.slope(tx, tz, yaw, under) : 0;
      }
    }
    f.slope = damp(f.slope, tilt, 16, dt);
  }
  /** Standing: a foot that is no longer where it belongs is lifted and put right, one after the other. */
  stand(s, f, g, m, { x, z, yaw, spin, under }, dt) {
    const quick = clamp(Math.abs(spin) / 2.6, 0, 1), lead = yaw + clamp(spin * .3, -.5, .5), a = Math.cos(lead), b = Math.sin(lead), gx = m * STANCE.x, tx = x + a * gx - b * STANCE.z, tz = z + b * gx + a * STANCE.z, way = lead + m * STANCE.out, other = this.f[s === 'L' ? 'R' : 'L'];
    if (!f.at) { f.held = true; f.x = tx; f.z = tz; f.yaw = way; f.h = under(tx, tz); }
    else if (!f.held && !f.step && f.y - (f.h ?? 0) < .04 && Math.hypot(f.px - tx, f.pz - tz) < NEAR * 1.4) { f.held = true; f.x = f.px; f.z = f.pz; f.yaw = f.pyaw; }
    else if (!f.held && !f.step) { f.h = under(f.px, f.pz); f.step = { t: 0, x: f.px, z: f.pz, yaw: f.pyaw, y: Math.max(0, f.y - f.h), lift: f.lift || 0 }; }
    if (!f.step) { const off = l => Math.hypot(l.x - l.tx, l.z - l.tz) / NEAR + Math.abs(angleTo(l.way, l.yaw)) / TWIST; f.tx = tx; f.tz = tz; f.way = way; const mine = off(f); if (mine > 1 && other.held && !other.step && !(other.tx !== undefined && off(other) > mine)) f.step = { t: 0, x: f.x, z: f.z, yaw: f.yaw, y: 0, lift: f.lift || 0 }; }
    if (f.step) {
      const q = f.step; q.t += dt / lerp(.3, .17, quick); const k = S(0, 1, q.t), long = Math.hypot(tx - q.x, tz - q.z); f.px = lerp(q.x, tx, k); f.pz = lerp(q.z, tz, k); f.pyaw = q.yaw + angleTo(q.yaw, way) * k; const up = Math.sin(Math.min(1, q.t) * Math.PI), h = under(f.px, f.pz); f.y = Math.max(h, lerp(f.h ?? h, h, k)) + up * clamp(.03 + long * .16, 0, .09) + q.y * (1 - k); f.lift = lerp(q.lift, 0, k) + up * .28; if (q.t >= 1) { f.step = null; f.held = true; f.x = f.px; f.z = f.pz; f.yaw = f.pyaw; f.h = h; f.lift = 0; }
    } else { f.px = f.x; f.pz = f.z; f.pyaw = f.yaw; f.y = f.h = under(f.x, f.z); f.lift = damp(f.lift || 0, g.lift, 24, dt); }
    f.slope = damp(f.slope, f.step ? 0 : this.slope(f.px, f.pz, f.pyaw, under), 14, dt); f.ox = f.oz = f.oy = f.down = 0;
  }
  /** How steeply the ground rises ahead, radians; an edge is no slope. */
  slope(x, z, yaw, under) { const s = Math.sin(yaw) * .12, c = -Math.cos(yaw) * .12, d = under(x + s, z + c) - under(x - s, z - c); return Math.abs(d) < .075 ? Math.atan(d / .24) : 0; }
}
