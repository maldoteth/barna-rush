// How full the Bicing stations are at this moment, from the operator's open feed (GBFS). Without it, or with an answer that makes no sense, the stations keep what chance gave them.
import { project } from './data.js';
const FEED = 'https://barcelona-sp.publicbikesystem.net/customer/gbfs/v2/en/', ask = async what => { const r = await fetch(FEED + what, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(9000) }); if (!r.ok) throw new Error(`${what}: ${r.status}`); return (await r.json()).data.stations; };
const plain = t => t.normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

/** The share of filled docks for each of our stations: a Map from dock id to { share, bikes, free }. Stations are matched by name, else by the nearest within 90 m. */
export async function fillings(docks) {
  const [where, now] = await Promise.all([ask('station_information'), ask('station_status')]), by = new Map(now.map(s => [s.station_id, s])), out = new Map(), L = where.map(s => { const [x, z] = project(s.lat, s.lon); return { x, z, name: plain(s.name), now: by.get(s.station_id) }; }).filter(s => s.now?.status === 'IN_SERVICE');
  for (const d of docks) {
    const name = plain(d.name || ''); let best = null, bd = 1e9; for (const s of L) { const r = Math.hypot(s.x - d.x, s.z - d.z) - (s.name === name ? 240 : 0); if (r < bd) { bd = r; best = s; } } if (!best || bd > 90) continue;
    const bikes = best.now.num_bikes_available, free = best.now.num_docks_available; if (bikes >= 0 && free >= 0 && bikes + free > 0) out.set(d.id, { share: bikes / (bikes + free), bikes, free });
  }
  return out;
}
/** Fills the docks of a station to this share, spread along the row the same way every time; one bike and one free place are always left, or nobody could hire or return. */
export function fill(d, share, chance) { const n = d.slots.length, k = Math.max(1, Math.min(n - 1, Math.round(share * n))); d.slots.map((q, i) => [chance(d.id, i), q]).sort((a, b) => a[0] - b[0]).forEach(([, q], i) => { q.b.gone = n > 1 && i >= k; }); }
