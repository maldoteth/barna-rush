/** The 53 scanned movements of a face and which of them may meet. Names as in the ICT model: ARKit's, with _L and _R for the person's own left and right. */
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;

export const PAIRS = ['browDown', 'browInnerUp', 'browOuterUp', 'cheekPuff', 'cheekSquint', 'eyeBlink', 'eyeLookDown', 'eyeLookIn', 'eyeLookOut', 'eyeLookUp', 'eyeSquint', 'eyeWide', 'mouthDimple', 'mouthFrown', 'mouthLowerDown', 'mouthPress', 'mouthSmile', 'mouthStretch', 'mouthUpperUp', 'noseSneer'];
export const SINGLES = ['jawForward', 'jawLeft', 'jawOpen', 'jawRight', 'mouthClose', 'mouthFunnel', 'mouthLeft', 'mouthPucker', 'mouthRight', 'mouthRollLower', 'mouthRollUpper', 'mouthShrugLower', 'mouthShrugUpper'];
export const SHAPES = [...PAIRS.flatMap(name => [name + '_L', name + '_R']), ...SINGLES];
const PAIRED = new Set(PAIRS), KNOWN = new Set(SHAPES);

/** A face with nothing in it. */
export const still = () => Object.fromEntries(SHAPES.map(name => [name, 0]));

/** { mouthSmile: [.3, .5], browDown: .2, jawOpen: .1 } -> one weight for each shape named. A list is [left, right] of the person. */
export function spread(mix) {
  const out = {};
  for (const [name, value] of Object.entries(mix)) {
    if (PAIRED.has(name)) [out[name + '_L'], out[name + '_R']] = Array.isArray(value) ? value : [value, value];
    else if (KNOWN.has(name)) out[name] = value;
    else throw new Error('head: no shape ' + name);
  }
  return out;
}

/** Shares `room` between shapes that pull the same skin. */
function share(face, names, room) {
  const sum = names.reduce((s, name) => s + face[name], 0);
  if (sum > room) for (const name of names) face[name] *= room / sum;
}

/** Of two opposites only the difference is left. */
function oppose(face, a, b) {
  const both = Math.min(face[a], face[b]);
  face[a] -= both;
  face[b] -= both;
}

/** Millimetres by which each shape at full strength opens (+) or shuts (-) the lips, and the lids, measured on a mesh. The shapes add up in straight lines, so the gap of any mixture is their sum. These are the numbers of Female_Adult_05; every head has its own in its file (`gaps`, written when it is baked). */
export const GAPS = {
  open: 6.48,
  lips: { jawOpen: 27.18, mouthClose: -34.35, mouthDimple_L: -0.95, mouthDimple_R: -0.96, mouthFrown_L: 0.51, mouthFrown_R: 0.22, mouthFunnel: 1.9, mouthLeft: 0.17, mouthLowerDown_L: 2.07, mouthLowerDown_R: 1.61, mouthPress_L: -1.07, mouthPress_R: -1.05, mouthPucker: 1.0, mouthRollLower: -2.69, mouthRollUpper: -2.96, mouthShrugLower: -4.59, mouthShrugUpper: 1.74, mouthSmile_L: -0.72, mouthSmile_R: -1.15, mouthStretch_L: 0.66, mouthStretch_R: 0.78, mouthUpperUp_L: 2.54, mouthUpperUp_R: 2.21, noseSneer_L: 0.43, noseSneer_R: 0.43, viseme_PP: -0.96, viseme_TH: 7.13, viseme_DD: 9.62, viseme_KK: 6.37, viseme_CH: 8.54, viseme_SS: 2.62, viseme_nn: 5.08, viseme_RR: -0.3, viseme_aa: 17.37, viseme_E: 3.24, viseme_I: 4.8, viseme_O: 7.52, viseme_U: -0.76 },
  lids: { cheekSquint_L: -1.77, cheekSquint_R: -1.85, eyeBlink_L: -6.27, eyeBlink_R: -6.69, eyeLookDown_L: 2.38, eyeLookDown_R: 2.13, eyeLookUp_L: 2.06, eyeLookUp_R: 1.9, eyeSquint_L: -1.78, eyeSquint_R: -2.17, eyeWide_L: 0.85, eyeWide_R: 1.14 },
};
/** Pressed lips give way a little; an eye squeezed by a laugh stays open by this much; a blink goes a little farther than the first touch. */
const SOFT = -.7, SLIT = 1.3, SHUT = .5;
const sum = (table, face, side = '') => { let mm = 0; for (const name in table) if (face[name] && (!side || name.endsWith(side) || !/_[LR]$/.test(name))) mm += table[name] * face[name]; return mm; };

/** Weights that the scanned mesh can bear: opposites cancel, shapes that pull the same skin share it, a blink shuts exactly what is open, lips meet and do not pass through each other. `shut` 0..1: how much the lips must touch (p, b, m); gaps: of this head. Changes and returns `face`. */
export function fit(face, shut = 0, gaps = GAPS) {
  const lidsOpen = side => gaps.open + sum(gaps.lids, { ...face, ['eyeBlink' + side]: 0 }, side), lipsOpen = () => sum(gaps.lips, face), shutsLids = side => -gaps.lids['eyeBlink' + side];
  for (const name of SHAPES) face[name] = clamp(face[name] || 0);
  oppose(face, 'jawLeft', 'jawRight');
  oppose(face, 'mouthLeft', 'mouthRight');
  for (const side of ['_L', '_R']) {
    const of = name => face[name + side], less = (name, k) => { face[name + side] *= k; };
    oppose(face, 'eyeLookUp' + side, 'eyeLookDown' + side);
    oppose(face, 'eyeLookIn' + side, 'eyeLookOut' + side);
    less('eyeWide', 1 - .7 * of('eyeSquint'));
    less('browOuterUp', 1 - .55 * of('browDown'));
    less('browInnerUp', 1 - .35 * of('browDown'));
    share(face, ['mouthSmile' + side, 'mouthStretch' + side, 'mouthDimple' + side], 1.5);
    share(face, ['mouthUpperUp' + side, 'noseSneer' + side], .8);
    less('mouthFrown', 1 - .8 * of('mouthSmile'));
    less('mouthUpperUp', (1 - .45 * of('mouthSmile')) * (1 - shut));
    less('mouthLowerDown', 1 - shut);
    less('noseSneer', 1 - .7 * shut);
    const press = ['cheekSquint', 'eyeSquint', 'noseSneer'], squeeze = -press.reduce((mm, name) => mm + gaps.lids[name + side] * of(name), 0), missing = SLIT - lidsOpen(side);
    if (missing > 0 && squeeze > 0) for (const name of press) less(name, Math.max(0, 1 - missing / squeeze));
    face['eyeBlink' + side] = clamp(of('eyeBlink') * Math.max(0, lidsOpen(side) + SHUT) / shutsLids(side), 0, 1.5);
  }
  share(face, ['mouthPucker', 'mouthFunnel'], 1);
  const round = Math.max(face.mouthPucker, face.mouthFunnel * .8);
  for (const side of ['_L', '_R']) for (const name of ['mouthSmile', 'mouthStretch', 'mouthDimple']) face[name + side] *= 1 - .7 * round;
  face.jawOpen = Math.min(face.jawOpen, .72);
  share(face, ['mouthRollLower', 'mouthShrugLower'], .8);
  share(face, ['mouthRollUpper', 'mouthShrugUpper'], .8);
  face.mouthClose = 0;
  const open = clamp(lipsOpen() / 3);
  for (const side of ['_L', '_R']) face['mouthPress' + side] *= 1 - open * (1 - shut);
  const gap = lipsOpen(), chin = -gaps.lips.mouthShrugLower * face.mouthShrugLower;
  if (gap < SOFT && chin > 0) face.mouthShrugLower *= Math.max(0, 1 - (SOFT - gap) / chin);
  const left = lipsOpen();
  if (left < SOFT) face.jawOpen += (SOFT - left) / gaps.lips.jawOpen;
  else if (left > SOFT * .5) face.mouthClose = clamp(shut * (left - SOFT * .5) / -gaps.lips.mouthClose);
  return face;
}
