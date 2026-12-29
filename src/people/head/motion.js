/** The face that lives: one score in, everything that moves at second t out. No renderer, no film, no game: the same second always gives the same picture.
 *   const ana = actor({ seed: 3, eyes: body.eyes, places: { you: { at: [0, 1.2, -1.5], face: true } }, mood: [[0, 'listening'], [2, 'smile']], do: [[0, 'attentive']], look: [[0, 'you']], arms: [[0, 'folded']], say: [{ at: 1, text: 'Tell me more.' }] });
 *   const now = ana.at(t);  embody(body, joints, now.pose, M, { seat });  const { face, eyes } = ana.see(now, M);
 * Bones M: src/people/head/body.js. face: weights of the 53 shapes. eyes: [{ yaw, pitch } left, right] to turn the balls by. */
import { fit, still } from './shapes.js';
import { mood, alive, laughter } from './moods.js';
import { speech, speak } from './speech.js';
import { attend, blinks, gazeFrom, lidsFollow } from './gaze.js';
import { gesture, arms, trunk } from './body.js';
import { clamp, wander, ease, bump, chance } from './time.js';
import { join } from './react.js';
export { join, later, react, verdict, listen, exchange, DO, TONES, KINDS } from './react.js';
export { MOODS } from './moods.js';
export { addClips, clipNames } from './clips.js';
export { embody, ARMS, BOTH, GESTURES, POSTURES } from './body.js';
export { splitFingers, HAND_BONES } from './hands.js';
export { fit, SHAPES } from './shapes.js';
export { speech, speak } from './speech.js';

const BREATHS = .27;
/** Whoever thinks before speaking looks aside at the start of a long line and comes back for its main word. */
function wandering(plans, seed) {
  const out = [];
  plans.forEach((p, n) => {
    if (p.quiet || p.plan.seconds < 2.2) return;
    const own = p.seed ?? seed + n;
    p.plan.phrases.forEach((q, i) => {
      if (q.to - q.from < 1.1 || chance(own, 60 + i) > (i ? .5 : .75)) return;
      const from = p.at + q.from + (i ? -.12 : .05), back = Math.min(p.at + q.main.from - .15, from + .5 + .6 * chance(own, 80 + i));
      if (back - from > .35) out.push([from, 'away'], [back, null]);
    });
  });
  return out;
}

/** score: { seed, eyes: centres of both balls at rest, seat eyes `from` (where the eyes are while sitting, else eyes), places, mood, do, look, arms, laugh: [[second, seconds]], say: [{ at, text, lang, seconds, loud, energy, quiet }], blink: [seconds], wanders: false to keep the eyes where the score says, visemes: true for a head that has them, gaps: of this head for fit() } */
export function actor(score) {
  const { seed = 1, eyes, places = {} } = score, from = score.from || eyes[0].map((v, k) => (v + eyes[1][k]) / 2);
  const s = join({ mood: [[-9, 'rest']], do: [[-9, 'upright']], look: [[-9, places.you ? 'you' : [from[0], from[1], from[2] - 1.5]]], arms: [[-9, 'rest']], laugh: [], say: [], blink: [] }, score);
  const plans = s.say.map((q, i) => ({ ...q, plan: speech(q.text, { ...q, seed: q.seed ?? seed + i }) })), look = s.look.filter(q => places[q[1]] || Array.isArray(q[1]) || q[1] === 'away' || q[1] === 'thinking');
  if (score.wanders !== false) {
    const own = [], after = t => look.findLast(q => q[0] <= t)?.[1];
    for (const [t, where] of wandering(plans, seed)) if (!look.some(q => q[0] > t - .4 && q[0] < t + .6)) own.push([t, where ?? after(t)]);
    look.push(...own);
    look.sort((a, b) => a[0] - b[0]);
  }
  const thoughts = plans.filter(p => !p.quiet).flatMap(p => p.plan.phrases.filter((q, i) => i && chance(p.seed ?? seed, i) < .6).map(q => p.at + q.from - .12)), moments = apart([...s.blink, ...attend(look, places, from, 0, seed).turns, ...thoughts], 1.9);

  function at(t) {
    const face = alive(mood(s.mood, t, seed), t, seed), body = gesture(s.do, t), more = trunk(s.arms, t), gone = attend(look, places, from, t, seed);
    let talk = 0, tongue = 0, lips = 0, nod = 0, turn = 0, tilt = 0, beat = 0;
    for (const p of plans) {
      const m = speak(p.plan, t - p.at, { ...p, visemes: score.visemes });
      if (!m.talk && !Object.keys(m.face).length) continue;
      const k = p.quiet ? .5 : 1, over = m.talk * k;
      for (const side of ['_L', '_R']) for (const [name, less] of [['mouthPress', 1], ['mouthDimple', .5], ['mouthSmile', .45], ['mouthFrown', .4], ['mouthUpperUp', .5], ['mouthStretch', .6]]) face[name + side] *= 1 - less * over;
      for (const name of ['mouthShrugLower', 'mouthShrugUpper', 'mouthRollLower', 'mouthRollUpper', 'mouthPucker', 'mouthLeft', 'mouthRight', 'jawOpen']) face[name] *= 1 - .85 * over;
      for (const name in m.face) face[name] = (face[name] || 0) + m.face[name];
      talk = Math.max(talk, m.talk); tongue = m.tongue; lips = Math.max(lips, m.shut); nod += m.nod * k; turn += m.turn * k; tilt += m.tilt * k;
      if (!p.quiet) for (const w of p.plan.words) if (w.accent > .3) beat = Math.max(beat, w.accent * bump((t - p.at - w.from + .06) / .44));
    }
    let shake = 0, back = 0;
    for (const [a, seconds] of s.laugh) { const h = laughter(t - a, seconds); shake += h.shake; back += h.back; if (h.open) { const quiet = 1 - .7 * talk; face.jawOpen = face.jawOpen * (1 - .85 * h.open) + .27 * h.jaw * quiet; for (const side of ['_L', '_R']) face['mouthPress' + side] *= 1 - h.open; } else face.jawOpen += .12 * h.jaw; }
    const air = Math.sin(2 * Math.PI * BREATHS * t + seed) + .35 * wander(seed + 77, t, .3), shut = blinks(seed, t, moments, 1.15);
    face.eyeBlink_L = Math.max(face.eyeBlink_L, shut); face.eyeBlink_R = Math.max(face.eyeBlink_R, clamp(shut * 1.02 - .01));
    if (shut > .3) for (const side of ['_L', '_R']) face['browDown' + side] += .06 * shut;
    face.noseSneer_L += .03 * Math.max(0, air) * (1 - talk); face.noseSneer_R += .03 * Math.max(0, air) * (1 - talk);
    const idle = 1 - .5 * talk, sway = (i, k, pace) => k * wander(seed * 1.9 + i, t, pace);
    const pose = {
      look: -gone.head.yaw + body.look + more.look * .5 + turn + sway(1, .022, .33) * idle + sway(2, .02, .8) * talk,
      nod: -gone.head.pitch + body.nod + more.nod * .6 + nod + sway(3, .016, .30) * idle - .05 * back + .015 * shake,
      tilt: body.tilt + more.tilt + tilt + sway(4, .022, .21) + sway(5, .025, .6) * talk + .10 * gone.head.yaw * (seed % 2 ? 1 : -1),
      lean: body.lean + more.lean - .05 * back + .010 * shake + sway(6, .016, .13) + .004 * air + .012 * beat,
      twist: body.twist + more.twist - gone.head.yaw * .14 + sway(7, .022, .11),
      shrug: body.shrug + .0035 * air + .007 * shake,
      arms: arms(s.arms, t, { seed, beat }),
    };
    const chin = holdsChin(s.arms, t); pose.arms.forEach((a, k) => { a.chin = chin[k]; });
    return { face, pose, point: gone.eyes, talk, tongue, shut: lips, blink: shut, holds: holding(s.arms, t) };
  }
  /** After the bones are known: the balls turn to their point, the lids follow, and the whole is made fit for the mesh. */
  function see(now, M) {
    const g = gazeFrom(M, eyes, now.point), face = { ...now.face };
    for (const [name, k] of Object.entries(lidsFollow(g.eyes))) face[name] += k;
    return { face: fit(face, now.shut, score.gaps), eyes: g.eyes };
  }
  return { at, see, plans, look, from };
}
/** Moments in the order of their weight; one that comes nearer than `seconds` to a weightier one falls out. */
const apart = (moments, seconds) => moments.reduce((kept, at) => kept.some(k => Math.abs(k - at) < seconds) ? kept : [...kept, at], []);
/** What the right hand holds: 'pen', 'mug', 'phone' or null; whoever draws the person puts it there. */
function holding(score, t) {
  const last = score.findLast(q => q[0] + .2 <= t && q[2] !== 'L')?.[1];
  return { pen: 'pen', write: 'pen', writing: 'pen', mug: 'mug', sip: 'mug', phone: 'phone' }[last] || null;
}
/** Only once the hand has arrived may it be tied to the chin. */
function holdsChin(score, t) {
  return ['L', 'R'].map((side, k) => { const last = score.findLast(q => q[0] <= t && (!q[2] || q[2] === side || q[2] === 'both')); return last?.[1] === 'chin' && t - last[0] > .0 ? ease((t - last[0]) / .8) : 0; });
}
export { still };
