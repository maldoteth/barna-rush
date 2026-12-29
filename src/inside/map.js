// The plan of the temple on the small map, in the place of the streets: it stands in for src/play/map-tiles.js while one is inside.
import { DOORS, FRAME, corners } from './plan.js';
const DAY = { ground: '#d9d0bd', floor: '#fbf6ea', wall: '#8a7355', column: '#a88b62', bench: '#d8c6a3', gold: '#c79a34', sign: '#10307a' }, NIGHT = { ground: '#171c26', floor: '#2a3140', wall: '#7f8ba3', column: '#8d9ab4', bench: '#3d4657', gold: '#d9b45a', sign: '#a9c1ff' };

export class Plan2d {
  constructor(I) { this.I = I; }
  /** As Tiles.draw: x, z of the world in the middle cx, cy of a canvas, k points to the metre. */
  draw(g, x, z, k, cx, cy, w, h, night) {
    const P = this.I.room.plan, C = night ? NIGHT : DAY, ring = R => { g.beginPath(); R.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); }; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C.ground; g.fillRect(0, 0, w, h); const c = Math.cos(FRAME.yaw) * k, s = Math.sin(FRAME.yaw) * k; g.setTransform(c, s, -s, c, cx + (FRAME.x - x) * k, cy + (FRAME.z - z) * k); g.lineJoin = 'round';
    ring(P.outline); g.fillStyle = C.floor; g.fill(); g.strokeStyle = C.wall; g.lineWidth = 1.3; g.stroke(); g.fillStyle = C.bench; for (const b of P.benches) { ring(corners(b)); g.fill(); } g.fillStyle = C.gold; for (const o of P.obstacles) { if (o.ring && o.h > .6) { ring(o.ring); g.fill(); } } if (P.baldachin) { g.beginPath(); g.arc(P.baldachin.x, P.baldachin.z, P.baldachin.r, 0, 7); g.strokeStyle = C.gold; g.lineWidth = .5; g.stroke(); } g.fillStyle = C.column; for (const q of P.columns) { g.beginPath(); g.arc(q.x, q.z, q.r * .9, 0, 7); g.fill(); }
    g.strokeStyle = C.floor; g.lineWidth = 2; for (const d of DOORS) { g.beginPath(); g.moveTo(d.x - d.half, d.z); g.lineTo(d.x + d.half, d.z); g.stroke(); } const signs = this.I.parts.find(p => p.at)?.at || []; g.fillStyle = C.sign; for (const q of signs) { g.beginPath(); g.arc(q.x, q.z, .7, 0, 7); g.fill(); } g.setTransform(1, 0, 0, 1, 0, 0);
  }
}
