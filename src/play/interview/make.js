// Puts an interview together for any company and any of its jobs, out of three things:
//   the firm    public/data/interviews/<id>.json: what it does, for whom, two invented people, its own scenes, its open jobs
//   the kit     src/play/interview/kit/<family>.js: questions, tasks and pressure for one kind of work
//   the common  src/play/interview/kit/common.js: the advert, an application without one, pay
// The same firm, job, number of tries and memory always give the same interview; another try gives other questions, and scenes the player has not had yet come first. Runs without a picture; tools/interviews.mjs checks every one. Format: docs/INTERVIEW-KIT.md
import { COMMON } from './kit/common.js'; import { FAMILIES } from './families.js';
export { FAMILIES };
export const kitOf = async family => (await import(`./kit/${family}.js`)).default;
const hash = s => [...String(s)].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261), up = s => s && s[0].toUpperCase() + s.slice(1), IDS = new Set(['who', 'then', 'late', 'do', 'shot', 'tone', 'sets', 'needs', 'secret', 'kind', 'flag', 'id', 'at', 'person', 'gender', 'low']);

/** Words in braces replaced: {customer} by firm.slots.customer, {Customer} the same with a capital. An unknown word throws, so that no brace is ever read aloud. */
export function fill(x, slots) {
  if (typeof x === 'string') return x.replace(/\{(\w+)\}/g, (_, k) => { const v = slots[k] ?? (/^[A-Z]/.test(k) ? up(slots[k[0].toLowerCase() + k.slice(1)]) : undefined); if (v === undefined) throw new Error(`no word for {${k}}`); return v; });
  if (Array.isArray(x)) return x.map(q => fill(q, slots)); if (!x || typeof x !== 'object') return x; return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, IDS.has(k) ? v : fill(v, slots)]));
}
/** The nodes of a piece under names of their own; '>' leads to `next`. */
function lay(piece, tag, next) {
  const name = id => id === '>' ? next : id === 'end' ? 'end' : `${tag}_${id}`, out = {}, turn = n => { const o = { ...n }; for (const k of ['then', 'late']) if (o[k]) o[k] = name(o[k]); if (o.routes) o.routes = o.routes.map(r => ({ ...r, then: name(r.then) })); if (o.options) o.options = o.options.map(q => ({ ...q, then: name(q.then || '>') })); if (o.task) { o.task = { ...o.task }; for (const k of ['good', 'ok', 'bad']) if (o.task[k]?.then) o.task[k] = { ...o.task[k], then: name(o.task[k].then) }; } if (!o.then && !o.options) o.then = next; return o; };
  for (const [id, n] of Object.entries(piece.nodes)) out[name(id)] = turn(n); return { first: name(piece.start || Object.keys(piece.nodes)[0]), nodes: out };
}
/** Decoys for "which of these lines is in our advert": duties of other trades, always the same for the same job. */
function decoys(job, n, seed) { const L = COMMON.decoys.filter(d => d.of !== job.family); return Array.from({ length: n }, (_, i) => L[(seed + i * 3) % L.length].text); }

/**
 * The script (docs/INTERVIEW.md) for one job at one firm.
 * job: { title, url, seen, team, family, must: [3 things the advert asks for], duties: [2 or 3 things one does there] }; without `url` it is an application nobody asked for, and must and duties may be missing.
 */
export function make(firm, job, kit, tries = 0, seen = {}) {
  const seed = hash(firm.id + '|' + job.title) + tries, used = [], pick = (name, L, not) => { const at = i => (i - seed % L.length + L.length) % L.length, i = L.map((_, i) => i).filter(i => i !== not).sort((a, b) => (seen[`${name}.${a}`] || 0) - (seen[`${name}.${b}`] || 0) || at(a) - at(b))[0]; used.push(`${name}.${i}`); return i; }, /* the scene of this list the player has had least often */ real = !!job.url && job.must?.length >= 3 && job.duties?.length >= 2, D = real ? job.duties.slice(0, 2) : [], dec = real ? decoys(job, 3, seed) : [], shift = seed % 5, L = [...D, ...dec], five = L.map((_, i) => L[(i + shift) % L.length]);
  const slots = { ...firm.slots, firm: firm.name, role: job.title, trade: kit.trade, a: firm.people.a.name.split(' ')[0], b: firm.people.b.name.split(' ')[0], ...pronouns(firm.people), ...(real ? { must1: job.must[0], must2: job.must[1], must3: job.must[2], duty1: D[0], duty2: D[1], line0: five[0], line1: five[1], line2: five[2], line3: five[3], line4: five[4] } : {}) };
  const F0 = job.family, ask = pick(F0 + '.ask', kit.ask), push = seed % 3 ? kit.push[pick(F0 + '.push', kit.push)] : kit.ask[pick(F0 + '.ask', kit.ask, ask)], order = [['hello', firm.hello], real ? ['advert', COMMON.advert[pick('advert', COMMON.advert)]] : ['why', COMMON.uninvited[pick('why', COMMON.uninvited)]], ['case', firm.case], ['ask', kit.ask[ask]], ['task', kit.task[pick(F0 + '.task', kit.task)]], ['push', push], ['doubt', firm.doubt], ['pay', COMMON.pay[pick('pay', COMMON.pay)]], ['yours', firm.yours]], nodes = {}, goals = []; let next = 'end', start;
  for (const [tag, piece] of order.reverse()) { const p = lay(piece, tag, next); Object.assign(nodes, p.nodes); next = start = p.first; if (piece.goal) goals.unshift(piece.goal); }
  if (real) for (const n of Object.values(nodes)) if (n.task?.right === 'advert') n.task = { ...n.task, right: [0, 1].map(i => five.indexOf(D[i])), count: 2 };
  const F = firm.failed; Object.assign(nodes, { hired: { do: 'laugh stand shake', shot: 'two', ...firm.hired[0], then: 'hired2' }, hired2: { do: 'shake', shot: 'close', ...firm.hired[1] } }); for (const k of ['craft', 'fit', 'nerve']) nodes['no_' + k] = { who: F[k].who, say: F[k].say, do: 'stand shake', shot: 'close' };
  const opened = new Set(JSON.stringify(nodes).match(/"secret":"\w+"/g) || []), people = Object.fromEntries(['a', 'b'].map(k => [k, { ...firm.people[k], invented: !firm.people[k].person }]));
  return fill({ made: people.a.invented && people.b.invented, scenes: used, company: firm.id, name: firm.name, color: firm.color, gift: firm.gift, role: { title: job.title, team: job.team || FAMILIES[job.family], url: job.url || firm.site || 'https://', seen: job.seen || firm.seen }, room: firm.room, people, ...(firm.receptionist ? { receptionist: firm.receptionist } : {}), posters: firm.posters, boardTitle: firm.board,
    goals: goals.slice(0, 3), hints: firm.hints.filter(h => opened.has(`"secret":"${h.id}"`)), start, pass: { total: 62, floor: 36 }, nodes,
    ends: { hired: [{ then: 'hired' }], failed: ['craft', 'fit', 'nerve'].map(k => ({ low: k, then: 'no_' + k, why: F[k].why })) } }, slots);
}
const files = new Map(), pronouns = P => Object.fromEntries(['a', 'b'].flatMap(k => { const f = /^f/i.test(P[k].voice?.gender || ''); return [[k + 'He', f ? 'she' : 'he'], [k + 'His', f ? 'her' : 'his'], [k + 'Him', f ? 'her' : 'him']]; })); // {aHe} {bHis} {AHe}: a line may speak about the other one
/** What a firm needs for its interviews, or null when there is no file for it. */
export const firmOf = id => { if (!files.has(id)) files.set(id, fetch(`./data/interviews/${id}.json`).then(r => r.ok ? r.json() : null).catch(() => { files.delete(id); return null; })); return files.get(id); };
/** Fetches all and makes the script. */
export async function script(id, job, tries, seen) { const f = await firmOf(id); if (!f) throw new Error('no interview file for ' + id); const J = f.jobs.find(j => j.title === job.title) || job; return make(f, J, await kitOf(J.family), tries, seen); }
