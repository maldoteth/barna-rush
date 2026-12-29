import { clamp, lerp } from '../data.js';
import { H } from '../land.js';
import { Pilot } from './race/pilot.js';

const BEFORE_GREEN = 3.4, SHORTEST = 1.1, CARD = .6;
const slow = t => t * .55 + t * t * (3 - 2 * t) * .45;

/**
 * What a shot is. eye, at: from where to where the camera goes and what it looks at, each [metres to the right, up, ahead] of the player's car, whose front hubs are 1.4 ahead; lens: degrees from top to bottom; sec: how long it would like to be;
 * grid: `ahead` counts from the first car of the grid; aside: how far left of the middle the car stands in the picture, as a share of half the width. The first of several that has room is taken, and its mirror picture before the next.
 */
const SHOTS = {
  grid: [
    { sec: 2.6, lens: [40, 36], grid: true, eye: [[1.75, .62, 3.6], [1.75, .74, 7.4]], at: [[1.75, .72, -12], [1.75, .72, -12]] },
    { sec: 2.6, lens: [42, 38], grid: true, eye: [[3.9, 1, 4.5], [3.3, 1.15, 7.5]], at: [[.6, .6, -7], [.6, .6, -7]] },
    { sec: 2.6, lens: [44, 40], grid: true, high: true, eye: [[1.2, 3.1, 5.5], [.4, 3.4, 8]], at: [[0, .4, -6], [0, .4, -6]] },
  ],
  hub: [
    { sec: 1.5, lens: [33, 30], eye: [[1.95, .4, 3.05], [1.8, .37, 2.75]], at: [[.8, .43, 1.15], [.8, .42, 1.2]] },
  ],
  lamps: [
    { sec: 1.6, lens: [32, 29], eye: [[1.7, .6, 4.5], [1.05, .56, 4.75]], at: [[.42, .62, 2], [.3, .62, 2]] },
    { sec: 1.6, lens: [40, 36], eye: [[1.5, .6, 3.7], [1.05, .56, 3.8]], at: [[.5, .62, 2], [.4, .62, 2]] },
  ],
  rolls: [
    { sec: 6, lens: [37, 46], aside: CARD, eye: [[2.4, .72, 8.6], [4.6, 1, 6.9]], at: [[0, .67, .6], [0, .65, .52]] },
    { sec: 6, lens: [42, 39], aside: CARD, high: true, eye: [[1.4, 2.5, 8.2], [2.4, 2.7, 7.7]], at: [[0, .5, .4], [0, .5, .4]] },
  ],
};
const RED = ['grid', 'hub', 'lamps'];

/** Short looks at the car from outside, at the moments when nobody has to steer: under the red light and behind the result of a race. Any key ends them. While the car rolls out by itself, somebody else drives. */
export class Shots {
  constructor(drive) {
    this.drive = drive; this.now = null; this.list = []; this.was = null; this.seen = null; this.pilot = null; this.free = false;
    const stop = e => { if (e.repeat || !drive.on) return; if (drive.races.state === 'red') this.skip = drive.races.start; if (this.on) this.end(); drive.view.off = 0; };
    if (typeof addEventListener === 'function') { addEventListener('keydown', stop, true); addEventListener('pointerdown', stop, true); }
  }
  get on() { return !!this.now; }
  get room() { return this.drive.view.room; }

  /** For pictures with the car at rest. A key, movement or a race ends the shot. */
  play(kind = 'hub') { const D = this.drive; if (D.view.still || !D.on || D.races.state || D.body.speed > .2 || !Object.hasOwn(SHOTS, kind)) return false; this.end(); this.free = this.open(kind, 20); return this.free; }

  /** Whoever is at the wheel: the player, or a pilot while the camera is elsewhere after the finish. h: the player's hands. */
  hands(dt, h) {
    const P = this.pilot, R = this.drive.races, c = this.drive.body; if (!P || R.state !== 'done' || this.drive.view.still) return h;
    if (c.v < .65) return { go: 0, brake: 0, steer: 0, hold: true };
    const q = P.hands(dt, c, R.outlines.filter(o => Math.hypot(o.x - c.x, o.z - c.z) > .5)), left = P.line.at(-1).m - P.m - 8;
    return { go: 0, steer: q.steer, hold: false, brake: clamp(Math.max(q.brake, c.v * c.v / (2 * Math.max(1, left) * c.brake), c.v / (Math.max(.5, this.now.sec - this.t) * c.brake)), .15, 1) };
  }

  /** After the camera of the car has been put where it belongs: puts it elsewhere if this is the moment for it. */
  film(cam, dt) {
    const D = this.drive, R = D.races, state = R.state, came = state !== this.was; this.was = state;
    if (this.now && (came || D.view.still || this.free && D.body.speed > .2)) this.end(cam);
    if (D.view.still) return;
    if (came && state === 'go' && this.skip !== R.start) D.view.launch();
    if (state === 'red' && !D.busy() && this.seen !== R.start && this.skip !== R.start) { this.seen = R.start; const sec = -R.t - BEFORE_GREEN; if (sec > SHORTEST) this.run(RED, sec); }
    if (came && state === 'done') { this.run(['rolls']); if (this.now) this.takeOver(); }
    if (!this.now) return;
    if (state === 'red' && -R.t < BEFORE_GREEN || this.pressed()) return this.end(cam);
    this.t += Math.max(0, dt);
    while (this.t >= this.now.sec || !this.put(cam, this.t / this.now.sec)) if (!this.next()) return this.end(cam);
    D.looks.seat(false);
  }
  /** sec: for all together; the ones that would get too short are left out. */
  run(kinds, sec) {
    this.list = kinds.map(kind => [kind, SHOTS[kind][0].sec]); if (sec) { let all = this.list.reduce((a, q) => a + q[1], 0); while (this.list.length > 1 && sec / all < .75) { this.list.splice(1, 1); all = this.list.reduce((a, q) => a + q[1], 0); } for (const q of this.list) q[1] *= Math.min(1.25, sec / all); } if (!this.next()) this.end();
  }
  next() { while (this.list.length) { const [kind, sec] = this.list.shift(); if (this.open(kind, sec)) return true; } return false; }
  end(cam) { if (this.now) { if (cam) cam.userData.cut = true; else this.drive.view.cut = true; } this.now = null; this.list = []; this.pilot = null; this.free = false; this.down = undefined; }

  /** Looks for the one of this kind that has room all the way. */
  open(kind, sec) {
    const c = this.drive.body, ahead = this.front();
    for (const s of SHOTS[kind]) for (const side of this.sides(s)) {
      const q = { ...s, kind, side, sec, ahead: s.grid ? ahead : 0 };
      if (![0, .5, 1].every(t => this.fits(q, this.spot(q, 'eye', t), c))) continue; this.now = q; this.t = 0; this.cut = true; return true;
    }
    return false;
  }
  /** The side with the other cars of the grid between, or the one away from the wall, comes first. */
  sides(s) { const c = this.drive.body, R = this.drive.races, gap = k => this.room.open(c.x, c.z, -c.fz * k, c.fx * k, 9); let k = gap(1) >= gap(-1) ? 1 : -1; if (s.grid && R.rivals.length) { const n = R.rivals.reduce((a, r) => a + (r.body.z - c.z) * c.fx - (r.body.x - c.x) * c.fz, 0); if (Math.abs(n) > 1) k = Math.sign(n); } return [k, -k]; }
  /** How far ahead of the player the first car of the grid stands. */
  front() { const c = this.drive.body; return Math.max(0, ...this.drive.races.rivals.map(r => (r.body.x - c.x) * c.fx + (r.body.z - c.z) * c.fz)); }
  spot(q, what, t) {
    const c = this.drive.body, [a, b] = q[what], k = slow(t), s = lerp(a[0], b[0], k) * q.side, f = lerp(a[2], b[2], k) + q.ahead;
    return { x: c.x + c.fx * f - c.fz * s, z: c.z + c.fz * f + c.fx * s, up: lerp(a[1], b[1], k) };
  }
  fits(q, p, c) { const d = Math.hypot(p.x - c.x, p.z - c.z); return this.room.free(p.x, p.z, .3, { high: q.high }) && this.room.open(c.x, c.z, (p.x - c.x) / d, (p.z - c.z) / d, d) > d - .05; }

  takeOver() { const L = this.drive.races.line, c = this.drive.body; if (!L?.length) return; const P = this.pilot = new Pilot(L, 1, 0); let best = Infinity, at = 0; L.forEach((q, i) => { const d = (q.x - c.x) ** 2 + (q.z - c.z) ** 2; if (d < best) { best = d; at = i; } }); P.start(at); P.pace = .55; P.calm = 1e9; }

  /** False if something has come into the way. */
  put(cam, t) {
    const q = this.now, D = this.drive, c = D.body, S = D.streets, e = this.spot(q, 'eye', t), a = this.spot(q, 'at', t), base = D.looks.root.position.y;
    if (!this.fits(q, e, c)) return false;
    const ground = H(e.x, e.z), y = Math.max(base + e.up, S.height(e.x, e.z) + .22), dx = a.x - e.x, dz = a.z - e.z, flat = Math.hypot(dx, dz), lens = lerp(q.lens[0], q.lens[1], slow(t)), wide = Math.max(1, 1.5 / cam.aspect), half = Math.tan(lens * Math.PI / 360) * wide;
    Object.assign(cam.userData.rider, { x: e.x, z: e.z, h: ground }); cam.position.set(e.x, y, e.z); cam.fov = Math.min(80, Math.atan(half) * 360 / Math.PI); cam.rotation.order = 'YXZ';
    cam.rotation.set(Math.atan2(base + a.up + H(a.x, a.z) - ground - y, flat), -Math.atan2(dx, -dz) - Math.atan((q.aside || 0) * half * cam.aspect) * (cam.aspect > 1.2 ? 1 : 0), 0); cam.updateProjectionMatrix();
    if (this.cut) { cam.userData.cut = true; this.cut = false; } return true;
  }
  /** A button of a gamepad that was not down before. */
  pressed() { const g = this.drive.keys?.pad && this.drive.keys.g, n = g ? g.buttons.reduce((a, b) => a + (b.pressed ? 1 : 0), 0) : 0, more = n > (this.down ?? n); this.down = n; return more; }
}
