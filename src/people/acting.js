// Acting: named faces, gestures and arms as plain functions of time. They work on every face of tools/people/cast (src/people/face.js) and know nothing of the film or of the interview.
//   const mood = [[0, 'reading'], [2.4, 'oneBrow'], [3.8, 'heldSmile', .8, .5]], moves = [[2.5, 'leanIn'], [5, 'nod']];
//   const a = act(mood, moves, t);  ana.set(a.face, true);  ana.pose({ ...a.body, R: 'think' });  ana.look(point);  ana.apply();
import { HOLD, GRIP } from './pose.js';
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ease = x => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
/** A bump that starts, is there and goes: 0 before 0 and after 1. */
const bump = u => u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2;

/** What a face can say. The fields are those of Face.set(); brow and smile may be [left, right] of the person, for no feeling sits evenly on a face. Whatever is not named is at rest. */
export const MOODS = {
  rest: { brow: .04 }, reading: { brow: [.26, .34], squint: .16, press: .08, lids: .1 }, listening: { brow: [.22, .16], smile: [.10, .05] },
  oneBrow: { brow: [-.06, 1.7], squint: .24, smile: [-.04, .16], press: .05 }, doubt: { brow: [.02, .75], frown: .22, squint: .35, press: .22, smile: [-.18, .04] },
  heldSmile: { smile: [.30, .47], press: .95, squint: .42, brow: [.10, .34] }, smile: { smile: [.55, .68], squint: .22, brow: .18 }, delight: { smile: [.95, 1.05], squint: .42, brow: [.45, .55], jaw: .10 },
  givesUp: { smile: [.72, .92], squint: .38, brow: [.30, .48], press: .05 }, thinking: { brow: [.05, .38], frown: .18, press: .18, smile: [.0, .10], round: .10 },
  longing: { brow: [.30, .22], sad: .85, smile: [.02, .08], jaw: .04, lids: .08 }, loss: { brow: [.80, .70], sad: .55, open: .35, jaw: .10 }, crime: { brow: [.15, .75], open: .55, press: .30, smile: -.08 },
  tired: { brow: .10, lids: .26, smile: [.12, .06] }, didYouSee: { brow: [.85, .62], open: .35, press: .22, smile: [.02, .12] }, noComment: { brow: [.0, .90], press: .45, squint: .20, smile: [.02, .14], lids: .12 },
};
const KEYS = ['jaw', 'wide', 'round', 'press', 'sad', 'frown', 'squint', 'open', 'lids'], PAIRS = ['smile', 'brow'], two = v => Array.isArray(v) ? v : [v ?? 0, v ?? 0];
/** The face at second t. score: [[second, name, how much (1), seconds it takes (.32)], ...]. One side of the face is a little ahead of the other. */
export function mood(score, t) {
  const out = { ...Object.fromEntries(KEYS.map(k => [k, 0])), smile: [0, 0], brow: [0, 0] };
  score.forEach(([a, name, k = 1, d = .32], i) => { const M = MOODS[name]; if (!M) throw new Error('acting: no mood ' + name); if (i && t <= a) return; const w = i ? ease((t - a) / d) : 1, late = i ? ease((t - a - .05) / d) : 1;
    for (const q of KEYS) out[q] += ((M[q] ?? 0) * k - out[q]) * w; for (const q of PAIRS) { const to = two(M[q]); out[q] = [out[q][0] + (to[0] * k - out[q][0]) * late, out[q][1] + (to[1] * k - out[q][1]) * w]; } });
  return out;
}

/** Movements that come and go by themselves, u seconds after they began: what they add to lean, tilt, nod, twist and shoulders. */
const once = { nod: u => ({ nod: .20 * bump(u / .42) + .07 * bump((u - .40) / .36) }), smallNod: u => ({ nod: .10 * bump(u / .36) }), no: u => ({ look: .10 * Math.sin(u * 13) * bump(u / .9) }), sigh: u => ({ lean: -.05 * bump(u / 1.3), nod: .06 * bump((u - .35) / 1.1) }), start: u => ({ lean: -.05 * bump(u / .5), nod: -.07 * bump(u / .4) }), chew: u => ({ nod: .02 * Math.sin(u * 14) * bump(u / 1.4) }) };
/** Places the body goes to and stays at, until the next one. */
const stay = { upright: { lean: .06 }, leanIn: { lean: .26, nod: -.05 }, leanBack: { lean: -.07, nod: .04 }, headTilt: { lean: .10, tilt: .10 }, askance: { lean: .15, tilt: .085, nod: .05, twist: .04 }, overTheTable: { lean: .56, nod: -.02, tilt: .05 }, toTheLeft: { lean: .08, tilt: -.07, twist: -.10 }, toTheRight: { lean: .08, tilt: .07, twist: .10 } };
export const GESTURES = [...Object.keys(once), ...Object.keys(stay)];
/** The body at second t. score: [[second, name, how much (1), seconds (.55)], ...]. */
export function gesture(score, t) {
  const out = { lean: 0, tilt: 0, nod: 0, twist: 0, look: 0 }, add = { ...out }; score.forEach(([a, name, k = 1, d = .55], i) => {
    if (stay[name]) { if (i && t <= a) return; const w = i ? ease((t - a) / d) : 1; for (const q in out) out[q] += ((stay[name][q] ?? 0) * k - out[q]) * w; }
    else if (once[name]) { if (t > a) { const o = once[name](t - a); for (const q in o) add[q] += o[q] * k; } } else throw new Error('acting: no gesture ' + name); });
  for (const q in out) out[q] += add[q]; return out;
}
/** 0 to 1: how far the lids are shut. A blink closes in .06 s and opens slower. */
export const blinks = (times, t) => { let m = 0; for (const b of times) { const d = t - b; if (d > 0 && d < .25) m = Math.max(m, d < .06 ? d / .06 : d < .09 ? 1 : 1 - (d - .09) / .16); } return m; };
/** Face and body in one: { face: for Face.set(), body: for Face.pose() }. lids are heavy lids, part of the blink. */
export function act(moods, gestures, t, blink = []) { const { lids, ...face } = mood(moods, t), body = gesture(gestures, t); face.blink = Math.max(lids, blinks(blink, t)); return { face, body }; }

/** Arms for people at a table, as in HOLD of src/people/pose.js: hand from the shoulder (x outwards, y up, z forwards, metres for a body of 1.72 m), palm, elbow, fingers, grip. Importing this file adds them to HOLD and GRIP under 'act_' + name. */
export const ARMS = {
  think: { p: [-.15, .02, .2], n: [-.3, .5, -.8], e: [.5, -1, .3], f: [-.5, .8, .1], g: [.6, .9] }, prop: { p: [-.17, .00, .22], n: [-.15, .45, -.88], e: [.15, -1, .55], f: [-.35, .85, -.1], g: [.85, 1.15] },
  pen: { p: [-.12, -.25, .36], n: [-.55, -.7, .1], e: [.85, -.7, -.3], f: [-.35, -.25, .85], g: [.55, .8] }, crossed: { p: [-.24, -.245, .33], n: [0, -1, 0], e: [1, -.3, -.2], f: [-1, -.03, .22], g: [.05, .10] },
  open: { p: [.06, -.21, .36], n: [-.3, .9, .1], e: [.5, -1, -.3], f: [.25, .2, .9], g: [-.1, .05] }, stamp: { p: [-.10, -.20, .46], n: [-.25, -.95, -.15], e: [.9, .1, -.4], f: [-.1, -.8, .6], g: [.75, .55] },
};
for (const [k, h] of Object.entries(ARMS)) { HOLD['act_' + k] = h; GRIP['act_' + k] = h.g; }
/** Where the wrist belongs so that the hand holds up the chin of this very face, whatever head and body do: in the space of the person, for `at` of solve(). Call after pose(). side: 1 the right hand, -1 the left; off: [towards that side, up, forwards]. */
export function atChin(face, side = 1, off = [.030, -.116, .045]) {
  const eyes = face.d.b.eyes, x = (eyes[0][0] + eyes[1][0]) / 2, y = eyes[0][1] - .112, z = Math.min(eyes[0][2], eyes[1][2]) - .012, m = face.M, o = 60, at = r => m[o + r * 4] * (x + side * off[0]) + m[o + r * 4 + 1] * (y + off[1]) + m[o + r * 4 + 2] * (z - off[2]) + m[o + r * 4 + 3];
  return [at(0), at(1), at(2)];
}
