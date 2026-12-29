/** What people at the table do about what they hear, as pieces of a score for perform(). Every act (`do`), tone and mark of the interviews (docs/INTERVIEW.md) has its face here. */
import { chance } from './time.js';

/** The acts of the scripts: a feeling, a posture and arms each. `rest`, `board` and `type` are the engine's own. */
export const DO = {
  rest: { mood: [[0, 'listening']], do: [[0, 'upright']], arms: [[0, ['tableCalm', 'folded']]] },
  sit: { mood: [[0, 'politeSmile', .7]], do: [[0, 'upright']], arms: [[0, 'folded']] },
  stand: { mood: [[0, 'politeSmile']], do: [[0, 'upright']], arms: [[0, 'hang']] },
  lean: { mood: [[0, { listening: .8, didYouSee: .45 }]], do: [[0, 'leanIn']], arms: [[0, 'folded']] },
  point: { mood: [[0, { listening: .7, didYouSee: .5 }]], do: [[0, 'attentive'], [.25, 'smallNod']], arms: [[0, 'point', 'R'], [0, 'desk', 'L'], [1.9, 'folded']] },
  laugh: { mood: [[0, 'surprise', .35], [.16, 'laugh'], [2.5, 'smile', .9]], laugh: [[.2, 1.9]], do: [[.1, 'leanBack'], [2.4, 'attentive']], arms: [[.2, 'desk']] },
  frown: { mood: [[0, { frown: .8, doubt: .35 }]], do: [[0, 'askance'], [.2, 'chinUp', -.5]], arms: [[.15, 'crossed']] },
  write: { mood: [[0, 'reading'], [1.7, 'listening']], do: [[.15, 'bow', .65], [1.6, 'attentive'], [4.4, 'bow', .5], [5.6, 'attentive']], arms: [[0, 'writing']], look: [[.1, 'paper'], [1.6, 'you'], [4.4, 'paper'], [5.5, 'you']] },
  coffee: { mood: [[0, 'listening', .8]], do: [[0, 'upright']], arms: [[0, 'mug', 'R'], [.9, 'sip', 'R'], [2.6, 'mug', 'R', { seconds: .8 }]] },
  shake: { mood: [[0, 'smile', .9]], do: [[0, 'leanIn', .6], [.5, 'smallNod']], arms: [[0, 'shake', 'R', { seconds: .5 }], [1.7, 'hang', 'R']] },
  phone: { mood: [[0, 'reading', .9], [1.8, 'listening']], do: [[0, 'bow', .6], [1.7, 'attentive'], [4.6, 'bow', .5], [5.8, 'attentive']], arms: [[0, 'phone', 'R']], look: [[.05, 'phone'], [1.7, 'you'], [4.6, 'phone'], [5.7, 'you']] },
  nod: { mood: [[0, 'politeSmile', .9]], do: [[0, 'attentive'], [.12, 'nod'], [1.5, 'smallNod']], arms: [[.1, 'folded']] },
  talk: { mood: [[0, 'listening', .9]], do: [[0, 'attentive']], arms: [[0, 'open', 'R'], [0, 'desk', 'L']] },
  think: { mood: [[0, 'thinking']], do: [[0, 'headTilt', .7]], arms: [[0, 'chin', 'R'], [0, 'desk', 'L']], look: [[.05, 'thinking'], [2.6, 'you'], [4.4, 'thinking']] },
  board: { mood: [[0, 'listening']], do: [[0, 'upright']], arms: [[0, 'present', 'R']], look: [[.05, 'board'], [1.3, 'you']] },
  type: { mood: [[0, 'reading', .8], [2.2, 'listening']], do: [[0, 'bow', .5], [2.1, 'attentive']], arms: [[0, 'typing']], look: [[.05, 'paper'], [2.1, 'you'], [5, 'paper'], [6, 'you']] },
};

/** How somebody says a line, by the `tone` of an option. */
export const TONES = {
  honest: { mood: [[0, { listening: .5, worry: .28 }], [1.2, 'politeSmile', .6]], do: [[0, 'attentive'], [.2, 'slowNod', .5]], arms: [[.1, 'open', 'R'], [0, 'desk', 'L']] },
  bold: { mood: [[0, 'proud', .8], [1.4, 'didYouSee', .8]], do: [[0, 'leanIn', .8], [.1, 'chinUp']], arms: [[.1, 'openHands']] },
  funny: { mood: [[0, 'heldSmile'], [1.5, 'smile']], do: [[0, 'headTilt', .8]], arms: [[.1, 'present', 'R'], [0, 'desk', 'L']] },
  safe: { mood: [[0, 'politeSmile']], do: [[0, 'upright'], [.3, 'smallNod']], arms: [[0, 'folded']] },
  bluff: { mood: [[0, { crime: .35, politeSmile: .6 }], [1.1, 'proud', .7]], do: [[0, 'leanBack'], [.2, 'chinUp', .7]], arms: [[.1, 'point', 'R'], [0, 'desk', 'L']], look: [[.7, 'away'], [1.3, 'you']] },
};

/** Reactions to an answer: `lead` who asked, `other` the colleagues, who answer later and look at each other. Several of each, chosen by the seed. */
const REACTIONS = {
  great: [{ mood: [[.1, 'impressed'], [1.3, 'smile']], do: [[.05, 'leanIn', .5], [.55, 'slowNod'], [1.9, 'smallNod']], look: [[1.5, 'mate'], [2.2, 'you']], arms: [[.4, 'desk']] }, { mood: [[.05, 'didYouSee'], [.8, 'delight', .8], [2.2, 'smile', .8]], do: [[.05, 'leanBack', .8], [.8, 'nod']], arms: [[.5, 'openHands'], [1.9, 'folded']] }],
  good: [{ mood: [[.15, 'politeSmile'], [1.2, 'smile', .7]], do: [[.2, 'attentive'], [.35, 'nod'], [1.8, 'smallNod']], arms: [[.2, 'folded']] }, { mood: [[.1, 'listening'], [.7, { proud: .5, smile: .45 }]], do: [[.25, 'slowNod'], [1.3, 'smallNod']], arms: [[.8, 'writing'], [2.4, 'folded']], look: [[.9, 'paper'], [1.7, 'you']] }],
  fair: [{ mood: [[.1, 'thinking', .7], [1.4, 'politeSmile', .6]], do: [[.1, 'headTilt', .6], [1.2, 'smallNod']], look: [[.5, 'thinking'], [1.3, 'you']], arms: [[.2, 'pen', 'R'], [.2, 'desk', 'L']] }],
  weak: [{ mood: [[.15, 'doubt'], [1.5, { sympathy: .5, politeSmile: .3 }]], do: [[.2, 'askance'], [1.6, 'sigh', .6]], look: [[1.0, 'paper'], [1.8, 'you']], arms: [[.3, 'crossed']] }, { mood: [[.1, 'oneBrow', .8], [1.2, 'noComment', .8]], do: [[.1, 'leanBack'], [.9, 'headTilt', .7]], look: [[.8, 'mate'], [1.5, 'you']], arms: [[.3, 'pen', 'R'], [.3, 'desk', 'L']] }],
  awful: [{ mood: [[.05, 'crime', .7, .15, .5], [.7, 'frown'], [1.8, 'annoyed', .6]], do: [[.05, 'start'], [.7, 'leanBack'], [1.2, 'no', .7]], look: [[1.1, 'mate'], [1.8, 'you']], arms: [[.6, 'crossed']] }, { mood: [[.1, 'disgust', .55, .2, .5], [.9, 'worry', .6], [1.9, 'politeSmile', .4]], do: [[.1, 'chinUp', .8], [.8, 'askance']], look: [[1.0, 'paper'], [2.0, 'you']], arms: [[.8, 'writing']] }],
  funny: [{ mood: [[.05, 'surprise', .5], [.30, 'heldSmile'], [.95, 'laugh'], [3.0, 'smile']], laugh: [[1.0, 1.8]], do: [[.3, 'smallNod', .4], [.95, 'leanBack'], [2.9, 'attentive']], look: [[1.9, 'mate'], [2.6, 'you']], arms: [[.9, 'desk']] }, { mood: [[.1, 'oneBrow'], [.7, 'heldSmile'], [1.7, 'givesUp']], do: [[.1, 'headTilt', .7], [1.6, 'bow', .5], [2.4, 'attentive']], look: [[1.6, 'away'], [2.3, 'you']], arms: [[.2, 'folded']] }],
  bold: [{ mood: [[.05, 'didYouSee'], [.7, 'oneBrow', .8], [1.7, 'heldSmile', .8]], do: [[.05, 'leanBack'], [1.5, 'leanIn', .8]], look: [[.8, 'mate'], [1.4, 'you']], arms: [[.2, 'desk'], [1.6, 'folded']] }],
  bluff: [{ mood: [[.1, 'doubt'], [1.3, 'noComment']], do: [[.15, 'askance'], [1.2, 'slowNod', .5]], look: [[.9, 'mate'], [1.5, 'you']], arms: [[.2, 'pen', 'R'], [.2, 'desk', 'L']] }],
  silence: [{ mood: [[.3, 'listening'], [1.3, { sympathy: .6, didYouSee: .3 }], [3.0, 'worry', .55]], do: [[.4, 'attentive'], [1.4, 'headTilt', .8], [2.6, 'leanIn', .7]], look: [[1.9, 'paper'], [2.5, 'you'], [3.4, 'mate'], [4.1, 'you']], arms: [[.2, 'folded'], [2.6, 'open', 'R']] }],
};
export const KINDS = Object.keys(REACTIONS);

/** kind: one of KINDS. role 'other': smaller and .25 to .6 s later, with a look at the colleague. */
export function react(kind, { seed = 1, role = 'lead', k = 1 } = {}) {
  const all = REACTIONS[kind];
  if (!all) throw new Error('head: no reaction ' + kind);
  const piece = all[Math.floor(chance(seed, 41) * all.length)], late = role === 'other' ? .25 + .35 * chance(seed, 42) : 0, less = role === 'other' ? .72 : 1;
  const out = later(piece, late);
  out.mood = out.mood.map(([t, what, much = 1, ...rest]) => [t, what, much * k * less, ...rest]);
  if (role === 'other' && !out.look) out.look = [[late + .4, 'mate'], [late + 1.2, 'you']];
  return out;
}
/** The reaction to an answer as the interview marks it: the points it moved, its tone, the mark of a task (good, ok, bad). */
export function verdict(points, { tone = null, mark = null } = {}) {
  if (tone === 'silence') return 'silence';
  if (tone === 'funny' && points > 0) return 'funny';
  if (mark) return points > 9 ? 'great' : { good: 'good', ok: 'fair', bad: 'weak' }[mark];
  if (points > 9) return 'great';
  if (points < -9) return 'awful';
  if (tone === 'bold' && points > 0) return 'bold';
  if (tone === 'bluff' && points < 0) return 'bluff';
  return points > 4 ? 'good' : points < -4 ? 'weak' : 'fair';
}

/** Somebody listens for `seconds`: small nods at the ends of phrases (`ends`, seconds, else by chance), a "mm" now and then, a note, a glance at a colleague. */
export function listen(seconds, { seed = 1, ends = null, mate = false } = {}) {
  const out = { mood: [[0, 'listening']], do: [[0, chance(seed, 1) < .5 ? 'attentive' : 'headTilt', .8]], look: [[0, 'you']], arms: [[0, [chance(seed, 3) < .5 ? 'tableCalm' : 'tableStill', 'folded'], 'both', { from: 4 * chance(seed, 4) }]], say: [] };
  const spots = ends || Array.from({ length: Math.floor(seconds / 1.9) }, (_, i) => 1 + i * 1.9 + .9 * chance(seed, 50 + i));
  spots.forEach((at, i) => {
    const c = chance(seed, 70 + i);
    if (c < .75) out.do.push([at + .12, c < .25 ? 'nod' : c < .4 ? 'slowNod' : 'smallNod', .7 + .4 * chance(seed, 90 + i)]);
    if (c > .28 && c < .42) out.say.push({ at: at + .15, text: 'mm', quiet: true });
    if (c > .55 && c < .72) out.mood.push([at, ['didYouSee', 'politeSmile', 'thinking'][i % 3], .6, .3, .7, .6]);
    if (mate && c > .82) out.look.push([at + .1, 'mate'], [at + .75, 'you']);
  });
  return out;
}

/** A look between two colleagues at second `at`: one begins, the other answers it. -> [score of the first, score of the second] */
export function exchange(at, { smile = true } = {}) {
  const say = smile ? 'heldSmile' : 'oneBrow';
  return [{ look: [[at, 'mate'], [at + 1.15, 'you']], mood: [[at + .25, say, .8, .3, .6, .6]], do: [[at + .55, 'smallNod', .6]] }, { look: [[at + .32, 'mate'], [at + 1.3, 'you']], mood: [[at + .5, say, .7, .3, .5, .6]], do: [] }];
}

const PARTS = ['mood', 'do', 'look', 'arms', 'laugh', 'say', 'blink'];
/** The same piece `seconds` later. */
export function later(piece, seconds) {
  const out = { ...piece };
  for (const part of PARTS) if (piece[part]) out[part] = piece[part].map(x => Array.isArray(x) ? [x[0] + seconds, ...x.slice(1)] : typeof x === 'number' ? x + seconds : { ...x, at: x.at + seconds });
  return out;
}
/** Pieces of a score one after the other or on top of each other, in the order of time. */
export function join(...pieces) {
  const out = {};
  for (const piece of pieces) for (const [part, value] of Object.entries(piece)) out[part] = PARTS.includes(part) ? [...(out[part] || []), ...value] : value;
  const at = x => Array.isArray(x) ? x[0] : typeof x === 'number' ? x : x.at;
  for (const part of PARTS) out[part]?.sort((a, b) => at(a) - at(b));
  return out;
}
