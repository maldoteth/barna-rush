// What the bike can do beyond riding. src/bike.js keeps the ordinary ride; this takes the bike over while it is on one wheel, in the air, on an edge or on its side, and hands it back.
import { clamp, damp, lerp, angleTo } from '../data.js';
import { emit } from './bus.js';
import { KERB } from '../ground.js';
import { kerbCrossing, wheelHeight } from '../road/ride.js';
import { Blow } from './blow.js';
const G = 9.81, PI = Math.PI, TAU = PI * 2, R = .335, AXLE = .55;
const noise = (t, k) => Math.sin(t * 1.7 + k) * .6 + Math.sin(t * 3.9 + k * 2.3) * .4;
export const PTS = { hop: 20, high: 60, spin: [0, 150, 400, 800, 1300], bars: 200, hands: [120, 260], feet: [100, 210], wheelie: [50, 95], stoppie: [90, 190], kerb: [60, 130], bench: [150, 260], wall: 180, drop: 100, skid: [20, 60], sardana: 1500, castell: [900, 500], trencadis: 2200 };
const SPINS = ['', '180', '360', '540', '720'];

export class Tricks {
  /** hands: what is held down now (see keys.js): hop wheel grind bars hands feet special */
  constructor(o) {
    Object.assign(this, o); this.blow = new Blow(); this.mode = 'ground'; this.t = 0; this.held = o.held; this.taps = new Set(); this.since = 9; this.load = 0; this.climb = 0; this.bal = 0; this.balV = 0; this.k = 0; this.dist = 0; this.falls = 0; this.safe = 0; this.off = false; this.dice = o.dice ?? Math.random;
    /** How far each part of the body has gone into its trick, 0..1, for poses.js */
    this.p = { wheel: 0, nose: 0, crouch: 0, air: 0, hands: 0, feet: 0, bars: 0, finger: 0, jab: 0, mark: 0, sardana: 0, castell: 0, down: 0, grind: 0, roll: 0, spin: 0, barTurn: 0, pitch: 0 }; this.install();
  }
  install() {
    const B = this.B, F = B.feel, up = this.up = B.update.bind(B), frame = F.frame.bind(F), cam = B.camera.bind(B), place = B.place.bind(B), T = this.traffic, hit = T.hit.bind(T);
    B.update = (dt, I, bus) => this.ride(dt, I, bus);
    F.frame = dt => { const f = frame(dt, this.calm), p = this.p, a = p.pitch; if (a) { const q = Math.abs(a); f.pitch += a; f.y += R * Math.cos(q) * -1 + R + AXLE * Math.sin(q); } /* turns about the axle that stays down */ f.roll += p.roll; f.y += p.lift || 0; f.fork += p.barTurn; if (p.spin || this.wasSpin) { B.slip = p.spin; this.wasSpin = p.spin; } return f; };
    B.camera = (c, dt, I) => { cam(c, dt, I); this.look(c, dt); };
    B.place = (...a) => { this.reset(); place(...a); };
    T.hit = (p, v) => { if (this.mode === 'down') return false; const h = hit(p, v); if (h && v > 4.2 && this.safe <= 0) { const o = T.last, rel = v - (o.v || 0) * (Math.sin(o.yaw) * Math.sin(B.yaw) + Math.cos(o.yaw) * Math.cos(B.yaw)); if (rel > 4) this.hurt = 'car'; } return h; };
  }
  reset() { if (this.mode !== 'ground') { this.B.air = 0; } this.mode = 'ground'; this.score.items = []; this.load = this.bal = this.balV = this.k = this.climb = 0; this.blow = new Blow(); this.item = this.skidItem = null; this.revert = null; this.hurt = null; this.to = null; this.since = 9; for (const k in this.p) this.p[k] = 0; this.wasSpin = 0; this.B.slip = 0; }
  tapped(k) { return this.taps.has(k); }
  get busy() { return this.mode !== 'ground' || this.load > .1; }
  add(id, name, pts, o) { const it = this.score.add(id, name, pts, o); emit('trick', { name, id }); return it; }

  ride(dt, I, bus) {
    const B = this.B; this.t += dt; this.safe -= dt; this.I = I; const say = (e, v) => { if (e === 'bump' && v > 6.2 && this.safe <= 0) this.hurt = 'wall'; bus(e, v); }; const y0 = B.y, x0 = B.pos.x, z0 = B.pos.z, [fx, fz] = B.fwd(), before = this.mode;
    if (this.off) { this.taps.clear(); return this.up(dt, I, bus); } this.body(dt); this[this.mode](dt, I, say); this.climb = damp(this.climb, clamp((B.y - y0) / (dt || 1), -6, 6), 18, dt); this.moved = Math.hypot(B.pos.x - x0, B.pos.z - z0);
    if (B.v > 0 && this.moved && !this.hurt && before !== 'down' && before !== 'grind' && this.mode !== 'down' && this.mode !== 'grind') {
      const [dx, dz] = B.fwd(), hit = kerbCrossing(this.streets, x0 + fx * .56, z0 + fz * .56, B.pos.x + dx * .56, B.pos.z + dz * .56);
      const airborne = before === 'air' || B.air > 0;
      if (hit && (!airborne || hit.up && lerp(y0, B.y, hit.t) < KERB)) this.kerb(hit, bus);
    }
    if (this.hurt) { const why = this.hurt; this.hurt = null; if (this.mode !== 'down') this.fall(why); } this.taps.clear(); this.score.tick(dt);
  }
  kerb({ up, across, turn }, bus) {
    const B = this.B, v = B.v, force = clamp(v / 5, .2, 1), hard = up && this.mode !== 'wheelie';
    if (hard) {
      const skew = clamp((1 - across) / .72, 0, 1), square = .04 + .26 * clamp((v - 2) / 7, 0, 1);
      const risk = lerp(square, .85, skew * clamp((v - 1.8) / 4.2, 0, 1));
      if (v >= 1.8 && this.safe <= 0 && this.dice() < risk) { this.hurt = 'kerb'; return; }
      B.v *= 1 - (.14 + .19 * skew) * force;
      B.steer += turn * Math.min(.13 * skew, across * .28) * force;
      if (!this.calm) B.feel.lean[1] += turn * skew * force * 2;
    }
    const thump = force * (hard ? 1 : .32), lift = up ? thump : -thump;
    B.feel.kick(3.6 * lift); this.shake?.(-6 * lift); bus('kerb', thump * 10);
  }
  /** Eases every part of the body towards what is being done. */
  body(dt) {
    const p = this.p, m = this.mode, H = this.held, a = m === 'air', w = m === 'wheelie', s = m === 'stoppie', g = this.air0; const to = (k, v, f) => { p[k] = Math.abs(p[k] - v) < .002 ? v : damp(p[k], v, f, dt); };
    to('wheel', w ? 1 : 0, 16); to('nose', s ? 1 : 0, 16); to('crouch', m === 'ground' && this.load ? clamp(.45 + this.load * 1.6, 0, 1) : 0, this.load ? 26 : 13); to('air', a ? 1 : 0, 14); to('hands', a && H.hands && !this.sp ? 1 : 0, 17); to('feet', a && H.feet && !this.sp ? 1 : 0, 17); to('grind', m === 'grind' ? 1 : 0, 14);
    to('sardana', this.sp === 'sardana' ? 1 : 0, 14); to('castell', m === 'castell' ? 1 : 0, 9); p.bars = a && (this.barT > 0) ? 1 : m === 'air' ? damp(p.bars, 0, 20, dt) : 0; const want = w ? this.k * (.56 + this.bal * .19) : s ? -this.k * (.4 + this.bal * .2) : a ? this.lean0 || 0 : 0; p.pitch = Math.abs(p.pitch - want) < .0015 ? want : damp(p.pitch, want, w || s ? 22 : 12, dt);
    if (m !== 'down') { const r = m === 'grind' ? this.bal * .3 : m === 'castell' ? this.bal * .16 : 0; p.roll = Math.abs(p.roll - r) < .002 ? r : damp(p.roll, r, 14, dt); p.lift = m === 'grind' ? 0 : damp(p.lift || 0, m === 'ground' ? -.03 * p.crouch : 0, 18, dt); p.down = damp(p.down, 0, 9, dt); if (p.down < .01) p.down = 0; }
    if (this.revert) { const r = this.revert; r.t += dt / .34; const u = clamp(r.t, 0, 1), e = u * u * (3 - 2 * u); p.spin = lerp(r.a, r.b, e); if (u >= 1) { this.revert = null; p.spin = 0; } }
  }

  // ---------- on both wheels
  ground(dt, I, bus) {
    const B = this.B, S = this.score, H = this.held, J = { ...I, hop: false }, press = I.hop || this.tapped('hop');
    if (press && !this.load && !this.hold) { if (H.hop) this.load = .001; else return this.jump(2.9, bus, dt); }
    if (this.load) { this.load += dt; if (!H.hop) { const u = clamp((this.load - .06) / .34, 0, 1); this.load = 0; return this.jump(lerp(2.7, 4.3, u) + clamp(this.climb, 0, 2.5) * .6, bus, dt, u > .8); } }
    if (this.tapped('wheel') && B.v > 1.3) { if (I.brake && B.v > 3.5) return this.startStoppie(dt, bus); return this.startWheelie(dt, bus); }
    if (this.tapped('grind') && B.v > 2) { const [fx, fz] = B.fwd(); if (this.course.rail(B.pos.x + fx * .5, .4, B.pos.z + fz * .5, fx, fz)) return this.jump(2.1, bus, dt); }
    if (this.tapped('special') && S.full && B.v > 2) return this.startCastell(dt, bus);
    // a ledge from below is a wall; over the edge of a ramp or a step the bike flies
    { const [fx, fz] = B.fwd(), m = B.v * dt + .32 /* bike.js feels the ground .3 m ahead too */, h = this.course.near.length ? this.streets.height(B.pos.x + fx * m, B.pos.z + fz * m) : null; if (h !== null) { if (h < B.y - .09 && B.v > 1.5 && (this.course.over(B.pos.x, B.pos.z) ?? this.course.over(B.pos.x + fx * .3, B.pos.z + fz * .3)) !== null) { const up = Math.max(0, this.climb) * 1.2 + (this.load ? 1.4 + clamp(this.load / .4, 0, 1) * 1.8 : 0); return this.jump(up, bus, dt, false, true); /* a hop held ready goes off with the ramp */ } if (h > B.y + .2 && B.v > 0) { if (B.v > 5.5 && this.safe <= 0) this.hurt = 'wall'; else bus('bump', Math.max(2.6, B.v)); B.v *= -.15; } } }
    this.up(dt, J, bus); this.since += dt;
    const skid = J.skid && B.v > 3.5 && B.skid > .5; if (skid) { this.skidT = (this.skidT || 0) + dt; if (this.skidT > .35 && !this.skidItem) this.skidItem = this.add('skid', 'Skid', PTS.skid[0], { live: true }); if (this.skidItem) { S.grow(this.skidItem, PTS.skid[1] * dt); this.since = 0; } } else { this.skidT = 0; this.skidItem = null; }
    if (S.items.length && this.since > .42 && !this.load) this.bank();
  }
  bank() { const d = this.score.bank(); if (d) emit('combo', d); }

  // ---------- in the air
  jump(vy, bus, dt, high, drop) {
    const B = this.B; this.mode = 'air'; this.load = 0; B.walk = false; B.stuck = 0; B.vy = vy; B.air = .01; this.air0 = { x: B.pos.x, z: B.pos.z, y: B.y, top: B.y, t: 0, drop, off: drop ? this.course.last?.kind : null }; this.barT = 0; this.barN = 0; this.turn = this.spinV = 0; this.revert = null; this.sp = null; this.spinItem = this.handItem = this.footItem = null; this.fresh = this.load0 = false; this.steer0 = Math.sign(this.I?.steer || 0); this.lean0 = drop ? clamp(vy * .09, 0, .3) : .1; bus('hop');
    if (!drop) this.add(high ? 'high' : 'hop', high ? 'High Hop' : 'Bunny Hop', high ? PTS.high : PTS.hop); else this.dropped = true; emit('air', { x: B.pos.x, z: B.pos.z, vy }); this.steerFree = high || vy > 3.2; this.airStep(dt, bus); B.pose(dt);
  }
  air(dt, I, bus) {
    const B = this.B, A = this.air0, H = this.held, S = this.score; A.t += dt; const st = Math.abs(I.steer) > .35 ? Math.sign(I.steer) : 0; if (!st) this.steer0 = 0; const turn = st && (this.steerFree || st !== this.steer0) ? st : 0; // whoever hops in the middle of a bend does not want to spin
    if (this.tapped('special') && S.full && !this.sp) { if (st) { this.sp = 'sardana'; this.turn = 0; this.sdir = st; this.spT = 0; } else if (I.go || H.bars) { this.sp = 'trencadis'; this.spT = 0; } else { this.sp = 'sardana'; this.sdir = 1; this.spT = 0; } S.special = .35; S.full = false; if (B.vy < 3) B.vy += 2.4; const sar = this.sp === 'sardana'; this.add(this.sp, sar ? 'La Sardana' : 'Trencadís', sar ? PTS.sardana : PTS.trencadis, { special: true }); this.fx?.burst(this.sp, B); }
    if (this.sp) { this.spT += dt; const u = clamp(this.spT / .62, 0, 1), e = u * u * (3 - 2 * u); this.turn = (this.sdir || 1) * TAU * e; if (this.sp === 'trencadis') { this.p.barTurn = u < 1 ? TAU * 2 * e : 0; this.barT = u < 1 ? .1 : 0; } if (u >= 1) this.sp = null; this.lastSp = u >= 1; }
    else {
      if (turn) { this.spinV = damp(this.spinV, turn * 8.6, 14, dt); this.turn += this.spinV * dt; } else { this.spinV = 0; const to = Math.round(this.turn / PI) * PI; this.turn = damp(this.turn, to, 9, dt); }
      const n = Math.min(4, Math.floor(Math.abs(this.turn) / PI + .17)); if (n && !this.lastSp) { if (!this.spinItem) { this.spinItem = this.add('spin', SPINS[n], PTS.spin[n]); this.spinN = n; } else if (n > this.spinN) { S.rename(this.spinItem, SPINS[n], PTS.spin[n] - PTS.spin[this.spinN]); this.spinN = n; emit('trick', { name: SPINS[n], id: 'spin' + n }); } }
      if (this.tapped('bars') && !(this.barT > 0)) { this.barT = .36; bus('gear', 2); } if (this.barT > 0) { this.barT -= dt; const u = clamp(1 - this.barT / .36, 0, 1); this.p.barTurn = u < 1 ? TAU * u * u * (3 - 2 * u) : 0; if (u >= 1) this.add('bars', 'Bar Spin', PTS.bars); }
      for (const [k, name] of [['hands', 'No Hands'], ['feet', 'No Feet']]) { const it = k + 'It'; if (this.p[k] > .55 && H[k]) { if (!this[it]) this[it] = this.add(k, name, PTS[k][0], { live: true }); else S.grow(this[it], PTS[k][1] * dt); } else if (!H[k]) this[it] = null; }
    }
    this.p.spin = this.turn; if (H.grind && A.t > .08) { const [fx, fz] = B.fwd(), r = this.course.rail(B.pos.x, B.y, B.pos.z, fx, fz); if (r && B.vy < 1.5 && B.y <= r.h + .24 && this.steady()) return this.startGrind(r, dt, bus); }
    this.airStep(dt, bus); if (this.mode === 'air') B.pose(dt);
  }
  /** Nothing is loose: hands, feet and bars are where they belong. */
  steady() { return this.p.hands < .62 && this.p.feet < .7 && !(this.barT > .07); }
  fly(dt, bus) {
    const B = this.B, A = this.air0, [fx, fz] = B.fwd(), P = B.pos, T = this.streets; B.air += dt; B.vy -= G * dt; B.y += B.vy * dt; A.top = Math.max(A.top, B.y); P.x += fx * B.v * dt; P.z += fz * B.v * dt; B.dist += Math.abs(B.v) * dt; this.lean0 = damp(this.lean0 || 0, B.vy < 0 ? .04 : .12, 4, dt);
    const h = T.resolve(P, .42) || (B.y < 1 ? T.bumpPosts(P, .28) : null); if (h) { const into = -(fx * h.nx + fz * h.nz); if (into > 0) {
      if ((this.held.grind || this.tapped('hop') || this.held.hop) && into < .85 && !A.wall) { A.wall = 1; this.add('wall', 'Wall Tap', PTS.wall); B.vy = Math.max(B.vy, 2.7); const rx = fx + 2 * into * h.nx, rz = fz + 2 * into * h.nz; B.yaw = Math.atan2(rx, -rz); B.v *= .92; bus('kerb', B.v); }
      else if (into > .55 && B.v > 4 && this.safe <= 0) { this.hurt = 'wall'; bus('bump', B.v); } else { B.v *= 1 - clamp(into * dt * 8, 0, .5); B.yaw += angleTo(B.yaw, Math.atan2(h.nx, -h.nz)) * clamp(into, 0, .4) * dt * 3; } } }
  }
  airStep(dt, bus) {
    const B = this.B, P = B.pos, T = this.streets, n = B.steps(dt);
    for (let i = 0; i < n; i++) {
      this.fly(dt / n, bus);
      if (this.hurt) break;
    }
    B.steer = damp(B.steer, 0, 8, dt); B.skid = damp(B.skid, 0, 8, dt); B.effort = damp(B.effort, 0, 6, dt);
    B.feel.update(dt, { ...this.I, go: false, brake: false }, T.surface(P.x, P.z), 0, bus); B.pitch = damp(B.pitch, 0, 9, dt); B.bump = damp(B.bump, 0, 9, dt);
    const g = wheelHeight(T, P.x, P.z); if (B.vy <= 0 && B.y <= g + .005) this.land(g, bus, dt);
  }
  land(g, bus, dt) {
    const B = this.B, A = this.air0, off = Math.abs(this.turn - Math.round(this.turn / PI) * PI), n = Math.round(this.turn / PI), fell = A.top - g; B.y = g; B.air = 0; B.bump = -Math.min(.09, -B.vy * .02); this.since = 0; this.sp = null; this.lastSp = false;
    if (off > .95) return this.fall('spin'); if (!this.steady()) return this.fall('loose'); this.barT = 0; this.p.barTurn = 0; bus('land'); if (A.drop && fell > .4) this.add('drop', fell > .9 ? 'Big Drop' : 'Drop', PTS.drop * (fell > .9 ? 2 : 1));
    const span = Math.hypot(B.pos.x - A.x, B.pos.z - A.z); emit('landed', { x: B.pos.x, z: B.pos.z, x0: A.x, z0: A.z, span, t: A.t, top: A.top - g, off: A.off }); B.v *= .97; if (this.shake) this.shake(-B.vy); this.p.spin = 0; this.mode = 'ground';
    if (n & 1) this.revert = { a: PI * Math.sign(this.turn), b: TAU * Math.sign(this.turn), t: 0 }; else B.slip = 0; if (this.revert) this.p.spin = this.revert.a;
    if (this.held.wheel && B.v > 1.3) this.startWheelie(0, bus, true); else B.pose(dt);
  }

  // ---------- on one wheel
  startWheelie(dt, bus, link) { this.mode = 'wheelie'; this.k = 0; this.bal = -.12 + (this.t * 7.3 % .24); this.balV = 0; this.wt = 0; this.dist = 0; this.item = this.add('wheelie', link ? 'Manual' : 'Wheelie', PTS.wheelie[0], { live: true }); bus('gear', 1); if (dt) this.wheelie(dt, this.I, bus); }
  /** The pole on the palm of a hand: the further off, the faster it goes, and it gets harder with time. */
  tip(dt, push, t, hard) { const k = 1.5 + Math.min(4.2, t * .3) * hard; this.balV += (this.bal * k + noise(this.t * 1.3, 2) * (.5 + Math.min(.9, t * .05)) + push * 3.6) * dt; this.balV *= Math.exp(-dt * 1.5); this.bal += this.balV * dt; }
  wheelie(dt, I, bus) {
    const B = this.B; this.wt += dt; this.k = Math.min(1, this.k + dt / .2); if (this.k >= 1) this.tip(dt, (I.brake ? 1 : 0) - (I.go ? 1 : 0) + clamp(this.held.tilt || 0, -1, 1), this.wt, 1); const J = { ...I, hop: false, brake: false, skid: false, sprint: false, go: B.v < 5.2, steer: I.steer * .6 };
    if (I.hop || this.tapped('hop')) return this.jump(3.1, bus, dt); this.up(dt, J, bus); if (this.mode !== 'wheelie') return; this.dist += this.B.v * dt; this.score.grow(this.item, PTS.wheelie[1] * dt * (.6 + B.v / 9)); this.since = 0; emit('wheeling', { dist: this.dist, t: this.wt });
    if (this.bal > 1) return this.fall('back'); if (this.bal < -1 || !this.held.wheel || B.v < .7) { this.mode = 'ground'; this.since = 0; this.item = null; bus('kerb', 4); B.feel.kick(.35); emit('wheeled', { dist: this.dist }); }
  }
  startStoppie(dt, bus) { this.mode = 'stoppie'; this.k = 0; this.bal = -.1; this.balV = .1; this.wt = 0; this.item = this.add('stoppie', 'Stoppie', PTS.stoppie[0], { live: true }); bus('gear', 3); this.stoppie(dt, this.I, bus); }
  stoppie(dt, I, bus) {
    const B = this.B; this.wt += dt; this.k = Math.min(1, this.k + dt / .2); if (this.k >= 1) this.tip(dt, (I.brake ? 1 : 0) - (I.go ? 1 : 0) + clamp(this.held.tilt || 0, -1, 1), this.wt, 1.4); if (I.hop || this.tapped('hop')) return this.jump(2.9, bus, dt);
    this.up(dt, { ...I, hop: false, go: false, brake: false, skid: false, sprint: false, steer: I.steer * .45 }, bus); if (this.mode !== 'stoppie') return; B.v = Math.max(.3, B.v - 2.4 * dt); this.score.grow(this.item, PTS.stoppie[1] * dt); this.since = 0;
    if (this.bal > 1) return this.fall('over'); if (this.bal < -1 || !this.held.wheel || B.v < .9) { this.mode = 'ground'; this.since = 0; this.item = null; bus('kerb', 5); B.feel.kick(-.3); }
  }
  /** Standing on the saddle with one hand up, as the child on top of a human tower does. */
  startCastell(dt, bus) { this.mode = 'castell'; this.wt = 0; this.bal = .1; this.balV = 0; this.score.special = .35; this.score.full = false; this.item = this.add('castell', 'El Castell', PTS.castell[0], { live: true, special: true }); this.fx?.burst('castell', this.B); this.castell(dt, this.I, bus); }
  castell(dt, I, bus) { const B = this.B; this.wt += dt; if (this.wt > .5) this.tip(dt, I.steer, this.wt * 1.6, 1.2); this.up(dt, { ...I, hop: false, go: false, brake: false, skid: false, steer: I.steer * .25 }, bus); if (this.mode !== 'castell') return; this.score.grow(this.item, PTS.castell[1] * dt); this.since = 0; if (Math.abs(this.bal) > 1) return this.fall('castell'); if (this.wt > 3.2 || this.wt > .9 && !this.held.special || I.hop || B.v < 1) { this.mode = 'ground'; this.since = 0; this.item = null; } }

  // ---------- on an edge
  startGrind(r, dt, bus) { const B = this.B; if (Math.abs(this.turn - Math.round(this.turn / PI) * PI) > .8) return this.fall('spin'); const n = Math.round(this.turn / PI); this.mode = 'grind'; this.rail = r; B.air = 0; B.vy = 0; this.gt = 0; this.dist = 0; this.bal = (this.t * 5.1 % .3) - .15; this.balV = 0; this.sp = null; this.p.barTurn = 0; this.barT = 0; if (n & 1) this.revert = { a: PI * Math.sign(this.turn), b: TAU * Math.sign(this.turn), t: 0 }; else this.p.spin = 0; const k = r.kind === 'Kerb' ? 'kerb' : 'bench'; this.item = this.add(k, r.kind + ' Grind', PTS[k][0], { live: true }); this.rate = PTS[k][1]; bus('kerb', 9); this.sound?.grind?.(1); this.grind(dt, this.I, bus); }
  grind(dt, I, bus) {
    const B = this.B, P = B.pos, r = this.rail; this.gt += dt; this.tip(dt, I.steer, this.gt * 1.2, 1.1); B.v = Math.max(0, B.v - .8 * dt); const m = B.v * dt; if (r.kind === 'Kerb') { const [fx, fz] = [r.dx, r.dz], k = this.course.kerb(P.x + fx * m, P.z + fz * m, fx, fz, .8); if (!k) return this.hopOff(bus, dt, 1.3); r.dx = damp(r.dx, k.dx, 8, dt); r.dz = damp(r.dz, k.dz, 8, dt); const o = k.off * (1 - Math.exp(-dt * 9)); P.x += r.dx * m - k.dz * o; P.z += r.dz * m + k.dx * o; }
    else { r.left -= m; r.x += r.dx * m; r.z += r.dz * m; P.x = damp(P.x + r.dx * m, r.x, 16, dt); P.z = damp(P.z + r.dz * m, r.z, 16, dt); if (r.left <= 0) return this.hopOff(bus, dt, 1.7); }
    if (this.streets.resolve(P, .3)) { if (B.v > 5) { this.hurt = 'wall'; } else return this.hopOff(bus, dt, 1); } if (this.streets.bumpPosts(P, .14)) return this.hopOff(bus, dt, 1.3); B.yaw += angleTo(B.yaw, Math.atan2(r.dx, -r.dz)) * (1 - Math.exp(-dt * 14)); B.y = damp(B.y, r.kind === 'Kerb' ? r.h : r.h - .16, 24, dt); this.dist += m; B.dist += m; B.steer = damp(B.steer, 0, 9, dt);
    B.feel.update(dt, { ...I, go: false, brake: false }, 1, 0, () => {}); B.feel.nose[1] += noise(this.t * 17, 1) * .05; B.pose(dt); this.fx?.sparks(B, dt); this.score.grow(this.item, this.rate * dt * (.6 + B.v / 10)); this.since = 0; emit('grinding', { dist: this.dist, kind: r.kind }); if (Math.abs(this.bal) > 1) return this.fall('edge'); if (I.hop || this.tapped('hop')) return this.offRail(() => this.jump(3.2, bus, dt)); if (!this.held.grind && this.gt > .25 || B.v < 1.6) this.hopOff(bus, dt, 1.3);
  }
  offRail(then) { this.item = null; emit('ground', { dist: this.dist }); this.sound?.grind?.(0); then(); }
  hopOff(bus, dt, vy) { this.offRail(() => { this.mode = 'air'; const B = this.B; B.vy = vy; B.air = .01; this.air0 = { x: B.pos.x, z: B.pos.z, y: B.y, top: B.y, t: 0 }; this.turn = this.spinV = 0; this.barT = 0; this.spinItem = null; this.steer0 = Math.sign(this.I.steer); this.steerFree = false; this.airStep(dt, bus); if (this.mode === 'air') B.pose(dt); }); }

  // ---------- down
  fall(why) {
    const B = this.B; if (this.mode === 'down' || this.off) return; const d = this.score.lose(); this.mode = 'down'; this.why = why; this.dt0 = 0; this.item = this.skidItem = this.sp = this.revert = null; this.load = 0; this.falls++; this.side = this.bal > 0 || why === 'back' ? 1 : -1; this.v0 = Math.abs(B.v); B.v = Math.max(0, B.v) * .45; B.air = 0; this.barT = 0; this.p.barTurn = 0; this.sound?.grind?.(0); this.bang?.(why, this.v0); emit('fall', { why, ...d }); B.pose(1 / 60);
  }
  /** On its side for a second, sliding to a stop, and up again: 1.6 s in all. */
  down(dt, I, bus) {
    const B = this.B, P = B.pos, p = this.p, t = this.dt0 += dt; B.v = damp(B.v, 0, 3.2, dt); const [fx, fz] = B.fwd(); P.x += fx * B.v * dt; P.z += fz * B.v * dt; if (!this.to) { this.clear(P, dt); this.streets.resolve(P, .45); this.streets.bumpPosts(P, .35); } const g = this.streets.height(P.x, P.z); B.vy = B.y > g + .01 ? (B.vy || 0) - G * dt : 0; B.y = Math.max(g, B.y + B.vy * dt);
    const over = clamp(t / .2, 0, 1), up = clamp((t - 1.12) / .46, 0, 1), k = over * over * (3 - 2 * over) * (1 - up * up * (3 - 2 * up)); p.down = k; p.roll = k * 1.32 * this.side; p.lift = k * .1; p.spin = damp(p.spin, k > .5 ? .5 * this.side : 0, 6, dt); p.pitch = damp(p.pitch, 0, 9, dt); B.steer = damp(B.steer, 0, 6, dt); B.lean = 0; B.effort = 0; B.skid = damp(B.skid, 0, 9, dt);
    if (t > 1.05 && !this.to) this.to = this.open() || { x: P.x, z: P.z, yaw: B.yaw }; if (this.to) { const T = this.to; P.x = damp(P.x, T.x, 9, dt); P.z = damp(P.z, T.z, 9, dt); B.yaw += angleTo(B.yaw, T.yaw) * (1 - Math.exp(-dt * 8)); } // up again beside the obstacle, never in it
    B.feel.update(dt, { ...I, go: false, brake: false }, 1, 0, () => {}); B.pose(dt); if (t >= 1.58) { P.x = this.to.x; P.z = this.to.z; B.yaw = this.to.yaw; this.to = null; B.walk = false; B.stuck = 0; this.mode = 'ground'; this.safe = 1.2; this.since = 9; p.spin = p.roll = p.lift = 0; B.slip = 0; B.v = 1.2; this.score.items = []; emit('up', {}); }
  }
  /** Slides her away from cars while she lies: her head hangs over to one side, and would be inside the door. */
  clear(P, dt) { for (const v of this.traffic.v) { const T = this.traffic.types[v.t], dx = P.x - v.x, dz = P.z - v.z; if (Math.abs(dx) + Math.abs(dz) > 14) continue; const fx = Math.sin(v.yaw), fz = -Math.cos(v.yaw), a = dx * fx + dz * fz, b = dz * fx - dx * fz, oa = T.L / 2 + 1.7 - Math.abs(a), ob = T.w + 1.7 - Math.abs(b); if (oa <= 0 || ob <= 0) continue; const s = Math.min(9 * dt, oa, ob); if (oa < ob) { const q = Math.sign(a) || 1; P.x += fx * q * s; P.z += fz * q * s; } else { const q = Math.sign(b) || 1; P.x -= fz * q * s; P.z += fx * q * s; } } }
  /** Is there room for the bike to stand at x, z and to roll off? */
  room(x, z, r = .5) { const S = this.streets, q = { x, z }; if (S.surface(x, z) < 0 || S.resolve(q, r) || S.bumpPosts(q, r - .08) || Math.abs(S.height(x, z) - this.B.y) > .2) return false; for (const v of this.traffic.v) { const T = this.traffic.types[v.t], dx = x - v.x, dz = z - v.z, fx = Math.sin(v.yaw), fz = -Math.cos(v.yaw); if (Math.abs(dx * fx + dz * fz) < T.L / 2 + .7 && Math.abs(dx * -fz + dz * fx) < T.w + .5) return false; } return true; }
  /** The nearest place beside a fall from which she can ride on: free ground on this side of the wall, and a way ahead as near as may be to where she was going. -> { x, z, yaw } or null */
  open() {
    const P = this.B.pos, y0 = this.B.yaw, ahead = (x, z) => { for (const a of [0, .4, -.4, .8, -.8, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5, PI]) { const y = y0 + a, fx = Math.sin(y), fz = -Math.cos(y); if (this.room(x + fx * 1.2, z + fz * 1.2, .45) && this.room(x + fx * 2.6, z + fz * 2.6, .45)) return y; } return null; };
    for (let i = 0; i < 90; i++) { const a = i * 2.39996, d = .75 * Math.sqrt(i), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d; if (!this.room(x, z) || i && !this.streets.clear(P.x, P.z, x, z)) continue; const yaw = ahead(x, z); if (yaw !== null) return { x, z, yaw }; } const g = this.streets.nearest(P.x, P.z, 200, 6); return g && { x: g.x, z: g.z, yaw: Math.atan2(g.dx, -g.dz) };
  }

  // ---------- the camera
  look(c, dt) {
    const B = this.B, p = this.p, q = this.calm ? .35 : 1; if (B.view === 0) {
      const a = p.pitch * .72, s = Math.sin(B.yaw), z = -Math.cos(B.yaw), px = B.pos.x - s * AXLE * Math.sign(a || 1), pz = B.pos.z - z * AXLE * Math.sign(a || 1); if (a) { const back = (c.position.y - B.y - R) * Math.sin(a), rise = AXLE * .25 * Math.sin(Math.abs(a)) - (c.position.y - B.y - R) * (1 - Math.cos(a)); c.position.x -= s * back; c.position.z -= z * back; c.position.y += rise; c.rotation.x += a * .62 * q; }
      c.position.y -= p.crouch * .16 - p.air * .05 - p.castell * .62; if (p.castell) c.rotation.x -= p.castell * .16; if (p.spin) c.rotation.y -= p.spin * (this.calm ? 0 : 1); if (p.down) { c.position.y = lerp(c.position.y, B.y + .62, p.down); c.rotation.z += -p.down * .55 * this.side * q; c.rotation.x += p.down * .12; } if (p.roll && !p.down) c.rotation.z -= p.roll * .5 * q;
    } else { const u = p.wheel + p.nose + p.grind * .8 + p.castell * .7; this.swing = damp(this.swing || 0, clamp(u, 0, 1) * (this.calm ? 0 : 1), 2.4, dt); if (this.swing > .004) this.orbit(c, this.swing * .62, 1 - this.swing * .1, this.swing * -.5); if (p.down) { c.position.y -= p.down * .5; c.rotation.x += p.down * .06; } }
    this.blow.step(dt); if (!this.calm) this.blow.lay(c, B.yaw);
  }
  /** Swings the camera behind the rider a little to one side, so that a trick is seen from where it looks best. Not into a wall. */
  orbit(c, a, far, dy) { const B = this.B, P = B.pos, dx = c.position.x - P.x, dz = c.position.z - P.z, n = Math.cos(a), i = Math.sin(a), q = { x: P.x + (dx * n - dz * i) * far, z: P.z + (dx * i + dz * n) * far }; if (this.streets.resolve(q, .3) || !this.streets.clear(P.x, P.z, q.x, q.z)) return; c.position.x = q.x; c.position.z = q.z; c.position.y += dy * .5; c.rotation.y -= a; }
}
