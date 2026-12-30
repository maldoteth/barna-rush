import * as THREE from 'three';
import { REST, RELAX, FIST, SIDE, mixGrip } from '../hero/body.js'; import { INDEX } from '../hero/rig.js'; import { blink } from '../hero/acts.js'; import { CASTS, QUIET, JUMP, LEAP } from './recorded.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), E = (x, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, S = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, R = n => REST[INDEX[n]], side = s => s === 'L' ? -1 : 1, G = 9.81, LR = ['L', 'R'];
/** Metres a second upwards when she leaves the ground, and seconds from the key to that. */
export const SPRING = 3.1, GATHER = .08;

const open = ({ w, d }) => { const s = atob(d), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); const a = Float32Array.from(new Int16Array(b.buffer), v => v / 8192); return { w, n: a.length / w, a }; };
/** The row at place i of a track, on a smooth curve through its rows. round: the track is a loop. */
function row(T, i, round) {
  const { w, n, a } = T, out = new Float32Array(w), j = Math.floor(i), t = i - j, at = k => (round ? ((k % n) + n) % n : clamp(k, 0, n - 1)) * w, p = at(j - 1), q = at(j), r = at(j + 1), s = at(j + 2), t2 = t * t, t3 = t2 * t, A = (-t3 + 2 * t2 - t) / 2, B = (3 * t3 - 5 * t2 + 2) / 2, C = (-3 * t3 + 4 * t2 + t) / 2, D = (t3 - t2) / 2;
  for (let k = 0; k < w; k++) out[k] = A * a[p + k] + B * a[q + k] + C * a[r + k] + D * a[s + k]; return out;
}
const opened = L => { const o = { ...L }; for (const k in L) if (L[k]?.d) o[k] = open(L[k]); return o; }, each = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));
const middle = T => { const m = new Float32Array(T.w); for (let i = 0; i < T.a.length; i++) m[i % T.w] += T.a[i] / T.n; return m; };
const casts = each(CASTS, C => each(C, L => { const o = opened(L); o.mean = middle(o.body); return o; })), quiet = opened(QUIET), jump = opened(JUMP), leap = opened(LEAP);

const mixFoot = (a, b, k) => { const o = { ground: k < .5 ? a.ground : b.ground, next: a.next ?? b.next, w: k < .5 ? a.w : b.w }; for (const n of ['x', 'y', 'z', 'lift', 'out', 'bend']) o[n] = lerp(a[n], b[n], k); return o; };
/** From a to b: k for body and feet, arms for the arms. */
function mixed(a, b, k, arms = k) { if (k <= 0 && arms <= 0) return a; const body = new Float32Array(24); for (let i = 0; i < 24; i++) body[i] = lerp(a.body[i], b.body[i], i < 12 ? k : arms); return { ...a, body, feet: { L: mixFoot(a.feet.L, b.feet.L, k), R: mixFoot(a.feet.R, b.feet.R, k) } }; }

/** Metres of a whole stride, left foot to left foot, at this speed. */
export const strideOf = v => { v = Math.abs(v); return v < 1.7 ? lerp(.74, 1.57, v / 1.7) : v < 3.4 ? lerp(1.57, 2.6, (v - 1.7) / 1.7) : lerp(2.6, 3.65, (v - 3.4) / 2.7); };
const mixture = (loops, v) => { const j = S(1.95, 3, v), r = S(3.4, 5.6, v); return [[loops.walk, 1 - j], [loops.jog, j * (1 - r)], [loops.run, j * r]].filter(q => q[1] > .001); }, sum = (M, f) => M.reduce((a, [L, w]) => a + f(L) * w, 0), cast = cut => casts[cut ? 'him' : 'her'];
/** The part of a stride for which a foot stands, at this speed. */
export const dutyOf = (v, cut) => sum(mixture(cast(cut), Math.abs(v)), L => L.duty);
/** Where the feet stand when she does. */
export const STANCE = { x: .1, z: -.12, out: .12 };
/** What a foot does at u of its own stride (0: it comes down). ground: does it stand? w: how far it is through standing or swinging; next: where it will come down, seen from where she is now. back: she walks backwards */
function step(M, s, u, stride, duty, k, back) {
  const m = side(s), long = stride * duty, ahead = sum(M, L => L.ahead / (L.stride * L.duty)) * long, x = m * lerp(STANCE.x, sum(M, L => -L.side), k), out = lerp(STANCE.out, sum(M, L => L.out), k), put = (z, o) => ({ x, y: 0, out, bend: 1, ...o, z: lerp(STANCE.z, z, k) });
  if (u < duty) { const w = u / duty; return put(-ahead + stride * u, { ground: true, w, lift: sum(M, L => row(L.stand, w * (L.stand.n - 1))[0]) * k }); }
  const w = (u - duty) / (1 - duty), q = [0, 0, 0, 0]; for (const [L, g] of M) { const r = row(L.swing, w * (L.swing.n - 1)); for (let i = 0; i < 4; i++) q[i] += r[i] * g; }
  return put(-ahead + stride * u - stride * q[2], { ground: false, w, x: x - m * q[0] * k, y: Math.max(0, q[1]) * k, lift: q[3] * k, bend: 1 - S(.02, .3, w) * .8, next: back ? lerp(STANCE.z, stride * duty - ahead, k) + w * (1 - duty) * stride : lerp(STANCE.z, -ahead, k) - (1 - w) * (1 - duty) * stride });
}
function going(M, c, v, t, back, short) {
  const k = S(.1, 1.1, v), stride = strideOf(v) * short, duty = sum(M, L => L.duty), body = new Float32Array(24), q = row(quiet.body, t * quiet.rate % quiet.body.n, true);
  for (const [L, w] of M) { const r = row(L.body, c * L.body.n, true), amp = Math.min(1.12, .25 + .75 * stride / L.stride); for (let i = 0; i < 24; i++) body[i] += (L.mean[i] + (r[i] - L.mean[i]) * amp) * w; }
  const late = sum(M, L => row(L.body, (c - .07) * L.body.n, true)[1]) - body[1]; for (let i = 0; i < 24; i++) body[i] = lerp(q[i], body[i], k); body[1] -= .04 * S(1.5, 2.3, v) * (1 - S(2.5, 3.3, v)); return { body, k, bag: late * k, feet: { L: step(M, 'L', c, stride, duty, k, back), R: step(M, 'R', (c + .5) % 1, stride, duty, k, back) } };
}

/** How far through the air she is, by the speed upwards: 0 she leaves the ground, 1 she comes down as high as she was. */
export const flight = vy => clamp((SPRING - vy) / (2 * SPRING), 0, 1);
/** A moment of a recorded jump, t seconds after its take-off, without the flight itself. other: seen in a mirror */
function moment(L, t, other) {
  const T = L.down - L.off, r = row(L.pose, (t + L.off) * L.rate), fly = t > 0 && t < T ? G / 2 * t * (T - t) : 0, body = new Float32Array(24), m = other ? -1 : 1, foot = (i, s) => ({ x: r[i] * m, y: r[i + 1] - fly, z: r[i + 2], lift: r[i + 3], out: r[i + 4], bend: .5, ground: false, w: 0 }), l = foot(24), g = foot(29);
  for (let i = 0; i < 24; i++) body[i] = r[i]; body[1] -= fly; if (other) { for (const i of [4, 5, 7, 8, 10, 11]) body[i] *= -1; for (let i = 0; i < 6; i++) { const f = i % 3 ? 1 : -1; body[12 + i] = r[18 + i] * f; body[18 + i] = r[12 + i] * f; } }
  return { body, feet: other ? { L: g, R: l } : { L: l, R: g } };
}
const placed = (D, k) => { for (const s of LR) { const f = D.feet[s]; f.x = lerp(f.x, side(s) * STANCE.x, k); f.z = lerp(f.z, STANCE.z, k); f.out = lerp(f.out, STANCE.out, k); } return D; };
/** From standing: down with the arms back, up with the arms, and give when she is back. */
function spring(D, { dip, air, vy, land, hit, fell }) {
  const T = jump.down - jump.off; if (dip) return mixed(D, { body: moment(jump, -.3).body, feet: D.feet }, .4 * S(0, GATHER, dip), .48 * S(0, GATHER, dip));
  if (air) {
    const p = flight(vy); if (fell) return mixed(D, placed(moment(jump, p * T), S(.5, 1, p)), S(0, .22, air)); const high = (vy + G * air) * air - G / 2 * air * air, X = placed(moment(jump, p * T), 1 - S(.12, .38, p) * (1 - S(.55, 1, p))), free = S(.04, .18, air);
    const down = moment(jump, -.3), up = S(0, .14, air), arms = moment(jump, lerp(-.3, T, p ** .78));
    for (let i = 0; i < 12; i++) X.body[i] = lerp(lerp(D.body[i], down.body[i], .4), X.body[i], up);
    for (let i = 12; i < 24; i++) X.body[i] = lerp(lerp(D.body[i], down.body[i], .48), arms.body[i], S(0, .2, air));
    for (const s of LR) { const f = X.feet[s]; f.y = lerp(-high, f.y, free); f.lift = lerp(clamp(high / .16, 0, 1), f.lift, free); f.bend = lerp(1, f.bend, free); f.ground = air < .04; } return X;
  }
  const X = placed(moment(jump, T + land * 1.15), 1), deep = clamp(hit / SPRING, .3, 1.35); for (const s of LR) Object.assign(X.feet[s], { y: 0, ground: true, bend: 1, lift: X.feet[s].lift * (1 - S(0, .06, land)) }); X.body[1] = lerp(D.body[1], X.body[1], deep); return mixed(D, X, 1 - S(.3, .75, land), 1 - S(.35, .8, land));
}
/** Out of the run: off one leg, onto the other. off: the foot she leaves the ground with */
function bound(D, { dip, air, vy, land, hit, off, fell }) {
  if (dip) { const o = { ...D, body: D.body.slice() }; o.body[1] -= .045 * S(0, GATHER, dip); o.body[6] -= .06 * S(0, GATHER, dip); return o; }
  if (air) {
    const p = flight(vy), T = leap.down - leap.off, k = S(0, fell ? .25 : .18, air) * (1 - S(.68, 1, p));
    const X = mixed(D, moment(leap, p * T, off === 'L'), k, k * .75);
    for (const s of LR) X.feet[s].ground = false;
    return X;
  }
  const o = { ...D, body: D.body.slice() }, give = S(0, .07, land) * (1 - S(.1, .42, land)) * clamp(hit / SPRING, 0, 1.6); o.body[1] -= .085 * give; o.body[6] -= .1 * give; o.body[3] -= .05 * give; return o;
}

/** The draft for a moment. t: seconds; cycle: strides gone so far; v: metres a second (< 0 backwards); cut: 'm' for the broader of the two bodies (src/together/people.js); short: how much shorter her steps are than on even ground, 1 not at all;
 *  dip: seconds since the key for a jump, still on the ground; air, vy: seconds off the ground, metres a second upwards; fell: she did not jump; off: the foot she jumped with; land, hit: seconds since she came down, and how hard */
export function draft({ t = 0, cycle = 0, v = 0, cut = '', short = 1, dip = 0, air = 0, vy = 0, fell = false, off = null, land = 9, hit = 0 } = {}) {
  const a = Math.abs(v), D = going(mixture(cast(cut), a), ((cycle % 1) + 1) % 1, a, t, v < 0, short), o = { dip, air, vy, land, hit, off, fell }, run = S(1.2, 2.8, a); D.air = air; D.vy = vy; D.a = a; D.t = t; D.cut = cut; if (!dip && !air && land > .8) return D;
  const d = run >= 1 ? bound(D, o) : run <= 0 ? spring(D, o) : mixed(spring(D, o), bound(D, o), run); return { ...D, body: d.body, feet: d.feet };
}
const MID = R('thighL').clone().setX(0), HIP = R('hips').clone().sub(MID), turned = (a, i, k = 1) => { const x = a[i] * k, y = a[i + 1] * k, z = a[i + 2] * k, l = Math.hypot(x, y, z); return l < 1e-6 ? new THREE.Quaternion() : new THREE.Quaternion().setFromAxisAngle(V(x / l, y / l, z / l), l); };
const TOES = .95, TIP = .07, BALL = V(0, -.096, -.111), HEEL = V(0, -.096, .069);
/** An ankle over a sole whose ball stands at (x, y, z). lift > 0 raises the heel, < 0 the toes; out turns the foot outwards; slope: how steeply the ground rises ahead, radians; bend 0..1: how much the toes stay flat */
export function plant(s, { x, y, z, lift = 0, out = 0, slope = 0, bend = 1 }) {
  const m = side(s), q = E(slope - lift, -m * out), flat = E(slope, -m * out), p = V(x, y + Math.max(0, lift - TOES) * TIP * bend, z); if (lift < 0) p.add(HEEL.clone().sub(BALL).applyQuaternion(flat)).sub(HEEL.clone().applyQuaternion(q)); else p.sub(BALL.clone().applyQuaternion(q)); return { p, q, toe: clamp(lift, 0, TOES) * bend, pole: V(m * (.06 + out * .5), 0, -1) };
}
const LONG = (SIDE.L.lt + SIDE.L.ls) * .9935, TIPTOE = 1.25;
/** A foot behind her stays on its ball and raises the heel as far as the stretched leg needs, instead of pulling the hips down; one that swings forwards goes no further than the leg is long. */
function rolled(s, f, joint) {
  const q = plant(s, f), far = q.p.distanceTo(joint);
  if (far <= LONG) return q;
  if (!f.ground) { q.p.lerp(joint, 1 - LONG / far); return q; }
  const behind = S(-.04, .18, f.z - joint.z);
  if (!behind || f.lift >= TIPTOE) return q;
  let a = Math.max(0, f.lift), b = TIPTOE;
  for (let i = 0; i < 9; i++) {
    const lift = (a + b) / 2;
    if (plant(s, { ...f, lift }).p.distanceTo(joint) > LONG) a = lift;
    else b = lift;
  }
  return plant(s, { ...f, lift: lerp(f.lift, b, behind) });
}
/** The pose of a draft. turn -1..1 to the right; puff 0..1 out of breath; push: how fast she gains speed, bend: how fast she turns to the right, both in metres a second each second */
export function finish(D, { actor, attention: target, cycle = 0, spin = 0, turn = 0, puff = 0, push = 0, bend = 0 } = {}) {
  const { t, a, body: B, cut } = D, fast = S(3.4, 6, a), still = 1 - D.k, P = {}, air = D.air ? .3 : 1, breath = Math.sin(t * (1.5 + puff * 4.2)), sway = still * Math.sin(t * .37 + Math.sin(t * .13) * 2) * .02;
  const lean = E(-clamp(push / G * .43, -.2, .27) * air, 0, -clamp(bend / G * .5, -.3, .3) * air); P.hips = lean.clone().multiply(turned(B, 3)); P.chest = lean.clone().multiply(E(-.1 * puff * still + breath * (.006 + .028 * puff), -turn * .1, 0)).multiply(turned(B, 6)); P.head = lean.clone().slerp(new THREE.Quaternion(), .75).multiply(E(-.02 - .05 * puff * still, -turn * .3, 0)).multiply(turned(B, 9, .7));
  // Keep the recorded foot contacts. Shoulders follow the planted leg with a
  // slight delay and the eyes lead the chin into a turn.
  const lead = actor === 0 || actor === 1, j = actor === 1;
  let glide = 0, glance = 0, settle = 0, focus = 0, lookDown = 0, blinkLead = 0;
  if (lead) {
    const phase = cycle * 2 * Math.PI, drive = air * D.k;
    const roll = Math.sin(phase) * drive, follow = Math.sin(phase - .38) * drive;
    const steer = clamp(spin / 3, -1, 1), time = t * (j ? .88 : .71) + (j ? 2 : 0);
    settle = Math.sin(time + .34 * Math.sin(time * .57)) * still;
    // The eyes find a point, then the chin turns part-way. A short hold
    // separates the two glances so neither character scans like a pendulum.
    const period = j ? 8.19 : 9.41, moment = (t + (j ? .63 : .05)) % period;
    const glanceAt = (start,end,delay) =>
      S(start+delay,start+delay+.09+delay,moment)*(1-S(end+delay,end+delay+.13+delay,moment));
    const search = idle => (.195*glanceAt(2.08,3.23,idle)-.129*glanceAt(5.41,6.17,idle))*(j ? -1 : 1);
    const attention = (.33+.67*still)*(1-.9*fast)*(1-.75*Math.abs(steer))*air;
    focus = search(.126)*attention;
    glance = (search(0)-focus*.55)*attention + .009*Math.sin(time*3.1);
    lookDown = .085*glanceAt(5.44,6.12,0)*attention;
    blinkLead = .72*glanceAt(2.026,2.117,0)*attention;
    if (target) {
      // Pitch and yaw are in the local skeleton. Positive gaze is right,
      // positive skeleton yaw turns left. Keep the planted feet unchanged.
      focus = focus*(1-target.weight) + target.head/.55;
      glance = glance*(1-target.weight) + clamp(target.eyes-target.head,-.36,.36);
      lookDown = lookDown*(1-target.weight) - target.lift;
      blinkLead *= 1-target.weight;
    }
    glide = (j ? .009 : .006) * roll + settle * .011;
    P.hips.multiply(E(0, roll * .027, -.019 * settle - .016 * roll));
    P.chest.multiply(E(-.012 * fast, follow * (j ? -.039 : -.055) - steer * .045, .023 * settle + .021 * follow));
    P.head.multiply(E(.042 + .011 * breath + .01 * Math.cos(2 * phase) * drive,
      -focus * .55 - .085 * steer, (j ? .025 : -.013) * still - .016 * follow));
  }
  P.hip = V(B[0] + sway + glide, B[1] - Math.abs(sway) * .1, B[2]).applyQuaternion(new THREE.Quaternion().slerp(lean, .42)).add(HIP.clone().applyQuaternion(P.hips));
  const between = P.hips.clone().slerp(P.chest, .5), chest = R('spine').clone().sub(R('hips')).applyQuaternion(P.hips).add(R('chest').clone().sub(R('spine')).applyQuaternion(between)).add(P.hip), back = V(0, 0, 1).applyQuaternion(P.chest), wide = .02 + (cut ? .05 : 0) + (lead ? .009 * breath * still : 0), grip = mixGrip(RELAX, FIST, lerp(lead ? .16 + .045 * settle : .12, lead ? .56 : .42, S(2, 4, a)));
  for (const s of LR) {
    const H = SIDE[s], m = side(s), i = s === 'L' ? 12 : 18, at = R('arm' + s).clone().sub(R('chest')).applyQuaternion(P.chest).add(chest), up = V(B[i] + m * wide, B[i + 1], B[i + 2]).normalize().applyQuaternion(P.chest).multiplyScalar(H.la), fore = V(B[i + 3] + m * wide * .6, B[i + 4], B[i + 5]).normalize().applyQuaternion(P.chest).multiplyScalar(H.lf);
    if (lead) {
      // Retain both bone lengths. On a stop the forearm rests a little in
      // front of the hip, with the free shoulder lower than the loaded one.
      const wave = cycle*Math.PI*2;
      const travel = (1-still)*(1-.72*fast)*air;
      const load = m*settle*(j ? .047 : .034);
      const swing = m*Math.sin(wave-.31)*travel;
      const lag = m*Math.sin(wave-.72)*travel;
      at.y += .005*still*breath + .003*swing - load*.14;
      up.applyQuaternion(E(-.062*still+.035*swing,0,m*.026*still));
      fore.applyQuaternion(E(.165*still+.046*lag+load,0,m*.04*still));
    }
    const elbow = at.clone().add(up), hand = elbow.clone().add(fore);
    P['hand' + s] = { p: hand, q: null, pole: elbow.sub(at.lerp(hand, .5)).addScaledVector(back, .02), grip, lift: Math.max(0, breath) * .07 * puff }; P['foot' + s] = rolled(s, D.feet[s], R('thigh' + s).clone().sub(R('hips')).applyQuaternion(P.hips).add(P.hip)); }
  P.face = { blink: Math.max(.02, blink(t)), smile: lerp(.24, .05, fast), brow: 0, squint: .12 + .2 * fast, open: clamp(puff * (.7 + .3 * breath) + fast * .3, 0, .8), look: [turn * .2, 0] };
  if (lead) {
    const eyes = clamp(turn * .21 + spin * .039, -.38, .38);
    P.face.look = [eyes + glance, .024 + .012 * Math.sin(t * .93) - lookDown];
    P.face.blink = Math.max(P.face.blink,blinkLead);
    P.face.blinkR = Math.max(.02,blink(t-.011),blinkLead*.96);
    P.face.crook = (j ? -.095 : .12)*still + .018*breath;
    P.face.smile = lerp((j ? .29 : .17) + .075 * settle, .045, Math.max(fast, puff));
    P.face.brow = .04 + .085 * Math.max(0, settle) + .04 * Math.abs(eyes);
    P.face.squint = .065 + .18 * fast + .05 * puff;
    if (target) {
      const greet = target.greet;
      P.face.focus = target.focus || 0;
      P.face.brow += .16*greet;
      P.face.smile += (j ? .235 : .18)*greet;
      P.face.squint += .06*greet;
      P.face.look[1] -= .018*target.weight;
      P.head.multiply(E(-.032*greet,0,(j ? .021 : -.016)*greet));
    }
    // The tips carry the previous shoulder swing and vertical footfall.
    // Use stride phase so a replay and a slow frame settle at the same pose.
    const tip = cycle*2*Math.PI-.83, travel = D.k*air;
    const length = j ? 1 : .24;
    P.face.locks = [
      length*(.0047*Math.sin(tip)*travel - .006*clamp(spin/3,-1,1) - .009*focus),
      length*(.0028*Math.sin(tip*2-.42)*travel+clamp(.19*D.bag,-.006,.006)),
      length*clamp(.00085*push + .004*fast,-.008,.009),
    ];
  }
  const drop = D.air ? S(0, .1, D.air) * clamp(-D.vy * .006, -.012, .018) : 0; P.bag = { y: clamp(D.bag * .5 + drop, -.018, .022), tilt: clamp(D.bag * 1.6 + drop * 2, -.06, .06) }; return P;
}
/** Both at once, for whoever stands on even ground: a pose for solve(). */
export const gait = (o = {}) => finish(draft(o), o);
