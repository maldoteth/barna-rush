import { clamp, damp } from '../data.js';
import { RUN } from '../sound/cook.js';
import { CARS } from './steal.js';

/** Top speed of each gear as a share of the car's. */
const GEARS = [.17, .3, .45, .62, .8, 1.06], IDLE = 1, RED = 3.3, SHIFT = .2;

/** The petrol engine of a stolen car, played on the loops of src/sound/cook.js: gears, a dip at each change, a growl under load. Electric cars leave it silent and use synth.js. */
export class Engine {
  constructor(sound) { this.sound = sound; this.rev = 0; this.gear = 0; this.dip = 0; this.load = 0; this.start = 0; }
  spec(drive) { const v = drive.car; return v ? CARS[drive.traffic.types[v.t].id] : null; }
  ignite() { this.start = .9; this.sound.one('gear', .16, { rate: .8 }); this.sound.one('grit1', .3, { rate: .7 }); }
  /** live: it is to be heard. */
  step(dt, drive, live) {
    const m = this.sound.m; const spec = this.spec(drive), c = drive.body, on = spec?.petrol && !(drive.theft.left > 0) && !c.damage?.dead; if (!on) { this.share = clamp(Math.abs(c.v) / c.spec.top, 0, 1); this.name = c.v < -.3 ? 'R' : c.speed < .3 && !drive.throttle ? 'P' : 'D'; if (this.rev > 0) { this.rev = 0; if (m) for (const k of ['petrol', 'petrolRun']) m.set(k, 0, 1, 2000, m.bike); } return; }
    const v = Math.abs(c.v), top = spec.top, n = GEARS.length - 1, throttle = drive.throttle || 0; if (this.gear < n && v > top * GEARS[this.gear] * (throttle > .2 ? .97 : .7)) { this.gear++; this.dip = SHIFT; } else if (this.gear && v < top * GEARS[this.gear - 1] * (throttle > .2 ? .72 : .5)) { this.gear--; this.dip = SHIFT * .5; }
    this.dip = Math.max(0, this.dip - dt); this.start = Math.max(0, this.start - dt); this.load = damp(this.load, this.dip ? 0 : throttle, 9, dt); const spin = c.wheels.reduce((a, w) => Math.max(a, w.slip), 0) * .02, want = Math.max(IDLE + (v < 1 ? throttle * 1.5 : 0), clamp(v / (top * GEARS[this.gear]) * RED, IDLE, RED) + spin) + (this.start > .5 ? 1 : 0); this.rev = damp(this.rev || IDLE, want, this.dip ? 9 : 7, dt);
    this.share = clamp(.1 + (this.rev - IDLE) / (RED - IDLE) * .84, 0, 1); this.name = c.v < -.3 ? 'R' : c.speed < .3 && !throttle ? 'N' : `${this.gear + 1}`; if (!m) return; const heard = live ? 1 : 0;
    const r = this.rev, high = clamp((r - 1.1) / .75, 0, 1) * Math.PI / 2, loud = heard * (.2 + .16 * (r - 1) + .34 * this.load) * (this.dip ? .6 : 1), low = 1100 + r * 1300 + this.load * 3200, inside = drive.view.kind === 'bonnet' ? 1.15 : 1, rough = c.damage?.wear > .5 ? 1 + .06 * Math.sin(performance.now() / 41) : 1;
    m.set('petrol', loud * Math.cos(high) * inside, r * rough, low, m.bike, 0, .05); m.set('petrolRun', loud * Math.sin(high) * inside, r / RUN * rough, low, m.bike, 0, .05);
  }
}
