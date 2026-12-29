/** What a face can say, as mixes of the scanned shapes, and how one feeling becomes the next. Names and score as in the film's acting.js, so that a score written there plays here. */
import { SHAPES, spread, still } from './shapes.js';
import { clamp, ease, spring, wander } from './time.js';

/** Lists are [left, right] of the person: no feeling sits evenly on a face. */
export const MOODS = {
  rest: { browInnerUp: [.05, .03], eyeSquint: [.12, .15], mouthSmile: [.17, .13], mouthPress: .06 },
  listening: { browInnerUp: [.18, .12], browOuterUp: [.12, .18], eyeSquint: [.05, .07], mouthSmile: [.34, .27], cheekSquint: [.08, .05], mouthPress: .05 },
  reading: { browDown: [.12, .08], browOuterUp: [.05, .12], eyeSquint: [.20, .24], mouthPress: [.18, .12] },
  politeSmile: { mouthSmile: [.74, .63], mouthDimple: [.10, .16], mouthPress: .06, cheekSquint: [.26, .20], eyeSquint: .10, browOuterUp: [.10, .16] },
  smile: { mouthSmile: [.88, .98], mouthStretch: [.38, .44], cheekSquint: [.72, .80], eyeSquint: [.20, .24], mouthUpperUp: .24, browOuterUp: [.12, .08], browInnerUp: .06 },
  delight: { mouthSmile: [.84, .92], mouthStretch: [.56, .62], cheekSquint: [.62, .70], eyeSquint: [.18, .22], mouthUpperUp: .28, mouthLowerDown: .08, jawOpen: .05, browInnerUp: .34, browOuterUp: [.42, .34] },
  heldSmile: { mouthSmile: [.48, .72], mouthDimple: [.30, .42], mouthPress: [.42, .38], mouthRollLower: .16, mouthRollUpper: .06, mouthShrugLower: .08, cheekSquint: [.42, .52], eyeSquint: [.18, .24], browOuterUp: [.05, .26], browDown: [.12, 0] },
  givesUp: { mouthSmile: [.70, .84], mouthStretch: [.18, .24], cheekSquint: [.50, .58], eyeSquint: [.18, .24], browInnerUp: .30, browOuterUp: [.16, .28], mouthUpperUp: .16 },
  laugh: { mouthSmile: [.80, .88], mouthStretch: [.40, .46], cheekSquint: [.94, 1], eyeSquint: [.55, .60], eyeBlink: [.24, .28], mouthUpperUp: .34, mouthLowerDown: .16, jawOpen: .12, noseSneer: .10, browInnerUp: .18, browOuterUp: .14 },
  doubt: { browOuterUp: [.02, .66], browInnerUp: [0, .24], browDown: [.42, .02], eyeSquint: [.40, .14], mouthPress: [.30, .18], mouthFrown: [.16, .04], mouthShrugLower: .20, mouthLeft: .12, mouthDimple: [.20, 0] },
  oneBrow: { browOuterUp: [0, 1], browInnerUp: [0, .42], browDown: [.46, 0], eyeSquint: [.36, .06], eyeWide: [0, .20], mouthDimple: [.06, .30], mouthPress: .20 },
  surprise: { browInnerUp: [.86, .80], browOuterUp: [.74, .82], eyeWide: [.80, .76], jawOpen: .20, mouthFunnel: .12, mouthUpperUp: .06 },
  didYouSee: { browInnerUp: [.50, .40], browOuterUp: [.70, .52], eyeWide: .40, mouthPress: .20, mouthSmile: [.10, .18] },
  worry: { browInnerUp: [.92, .84], browDown: [.34, .28], eyeWide: .12, eyeSquint: .10, mouthStretch: [.22, .28], mouthFrown: [.26, .20], mouthPress: .16, mouthRollLower: .12 },
  thinking: { browDown: [.34, .12], browOuterUp: [.04, .30], browInnerUp: [.04, .16], eyeSquint: [.26, .16], mouthPucker: .10, mouthLeft: .22, mouthPress: [.26, .14], mouthDimple: [.24, .04] },
  bored: { eyeBlink: [.34, .30], browOuterUp: [.06, .02], mouthFrown: [.16, .12], mouthShrugLower: .24, mouthRight: .12, cheekPuff: [.04, .08] },
  tired: { eyeBlink: [.26, .22], browInnerUp: .16, mouthSmile: [.12, .06], mouthFrown: .06 },
  annoyed: { browDown: [.62, .74], eyeSquint: [.38, .46], noseSneer: [.10, .22], mouthPress: [.52, .60], mouthFrown: [.16, .22], mouthShrugLower: .14, mouthRollUpper: .10 },
  frown: { browDown: [.52, .44], browInnerUp: [.10, .16], eyeSquint: [.26, .22], mouthPress: .26, mouthFrown: [.30, .24], mouthShrugLower: .16 },
  proud: { mouthSmile: [.52, .42], mouthPress: .22, mouthShrugLower: .20, mouthDimple: .14, eyeBlink: [.10, .12], cheekSquint: .22, browOuterUp: [.26, .20], browInnerUp: .06, jawForward: .10 },
  sympathy: { browInnerUp: [.74, .66], browDown: [.10, .06], eyeSquint: .18, cheekSquint: .18, mouthSmile: [.36, .28], mouthPress: .16, mouthDimple: [.08, .12], mouthShrugLower: .08 },
  longing: { browInnerUp: [.62, .54], browOuterUp: .08, eyeBlink: .10, mouthSmile: [.08, .14], jawOpen: .03 },
  loss: { browInnerUp: [.84, .74], browOuterUp: [.30, .22], eyeWide: .30, mouthFrown: .34, mouthStretch: .10, jawOpen: .08 },
  disgust: { noseSneer: [.80, .95], mouthUpperUp: [.22, .38], browDown: [.56, .62], eyeSquint: [.48, .56], cheekSquint: [.36, .44], mouthFrown: .32, mouthShrugLower: .30, mouthShrugUpper: .14 },
  impressed: { browInnerUp: [.40, .34], browOuterUp: [.50, .58], eyeWide: .20, mouthFrown: [.34, .28], mouthShrugLower: .46, mouthShrugUpper: .22, mouthPress: .20, mouthSmile: [.08, .14] },
  crime: { browInnerUp: .30, browOuterUp: [.12, .60], eyeWide: .55, mouthStretch: [.42, .50], mouthPress: .20, mouthLowerDown: .10 },
  noComment: { browOuterUp: [.02, .80], browInnerUp: [0, .30], eyeBlink: [.16, .08], eyeSquint: .10, mouthPress: .50, mouthRollLower: .20, mouthDimple: [.06, .22] },
};
export const ALIAS = { neutral: 'rest', realSmile: 'smile', suppressedSmile: 'heldSmile', boredom: 'bored', annoyance: 'annoyed', pride: 'proud' };

/** Seconds a feeling takes to arrive when the score does not say. */
export const ATTACK = { surprise: .13, didYouSee: .18, crime: .18, laugh: .24, disgust: .22, oneBrow: .24, delight: .36, smile: .52, politeSmile: .40, heldSmile: .45, givesUp: .50, sympathy: .65, worry: .55, bored: 1.0, tired: 1.0, proud: .7, longing: .9 };

const FLAT = Object.fromEntries(Object.entries(MOODS).map(([name, mood]) => [name, spread(mood)]));
/** Eyes answer first, then brows, cheeks and mouth, the jaw last. */
const LAG = Object.fromEntries(SHAPES.map(name => [name, (/^eye/.test(name) ? 0 : /^brow/.test(name) ? .03 : /^(cheek|nose)/.test(name) ? .06 : /^mouth/.test(name) ? .07 : .10) + (name.endsWith('_L') ? .035 : 0)]));

/** 'smile', or a mixture: { doubt: .6, politeSmile: .5 }. -> weights by shape */
export function blend(what) {
  const parts = typeof what === 'string' ? [[what, 1]] : Object.entries(what), out = {};
  for (const [name, k] of parts) {
    const mood = FLAT[ALIAS[name] || name];
    if (!mood) throw new Error('head: no mood ' + name);
    for (const shape in mood) out[shape] = (out[shape] || 0) + mood[shape] * k;
  }
  return out;
}
const kept = new Map();
function known(what) {
  if (!kept.has(what)) kept.set(what, { to: blend(what), attack: typeof what === 'string' ? ATTACK[ALIAS[what] || what] ?? .38 : .42 });
  return kept.get(what);
}

/** The face at second t. score: [[second, name or mixture, how much (1), seconds to arrive, seconds it stays (for ever), seconds to go (.7)], ...] in order. A feeling that goes gives way to the one before it; one that stays pales a little, for nobody holds a face like a mask. */
export function mood(score, t, seed = 1) {
  const out = still();
  score.forEach(([at, what, k = 1, attack, stay, release = .7], n) => {
    if (n && t <= at) return;
    const { to, attack: own } = known(what), takes = attack ?? own;
    for (const name of SHAPES) {
      const u = t - at - LAG[name];
      let w = n ? spring(u / takes) : 1;
      if (stay != null) w *= 1 - ease((u - takes - stay) / release);
      if (w <= 0) continue;
      const age = clamp((u - takes - .6) / 2.5), goal = (to[name] || 0) * k * (1 - .16 * age);
      out[name] += (goal - out[name]) * w;
    }
  });
  SHAPES.forEach((name, i) => { if (out[name] > .01) out[name] *= 1 + .09 * wander(seed + i, t, .7); });
  return out;
}

/** Small changes of a face at rest that belong to no feeling. Adds to `face`. */
export function alive(face, t, seed = 1) {
  const add = (name, k, pace, i) => { face[name] += k * Math.max(0, wander(seed * 3.1 + i, t, pace)); };
  add('browInnerUp_L', .07, .35, 1); add('browInnerUp_R', .06, .35, 1.4); add('browOuterUp_R', .06, .28, 3);
  add('mouthPress_L', .16, .30, 4); add('mouthPress_R', .14, .30, 4.3); add('mouthSmile_L', .05, .22, 6); add('mouthSmile_R', .06, .22, 7);
  add('mouthRollLower', .10, .16, 8); add('eyeSquint_L', .07, .4, 9); add('eyeSquint_R', .07, .4, 9.5); add('mouthDimple_R', .08, .2, 10);
  return face;
}

/** A laugh beats: bursts of four or five breaths a second that lose force, then air is drawn in. u: seconds since it began. -> { jaw, shake, back, open } all 0 to 1 */
export function laughter(u, seconds = 1.9) {
  if (u <= 0 || u >= seconds + .8) return { jaw: 0, shake: 0, back: 0, open: 0 };
  const fades = Math.max(0, 1 - u / seconds) ** .6, rate = 5.1 - 1.1 * u / seconds, beat = Math.max(0, Math.sin(2 * Math.PI * rate * u));
  const breath = Math.sin(Math.PI * clamp((u - seconds) / .7)) * .5;
  return { jaw: Math.max(fades * (.45 + .55 * beat), breath * .6), shake: fades * beat, back: ease(u / .35) * (1 - ease((u - seconds * .55) / (seconds * .6))), open: fades };
}
