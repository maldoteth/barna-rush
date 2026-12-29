import { clamp, hash, lerp } from '../data.js';
import { Spring } from './spring.js';

const HARD = 17, SLIP = [1.5, 9], JUDDER = 9.5, FASTEST = 11;
/** Metres the ground of each kind of streets.surface() lifts a wheel, and how long its bumps are. */
const ROUGH = [[.0011, .55], [.0024, .6], [.0075, .7], [.0055, .2], [.005, .8]], SETTS = [.011, .35];
const wave = (x, k) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return lerp(hash(i, k), hash(i + 1, k), s) * 2 - 1; }, soft = (v, most) => most * Math.tanh(v / most), ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** What the wheels of a car do to a camera that is fixed to it: kerbs, setts, tyres that scrape, blows. Nothing in it is random: the same road shakes in the same way. */
export class Jolts {
  constructor() { this.x = new Spring(); this.y = new Spring(); this.z = new Spring(); this.reset(); }
  reset() { for (const s of [this.x, this.y, this.z]) s.set(0); this.roll = this.judder = 0; this.was = null; this.rate = 0; /** Metres to the right, up and back; radians nose up and left side down. */ this.out = { x: 0, y: 0, z: 0, nod: 0, tilt: 0 }; }
  /** A blow of so many metres a second that the wheels do not know of. */
  knock(blow) { this.y.speed += clamp(blow, 0, 9) * .05; }

  /** setts: the road here is laid with small stones. */
  step(dt, car, setts = false) {
    const W = car.wheels, was = this.was, up = W.reduce((a, w) => a + w.up, 0) / 4, slip = Math.max(...W.map(w => w.slip)), o = this.out; if (!(dt > 0)) return o;
    if (was) {
      const ax = (car.vx - was.vx) / dt, az = (car.vz - was.vz) / dt, spare = a => Math.sign(a) * clamp(Math.abs(a) - HARD, 0, 540) * dt, along = spare(ax * car.fx + az * car.fz), across = spare(az * car.fx - ax * car.fz), rate = clamp((up - was.up) / dt, -1.6, 1.6);
      this.z.speed += along * .17; this.x.speed -= across * .17; this.y.speed += (rate - this.rate) * .22; this.rate = rate;
    }
    this.was = { vx: car.vx, vz: car.vz, up };
    this.x.to(0, 17, dt, .42); this.y.to(0, 15, dt, .5); this.z.to(0, 17, dt, .42);
    const kind = Math.round(W.reduce((a, w) => a + w.ground, 0) / 4), [high, long] = setts && kind < 2 ? SETTS : ROUGH[kind] || ROUGH[0], v = Math.abs(car.v), rough = high * clamp(v / 7, 0, 1.25), scrape = ease(SLIP[0], SLIP[1], slip);
    this.roll += Math.min(v / long, FASTEST) * dt; this.judder += JUDDER * dt * (scrape > 0 ? 1 : 0); const p = this.roll, q = this.judder;
    o.x = soft(this.x.at, .09) + wave(q, 4) * scrape * .004; o.y = soft(this.y.at, .06) + wave(p, 1) * rough + wave(q, 5) * scrape * .003; o.z = soft(this.z.at, .11);
    o.nod = soft(this.y.at * .1 - this.z.at * .11, .014) + wave(p + .5, 2) * rough * .12 + wave(q, 6) * scrape * .0011; o.tilt = soft(this.x.at * .12, .012) + wave(p * .7, 3) * rough * .1; return o;
  }
}
