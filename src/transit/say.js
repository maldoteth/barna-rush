// What the voice on board says, word for word as it is to be spoken, in Catalan. Shown as captions until somebody records it: `script()` lists every sentence once, with the name of the file it would be.
import { T } from './timetable.js';
const NUM = { 1: 'u', 2: 'dos', 3: 'tres', 4: 'quatre', 5: 'cinc', 9: 'nou', 10: 'deu', 11: 'onze' }, slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} i ${a.at(-1)}`;
/** Names as they are spoken: "Guinardó | Hospital de Sant Pau" has a pause, not a bar. */
export const spoken = n => n.replace(/\s*\|\s*/g, ', ').replace(/\bPl\.\s*/g, 'Plaça ').replace(/\bPg\.\s*/g, 'Passeig ');
/** Which lines one changes to at a station: metro by number, the trains of the Generalitat as one. */
export function links(station, line) {
  const s = T.stations.get(station), L = (s?.lines || []).filter(l => l !== line.id).map(l => T.lines.find(q => q.id === l)).filter(l => l && l.kind !== 'bus'), metro = [...new Set(L.filter(l => l.op === 'tmb' && l.kind === 'metro').map(l => +l.id.replace(/\D/g, '')))].sort((a, b) => a - b), out = [];
  if (metro.length) out.push(`${metro.length > 1 ? 'les línies' : 'la línia'} ${list(metro.map(n => NUM[n] || n))}`); if (line.op !== 'fgc' && L.some(l => l.op === 'fgc' && l.kind === 'rail')) out.push('Ferrocarrils de la Generalitat'); if (L.some(l => l.kind === 'funicular')) out.push('el funicular'); return out;
}
export const next = (name, change, last) => `Propera estació: ${spoken(name)}.${change.length ? ` Enllaç amb ${list(change)}.` : ''}${last ? ' Final de trajecte.' : ''}`;
export const here = name => `${spoken(name)}.`;
export const END = 'Final de trajecte. Us preguem que baixeu del tren.', DOORS = 'Atenció: es tanquen les portes.', GAP = 'Atenció a la distància entre el tren i l’andana.';
/** Everything there is to record: [{ file, text }] */
export function script() { const M = new Map([['final', END], ['portes', DOORS], ['distancia', GAP]]); for (const P of T.patterns) if (!P.bus) P.stops.forEach((s, i) => { const t = next(T.stations.get(s.station)?.name || s.name, s.station ? links(s.station, P.line) : [], i === P.stops.length - 1); if (i) M.set(`${slug(P.line.id)}-${slug(s.name)}${i === P.stops.length - 1 ? '-final' : ''}`, t); }); return [...M].map(([file, text]) => ({ file, text })); }
