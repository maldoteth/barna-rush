// Runs beside the game: cuts the ground where the land bends (cutBeside() in land.js).
import { cutOn, compact } from './land-grid.js';
let land = null;
onmessage = e => {
  const m = e.data; if (m.land) { land = m.land; return; }
  const T = m.tidy ? compact(m.P, m.I) : m.I, r = cutOn(land, m.P, T, { n: [m.N, 3] }, m.ox, m.oz, m.tol, m.rim), N = r.more.n[0], I = r.P.length / 3 > 65535 ? Uint32Array.from(r.I) : Uint16Array.from(r.I);
  postMessage({ P: r.P, N, I, T }, [...new Set([r.P.buffer, N.buffer, I.buffer])]);
};
