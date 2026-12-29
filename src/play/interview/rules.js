// The rules of an interview, without a picture: what a script may contain, how the three meters move, what is remembered, who is hired.
// Runs in the browser and in node (tools/interview.mjs). The format is explained in docs/INTERVIEW.md.
export const METERS = ['craft', 'fit', 'nerve'], START = 50, TONES = ['honest', 'bold', 'funny', 'safe', 'bluff'], DOES = ['sit', 'stand', 'lean', 'point', 'laugh', 'frown', 'write', 'coffee', 'shake', 'phone', 'nod', 'talk', 'think'], SHOTS = ['wide', 'them', 'you', 'two', 'board', 'close', 'over', 'screen'], KINDS = ['order', 'spot', 'pick', 'match', 'slider'], ROOMS = ['loft', 'glass', 'garden', 'lab', 'factory'];
export const END = 'end', PASS = { total: 60, floor: 35 };
const list = x => x == null ? [] : Array.isArray(x) ? x : [x], cap = x => Math.max(0, Math.min(100, x));

/** A condition: 'flag', '!flag', a list (all must hold) or { craft: 55 } (at least) or { craft: -40 } (at most). */
export function holds(need, s) {
  if (need == null) return true; if (Array.isArray(need)) return need.every(n => holds(n, s));
  if (typeof need === 'string') return need[0] === '!' ? !s.flags.has(need.slice(1)) : s.flags.has(need);
  return Object.entries(need).every(([k, v]) => v < 0 ? s[k] <= -v : s[k] >= v);
}

export class Talk {
  /** known: ids of hints the player found before the talk. nodes: the script's nodes, for the final one with those of `dream` laid over them. */
  constructor(script, { known = [], dream = false, tries = 0 } = {}) {
    const d = dream && script.dream; this.script = script; this.dream = !!d; this.nodes = d ? { ...script.nodes, ...d.nodes } : script.nodes; this.people = d ? { ...script.people, ...d.people } : script.people; this.room = d?.room || script.room; this.goals = d?.goals || script.goals || [];
    this.pass = { ...PASS, ...script.pass, ...(d ? { total: Math.max(66, script.pass?.total || 60), floor: 40, ...d.pass } : {}) }; this.s = { craft: START, fit: START, nerve: START, flags: new Set(known), ...(script.begin || {}) }; this.said = []; this.at = null; const S = [d?.start || script.start].flat(); if (tries) this.s.flags.add('again'); this.go(S[tries % S.length]); this.moved = {};
  }
  get node() { return this.nodes[this.at]; }
  get total() { return (this.s.craft + this.s.fit + this.s.nerve) / 3; }
  /** Where the talk goes next. A node with `routes` sends you on at once when one of its conditions holds. */
  go(id) { for (let i = 0; i < 20; i++) { const n = this.nodes[id], r = n?.routes?.find(r => holds(r.needs, this.s)); if (!r) break; id = r.then; } this.at = id; return id; }
  /** What is said: a node may have `says: [{ needs, say }]` for those who said something earlier; the plain `say` is for everybody else. */
  get say() { const n = this.node; return n?.says?.find(q => holds(q.needs, this.s))?.say ?? n?.say ?? ''; }
  get options() { return (this.node?.options || []).filter(o => holds(o.needs, this.s) && (!o.secret || this.s.flags.has(o.secret))); }
  add(a = {}) { const m = this.moved = {}; for (const k of METERS) if (a[k]) { const v = cap(this.s[k] + a[k]); m[k] = v - this.s[k]; this.s[k] = v; } return m; }
  note(o) { for (const f of list(o.sets)) f[0] === '!' ? this.s.flags.delete(f.slice(1)) : this.s.flags.add(f); return this.add(o.add); }
  /** The player chose an option; gives back how the meters moved. */
  choose(o) { this.said.push({ at: this.at, text: o.text, tone: o.tone }); const m = this.note(o); this.go(o.then ?? this.node.then); return m; }
  /** Time ran out: `late: 'node'` of the node, or the silence goes on to where the last option leads. */
  late() { const n = this.node, o = this.options; this.said.push({ at: this.at, text: '', tone: 'silence' }); const m = this.note({ add: n.lateAdd || { nerve: -8 }, sets: 'silent' }); this.go(n.late || n.then || o[o.length - 1].then); return m; }
  /** A task was done; share 0..1 of it right. Its marks: good (from .85), ok (from .45), bad. */
  done(share) { const t = this.node.task, r = share >= .85 ? 'good' : share >= .45 ? 'ok' : 'bad', q = t[r] || {}, m = this.note({ add: q.add || { good: { craft: 9, nerve: 3 }, ok: { craft: 2 }, bad: { craft: -8, nerve: -3 } }[r], sets: [...list(q.sets), ...list(t.sets)] }); this.said.push({ at: this.at, text: r, tone: 'task' }); this.go(q.then || this.node.then); return { mark: r, moved: m }; }
  next() { return this.go(this.node.then || END); }
  /** Call when a node begins: what it adds and remembers counts now. A node with `end` decides the interview there and then. */
  enter() { const n = this.node; if (!n) return null; this.note(n); if (n.end && !this.stage) { this.forced = n.end; if (n.why) this.why = n.why; this.stage = 1; this.result = this.verdict(); } return n; }
  /** At the end: true when an ending still has to be played (it starts now), false when all is said; `result` is then the verdict. */
  closing() { if (this.stage) return false; const at = this.ending(); this.stage = 1; this.result = this.verdict(); if (!at) return false; this.go(at); return true; }
  /** hired or not, and the kind and concrete reason. */
  verdict() {
    const s = this.s, low = METERS.reduce((a, b) => s[b] < s[a] ? b : a), forced = this.forced, hired = forced ? forced === 'hired' : this.total >= this.pass.total && s[low] >= this.pass.floor;
    const why = hired ? '' : this.why || this.script.why?.[low] || { craft: 'They liked you, but they still do not know if you can do the work.', fit: 'They believe you can do the work, but not that you would enjoy doing it with them.', nerve: 'They liked your ideas, but every time they pushed, you let go of them.' }[low];
    return { hired, why, low, craft: Math.round(s.craft), fit: Math.round(s.fit), nerve: Math.round(s.nerve), total: Math.round(this.total) };
  }
  /** The first node of the ending that fits, or null. `ends: { hired: [{ needs, then }], failed: [{ low: 'craft', then }] }`; else nodes named hired and failed. */
  ending() { const v = this.verdict(), k = v.hired ? 'hired' : 'failed', e = (this.dream && this.script.dream.ends || this.script.ends)?.[k]?.find(e => holds(e.needs, this.s) && (!e.low || e.low === v.low)); if (e?.why) this.why = e.why; return e?.then || (this.nodes[k] ? k : null); }
}
/** Share of a task that is right, 0..1, from what the player gave: order, pick, spot: indices; match: for each left its right; slider: a number. */
export function grade(t, a) {
  if (t.kind === 'slider') { const [lo, hi] = t.best, [a0, b0] = t.fair || [lo - (hi - lo), hi + (hi - lo)]; return a >= lo && a <= hi ? 1 : a >= a0 && a <= b0 ? .6 : 0; }
  if (t.kind === 'spot') return list(t.right).includes(a) ? 1 : list(t.near).includes(a) ? .5 : 0;
  if (t.kind === 'match') { const n = t.pairs.filter((p, i) => a[i] === p).length; return n === 1 && t.pairs.length === 3 && t.right.length === 3 ? .5 : n / t.pairs.length; } // with three answers for three nobody can have two right: one is halfway
  if (t.kind === 'pick') { const R = list(t.right), hit = a.filter(i => R.includes(i)).length, wrong = a.length - hit; return Math.max(0, (hit - wrong * .5) / R.length); }
  let good = 0, all = 0; for (let i = 0; i < t.right.length; i++) for (let j = i + 1; j < t.right.length; j++) { all++; if (a.indexOf(t.right[i]) < a.indexOf(t.right[j])) good++; } return Math.max(0, good / all * 2 - 1); // order: pairs the right way round
}
const text = (e, n, w, v, max) => { if (typeof v !== 'string' || !v.trim()) e.push(`${n}: ${w} is missing`); else if (v.length > max) e.push(`${n}: ${w} has ${v.length} letters, at most ${max}`); };
/** Mistakes in a script: errors stop it from being played, warnings do not. */
export function check(q) {
  const e = [], w = [], P = q.people || {}, all = { ...q.nodes, ...q.dream?.nodes }, ids = new Set(Object.keys(all)), aim = (n, id, what) => { if (id !== END && !ids.has(id)) e.push(`${n}: ${what} leads to "${id}", which does not exist`); };
  if (!q.company) e.push('company is missing'); for (const k of ['title', 'url', 'seen']) if (!q.role?.[k] && !(q.masked && k === 'url')) e.push(`role.${k} is missing`); /* with made-up names there is no link to the real job */ if (!ROOMS.includes(q.room)) e.push(`room "${q.room}" is not one of ${ROOMS}`); for (const s of [q.start, q.dream?.start || []].flat()) if (!ids.has(s)) e.push(`start "${s}" does not exist`); if (!Object.keys(P).length || Object.keys(P).length > 3) e.push('one to three people');
  for (const [k, p] of Object.entries({ ...P, ...q.dream?.people })) for (const f of ['name', 'title']) if (!p[f]) e.push(`people.${k}.${f} is missing`);
  const sets = new Set((q.hints || []).map(h => h.id)), needs = []; const need = (n, x) => list(x).forEach(f => { if (typeof f === 'string') needs.push([n, f.replace('!', '')]); else for (const k in f) if (!METERS.includes(k)) e.push(`${n}: needs has unknown meter ${k}`); }), add = (n, a) => { for (const k in a || {}) if (!METERS.includes(k)) e.push(`${n}: add has unknown meter ${k}`); else if (Math.abs(a[k]) > 25) w.push(`${n}: ${k} ${a[k]} is a very big step`); };
  for (const f of ['silent', 'again', 'lift', 'stairs']) sets.add(f); // set by the engine
  for (const [id, n] of Object.entries(all)) {
    if (!n.routes || n.say || n.options) { if (!['you', 'both'].includes(n.who) && !P[n.who] && !q.dream?.people?.[n.who]) e.push(`${id}: who "${n.who}" is nobody`); if (!n.says || n.say) text(e, id, 'say', n.say, 320); if (n.say?.length > 220) w.push(`${id}: ${n.say.length} letters are long for one breath`); }
    for (const s of n.says || []) { text(e, id, 'says', s.say, 320); need(id, s.needs); } for (const d of String(n.do || '').split(' ')) if (d && !DOES.includes(d)) e.push(`${id}: do "${d}" is not one of ${DOES}`); if (n.shot && !SHOTS.includes(n.shot)) e.push(`${id}: shot "${n.shot}" is not one of ${SHOTS}`);
    for (const r of n.routes || []) { aim(id, r.then, 'a route'); need(id, r.needs); } if (n.then) aim(id, n.then, 'then'); if (n.late) aim(id, n.late, 'late'); list(n.sets).forEach(f => sets.add(f)); add(id, n.add);
    if (n.options) { if (n.options.length < 2 || n.options.length > 6) w.push(`${id}: ${n.options.length} options (2 to 6 fit the screen)`); if (n.options.every(o => o.needs || o.secret)) e.push(`${id}: every option has a condition: the player could stand there with none`); for (const o of n.options) { text(e, id, 'option', o.text, 130); if (!TONES.includes(o.tone)) e.push(`${id}: tone "${o.tone}" is not one of ${TONES}`); if (!o.then && !n.then) e.push(`${id}: option "${o.text}" leads nowhere`); if (o.then) aim(id, o.then, 'an option'); add(id, o.add); list(o.sets).forEach(f => sets.add(f)); need(id, o.needs); if (o.secret) needs.push([id, o.secret]); } }
    if (n.task) { const t = n.task, bad = m => e.push(`${id}: task ${t.kind}: ${m}`); if (n.options) bad('a node has options or a task, not both'); if (!KINDS.includes(t.kind)) bad(`is not one of ${KINDS}`); if (!t.ask) bad('ask is missing'); if (t.kind === 'order' && [...(t.right || [])].sort((a, b) => a - b).join() !== (t.items || []).map((_, i) => i).join()) bad('right must name every item once'); if (t.kind === 'spot' && (!t.lines?.length || list(t.right).some(i => !(i >= 0 && i < t.lines.length)) || !list(t.right).length)) bad('needs lines and right (counted from 0)'); if (t.kind === 'pick' && (!t.items?.length || !list(t.right).length)) bad('needs items and right'); if (t.kind === 'match' && (t.left?.length !== t.pairs?.length || t.pairs?.some(i => !t.right?.[i]))) bad('needs left, right and pairs'); if (t.kind === 'slider' && (t.best?.length !== 2 || !(t.max > t.min))) bad('needs min, max and best [from, to]'); for (const r of ['good', 'ok', 'bad']) { if (t[r]?.then) aim(id, t[r].then, r); else if (!n.then) bad(`${r} leads nowhere`); add(id, t[r]?.add); list(t[r]?.sets).forEach(f => sets.add(f)); } list(t.sets).forEach(f => sets.add(f)); }
    if (n.end && !['hired', 'failed'].includes(n.end)) e.push(`${id}: end is hired or failed`);
  }
  for (const g of q.goals || []) if (g.flag) needs.push(['goals', g.flag.replace('!', '')]); for (const k of ['hired', 'failed']) for (const x of q.ends?.[k] || []) { if (x.then) aim('ends', x.then, k); need('ends', x.needs); } for (const [n, f] of needs) if (!sets.has(f)) e.push(`${n}: asks for "${f}", which nothing ever sets`);
  return { errors: [...new Set(e)], warnings: [...new Set(w)] };
}
/**
 * Plays every way through a script, all at once: wave after wave of [where, what is remembered, meters], with how many ways lead there and how likely each is for somebody who chooses blindly.
 * Tasks count as good .35, ok .35, bad .3. Gives { ways, hired (share of blind players), waysHired, seen, longest, shortest, loops, ends }.
 */
export function explore(script, { dream = false, known = [], limit = 12000, seed = 4711 } = {}) {
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, seen = new Set(), ends = {}, key = t => t.at + '|' + [...t.s.flags].sort().join() + '|' + METERS.map(m => Math.round(t.s[m] / 2)).join() + '|' + (t.stage || 0), fork = t => { const c = Object.create(Talk.prototype); Object.assign(c, t, { s: { ...t.s, flags: new Set(t.s.flags) }, said: [] }); return c; };
  let wave = new Map(), out = { ways: 0, waysHired: 0, hired: 0, lost: 0, longest: 0, shortest: 1e9, sampled: false, loops: false, steps: 0 }; const first = new Talk(script, { dream, known }); wave.set(key(first), { t: first, n: 1, p: 1 });
  for (let step = 0; wave.size && step < 260; step++) { let next = new Map(); const push = (t, n, p) => { const k = key(t), o = next.get(k); if (o) { o.n += n; o.p += p; } else next.set(k, { t, n, p }); };
    for (const { t, n, p } of wave.values()) {
      if (t.at === END) { if (t.closing()) { push(t, n, p); continue; } const v = t.result, k = (v.hired ? 'hired' : 'failed') + ' by ' + t.lastAt; out.ways += n; out.longest = Math.max(out.longest, step); out.shortest = Math.min(out.shortest, step); if (v.hired) { out.hired += p; out.waysHired += n; } ends[k] = (ends[k] || 0) + p; continue; }
      const N = t.enter(); if (!N) { out.lost += p; continue; } seen.add(t.at); t.lastAt = t.at;
      if (N.options) { const O = t.options; if (!O.length) { out.lost += p; continue; } const late = N.seconds ? .07 : 0; if (late) { const c = fork(t); c.late(); push(c, n, p * late); } for (const o of O) { const c = fork(t); c.choose(o); push(c, n, p * (1 - late) / O.length); } } else if (N.task) for (const [a, q] of [[1, .35], [.6, .35], [0, .3]]) { const c = fork(t); c.done(a); push(c, n, p * q); } else { const c = fork(t); c.next(); push(c, n, p); } }
    if (next.size > limit) { // too many: a fair draw. Likely ones stay as they are, of the others some are drawn and stand for the rest, so that the shares stay right
      out.sampled = true; const A = [...next.values()], cut = A.reduce((q, x) => q + x.p, 0) / limit; next = new Map(); let sum = rnd() * cut, i = 0; for (const x of A) { if (x.p >= cut) { next.set(i++, x); continue; } sum += x.p; if (sum >= cut) { sum -= cut; next.set(i++, { t: x.t, n: x.n * cut / x.p, p: cut }); } } } wave = next; out.steps = step; }
  if (wave.size) out.loops = true; const all = new Set(Object.keys(first.nodes)); out.seen = [...seen]; out.unreached = [...all].filter(x => !seen.has(x) && !(first.nodes[x].routes && !first.nodes[x].say)); out.ends = ends; return out;
}
/** Seconds a line takes when no voice file is there. */
export const breath = say => Math.max(1.4, Math.min(14, .7 + String(say).replace(/[.,;:!?]+/g, m => m + '  ').length * .058));
