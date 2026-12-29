/** Who plays whom: everybody in an interview gets a person of the library (src/people/head/looks.js) who fits in sex, years and trade, always the same one for the same company, and never two alike in one room. */
import { LOOKS } from '../../people/head/looks.js';
import { houseCompany } from '../../norrsken/entrance.js';

/** What people of a trade wear to work, in the order of preference. */
const WEARS = { lab: ['lab', 'smart'], factory: ['free', 'smart'], glass: ['suit', 'smart'], garden: ['free', 'smart'], loft: ['free', 'smart'] };
const number = text => { let h = [...String(text)].reduce((sum, c) => Math.imul(sum ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return (h ^ h >>> 15) >>> 0; };
const sexOf = p => (p.voice?.gender || p.gender || '')[0]?.toLowerCase();

/** The same head, whatever hair, beard or glasses it wears. */
const twins = (a, b) => LOOKS[a].from === LOOKS[b].from;
/** The one nobody else in the room is, nearest in years and clothes; among equals `key` decides. */
function fitting({ sex, years = 34, wears = [] }, key, taken) {
  const free = Object.entries(LOOKS).filter(([id, q]) => !q.likeness && !q.trains && ![...taken].some(other => twins(other, id)) && (!sex || q.sex === sex));
  const far = ([id, q]) => Math.max(0, Math.abs(q.years - years) - 5) / 5 + (wears.length ? [0, .4][wears.indexOf(q.wears)] ?? 1.4 : 0) + (number(key + id) % 1000) / 1000 * 2;
  const [id] = free.reduce((best, one) => far(one) < far(best) ? one : best);
  taken.add(id);
  return id;
}

/** script: as play() gets it; you: who the player is in looks.js, whose face nobody else may have. Gives everybody in it `person`, the name in looks.js; who has one keeps it. Also the receptionist and the colleague at the bar. */
export function castAll(script, you = 'rosie') {
  const taken = new Set([you]), firm = script.company || script.name, wears = WEARS[script.room] || WEARS.loft, dream = script.dream?.people || {}, all = [...Object.values(script.people), ...Object.values(dream)];
  const desk = script.receptionist || { gender: 'f', name: 'Laia' }, mate = script.colleague || { gender: 'm', name: 'Guillem' };
  if (houseCompany(firm)) for (const id of ['f06', 'f10']) taken.add(id);
  for (const p of [...all, desk, mate]) if (LOOKS[p.person]) taken.add(p.person);
  const same = new Map(), give = (p, want, key) => {
    if (LOOKS[p.person]) return p;
    if (!same.has(key)) same.set(key, fitting(want, firm + key, taken));
    return { ...p, person: same.get(key) };
  };
  const cast = people => Object.fromEntries(Object.entries(people).map(([id, p]) => [id, give(p, { sex: sexOf(p), years: p.voice?.age, wears }, p.name)]));
  return { ...script, people: cast(script.people), ...(script.dream?.people ? { dream: { ...script.dream, people: cast(dream) } } : {}), receptionist: give(desk, { sex: sexOf(desk), years: 30 }, 'desk'), colleague: give(mate, { sex: sexOf(mate), years: 32 }, 'mate') };
}
