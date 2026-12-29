import { Euler, Quaternion, Vector3 } from 'three';
import { gait } from '../play/gait.js';

export const duration = 5.85;
const ease = t => (t = Math.max(0, Math.min(1, t)), t * t * (3 - 2 * t));
const ramp = (a, b, t) => ease((t - a) / (b - a));

/** Time in seconds from opening the door. The wash and cloth shadow only run with the door shut. */
export function rinse(t, bikini) {
  const end = Math.min(t, duration - t);
  const door = ramp(0, .34, end) * ramp(1.24, .91, end);
  const travel = ramp(.13, 1.12, end);
  const steam = ramp(1.36, 2.48, t) * ramp(duration, 4.44, t);
  const water = ramp(1.32, 1.65, end);
  const shadow = ramp(1.24, 1.43, end);
  const lift = bikini ? ramp(1.36, 1.81, end) : 0;
  const hang = bikini ? ramp(1.98, 2.27, end) : 0;
  return { door, travel, steam, water, shadow, lift, hang, turn: ramp(4.09, 4.59, t) };
}

export function showerPose(t, cut, bikini) {
  const { lift, hang, shadow } = rinse(t, bikini);
  const end = Math.min(t, duration - t), walk = ramp(.1, .41, end) * ramp(1.14, .87, end);
  const p = gait({ t, cut, v: 1.37 * walk, cycle: t * 1.79, short: .64 });
  const wash = bikini ? ramp(2.14, 2.43, end) : shadow;
  const scrub = ramp(2.84, 3.14, t) * ramp(bikini ? 3.76 : 4.17, 3.53, t);
  const rock = Math.sin(7 * t), rub = Math.sin(16 * t);
  const lean = wash * (.18 + .09 * scrub + .034 * rock);
  p.chest.multiply(new Quaternion().setFromEuler(new Euler(-lean, -.36 * scrub, .1 * rock * wash)));
  p.head.multiply(new Quaternion().setFromEuler(new Euler(-lean * 1.8, .26 * wash * rock, -.14 * wash)));
  p.face.blink = Math.max(p.face.blink, wash);
  for (const s of [-1, 1]) {
    const hand = s < 0 ? p.handL : p.handR;
    const grip = new Vector3(s * (.137 + .037 * lift), 1.29 + .634 * lift, -.21 + .12 * lift);
    grip.lerp(new Vector3(s < 0 ? -.215 : .305, s < 0 ? 1.12 : 1.56, -.18), hang);
    const hair = new Vector3(.046 * rock + s * (.098 + .028 * rub), 1.685 + .05 * s * rub, -.21 + .045 * rock);
    const shoulder = s > 0 ? new Vector3(-.14 - .039 * rub, 1.4 + .045 * rock, -.207) : new Vector3(-.29, 1.025, -.33);
    grip.lerp(hair.lerp(shoulder, scrub), wash);
    hand.p.lerp(grip, shadow);
    hand.pole.lerp(new Vector3(s * .84, -.32 + .52 * lift - .19 * wash + .26 * s * rock, -.31), shadow);
    hand.lift = .17 * (lift * (1 - hang) + wash * (1 - scrub));
    if (s < 0) hand.p.lerp(new Vector3(-.165, 1.035, -.178), 1 - shadow);
  }
  return p;
}
