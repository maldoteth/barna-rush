/** How a person of the library behaves in an interview: a score of src/people/head/motion.js that goes on being written while it is played. actors.js walks and seats them; face, eyes, head, arms and fingers are told here. */
import * as THREE from 'three';
import { actor, later, listen, react, speech, DO, TONES, POSTURES } from '../../people/head/motion.js';
import { chance, clamp } from '../../people/head/time.js';

const LINES = ['mood', 'do', 'look', 'arms'];
/** What the hands do of their own accord while these acts go on: nothing else fits in. */
const BUSY = new Set(['point', 'board', 'coffee', 'phone', 'write', 'shake', 'type', 'frown', 'think']);
const TALKING = ['open', 'present', 'open', 'openHands', 'present', 'open', 'heart', 'point'];
const FOLDED = ['tableCalm', 'folded'];
const here = new THREE.Vector3();
const WARM = /warm|cheer|friend|playful|amused|kind|generous|laugh|smil|hearty|bright|motherly|enthusias|charm|funny|humo|open|easy|courteous/g, COOL = /dry|exact|sceptic|ironic|strict|serious|stern|merciless|suspicious|sharp|blunt|unsparing|demanding|few words/g, QUICK = /fast|quick|loud|lively|restless|energetic|enthusias|impatient|brisk|hungry|awake|playful|selling/g, SLOW = /calm|slow|quiet|soft|unhurried|patient|gentle|thoughtful|few words|round/g;
/** What sort of person this is, from the words of the script ("loud, generous"): how ready to smile and how lively, -1 to 1 each. */
export function temper(words = '') {
  const count = kind => (words.toLowerCase().match(kind) || []).length;
  return { warm: clamp((count(WARM) - count(COOL)) * .6 + .15, -1), lively: clamp((count(QUICK) - count(SLOW)) * .6, -1) };
}

export class Acting {
  /** drive: of a LibraryPerson; root: what stands in the room; seed: no two people do the same; mood: the words of the script for this person */
  constructor(drive, root, seed = 1, mood = '') {
    this.temper = temper(mood); this.drive = drive; this.root = root; this.seed = seed; this.t = 11 + seed * 3.7; this.count = 0; this.seat = 0; this.table = 0; this.doing = null; this.old = null;
    const eyes = drive.score.eyes; this.from = eyes[0].map((v, k) => (v + eyes[1][k]) / 2);
    this.places = { ahead: { at: [0, this.from[1], -2] }, paper: { at: [.05, .76, -.45] }, phone: { at: [.06, 1, -.32] }, board: { at: [.9, 1.5, -.8] } }; this.goals = {}; this.alias = { you: 'ahead' };
    this.score = { mood: [[0, 'listening']], do: [[0, 'upright']], look: [[0, 'ahead']], arms: [[0, 'hang']], laugh: [], say: [], blink: [] };
    this.compile();
  }
  compile() { this.now = actor({ ...this.drive.score, seed: this.seed, from: this.from, places: this.places, ...this.score }); }
  /** Where they are: height of the chair (0: standing) and of the table before them (0: none). */
  place(seat, table) { this.seat = seat; this.table = table; this.settled = false; const eye = this.drive.score.eyes[0][1], y = table || (seat ? .74 : eye - .5); this.places.paper.at[1] = y + .02; this.places.phone.at[1] = y + .22; }
  /** Whom `you` or `mate` means from now on: a function that gives a point of the world, a point, or null for straight ahead. */
  attend(name, goal) {
    for (const key in this.goals) if (!Object.values(this.alias).includes(key) && !this.score.look.some(q => q[1] === key)) { delete this.goals[key]; delete this.places[key]; }
    if (!goal) { if (name === 'mate') delete this.alias.mate; else { this.alias[name] = 'ahead'; this.play({ look: [[0, name]] }); } return; }
    const key = name + ++this.count; this.goals[key] = typeof goal === 'function' ? goal : () => goal; this.places[key] = { at: [0, 0, -1], face: true }; this.alias[name] = key; this.follow();
    if (name === 'you') this.play({ look: [[.05 + .25 * chance(this.seed, this.count), 'you']] });
  }
  /** Puts a piece of a score in, from now on. What was planned for later is dropped, what has begun goes on. */
  play(piece, wait = 0) {
    const t = this.t, add = later(piece, t + wait), s = this.score;
    for (const line of LINES) if (add[line]) s[line] = [...s[line].filter(q => q[0] <= t), ...(line === 'look' ? add.look.map(([at, where, ...more]) => [at, this.alias[where] || where, ...more]).filter(q => this.places[q[1]] || q[1] === 'away' || q[1] === 'thinking') : add[line])];
    if (add.laugh) s.laugh = [...s.laugh.filter(q => q[0] <= t), ...add.laugh]; if (add.say) s.say.push(...add.say);
    this.forget(); this.compile();
  }
  /** What is long over no longer has to be worked out. */
  forget() {
    const s = this.score, t = this.t - 5, since = (list, settled) => list.slice(Math.max(0, list.findLastIndex(q => q[0] < t && settled(q))));
    s.mood = since(s.mood, q => q[4] == null); s.do = since(s.do, q => POSTURES.includes(q[1])); s.look = since(s.look, q => this.places[q[1]]);
    const last = side => s.arms.findLastIndex(q => q[0] < t && (!q[2] || q[2] === 'both' || q[2] === side)); s.arms = s.arms.slice(Math.max(0, Math.min(last('L'), last('R'))));
    s.laugh = s.laugh.filter(q => q[0] + q[1] > t); s.say = s.say.filter(q => q.at + q.seconds > this.t - 1);
  }
  /** One act of the scripts (`do`), kept until the next. */
  do(name) {
    const piece = DO[name] || DO.rest; this.doing = name; const own = { ...piece };
    if (name === 'talk' || name === 'rest') own.arms = [[0, this.table ? FOLDED : 'hang', 'both', { from: 6 * chance(this.seed, ++this.count) }]];
    if (!own.look) own.look = [[0, 'you']]; this.play(own);
  }
  /** How somebody says their answer, by its tone. */
  tone(name) { this.doing = null; this.play({ look: [[0, 'you']], ...(TONES[name] || TONES.safe) }); }
  /** What they think of an answer, before they say a word. role: 'lead' who asked, 'other' */
  react(kind, role) { this.doing = null; this.play(react(kind, { seed: this.seed * 31 + ++this.count, role })); }
  /** Somebody else talks for so many seconds. */
  listen(seconds) { this.doing = null; const l = listen(seconds, { seed: this.seed * 17 + ++this.count, mate: !!this.alias.mate }); if (!this.table) delete l.arms; this.play(l); }
  feel(mood, much = 1) { this.play({ mood: [[0, mood, much]] }); }
  say(text, seconds, loud = null) {
    const seed = this.seed + 13 * ++this.count, plan = speech(text, { seconds, seed }); this.score.say.push({ at: this.t + .02, text, seconds, seed, energy: 1 + .22 * this.temper.lively, loud: loud && (() => loud()) });
    this.play({ mood: feelings(plan, seed, this.temper), ...(BUSY.has(this.doing) ? {} : { arms: gestures(plan, seed, this.table ? FOLDED : 'hang', this.temper) }) });
  }
  hush() { const n = this.score.say.length; this.score.say = this.score.say.filter(q => q.quiet); if (n !== this.score.say.length) this.compile(); }
  /** Out of breath: one deep one in, one out. */
  puff() { this.play({ mood: [[0, { tired: .7, surprise: .22 }, 1, .3], [1.5, 'politeSmile', .8, .8]], do: [[0, 'sigh', 1.5], [1.2, 'sigh']] }); }
  /** What lies under every feeling of this person. */
  nature(face, talk) { const { warm } = this.temper, k = Math.abs(warm) * (1 - .35 * talk); if (warm > 0) { face.mouthSmile_L += .30 * k; face.mouthSmile_R += .35 * k; face.cheekSquint_L += .20 * k; face.cheekSquint_R += .17 * k; face.browOuterUp_R += .10 * k; face.browInnerUp_L += .08 * k; } else { face.browDown_L += .10 * k; face.mouthPress_R += .12 * k; face.eyeSquint_L += .08 * k; } }
  follow() { for (const key in this.goals) { const w = this.goals[key](); if (w) this.root.worldToLocal(here.copy(w)).toArray(this.places[key].at); } }
  /** body: { go 0..1 how much they walk, more: what solve() in pose.js takes besides, lean } */
  update(dt, { go = 0, more = {}, lean = 0 } = {}) {
    this.t += dt; this.follow(); const M = this.drive.M, act = { at: t => { const n = this.now.at(t); n.pose.lean += lean; this.nature(n.face, n.talk); if (go) for (const a of n.pose.arms) a.own *= 1 - clamp(go * 1.6); return n; }, see: (n, M) => { const seen = this.now.see(n, M), k = dt > .03 || !this.old ? 1 : 1 - Math.exp(-dt * 42); if (this.old) for (const s in seen.face) seen.face[s] = (this.old[s] || 0) + (seen.face[s] - (this.old[s] || 0)) * k; this.old = seen.face; return seen; } };
    const { now } = this.drive.show(act, this.t, { seat: this.seat, table: go > .02 ? 0 : this.table, seed: this.seed, more }); this.holds = now.holds;
    const [a, b] = this.drive.score.eyes, k = this.settled ? 1 - Math.exp(-dt * 2) : 1; this.settled = true; for (let r = 0; r < 3; r++) { const o = 60 + r * 4, v = M[o] * (a[0] + b[0]) / 2 + M[o + 1] * (a[1] + b[1]) / 2 + M[o + 2] * (a[2] + b[2]) / 2 + M[o + 3]; this.from[r] += (v - this.from[r]) * k; }
  }
}

/** What passes over the face of whoever speaks: a call lights it up, a question lifts it, an unfinished sentence looks for its end. Between them the feeling that was there before. */
function feelings(plan, seed, { warm }) {
  const pass = (at, what, much, stay) => [at, what, much, .28, stay, .7];
  return plan.phrases.flatMap((p, i) => {
    const long = p.to - p.from, at = Math.max(.02, p.main.from - .25);
    if (p.mark === '!') return [pass(at, chance(seed, 90 + i) < .6 ? 'smile' : 'delight', .8 + .2 * Math.max(0, warm), Math.max(.6, p.to - at))];
    if (p.mark === '?') return [pass(at, chance(seed, 90 + i) < .5 ? 'didYouSee' : 'oneBrow', .7, Math.max(.8, p.to - at + .5))];
    if (p.mark === '…') return [pass(p.to - .1, 'thinking', .8, .5)];
    return long > 1.3 && chance(seed, 90 + i) < .5 + .4 * warm ? [pass(at, (warm > .3 ? ['smile', 'politeSmile', 'heldSmile'] : ['politeSmile', 'didYouSee', 'oneBrow'])[Math.floor(chance(seed, 95 + i) * 3)], .9, 1)] : [];
  });
}
/** Hands that say the main words along: they come up before the word and go back when nothing more is said for a while. */
function gestures(plan, seed, back, { lively }) {
  const out = [[0, back, 'both', { from: 6 * chance(seed, 3) }]], open = [];
  plan.phrases.forEach((p, i) => {
    if (p.to - p.from < .5 || chance(seed, 20 + i) < (i ? .35 : .2) - .15 * lively) return;
    const what = TALKING[Math.floor(chance(seed, 40 + i) * TALKING.length)], side = what === 'openHands' ? 'both' : chance(seed, 60 + i) < .72 ? 'R' : 'L'; open.push({ what, side, from: Math.max(.05, p.main.from - .42), to: Math.max(p.to + .2, p.main.from + .9) });
  });
  open.forEach((g, i) => { const next = open[i + 1]; out.push([g.from, g.what, g.side]); if (g.side !== 'both' && open[i - 1]?.side && open[i - 1].side !== g.side) out.push([g.from + .1, back, g.side === 'R' ? 'L' : 'R']); if (!next || next.from > g.to + .9) out.push([g.to, back, 'both', { from: 6 * chance(seed, 80 + i) }]); });
  return out.sort((a, b) => a[0] - b[0]);
}
