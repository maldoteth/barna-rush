// She rides a bus: waits at the stop, raises a hand, steps up through the front door, taps her card beside the driver, sits or stands, presses STOP and steps down in the middle.
//   board(v)   she is in bus v      v (this.v)   the bus she is in      event `ridealong` with the run of a bus puts her aboard it      event `edge` when it leaves the city
import { angleTo, clamp, damp } from '../data.js';
import { on, emit } from '../play/bus.js';
import { handling } from '../play/moves.js';
import { now, skip } from './clock.js';
import { departures, T as NET } from './timetable.js';
import * as THREE from 'three';
import { SCREEN, FLOOR } from './bus/inside.js';
const HERE = 7; // metres from the stop's post within which she waits
const clean = s => s.replace(/<M>/g, 'M'), esc = s => clean(s).replace(/[<&]/g, '');

export class BusRide {
  /** G: window.LDN, buses: src/transit/buses.js */
  constructor(G, buses) { this.G = G; this.buses = buses; this.foot = G.foot; this.v = null; this.at = null; this.hand = 0; this.t = 0; this.tapped = false; this.asked = false; this.foot.more.push(this); on('ridealong', r => { if (r?.line?.kind === 'bus' && this.buses.way(r)) { r.aboard = true; this.join(r); } }); const g = G.ground, was = g.keepIn.bind(g); g.keepIn = p => this.v || this.joining ? undefined : was(p); }
  /** The stop of the timetable she stands at. */
  stop() { const p = this.foot.pos, S = NET.stops; if (this.near && Math.hypot(this.near.x - p.x, this.near.z - p.z) < HERE) return this.near; this.near = null; let bd = HERE; for (const s of S) { if (s.station || !s.at.length) continue; const d = Math.abs(s.x - p.x) + Math.abs(s.z - p.z); if (d < bd) { bd = d; this.near = s; } } return this.near; }

  // ---- keys and what they are called
  key(k) {
    if (this.v) { if (k === 'bell' && this.v.open < .5) { this.press(); return true; } if (k === 'use' && !this.foot.act && !this.tapped && this.byReader()) { this.tap(); return true; } return false; }
    if (!this.at) return false; if (k === 'use') { this.wave(); return true; } if (k === 'bell') { this.sooner(); return true; } return false;
  }
  hint() {
    const F = this.foot; if (this.v) { if (F.act?.name === 'tap' || F.act?.name === 'rise') return ''; const n = this.v.run && this.next(); if (this.v.open > .5) return this.off === this.v.at ? 'Step out at the middle door' : ''; return `${F.sat ? '<kbd class="tap">E</kbd> Stand up &nbsp; ' : F.seatNear() ? '<kbd class="tap">E</kbd> Sit down &nbsp; ' : ''}${this.asked ? `Next stop: ${esc(n?.name || '')}` : '<kbd class="tap">B</kbd> Press STOP'}`; }
    if (!this.at || !this.board1) return ''; const b = this.board1, m = Math.round(b.wait / 60); if (this.coming?.at !== undefined) return 'Step in at the front door'; if (this.coming) return this.hand ? `The ${esc(b.line.id)} has seen you` : '<kbd class="tap">E</kbd> Raise your hand'; return `${esc(b.line.id)} to ${esc(b.headsign)} in ${m < 1 ? 'less than a minute' : m > 90 ? Math.round(m / 60) + ' hours' : m + ' min'}${b.wait > 45 ? ' &nbsp; <kbd class="tap">B</kbd> Skip the wait' : ''}`;
  }
  /** The wait is over: the clock goes on to a little before the next bus, behind closed eyes. */
  sooner() { const b = this.board1; if (!b || b.wait < 45 || this.blink) return; const e = this.lid ||= Object.assign(document.createElement('div'), { style: 'position:fixed;inset:0;background:#0b0d10;opacity:0;pointer-events:none;transition:opacity .35s' }); if (!e.parentNode) document.querySelector('canvas').after(e); this.blink = true; e.style.opacity = 1; setTimeout(() => { skip(departures(this.at, now(), 1)[0].wait - 24); this.buses.reset(this.foot.pos); this.t = 9; setTimeout(() => { e.style.opacity = 0; this.blink = false; }, 160); }, 380); }

  // ---- at the stop
  wave() { if (this.foot.act) return; this.hand = 14; const F = this.foot; F.start('wave', 1.7, { pose: t => handling(F.t, 0, null, this.reach(t / 1.7, [.34, 1.78, -.3])) }); }
  /** A hand on its way to a point and back, from where it hangs. */
  reach(u, [x, y, z]) { const k = clamp(Math.min(u / .3, (1 - u) / .25), 0, 1), e = k * k * (3 - 2 * k); return [.24 + (x - .24) * e, .86 + (y - .86) * e, -.05 + (z + .05) * e]; }

  // ---- aboard
  /** Metres from the reader beside the driver. */
  byReader() { const a = this.foot.at, r = this.v?.car?.spec.plan.reader; return a && r && Math.hypot(a.x - r.x, a.z - r.z) < 1.25; }
  board(v) { const F = this.foot; this.v = this.G.traffic.aboard = v; this.asked = this.tapped = false; this.at = null; this.off = -1; this.view = F.view; this.wait = 0; this.out = false; F.glide(); F.view = 0; emit('busride', { on: true, line: v.run?.line.id }); }
  /** She taps by herself on the way in; E does it again if she walked past. */
  tap() {
    const F = this.foot, r = this.v.car.spec.plan.reader, a = F.at, len = 1.9, near = .46, y0 = a.yaw, x0 = a.x, z0 = a.z, x1 = r.x + near, z1 = r.z + .12 /* her right hand before it */, y = r.y - FLOOR; this.tapped = true; let rung = false; const { card, lamp } = this.card(), root = F.bike.hero.root; root.add(card, lamp); card.visible = lamp.visible = false; F.glide();
    const hand = t => this.reach(t / len, [.12, y - .03, -near + .125]);
    return F.start('tap', len, { pose: t => { const h = hand(t); card.visible = !!F.shot && t > .2; card.position.set(h[0] - .02, h[1] + .035, h[2] - .062); lamp.position.set(.12, y + .065, -near + .068); lamp.visible = !!F.shot && t > .75; if (t > .75 && !rung) { rung = true; this.sound('beep'); emit('tap', { op: this.v?.run?.line.op, line: this.v?.run?.line.id }); } return handling(F.t, 0, null, h); },
      move: t => { const e = clamp(t / .5, 0, 1), k = e * e * (3 - 2 * e); a.yaw = y0 + angleTo(y0, -Math.PI / 2) * k; a.x = x0 + (x1 - x0) * k; a.z = z0 + (z1 - z0) * k; F.carry(); this.shoot(t < len - .25); }, end: () => { F.shot = null; F.glide(); card.removeFromParent(); lamp.removeFromParent(); } });
  }
  /** From the windscreen, on her hand and the reader. */
  shoot(on) { const F = this.foot, v = this.v; if (!on || !v?.car) { if (F.shot) { F.shot = null; F.glide(); } return; } const e = v.car.matrix.elements, r = v.car.spec.plan.reader, a = F.at, w = (x, y, z) => [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; F.shot = { from: w(r.x + .8, FLOOR + 1.6, r.z - .4), at: w(r.x + .1, r.y + .04, r.z + .03), fov: 46 }; }
  /** The T-mobilitat card, 85 by 54 mm, white with its band of blue and green. */
  card() { return this.plastic ||= (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 162; const g = c.getContext('2d'); g.fillStyle = '#f2f4f3'; g.fillRect(0, 0, 256, 162); const q = g.createLinearGradient(0, 0, 256, 0); q.addColorStop(0, '#0b6fa8'); q.addColorStop(1, '#3fae7a'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 104); g.quadraticCurveTo(120, 70, 256, 112); g.lineTo(256, 162); g.lineTo(0, 162); g.fill(); g.fillStyle = '#17384f'; g.font = "700 30px 'Cabin', sans-serif"; g.fillText('T-mobilitat', 18, 50); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.BoxGeometry(.0856, .054, .0012), new THREE.MeshStandardMaterial({ map: t, roughness: .35 })); m.rotation.set(-.25, 0, 0); m.name = 'card'; return { card: m, lamp: new THREE.Mesh(new THREE.PlaneGeometry(.1, .055), new THREE.MeshStandardMaterial({ color: 0x06140b, emissive: 0x2fd873, emissiveIntensity: 1.6 })) }; })(); }
  press() { if (this.asked) return; this.asked = true; this.v.asked = true; this.sound('stop'); }
  /** The stop this bus comes to next. */
  next() { const v = this.v; return v.run.pattern.stops[Math.min(v.at ?? v.next, v.run.pattern.stops.length - 1)]; }
  left() { const v = this.v, F = this.foot; this.v = this.G.traffic.aboard = null; v.hold = false; v.asked = false; F.shot = null; F.view = this.view; F.glide(); F.h = ''; this.G.ui.hint(this.said = ''); emit('busride', { on: false }); }
  sound(what) { const s = this.G.sound; if (what === 'beep') s.ping(1175, .16, .06, 'sine'); if (what === 'stop') { s.ping(1320, .7, .06, 'sine'); s.ping(1056, .9, .05, 'sine', .22); } if (what === 'air') s.m?.shot('grit0', { gain: .16, bus: s.m.bike, rate: 1.7, send: .1 }); if (what === 'door') s.one('gear', .13, { rate: .55 }); }

  /** Once a step, before the traffic: what she wants from the buses. */
  before(dt) {
    const F = this.foot, p = F.pos, T = this.G.traffic; this.hand = Math.max(0, this.hand - dt); this.t += dt;
    if (F.car?.v && F.car.v !== this.v) this.board(F.car.v); else if (this.v && F.car !== this.v.car) this.left();
    if (this.v) { const v = this.v, a = F.at; if (!this.tapped && !F.act && !F.air && this.byReader() && v.hue !== undefined && a.x < .95) this.tap(); v.hold = v.open > .3 && a.x > .55 && F.v > .1; if (v.at !== undefined && v.open > .9) { if (this.asked) this.off = v.at; this.asked = false; v.asked = false; } if (this.t > .5) { this.t = 0; this.write(); this.brink(); if (F.sat) { F.h = ''; const h = this.hint(); if (h !== this.said) this.G.ui.hint(this.said = h); } else this.said = null; } if (F.sat && !this.was) this.was = F.sat; if (this.was && !F.sat && F.act?.name !== 'rise') { F.glide(); a.x = Math.sign(this.was.x) * .05; if (this.was.z > v.car.spec.plan.H - 1.1) a.z = this.was.z - .75; this.was = null; F.carry(); } return; }
    if (!F.on || F.away) { this.at = null; T.aboard = null; return; }
    // the open door she stands before lets her in although a bus is a wall for walkers
    const w = F.way; T.aboard = w?.car?.v || null; if (w?.car?.v) { w.car.v.hold = true; const a = F.inside(w.car, p.x, p.z, F.y); if (a.x < 1.24) { F.board(w.car); this.board(w.car.v); } } for (const v of this.buses.real.shown) if (v !== T.aboard) v.hold = false;
    if (this.t > .5) { this.t = 0; this.at = this.stop(); this.board1 = this.at && departures(this.at, now(), 1)[0]; this.coming = this.at && this.buses.v.find(v => v.run.pattern.stops[v.next] === this.at && v.halt < 60); }
  }
  /** Does a bus have to stop at its next stop? Those with nobody aboard whom we know always do, and none passes a stop before its time. */
  wants(v) { return v !== this.v || v.asked || v.late < 5 || v.next === 0 || v.next >= v.route.stops.length - 1 || Math.abs(Math.sin(v.hue * 991 + v.next * 57.3)) < .55; }
  /** After the traffic has moved the bus, she and her eye go with it: a step later she would tremble. */
  after(dt) {
    const F = this.foot, v = this.v; if (!v || !v.car || F.car !== v.car) return; F.carry(); F.tell(); const r = F.bike.hero.root; r.position.set(F.pos.x, F.y - F.lift, F.pos.z); r.rotation.y = -F.yaw;
    // swaying: she leans against the push of the bus
    const push = clamp((v.v - (this.v0 ?? v.v)) / (dt || 1), -3, 3); this.v0 = v.v; this.lean = damp(this.lean || 0, push, 3, dt); const turn = clamp(Math.atan2(Math.sin(v.yaw - (this.y0 ?? v.yaw)), Math.cos(v.yaw - (this.y0 ?? v.yaw))) / (dt || 1) * v.v, -3, 3); this.y0 = v.yaw; this.bank = damp(this.bank || 0, turn, 3, dt); if (!F.sat) { const a = F.yaw - v.yaw; r.rotation.x = .022 * (this.lean * Math.cos(a) + this.bank * Math.sin(a)); r.rotation.z = .022 * (this.bank * Math.cos(a) - this.lean * Math.sin(a)); } else if (!this.G.I.looking) F.bike.look = damp(F.bike.look, Math.sign(F.sat.x) * 1.15 * (F.sat.yaw ? -1 : 1), 3.4, dt); // from her seat she looks out of the window
  }
  write() { const v = this.v; if (!v.run) return SCREEN.draw({ to: 'Fora de servei' }); const s = now().s, i = v.at ?? v.next, S = v.run.pattern.stops, late = v.late || 0, L = []; for (let j = i; j < Math.min(S.length, i + 4); j++) { const m = Math.max(0, Math.round((v.run.base + v.run.R.arr[j] + Math.max(0, late) - s) / 60)); L.push([clean(S[j].name), j === i && v.at !== undefined ? 'ara' : m + ' min']); } SCREEN.draw({ line: v.run.line.id, color: '#' + String(v.run.line.color).replace('#', ''), to: clean(v.run.headsign), stops: L, stop: this.asked || !!v.asked }); }
  /** Beyond the last of our streets the part EDGE of the walk takes over. */
  brink() { const v = this.v, b = this.G.ground.bounds, out = v.x < b[0] + 60 || v.z < b[1] + 60 || v.x > b[2] - 60 || v.z > b[3] - 60 || v.rm !== undefined && !this.G.streets.nearest(v.x, v.z, 90, 8); if (out && !this.out) { this.out = true; emit('edge', { x: v.x, z: v.z, line: v.run?.line.id, by: 'bus', name: v.run && clean(v.run.to) }); } }
  /** From the live map into the bus itself. */
  async join(run) {
    const G = this.G, F = this.foot, W = this.buses.way(run); if (!W) return G.ui.toast(`The ${run.line.id} is outside the city`, 'It can be followed on the map.', '', 3000); const o = W.at(this.buses.target(run, now().s)); this.joining = true; try { return await this.enter(run, o); } finally { this.joining = false; } }
  async enter(run, o) {
    const G = this.G, F = this.foot; await G.A.to(o.x, o.z, Math.atan2(o.dx, -o.dz)); if (!F.on) G.play.walk ? G.play.walk.begin(true) : F.leave('drop'); this.buses.reset(F.pos, run);
    for (let i = 0; i < 400; i++) { const v = this.buses.v.find(v => v.run === run || v.run.id === run.id); if (v) { G.traffic.aboard = v; this.buses.keep = v; if (v.car) { F.act = null; F.land(null); F.board(v.car); F.at.x = 0; F.at.z = v.car.spec.plan.cab + .5; F.at.y = .36; F.at.yaw = 0; F.carry(); this.tapped = true; this.board(v); this.tapped = true; this.buses.keep = null; return v; } } await new Promise(r => setTimeout(r, 30)); } return null;
  }
}
