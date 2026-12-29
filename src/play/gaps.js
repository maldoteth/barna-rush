// Named gaps: a real place, and the trick that belongs to it. Worth points inside the chain, so they are lost like the rest in a fall.
import { GAPS } from './spots.js'; import { on } from './bus.js';
export class Gaps {
  constructor(o) {
    Object.assign(this, o); this.t = 0; this.last = {}; this.at = 0; this.street = ''; this.seg = 0; this.from = 0;
    on('landed', e => { for (const g of GAPS) if (g.how === 'over' && e.span > 1.6) { const dx = e.x - e.x0, dz = e.z - e.z0, u = Math.max(0, Math.min(1, ((g.x - e.x0) * dx + (g.z - e.z0) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(e.x0 + dx * u - g.x, e.z0 + dz * u - g.z) < g.r) this.give(g); } });
    on('trick', e => { const P = this.bike.pos; for (const g of GAPS) if (g.how === 'air' && e.id === g.trick && Math.hypot(P.x - g.x, P.z - g.z) < g.r) this.give(g); });
    on('wheeling', e => this.along('wheel', e)); on('grinding', e => this.along('grind', e));
  }
  along(how, e) { const P = this.bike.pos; for (const g of GAPS) if (g.how === how && g.x !== undefined && Math.hypot(P.x - g.x, P.z - g.z) < g.r) this.give(g); if (this.t - this.at > .3) { this.at = this.t; const [fx, fz] = this.bike.fwd(), s = this.streets.where(P.x, P.z, fx, fz).street; if (s !== this.street || e.dist < this.seg) this.from = e.dist; this.street = s; this.seg = e.dist; for (const g of GAPS) if (g.how === how && g.street?.test(s) && e.dist - this.from >= g.n) this.give(g); } }
  give(g) { if (this.t - (this.last[g.id] ?? -99) < 15) return; this.last[g.id] = this.t; const L = this.saved.gaps, first = !L.includes(g.id); if (first) L.push(g.id); this.score.add('gap:' + g.id, g.name, g.pts, { gap: true }); this.tricks.since = 0; this.hud.pop(g.name, g.pts, { gap: true, note: first ? `${L.length} of ${GAPS.length} gaps` : '' }); this.sound.ping(1175, .3, .05, 'triangle'); this.tally('gap:' + g.id, 1); }
  update(dt) { this.t += dt; }
}
