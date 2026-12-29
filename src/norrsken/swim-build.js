import { Vector3, Quaternion } from 'three';
import { mixGrip, RELAX } from '../hero/body.js';

const clamp = x => Math.max(0, Math.min(1, x));
const bell = x => Math.exp(-x * x);
const roll = new Vector3(0, 0, 1);

function build(height, shoulder, waist, belly, hip, arm, leg, hair, lead) {
  return { height, shoulder, waist, belly, hip, arm, leg, hair, lead };
}

export const builds = {
  m12: build(1.026, 1.15, .89, 0, .98, 1.21, 1.1, 0, -1),
  roger: build(.986, 1.09, .99, .008, 1.02, 1.15, 1.12, 1.18, 1),
  sm3: build(1.045, 1.035, .88, 0, .95, 1.02, .98, .18, 1),
  m05: build(.964, 1.055, 1.055, .019, 1.04, 1.05, 1.01, .66, -1),
  m10: build(.987, 1.065, .91, 0, .97, 1.08, 1.045, .82, 1),
  bm6: build(1.015, 1.18, .97, .003, 1.03, 1.24, 1.16, 1, -1),
  rosie: build(.947, 1.015, .96, .004, 1.04, 1.055, 1.07, .02, -1),
  fp2: build(1.003, 1.07, .94, 0, 1, 1.11, 1.06, .06, 1),
  sf2: build(.943, .995, .9, 0, .97, .99, .98, 0, 1),
  bf1: build(.982, 1.065, .995, .006, 1.085, 1.1, 1.135, .045, -1),
  f12: build(.96, 1.045, .905, 0, 1.035, 1.025, 1.07, .025, 1),
  f02: build(.929, 1.055, 1.055, .016, 1.08, 1.11, 1.08, .05, -1),
};

/** Work in bind space. Cloth edges and their neighbours move together before the rider bends a joint. */
export function shape(points, build) {
  const { shoulder, waist, belly, hip, arm, leg } = build;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i), side = Math.sign(x), a = Math.abs(x);
    const torso = clamp((.33 - a) * 9) * clamp((y - .64) * 5);
    const chest = bell((y - 1.34) / .16) * clamp((1.49 - y) * 14);
    const middle = bell((y - 1.062) / .14), pelvis = bell((y - .84) / .158);
    const girth = ((shoulder - 1) * chest + (waist - 1) * middle + (hip - 1) * pelvis) * torso;
    const bicep = clamp((a - .155) * 11) * clamp((y - 1.01) * 8) * clamp((1.48 - y) * 9);
    const limb = clamp((y - .08) * 7) * clamp((.93 - y) * 6) * (leg - 1);
    const axis = .166 + (1.43 - y) * .8;
    const reach = (arm - 1) * bicep * (.65 + .44 * bell((y - 1.284) / .064));
    const width = x * (1 + girth) + (x - side * .09) * limb + (x - side * axis) * reach;
    const core = clamp(-z * 14) * torso;
    const pec = .011 * bell((y - 1.292) / .061) * bell((a - .075) / .065);
    const abs = .005 * bell((a - .039) / .027) * middle * (.65 + .35 * Math.cos((y - 1.126) * 104));
    const depth = z * (1 + girth * .61 + limb + reach) - core * (belly * middle + pec + abs);
    const lift = .014 * clamp((y - 1.26) * 5.2) * clamp((1.496 - y) * 23);
    points.setXYZ(i, width, y + lift, depth);
  }
}

export function rest(pose, speed, { lead, hip, shoulder }) {
  const still = clamp(1 - Math.abs(speed) / 1.6);
  const shift = lead * .033 * still;
  pose.hip.x += shift;
  pose.hips.multiply(new Quaternion().setFromAxisAngle(roll, shift * 1.25));
  pose.chest.multiply(new Quaternion().setFromAxisAngle(roll, shift * .94));
  for (const sign of [-1, 1]) {
    const hand = sign < 0 ? pose.handL : pose.handR;
    const foot = sign < 0 ? pose.footL : pose.footR;
    const weight = sign * lead;
    hand.p.x += sign * (.012 + .014 * still + (hip - 1) * .156 + (shoulder - 1) * .07) + shift * .59;
    hand.p.y += (.026 + weight * .017) * still;
    hand.p.z -= (.076 + weight * .031) * still;
    if (hand.grip) hand.grip = mixGrip(hand.grip, RELAX, .86 * still);
    foot.p.z += weight * .057 * still;
    hand.pole.x += sign * .011 * still;
    hand.pole.z += .05 * still;
  }
}
