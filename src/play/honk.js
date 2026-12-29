// Drivers with a temper. Held up behind you they toot, then lean on the horn and flash their lights, then shout. They also let you know when you cut them up or ride through a red light in front of them.
import * as THREE from 'three'; import { lies } from '../land.js'; import { clamp, damp, hash, U } from '../data.js'; import { on, emit } from './bus.js';
const KIND = { taxi_bcn: 'taxi', moto_scooter: 'scooter', car_hatch: 'small', car_small: 'small', car_electric: 'small', cargo_bike: '' }, PATIENCE = { taxi: .65, small: 1, big: 1.1, bus: 1.7, scooter: 1.2 };
export const horn = T => KIND[T.id] ?? (T.L > 6 ? 'bus' : 'big');
const TOOT = 1.5, LONG = 4, SHOUT = 7; // seconds held up behind you
const GLOW_METRES = 1.2;
/** A driver as somebody who can shout: sits in the car and moves with it. */
class Driver { constructor(v, kind) { this.v = v; this.kind = kind; this.id = 'driver'; this.voice = kind === 'scooter' ? 'y' : v.hue < .5 ? 'm' : v.hue < .8 ? 'f' : 'o'; this.tall = kind === 'bus' ? 2.6 : 1.75; } get x() { return this.v.x; } get z() { return this.v.z; } get gone() { return this.v.gone; }
  fits(l) { return (/taxi/.test(l.text) ? this.kind === 'taxi' : true) && (/scooter/.test(l.text) ? this.kind === 'scooter' : true) && (/from a (rental )?car/.test(l.text) ? this.kind !== 'scooter' && this.kind !== 'bus' : true); } }

/** The size to give a PointsMaterial so that its points look so many metres wide. By itself three.js measures them by the canvas, not by the picture that is drawn into, and leaves out the lens. */
const pointSize = (metres, camera, renderer) => metres * camera.projectionMatrix.elements[5] * U.uTall.value / renderer.domElement.height;

export class Honk {
  constructor({ scene, traffic, voices, sound }) {
    Object.assign(this, { traffic, voices, sound }); this.t = 0; this.due = []; this.lit = []; this.last = []; this.k = 1; this.st = new WeakMap(); this.log = []; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.18, '#fffbe6d0'); r.addColorStop(.5, '#ffeec040'); r.addColorStop(1, '#ffeec000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3).setUsage(THREE.DynamicDrawUsage)); const m = this.glow = new THREE.Points(q, lies(new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: GLOW_METRES, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffffff }))); m.material.color.setScalar(2.2); m.name = 'flashed-lights'; m.frustumCulled = false; m.visible = false; m.castShadow = m.receiveShadow = false; scene.add(m);
    m.onBeforeRender = (r, s, cam) => { m.material.size = pointSize(GLOW_METRES, cam, r); };
    for (const T of traffic.types) for (const c of [T.fleet?.a, T.fleet?.b]) if (c?.root) c.root.rotation.order = 'YXZ'; // so that a nose that dips under braking dips forwards, whichever way the car points
    on('redlight', () => this.crossed()); on('finger', () => { const L = this.close(18).filter(v => horn(this.kindOf(v))); L.slice(0, 2).forEach((v, i) => this.blow(v, 'finger', i === 0, .25 + i * .5)); });
  }
  dice() { return hash(this.k++, 517); }
  kindOf(v) { return this.traffic.types[v.t]; }
  state(v) { let s = this.st.get(v); if (!s) this.st.set(v, s = { held: 0, step: 0, pv: v.v, dive: 0, cut: -99, by: -99, next: 0 }); return s; }
  close(r) { const B = this.B; return this.traffic.v.filter(v => Math.hypot(v.x - B.x, v.z - B.z) < r).sort((a, b) => Math.hypot(a.x - B.x, a.z - B.z) - Math.hypot(b.x - B.x, b.z - B.z)); }
  driver(v) { return this.state(v).who ||= new Driver(v, horn(this.kindOf(v))); }
  /** Sounds the horn of v, now or in at seconds. */
  blow(v, why, long, at = 0) { if (at > 0) { this.due.push([this.t + at, v, why, long]); return; } const T = this.kindOf(v), kind = horn(T); if (!kind || v.gone) return; this.last = this.last.filter(t => this.t - t < 1); if (this.last.length >= 4) return; this.last.push(this.t); const s = Math.sin(v.yaw), c = -Math.cos(v.yaw), x = v.x + s * T.L * .4, z = v.z + c * T.L * .4; this.sound.ears?.once((long ? 'honk-' : 'toot-') + kind, x, z, { gain: { scooter: .34, small: .42, taxi: .5, big: .5, bus: .62 }[kind], ref: 8, far: 150, rate: .95 + hash(v.i || 1, Math.floor(v.hue * 997)) * .1, send: .45 }); this.log.push({ t: +this.t.toFixed(2), kind, why, long: !!long, id: T.id }); if (this.log.length > 400) this.log.shift(); emit('honk', { kind, why, long: !!long, x, z }); }
  flash(v) { this.lit = this.lit.filter(f => f.v !== v); this.lit.push({ v, t: 0 }); if (this.lit.length > 4) this.lit.shift(); }
  /** Those behind a driver who has lost patience join in now and then. */
  chorus(v) { let n = 0; for (const o of this.traffic.v) { if (o === v || n > 2 || o.v > .6) continue; const A = v.B, dx = o.x - v.x, dz = o.z - v.z, f = dx * A[2] + dz * A[3]; if (f > -3 || f < -45 || Math.abs(dz * A[2] - dx * A[3]) > 6 || o.B[2] * A[2] + o.B[3] * A[3] < .7 || this.dice() > .45) continue; n++; this.blow(o, 'queue', this.dice() < .4, .5 + n * .55 + this.dice() * .6); } }
  /** You rode through a red light: whoever comes across brakes and sounds the horn. */
  crossed() { const B = this.B; if (!B) return; let n = 0, still = null; for (const v of this.close(42)) { if (!v.B || !horn(this.kindOf(v))) continue; const A = v.B, dx = B.x - v.x, dz = B.z - v.z, f = dx * A[2] + dz * A[3]; if (f < 0 || Math.abs(A[2] * this.bf[0] + A[3] * this.bf[1]) > .75) continue; if (v.v > 1.5 && n < 2) { this.state(v).stamp = 1.1; this.blow(v, 'red', true, .15 + n * .4); n++; } else if (!still && Math.abs(dz * A[2] - dx * A[3]) < 14) still = v; } if (!n && still && this.dice() < .6) this.blow(still, 'red', false, .3); }
  update(dt, B, bf, bv, live) {
    this.t += dt; this.B = B; this.bf = bf; const t = this.t; for (let i = this.due.length - 1; i >= 0; i--) if (this.due[i][0] <= t) { const [, v, why, long] = this.due.splice(i, 1)[0]; this.blow(v, why, long); }
    if (live) for (const v of this.traffic.v) {
      const dx = B.x - v.x, dz = B.z - v.z; if (dx * dx + dz * dz > 3600 || !v.B) { v.sulk = false; continue; } const s = this.state(v), T = this.kindOf(v), kind = horn(T), A = v.B, H = T.L / 2, f = dx * A[2] + dz * A[3], side = dz * A[2] - dx * A[3], lat = Math.abs(side), ahead = f - H, stop = dt > 0 ? (s.pv - v.v) / dt : 0;
      if (s.stamp > 0) { s.stamp -= dt; v.v = Math.max(0, v.v - 8 * dt); } s.pv = v.v; s.dive = damp(s.dive, clamp(stop / 6, 0, 1.2), stop > 2 ? 9 : 5, dt); v.sulk = false; v.pitch = s.dive > .01 ? -s.dive * (T.L > 6 ? .012 : .03) : 0; if (!kind) continue;
      const mine = ahead > -.6 && ahead < 9 && lat < T.w + .95 && !(v.bd < ahead - .5), along = bf[0] * A[2] + bf[1] * A[3];
      // cut up: you turn in right before a car that has to stamp on the brake
      if (mine && stop > 3.5 && ahead < 5 + v.v && v.v > 1.8 && t - s.cut > 9 && !v.held && !s.step) { s.cut = t; this.blow(v, 'cut', kind !== 'bus' || v.v > 4); }
      // passing within an arm's length of moving metal
      if (bv > 3.5 && t - s.by > 10) { const gap = Math.hypot(Math.max(0, Math.abs(f) - H - .9), Math.max(0, lat - T.w - .35)), rel = Math.hypot(bf[0] * bv - A[2] * v.v, bf[1] * bv - A[3] * v.v); if (gap < .55 && gap > .02 && rel > 3.5 && v.v > .8) { s.by = t; emit('nearmiss', { what: 'car', d: +gap.toFixed(2), x: v.x, z: v.z }); if (along < .3 && this.dice() < .7) this.blow(v, 'near', false); } }
      // you stand or creep in the middle of their lane: they stay behind you until they have had their say, and only then look for a way round. Scooters never wait
      v.sulk = kind !== 'scooter' && bv < 2.6 && ahead > -.6 && ahead < 26 && lat < T.w * .95 && along > -.5 && Math.abs(v.side) < .5 && s.held < SHOUT * PATIENCE[kind] + 1.5;
      // held up: waiting for a light or for the car in front does not count
      if (mine && !v.held && !v.kept && bv < 4.5 && v.v < 3.5) s.held += dt * (v.v < .8 ? 1 : .4); else { s.held = Math.max(0, s.held - dt * 2.5); if (!s.held) s.step = 0; continue; } v.wait = Math.min(v.wait, 1); /* traffic.js takes away those who wait long out of sight; not one who is about to shout at you */
      const w = s.held / PATIENCE[kind]; if (s.step === 0 && w > TOOT) { s.step = 1; this.blow(v, 'held', false); } else if (s.step === 1 && w > LONG) { s.step = 2; this.blow(v, 'held', true); this.flash(v); this.chorus(v); } else if (s.step === 2 && w > SHOUT) { if (this.voices.kept) continue; if (this.voices.say('driver', [this.driver(v)]) || w > SHOUT + 5) { s.step = 3; s.next = s.held + 4 + this.dice() * 3; } } else if (s.step === 3 && s.held > s.next && s.held < 40) { s.next = s.held + 6 + this.dice() * 6; this.blow(v, 'held', this.dice() < .6); this.flash(v); if (this.dice() < .5) this.chorus(v); }
    }
    // headlamps: two flashes of a fifth of a second
    const P = this.glow.geometry.attributes.position; let n = 0; for (const l of this.lit) { l.t += dt; if (l.v.gone || l.t % .32 > .19) continue; const T = this.kindOf(l.v), a = Math.sin(l.v.yaw), b = -Math.cos(l.v.yaw), H = T.L / 2 + .06, y = T.L > 6 ? .85 : T.w < .5 ? .95 : .68; for (const w of T.w < .5 ? [0] : [-T.w * .72, T.w * .72]) P.setXYZ(n++, l.v.x + a * H - b * w, y, l.v.z + b * H + a * w); } this.lit = this.lit.filter(l => l.t < .62); this.glow.visible = n > 0; if (n) { this.glow.geometry.setDrawRange(0, n); P.needsUpdate = true; }
  }
}
