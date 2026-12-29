// The finger. One clock for every way she is seen: through her own eyes a left arm made for it comes up before the camera (hands.rude of src/rider.js), from outside her body does the same (rude() in poses.js), in the saddle and on foot.
import * as THREE from 'three'; import { angleTo, clamp, damp } from '../data.js'; import { GRASP } from '../rider.js'; import { LEAVES } from './poses.js';
const UP = .9, RISE = .16, JAB = .36, TALL = .195; // seconds held, until the push, for the push; metres from the wrist to the tip
const WARM = 3; // seconds, the trial run behind the loading screen among them, in which the arm stays in the picture too small to see: what src/main.js finds there it makes ready before the game begins
const SHARE = .5, LEFT = .33, LOW = -.08, FACING = .3; // of the picture's height; from the middle to the left edge; below the middle; how far the palm is turned to her eyes
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const TURN = new THREE.Quaternion(), UP_TURN = new THREE.Euler(0, 0, 0, 'YXZ'), HOME = new THREE.Vector3(), UPRIGHT = new THREE.Vector3(), ON_BAR = (() => { const y = new THREE.Vector3(.25, .5, -.83).normalize(), z = new THREE.Vector3(.85, -.5, .1).addScaledVector(y, -new THREE.Vector3(.85, -.5, .1).dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z)); })(); // how the hand lies when it comes off the bar
export class Salute {
  /** play: the Play it belongs to; its tricks.p.finger and tricks.p.jab are written here */
  constructor(play) {
    this.play = play; this.t = this.k = this.v = 0; this.till = this.hit = -9; this.yaw = null; this.turn = 0; this.arm = new THREE.Group(); const c = play.camera; if (!c.parent) play.scene.add(c); c.add(this.arm);
    if (play.bike.hands.rude) this.arm.add(play.bike.hands.rude); this.tiny(); // so small that nobody sees it, but there behind the loading screen, when shaders, shapes and pictures are made ready
  }
  tiny() { this.arm.position.set(0, 0, -1); this.arm.scale.setScalar(1e-5); }
  /** Once more while it is up: held longer, and pushed again. */
  press() { this.till = this.t + RISE + UP; this.hit = this.t + (this.k > .8 ? .02 : RISE); this.yaw = this.whom(); }
  /** The direction of the nearest person or car before her, as a yaw of the world, or null. */
  whom() {
    const { bike: B, traffic: T } = this.play; let best = 17, yaw = null; const look = (x, z, more) => { const dx = x - B.pos.x, dz = z - B.pos.z, d = Math.hypot(dx, dz), y = Math.atan2(dx, -dz), a = Math.abs(angleTo(B.yaw, y)), w = d * (1 + a) + more; if (d > .5 && a < 1.2 && w < best) { best = w; yaw = y; } };
    for (const p of T.people.p) if (!p.gone && !p.fallen) look(p.x, p.z, 0); for (const c of T.v || []) look(c.x, c.z, 4); return yaw;
  }
  step(dt) {
    const { play, arm } = this, B = play.bike, T = play.tricks, p = T.p, mode = play.mode(), foot = play.walk?.foot, live = mode === 'ride' || mode === 'foot'; this.t += dt; if (!live || p.down > .1 || foot?.busy) this.till = Math.min(this.till, this.t);
    const up = this.t < this.till ? 1 : 0, w = up ? 24 : 18, z = up ? .62 : 1, n = Math.max(1, Math.ceil(dt / .006)), h = dt / n; for (let i = 0; i < n; i++) { this.v += (w * w * (up - this.k) - 2 * z * w * this.v) * h; this.k += this.v * h; } if (!up && this.k < .004) this.k = this.v = 0;
    const u = (this.t - this.hit) / JAB, jab = u <= 0 || u >= 1 ? 0 : u < .32 ? ease(u / .32) : 1 - ease((u - .32) / .68); p.finger = clamp(this.k, 0, 1); p.jab = jab; this.turn = damp(this.turn, this.yaw === null ? 0 : clamp(angleTo(B.yaw, this.yaw), -1.1, 1.1), 14, dt); p.mark = this.turn;
    if (this.t < WARM && this.till < 0) return;
    const afoot = mode === 'foot', shown = live && this.k > (afoot ? .004 : LEAVES) && (afoot ? !!foot && !foot.view && !foot.shot : !!B.hero?.own); arm.scale.setScalar(1); if (shown) this.place(jab, afoot); if (arm.visible !== shown) { arm.visible = shown; document.documentElement.classList.toggle('rude', shown); }
  }
  /** Before the camera, so that it takes the same share of the picture whatever the lens and the shape of the window. */
  place(jab, afoot) {
    const { arm, k } = this, c = this.play.camera, B = this.play.bike, half = Math.tan(c.fov * Math.PI / 360), d = TALL / (2 * half * SHARE), high = half * d, a = clamp(this.turn - (B.look || 0), -.5, .5), sway = Math.sin(this.t * 2.3) * .0015;
    UPRIGHT.set(-high * c.aspect * LEFT + a * .03 + sway, high * LOW + jab * .012 + sway, -d - jab * .06); TURN.setFromEuler(UP_TURN.set(-.1 - jab * .16, FACING - a * .75, .04 + (B.lean || 0) * .25));
    if (afoot) HOME.set(UPRIGHT.x - high * .5, UPRIGHT.y - high * 2.1, UPRIGHT.z + .05); else c.worldToLocal(B.hands.localToWorld(HOME.copy(GRASP))); const e = afoot ? k : (k - LEAVES) / (1 - LEAVES); arm.position.lerpVectors(HOME, UPRIGHT, e); arm.quaternion.slerpQuaternions(ON_BAR, TURN, Math.min(1, e));
  }
}
