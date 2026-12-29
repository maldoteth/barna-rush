/** The way of one other rider, made smooth again out of ten packets a second that come late and unevenly. They are shown a little behind the news, .15 s on a quiet net and up to .7 s on a bad one, on the curve through the places told. If nothing comes, they ride on for a second or two in the direction they had, and then fade. Times are milliseconds, places metres, angles radians; no three.js, no page. */
const LEAST = 150, MOST = 700, KEPT = 6000, TURN = Math.PI * 2;
const clamp = (v, a, b) => v > a ? v < b ? v : b : a, soft = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, near = d => d - Math.round(d / TURN) * TURN;
const ALL = ['x', 'y', 'z', 'yaw'], near_ = (k, d) => k === 'yaw' ? near(d) : d, REST = ['lean', 'steer', 'pitch', 'v'];
/** Seconds without news until somebody begins to fade: riding, and standing still, when little is told (rooms.js). */
export const BRIDGED = 1.6, STANDING = 7;
const rider = { speed: 45, correction: 12, coast: .4, decay: 1 };
const car = { ...rider, speed: 63.5 };
const limits = way => way === 'car' ? car : rider;

export class Track {
  constructor() { this.L = []; this.offs = []; this.clock = this.last = null; this.wait = LEAST; this.rate = 1; this.shown = 0; this.off = { x: 0, y: 0, z: 0, yaw: 0 }; this.slide = { x: 0, y: 0, z: 0, yaw: 0 }; this.out = { x: 0, y: 0, z: 0, yaw: 0, v: 0, lean: 0, steer: 0, pitch: 0, crank: 0, way: 'bike', flags: 0, alpha: 0, deeds: [] }; this.count = null; }
  /** One packet, as get() of wire.js gives it, heard at `now`. What came by another room already is passed over. */
  push(s, now) {
    const L = this.L, last = L.at(-1); let T = s.t; if (last) { let d = (s.t - last.t) % 65536; if (d < -32768) d += 65536; if (d > 32768) d -= 65536; if (d <= 0 && d > -5000) return; T = last.T + d; if (d <= -5000) { L.length = 0; this.offs.length = 0; this.clock = null; } }
    const guess = this.clock !== null && last && this.clock > last.T, was = guess && this.place(this.clock, {}), next = guess && this.place(this.clock + 20, {}), p = { ...s, T }, before = L.at(-1);
    if (before) { const dt = (T - before.T) / 1000, far = Math.hypot(s.x - before.x, s.y - before.y, s.z - before.z); p.jump = far > 6 + limits(s.way).speed * dt; p.yaw = before.yaw + near(s.yaw - before.yaw); p.crank = before.crank + near(s.crank - before.crank); }
    L.push(p); while (L.length > 3 && L[1].T < (this.clock ?? T) - 400) L.shift();
    this.offs.push([now, now - T]); while (this.offs[0][0] < now - KEPT) this.offs.shift(); const O = this.offs.map(o => o[1]).sort((a, b) => a - b); this.base = O[0]; const rough = O[Math.floor((O.length - 1) * .95)] - O[0]; this.want = clamp(rough + 1000 / 10 + 25, LEAST, MOST);
    if (!guess) return; const is = this.place(this.clock, {}), then = this.place(this.clock + 20, {}); if (p.jump || Math.hypot(is.x - was.x, is.z - was.z) > limits(s.way).correction) { this.shown = 0; return; }
    for (const k of ALL) { this.off[k] += near_(k, was[k] - is[k]); this.slide[k] += (near_(k, next[k] - was[k]) - near_(k, then[k] - is[k])) / 20; }
  }
  /** Where they are at second T of their own clock, without what is still to be smoothed away: on the curve that leaves one place and reaches the next with the speeds told there, unless those do not fit the way really gone; after the last news on along the last bend, slower and slower. */
  place(T, o) {
    const L = this.L; let i = L.length - 1; while (i > 0 && L[i].T > T) i--; const a = L[i], b = L[i + 1], stand = Math.abs(a.v) < .25; o.way = a.way; o.flags = a.flags; o.car = a.car; o.wrecked = !!a.wrecked; o.dents = a.dents; o.alpha = 1;
    if (!b || T < a.T) {
      const { coast, decay } = limits(a.way), e = Math.max(0, (T - a.T) / 1000);
      const speed = e < coast ? 1 : Math.exp((coast - e) / decay), go = Math.min(e, coast) + decay * (1 - speed);
      const c = L[i - 1], bend = c && !a.jump && a.T - c.T < 600 ? clamp((a.yaw - c.yaw) / ((a.T - c.T) / 1000), -1.5, 1.5) : 0, yaw = a.yaw + bend * Math.min(go, .8), m = a.yaw + bend * Math.min(go, .8) / 2, far = stand ? 0 : a.v * go;
      o.x = a.x + Math.sin(m) * far; o.y = a.y; o.z = a.z - Math.cos(m) * far; o.yaw = yaw; for (const k of REST) o[k] = a[k]; o.v = a.v * speed; o.crank = a.crank; const gone = stand ? STANDING : BRIDGED; o.alpha = 1 - soft(gone, gone + 1, e); if (a.jump) o.alpha *= soft(0, .3, e); return o;
    }
    const dt = (b.T - a.T) / 1000, t = (T - a.T) / 1000 / dt; if (b.jump) { Object.assign(o, { x: a.x, y: a.y, z: a.z, yaw: a.yaw, crank: a.crank }); for (const k of REST) o[k] = a[k]; o.alpha = 1 - soft(-.25, 0, (T - b.T) / 1000); return o; }
    const t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = 3 * t2 - 2 * t3, h3 = t3 - t2, d = Math.hypot(b.x - a.x, b.z - a.z), told = (Math.abs(a.v) + Math.abs(b.v)) / 2 * dt, fit = a.way === b.way && dt < 1.2 ? 1 - soft(.15, .6, Math.abs(d - told) / Math.max(d, told, .1)) : 0, ux = (b.x - a.x) / dt, uz = (b.z - a.z) / dt;
    o.x = h0 * a.x + h2 * b.x + dt * (h1 * mix(ux, Math.sin(a.yaw) * a.v, fit) + h3 * mix(ux, Math.sin(b.yaw) * b.v, fit)); o.z = h0 * a.z + h2 * b.z + dt * (h1 * mix(uz, -Math.cos(a.yaw) * a.v, fit) + h3 * mix(uz, -Math.cos(b.yaw) * b.v, fit)); o.y = mix(a.y, b.y, t);
    o.yaw = mix(a.yaw, b.yaw, t); o.crank = mix(a.crank, b.crank, t); for (const k of REST) o[k] = mix(a[k], b[k], t); if (a.jump) o.alpha = soft(0, .3, (T - a.T) / 1000); return o;
  }
  /** What to show at `now`: { x, y, z, yaw, v, lean, steer, pitch, crank, way, flags, alpha 0..1, deeds: what has just happened once }. The same object every time; null before the first packet. Their clock goes a little faster or slower to keep the distance to the news, and changes even that gently; a guess gives way to what really happened without a jerk. */
  at(now) {
    if (!this.L.length) return null; const dt = this.last === null ? 0 : Math.max(0, now - this.last), o = this.out; this.last = now; this.wait += clamp(this.want - this.wait, -dt * .03, dt * .15); const goal = now - this.base - this.wait;
    if (this.clock === null || Math.abs(goal - this.clock) > 2500) { this.clock = goal; this.rate = 1; } else { this.rate += clamp(1 + clamp((goal - this.clock) / 700, -.2, .25) - this.rate, -dt / 1500, dt / 1500); this.clock += dt * this.rate; }
    this.place(this.clock, o); const w = 1 / 170, k = Math.exp(-w * dt); for (const q of ALL) { const x = this.off[q], g = (this.slide[q] + w * x) * dt; this.off[q] = (x + g) * k; this.slide[q] = (this.slide[q] - w * g) * k; o[q] += this.off[q]; } o.yaw = near(o.yaw);
    this.shown += clamp((this.left ? 0 : o.alpha) - this.shown, -dt / 250, dt / 350); o.alpha = Math.min(o.alpha, this.shown);
    o.deeds.length = 0; for (const s of this.L) { if (s.T > this.clock) break; if (s.done) continue; s.done = true; if (this.count !== null && s.count !== this.count && s.deed) o.deeds.push(s.deed); this.count = s.count; } return o;
  }
  /** They have left the room: they fade, and are to be let go once `over`. */
  leave(now) { this.left ??= now; }
  /** They are back before they were gone. */
  back() { this.left = null; }
  over(now) { return this.left ? now - this.left > 700 : this.L.length > 0 && now - this.offs.at(-1)[0] > 15000; }
}
