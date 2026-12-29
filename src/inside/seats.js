// Sitting down on the benches: E beside one, E or a step to stand up.
import { toWorld, turned } from './plan.js'; import { seatOf } from './visitors.js';

export class Seats {
  constructor(I) { this.I = I; this.all = I.room.plan.benches.flatMap(b => { const n = Math.max(1, Math.floor((b.w - .5) / .72)); return Array.from({ length: n }, (_, j) => seatOf(b, j, n)); }); }
  /** The free seat nearest to her, an arm's length away. */
  near() { const [x, z] = this.I.own(), V = this.I.parts.find(p => p.paths); let b = null, bd = 1.35; for (const s of this.all) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd && !V?.mine.some(p => Math.hypot(p.own[0] - s.x, p.own[1] - s.z) < .5)) { bd = d; b = s; } } return b; }
  hint() { const F = this.I.foot; return !F.act && this.near() ? '<kbd class="tap">E</kbd> Sit down' : ''; }
  key(k) {
    if (k !== 'use') return false; const F = this.I.foot, s = !F.act && this.near(); if (!s) return false; const [X, Z] = toWorld(s.x + Math.sin(s.yaw) * .36, s.z - Math.cos(s.yaw) * .36); this.from = [F.pos.x, F.pos.z]; F.glide(); F.pos.set(X, 0, Z); F.sat = s; this.I.G.walk.head = turned(s.yaw); F.play('sit', { high: s.seat, face: turned(s.yaw) }); this.I.ui.hint(F.h = '<kbd class="tap">E</kbd> Stand up. Hold <kbd>L</kbd> to look up'); return true;
  }
  step() { const F = this.I.foot; if (this.from && !F.sat && !F.act) { F.glide(); F.pos.set(this.from[0], 0, this.from[1]); this.from = null; } }
}
