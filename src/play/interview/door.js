// The street doors of the companies: where each one is, its sign and bell on the wall (bells.js), ringing, the choice of a job, the interview, what comes after.
//   hint(), key(name)   what E does at a door; src/play/foot.js asks both while she walks
//   step(dt)            once a step of the world: puts up the signs round her
//   jump(id)            sets her down in front of a door
import { atEntrance, houseBell } from '../../norrsken/entrance.js';
import { FIRMS } from '../../norrsken/plan.js';
import { on } from '../bus.js'; import { isReady } from '../../outline.js'; import { progress, dreamOpen } from './progress.js'; import { PLAYS } from './plays.js'; import { Bells } from './bells.js'; import { AS } from './families.js'; import { placeOf } from './place.js';
const SCRIPTS = new Set(PLAYS), REACH = 3.2, SEEN = 150, GONE = 210, clean = s => s.replace(/[<&]/g, ''), many = n => n === 1 ? 'One open role' : `${n} open roles`;
/** Is there an interview written by hand for this company? Only those can be the dream startup. */
export const plays = id => SCRIPTS.has(id);
/** Where the wall is, going from x, z along ux, uz: { x, z, nx, nz, far } or null. A lamp or a bin is no wall: it has to go on for a metre to both sides. */
function wall(S, x, z, ux, uz, most) { for (let k = 0; k < most; k += .3) { const p = { x: x + ux * k, z: z + uz * k }, h = S.resolve({ ...p }, .4); if (!h || h.loose) continue; const tx = -h.nz, tz = h.nx; if ([-1.1, 1.1].every(s => { const q = S.resolve({ x: p.x + tx * s, z: p.z + tz * s }, .7); return q && !q.loose && q.nx * h.nx + q.nz * h.nz > .8; })) return { x: p.x + h.nx * h.hit - h.nx * .4, z: p.z + h.nz * h.hit - h.nz * .4, nx: h.nx, nz: h.nz, far: k }; } return null; }

export class Door {
  /** o: foot, bike, streets, scene, ui, sound, firsts, entries(x, z, r) the front doors of the houses about a place, gps() the map or null, night(), jumpTo(x, z, yaw), play(id, { dream, job, rang, place }) the interview itself */
  constructor(o) { Object.assign(this, o); this.at = null; this.inside = false; this.all = new Map(); this.t = 0; this.told = new Set(); this.quiet = 25; this.bells = new Bells(o); on('wantinterview', e => this.lead(e.company)); on('arrived', e => { if (e.kind === 'interview') this.lead(e.id); }); on('goal', e => { if (this.at && e.kind !== 'door' && e.kind !== 'police') this.forget(); }); on('onfoot', e => { if (e.on) this.sign(); }); }
  get firms() { return this.gps()?.companies; }
  /** The door of a company: the wall nearest to its place that can be reached from the street. `wx, wz` on the wall, `nx, nz` out of it, x, z where one stands to ring. Without a wall it is a post beside the street (free). */
  static of(S, c) {
    const q = S.nearest(c.x, c.z, 140, 7) || { x: c.x, z: c.z, dx: 1, dz: 0 }, d = Math.hypot(c.x - q.x, c.z - q.z), L = [[-q.dz, q.dx], [q.dz, -q.dx]]; if (d > 1.5) L.unshift([(c.x - q.x) / d, (c.z - q.z) / d]); let b = null, bd = 1e9;
    for (const [i, [ux, uz]] of L.entries()) { const w = wall(S, q.x, q.z, ux, uz, i || d < 1.5 ? 34 : d + 30); if (!w) continue; const e = Math.hypot(w.x - c.x, w.z - c.z); if (e < bd) { bd = e; b = w; } }
    if (!b) { const o = (S.w[q.e] || 4) / 2 + 2.2, x = q.x - q.dz * o, z = q.z + q.dx * o, nx = q.dz, nz = -q.dx; return { x: x + nx, z: z + nz, yaw: Math.atan2(-nx, nz), wx: x, wz: z, nx, nz, free: true }; } return { x: b.x + b.nx, z: b.z + b.nz, yaw: Math.atan2(-b.nx, b.nz), wx: b.x, wz: b.z, nx: b.nx, nz: b.nz };
  }
  /** Room for sign and bell beside a real front door: to its left, to its right, then further out, where no other company has them already. Null when there is no wall for it. */
  beside(c, E) {
    const S = this.streets, rx = E.nz, rz = -E.nx, taken = [...this.all.values()].filter(D => D.entry === E).map(D => D.slot), solid = o => { const q = S.resolve({ x: E.x + rx * o + E.nx * .25, z: E.z + rz * o + E.nz * .25 }, .4); return q && !q.loose && q.nx * E.nx + q.nz * E.nz > .8; };
    for (let j = 0; j < 12; j++) { const s = j & 1 ? 1 : -1, p = s * (E.w / 2 + .5 + (j >> 1) * 1.35), a = p + s * .62; if (taken.includes(j) || !solid(p) || !solid(a)) continue; const D = { id: c.id, c, name: c.name, sure: true, entry: E, slot: j, side: -s, wx: E.x + rx * a, wz: E.z + rz * a, nx: E.nx, nz: E.nz, x: E.x + rx * p * .7 + E.nx * 1.1, z: E.z + rz * p * .7 + E.nz * 1.1, yaw: Math.atan2(-E.nx, E.nz) }; if (this.seen(D, D.x, D.z) && this.seen(D, D.wx + D.nx * 2.6, D.wz + D.nz * 2.6)) return D; } return null;
  }
  /** Is the sign of door D in sight from x, z, not behind a corner? */
  seen(D, x, z) { return this.streets.clear(x, z, D.wx + D.nx * .6, D.wz + D.nz * .6); }
  /** The door of c as it is known now; looked up again once its house stands: the nearest real front door, and only without one a wall, moved along when another company's bell is there already. */
  door(c) {
    let D = this.all.get(c.id); if (D?.sure || D && !isReady(c.x, c.z)) return D; const bell = houseBell(c); if (bell) { bell.level = FIRMS.find(f => f.id === c.id)?.level ?? 2; this.all.set(c.id, bell); return bell; } if (isReady(c.x, c.z)) for (const [, E] of this.entries(c.x, c.z, 34).map(E => [Math.hypot(E.x - c.x, E.z - c.z), E]).sort((a, b) => a[0] - b[0]).slice(0, 4)) if (D = this.beside(c, E)) { this.all.set(c.id, D); return D; }
    D = { id: c.id, c, name: c.name, ...Door.of(this.streets, c), sure: isReady(c.x, c.z) };
    if (!D.free) for (const s of [0, 1.7, -1.7, 3.4, -3.4, 5.1, -5.1]) { const x = D.wx - D.nz * s, z = D.wz + D.nx * s; if ([...this.all.values()].some(o => o.id !== c.id && o.nx !== undefined && Math.hypot(o.wx - x, o.wz - z) < 1.5)) continue; const w = s ? wall(this.streets, x + D.nx * 1.5, z + D.nz * 1.5, -D.nx, -D.nz, 3) : { x, z, nx: D.nx, nz: D.nz }; if (!w) continue; Object.assign(D, { wx: w.x, wz: w.z, nx: w.nx, nz: w.nz, x: w.x + w.nx, z: w.z + w.nz, yaw: Math.atan2(-w.nx, w.nz) }); break; }
    if (!D.free && isReady(c.x, c.z)) for (const s of [1, -1]) if ([1.15, 1.9, 2.65].every(o => { const x = D.wx + D.nz * o * s, z = D.wz - D.nx * o * s, q = this.streets.resolve({ x: x + D.nx * .25, z: z + D.nz * .25 }, .4); return q && !q.loose && q.nx * D.nx + q.nz * D.nz > .8; })) { D.side = s; D.leaf = true; break; } // a house without a door gets one
    this.all.set(c.id, D); return D;
  }
  lead(id) {
    const c = this.firms?.get(id); if (!c) return; this.at = this.door(c); const F = this.foot, d = F.dockAbout?.(F.pos.x, F.pos.z); if (F.active) return this.sign();
    this.ui.toast(`Interview at ${c.name}`, `Leave the bike first: ${d ? `${d.kind === 'rack' ? 'lock it at the b' + d.name.slice(1) : 'dock it at ' + d.name}, ${Math.round(Math.hypot(d.x - F.pos.x, d.z - F.pos.z) / 10) * 10} m away, or ` : ''}stop, press E and leave it here.`, 'Then walk to the bell.', 7000); this.gps().add({ id: 'door', x: this.at.x, z: this.at.z, icon: 'company', label: c.name, edge: true });
  }
  /** On foot the map leads to the door itself. */
  sign() { if (this.at) this.gps()?.set({ x: this.at.x, z: this.at.z, name: this.at.name, icon: 'company', kind: 'door', r: REACH - .5 }); }
  forget() { this.at = null; this.gps()?.remove('door'); }
  async jump(id) { const c = this.firms?.get(id); if (!c) return; let D = this.door(c); await this.jumpTo(D.x, D.z, D.yaw); for (let i = 0; i < 100 && !isReady(c.x, c.z); i++) await new Promise(r => setTimeout(r, 100)); D = this.door(c); const v = this.view(D); await this.jumpTo(v.x, v.z, v.yaw); }
  /** Beside the bell and looking along the wall: then its sign and the panel are in the picture and she does not stand before them. The bell hangs to one side of the sign, that side is tried first. */
  view(D) { if (D.house) return { x: D.x + D.nx * .9, z: D.z + D.nz * .9, yaw: D.yaw }; const S = this.streets; const f = D.side || 1; for (const [k0, n, t0] of [[-2.3, 1.7, .3], [-1.9, 1.4, .3], [2, 1.7, -1.4], [-2.3, 2.3, .3], [1.6, 1.4, -1.4]]) { const k = k0 * f, to = t0 * f; const x = D.wx - D.nz * k + D.nx * n, z = D.wz + D.nx * k + D.nz * n, free = (a, b) => { const q = { x: a, z: b }; return !S.resolve(q, .35) && !S.bumpPosts(q, .35); }, dx = D.wx - D.nz * to + D.nx * .6 - x, dz = D.wz + D.nx * to + D.nz * .6 - z, l = Math.hypot(dx, dz); if (free(x, z) && free(x - dx / l, z - dz / l) && S.clear(D.x, D.z, x, z) && this.seen(D, x, z)) return { x, z, yaw: Math.atan2(dx, -dz) }; } const x = D.x + D.nx * .8, z = D.z + D.nz * .8; return this.seen(D, x, z) ? { x, z, yaw: D.yaw } : { x: D.x, z: D.z, yaw: Math.atan2(D.wx - D.x, D.z - D.wz) }; }

  // ---- signs and bells round her
  step(dt, p = this.bike.pos) {
    this.quiet -= dt; this.bells.night(this.night()); if ((this.t += dt) < .4) return; this.t = 0; const F = this.firms; if (!F || this.inside) return;
    if (this.at && !this.at.sure && isReady(this.at.c.x, this.at.c.z)) { this.at = this.door(this.at.c); if (this.foot.active) this.sign(); }
    let next = null, nd = SEEN; for (const c of F.values()) { const d = Math.hypot(c.x - p.x, c.z - p.z), up = this.bells.has(c.id); if (up && d > GONE) this.bells.drop(c.id); else if (!up && d < nd && isReady(c.x, c.z)) { nd = d; next = c; } } if (next) {
      const door = this.door(next);
      if (door.house) {
        this.houseDoors = [...F.values()].filter(c => houseBell(c)).map(c => this.door(c));
        this.houseDoors.sort((a, b) => (a.wx - b.wx) * a.nz - (a.wz - b.wz) * a.nx);
        this.bells.bank(this.houseDoors);
      } else this.bells.put(door);
    }
    // riding past somebody who is looking for people: said once each, and not all the time
    if (p === this.bike.pos && this.quiet < 0 && !this.foot.active && Math.abs(this.bike.v) < 7.5 && !this.gps()?.goal) for (const D of this.all.values()) if (D.sure && D.c.roles?.length && !this.told.has(D.id) && Math.hypot(D.x - p.x, D.z - p.z) < 22) { this.told.add(D.id); this.quiet = 75; this.ui.toast(`${D.name} is hiring`, `${many(D.c.roles.length)}. Stop, get off with E and ring the bell.`, '', 4200); break; }
  }
  /** Nearby doors, nearest first. At a shared intercom all the keys are in reach, in panel order. */
  get reach() {
    return this.foot.active ? this.nearby(this.foot.pos) : [];
  }
  nearby(p) {
    if (this.inside) return [];
    const distance = d => Math.hypot(d.x - p.x, d.z - p.z);
    const near = [...this.all.values()].filter(d => d.sure && distance(d) < REACH && !(d.house && atEntrance(p)));
    near.sort((a, b) => distance(a) - distance(b));
    return near[0]?.house && this.houseDoors ? this.houseDoors : near;
  }
  hint() {
    const L = this.reach;
    if (!L.length) return '';
    if (L[0].house) return '<kbd class="tap">E</kbd> Norrsken House · Choose a bell';
    const D = L.find(d => d === this.at) || L[0], n = D.c.roles?.length || 0;
    return `<kbd class="tap">E</kbd> Ring at ${clean(D.name)}${L.length > 1 ? `, or ${L.length - 1} more` : n ? `, ${many(n).toLowerCase()}` : ''}`;
  }
  key(k) { if (k !== 'use') return false; const L = this.reach; if (!L.length) return false; L.length > 1 ? this.which(L) : this.ring(L[0]); return true; }

  // ---- at the bell
  /** Several companies at one door. */
  which(L) {
    const house = L.every(D => D.house);
    this.foot.ask.show({ bell: true, title: house ? 'Norrsken House' : 'Whose bell?',
      text: house ? 'Ring for an interview, or walk in and meet the team.' : '',
      options: [...L.slice(0, 8).map(D => ({ text: D.name, logo: D.c.logo && `./data/logos/${D.c.logo}`, note: D.house ? `Floor ${D.level}` : D.c.roles?.length ? many(D.c.roles.length) : '', go: () => this.ring(D) })), { text: 'Not now', quit: true }] });
  }
  /** The panel of one company: its jobs, or what one could be there. */
  ring(D) {
    if (D.house) this.bells.press(D.id);
    this.jobs(D);
  }
  jobs(D, host) {
    const c = D.c, R = c.roles || [], own = plays(D.id), go = job => () => this.enter(D, job, host), rows = R.slice(0, 8).map(r => ({ text: r.title, note: r.long ? 'the long interview' : r.team || '', go: go(r) })), dream = progress.get().chosen === D.id; if (dream && own) rows.unshift({ text: 'They are waiting for you', note: 'your dream startup', go: go(null) });
    if (!rows.length) for (const f of (c.open || ['operations', 'software']).slice(0, 3)) rows.push({ text: `As ${AS[f]}`, go: go({ title: 'Open application', family: f }) });
    const small = R.length ? `${c.address ? clean(c.address) + '. ' : ''}${many(R.length)}. Which one do you ring for?` : 'Nothing is advertised here today. You can ring anyway.';
    this.foot.ask.show({ bell: !host, chat: !!host, voice: host?.voice, who: host?.name, logo: !host && c.logo && `./data/logos/${c.logo}`, title: c.name, text: host?.text ?? c.what, small: host ? 'Practice only. The conversation and offers are fictional.' : small, options: [...rows.slice(0, 8), { text: 'Not now', quit: true }] });
  }
  async enter(D, job, host) {
    const { id, name } = D, dream = !job && progress.get().chosen === id;
    if (!host) {
      this.at = D;
      if (!D.house) this.bells.press(id);
      [784, 622].forEach((f, i) => this.sound?.ping?.(f, .9, .07, 'triangle', i * .34));
    }
    this.inside = true; this.foot.glide(); this.ui.hint(''); const stop = e => e.stopPropagation(); document.addEventListener('keydown', stop); let r;
    const place = placeOf(D.house ? { ...D.c, level: D.level, house: 'modern' } : D.c);
    try { r = await this.play(id, { dream, job, rang: !host, short: !!host, place }); } catch (e) { console.error('interview', id, e); this.ui.toast('Interview unavailable', 'Please try again in a moment.', '', 4000); return; } finally { document.removeEventListener('keydown', stop); this.inside = false; }
    if (r.hired) { this.forget(); if (dream) { const p = progress.get(); delete p.chosen; progress.set(p); } else if (dreamOpen() && !progress.get().dream) await this.dream(); } else if (!r.left) this.ui.toast('Not this time', `${name}: ${host ? 'come back' : 'ring again'} whenever you like. They will ask you something else.`, '', 4500);
  }
  /** The last challenge: after three interviews passed she picks the startup she dreams of. */
  async dream() {
    const L = [...this.firms.values()].filter(c => plays(c.id)), { chooseDream } = await import('./engine.js'), id = await chooseDream(L.map(c => ({ id: c.id, name: c.name }))); if (!id) return; const c = L.find(c => c.id === id), p = progress.get(); p.chosen = id; progress.set(p);
    this.gps().set({ x: c.x, z: c.z, name: c.name, icon: 'company', kind: 'interview', id, r: 22 }); this.ui.toast('Work for your dream startup', `${c.name} will see you. They ask more than the others.`, '', 6000);
  }
}
