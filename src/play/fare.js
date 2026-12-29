// What the hire costs. Bicing, electric bike, flat rate since 16 January 2026 (bicing.barcelona/tarifes, seen 25 December 2026).
// Read as: 0.40 for the first half hour as a whole; 1.04 for every further half hour that has begun, up to two hours; 5.75 for every hour that has begun after that.
import { mine } from '../hire/brands.js';
export const FIRST = .4, HALF = 1.04, HOUR = 5.75, REST = 5; // REST: minutes a bike stays locked after it was docked
const cents = v => Math.round(v * 100) / 100;
/** Minutes on the meter of a hire. Bicing counts half hours, so its meter runs `fast` times as quickly as our clock; the others count single minutes, and theirs are as long as ours. */
export const metered = (trip, fast) => trip.t * (mine().tariff ? 1 : fast) / 60;
/** The bill after so many minutes: [[what, euros], ...] */
export function bill(min, fines = 0) {
  const T = mine().tariff; if (T) { const n = Math.max(1, Math.ceil(min - 1e-9)); return [...(T[0] ? [['To unlock', T[0]]] : []), [`${n} × minute at €${T[1].toFixed(2)}`, cents(n * T[1])], ...(fines ? [['Guardia Urbana', cents(fines)]] : [])]; }
  const L = [['First 30 minutes', FIRST]], halves = Math.max(0, Math.min(3, Math.ceil((min - 30) / 30 - 1e-9))), hours = Math.max(0, Math.ceil((min - 120) / 60 - 1e-9));
  if (halves) L.push([`${halves} × 30 minutes more`, cents(halves * HALF)]);
  if (hours) L.push([`${hours} × hour after 2 h`, cents(hours * HOUR)]);
  if (fines) L.push(['Guardia Urbana', cents(fines)]);
  return L;
}
export const fare = (min, fines = 0) => cents(bill(min, fines).reduce((a, q) => a + q[1], 0));
/** Minutes until the price goes up again. */
export const left = min => mine().tariff ? 1 - min % 1 : min < 120 ? 30 - min % 30 : 60 - (min - 120) % 60;
export const hours = min => `${Math.floor(min / 60)}:${String(Math.floor(min % 60)).padStart(2, '0')}`;
