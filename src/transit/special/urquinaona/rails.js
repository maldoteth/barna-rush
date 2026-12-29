// The open data draw the two tracks of L4 up to .45 m beside where they lie and their height is only reckoned. Within the station they are laid on the measured lines, and eased back beyond the pieces of tunnel the station builds itself, so that trains stand at the edge of these platforms.
import { T, track } from '../../timetable.js';
import { FRAME, RAIL, track as line, FAR, OUT } from './plan.js';

const EASE = 210, SIDE = 45, soft = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export function settle() {
  const c = Math.cos(FRAME.yaw), s = Math.sin(FRAME.yaw);
  T.tracks.forEach((t, i) => {
    if (t.settled || !t.lines.some(l => (l.id ?? l) === 'L4')) return; const P = track(i), n = P.x.length; let hit = false;
    const own = Array.from({ length: n }, (_, k) => { const x = P.x[k] - FRAME.x, z = P.z[k] - FRAME.z; return [x * c + z * s, z * c - x * s]; });
    for (let k = 0; k < n; k++) { const [a, z] = own[k]; if (Math.abs(z) < 30 && Math.abs(a) < 4) hit = true; } if (!hit) return; t.settled = true; for (const q of t.stops) if (q.stop.station === 'urquinaona') q.stop.y = FRAME.y;
    const ins = own.map(([a, z]) => Math.abs(a) < 30 && z >= FAR - 1 && z <= OUT + 1), k0 = ins.indexOf(true), k1 = ins.lastIndexOf(true), up = [k0, k1].map(k => FRAME.y + RAIL - P.y[k]);
    for (let k = 0; k < n; k++) { const far = k < k0 ? P.m[k0] - P.m[k] : k > k1 ? P.m[k] - P.m[k1] : 0; if (far > EASE) continue; const [a, z] = own[k], w = 1 - soft(far / SIDE), b = a + (line(t.dir ? 1 : 0, z) - a) * w; if (far) P.y[k] += up[k < k0 ? 0 : 1] * (1 - soft(far / EASE)); else P.y[k] = FRAME.y + RAIL; P.x[k] = FRAME.x + b * c - z * s; P.z[k] = FRAME.z + b * s + z * c; }
    for (let k = 0; k < n; k++) { const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1), dx = P.x[b] - P.x[a], dz = P.z[b] - P.z[a], l = Math.hypot(dx, dz) || 1; P.tx[k] = dx / l; P.tz[k] = dz / l; P.ty[k] = (P.y[b] - P.y[a]) / (P.m[b] - P.m[a] || 1); }
    t.stub = { station: 'urquinaona', ends: [FAR, OUT].map(z => { const a = line(t.dir ? 1 : 0, z); return { x: FRAME.x + a * c - z * s, z: FRAME.z + a * s + z * c, y: FRAME.y + RAIL }; }) }; // src/transit/tunnel.js begins there
  });
}
