/** Speech from text: when each sound is said, and what lips, jaw, brows and head do then.
 * Every sound pulls on jaw and lips with its own strength, and neighbours share: the u of "you" is on the lips before the y is over (dominance after Cohen and Massaro, 1993). */
import { sound, VOWELS } from './sounds.js';
import { clamp, mix, bump, smooth, chance } from './time.js';

/** Of a sound: jaw (part of jawOpen), round (pucker), funnel, wide, up and low (teeth shown), tongue; pull: how strongly it insists on [jaw, lips]. lip: 1 lips meet, 2 lower lip on the teeth. */
const MOUTH = {
  a: { jaw: .27, wide: .14, up: .10, low: .26, pull: [1, .6] }, V: { jaw: .20, wide: .08, up: .06, low: .18, pull: [.9, .4] }, E: { jaw: .19, wide: .34, up: .14, low: .24, pull: [.9, .7] }, e: { jaw: .14, wide: .46, up: .14, low: .20, pull: [.9, .8] },
  i: { jaw: .065, wide: .66, up: .16, low: .20, pull: [.9, .9] }, I: { jaw: .10, wide: .38, up: .10, low: .16, pull: [.7, .6] }, '@': { jaw: .10, wide: .10, up: .04, low: .10, pull: [.5, .25] },
  O: { jaw: .22, round: .22, funnel: .34, low: .12, pull: [1, 1] }, o: { jaw: .15, round: .48, funnel: .26, pull: [.9, 1.2] }, u: { jaw: .065, round: .92, funnel: .12, pull: [.9, 2] }, U: { jaw: .09, round: .46, funnel: .16, pull: [.7, 1] },
  p: { jaw: .045, lip: 1, pull: [1, .1] }, b: { jaw: .045, lip: 1, pull: [1, .1] }, m: { jaw: .04, lip: 1, pull: [1, .1] }, f: { jaw: .05, lip: 2, pull: [1.2, .5] }, v: { jaw: .055, lip: 2, pull: [1.2, .5] },
  T: { jaw: .075, wide: .12, low: .14, tongue: 1, pull: [1, .4] }, D: { jaw: .075, wide: .10, low: .12, tongue: .8, pull: [.8, .3] }, t: { jaw: .06, wide: .10, low: .10, tongue: .9, pull: [.8, .15] }, d: { jaw: .065, low: .10, tongue: .9, pull: [.8, .15] }, n: { jaw: .07, low: .08, tongue: .9, pull: [.6, .15] },
  l: { jaw: .10, low: .12, tongue: 1, pull: [.6, .2] }, L: { jaw: .08, wide: .24, tongue: .7, pull: [.6, .4] }, Y: { jaw: .07, wide: .16, tongue: .7, pull: [.6, .3] }, s: { jaw: .03, wide: .24, up: .06, low: .20, pull: [1.7, .5] }, z: { jaw: .035, wide: .20, up: .06, low: .20, pull: [1.6, .5] },
  S: { jaw: .045, round: .22, funnel: .50, up: .08, low: .14, pull: [1.5, 1.1] }, Z: { jaw: .05, round: .20, funnel: .44, up: .08, low: .14, pull: [1.4, 1] }, C: { jaw: .045, round: .20, funnel: .46, up: .06, low: .12, pull: [1.4, 1] }, J: { jaw: .05, round: .18, funnel: .42, up: .06, low: .12, pull: [1.3, 1] },
  k: { jaw: .09, pull: [.35, .06] }, g: { jaw: .09, pull: [.35, .06] }, N: { jaw: .09, pull: [.35, .06] }, x: { jaw: .11, pull: [.4, .1] }, h: { jaw: .12, pull: [.12, .04] }, j: { jaw: .06, wide: .40, pull: [.7, .3] },
  r: { jaw: .08, round: .36, funnel: .18, pull: [.8, .8] }, R: { jaw: .09, wide: .06, tongue: .8, pull: [.6, .15] }, w: { jaw: .05, round: .90, pull: [.9, 1.7] }, ' ': { jaw: .008, pull: [.9, .5] },
};
/** The same sounds in the 15 visemes many heads carry (Oculus names, `viseme_aa` ...), far from full strength: at 1 they shout. */
const VISEME = {
  a: { aa: .46 }, V: { aa: .32 }, E: { E: .62, aa: .14 }, e: { E: .66 }, i: { I: .72 }, I: { I: .55 }, '@': { E: .26, nn: .12 }, O: { O: .62, aa: .10 }, o: { O: .58 }, u: { U: .80 }, U: { U: .62, O: .14 },
  p: { PP: .9 }, b: { PP: .9 }, m: { PP: .85 }, f: { FF: .80 }, v: { FF: .72 }, T: { TH: .55 }, D: { TH: .45 }, t: { SS: .30, DD: .16 }, d: { SS: .20, DD: .20 }, n: { nn: .34 }, l: { nn: .52 }, L: { nn: .30, I: .20 }, Y: { nn: .30, I: .10 },
  s: { SS: .72 }, z: { SS: .66 }, S: { CH: .52 }, Z: { CH: .46 }, C: { CH: .50 }, J: { CH: .46 }, k: { KK: .36 }, g: { KK: .34 }, N: { KK: .30 }, x: { KK: .40 }, h: { E: .16 }, j: { I: .48 }, r: { RR: .80 }, R: { nn: .30 }, w: { U: .90 }, ' ': {},
};
/** Seconds of a sound at an easy pace. */
const LONG = { p: .075, b: .068, m: .072, f: .092, v: .07, T: .085, D: .05, t: .066, d: .055, n: .06, l: .058, s: .098, z: .078, S: .105, Z: .085, C: .11, J: .09, k: .072, g: .06, N: .07, x: .085, h: .05, j: .05, r: .06, R: .036, w: .06, L: .06, Y: .065, '@': .05 };
const PAUSE = { ',': .20, ';': .28, ':': .26, '.': .42, '!': .40, '?': .42, '…': .65, '-': .22 };
const SMALL = new Set("the a an and of to you your i i'm i'll i've are was were do does is it its it's he she we me be they them that this these with from for or in on at as by my so if but not have has had will would can could us our than then there el la els les de del i o que a en un una es se te me no lo los las y con por para per amb al".split(' '));

/** A text -> plan: { seconds, sounds: [{ s, from, to, heavy }], words: [{ text, from, to, accent, asks }], phrases }. seconds: how long the voice is, if there is one; else at `pace` (1). *stars* or CAPITALS stress a word. */
export function speech(text, { lang = 'en', seconds = null, pace = 1, seed = 1 } = {}) {
  const pieces = text.replace(/\.\.\./g, '…').match(/\*?[\p{L}\d][\p{L}\d'’·]*(?:-[\p{L}\d]+)*\*?|[,.;:!?…]|\s[-–—]\s/gu) || [], sounds = [], words = [], phrases = [];
  let t = 0, first = 0;
  const close = mark => {
    const mine = words.slice(first);
    if (!mine.length) return;
    const strong = mine.filter(w => !w.small), main = mine.findLast(w => w.loud) || strong.at(-1) || mine.at(-1);
    mine.forEach((w, i) => { w.accent = w === main ? 1 : w.loud ? .9 : w.small ? 0 : .28 + .34 * chance(seed, words.length * 7 + i); });
    phrases.push({ from: mine[0].from, to: t, mark, main });
    first = words.length;
  };
  for (const piece of pieces) {
    const mark = piece.trim()[0] === '–' || piece.trim()[0] === '—' ? '-' : piece.trim();
    if (PAUSE[mark]) {
      for (const s of sounds.slice(-3)) if (VOWELS.has(s.s)) { const more = (s.to - s.from) * .45; s.to += more; t += more; }
      for (let i = Math.max(1, sounds.length - 3); i < sounds.length; i++) { const d = sounds[i].to - sounds[i].from; sounds[i].from = sounds[i - 1].to; sounds[i].to = sounds[i].from + d; }
      if (sounds.length) { t = sounds.at(-1).to; words.at(-1).to = t; }
      close(mark);
      sounds.push({ s: ' ', from: t, to: t += PAUSE[mark] / pace, heavy: 0 });
      continue;
    }
    const plain = piece.replace(/\*/g, ''), loud = piece[0] === '*' || plain.length > 2 && plain === plain.toUpperCase() && /\p{L}/u.test(plain), word = { text: plain, from: t, small: SMALL.has(plain.toLowerCase()), loud };
    for (const part of plain.split('-')) {
      const { sounds: list, stress } = sound(/\d/.test(part) ? spelled(part) : part, lang);
      let group = -1, inside = false;
      for (const s of list) {
        if (!MOUTH[s]) continue;
        const vowel = VOWELS.has(s), heavyBefore = inside;
        if (vowel && !inside) group++;
        inside = vowel;
        const heavy = vowel && group === stress && !word.small ? 1 : 0;
        const d = (vowel ? s === '@' ? .05 : heavy ? heavyBefore ? .065 : .118 : .07 : LONG[s] || .07) * (loud ? 1.2 : 1) * (.9 + .2 * chance(seed, sounds.length)) / pace;
        sounds.push({ s, from: t, to: t += d, heavy });
      }
    }
    word.to = t;
    words.push(word);
  }
  close('.');
  if (seconds && t) {
    const k = seconds / t;
    for (const list of [sounds, words, phrases]) for (const x of list) { x.from *= k; x.to *= k; }
    t = seconds;
  }
  return { text, seconds: t, sounds, words, phrases };
}
const DIGITS = 'zero one two three four five six seven eight nine'.split(' ');
const spelled = word => [...word].map(c => DIGITS[c] ?? c).join('');

const REACH = { before: .085, after: .070 };
const pullAt = (q, t, k = 1) => { const half = (q.to - q.from) * .32, mid = (q.from + q.to) / 2, d = t < mid - half ? (mid - half - t) / (REACH.before * k) : t > mid + half ? (t - mid - half) / REACH.after : 0; return Math.exp(-(d ** 1.4)); };
/** 1 while lips must touch, with a ramp of a twentieth of a second. */
const held = (q, t) => { const d = q.to - q.from, a = q.from + d * .12, b = q.to - d * .12; return smooth(a - .055, a, t) * (1 - smooth(b, b + .05, t)); };

/** Mouth, brows and head t seconds after the first sound. visemes: the head has them, so the mouth is told in them and only rounding is added. -> { face: weights, talk 0..1, nod, turn, tilt (radians), tongue, shut } */
export function speak(plan, t, { energy = 1, loud = null, visemes = false } = {}) {
  const out = { face: {}, talk: 0, nod: 0, turn: 0, tilt: 0, tongue: 0, shut: 0 };
  if (t < -.25 || t > plan.seconds + .3) return out;
  const sum = { jaw: 0, round: 0, funnel: 0, wide: 0, up: 0, low: 0, tongue: 0 }, all = { jaw: 1e-6, lips: 1e-6, round: 1e-6, tongue: 1e-6 };
  const said = {};
  let meet = 0, bite = 0, heavy = 0, pulls = 1e-6;
  for (const q of plan.sounds) {
    if (q.to < t - .3 || q.from > t + .36) continue;
    const m = MOUTH[q.s], near = pullAt(q, t), ahead = pullAt(q, t, 1.7), size = q.heavy ? 1.16 : .86, jaw = near * m.pull[0], lips = near * m.pull[1], round = ahead * m.pull[1];
    sum.jaw += jaw * m.jaw * size; all.jaw += jaw;
    sum.wide += lips * (m.wide || 0) * size; sum.up += lips * (m.up || 0); sum.low += lips * (m.low || 0); all.lips += lips;
    sum.round += round * (m.round || 0); sum.funnel += round * (m.funnel || 0); all.round += round;
    sum.tongue += near * (m.tongue || 0); all.tongue += near;
    if (visemes) { const k = near * Math.max(...m.pull); pulls += k; for (const name in VISEME[q.s]) said[name] = (said[name] || 0) + k * VISEME[q.s][name] * size; }
    if (m.lip === 1) meet = Math.max(meet, held(q, t));
    if (m.lip === 2) bite = Math.max(bite, held(q, t));
    heavy = Math.max(heavy, q.heavy * near);
  }
  const on = smooth(-.16, 0, t) * (1 - smooth(plan.seconds, plan.seconds + .22, t)), strength = energy * (loud ? .55 + .6 * clamp(loud(t)) : 1);
  const open = sum.jaw / all.jaw * strength, wide = sum.wide / all.lips * strength, round = sum.round / all.round, funnel = sum.funnel / all.round, free = 1 - Math.max(meet, bite);
  const jaw = mix(mix(open, Math.min(open, .055), bite), Math.min(open, .075), meet), up = sum.up / all.lips * free, low = sum.low / all.lips * free;
  const f = out.face, put = (name, l, r = l) => { f[name + '_L'] = l * on; f[name + '_R'] = r * on; };
  f.jawOpen = jaw * on; f.mouthPucker = round * (1 - .35 * meet) * on; f.mouthFunnel = funnel * free * on;
  put('mouthStretch', wide * .38, wide * .30); put('mouthSmile', wide * .30, wide * .34); put('mouthDimple', wide * .16, wide * .20);
  put('mouthUpperUp', up + bite * .20, up * .9 + bite * .24); put('mouthLowerDown', low * .85, low);
  put('mouthPress', meet * .34, meet * .30); f.mouthRollLower = (meet * .10 + bite * .52) * on; f.mouthRollUpper = meet * .08 * on; f.mouthShrugLower = bite * .16 * on;
  if (visemes) {
    for (const name in f) f[name] = 0;
    for (const name in said) f['viseme_' + name] = said[name] / pulls * strength * (name === 'PP' || name === 'FF' ? 0 : name === 'U' || name === 'RR' ? 1 - .5 * meet : free) * on;
    f.viseme_PP = meet * .85 * on; f.viseme_FF = bite * .8 * on;
    f.mouthPucker = round * .55 * (1 - .4 * meet) * on;
    put('mouthSmile', wide * .20, wide * .24);
  }
  put('cheekSquint', wide * heavy * .16, wide * heavy * .20);
  out.tongue = sum.tongue / all.tongue * on; out.shut = meet * on;
  const rests = plan.sounds.find(q => q.s === ' ' && t >= q.from && t < q.to);
  out.talk = on * (rests ? Math.max(1 - smooth(rests.from, rests.from + .14, t), smooth(rests.to - .14, rests.to, t)) : 1);
  plan.words.forEach((w, i) => {
    if (!w.accent) return;
    const c = w.from + Math.min(.16, (w.to - w.from) * .45), up = bump((t - c + .24) / .30), down = bump((t - c + .06) / .42), lift = bump((t - c + .20) / (.46 + .2 * w.accent)), side = chance(i, 3) - .5;
    out.nod += w.accent * (.055 * down - .022 * up) * energy;
    out.turn += w.accent * side * .05 * bump((t - c + .3) / .9);
    const k = w.accent * lift * (chance(i, 5) < .75 ? 1 : .3);
    f.browInnerUp_L = (f.browInnerUp_L || 0) + .26 * k; f.browInnerUp_R = (f.browInnerUp_R || 0) + .22 * k;
    f.browOuterUp_L = (f.browOuterUp_L || 0) + .24 * k * (1 + side); f.browOuterUp_R = (f.browOuterUp_R || 0) + .28 * k * (1 - side);
    if (w.accent === 1) f.eyeWide_L = f.eyeWide_R = Math.max(f.eyeWide_L || 0, .22 * lift);
  });
  for (const p of plan.phrases) if (p.mark === '?') {
    const asks = smooth(p.main.from - .1, p.main.to, t) * (1 - smooth(p.to + .5, p.to + 1.1, t));
    f.browInnerUp_L = (f.browInnerUp_L || 0) + .34 * asks; f.browInnerUp_R = (f.browInnerUp_R || 0) + .28 * asks; f.browOuterUp_R = (f.browOuterUp_R || 0) + .22 * asks;
    out.tilt += .055 * asks; out.nod -= .03 * asks;
  }
  return out;
}
