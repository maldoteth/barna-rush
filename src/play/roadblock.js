import { angleTo, clamp, damp } from '../data.js';

const STEP = 2, LONG = 118, SHORT = 74, WIDE = 4.6, STRAIGHT = .55, CAR = 'guardia_urbana';
const STOP = 30, SPEED = 12, TURNED = 1.05, SEES = 42, EVERY = [11, 8], RUN = 4.7, GRAB = 1.6, STEADY = 8.6, DIVE = 5, SURE = 11;

/** Metres along her line to where an officer can meet her, d metres away and f of them ahead, while she rides at v; right across her line if they cannot make it in time. */
const meets = (d, f, v) => { const a = v * v - RUN * RUN, q = f * f * v * v - a * d * d; if (a < 1) return Math.max(0, f) * .6; return q < 0 ? f : clamp((f * v - Math.sqrt(q)) / a * v, 0, Math.max(0, f)); };

/** What meets her from ahead during a pursuit: by turns a patrol car that comes towards her and stops across half of the road, and an officer who runs at her from the pavement. */
export class Roadblock {
  /** pursuit: the Patrol it belongs to */
  constructor(pursuit) { this.a = pursuit; this.cars = []; this.officer = null; this.reset(); }
  get items() { return this.cars.map(c => c.item); }
  reset() { this.wait = 9; this.foot = true; }
  clear() { this.cars = []; this.release(); }
  /** Hands its cars over to whoever takes them away. */
  give() { const L = this.items; this.cars = []; this.release(); return L; }
  release() { const c = this.officer; this.officer = null; if (c && !c.gone && c.ctl && !c.fallen) this.a.street.bodies.free(c, true); }
  /** Does somebody up here have her in view? */
  sees(P) { return this.cars.some(({ item: v }) => Math.hypot(v.x - P.x, v.z - P.z) < SEES && this.a.streets.clear(v.x, v.z, P.x, P.z)); }

  /** The road ahead of her as long as it goes on fairly straight and is at least so many metres wide: [x, z, forward x, forward z, width] every two metres. */
  road(wide) {
    const { bike, streets: S } = this.a, P = bike.pos, [bx, bz] = bike.fwd(), q = S.nearest(P.x, P.z, 16, 6); if (!q) return [];
    let e = q.e, dir = q.dx * bx + q.dz * bz > 0 ? 1 : -1, s = q.s, L = [], yaw = null;
    while (L.length * STEP < LONG) {
      if (S.w[e] < wide) break; s += dir * STEP;
      if (s < 0 || s > S.len[e]) {
        const node = dir > 0 ? S.b[e] : S.a[e], here = L.at(-1); if (!here) break; let best = null, least = STRAIGHT;
        for (const n of S.adj[node]) { if (n === e || S.rank[n] > 6) continue; const d = S.a[n] === node ? 1 : -1, o = S.at(n, d > 0 ? 1 : S.len[n] - 1), t = Math.abs(angleTo(Math.atan2(here[2], -here[3]), Math.atan2(o.dx * d, -o.dz * d))); if (t < least) { least = t; best = [n, d]; } }
        if (!best) break; [e, dir] = best; s = dir > 0 ? .5 : S.len[e] - .5;
      }
      const o = S.at(e, s), fx = o.dx * dir, fz = o.dz * dir, y = Math.atan2(fx, -fz); if (yaw !== null && Math.abs(angleTo(yaw, y)) > STRAIGHT) break; yaw ??= y; L.push([o.x, o.z, fx, fz, S.w[e]]);
    }
    return L;
  }
  update(dt) {
    const v = this.a.bike.v; if ((this.wait -= dt) <= 0) { const done = v > 4 && this.a.seen && (this.foot ? this.call() || this.send() : this.send() || this.call()); if (done) this.foot = !this.foot; this.wait = done ? EVERY[0] + this.a.dice() * EVERY[1] : 1.2; }
    const n = this.cars.length; for (const c of this.cars) this.drive(c, dt); if (this.cars.length !== n) this.a.tell();
  }

  /** A patrol car comes towards her, in a lane without other cars: it would have to drive through them. */
  send() {
    if (this.cars.length) return false; const { traffic: T } = this.a, L = this.road(WIDE), i = L.length - 1; if (L.length * STEP < SHORT) return false;
    const first = this.a.dice() < .5 ? .25 : -.25, lane = [first, -first, 0].find(k => !T.v.some(c => L.some(([x, z, fx, fz, w], j) => j > 9 && Math.hypot(x - fz * w * k - c.x, z + fx * w * k - c.z) < T.types[c.t].w + 1.5))); if (lane === undefined) return false;
    const [x, z, fx, fz] = L[i], ti = T.types.findIndex(t => t.id === CAR), item = Object.assign(T.fresh(ti, 0, 0, 1, { x, z, dx: -fx, dz: -fz }), { color: 0xffffff, chasing: true, v: SPEED, dirt: .1, solid: true }); item.state.siren = 1;
    this.cars.push({ item, L, m: i * STEP, lane, turn: 0, age: 0 }); this.a.tell(); return true;
  }
  drive(c, dt) {
    const o = c.item, P = this.a.bike.pos, d = Math.hypot(o.x - P.x, o.z - P.z), k = clamp(c.m / STEP, 0, c.L.length - 1), a = c.L[Math.floor(k)], b = c.L[Math.ceil(k)], u = k % 1;
    if (!c.halt && (d < STOP + this.a.bike.v * 1.1 || c.m < 8)) c.halt = true; o.v = c.halt ? Math.max(0, o.v - 11 * dt) : SPEED; o.brake = c.halt ? 1 : 0; c.m = Math.max(0, c.m - o.v * dt);
    const aside = a[4] * c.lane; c.turn = damp(c.turn, c.halt ? TURNED * (c.lane > 0 ? -1 : 1) : 0, 2.6, dt);
    const x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; o.x = x - a[3] * aside; o.z = z + a[2] * aside; o.yaw = Math.atan2(-a[2], a[3]) + c.turn;
    c.age += dt; const past = (o.x - P.x) * a[2] + (o.z - P.z) * a[3] < -14; if (past || c.age > 16) { this.cars.splice(this.cars.indexOf(c), 1); this.a.quiet(o); this.a.tell(); }
  }

  /** An officer on the pavement ahead: whoever is there already, or somebody from round the corner. Raises an arm, then runs at her. She can swerve in the last metres, or ride so fast that they jump out of the way. */
  call() {
    const { street, traffic: T, streets: S, bike } = this.a; if (this.officer || !street) return false; const F = T.people, P = bike.pos, [bx, bz] = bike.fwd(), L = this.road(0);
    let c = F.p.find(p => { const x = p.x - P.x, z = p.z - P.z, f = x * bx + z * bz; return p.id === 'guardia' && !p.ctl && !p.sit && !p.fallen && f > 26 && f < 60 && Math.abs(z * bx - x * bz) < 12 && this.free(p, [P.x + bx * f, P.z + bz * f]); });
    for (let i = 0; i < 26 && !c && L.length > 22; i++) {
      const q = L[Math.min(L.length - 1, 21 + Math.floor(this.a.dice() * 10))], side = i & 1 ? 1 : -1, h = q[4] / 2 + .7 + this.a.dice() * 1.4, at = { x: q[0] - q[3] * h * side, z: q[1] + q[2] * h * side };
      if (S.surface(at.x, at.z) < 1 || !this.free(at, q)) continue; c = F.make({ id: 'guardia', ...at, yaw: Math.atan2(P.x - at.x, at.z - P.z), mode: 'walk', sp: 1.2, lead: { gone: 1 } });
    }
    if (!c) return false; const B = street.bodies; this.officer = c; c.missed = c.waved = 0; c.aim = null; c.has = []; c.L = c.R = c.s0.L = c.s0.R = null; c.stray = 1; B.held.delete(c); B.lead(c, 15, (p, dt) => this.rush(p, dt), () => { if (this.officer === c) this.officer = null; }); return true;
  }
  /** Can somebody run from here to the middle of the road, with no parked car or tree between? */
  free(at, [x, z]) { const S = this.a.streets; for (let k = 0; k <= 1; k += .125) { const q = { x: at.x + (x - at.x) * k, z: at.z + (z - at.z) * k }; if (S.resolve(q, .36) || S.bumpPosts(q, .3)) return false; } return true; }
  rush(p, dt) {
    const { bike, street, hud, keys, sound } = this.a, B = street.bodies, P = bike.pos, [bx, bz] = bike.fwd(), x = p.x - P.x, z = p.z - P.z, d = Math.hypot(x, z), f = x * bx + z * bz, v = Math.max(0, bike.v); p.dg = 0;
    const face = () => { p.v = damp(p.v, 0, 8, dt); if (p.v < .05) p.v = 0; p.yaw += clamp(angleTo(p.yaw, Math.atan2(P.x - p.x, p.z - P.z)), -6 * dt, 6 * dt); };
    if (p.missed || f < -1.5) { if (!p.missed) { p.missed = 1; B.gest(p, 'fist', 2.6); p.lede.t = Math.min(p.lede.t, 4); } return face(); }
    if (d > 36) { if (!p.waved) { p.waved = 1; B.gest(p, 'up', 3); this.a.whistle(p); } return face(); }
    const s = z * bx - x * bz; if (v >= STEADY && d < DIVE && Math.abs(s) < 1.6) { this.officer = null; B.drop(p); B.free(p, true); B.start(p, Math.sign(s) || 1, [bx, bz]); return hud.pop('Too fast for them', 0); }
    if (d < GRAB) { p.missed = 1; B.gest(p, 'fist', 2.6); p.lede.t = 4; bike.v *= .3; this.a.caught = Math.min(.92, this.a.caught + .4); hud.pop('Grabbed!', 0, { note: 'Pull free: pedal!' }); sound.thud(.4); return keys.rumble(1, .7, 240); }
    if (!p.aim || d > SURE) { const m = meets(d, f, v); p.aim = [P.x + bx * m, P.z + bz * m]; } B.go(p, ...p.aim, RUN, dt, .3);
  }
}
