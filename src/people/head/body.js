/** Head, trunk, arms and hands as functions of time, for the pose system of the game (src/people/pose.js). Names of movements and scores as in the film's acting.js. */
import { HOLD, GRIP, NB, solve } from '../pose.js';
import { clamp, mix, ease, bump, wander } from './time.js';
import { HAND_BONES, fingers } from './hands.js';
import { hasClip, clipArm, clipTrunk } from './clips.js';

/** Movements that come and go by themselves, u seconds after they began. nod: down is positive; tilt: towards the person's left shoulder; look: to the left; shrug: metres the shoulders rise. */
const ONCE = {
  nod: u => ({ nod: -.03 * bump(u / .26) + .15 * bump((u - .10) / .42) + .07 * bump((u - .52) / .40) + .025 * bump((u - .9) / .4), lean: .012 * bump(u / .9) }),
  smallNod: u => ({ nod: .075 * bump(u / .42) + .02 * bump((u - .4) / .4) }),
  slowNod: u => ({ nod: .15 * bump(u / .95) + .05 * bump((u - .85) / .8) }),
  no: u => ({ look: .11 * Math.sin(u * 11) * bump(u / 1.05), tilt: .02 * bump(u / 1.05) }),
  sigh: u => ({ shrug: .016 * bump(u / 1.0) - .008 * bump((u - .8) / 1.4), lean: -.04 * bump(u / 1.2), nod: .06 * bump((u - .6) / 1.3) }),
  start: u => ({ lean: -.06 * bump(u / .7), nod: -.08 * bump(u / .5), shrug: .012 * bump(u / .5) }),
  shrug: u => ({ shrug: .030 * bump(u / 1.0), tilt: .06 * bump(u / 1.15), nod: -.03 * bump(u / 1) }),
  chinUp: u => ({ nod: -.09 * bump(u / .55) }),
  chew: u => ({ nod: .02 * Math.sin(u * 14) * bump(u / 1.4) }),
};
/** Places the body goes to and stays at, until the next one. */
const STAY = {
  upright: { lean: .06 }, attentive: { lean: .12, nod: -.01, tilt: .02 }, leanIn: { lean: .24, nod: -.05 }, leanBack: { lean: -.07, nod: .03 }, slumped: { lean: .17, nod: .07, tilt: -.05, shrug: -.010 }, headTilt: { lean: .11, tilt: .11 }, askance: { lean: .13, tilt: .08, nod: .05, twist: .05 },
  overTheTable: { lean: .50, nod: -.02, tilt: .05 }, toTheLeft: { lean: .08, tilt: -.07, twist: -.10 }, toTheRight: { lean: .08, tilt: .07, twist: .10 }, headBack: { lean: -.05, nod: -.12 }, proud: { lean: .01, nod: -.07, shrug: .004 }, bow: { lean: .16, nod: .22 },
};
/** Names of the places a body stays at. */
export const POSTURES = Object.keys(STAY);
export const GESTURES = [...Object.keys(ONCE), ...POSTURES];
const NONE = { lean: 0, tilt: 0, nod: 0, twist: 0, look: 0, shrug: 0 };

/** The trunk and head at second t. score: [[second, name, how much (1), seconds (.7)], ...]. The head arrives before the trunk. */
export function gesture(score, t) {
  const out = { ...NONE }, add = { ...NONE };
  score.forEach(([at, name, k = 1, takes = .7], n) => {
    if (STAY[name]) {
      if (n && t <= at) return;
      for (const q in out) { const w = n ? ease((t - at) / (q === 'lean' || q === 'twist' ? takes * 1.35 : takes)) : 1; out[q] += ((STAY[name][q] ?? 0) * k - out[q]) * w; }
    } else if (ONCE[name]) { if (t > at) { const o = ONCE[name](t - at); for (const q in o) add[q] += o[q] * k; } } else throw new Error('head: no gesture ' + name);
  });
  for (const q in out) out[q] += add[q];
  return out;
}

const all = (a, b, more = .08) => [0, 1, 2, 3].map(i => [a + more * i, b + more * i]), FIST = [1.15, 1.45], OUT = [-.12, .02], SOFT = [.25, .35];
/** Arms: hand from the shoulder (x outwards, y up, z forwards, metres for a body of 1.75 m), n the palm, e the elbow, f the fingers, c the four fingers from the index on, `on` how high the wrist is over a table it rests on. Elbows stay near the body: nobody points with a stretched arm at a table. */
export const ARMS = {
  hang: { p: [.05, -.52, .06], n: [-1, 0, -.1], e: [.4, 0, -1], f: [0, -1, .1], c: all(.12, .22), own: 0 },
  desk: { on: .045, p: [-.09, -.27, .40], n: [.05, -1, 0], e: [.9, -.4, -.3], f: [-.6, .50, .75], c: all(.06, .16, .05) },
  foldLow: { on: .040, p: [-.115, -.275, .39], n: [-.2, -1, -.1], e: [.9, -.5, -.3], f: [-.9, .45, .35], c: all(.35, .45) },
  foldHigh: { on: .078, p: [-.095, -.245, .385], n: [-.1, -1, -.2], e: [.9, -.5, -.3], f: [-.9, .25, .30], c: all(.42, .55) },
  lap: { p: [-.06, -.42, .27], n: [0, -1, 0], e: [.8, -.2, -.6], f: [-.3, -.3, .9], c: all(.08, .16) },
  open: { p: [.03, -.19, .33], n: [-.35, .9, -.15], e: [.45, -1, -.35], f: [.1, .25, .9], c: [[-.08, .10], [-.02, .16], [.05, .22], [.10, .28]] },
  present: { p: [.13, -.15, .30], n: [-.45, .8, .25], e: [.55, -1, -.3], f: [.45, .30, .8], c: [[-.10, .06], [-.04, .12], [.03, .18], [.10, .26]] },
  point: { p: [-.01, -.10, .34], n: [-.85, -.45, .1], e: [.45, -1, -.35], f: [-.25, .55, .95], c: [[-.02, .06], FIST, FIST, FIST] },
  count: { p: [-.04, -.05, .27], n: [-.35, .15, -.9], e: [.35, -1, -.05], f: [-.10, .95, .15], c: [FIST, FIST, FIST, FIST] },
  pen: { on: .055, p: [-.11, -.24, .39], n: [-.6, -.7, .1], e: [.85, -.7, -.3], f: [-.4, .35, .85], c: [[.55, .70], [.65, .85], [.80, 1.0], [.90, 1.1]] },
  write: { on: .050, p: [-.12, -.285, .39], n: [-.7, -.6, .1], e: [.8, -.6, -.3], f: [-.4, .25, .8], c: [[.55, .70], [.65, .85], [.80, 1.0], [.90, 1.1]] },
  chin: { p: [-.15, .02, .20], n: [-.3, .5, -.8], e: [.35, -1, .45], f: [-.5, .8, .1], c: [[.35, .55], [.75, 1.0], [.90, 1.2], [1.0, 1.3]] },
  heart: { p: [-.125, -.135, .205], n: [.1, 0, -1], e: [.8, -.9, .2], f: [-.9, .45, -.25], c: all(.05, .15) },
  mug: { on: .070, p: [-.05, -.25, .39], n: [-1, 0, .1], e: [.5, -1, -.35], f: [-.2, .1, .9], c: all(.45, .80, .03) },
  sip: { p: [-.13, .055, .20], n: [-.6, .1, -.75], e: [.8, -1, .2], f: [-.6, .65, .2], c: all(.45, .80, .03) },
  phone: { p: [-.09, -.19, .30], n: [-.25, .55, -.8], e: [.55, -1, -.25], f: [-.45, .55, .7], c: all(.10, .30, .05) },
  shake: { p: [-.05, -.24, .43], n: [-1, 0, 0], e: [.4, -1, -.3], f: [-.05, .05, 1], c: all(.25, .35) },
  type: { on: .070, p: [-.09, -.245, .40], n: [0, -1, -.1], e: [.7, -.7, -.3], f: [-.35, .35, .9], c: all(.30, .45, .02) },
  crossedLow: { p: [-.150, -.225, .190], n: [.1, -.1, -1], e: [1, -.55, .1], f: [-1, .30, -.25], c: all(.15, .25) },
  crossedHigh: { p: [-.140, -.185, .245], n: [.1, -.1, -1], e: [1, -.55, .1], f: [-1, .25, -.45], c: all(.25, .30) },
};
/** Whole postures of both arms: [left, right]. */
export const BOTH = { folded: ['foldLow', 'foldHigh'], crossed: ['crossedLow', 'crossedHigh'], openHands: ['open', 'open'], rest: ['desk', 'desk'], hang: ['hang', 'hang'], typing: ['type', 'type'], writing: ['desk', 'write'] };
const KEYS = ['p', 'n', 'e', 'f'];

/** Movement inside a posture: beats on stressed words, a number counted, a pen that writes. */
function busy(arm, name, u, side, seed, beat, more) {
  const q = { ...arm, p: [...arm.p], f: [...arm.f], c: arm.c.map(v => [...v]) }, talk = name === 'open' || name === 'present' || name === 'point' || name === 'count';
  const drift = i => wander(seed * 5 + side * 17 + i, u, .45);
  if (name !== 'hang') for (let i = 0; i < 3; i++) q.p[i] += drift(i) * (talk ? .014 : .003);
  if (talk) { q.p[1] -= beat * .042; q.p[2] += beat * .026; q.c.forEach(v => { v[0] -= beat * .06; }); }
  if (name === 'open' || name === 'present') q.c.forEach((v, i) => { v[0] += .06 * drift(8 + i); v[1] += .08 * drift(12 + i); });
  if (name === 'write') { q.p[0] += .022 * Math.sin(u * 1.1) + .004 * Math.sin(u * 17); q.p[2] += .004 * Math.sin(u * 13 + 1); }
  if (name === 'type') q.c.forEach((v, i) => { v[0] += .22 * Math.max(0, wander(seed + i + side * 4, u, 5)); });
  if (name === 'pen') q.f[1] += .12 * Math.sin(u * 5) * Math.max(0, wander(seed, u, .5));
  if (name === 'shake') q.p[1] += .025 * Math.sin((u - .5) * 13) * Math.exp(-Math.max(0, u - .5) * 2.2) * clamp((u - .4) * 6);
  if (name === 'count') { const numbers = more?.numbers || [0, .9, 1.8]; numbers.forEach((s, i) => { if (i > 3) return; const w = ease((u - s) / .22); q.c[i] = [mix(q.c[i][0], OUT[0] + .03 * i, w), mix(q.c[i][1], OUT[1] + .04 * i, w)]; q.p[1] += .020 * bump((u - s) / .4); }); }
  return q;
}

/** Of several names the first that is there: ['tableCalm', 'folded'] plays the recording if its file is loaded. */
const known = name => Array.isArray(name) ? name.find(q => hasClip(q) || BOTH[q] || ARMS[q]) : name;

/** Both arms at second t. score: [[second, posture of BOTH or ARMS or a recording of clips.js, 'L', 'R' or both, { seconds, numbers, shift: [x, y, z] of a recording }], ...]. beat 0..1: a stressed word now. The hand travels in a bow, later than the head. -> [left, right] */
export function arms(score, t, { seed = 1, beat = 0 } = {}) {
  return ['L', 'R'].map((side, k) => {
    let now = null;
    score.forEach(([at, name, only, more = {}], n) => {
      if (only && only !== side && only !== 'both') return;
      const what = known(name), clip = hasClip(what), own = BOTH[what] ? BOTH[what][k] : what;
      if (!clip && !ARMS[own]) throw new Error('head: no arm ' + name);
      if (now && t <= at) return;
      const u = t - at - k * .04, goal = clip ? clipArm(own, k, u + (more.from || 0)) : busy(ARMS[own], own, u, k, seed, beat, more);
      if (clip && more.shift) goal.p = goal.p.map((v, i) => v + more.shift[i]);
      if (!now) { now = { ...goal, own: goal.own ?? 1, rests: goal.on ? 1 : 0, on: goal.on || 0 }; return; }
      const from = now, far = Math.hypot(...goal.p.map((v, i) => v - from.p[i])), x = clamp(u / (more.seconds ?? .38 + .9 * far)), w = ease(x), bow = Math.sin(Math.PI * w) * Math.min(.05, far * .22);
      const between = (a, b, s = w) => a.map((v, i) => mix(v, b[i], s));
      now = { ...Object.fromEntries(KEYS.map(q => [q, between(from[q], goal[q])])), c: from.c.map((v, i) => between(v, goal.c[i], ease(clamp(x * 1.25 - .04 * i)))), own: mix(from.own, goal.own ?? 1, w), rests: mix(from.rests, goal.on ? 1 : 0, w), on: goal.on ? mix(from.on || goal.on, goal.on, w) : from.on };
      now.p[0] += bow * .5; now.p[1] += bow;
    });
    return now || { ...ARMS.hang, own: 0, rests: 0, on: 0 };
  });
}

/** What trunk and head do in the recordings of an arms score, as differences to add; `k` how much. */
export function trunk(score, t, k = .6) {
  const out = { lean: 0, twist: 0, look: 0, nod: 0, tilt: 0 };
  score.forEach(([at, name, , more = {}], n) => {
    const what = known(name), w = ease((t - at) / .9), clip = hasClip(what) ? clipTrunk(what, t - at + (more.from || 0)) : null;
    if (t <= at) return;
    for (const q in out) out[q] += ((clip ? clamp(clip[q], -.16, .16) * k : 0) - out[q]) * w;
  });
  return out;
}

/** Wrist under the chin of this very head (matrix M after a first solve), in the space of the person. eyes: centres at rest. side 1 right, -1 left. */
export function atChin(M, eyes, side = 1, off = [.030, -.120, .030]) {
  const p = [(eyes[0][0] + eyes[1][0]) / 2 + side * off[0], eyes[0][1] - .112 + off[1], Math.min(eyes[0][2], eyes[1][2]) - off[2] + .02], o = 60;
  return [0, 1, 2].map(r => M[o + r * 4] * p[0] + M[o + r * 4 + 1] * p[1] + M[o + r * 4 + 2] * p[2] + M[o + r * 4 + 3]);
}

const RAISED = [6, 7, 8, 9, 10, 11, 12, 13, 22, 23, 24, 25, 26, 27];
/** Works out all bones of one person. body: { J, H, fing, eyes }, joints: from splitFingers(). pose: what perform() gives. out: Float32Array(HAND_BONES * 12). seat: height of the chair, 0 standing; table: height of the table hands rest on, 0 none. */
export function embody(body, joints, pose, out, { seat = 0, table = 0, seed = 1, t = 0, more = {} } = {}) {
  const [L, R] = pose.arms;
  for (const [side, a] of [['L', L], ['R', R]]) { HOLD['motion' + side] = a; const c = i => (a.c[0][i] + a.c[1][i] + a.c[2][i] + a.c[3][i]) / 4; GRIP['motion' + side] = [c(0), c(1)]; }
  const s = { ph: 0, v: 0, scale: 1, go: 0, t, seed, sway: 1, sit: seat || undefined, L: 'motionL', R: 'motionR', own: [L.own, R.own], look: pose.look, nod: pose.nod, tilt: pose.tilt, lean: pose.lean, twist: pose.twist, ...more };
  solve(body, s, out);
  const wrists = [L, R].map((a, k) => {
    const chin = body.eyes ? a.chin || 0 : 0, rests = table ? a.rests : 0;
    if (!table && !chin) return null;
    const h = k ? 13 : 9, j = body.J[h], o = h * 12, own = [0, 1, 2].map(r => out[o + r * 4] * j[0] + out[o + r * 4 + 1] * j[1] + out[o + r * 4 + 2] * j[2] + out[o + r * 4 + 3]), to = chin && atChin(out, body.eyes, k ? 1 : -1);
    own[1] = mix(own[1], table + a.on, rests);
    if (table && a.own > .5 && own[2] < -.24) own[1] = Math.max(own[1], table + .04);
    return to ? own.map((v, i) => mix(v, to[i], chin)) : own;
  });
  if (wrists[0] || wrists[1]) solve(body, { ...s, at: wrists }, out);
  if (pose.shrug) { for (const b of RAISED) out[b * 12 + 7] += pose.shrug; }
  if (out.length >= HAND_BONES * 12) fingers(out, joints, [L.c, R.c]);
  return out;
}
export { NB };
