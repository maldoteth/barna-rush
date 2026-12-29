// The Guardia Urbana, one to three stars. Bad deeds add up and are forgotten in time. At two an officer on foot whistles; at three motorbikes follow (patrol.js), until they are shaken off or the fine is on the meter.
import { clamp } from '../data.js'; import { emit } from './bus.js'; import { Patrol } from './patrol.js';
export const FINE = 15;
export class Heat {
  constructor(o) { Object.assign(this, o); this.v = 0; this.stars = 0; this.calm = 0; this.patrol = new Patrol(o); }
  /** The first of those behind her, if there are any. */
  get cop() { return this.patrol.units[0]?.item || null; }
  get coming() { return this.patrol.coming; }
  add(k) { if (this.off) return; this.v = clamp(this.v + k, 0, 3.4); this.calm = 0; this.count(); }
  /** A phone was taken, and n are in the bag: three stars at once. */
  steal(n) { if (this.off) return; this.v = 3.4; this.calm = 0; const fresh = this.stars < 3; this.stars = 3; this.patrol.start(n); if (fresh) this.chase(true); }
  count() { const n = this.v >= 3 ? 3 : this.v >= 1.8 ? 2 : this.v >= .9 ? 1 : 0; if (n > this.stars) { this.stars = n; if (n === 2) this.whistle(); if (n === 3) { this.patrol.start(0); this.chase(false); } } else if (!this.cop && this.v < [0, .5, 1.3, 2.4][this.stars]) this.stars = Math.max(0, this.stars - 1); }
  chase(theft) { this.trill(); if (!theft) this.hud.pop('Guardia Urbana!', 0, { note: 'Shake them off, or it goes on the meter' }); emit('chase', {}); }
  trill() { for (let i = 0; i < 7; i++) this.sound.ping(i & 1 ? 2350 : 2080, .07, .05, 'triangle', i * .045); this.sound.ping(2250, .35, .05, 'triangle', .34); }
  /** An officer on the pavement ahead blows the whistle; if none is near, one was just round the corner. */
  whistle() {
    const P = this.bike.pos, F = this.traffic.people, [fx, fz] = this.bike.fwd(); let c = F.p.find(p => p.id === 'guardia' && Math.hypot(p.x - P.x, p.z - P.z) < 40);
    if (!c) for (let i = 0; i < 40 && !c; i++) { const a = 9 + (i % 8) * 2, s = (i & 1 ? 1 : -1) * (3 + (i >> 3) * 1.6), x = P.x + fx * a - fz * s, z = P.z + fz * a + fx * s; if (this.streets.surface(x, z) >= 1 && !this.streets.resolve({ x, z }, .5) && !this.streets.bumpPosts({ x, z }, .4)) { const yaw = Math.atan2(P.x - x, z - P.z), q = this.streets.nearest(x, z, 30, 6); if (!q) break; c = F.make?.({ id: 'guardia', x, z, yaw, mode: 'stand', how: 'work', home: [x, z, yaw], until: (F.clock || 0) + 20, /* and then on along this street */ e: q.e, s: q.s, sd: (x - q.x) * -q.dz + (z - q.z) * q.dx > 0 ? 1 : -1, dir: 1, off: clamp(q.d - this.streets.w[q.e] / 2, .6, 4), sp: 1.2 }); } }
    this.trill(); this.hud.pop('“Ei, tu!”', 0, { note: 'The Guardia Urbana has seen you' });
  }
  clear() { this.v = 0; this.stars = 0; this.patrol.stop(); this.patrol.way.length = 0; }
  /** She got off the bike, or left it: nobody is behind her any more, and what was in the basket is gone with it. */
  left() { const p = this.patrol; if (!p.on && !p.coming) return; const theft = p.force > 0; this.clear(); if (theft) emit('abandoned', {}); }
  update(dt) {
    const p = this.patrol; this.calm += dt; p.track(); p.settle(dt); if (!p.on) { if (this.calm > 5 && !p.coming) { this.v = Math.max(0, this.v - dt * .035); this.count(); } return; }
    p.update(dt); if (p.caught >= 1) this.fine(); else if (p.lost >= 1) this.away();
  }
  fine() { const T = this.trip(); T.fines = (T.fines || 0) + FINE; this.v = 0; this.stars = 0; this.bike.v = 0; this.patrol.rest(); this.hud.pop(`Multa: €${FINE}`, 0, { note: 'It is on the meter. Drive nicely' }); this.sound.ping(330, .4, .07, 'square'); emit('fined', { euros: FINE }); }
  away() { this.v = .4; this.stars = 0; this.patrol.rest(); this.score.city('Shaken off', 250, 'They stopped for a coffee'); emit('escaped', {}); }
}
