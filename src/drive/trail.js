import { clamp, U } from '../data.js';
import { wheelHeight } from '../road/ride.js';
import { RADIUS } from './body.js';
import { SMOKE, DUST, MIST } from './smoke.js';
import { RUBBER, RUT, DRIED, DIRT } from './tracks.js';
import { SPARK, DROP, CLOD } from './bits.js';

/** What lies loose on each kind of ground of streets.surface(): how much dust and how many clods it gives, how deep a wheel sinks in, its colour in the sun. */
const LOOSE = [{ dust: 0, clods: 0, rut: 0, tint: [.50, .47, .43] }, { dust: .05, clods: 0, rut: 0, tint: [.56, .53, .48] }, { dust: .16, clods: .8, rut: .55, tint: [.33, .27, .18] }, { dust: .75, clods: .7, rut: .5, tint: [.62, .56, .46] }, { dust: 1, clods: 1, rut: .9, tint: [.80, .69, .50] }];
const PHASE = (Math.sqrt(5) - 1) / 2;
const PUFF = .32, CLOUD = .55, SPRAY = .42, CARRY = 7, JUMP = 5, TYRE = .108, PATCH = .10;
const ramp = (a, b, v) => clamp((v - a) / (b - a), 0, 1), spread = w => (Math.random() - .5) * w;

/** What the four wheels of one car throw up and leave behind. */
export class Trail {
  /** air: { smoke, tracks, bits, streets }. share: how much of it all, 1 for the player's own car. */
  constructor(air, share = 1) { this.air = air; this.share = share; this.rate = share; this.wheels = Array.from({ length: 4 }, () => ({ known: false, x: 0, z: 0, y: 0, heat: 0, dirt: 0, tint: LOOSE[4].tint, rank: Math.random(), puffs: 0, clouds: 0, spray: 0, clods: 0, band: air.tracks.band() })); }
  /** The car has stopped being there: its bands end where they are. */
  lift() { for (const w of this.wheels) { w.known = false; w.band.on = false; w.heat = w.dirt = 0; } }

  /** body: a CarBody. scraping: nobody drives it and all its wheels slide. */
  step(dt, body, scraping = false) {
    if (dt <= 0) return; const { air } = this, wet = U.uWet.value, speed = body.speed, { fx, fz } = body; this.rate = this.share * (air.low ? .52 : 1);
    for (let i = 0; i < 4; i++) {
      const w = body.wheels[i], t = this.wheels[i], x = body.x + fx * w.a - fz * w.b, z = body.z + fz * w.a + fx * w.b, dx = x - t.x, dz = z - t.z, far = Math.hypot(dx, dz);
      if (!t.known || far > JUMP) { t.known = true; t.x = x; t.z = z; t.y = air.streets.height(x, z); t.heat = t.dirt = t.puffs = t.clouds = t.spray = t.clods = 0; t.band.on = false; continue; }
      const vx = body.vx - body.spin * (z - body.z), vz = body.vz + body.spin * (x - body.x), c = Math.cos(w.steer), s = Math.sin(w.steer), hx = fx * c - fz * s, hz = fz * c + fx * s, roll = scraping ? 0 : w.rate * RADIUS, rubX = vx - hx * roll, rubZ = vz - hz * roll;
      const load = scraping ? 1 : clamp(w.load, 0, 2), slip = scraping ? speed * .8 : w.slip, kind = Math.max(0, scraping ? air.streets.surface(x, z) : w.ground), G = LOOSE[kind] || LOOSE[0], hard = kind < 2, side = Math.sign(w.b) || 1;
      if (G.dust > .1 && load > 0) { t.dirt = Math.max(t.dirt, G.dust * (1 - wet * .8)); t.tint = G.tint; } else t.dirt *= Math.exp(-far / CARRY);

      const rubbed = hard ? ramp(2.2, 11, slip) * load * (1 - wet) : 0; t.heat += (rubbed - t.heat) * (1 - Math.exp(-dt / (rubbed > t.heat ? .22 : .14)));
      if (t.heat > .03 && load > 0) this.burn(t, x, z, dx, dz, far, dt, body, rubX, rubZ, slip, side); else t.puffs = 0;
      const stir = (hard ? Math.max(G.dust, t.dirt * .35) : G.dust * (1 - wet * .85)) * load * (ramp(2, 17, speed) * .55 + ramp(.8, 9, slip) * .7);
      if (stir > .012) this.stir(t, x, z, dx, dz, far, dt, body, rubX, rubZ, stir, side, hard ? t.tint : G.tint, hard ? t.dirt * .3 : G.clods, speed, slip);
      if (wet > .2 && load > 0 && speed > 3.5) this.splash(t, x, z, dx, dz, far, dt, body, wet * ramp(3.5, 24, speed), side, i > 1);

      const rubber = hard ? ramp(1.6, 8.5, slip) * clamp(load, 0, 1.4) * .74 * (1 - wet * .8) : 0, rut = G.rut * clamp(load, 0, 1) * (.75 + .25 * ramp(0, 6, slip)), dried = hard && wet > .25 ? ramp(1, 6, speed) * .8 * Math.min(1, load) : 0, dirty = hard ? t.dirt * .5 : 0;
      const what = rut > .02 ? RUT : rubber > .03 && rubber >= Math.max(dried * .4, dirty) ? RUBBER : dried > .03 ? DRIED : DIRT, k = what === RUT ? rut : what === RUBBER ? rubber : what === DRIED ? dried : dirty;
      if ((t.band.on || k > .015) && air.tracks.due(t.band, x, z, k, what)) { const y = wheelHeight(air.streets, x, z), go = Math.hypot(vx, vz) || 1, askew = Math.abs(vx * hz - vz * hx) / go; air.tracks.lay(t.band, x, y, z, k, what, TYRE * Math.sqrt(Math.max(0, 1 - askew * askew)) + PATCH * askew); }
      const ground = air.streets.height(x, z); if (ground !== t.y) { if (ground > t.y && speed > 4) this.kerb(x, z, body, speed); t.y = ground; }
      t.x = x; t.z = z;
    }
  }

  /** Rubber that burns: thrown where the tread drags it, along with a part of the car's own speed. */
  burn(t, x, z, dx, dz, far, dt, body, rubX, rubZ, slip, side) {
    const { smoke } = this.air, gap = PUFF / this.rate, travel = far + Math.min(20, slip) * dt * .45; t.puffs = Math.min(gap * 7, t.puffs + travel); const drag = Math.min(.30, 3.2 / (slip + .1));
    for (; t.puffs > gap; t.puffs -= gap) {
      const back = Math.min(1, (t.puffs - gap) / Math.max(.001, travel)), m = Math.random(), big = .28 + 1.95 * m * m, out = side * (.2 + Math.random() * 1.45);
      t.rank = (t.rank + PHASE) % 1;
      smoke.add(SMOKE, x - dx * back + spread(.16), .06, z - dz * back + spread(.16), body.vx * .10 + rubX * drag - body.fz * out + spread(1.5), .35 + Math.random() * 1.4 + slip * .03, body.vz * .10 + rubZ * drag + body.fx * out + spread(1.5), .16 + Math.random() * .16, t.heat * .168 * big, 2 + 1.6 * Math.random() + Math.min(1.4, t.heat), .48 + .42 * Math.random() + .21 * t.heat, .11 + .29 * Math.random(), .98, .93, .86, back * dt, dx / dt, dz / dt, t.rank);
    }
  }
  stir(t, x, z, dx, dz, far, dt, body, rubX, rubZ, much, side, tint, clods, speed, slip) {
    const { smoke, bits } = this.air, gap = CLOUD / this.rate, r = tint[0], g = tint[1], b = tint[2], travel = far + slip * dt * .3; t.clouds += travel; if (t.clouds > gap * 5) t.clouds = gap * 5;
    for (; t.clouds > gap; t.clouds -= gap) {
      const back = Math.min(1, (t.clouds - gap) / Math.max(.001, travel)), m = Math.random(), out = side * (.4 + Math.random() * 1.1), q = .88 + .2 * Math.random();
      smoke.add(DUST, x - dx * back + spread(.3), .07, z - dz * back + spread(.3), body.vx * .16 + rubX * .1 - body.fz * out + spread(1.2), .5 + Math.random() * .9 + speed * .035, body.vz * .16 + rubZ * .1 + body.fx * out + spread(1.2), .16 + Math.random() * .12, much * .30 * (.4 + 1.3 * m * m), 1.6 + 1.8 * Math.random() + much, .46 + .3 * Math.random(), -.05 + .10 * Math.random(), r * q, g * q, b * q, back * dt, dx / dt, dz / dt);
    }
    t.clods += clods * (speed * .9 + slip * 3.2) * dt * this.rate * (much > .1 ? 1 : 0); for (let n = 0; t.clods > 1; t.clods--) { if (n++ > 5) { t.clods = 0; break; } const up = 1 + Math.random() * 2.2 + speed * .06, h = Math.random(), k = .5 + .5 * Math.random(); bits.add(CLOD, x + spread(.2), .05, z + spread(.2), body.vx * (.35 + Math.random() * .35) + rubX * .2 - body.fz * spread(2.6), up * (.6 + slip * .05), body.vz * (.35 + Math.random() * .35) + rubZ * .2 + body.fx * spread(2.6), .004 + h * h * h * .016, .9 + Math.random() * .7, r * k, g * k, b * k); }
  }
  /** Water from the tread: a mist that hangs behind the car, and drops. */
  splash(t, x, z, dx, dz, far, dt, body, much, side, rear) {
    const { smoke, bits } = this.air, gap = SPRAY / this.rate, { vx, vz, fx, fz, speed } = body; t.spray += far; if (t.spray > gap * 5) t.spray = gap * 5;
    for (; t.spray > gap; t.spray -= gap) {
      const back = Math.min(1, (t.spray - gap) / Math.max(.001, far)), out = side * (.2 + Math.random() * 1.6), on = .28 + Math.random() * .3, m = Math.random();
      smoke.add(MIST, x - dx * back - fx * .3, .16 + Math.random() * .2, z - dz * back - fz * .3, vx * on - fz * out, .8 + Math.random() * 1.3 + speed * .035, vz * on + fx * out, .14 + Math.random() * .12, much * (rear ? .065 : .032) * (.5 + 1.2 * m * m), .7 + .75 * Math.random(), .75 + .46 * Math.random(), -.35, .86, .90, .94, back * dt);
      if (Math.random() < much * 1.65) { const up = 1 + Math.random() * 2.4 + speed * .05; bits.add(DROP, x - dx * back, .08 + Math.random() * .2, z - dz * back, vx * (.4 + Math.random() * .4) - fz * (side * Math.random() * 2.6 + spread(1)), up, vz * (.4 + Math.random() * .4) + fx * (side * Math.random() * 2.6 + spread(1)), .003 + Math.random() ** 3 * .006, 1, 1, 1, 1, back * dt); }
    }
  }
  /** A wheel strikes the edge of the pavement. */
  kerb(x, z, body, speed) {
    const { smoke, bits } = this.air, hard = ramp(3, 15, speed) * this.rate, { vx, vz } = body;
    for (let i = 0; i < 2 + hard * 5; i++) smoke.add(DUST, x + spread(.3), .1, z + spread(.3), vx * .2 + spread(2), .3 + Math.random() * .9, vz * .2 + spread(2), .1 + Math.random() * .1, .035 + .07 * hard, .9 + Math.random(), .4 + Math.random() * .25, 0, .62, .59, .54);
    if (speed > 9) for (let i = 0; i < hard * 7; i++) bits.add(SPARK, x + spread(.1), .1, z + spread(.1), vx * .5 + spread(3), .8 + Math.random() * 2, vz * .5 + spread(3), .004, .2 + Math.random() * .35, 14, 7.5, 2.2);
    for (let i = 0; i < 2 + hard * 6; i++) bits.add(CLOD, x, .1, z, vx * .4 + spread(3), .8 + Math.random() * 2, vz * .4 + spread(3), .004 + Math.random() * .007, 1.1, .4, .38, .35);
  }
}
