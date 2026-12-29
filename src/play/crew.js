import { angleTo, clamp } from '../data.js';
import { IDS } from '../people/cast.js';
import { SPARED } from './phones.js';
import { emit } from './bus.js';

const CAST = IDS.filter(id => !SPARED.has(id));
const SHOVE = 3, WARN = 7;

export class Crew {
  constructor(thieves) {
    this.thieves = thieves;
    this.play = thieves.play;
    this.blockers = new Set();
    this.slow = 0;
  }
  get player() { return this.play.walk.foot.on ? this.play.walk.foot : this.play.bike; }
  get walking() { return this.play.walk.foot.on; }
  available() {
    const P = this.play, F = P.walk.foot;
    if (P.mode() !== (F.on ? 'foot' : 'ride') || F.ask.open || P.walk.gps()?.inside?.on) return false;
    return F.on ? !F.away && !F.busy && !F.shot && F.loss.state === 'none' : !P.lesson.on && !P.runs.now && !P.snatch.run.on && !P.snatch.bag.length && P.tricks.mode !== 'down';
  }
  has(p) { return p === this.carrier || this.blockers.has(p); }
  recruit(ahead, side) {
    const T = this.thieves, { B, bf: [fx, fz], s, P } = T;
    const x = B.x + fx * ahead - fz * side, z = B.z + fz * ahead + fx * side;
    let best, dist = 3.8;
    for (const p of P.p) {
      if (p.gone || p.ctl || p.g || p.fallen || p.sit || p.team || p.lead || p.site || p.mode !== 'walk' || p.at || SPARED.has(p.id) || this.has(p)) continue;
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < dist && s.clear(B.x, B.z, p.x, p.z)) { best = p; dist = d; }
    }
    if (best) return best;
    for (const shift of [0, 1, -1, 2, -2]) {
      const q = { x: x - fz * shift, z: z + fx * shift };
      if (s.surface(q.x, q.z) < 0 || s.resolve(q, .4) || s.bumpPosts(q, .3) || !s.clear(B.x, B.z, q.x, q.z)) continue;
      if (P.p.some(p => Math.hypot(p.x - q.x, p.z - q.z) < 1)) continue;
      return P.make({ id: CAST[Math.floor(T.dice() * CAST.length)], ...q, yaw: Math.atan2(-fx, fz), mode: 'walk', sp: 1.3, lead: { gone: 1 } });
    }
  }
  start() {
    const T = this.thieves;
    if (!this.available() || !T.P.p.length) return false;
    const side = T.dice() < .5 ? 1 : -1;
    const t = this.carrier = this.recruit(10, side);
    if (!t) return false;
    for (const [d, k] of [[13, -side], [18, side]]) {
      const p = this.recruit(d, k * 1.7);
      if (p) this.blockers.add(p);
    }
    if (!this.blockers.size) return false;
    T.job = { crew: this, t, step: 'stalk', kind: 'phone', at: T.t };
    for (const p of [t, ...this.blockers]) {
      p.has = [];
      p.L = p.R = p.s0.L = p.s0.R = null;
      p.stray = 1;
    }
    T.bodies.lead(t, 6, (p, dt) => {
      p.dg = 0;
      T.bodies.go(p, T.B.x + T.bf[0] * 1.2, T.B.z + T.bf[1] * 1.2, 4.2, dt, .2);
    });
    let n = 0;
    for (const p of this.blockers) {
      const slot = n++;
      T.bodies.lead(p, 75, (q, dt) => this.block(q, slot, dt));
    }
    return true;
  }
  steal() {
    const T = this.thieves, J = T.job, p = J.t;
    J.step = 'run'; J.at = T.t;
    p.yaw = Math.atan2(T.bf[0], -T.bf[1]);
    p.v = 4.8;
    T.flee(...T.bf);
    T.goods.phone.visible = true;
    T.log.push({ t: +T.t.toFixed(1), id: p.id, from: 'player', what: 'phone', blockers: this.blockers.size });
    this.play.walk.gps()?.add({ id: 'my-phone', live: () => [p.x, p.z], icon: 'thief', label: 'Your phone', edge: true });
    this.slow = T.t + .85;
    T.ui.toast('They took your phone!', `Catch the marked thief. ${this.play.keys.pad ? 'R3' : 'E'} shoves the others, or steer around them.`, '', 4200);
    this.play.keys.rumble(.65, .35, 180);
    emit('theft', { x: p.x, z: p.z, what: 'phone', player: true });
  }
  block(p, slot, dt) {
    const T = this.thieves, B = T.B, t = this.carrier;
    const running = T.job.step === 'run', d = Math.hypot(t.x - B.x, t.z - B.z) || 1;
    const [fx, fz] = running && d > 2 ? [(t.x - B.x) / d, (t.z - B.z) / d] : T.bf;
    const ahead = running ? 1.5 + slot * 4 : d + 2.5 + slot * 4;
    p.dg = 0;
    if (running && Math.hypot(p.x - B.x, p.z - B.z) < 3.3) {
      p.v = 0;
      p.yaw += clamp(angleTo(p.yaw, Math.atan2(B.x - p.x, p.z - B.z)), -7 * dt, 7 * dt);
      T.bodies.gest(p, 'brace', .5);
      return;
    }
    T.bodies.go(p, B.x + fx * ahead, B.z + fz * ahead, 4.5, dt, .25);
  }
  shove() {
    if (!this.near || !this.available()) return false;
    this.push = this.near;
    return true;
  }
  hint(p) {
    const U = this.play.ui;
    if (this.push !== p) this.push = null;
    if (p) {
      this.prompt = this.push ? 'Ready to shove' : `<kbd class="tap">${this.play.keys.pad ? 'R3' : 'E'}</kbd> Shove or dodge`;
      U.hint(this.prompt);
    } else if (this.prompt && U.h0 === this.prompt) U.hint('');
    this.near = p;
  }
  update(dt) {
    const T = this.thieves, J = T.job, age = T.t - J.at, { d } = T.ahead(J.t);
    if (J.step === 'stalk') {
      if (!this.available() || age > 5 || d > 25) return T.drop(true);
      if (d < 2.2 && T.s.clear(T.B.x, T.B.z, J.t.x, J.t.z)) this.steal();
      else return;
    }
    if (!this.available()) return this.hint(null);
    const P = this.player, [fx, fz] = T.bf;
    if (this.slow > T.t) P.v *= Math.exp(-dt * 22);
    let near, distance = WARN;
    for (const p of this.blockers) {
      const dx = p.x - T.B.x, dz = p.z - T.B.z, f = dx * fx + dz * fz, a = Math.abs(dz * fx - dx * fz);
      if (p.gone || p.fallen || f < -1) {
        this.blockers.delete(p);
        if (!p.gone && !p.fallen) T.bodies.free(p, true);
      } else if (f > -.4 && a < 2 && Math.hypot(dx, dz) < distance && T.s.clear(T.B.x, T.B.z, p.x, p.z)) {
        distance = Math.hypot(dx, dz); near = p;
      }
    }
    if (near && distance < SHOVE && (this.push === near || distance < 1.1)) {
      const shove = this.push === near;
      this.blockers.delete(near);
      const side = (near.z - T.B.z) * fx - (near.x - T.B.x) * fz < 0 ? -1 : 1;
      T.bodies.knock(near, -fz * side, fx * side, shove ? 6 : 3, { lie: .55, sit: .5 });
      if (!shove) {
        P.v *= .25;
        this.slow = T.t + .55;
      }
      this.play.sound.thud(shove ? .25 : .5);
      this.play.keys.rumble(.4, .25, 100);
      this.play.hud.pop(shove ? 'Shoved clear!' : 'Blocked!', 0);
      near = null;
    }
    this.hint(near);
    if (T.t - J.at > 1.2 && d < 1.45 && P.v > 1 && T.s.clear(T.B.x, T.B.z, J.t.x, J.t.z)) T.struck(J.t, P.v, T.bf, !this.walking && P.pitch > .2);
  }
  end() {
    this.hint(null);
    this.play.walk.gps()?.remove('my-phone');
    for (const p of this.blockers) if (!p.gone && !p.fallen) this.thieves.bodies.free(p, true);
    this.blockers.clear();
  }
}
