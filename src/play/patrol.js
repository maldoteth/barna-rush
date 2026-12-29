import { angleTo, clamp, damp, hash, lerp } from '../data.js';
import { Roadblock } from './roadblock.js';

const KEEP = 280, JUMP = 14;
/** Metres each motorbike keeps behind her, and to the right of the way she rode. */
const GAPS = [4.4, 7.6, 11], SIDES = [1.15, -1.25, .3];
/** Metres a second: their best, what is left of it when they are tired, and in the sharpest corner. */
const TOP = 13.4, TIRED = 8.7, CORNER = 3.4, BLIND = 7.6;
/** Seconds at their best, and seconds over which they tire after that. */
const FRESH = 15, FADE = 24;
const SLOW = 5.4, REACH = 3.5, HOLD = 2.2, HIDE = 3, FAR = 40, LUNGE = 5.5;

/**
 * The Guàrdia Urbana behind her on motorbikes, along the very way she rode, so that they never drive through a house.
 * They stay on her wheel while they are fresh, lose metres in every corner, and tire. `caught` and `lost` run from 0 to 1; whoever reads them ends the pursuit (heat.js).
 */
export class Patrol {
  /** o: { bike, streets, traffic, sound, hud, keys }. Set `street` (react.js) later: its bodies make people jump aside and officers run. */
  constructor(o) {
    Object.assign(this, o); this.way = []; this.units = []; this.parked = []; this.t = 0; this.k = 1; this.caught = this.lost = 0; this.seen = false; this.near = 99; this.force = 0; this.on = this.coming = false;
    this.block = new Roadblock(this);
  }
  dice() { return hash(this.k++, 4409); }
  get type() { return this.traffic.types.findIndex(t => t.id === 'moto_guardia'); }
  /** Builds the motorbike ahead of time, so that the first pursuit does not wait for it. */
  ready() { return this.loaded ??= this.traffic.call('moto_guardia'); }

  /** Remembers where she rode. Runs in every frame, also when nobody is after her. */
  track() {
    const P = this.bike.pos, W = this.way, l = W.at(-1), d = l ? Math.hypot(P.x - l[0], P.z - l[1]) : 0;
    if (l && d > JUMP) { W.length = 0; this.stop(); } if (l && W.length && d < 1) return;
    W.push([P.x, P.z, W.length ? l[2] + d : 0]); if (W.length > KEEP) { W.splice(0, 60); for (const u of this.units) u.i = Math.max(0, u.i - 60); }
  }
  /** Metres along her way to where she is now. */
  get head() { const l = this.way.at(-1), P = this.bike.pos; return l ? l[2] + Math.hypot(P.x - l[0], P.z - l[1]) : 0; }

  /** force 0: she rides badly, one motorbike comes. 1 and more: so many phones are in her bag; then there are two or three, officers on foot and cars across the road. More of it during a pursuit wakes them up again. */
  async start(force) {
    this.force = Math.max(this.force, force); this.t = Math.min(this.t, force ? 6 : FRESH); this.lost = 0; if (this.on || this.coming) return;
    this.coming = true; const call = this.call = {}; await this.ready(); if (this.call !== call) return;
    this.coming = false; this.on = true; this.t = force ? 0 : FRESH - 5; this.caught = this.lost = 0; this.seen = true; this.wait = 0; this.next = 5; this.block.reset(); this.join(force ? 13 : 22);
  }
  get size() { return this.force >= 3 ? 3 : this.force ? 2 : 1; }
  /** One more motorbike comes out of a side street, so many metres behind her. */
  join(back) {
    const n = this.units.length, m = this.head - back, [fx, fz] = this.bike.fwd(), T = this.traffic, u = { n, m, i: 0, side: SIDES[n], lunge: 0 };
    if (!this.way.length || this.way[0][2] > m) { const P = this.bike.pos, a = this.way[0] || [P.x, P.z, 0], more = a[2] - m, q = this.streets.nearest(a[0] - fx * more, a[1] - fz * more, 6, 6) || { x: a[0] - fx * more, z: a[1] - fz * more }, d = Math.hypot(q.x - a[0], q.z - a[1]); this.way.unshift([q.x, q.z, a[2] - d]); for (const o of this.units) o.i++; u.m = a[2] - d; }
    u.item = Object.assign(T.fresh(this.type, 0, 0, 1, { x: 0, z: 0, dx: fx, dz: fz }), { color: 0xffffff, chasing: true, v: Math.max(6, this.bike.v), dirt: 0 }); u.item.state.siren = 1; u.item.hue = .3 + n * .1; this.units.push(u); this.put(u, 1); this.tell();
  }
  /** What the traffic draws, hears and waits for. */
  tell() { this.traffic.patrol = [...this.units.map(u => u.item), ...this.block.items, ...this.parked]; }

  /** Ends the pursuit at once, wherever they are. */
  stop() { this.call = null; this.coming = this.on = false; this.force = 0; this.caught = this.lost = 0; this.units = []; this.parked = []; this.block.clear(); this.tell(); }
  /** It is over: they switch the siren off, roll to a stop, and are taken away when nobody looks. */
  rest() { this.on = false; this.force = 0; this.caught = this.lost = 0; for (const u of this.units) this.quiet(u.item); this.units = []; for (const v of this.block.give()) this.quiet(v); this.tell(); }
  quiet(v) { v.chasing = false; v.state.siren = 0; v.brake = 1; v.age = 0; this.parked.push(v); }
  /** Those who have given up. */
  settle(dt) {
    if (!this.parked.length) return; const P = this.bike.pos, n = this.parked.length;
    for (const v of this.parked) { v.age += dt; v.v = Math.max(0, v.v - 6 * dt); v.x += Math.sin(v.yaw) * v.v * dt; v.z -= Math.cos(v.yaw) * v.v * dt; v.roll = damp(v.roll, 0, 5, dt); }
    this.parked = this.parked.filter(v => !(Math.hypot(v.x - P.x, v.z - P.z) > 45 && this.traffic.unseen(v, P))); if (this.parked.length !== n) this.tell();
  }

  /** One step of a pursuit. */
  update(dt) {
    const v = Math.max(0, this.bike.v), P = this.bike.pos, head = this.head; this.t += dt; if (this.units.length < this.size && this.t > 4 * this.units.length) this.join(this.seen ? 26 : 38);
    const tired = clamp((this.t - FRESH) / FADE, 0, 1); this.near = 99; let close = false;
    if ((this.wait -= dt) <= 0) { this.wait = .15; this.watch(P); }
    for (const u of this.units) {
      const o = u.item, gap = head - u.m, d = u.d = Math.hypot(o.x - P.x, o.z - P.z), turn = this.bend(u); u.lunge = Math.max(0, u.lunge - dt);
      if (u.tight || v < SLOW) u.lunge = 0; const beside = gap < 2.6, keep = u.lunge ? -2.8 : v < SLOW ? 1.3 + u.n * 1.6 : GAPS[u.n], best = u.lunge ? TOP + 2 : lerp(TOP, TIRED, tired), most = Math.min(best, lerp(best, CORNER, clamp((turn - .25) / 1, 0, 1)), this.seen ? 99 : BLIND);
      const want = clamp(v + (gap - keep) * .75, 0, most), a = clamp(want - o.v, -9 * dt, lerp(4.8, 2, tired) * dt); o.brake = damp(o.brake, a < -2 * dt ? 1 : 0, 8, dt); o.v += a; u.m += o.v * dt;
      const side = beside || u.lunge ? Math.sign(SIDES[u.n]) * 1.75 : u.tight ? 0 : SIDES[u.n]; u.side = damp(u.side, side, 2.4, dt); this.put(u, dt); this.near = Math.min(this.near, d); if (d < REACH) close = true;
    }
    if (this.force && this.seen && tired < .7 && !this.units.some(u => u.lunge) && (this.next -= dt) <= 0) this.lunge(v);
    const held = close && v < SLOW ? dt / HOLD : this.near < 5.5 && v < 7.6 ? dt / 13 : -dt * .8; this.caught = clamp(this.caught + held, 0, 1);
    this.lost = clamp(this.lost + (this.seen ? -dt / 7 : dt / HIDE), 0, 1); if (this.force) this.block.update(dt); this.beat(dt);
  }
  /** Who of them can see her, who stands in their way, and who has to jump. Seven times a second. */
  watch(P) {
    this.seen = this.block.sees(P); const T = this.traffic, B = this.street?.bodies;
    for (const u of this.units) {
      const o = u.item, fx = Math.sin(o.yaw), fz = -Math.cos(o.yaw); if (Math.hypot(o.x - P.x, o.z - P.z) < FAR && this.streets.clear(o.x, o.z, P.x, P.z)) this.seen = true;
      u.tight = T.v.some(c => { const x = c.x - o.x, z = c.z - o.z, f = x * fx + z * fz, half = T.types[c.t].L / 2; return f > -half - 1 && f < half + 7 && Math.abs(z * fx - x * fz) < T.types[c.t].w + 2; });
      if (B) for (const p of T.people.p) { const x = p.x - o.x, z = p.z - o.z, f = x * fx + z * fz, s = z * fx - x * fz; if (f > 0 && f < 4.5 && Math.abs(s) < 1.3 && !p.ctl && !p.gone) B.start(p, Math.sign(s) || 1, [fx, fz]); }
    }
  }
  /** How far the way she rode turns over the next metres, in radians. */
  bend(u) { const W = this.way, a = W[u.i], b = W[u.i + 2], c = W[u.i + 5], d = W[u.i + 8]; if (!a || !b || !c || !d) return 0; return Math.abs(angleTo(Math.atan2(b[0] - a[0], a[1] - b[1]), Math.atan2(d[0] - c[0], c[1] - d[1]))); }
  /** Puts a motorbike where it is on her way; ahead of her it goes where she is heading, and rolls to a stop there if she stops. */
  put(u, dt) {
    const W = this.way, o = u.item, P = this.bike.pos, l = W.at(-1), [bx, bz] = this.bike.fwd(); while (u.i < W.length - 2 && W[u.i + 1][2] < u.m) u.i++; let x, z, fx, fz;
    if (u.m > this.head && this.bike.v < 4 && dt !== 1) { o.x += Math.sin(o.yaw) * o.v * dt; o.z -= Math.cos(o.yaw) * o.v * dt; u.m = this.head + Math.max(0, (o.x - P.x) * bx + (o.z - P.z) * bz); o.roll = damp(o.roll, 0, 5, dt); return; }
    if (u.m >= l[2]) { const m = u.m - this.head; x = P.x + bx * m; z = P.z + bz * m; fx = bx; fz = bz; }
    else { const a = W[u.i], b = W[u.i + 1] || l, s = Math.max(.01, b[2] - a[2]), k = clamp((u.m - a[2]) / s, 0, 1), c = W[Math.min(W.length - 1, u.i + 3)]; x = lerp(a[0], b[0], k); z = lerp(a[1], b[1], k); fx = c[0] - a[0]; fz = c[1] - a[1]; const q = Math.hypot(fx, fz); if (q > .3) { fx /= q; fz /= q; } else { fx = bx; fz = bz; } }
    const q = { x: x - fz * u.side, z: z + fx * u.side }; this.streets.resolve(q, .5); this.streets.bumpPosts(q, .4); const k = dt === 1 ? 1 : 1 - Math.exp(-dt * 14), yaw = Math.atan2(fx, -fz), turn = angleTo(o.yaw, yaw) * (dt === 1 ? 1 : Math.min(1, dt * 7));
    o.x = lerp(o.x, q.x, k); o.z = lerp(o.z, q.z, k); o.yaw += turn; o.roll = damp(o.roll || 0, dt === 1 ? 0 : clamp(-o.v * turn / dt / 9.81, -.55, .55), 6, dt); o.y = damp(o.y || 0, this.streets.height(o.x, o.z), 12, dt);
  }
  /** The nearest one comes up beside her, where she can see it, and shouts. */
  lunge(v) { const u = this.units.reduce((a, b) => b.d < a.d ? b : a); if (u.d > 12 || u.tight || v < 6 || this.bend(u) > .4) { this.next = .6; return; } u.lunge = LUNGE; this.next = LUNGE + 4 + this.dice() * 4; this.hud.pop(this.dice() < .5 ? '“Atura’t!”' : '“Policia! Para!”', 0, { note: 'Faster, or lose them round a corner' }); this.whistle(u.item); }
  whistle(at) { this.sound.ears?.once('whistle', at.x, at.z, { gain: .6, ref: 7, far: 90, see: false }); }
  /** A heartbeat that grows faster the closer they are. */
  beat(dt) { if (!this.force || (this.pulse = (this.pulse || 0) - dt) > 0) return; const k = clamp(1 - (this.near - 3) / 30, 0, 1); this.pulse = lerp(.95, .46, k); const g = .05 + .13 * k; this.sound.ping(62, .16, g, 'sine'); this.sound.ping(52, .2, g * .8, 'sine', .15); if (k > .7) this.keys.rumble(.15, .1, 60); }
}
