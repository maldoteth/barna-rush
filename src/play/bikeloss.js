// What becomes of a bike that is not in a dock: the meter runs, somebody looks at it, somebody takes it, and she runs after them, or goes to the police, or pays.
// The rules are Barna Bici's own, read on 25 December 2026: PRICES, RULES and FAQ below. What they do not say is marked "our guess" on the bill.
import { clamp, damp, angleTo, project } from '../data.js'; import { lightState } from '../streets.js'; import { HOLD, GRIP } from '../people/pose.js'; import { IDS } from '../people/cast.js';
import { emit, on } from './bus.js'; import { fare, metered } from './fare.js'; import { mine } from '../hire/brands.js'; import { DAY } from './day.js'; import { Police, TAXI } from './police.js';
export const PRICES = 'https://bicing.barcelona/tarifes', RULES = 'https://bicing.barcelona/sites/default/files/Bicing-condiciones-cat-2026.pdf', FAQ = 'https://bicing.barcelona/faqs-i-normes';
export const CITY = DAY.speed, REPORT = 2 * 3600 / CITY, CHASE = 180, SAFE = 20, FINED = 100, BIKE = 1500; // city seconds to one of ours; two hours to report a theft (FAQ); seconds to catch the thief; seconds in which nothing happens; euros for a shared bike that stands badly (FINE); euros for the bike, OUR GUESS: Barna Bici prints no price
/** What the city and the companies ask of a shared bike: chained to a stand in the form of a U, nowhere else. Seen 26 December 2026. */
export const STANDS = 'https://www.li.me/es-es/locations/barcelona', FINE = 'https://elpais.com/espana/catalunya/2025-08-15/multas-y-bicicletas-mal-estacionadas-el-quebradero-de-cabeza-del-sharing-en-barcelona.html';
export const dayOut = () => fare(24 * 60); // a whole day on the meter: from then on it counts as not returned (RULES, clause 13)
export const euro = v => '€' + v.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), RIDE = 14 / 3.6;
const ANYBODY = IDS.filter(id => id !== 'guardia'), clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// how many hands are about: [latitude, longitude, metres, times the ordinary street]
const BUSY = [[41.3800, 2.1735, 420, 2.6], [41.3835, 2.1765, 380, 2.2], [41.3795, 2.1690, 420, 2.2], [41.4036, 2.1744, 330, 2.5], [41.3795, 2.1895, 450, 2.3], [41.3850, 2.1825, 330, 1.9], [41.3870, 2.1700, 260, 2.3], [41.3925, 2.1645, 420, 1.8], [41.3790, 2.1400, 300, 1.8], [41.4000, 2.1250, 900, .5]].map(([a, b, r, k]) => [...project(a, b), r, k]);
Object.assign(HOLD, { bars: { p: [.06, -.36, .47], n: [0, -1, -.1], e: [.7, -.8, -.4], f: [0, -.1, 1] } }); Object.assign(GRIP, { bars: [.9, 1.1] });
const CAUGHT = ['“I was keeping it warm for you.”', '“I thought it was a city bike. It is a city bike!”', '“Fourteen kilometres an hour. My knees, my whole career.”', '“Do you know how heavy these are? You should pay me.”', '“I only wanted to see if the bell works.”'], SAT = ['“All right, all right. I was looking for a dock. There is never a free dock.”', '“Take it. The saddle was set for a giraffe.”', '“I give up. Who put a hill in the Eixample?”', '“Finally! I have been hiding here for ages, nobody comes.”'];

export class BikeLoss {
  constructor(foot) { this.F = foot; this.state = 'none'; this.t = 0; this.log = []; this.dice = Math.random; this.indoors = false; this.police = new Police(this); on('interview', e => this.inside(e.on)); }
  get left() { return this.F.left; }
  say(what, more = {}) { this.log.push({ what, t: +this.t.toFixed(1), ...more }); }
  busy(x, z) { let k = 1; for (const [a, b, r, q] of BUSY) if (Math.hypot(a - x, b - z) < r) k = k === 1 ? q : Math.max(k, q); return k; }
  /** Minutes on the meter. */
  get minutes() { return metered(this.F.game.trip, CITY); }
  warning() { const S = mine(); if (S.tariff) return { rows: [['Now on the meter', euro(fare(this.minutes))], ['Each minute more', euro(S.tariff[1])], ['Not at a bike stand', `fine of €${FINED}`], ['Not locked', 'stolen, sooner or later']], source: [`${S.name}: only at the bike stands. The fine: El País, 15 Aug 2025`, FINE] }; return { rows: [['Now on the meter', euro(fare(Math.max(1, this.minutes)))], ['Each half hour more, up to 2 h', '€1.04'], ['Each hour after 2 h', '€5.75'], ['Not back in 24 h', euro(dayOut())], ['Abandoned: card blocked, bike charged', '6 to 9 months']], source: ['bicing.barcelona, seen 25 Dec 2026', RULES] }; }
  /** She has walked away from a bike on the street. */
  start() { this.state = 'left'; this.fined = false; this.t = 0; this.eye = null; this.rest = SAFE; this.say('left'); this.sign(); }
  /** Where it stands, on the map. */
  sign() { const L = this.left; this.F.gps?.()?.add({ id: 'bike', x: L.x, z: L.z, icon: 'bike', label: 'Your bike', edge: true }); }
  stop() { this.shoo(); this.drop(); if (this.state !== 'none') this.say('back on the bike'); this.state = 'none'; this.gone('bike'); this.F.ask.chase(null); this.police.stop(); }
  gone(id) { this.F.gps?.()?.remove(id); }
  /** Does she have her eye on it? */
  seen() { const L = this.left, F = this.F, p = F.pos, dx = L.x - p.x, dz = L.z - p.z, d = Math.hypot(dx, dz); if (d < 6) return true; if (d > 55) return false; const e = F.camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; return (dx * -e[8] + dz * -e[10]) / d / l > .72 && F.s.clear(p.x, p.z, L.x, L.z); }
  /** The chance of losing it in the next second. */
  risk() { const L = this.left; return .0017 * this.busy(L.x, L.z) * Math.min(5, Math.max(0, this.t - SAFE) / 30); }
  /** The Guardia Urbana passes by a shared bike that is not at a stand. The fine goes on the bill of this hire, once for each time she leaves the bike. chance: from 0 to 1 */
  ticket(chance) {
    if (this.fined || !mine().tariff || this.dice() >= chance) return; const F = this.F, T = F.game.trip; this.fined = true; T.fines = (T.fines || 0) + FINED; this.say('fined', { euros: FINED });
    F.ui.toast(`Fine: €${FINED}`, `Your ${mine().name} is not at a bike stand. It is on the meter.`, '', 5000); F.sound.ping(330, .4, .07, 'square'); emit('fined', { euros: FINED });
  }
  /** An interview: nobody watches the bike, and the city's clock runs on. */
  inside(on) { this.indoors = on; if (on || this.state !== 'left' && this.state !== 'eyed') return; const L = this.left; this.t += 240; this.F.game.trip.t += 60; this.ticket(clamp(.2 * this.busy(L.x, L.z), .1, .5)); if (this.dice() < clamp(.28 * this.busy(L.x, L.z), .1, .75)) this.steal(45); }

  update(dt, clockNow, riding) {
    this.now = clockNow; const F = this.F; if (!riding || this.indoors) return; if (this.state === 'none' || !this.left) { if (this.police.on) this.police.update(dt); return; } this.t += dt;
    if (this.state === 'left' || this.state === 'eyed') { if (this.minutes > 24 * 60) return this.settle('nothing'); if (this.t > SAFE) this.ticket(.0012 * this.busy(this.left.x, this.left.z) * dt); const look = this.seen(); if (this.state === 'left') { if (this.t > this.rest && !look && this.dice() < this.risk() * dt) this.eyeing(); } else { this.eyed += dt; if (look) { this.shoo(); this.state = 'left'; this.rest = this.t + 15; this.say('shooed'); F.ui.toast('They walk on', 'Nobody was ever interested in that bike.', '', 2600); } else if (this.eyed > 9) this.steal(); } }
    else if (this.state === 'stolen') this.chase(dt); else if (this.state === 'report') { this.due -= dt; if (this.due <= 0) { this.police.stop(); return this.settle('nothing', 'Two hours are over. No report, no mercy.'); } this.police.update(dt); }
  }

  // ---- before
  /** Somebody stops at it and looks about, a little too calmly. */
  eyeing() { const L = this.left, F = this.F, B = F.street.bodies, P = F.people; this.state = 'eyed'; this.eyed = 0; let who = null, bd = 24; for (const p of P.p) { if (p.ctl || p.sit || p.fallen || p.team || p.mode === 'cross' || p.id === 'guardia') continue; const d = Math.hypot(p.x - L.x, p.z - L.z); if (d < bd) { bd = d; who = p; } } this.eye = who; this.say('eyed', { id: who?.id }); F.ui.toast('Somebody is eyeing your bike', 'Go back, or just turn round and look at them.', '', 4500); F.sound.ping(520, .3, .05); if (who) B.lead(who, 60, (p, dt) => { if (B.go(p, L.x + .7, L.z + .5, 1.5, dt, .5)) p.yaw += clamp(angleTo(p.yaw, Math.atan2(L.x - p.x, p.z - L.z) + Math.sin(this.t * 2.2) * 1.1), -3 * dt, 3 * dt); }); }
  shoo() { const p = this.eye; this.eye = null; if (p && !p.gone && p !== this.A?.p) this.F.street.bodies.free(p, true); }

  // ---- the theft
  steal(head = 14) { // so many metres away when she hears of it
    const L = this.left, F = this.F, id = this.eye && !this.eye.gone ? this.eye.id : ANYBODY[Math.floor(this.dice() * ANYBODY.length)]; const p = this.eye && !this.eye.gone && this.eye.id === id ? this.eye : null; this.eye = null; this.state = 'stolen'; this.at = 0; L.away = true; L.wall = null; L.roll = 0; L.how = 'drop';
    const A = this.A = { id, p: null, x: L.x, z: L.z, yaw: L.yaw, v: 0, mode: 'ride', way: this.route(L.x, L.z), i: 1, off: 1.3, hideAt: 65 + this.dice() * 35, wait: 0 }; if (p) this.board(p); for (let d = 0; d < head; d += .5) this.ride(.5 / RIDE, true); this.said = 0;
    this.say('stolen', { id, after: +this.t.toFixed(0) }); this.gone('bike'); emit('bikestolen', { id, x: A.x, z: A.z }); F.sound.ping(330, .5, .08, 'sawtooth'); F.sound.ping(262, .7, .08, 'sawtooth', .2); this.card = null; if (F.ask.open || F.away) F.ui.toast('Your bike is moving', 'You are not on it. Run, or press X to report it to the police.', '', 6000); else this.choose();
    F.gps?.()?.add({ id: 'thief', x: A.x, z: A.z, icon: 'thief', label: 'Your bike', edge: true, live: () => this.A ? this.shown() : null });
  }
  /** What the map may know: the place itself, or, while the thief hides, only about where. */
  shown() { const A = this.A; return A.mode === 'hide' ? [A.x + A.fx, A.z + A.fz] : [A.x, A.z]; }
  /** A way through the streets, away from her, some 700 m long. */
  route(x, z) { const F = this.F, S = F.s, p = F.pos, [x0, z0, x1, z1] = F.game.bounds; let best = null, bs = -1e9; for (let i = 0; i < 12; i++) { const a = this.dice() * 6.283, r = 420 + this.dice() * 260, tx = clamp(x + Math.sin(a) * r, x0 + 60, x1 - 60), tz = clamp(z - Math.cos(a) * r, z0 + 60, z1 - 60), w = F.game.path(x, z, tx, tz); if (!w || w.len < 150) continue; let near = 1e9, gone = 0; for (let k = 0; k < w.pts.length - 1 && gone < 110; k++) { const [ax, az] = w.pts[k], [bx, bz] = w.pts[k + 1], l = Math.hypot(bx - ax, bz - az); for (let m = 0; m < l; m += 6) near = Math.min(near, Math.hypot(ax + (bx - ax) * m / l - p.x, az + (bz - az) * m / l - p.z) - (gone + m) * .55); gone += l; } /* the first streets must lead away from her, not past her */ const sc = near * 3 - Math.abs(w.len - 650) * .1 + this.dice() * 25; if (sc > bs) { bs = sc; best = w.pts; } } return best || [[x, z], [x + 40, z]]; }
  board(p) { const A = this.A, F = this.F, D = F.street.bodies; if (!p) return; A.p = p; A.id = p.id; D.held.delete(p); if (p.g) D.drop(p); p.has = []; p.team = null; p.mode = 'walk'; p.spot = null; D.lead(p, 900, () => {}); this.seat(p, A.mode === 'ride'); }
  seat(p, on) { p.sit = on ? 1.0 : 0; p.s0.stoop = on ? .3 : 0; p.s0.pedal = on ? 0 : undefined; p.L = p.R = p.s0.L = p.s0.R = on ? 'bars' : null; }
  /** Is there a body to see? Only near her; further off the thief is a point on the map. */
  body() { const A = this.A, F = this.F, d = Math.hypot(A.x - F.pos.x, A.z - F.pos.z); if (A.p?.gone) A.p = null; if (!A.p && d < 95 && A.mode !== 'out') this.board(F.people.make({ id: A.id, x: A.x, z: A.z, yaw: A.yaw, mode: 'walk', sp: 1.3, lead: { gone: 1 } })); return d; }
  /** One step of the ride: along the way, slower in a crowd, waiting at red, tired after a while. */
  ride(dt, blind) {
    const A = this.A, S = this.F.s; let tx = A.x, tz = A.z; for (let n = 0; n < 6; n++) { const q = A.way[A.i]; if (!q) { A.way = this.route(A.x, A.z); A.i = 1; break; } const o = A.way[A.i - 1] || [A.x, A.z], dx = q[0] - o[0], dz = q[1] - o[1], l = Math.hypot(dx, dz) || 1; tx = q[0] - dz / l * A.off; tz = q[1] + dx / l * A.off; if (Math.hypot(tx - A.x, tz - A.z) > 2.2) break; A.i++; }
    let top = RIDE * (1 - Math.min(.2, (this.at || 0) * .0022)); if (A.burst > 0) { A.burst -= dt; top = 5.1; } if (!blind) { if ((A.look = (A.look || 0) - dt) < 0) { A.look = .4; A.full = 0; for (const p of this.F.people.p) if (p !== A.p && Math.hypot(p.x - A.x, p.z - A.z) < 4) A.full++; const e = S.nearest(A.x, A.z, 14, 6); A.red = false; if (e && !(A.passed > this.at)) { const al = Math.sin(A.yaw) * e.dx - Math.cos(A.yaw) * e.dz, dir = al > 0 ? 1 : -1; for (const o of S.sig.get(e.e) || []) { const ahead = (o.s - e.s) * dir; if (ahead > 0 && ahead < 7 && lightState(o.g, this.now) === 0) A.red = true; } } } if (A.full > 1) top = Math.min(top, 2.7); if (A.red) { A.wait += dt; top = 0; if (A.wait > 4) { A.wait = 0; A.red = false; A.passed = this.at + 12; } /* nobody steals a bike and then waits for ever */ } }
    const y = Math.atan2(tx - A.x, A.z - tz); A.yaw += clamp(angleTo(A.yaw, y), -2.6 * dt, 2.6 * dt); const turn = Math.abs(angleTo(A.yaw, y)); A.v = damp(A.v, top * (turn > .9 ? .45 : 1), top < A.v ? 4 : 1.6, dt); const q = { x: A.x + Math.sin(A.yaw) * A.v * dt, z: A.z - Math.cos(A.yaw) * A.v * dt }, ox = A.x, oz = A.z; S.resolve(q, .4); A.x = q.x; A.z = q.z; const got = Math.hypot(A.x - ox, A.z - oz); A.jam = A.v > 1 && got < A.v * dt * .35 ? (A.jam || 0) + dt : 0; if (A.jam > .8) { A.jam = 0; const g = A.way[A.i]; if (g) { A.x = g[0]; A.z = g[1]; A.i++; } }
    const L = this.left; L.x = A.x; L.z = A.z; L.yaw = A.yaw; L.y = S.height(A.x, A.z); L.roll = 0; L.turn = (L.turn || 0) + got / .335; L.crank = (L.crank || 0) + (A.v > .4 ? got * .85 : 0); L.steer = clamp(angleTo(A.yaw, y), -.4, .4);
  }
  /** Gets off at a wall out of her sight and waits for the storm to pass. */
  hide() { const A = this.A, F = this.F, S = F.s; let b = null, bs = -1e9; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 2 + i * .45, x = A.x + Math.sin(a) * r, z = A.z - Math.cos(a) * r, q = { x, z }; if (S.surface(x, z) < 1) continue; const h = S.resolve(q, .55); if (!h || h.hit > .4 || !S.clear(A.x, A.z, q.x, q.z) /* never behind a wall, where nobody gets to */ || S.bumpPosts({ ...q }, .4)) continue; const w = F.wallBy({ x: q.x, z: q.z, yaw: 0 }); if (!w) continue; const sc = (S.clear(F.pos.x, F.pos.z, q.x, q.z) ? 0 : 30) - r; if (sc > bs) { bs = sc; b = w; } } if (!b) { A.hideAt += 12; return; } const L = this.left; A.mode = 'hide'; A.hid = this.at; L.x = b.x; L.z = b.z; L.yaw = b.yaw; L.roll = -.13; L.y = S.height(b.x, b.z); L.steer = 0; const c = Math.cos(b.yaw), s = Math.sin(b.yaw); A.x = b.x + s * -1.25; A.z = b.z + c * 1.25; A.yaw = b.yaw - 1.57; A.v = 0; const g = this.dice() * 6.283; A.fx = Math.sin(g) * 11; A.fz = Math.cos(g) * 11; if (A.p) { this.seat(A.p, false); A.p.s0.stoop = .45; } this.say('hides'); F.ui.toast('The bike has stopped', 'It is somewhere round there. Look in the doorways.', '', 4500); }

  // ---- the chase
  /** Run after the thief, or have the theft written down: with a report she owes nothing for the bike and is free to hire another. */
  choose() {
    const F = this.F, s = this.police.nearest(); F.ask.show({ sudden: true, title: 'Your bike is moving', text: 'You are not on it.', options: [{ text: 'Run after them', note: `${CHASE / 60} minutes to catch them` }, ...(s ? [{ text: 'Report it to the police', note: `taxi, about €${TAXI}`, go: () => this.away(true) }] : [])] }); this.card = F.ask.now;
  }
  /** She wants another bike while the stolen one is not settled. */
  remind() { if (this.state === 'stolen') this.choose(); else if (!this.police.scene) this.police.offer('Your bike is gone', this.due); }
  chase(dt) {
    const A = this.A, F = this.F, D = F.street.bodies; this.at += dt; const left = CHASE - this.at; if (A.mode === 'ride') { this.ride(dt); if (this.at > A.hideAt) this.hide(); }
    const d = this.body(), p = A.p; if (p && A.mode !== 'down') { const k = A.mode === 'ride' ? .3 : 0; p.x = A.x - Math.sin(A.yaw) * k; p.z = A.z + Math.cos(A.yaw) * k; p.yaw = A.yaw; p.v = A.mode === 'ride' ? Math.max(.2, A.v) : 0; p.dg = 0; if (A.mode === 'ride') { p.s0.pedal = this.left.crank; p.fresh = 1; } } F.set();
    if (left <= 0) return this.away(); const [mx, mz] = this.shown(); F.ask.chase(`${A.mode === 'hide' ? 'Hiding near here' : 'Your bike'} ${Math.round(Math.hypot(mx - F.pos.x, mz - F.pos.z))} m`, clock(left), Math.atan2(mx - F.pos.x, F.pos.z - mz) - F.bike.camYaw - F.bike.look);
    if (A.mode === 'hide' && d < 5 && (d < 2.5 || F.s.clear(F.pos.x, F.pos.z, A.x, A.z))) return this.found(); this.ring(dt, A.mode === 'ride' && d < 4.4 && !F.busy);
  }
  ring(dt, on) { if (!on) { if (this.r !== null) { this.r = null; this.F.ask.ring(null); } return; } this.r = (this.r ?? 1.1) - dt / 1.2; if (this.r < 0) this.r = 1.1; this.ok = Math.abs(this.r - .34) < .13; this.F.ask.ring(Math.min(1, this.r), this.ok); }
  key(k) {
    if (this.state === 'stolen' && this.A) { if (k === 'drop') { this.choose(); return true; } if (k === 'hop' && this.r != null) { this.jump(this.ok); return true; } } return this.police.key(k);
  }
  jump(good) {
    const F = this.F, A = this.A, D = F.street.bodies; this.r = null; F.ask.ring(null); const dx = A.x - F.pos.x, dz = A.z - F.pos.z; F.yaw = Math.atan2(dx, -dz); if (!good) { A.burst = 4; this.say('missed'); F.sound.thud(.3); F.play('fall'); F.ui.toast('Missed', 'Jump when the ring is green.', '', 2000); return; }
    F.play('tackle'); this.state = 'down'; const p = A.p, L = this.left, l = Math.hypot(dx, dz) || 1, v = A.v; A.mode = 'down'; setTimeout(() => F.sound.m?.shot('thump', { gain: .5, send: .15 }), 330); L.pitch = 0; L.steer = .45; for (const m of [1.5, -1.5, .6]) { const x = L.x + Math.cos(L.yaw) * m, z = L.z + Math.sin(L.yaw) * m; if (!F.s.clear(L.x, L.z, x, z)) continue; L.x = x; L.z = z; L.roll = m > 0 ? 1.27 : -1.27; break; } F.s.resolve(L, .4); F.set(); if (p) { this.seat(p, false); D.held.delete(p); D.knock(p, Math.sin(A.yaw), -Math.cos(A.yaw), Math.max(3, v), { lie: 1.1, sit: 7 }); } emit('thiefdown', { x: A.x, z: A.z, onfoot: true }); this.returned('tackle', 'Got it!', CAUGHT);
  }
  /** Found in a doorway: sits down on the kerb, or runs and leaves the bike. */
  found() { const F = this.F, A = this.A, p = A.p, D = F.street.bodies, sits = this.dice() < .5; if (p) { p.s0.stoop = 0; D.held.delete(p); if (sits) { D.lead(p, 25, (q, dt) => { q.v = 0; q.yaw += clamp(angleTo(q.yaw, Math.atan2(F.pos.x - q.x, q.z - F.pos.z)), -4 * dt, 4 * dt); q.sit = damp(q.sit || .5, .16, 4, dt); q.fresh = 1; }, q => { q.sit = 0; }); } else { const a = Math.atan2(p.x - F.pos.x, F.pos.z - p.z); let t = 0; D.lead(p, 9, (q, dt) => { t += dt; q.yaw += clamp(angleTo(q.yaw, a), -7 * dt, 7 * dt); q.v = damp(q.v, 4.6, 3, dt); D.step(q, Math.sin(q.yaw) * q.v * dt, -Math.cos(q.yaw) * q.v * dt); }); } } this.returned('found', sits ? 'Found!' : 'They run. The bike stays.', sits ? SAT : ['“You never saw me!” Everybody saw them.']); }
  returned(how, title, lines) { const F = this.F, L = this.left; if (this.card && F.ask.now === this.card) F.ask.close(); L.away = false; this.gone('thief'); F.ask.chase(null); this.say('back', { how, after: +this.at.toFixed(0) }); this.A = null; this.state = 'left'; this.t = 0; this.rest = SAFE + 20; this.eye = null; F.sound.found(); F.ui.toast(title, lines[Math.floor(this.dice() * lines.length)], 'The bike is yours again. Get on with E.', 6500); this.sign(); emit('bikeback', { how, x: L.x, z: L.z }); }
  drop() { const p = this.A?.p; if (p && !p.gone && p.ctl) { this.seat(p, false); this.F.street.bodies.free(p, true); } this.A = null; this.gone('thief'); this.r = null; this.F.ask.ring(null); }
  /** Out of reach, or she lets it go herself and takes a taxi to the police at once. */
  away(self) { const A = this.A, F = this.F; this.say('away', { self: !!self }); emit('thiefgone', { x: A.x, z: A.z, how: 'bike' }); if (A.p) A.p.gone = 1; this.drop(); F.ask.chase(null); this.state = 'report'; this.due = REPORT; F.bike.show(false); this.left.x = this.left.z = 1e6; if (self) this.police.hurry(); else this.police.offer('Out of sight', REPORT); }

  // ---- the bill
  /** report: with a report in hand; nothing: neither bike nor report. */
  settle(how, why) {
    const F = this.F, T = F.game.trip, min = Math.max(1, this.minutes), full = how === 'nothing', rows = full ? [['24 hours on the meter', dayOut()], [`The bike (our guess, ${mine().name} prints no price)`, BIKE]] : [['Hire until the report', fare(min)], [`Bike, report ${this.police.number}`, 0], ...(this.police.rode ? [['Taxi (our guess)', TAXI]] : [])]; if (T.fines) rows.push(['Guardia Urbana', T.fines]); const total = rows.reduce((a, q) => a + q[1], 0), S = F.ui.saved; this.bill = { how, rows, total: +total.toFixed(2), minutes: +min.toFixed(1) }; this.say('bill', { how, total: this.bill.total }); S.spent = (S.spent || 0) + total; F.ui.save(); this.shoo(); this.drop(); F.ask.chase(null); this.state = 'none';
    F.left = null; F.bike.show(false); F.meter = false; F.game.trip = { from: T.from, t: 0, m: 0 }; emit('bikelost', { report: !full, total: this.bill.total });
    F.ask.show({ sudden: true, title: full ? 'The full amount' : 'Report accepted', text: full ? `${why || 'No bike, no report.'} ${mine().tariff ? 'The account is closed. In this game, until you find another bike.' : 'It counts as abandoned: the card is blocked for 6 to 9 months. In this game, until you find a dock.'}` : mine().tariff ? `${mine().name} looks at the report and opens the account again. You pay the ride, not the bike, and can hire another one.` : 'Barna Bici looks at the report and unblocks the card “if appropriate”. Today it is. You pay the ride, not the bike, and can hire another one.', rows: [...rows.map(([a, b]) => [a, euro(b)]), ['To pay', euro(total)]], sum: true, source: mine().tariff ? [`${mine().name} in Barcelona: only at the bike stands`, STANDS] : full ? ['conditions, clause 13', RULES] : ['“Què faig si em roben la bicicleta?”', FAQ], options: [{ text: 'Pay, and find a new bike', go: () => this.fresh() }, { text: 'Pay, and walk on' }] });
  }
  /** Where the next bike stands. */
  fresh() { const F = this.F, d = F.dockAbout(F.pos.x, F.pos.z, true); if (!d) return; F.gps?.()?.set({ x: d.x, z: d.z, name: d.name, icon: d.kind === 'rack' ? 'share' : 'dock', kind: d.kind === 'rack' ? 'share' : 'dock' }); F.ui.toast('A new bike', `${d.name}, ${Math.round(Math.hypot(d.x - F.pos.x, d.z - F.pos.z) / 10) * 10} m away.`, '', 5000); }
  hint() { if (this.state === 'stolen') return this.r != null ? '' : '<kbd class="tap">X</kbd> Report it to the police'; return this.police.hint(); }
}
