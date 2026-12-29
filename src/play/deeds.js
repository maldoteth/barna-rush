// What a rider does to the city, for better or worse. The street (react.js) tells some of it over the bus; as long as it has not spoken about a thing, this looks for it itself.
import { lightState } from '../streets.js'; import { on, emit } from './bus.js';
const TOURISTS = new Set(['tourist_man', 'tourist_woman', 'beach_man', 'beach_woman']);
export class Deeds {
  constructor(o) {
    Object.assign(this, o); this.heard = {}; this.cool = {}; this.t = 0; this.shouted = -9; this.flock = 0; this.flockAt = -9; this.wrong = 0; this.close = new Map(); this.table = []; this.mine = false; this.birds = new WeakSet();
    for (const k of ['redlight', 'nearmiss', 'pigeons']) on(k, e => { if (!this.mine) { this.heard[k] = true; this[k](e); } });
    on('shout', () => this.shouted = this.t); on('honk', () => this.shouted = this.t); on('finger', () => this.finger()); on('innocent', () => { this.give('Innocent!', -100, 'That was not the thief', .7); }); on('thiefdown', () => this.give('Thief stopped!', 500, 'Bravo! says the Rambla', -1));
  }
  /** Once in so many seconds. */
  once(k, s) { if (this.t - (this.cool[k] ?? -99) < s) return false; this.cool[k] = this.t; return true; }
  give(name, pts, note, heat = 0) { this.score.city(name, pts, note); if (heat) this.heat.add(heat); }
  tell(k, e) { if (this.heard[k]) return; this.mine = true; emit(k, e); this.mine = false; this[k](e); }
  redlight() { if (this.once('red', 3)) { this.give('Daltonisme', 10, 'Red is also a colour', .5); this.tally('redlight', 1); } }
  nearmiss(e) { if (this.tricks.mode !== 'down' && this.once('near', 1.2)) { this.give('De poc!', e.what === 'car' ? 15 : 10, e.what === 'car' ? 'That was close' : '', e.what === 'person' ? .12 : 0); this.tally('nearmiss', 1); } }
  pigeons(e) { if (e.kind && e.kind !== 'pigeon') return this.give(`${e.n} parakeets`, e.n * 3, 'Green ones. They live here now'); this.flock += e.n || 1; this.flockAt = this.t; this.tally('pigeons', e.n || 1); }
  finger() { const cross = this.t - this.shouted < 5, B = this.bike.pos, cop = this.traffic.people.p.some(p => p.id === 'guardia' && Math.hypot(p.x - B.x, p.z - B.z) < 14); if (!this.once('finger', cross ? .8 : 2.5)) return; this.give(cross ? 'Same to you!' : 'The Finger', cross ? 15 : 5, cop ? 'To the Guardia Urbana. Brave' : '', cop ? 1 : .08); this.tally('finger', 1); }
  /** The bell, at people who came to see the city and stand in the bike lane. */
  bell() { const B = this.bike.pos, [fx, fz] = this.bike.fwd(); let n = 0; for (const p of this.traffic.people.p) { const dx = p.x - B.x, dz = p.z - B.z, d = Math.hypot(dx, dz); if (d < 13 && dx * fx + dz * fz > -1 && TOURISTS.has(p.id) && !(p.rung > this.t)) { p.rung = this.t + 20; n++; } } if (n) { this.give(n > 1 ? `Ding! ${n} tourists` : 'Ding! Tourist', n * 5); this.tally('bells', n); } }
  update(dt, clock) {
    this.t += dt; const B = this.bike, P = B.pos, S = this.streets, v = Math.abs(B.v), [fx, fz] = B.fwd(), air = this.tricks.mode === 'air';
    if (this.flock && this.t - this.flockAt > .7) { const n = this.flock; this.flock = 0; this.give(n > 1 ? `${n} pigeons` : 'One pigeon', n * 2, n > 30 ? 'The sky goes grey' : ''); }
    if (!this.heard.pigeons) { let n = 0; for (const b of this.life.birds || []) if (b.f > 0) { if (!this.birds.has(b)) { this.birds.add(b); if (Math.abs(b.fx - P.x) < 9 && Math.abs(b.fz - P.z) < 9) n++; } } else if (this.birds.has(b)) this.birds.delete(b); if (n) this.tell('pigeons', { n, x: P.x, z: P.z }); }
    this.lag = (this.lag || 0) + dt; if (this.lag < .09) return; const step = this.lag; this.lag = 0;
    const q = S.nearest(P.x, P.z, 14, 6); if (q && q.d < S.w[q.e] / 2 + 1) {
      const dir = q.dx * fx + q.dz * fz, L = S.sig.get(q.e); if (L && this.e === q.e && v > 1.5) for (const k of L) if ((this.s - k.s) * (q.s - k.s) < 0) { const st = lightState(k.g, clock); if (st === 0) this.tell('redlight', { x: P.x, z: P.z }); else if (st === 2) this.tally('green', 1); } this.e = q.e; this.s = q.s;
      if (S.one[q.e] && dir < -.75 && v > 2 && S.rank[q.e] < 7 && S.surface(P.x, P.z) === 0) { this.wrong += v * step; if (this.wrong > 22) { this.wrong = -160; this.give('Contra direcció', 20, S.names[S.name[q.e] - 1] || '', .35); this.tally('wrongway', 1); } } else if (this.wrong > 0) this.wrong = Math.max(0, this.wrong - 12 * step); else if (dir > 0) this.wrong = 0;
    } else this.e = -1;
    if (!this.heard.nearmiss && v > 3.5) { for (const o of this.traffic.v) { const dx = P.x - o.x, dz = P.z - o.z; if (dx * dx + dz * dz > 120) { this.close.delete(o); continue; } const T = this.traffic.types[o.t], ox = Math.sin(o.yaw), oz = -Math.cos(o.yaw), a = Math.abs(dx * ox + dz * oz) - T.L / 2, b = Math.abs(dx * -oz + dz * ox) - T.w, gap = Math.max(a, b), was = this.close.get(o) ?? 9, rel = Math.hypot(fx * v - ox * o.v, fz * v - oz * o.v); if (gap < was) this.close.set(o, gap); else if (was < .95 && was > .39 && gap > was + .25) { this.close.set(o, -9); if (rel > 4) this.tell('nearmiss', { what: 'car', d: was, x: P.x, z: P.z }); } } for (const p of this.traffic.people.p) { const d = Math.hypot(p.x - P.x, p.z - P.z); if (d < 1.05 && d > .5 && !(p.missed > this.t) && v > 4.5) { p.missed = this.t + 15; this.tell('nearmiss', { what: 'person', d, x: P.x, z: P.z }); } } }
    // through a terrace: past tables on the way in and out, without a knock
    if (v > 2 && !air) { this.scan = (this.scan || 0) - step; if (this.scan <= 0) { this.scan = .5; this.tables = []; const L = this.props.L || {}; for (const l of [L.things?.terrassa, L.things?.terrassa_petita]) for (const o of l || []) if (Math.abs(o.x - P.x) < 12 && Math.abs(o.z - P.z) < 12) this.tables.push(o); } for (const o of this.tables || []) if (!o.gone && Math.hypot(o.x - P.x, o.z - P.z) < 2.1 && !(o.past > this.t)) { o.past = this.t + 30; this.table.push(this.t); } if (B.jolt > .8 || B.stuck > .1) this.table.length = 0; this.table = this.table.filter(t => this.t - t < 5); if (this.table.length > 2) { this.table.length = 0; this.give('Sense cafè', 25, 'Not a cup touched', .2); this.tally('terrace', 1); } }
  }
}
