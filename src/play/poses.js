// How the rider's body goes with a trick. Works on the pose that src/hero/acts.js made for this moment, in the frame of the bike (nose to -z), just before the skeleton is bent to it.
import * as THREE from 'three';
import { carry, mix } from '../hero/acts.js'; import { REST, SIDE, turn, FLAT, FIST, RELAX } from '../hero/body.js'; import { INDEX } from '../hero/rig.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), E = (x, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')), ONE = V(1, 1, 1), sides = [['L', -1], ['R', 1]];
const aim = (a, b, t) => t <= 0 ? a : { ...a, p: a.p.clone().lerp(b.p, t), q: a.q && b.q ? a.q.clone().slerp(b.q, t) : t > .5 ? b.q : a.q, pole: a.pole.clone().lerp(b.pole || a.pole, t), grip: t > .45 ? b.grip || a.grip : a.grip, lift: (a.lift || 0) * (1 - t) + (b.lift || 0) * t, toe: (a.toe || 0) * (1 - t) + (b.toe || 0) * t };
/** An ankle over a foot that stands flat with its ball at x, y, z. */
const flat = (s, x, y, z, yaw = 0, pitch = 0) => { const q = E(-pitch, yaw), m = s === 'L' ? -1 : 1, a = REST[INDEX['foot' + s]]; return { p: V(x, y, z).add(a.clone().sub(V(m * .11, 0, -.12)).applyQuaternion(q)), q, toe: 0 }; };
/** The middle finger straight, the others round the palm, the thumb laid across them. */
const RUDE = { thumb: [-.1, .7, 1.3, .2], index: [1.42, 1.78, 1.05, 0], middle: [-.08, -.2, -.15, 0], ring: [1.45, 1.78, 1.05, .02], little: [1.45, 1.75, 1, .06] };
/** Sitting on the road beside the bike with one hand on the helmet, wondering how that happened. */
function sat(t, side) {
  const hip = V(side * .95, .17, .2), w = Math.sin(t * 7) * .02; return { hip, hips: E(.12, 0, 0), chest: E(-.12 + w, 0, side * .06), head: E(-.12, -side * .5, .08 + w * 2), face: { blink: .1, smile: -.1, brow: .7, squint: .3, look: [0, 0] },
    ...Object.fromEntries(sides.map(([s, m]) => [['foot' + s], { ...flat(s, hip.x + m * .17, 0, hip.z - .66 + m * .07, -m * .15), pole: V(m * .25, 1, -.6) }])),
    handL: { p: hip.clone().add(V(-.12, .74, -.12)), q: null, pole: V(-1, -.1, -.2), grip: FLAT, lift: .08 }, handR: { p: hip.clone().add(V(.42, -.06, .12)), q: null, pole: V(.6, .2, 1), grip: FLAT, lift: 0 } };
}
/** The finger, seen from outside: p.finger how far it is up, p.jab the push, p.mark which way (0 ahead, to the right positive). The back of the hand looks at whom it is meant for; to the right the arm goes only so far that it does not hide her face. */
export function rude(P, p) {
  const a = p.mark || 0, k = p.finger, j = p.jab || 0, w = v => v.applyQuaternion(E(0, -a)); P = { ...P, chest: P.chest.clone().multiply(E(0, -a * .25 * k)), head: P.head.clone().multiply(E(0, -a * .45 * k)) };
  P.handL = aim(P.handL, { p: V(-.08, 0, -.43 - .07 * j).applyQuaternion(E(0, -Math.min(a, .1))).add(V(P.hip.x - .27, P.hip.y + .53 + .03 * j, P.hip.z)), q: turn(SIDE.L.d, SIDE.L.n, w(V(.04, 1, -.08 - .2 * j)), w(V(.08, .02, 1))), pole: V(-.7, -1, .1), grip: RUDE, lift: .04 }, k); return P;
}
/** A hand out to the side for a phone, seen from outside: p.grab how far it is out, p.grabSide which side (to the right positive), p.grabbed whether the hand has closed on it. */
function reach(P, p) {
  const m = p.grabSide < 0 ? -1 : 1, s = m < 0 ? 'L' : 'R', h = 'hand' + s, k = p.grab; P = { ...P, chest: P.chest.clone().multiply(E(0, 0, -m * .14 * k)), head: P.head.clone().multiply(E(0, -m * .35 * k)) };
  P[h] = aim(P[h], { p: V(P.hip.x + m * .74, P.hip.y + .42, P.hip.z - .12), q: null, pole: V(m * .4, -1, .3), grip: p.grabbed ? FIST : FLAT, lift: .04 }, k); return P;
}
/** tricks.p says how far each part has gone. */
export function poser(tricks, bike) {
  const T = tricks, M = new THREE.Matrix4(), F = new THREE.Matrix4(); return (P, o) => {
    const p = T.p, t = o.t; if (!(p.wheel || p.nose || p.crouch || p.air || p.hands || p.feet || p.bars || p.finger || p.grab || p.sardana || p.castell || p.down || p.grind)) return P;
    P = { ...P, hip: P.hip.clone(), hips: P.hips.clone(), chest: P.chest.clone(), head: P.head.clone(), face: { ...P.face } }; const w = Math.max(p.wheel, p.nose), pit = p.pitch;
    if (w || pit) { P.hip.add(V(0, p.nose * .07 - p.wheel * .02, p.wheel * .07 + p.nose * .13)); P.hips.multiply(E(pit * .22)); P.chest.multiply(E(pit * .14 - p.nose * .1)); P.head.multiply(E(pit * -.52)); P.face.brow = Math.max(P.face.brow || 0, .5 * w); P.face.smile = Math.max(P.face.smile || 0, .8 * w); }
    if (p.crouch) { P.hip.add(V(0, -.09 * p.crouch, .13 * p.crouch)); P.chest.multiply(E(-.3 * p.crouch)); P.head.multiply(E(.24 * p.crouch)); }
    if (p.air || p.grind) { const a = Math.max(p.air, p.grind); P.hip.add(V(0, .085 * a, -.02 * a)); P.chest.multiply(E(-.1 * a)); P.face.smile = Math.max(P.face.smile || 0, .7 * a); const s = Math.sin(p.spin); if (p.air) { P.chest.multiply(E(0, -Math.sign(T.spinV || 0) * .3 * Math.min(1, Math.abs(T.spinV || 0) / 6), 0)); P.head.multiply(E(0, -Math.sign(T.spinV || 0) * .45 * Math.min(1, Math.abs(s) * 2), 0)); } }
    const up = P.hip.y; for (const [s, m] of sides) {
      const h = 'hand' + s, f = 'foot' + s;
      if (p.bars) P[h] = aim(P[h], { p: P[h].p.clone().add(V(m * .03, .2, .16)), q: P[h].q, grip: RELAX, lift: .05 }, Math.min(1, p.bars) * (p.barTurn ? 1 : .4));
      if (p.hands) P[h] = aim(P[h], { p: V(P.hip.x + m * .66, up + .86, P.hip.z - .2), q: turn(SIDE[s].d, SIDE[s].n, V(m * .7, 1, -.1), V(0, .1, -1)), pole: V(m * .8, -1, .2), grip: FLAT, lift: .1 }, p.hands);
      if (p.sardana) P[h] = aim(P[h], { p: V(P.hip.x + m * .5, up + .74, P.hip.z - .22), q: turn(SIDE[s].d, SIDE[s].n, V(m * .15, 1, -.1), V(0, .1, -1)), pole: V(m, -.7, .1), grip: FLAT, lift: .06 }, p.sardana);
      if (p.feet) P[f] = aim(P[f], { p: V(m * .5, .62, -.1), q: E(.35, -m * .5, -m * .5), pole: V(m * .8, .5, -1), toe: .2 }, p.feet);
      if (p.sardana && m > 0) P[f] = aim(P[f], { p: V(.42, .42, -.3), q: E(-.3, -.4, -.2), pole: V(.7, .4, -1), toe: .5 }, p.sardana);
    }
    if (p.finger) P = rude(P, p);
    if (p.grab) P = reach(P, p);
    if (p.castell) { const c = p.castell, y = 1.09, top = { ...P, hip: V(-T.bal * .05, y + .93, .4), hips: E(-.03, 0, T.bal * -.12), chest: E(-.03, 0, T.bal * .16), head: E(.05, 0, T.bal * .1), face: { ...P.face, smile: 1, brow: .6 } }; for (const [s, m] of sides) { top['foot' + s] = { ...flat(s, m * .075, y, .34, -m * .12), pole: V(m * .2, .1, -1) }; } const wave = Math.sin(t * 9) * .05; top.handR = { p: V(.17 + wave, y + 1.98, .34), q: turn(SIDE.R.d, SIDE.R.n, V(.05 + wave, 1, 0), V(0, 0, -1)), pole: V(.7, -.4, .1), grip: FLAT, lift: .16 }; top.handL = { p: V(-.68, y + 1.3 + T.bal * .3, .34), q: null, pole: V(-.3, -1, .3), grip: FLAT, lift: 0 }; P = mix(P, top, c); }
    if (p.down && bike.root) { const R = bike.root; M.compose(R.position, R.quaternion, ONE).invert(); F.compose(V(R.position.x, bike.y, R.position.z), E(0, -bike.yaw, 0), ONE); P = mix(P, carry(sat(t, T.side), M.multiply(F)), p.down); }
    return P;
  };
}
/** As soon as p.finger is above this the left hand is off the bar. */
export const LEAVES = .12;
/** The same through her own eyes: bare hands and sleeves are one mesh each (src/rider.js), so they are lifted as a pair; for the finger the left of them is put away, and src/play/salute.js brings up an arm of its own. */
export class Own {
  constructor(tricks, bike) {
    this.T = tricks; this.B = bike; this.now = new THREE.Matrix4(); this.base = new THREE.Matrix4(); this.lift = new THREE.Matrix4(); this.y = new THREE.Quaternion(); this.was = false; const pose = bike.pose.bind(bike); bike.pose = (...a) => { pose(...a); this.update(); };
  }
  update() {
    const B = this.B, p = this.T.p, own = B.hero?.own, on = own && (p.hands || p.bars || p.sardana || p.barTurn || p.castell || p.finger); if (!on) { if (this.was) { this.was = false; B.hands.matrixAutoUpdate = true; B.hands.position.set(0, 0, 0); B.hands.quaternion.identity(); B.hands.scale.setScalar(1); B.hands.updateMatrix(); B.hands.geometry.setDrawRange(0, Infinity); B.arms.leftOut(false); } return; }
    this.was = true; const u = Math.max(p.hands, p.sardana, p.castell * .9), b = p.barTurn ? 1 : p.bars * .3; this.now.multiplyMatrices(B.fork.matrix, B.head.matrix); const r = B.fork.rotation.y; B.fork.rotation.y = r + p.barTurn; B.fork.updateMatrix(); this.base.multiplyMatrices(B.fork.matrix, B.head.matrix); B.fork.rotation.y = r; B.fork.updateMatrix();
    this.lift.makeTranslation(0, u * .34 + b * .1, -u * .02 + b * .06); this.base.premultiply(this.lift); B.arms.turn.copy(this.base); B.hands.matrixAutoUpdate = false; B.hands.matrix.copy(this.now).invert().multiply(this.base); B.hands.matrixWorldNeedsUpdate = true;
    const g = B.hands.geometry, off = p.finger > LEAVES && g.index; g.setDrawRange(0, off ? g.index.count / 2 : Infinity); B.arms.leftOut(!!off);
  }
}
