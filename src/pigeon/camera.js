// Three ways to look: close behind, through its own eyes, and slowly round it while it sits.
import * as THREE from 'three';
import { clamp, damp, angleTo, lerp } from '../data.js';
import { bird } from './bird.js';
const calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

export class Camera {
  constructor(world, flight) { this.w = world; this.f = flight; this.p = new THREE.Vector3(); this.a = 0; this.e = 0; this.r = 0; this.d = 1; this.fov = 74; this.look = { x: 0, y: 0, on: false }; this.o = 0; this.q = new THREE.Vector3(); this.t = new THREE.Vector3(); this.first = true; this.shake = 0; this.u = new THREE.Vector3(); this.swing = this.high = this.ask = 0; this.to = this.to0 = [0, 0]; }
  reset() { this.first = true; }
  pitch(first) {
    const pitch = this.f.gamma * (first ? .85 : 1);
    if (!this.impact || this.look.on) return pitch;
    const p = bird.pos, q = this.impact;
    const down = Math.atan2(p.y - q.y, Math.hypot(q.x - p.x, q.z - p.z));
    if (bird.sight) return -Math.min(1.35, down - .08);
    return Math.min(pitch, Math.max(first ? -.96 : -.7, (first ? .44 : .37) - down));
  }
  put(cam, dt) {
    const b = bird, m = calm.matches ? .35 : 1, L = this.look; if (!L.on) { L.x = damp(L.x, 0, 2.4, dt); L.y = damp(L.y, 0, 2.4, dt); } cam.rotation.order = 'YXZ'; this.shake = damp(this.shake, 0, 5, dt); const sits = b.mode === 'ground' || b.mode === 'perch'; if (sits && b.view === 0 && this.f.rest > 9 && Math.abs(this.f.walk) < .05) this.idle = damp(this.idle || 0, 1, .7, dt); else this.idle = damp(this.idle || 0, 0, 3, dt);
    if (b.view === 1) return this.eyes(cam, dt, m); const round = b.view === 2 && sits;
    // behind: it hangs on a soft line, further back and wider the faster the bird goes
    const v = b.speed, hit = b.mode === 'hit'; if (this.first) { this.a = b.yaw; this.e = 0; this.r = 0; this.d = 1; this.first = false; } if (!hit) this.a += angleTo(this.a, b.yaw) * (1 - Math.exp(-dt * (sits ? 2.6 : 5.2))); this.e = damp(this.e, sits || hit ? -.12 : clamp(this.pitch(false), -1.35, .8), 5, dt); this.r = damp(this.r, sits || hit || b.sight ? 0 : b.roll * .62 * m, 4.6, dt);
    if (round) this.o += dt * .22; else this.o = damp(this.o, Math.round(this.o / 6.2832) * 6.2832, 3, dt); const slow = this.idle * .16; this.oi = (this.oi || 0) + dt * slow; if (!this.idle || this.idle < .01) this.oi = damp(this.oi, Math.round(this.oi / 6.2832) * 6.2832, 3, dt);
    const a = this.a + L.x + this.o + this.oi, e = clamp(this.e * (b.sight ? 1 : this.e > 0 ? .5 : .82) - L.y - (sits ? .1 : .06), -1.35, 1.2), back = sits ? .92 : 1.02 + v * .011, up = sits ? .16 : .24, ce = Math.cos(e), dir = this.t.set(-Math.sin(a) * ce, -Math.sin(e), Math.cos(a) * ce); let turn = 0, lift = 0; // from the bird to the camera
    const o = this.q.copy(b.pos); o.y += up * .6; const free = (s, l) => { const y = a + s, q = clamp(e - l, -1.35, 1.2), k = Math.cos(q), h = this.w.ray(o, this.u.set(-Math.sin(y) * k, -Math.sin(q), Math.cos(y) * k), back + .3); return h ? Math.max(.24, h.t - .22) : back; }; let room = free(this.swing, this.high); // a wall behind the bird: look from the side or from above
    if ((this.ask -= dt) < 0) { this.ask = .15; let best = -9; this.to = [0, 0]; for (const [s, l] of [[0, 0], [0, .5], [.55, .15], [-.55, .15], [0, .95], [1.15, .25], [-1.15, .25], [2, .4], [-2, .4]]) { const k = free(s, l) / back - Math.abs(s) * .16 - l * .22 - (Math.abs(s - this.to0[0]) > .1 ? .06 : 0); if (k > best) { best = k; this.to = [s, l]; } if (!s && !l && k > .92) break; } this.to0 = this.to; } this.swing = damp(this.swing, this.to[0], 3.4, dt); this.high = damp(this.high, this.to[1], 3.4, dt); turn = this.swing; lift = this.high; { const y = a + turn, q = clamp(e - lift, -1.35, 1.2), k = Math.cos(q); dir.set(-Math.sin(y) * k, -Math.sin(q), Math.cos(y) * k); } this.d = room < this.d ? damp(this.d, room, 22, dt) : damp(this.d, Math.min(room, back), 3.2, dt);
    cam.position.copy(o).addScaledVector(dir, this.d); cam.position.y += up * .55; const was = cam.position.y; this.w.hit(cam.position, .13); if (cam.position.y < was - .3) cam.position.y = was;
    cam.rotation.set((e - lift) * .92 - (sits ? .1 : .035) + this.shake * .02 * Math.sin(performance.now() * .05), -a - turn, -this.r); this.fov = damp(this.fov, (sits ? 60 : 72 + clamp(v - 8, 0, 20) * .85 * m) + (cam.aspect < 1 ? 12 : 0), 3, dt); cam.fov = this.fov; cam.updateProjectionMatrix();
  }
  /** From between its eyes: they stand at the sides of the head, so it sees nearly everything at once. */
  eyes(cam, dt, m) {
    const b = bird, L = this.look, H = this.head, sits = b.mode !== 'air'; this.r = damp(this.r, sits || b.sight ? 0 : b.roll * .44 * m, 8, dt); this.e = damp(this.e, sits ? -.08 : this.pitch(true), 7, dt); this.a += angleTo(this.a, b.yaw) * (1 - Math.exp(-dt * 14)); this.in = damp(this.in ?? 1, sits ? 1 : 0, 5, dt); cam.rotation.set(this.e - L.y - .06, -this.a - L.x, -this.r); this.t.set(0, .104, -.014).applyEuler(cam.rotation).add(b.pos); if (H) this.t.lerp(H, this.in); cam.position.copy(this.t); /* a pigeon sees its own wings, for its eyes look to the sides; ours look ahead, so they sit a little further back */ this.fov = damp(this.fov, 98 + clamp(b.speed - 9, 0, 19) * .35 * m, 4, dt); cam.fov = this.fov; cam.updateProjectionMatrix();
  }
}
