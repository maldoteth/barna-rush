import { PEOPLE, CLOTHES, HELMETS, personOf, wearable } from './people.js';
import { nameFor, madeUp } from './names.js';

const KEY = 'volta-me', any = L => Math.floor(Math.random() * L.length), pick = L => L[any(L)], place = (n, L) => Number.isInteger(n) && n >= 0 && n < L.length;
const outfit = p => ({ person: p.id, top: p.top, bottom: p.bottom, shoes: p.shoes, helmet: p.helmet });
const keep = (key, o) => { try { localStorage.setItem(key, JSON.stringify(o)); } catch {} };
const stored = key => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };

/** Whom chance has made one at the first visit, one stays. `coat` was the colour of the jacket when there was nothing else to choose. */
function start() {
  const query = new URLSearchParams(location.search); if (query.has('film')) return { name: 'Rosie', own: true, ...outfit(PEOPLE[0]) };
  const was = stored(KEY), as = PEOPLE.find(p => p.id === query.get('as')), known = PEOPLE.find(p => p.id === was.person), one = outfit(as || known || pick(PEOPLE));
  const m = { name: nameFor(was.name), own: !!was.own, ...one }; if (known && !as) { if (wearable('top', ['jacket', was.coat])) m.top = ['jacket', was.coat]; for (const [k] of CLOTHES) if (wearable(k, was[k])) m[k] = was[k]; if (place(was.helmet, HELMETS)) m.helmet = was.helmet; }
  if (!known && !as) keep(KEY, m); return m;
}
export const me = globalThis.ME ??= start();
/** Takes over what is new in o, keeps it, and tells everybody who listens for `me`. */
export function change(o) { Object.assign(me, o); keep(KEY, me); dispatchEvent(new Event('me')); }
/** Somebody else, by chance, never the same twice running, in clothes whose colours differ from each other. A typed name stays. */
export function shuffle() {
  const worn = {}, used = new Set(); for (const [k, , styles, colours] of CLOTHES) { const i = pick(colours.map((c, i) => i).filter(i => !used.has(colours[i][0]))); used.add(colours[i][0]); worn[k] = [pick(styles)[0], i]; }
  change({ person: pick(PEOPLE.filter(q => q.id !== me.person)).id, ...worn, helmet: Math.random() < .55 ? 0 : 1 + any(HELMETS.slice(1)), ...(me.own ? {} : { name: madeUp() }) });
}
/** What src/hero.js needs to know of a choice: { person, top, bottom, shoes, helmet } with the colours themselves; helmet null for none. */
export const lookOf = m => ({ person: m.person, ...Object.fromEntries(CLOTHES.map(([k, , , colours]) => [k, [m[k][0], colours[m[k][1]][1]]])), helmet: HELMETS[m.helmet]?.[1] ?? null });
/** The list of files the first ride asks for (src/first.js, made with Rosie) for the person who really rides. */
export const forMe = names => { const cut = personOf(me.person).cut ? '-m' : '', mine = { jacket: me.top[0], jeans: me.bottom[0], trainers: me.shoes[0] }; return names.map(n => n === 'heads/rosie.bin' ? `heads/${me.person}.bin` : n.replace(/^wear\/(jacket|jeans|trainers)(-n)?(\.\w+)$/, (w, piece, n = '', end) => { const c = piece === 'trainers' ? '' : cut, to = mine[piece]; return `wear/${to === 'stripes' && (n || end === '.json') ? 'jumper' : to}${c}${n}${end}`; })); };
