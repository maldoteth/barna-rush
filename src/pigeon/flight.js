// How it flies, lands, walks and tumbles. Flying is a trade of height for speed: the wings hold it up, a bank turns it, flapping pays for climbing.
import * as THREE from 'three';
import { clamp, damp, angleTo, lerp, hash, project, U } from '../data.js';
import { bird, held, stick, tap, emit, FEET } from './bird.js';

const G = 9.81, R = .17, CEILING = 180, V = () => new THREE.Vector3();
const EASY = 9, FAST = 16, DIVE = 28;
/** Squares where the sun makes the air rise: middle, radius. */
const WARM = [[41.38700, 2.17005, 60], [41.38005, 2.17512, 26], [41.40325, 2.17300, 45], [41.40420, 2.17570, 45], [41.39470, 2.17560, 40], [41.40340, 2.18700, 90], [41.38320, 2.17690, 22], [41.38560, 2.16400, 40], [41.38900, 2.18650, 80], [41.37510, 2.14910, 70], [41.37560, 2.17780, 40], [41.40010, 2.15770, 24], [41.37800, 2.19130, 70], [41.39110, 2.18060, 60]].map(([a, b, r]) => { const [x, z] = project(a, b); return { x, z, r }; });

export class Flight {
  constructor(world, streets) {
    this.w = world; this.s = streets; this.gamma = 0; this.v = 0; this.turn = 0; this.flap = 0; this.beat = 0; this.fold = 0; this.brake = 0; this.fan = 0; this.t = 0; this.safe = []; this.aim = null; this.at = null; this.dirt = 0; this.near = 0; this.gust = V(); this.lift = 0; this.walk = 0; this.paces = 0; this.peck = 0; this.hop = 0; this.vy = 0; this.leafy = 0; this.steerHelp = 0; this.riseHelp = 0; this.p = V(); this.d = V(); this.spin = 0; this.rest = 0;
    tap('Space', () => { if (bird.mode === 'ground' || bird.mode === 'perch') { this.takeoff(); return true; } }); tap('KeyE', () => { if (bird.mode === 'ground' || bird.mode === 'perch') this.dip(); });
  }
  /** What the hands want: from keys, mouse, pad or finger. */
  read(dt) {
    const k = held, x = clamp((k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + stick.x, -1, 1);
    this.up = !!(k.KeyW || k.ArrowUp || stick.flap); this.down = !!(k.KeyS || k.ArrowDown || stick.brake); this.dive = !!(k.ShiftLeft || k.ShiftRight || stick.dive);
    if (bird.mode !== 'air' || this.dive) bird.sight = null;
    const sight = bird.sight;
    if (sight) {
      sight.x = clamp(sight.x + x * dt * 8, -6, 6);
      sight.forward = clamp(sight.forward + (this.up - this.down + stick.y) * dt * 8, -Math.min(4, this.v * .65), 7);
      this.up = this.down = false;
    }
    this.x = damp(this.x || 0, sight ? 0 : x, 9, dt); this.y = sight ? 0 : stick.y;
  }
  update(dt) {
    this.t += dt; bird.t += dt; this.read(dt); const m = bird.mode; if (m === 'air') this.air(dt); else if (m === 'hit') this.tumble(dt); else this.stand(dt); bird.speed = bird.vel.length(); if (this.t > (this.look || 0)) { this.look = this.t + .1; bird.over = bird.pos.y - FEET - this.w.floor(bird.pos.x, bird.pos.y, bird.pos.z).y; }
  }

  // ---------- in the air
  air(dt) {
    const b = bird, p = b.pos, w = this.w, heavy = 1 - .25 * b.heavy; let v = this.v; const fold = this.dive && !this.up ? 1 : 0, sprint = this.dive && this.up; this.fold = damp(this.fold, fold, 9, dt); this.brake = damp(this.brake, this.down ? 1 : 0, 9, dt); this.leafy = damp(this.leafy, w.leaves(p), 8, dt);
    if (this.aim) return this.settle(dt);
    // the way it wants to go, up or down
    let want = v > EASY + 1 ? -.03 : -.075; if (this.up && !sprint) want = v > 13 ? .8 : .62 * clamp((v - 3) / 4, .5, 1) * heavy; if (sprint) want = .02; if (fold) want = -1.02; const high = clamp((b.over - 2.5) / 5, 0, 1); if (this.down) want = lerp(-.12 - .3 * clamp((5 - v) / 3, 0, 1), -.72, high); /* from high up it comes down steeply on spread wings */ if (this.y) want = clamp(want * (1 - Math.abs(this.y)) + this.y * (this.y > 0 ? .8 : 1.1), -1.15, .9);
    if (b.sight) { want = 0; v = damp(v, 5, 3, dt); }
    if (p.y > CEILING - 25) want = Math.min(want, (CEILING - p.y) / 25 * .5);
    // help: over the road and the roofs the air is a cushion, and the bird sees walls coming
    const over = b.over; const deep = 1.2 + v * v * (1 - Math.cos(this.gamma)) / 20; /* the height it takes to pull out */ if (!this.down && over < deep + 1.5 && want < 0) { const k = clamp((over - .5 - (fold ? deep * .75 : 0)) / deep, 0, 1); want = lerp(over < .6 ? .12 : .012, want, k); } this.sense(dt, v); if (this.riseHelp > 0) want = Math.max(want, this.riseHelp);
    const pull = Math.min(3.4, 26 / Math.max(v, 4)); this.gamma += clamp((want - this.gamma) * 5, -pull, pull) * dt;
    // the bank makes the turn
    const lean = this.x * lerp(1.02, 1.2, this.brake) + this.steerHelp * 1.15; b.roll = damp(b.roll, clamp(lean, -1.25, 1.25), Math.abs(this.x) > .1 ? 5.2 : 3.8, dt); this.turn = G * Math.tan(clamp(b.roll, -1.22, 1.22)) / Math.max(v, 4.2) * 1.12; b.yaw += this.turn * dt;
    // speed: gravity along the way, drag, and the work of the wings
    const s = Math.sin(this.gamma), drag = (.0042 + .012 * this.brake) * v * v + 24 / Math.max(v * v, 16) * (1 - this.fold) + (v > DIVE - 3 ? (v - DIVE + 3) * 3.2 : 0) + this.brake * (lerp(3, .4, high) + Math.max(0, v - 6.5) * 2) + this.leafy * v * .5 + Math.abs(this.steerHelp) * (this.wall > .3 ? v * .55 : 0) + Math.abs(b.roll) ** 3 * .5; const thrust = this.up ? (sprint ? 6.5 * clamp((FAST + .4 - v) / 2, 0, 1) : (G * Math.max(0, s) + 4.6) * clamp((EASY + 1.4 - v) / 2.4, 0, 1)) : v < 6.2 && !this.down ? 5 * clamp((7.4 - v) / 2, 0, 1) : 0;
    v += (-G * s - drag + thrust * heavy) * dt; v = clamp(v, this.down ? lerp(2.6, 5.4, high) : 3.4, 34); this.v = v; b.over -= b.vel.y < 0 ? -b.vel.y * dt : 0;
    const work = this.up ? 1 : v < 6.4 ? .8 : this.down && v < 5 ? 1 : 0; this.flap = damp(this.flap, work, 7, dt); this.beats(dt, sprint || v < 6 ? 7.6 : 5.2);
    this.breeze(dt); const c = Math.cos(this.gamma); b.vel.set(Math.sin(b.yaw) * c * v, s * v, -Math.cos(b.yaw) * c * v).add(this.gust); b.vel.y += this.lift; if (this.down && v < 4.5) b.vel.y = damp(b.vel.y, -1.5, 3, dt);
    this.move(dt); if (b.mode !== 'air') return; b.pitch = damp(b.pitch, this.gamma * .9 + this.brake * .55 + (this.flap > .5 && v < 7 ? .25 : 0), 8, dt); this.fan = damp(this.fan, clamp(this.brake + (v < 6 ? .5 : 0) + Math.abs(b.roll) * .25, 0, 1), 8, dt);
    // a place to land: only looked for when the bird slows down
    if (this.down && (v < 9.5 || over < 2) && this.t > (this.seek || 0)) { this.seek = this.t + .12; this.aim = this.perch(); if (this.aim) { this.aim.t = 0; this.aim.v = b.vel.clone(); } }
    if (this.t > (this.mark || 0) && !this.riseHelp) { this.mark = this.t + .5; this.safe.push([p.x, p.y, p.z, b.yaw]); if (this.safe.length > 8) this.safe.shift(); }
  }
  /** Moves in steps short enough that no wall is missed; slides along what it brushes, and crashes into what it meets head on. */
  move(dt) {
    const b = bird, p = b.pos, n = Math.max(1, Math.ceil(b.vel.length() * dt / (R * .8))); for (let i = 0; i < n; i++) { p.addScaledVector(b.vel, dt / n); const h = this.w.hit(p, R); if (!h) continue; const into = -(b.vel.x * h.x + b.vel.y * h.y + b.vel.z * h.z), v = b.vel.length(); if (into <= 0) continue;
      if (h.what === 'water') { if (into > 5) return this.crash(h, into); this.gamma = Math.max(this.gamma, .25); b.vel.y = Math.abs(b.vel.y) * .3; continue; }
      if (into > (h.what === 'front' ? 10 : 7.6) && into / v > (h.y > .6 ? .5 : .74)) return this.crash(h, into);
      if (h.y > .6 && this.down && v < 6) return this.land({ x: p.x, y: p.y - R, z: p.z, what: h.what, ref: h.ref });
      b.vel.x += h.x * into; b.vel.y += h.y * into; b.vel.z += h.z * into; const flat = Math.hypot(b.vel.x, b.vel.z); this.v = Math.max(3.4, this.v - into * .35); if (h.y > .5) this.gamma = Math.max(this.gamma, .06); else if (flat > .5) { b.yaw += angleTo(b.yaw, Math.atan2(b.vel.x + h.x * 1.2, -(b.vel.z + h.z * 1.2))) * .5; } else b.yaw += (h.x * Math.cos(b.yaw) + h.z * Math.sin(b.yaw) > 0 ? 1 : -1) * 2.6 * dt; if (into > 2.5 && this.t > (this.shed || 0)) { this.shed = this.t + .5; emit('feathers', { x: p.x, y: p.y, z: p.z, n: 2 }); } this.brush = { t: this.t, v: into }; } const o = this.w.bounds, m = 40, tx = p.x < o[0] + m ? 1 : p.x > o[2] - m ? -1 : 0, tz = p.z < o[1] + m ? 1 : p.z > o[3] - m ? -1 : 0; if (tx || tz) b.yaw += clamp(angleTo(b.yaw, Math.atan2(tx, -tz)), -1, 1) * 2 * dt; // the edge of the town: it turns round
  }
  /** Looks ahead: a wall within a second or so bends the flight aside, or over it when its top is near. Hands on the keys count for more. */
  sense(dt, v) {
    let side = 0, rise = 0; const p = bird.pos, far = clamp(v * 1.55, 6, 34), g = this.gamma, c = Math.cos(g), look = (a, e) => { const y = bird.yaw + a, k = Math.cos(g + e); this.d.set(Math.sin(y) * k, Math.sin(g + e), -Math.cos(y) * k); return this.w.ray(p, this.d, far); }; const h = look(0, 0);
    if (h && h.what !== 'water' && !(this.down && h.y > .6)) { const near = 1 - h.t / far; if (h.y > .55) rise = Math.min(.5, .05 + near * .8); else if (Math.abs(this.x) < .3) { const over = h.t < far * .8 && !look(0, .38); if (over && g > -.5) rise = .42 * near + .2; else { const l = look(-.42, 0)?.t ?? far, r = look(.42, 0)?.t ?? far; if (Math.abs(l - r) < .4) this.way ??= hash(Math.floor(this.t * 3), 5) < .5 ? -1 : 1; else this.way = r > l ? 1 : -1; side = this.way * clamp(near * 2.4, .35, 1); this.wall = near; } } } else { this.way = undefined; this.wall = 0; }
    if (!rise && g > -.5 && !this.down) { this.p.copy(p).addScaledVector(bird.vel, .55); if (this.w.leaves(this.p) > .1 && this.w.leaves(this.p.setY(this.p.y + 1.6)) < .25) rise = .3; } // over the top of a tree rather than through it
    this.steerHelp = damp(this.steerHelp, side, 7, dt); this.riseHelp = rise ? Math.max(this.riseHelp, rise) : Math.max(0, this.riseHelp - 2.5 * dt); if (rise) this.riseHelp = damp(this.riseHelp, rise, 8, dt);
  }
  /** Wind between the houses, and warm air over a sunny square. */
  breeze(dt) {
    const p = bird.pos, t = this.t, low = clamp((26 - p.y) / 12, 0, 1), k = .45 * low * clamp(this.v / 9, .4, 1), n = Math.sin(t * .9 + p.x * .05) * .6 + Math.sin(t * 2.3 + p.z * .07) * .4, c = Math.cos(bird.yaw), s = Math.sin(bird.yaw); this.gust.x = damp(this.gust.x, c * n * k, 2, dt); this.gust.z = damp(this.gust.z, s * n * k, 2, dt); this.gust.y = damp(this.gust.y, Math.sin(t * 1.7 + p.z * .04) * .22 * low, 2, dt);
    let up = 0; const sun = (1 - U.uNight.value) * (1 - U.uWet.value); if (sun > .3) for (const q of WARM) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < q.r) up = Math.max(up, (1 - (d / q.r) ** 2) * clamp((120 - p.y) / 40, 0, 1) * clamp((p.y - 4) / 20, 0, 1)); } this.lift = damp(this.lift, this.dive || this.down ? 0 : up * 2.1 * sun, 1.2, dt); this.warm = up;
  }
  beats(dt, hz) { const o = this.beat; this.beat += dt * hz * (this.flap > .15 ? 1 : 0); if (this.flap <= .15) this.beat = damp(this.beat, Math.round(this.beat * 2) / 2, 6, dt); else if (Math.floor(o) !== Math.floor(this.beat)) emit('flap', { k: this.flap, v: this.v }); }

  // ---------- coming down
  /** The best place to sit within reach ahead and below: heads and shoulders, lamps and rails count for more than a wide floor. */
  perch() {
    const b = bird, p = b.pos, L = [], far = clamp(this.v * .9, 2.4, 7), try1 = (x, z, bonus = 0, y0) => { const f = this.w.floor(x, y0 ?? p.y + .5, z, { people: true, trees: true }); if (f.what === 'water' || f.s < .55) return; const dy = f.y + FEET - p.y, d = Math.hypot(x - p.x, z - p.z); if (dy > .7 || dy < -Math.max(2.2, d * 1.6)) return; const small = !/^(ground|house|tree|front)$/.test(f.what); L.push({ x, y: f.y, z, what: f.what, ref: f.ref, score: (small ? 2.4 : 0) + (f.what === 'head' || f.what === 'shoulder' ? 1.4 : 0) + bonus - d * .28 - Math.abs(dy) * .32 }); };
    for (const r of [.1, .35, .6, .85, 1]) for (const a of [0, -.22, .22, -.5, .5]) { const y = b.yaw + a + b.roll * .2 * r; try1(p.x + Math.sin(y) * far * r, p.z - Math.cos(y) * far * r, a ? -.15 : 0); }
    // rails, parapets and ledges: what stands in the way ahead has an upper edge
    for (const a of [-.35, -.12, .12, .35]) for (const e of [.05, -.3, -.6]) { const y = b.yaw + a, k = Math.cos(e), d = this.d.set(Math.sin(y) * k, Math.sin(e), -Math.cos(y) * k), h = this.w.ray(p, d, far); if (!h || h.y > .5 || h.what === 'ground') continue; const x = p.x + d.x * h.t, z = p.z + d.z * h.t; for (const m of [.014, .09]) try1(x + Math.sin(y) * m, z - Math.cos(y) * m, 1.3 - (m > .05 ? .1 : 0), p.y + .62); }
    const fx = Math.sin(b.yaw), fz = -Math.cos(b.yaw), ahead = (x, z, r) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); return d < r && dx * fx + dz * fz > d * .5 - .3; };
    for (const c of this.w.copies(p.x + fx * far * .6, p.z + fz * far * .6, far * .8)) { const t = this.top(c.s); if (!t) continue; const q = c.q, co = Math.cos(q.yaw), si = Math.sin(q.yaw), x = q.x + (t.x * co - t.z * si) * c.k, z = q.z + (t.x * si + t.z * co) * c.k; if (ahead(x, z, far)) try1(x, z, .5); }
    for (const q of this.w.people(p.x + fx * 2, p.z + fz * 2, far)) if (q.v < 1 && ahead(q.head.x, q.head.z, far)) try1(q.head.x, q.head.z, .4); return L.sort((a, q) => q.score - a.score)[0] || null;
  }
  /** Where the top of a street thing is, in its own axes: a flat spot as near to its middle as the highest places allow. */
  top(s) { if (s.top !== undefined) return s.top; if (!s.shape) return null; const h = s.shape, o = {}; let best = null; const nx = Math.min(24, Math.ceil((h.x1 - h.x0) / .05)), nz = Math.min(24, Math.ceil((h.z1 - h.z0) / .05)); for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = lerp(h.x0, h.x1, i / nx), z = lerp(h.z0, h.z1, j / nz); o.y = -1e3; o.s = 0; if (!h.floor(x, z, 1e3, o) || o.s < .5) continue; const k = o.y - Math.hypot(x, z) * .04; if (!best || k > best.k) best = { x, y: o.y, z, k }; } return s.top = best; }
  /** The last metres: wings and tail spread, feet forward, down onto the chosen place. */
  settle(dt) {
    const b = bird, a = this.aim, p = b.pos; a.t += dt; if ((this.up || this.dive || this.y > .4) && !this.down || a.t > 4) { this.aim = null; this.v = Math.max(4.5, b.vel.length()); return; }
    if (a.ref && (a.ref.gone || Math.hypot(a.ref.x - p.x, a.ref.z - p.z) > 14)) { this.aim = null; return; } const ox = a.x, oz = a.z; if (a.ref && a.ref.yaw !== undefined) { a.grip ??= this.w.grip(a.ref, { x: a.x, y: a.y, z: a.z }); if (a.what === 'head' || a.what === 'shoulder') { const h = this.w.head(a.ref, this.hd ??= {}); a.x = h.x; a.z = h.z; a.y = h.y + h.r * .85; } else this.w.carry(a.ref, a.grip, a); } if (dt > 0 && a.far) { a.mx = damp(a.mx || 0, (a.x - ox) / dt, 9, dt); a.mz = damp(a.mz || 0, (a.z - oz) / dt, 9, dt); } a.far = true;
    const dx = a.x - p.x, dz = a.z - p.z, dy = a.y + FEET - p.y, d = Math.hypot(dx, dz), over = clamp(d * .45, 0, .8), sp = clamp(d * 2.4 + .5, .6, Math.max(3.2, a.v.length() * Math.exp(-a.t * 1.6))), T = this.d.set(d > .01 ? dx / d * Math.min(sp, d / dt) : 0, clamp((dy + over) * 3.4, -3.4, 4), d > .01 ? dz / d * Math.min(sp, d / dt) : 0); if (d < .12) T.y = clamp(dy * 7, -2.2, 3); a.v.lerp(T, 1 - Math.exp(-dt * 7)); b.vel.copy(a.v); b.vel.x += a.mx || 0; b.vel.z += a.mz || 0; /* along with whoever walks or drives */ p.addScaledVector(b.vel, dt); const h = d > .5 && this.w.hit(p, R * .7, a.ref);
    if (h && h.y < .5) a.v.addScaledVector(this.p.set(h.x, 1, h.z), 2 * dt * 8); if (d > .25) b.yaw += angleTo(b.yaw, Math.atan2(dx, -dz)) * Math.min(1, dt * 6); this.v = b.vel.length(); this.gamma = damp(this.gamma, 0, 5, dt); b.roll = damp(b.roll, 0, 6, dt); b.pitch = damp(b.pitch, .75, 6, dt); this.fan = damp(this.fan, 1, 9, dt); this.brake = 1; this.fold = damp(this.fold, 0, 9, dt); this.flap = damp(this.flap, 1, 9, dt); this.beats(dt, 8);
    if (d < .06 && Math.abs(dy) < .05 || a.t > .4 && d < .2 && dy > -.03 && dy < .1) this.land(a);
  }
  land(a) {
    const b = bird; this.aim = null; b.pos.set(a.x, a.y + FEET, a.z); b.what = a.what; b.ref = a.ref || null; this.at = b.ref && b.ref.yaw !== undefined ? this.w.grip(b.ref, { x: a.x, y: a.y, z: a.z }) : null; const wide = [[.4, 0], [-.4, 0], [0, .4], [0, -.4]].filter(([x, z]) => Math.abs(this.w.floor(a.x + x, a.y + .25, a.z + z).y - a.y) < .2).length; b.mode = wide > 2 && !/head|shoulder/.test(a.what) ? 'ground' : 'perch'; b.vel.set(0, 0, 0); this.v = 0; this.gamma = 0; b.roll = 0; this.walk = 0; this.hop = .18; this.vy = 0; this.rest = 0; emit('landed', { what: a.what, ref: b.ref, x: a.x, y: a.y, z: a.z });
  }
  takeoff(push = 1) {
    const b = bird; b.mode = 'air'; const own = b.ref?.v && this.at ? b.ref.v : 0; this.v = 4.6 * push + own * .5; this.gamma = .85; b.vel.set(Math.sin(b.yaw) * 2, 3, -Math.cos(b.yaw) * 2); b.pos.y += .12; this.flap = 1; this.beat = 0; this.aim = null; this.seek = this.t + .6; const w = b.what; b.what = ''; b.ref = null; this.at = null; emit('takeoff', { what: w, x: b.pos.x, y: b.pos.y, z: b.pos.z });
  }

  // ---------- on its feet
  stand(dt) {
    const b = bird, p = b.pos; this.rest += dt; for (const k of ['fold', 'brake', 'flap', 'fan']) this[k] = damp(this[k], 0, 8, dt); b.pitch = damp(b.pitch, 0, 9, dt); this.peck = Math.max(0, this.peck - dt); this.hop = Math.max(0, this.hop - dt);
    if (b.ref) { const q = b.ref; if (q.gone || (q.v > 12 && b.what !== 'bicing_bike')) return this.takeoff(); if (/head|shoulder/.test(b.what)) { const h = this.w.head(q, this.hd ??= {}); p.set(h.x, h.y + h.r * .85 + FEET, h.z); if (this.at) { b.yaw += q.yaw - this.at.yaw; this.at.yaw = q.yaw; } } else if (this.at) { const o = p.y; b.yaw += this.w.carry(q, this.at, p); p.y += FEET; b.vel.set(0, 0, 0); if (Math.abs(p.y - o) > 1) p.y = o; } }
    const run = this.dive ? 2.6 : 1.05, go = this.peck > 0 ? 0 : this.up ? run : this.down ? -.5 : 0; b.yaw += this.x * (b.mode === 'perch' ? 2.6 : 3) * dt; this.walk = damp(this.walk, b.mode === 'perch' && this.at ? 0 : go, 10, dt); if (b.mode === 'perch' && this.up && this.rest > .35 && this.at) return this.takeoff();
    if (Math.abs(this.walk) > .02) { const m = this.walk * dt, x = p.x + Math.sin(b.yaw) * m, z = p.z - Math.cos(b.yaw) * m, f = this.w.floor(x, p.y - FEET + .24, z), drop = p.y - FEET - f.y; if (f.what === 'water' || drop > .45) { if (this.up && this.rest > .25) return this.takeoff(.8); this.walk = 0; } else { const q = this.p.set(x, p.y + .03, z); this.w.hit(q, .1, b.ref); p.x = q.x; p.z = q.z; p.y = damp(p.y, f.y + FEET, 22, dt); b.what = f.what; b.ref = f.ref; this.at = f.ref && f.ref.yaw !== undefined ? this.w.grip(f.ref, { x: p.x, y: p.y - FEET, z: p.z }) : null; } this.paces += Math.abs(m); if (this.dive && this.up) { this.run = (this.run || 0) + dt; if (this.run > .7) { this.run = 0; return this.takeoff(1.15); } } else this.run = 0; }
    b.vel.set(Math.sin(b.yaw) * this.walk, 0, -Math.cos(b.yaw) * this.walk);
  }
  dip() { if (this.peck > .1) return; this.peck = .55; const b = bird; setTimeout(() => emit('peck', { x: b.pos.x + Math.sin(b.yaw) * .17, y: b.pos.y - FEET, z: b.pos.z - Math.cos(b.yaw) * .17, what: b.what, ref: b.ref }), 170); }

  // ---------- a crash
  crash(h, v) { const b = bird, p = b.pos; b.mode = 'hit'; b.hitT = 0; this.spin = (hash(Math.floor(this.t * 60), 3) - .5) * 16; b.vel.set(h.x * v * .35, Math.max(1.2, h.y * v * .3), h.z * v * .35); this.aim = null; emit('feathers', { x: p.x, y: p.y, z: p.z, n: 14 }); emit('crash', { v, what: h.what, ref: h.ref }); }
  tumble(dt) {
    const b = bird, p = b.pos; b.hitT += dt; b.vel.y -= G * .75 * dt; b.vel.multiplyScalar(Math.exp(-.9 * dt)); p.addScaledVector(b.vel, dt); const h = this.w.hit(p, .1); if (h) { const i = -(b.vel.x * h.x + b.vel.y * h.y + b.vel.z * h.z); if (i > 0) { b.vel.x += h.x * i * 1.35; b.vel.y += h.y * i * 1.35; b.vel.z += h.z * i * 1.35; b.vel.multiplyScalar(.6); this.spin *= .5; } }
    b.roll += this.spin * dt; b.pitch += this.spin * .7 * dt; this.flap = .6; this.beats(dt, 9); this.fan = 1; if (b.hitT < 2) return;
    // a new start: a few seconds back along the way, clear of everything
    let s = null; for (let i = this.safe.length - 3; i >= 0 && !s; i--) { const q = this.safe[i]; if (!this.w.hit(this.p.set(q[0], q[1], q[2]), .8)) s = q; } if (!s) { const g = this.s.nearest(p.x, p.z, 200, 7); s = g ? [g.x, 9, g.z, Math.atan2(g.dx, -g.dz)] : [p.x, p.y + 25, p.z, b.yaw]; } p.set(s[0], s[1], s[2]); b.yaw = s[3]; b.roll = b.pitch = 0; b.mode = 'air'; this.v = 8; this.gamma = .15; this.safe.length = 0; b.fresh = this.t; emit('again', {});
  }
}
