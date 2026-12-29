import * as THREE from 'three'; import { clamp, damp, angleTo, hash } from '../data.js'; import { shape } from '../art/library.js'; import { on, emit } from './bus.js';
import { SPARED, roleOf, phoneOf } from './phones.js'; import { num, esc } from './hud.js'; import { SnatchRun } from './snatchrun.js'; import { Mask } from './mask.js';
const REACH = 3.8, EARLY = 4.2, SEE = 36, MIN = 1, HAND = 22 * 12, SPARK = 4, IN_HAND = new Set(['phone', 'call']), HER = { id: 'runner_woman' };
const CSS = `.snatchmark { position: absolute; left: 0; top: 0; padding: 4px 10px 5px; background: #101010e0; color: #fff; border: 2px solid #ffd23a; border-radius: 9px; font: 700 17px/1.1 var(--font-sans); font-variant-numeric: tabular-nums; text-align: center; white-space: nowrap; pointer-events: none; box-shadow: 0 2px 10px #0006; will-change: transform }
.snatchmark small { display: block; font: 600 12px/1.25 var(--font-sans); opacity: .8 } .snatchmark.near { background: #ffd23a; color: #101010; border-color: #101010 } .snatchmark.alert { background: var(--red); border-color: #fff; text-transform: uppercase }`;

/**
 * Phone snatching from the bike, only in thief mode: off until the button with the mask is pressed (mask.js), so that nobody is robbed by accident.
 * Beside somebody with a phone in hand, E takes it, and every snatch sends the Guardia Urbana after her (heat.js).
 * Lose them and the phones in the bag are sold; get caught and they go back to their owners. The run Pispa! is built on it (snatchrun.js).
 */
export class Snatch {
  /** play: the Play of src/play/index.js. street: the Street of react.js, whose bodies, voices and thieves are used here. */
  constructor(play, street) {
    Object.assign(this, { play, street, P: play.traffic.people, bag: [], t: 0, k: 1, wait: 0, wish: 0, target: null, near: false, dist: 0, side: 1, armSide: 1, arm: 0, flight: null, v: new THREE.Vector3() });
    this.saved = play.saved.snatch ||= { cash: 0, phones: 0, caught: 0, best: 0, runs: 0 };
    const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
    this.tag = document.createElement('div'); this.tag.className = 'snatchmark off'; play.ui.root.append(this.tag);
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45 }); m.name = 'snatched'; this.phone = new THREE.Mesh(shape('props', 'phone'), m); Object.assign(this.phone, { name: 'snatched-phone', visible: false, frustumCulled: false }); play.scene.add(this.phone);
    street.thieves.play = play;
    this.run = new SnatchRun(this); this.on = false; this.mask = new Mask(play.ui.root.querySelector('.swap'), () => this.toggle()); play.heat.patrol.street = street;
    on('fined', () => this.seize()); on('escaped', () => this.run.escaped()); on('abandoned', () => { if (!this.run.on) this.seize('Left behind', 'The phones were in the basket'); }); on('fall', () => this.run.fell());
  }
  get bike() { return this.play.bike; }
  get heat() { return this.play.heat; }
  get bodies() { return this.street.bodies; }
  get voices() { return this.street.voices; }
  get worth() { return this.bag.reduce((a, q) => a + q.worth, 0); }
  dice() { return hash(this.k++, 7717); }
  /** Turns thief mode on or off. Off ends the run; it does not call off the police. */
  toggle(on = !this.on) {
    if (on === this.on) return; this.on = on; this.wish = 0; this.mask.set(on); if (on) this.heat.patrol.ready(); else this.run.end('quit', true);
    this.play.hud.pop(on ? 'Thief mode' : 'Honest again', 0, { note: on ? 'Ride past a phone in a hand and press E' : this.bag.length ? 'Tell that to the Guardia behind you' : 'Everybody keeps their phone' }); this.play.sound.ping(on ? 392 : 523, .16, .06, 'triangle'); this.play.sound.ping(on ? 311 : 659, .3, .06, 'triangle', .1);
  }
  /** In thief mode, on the bike, rolling, upright, and not in the first lesson. */
  ready() { const P = this.play; return this.on && P.mode() === 'ride' && !P.lesson.on && !this.street.thieves.job?.crew && P.tricks.mode !== 'down' && this.bike.v > MIN; }
  holds(p) { return IN_HAND.has(p.R) || p.L === 'phone'; }
  /** A phone in hand, nobody's child or grandparent, and not already part of something else: a thief's job, a fall, a scene. */
  can(p) { if (p.gone || p.fallen || p.ctl || p.robbed || SPARED.has(p.id) || !this.holds(p)) return false; const J = this.street.thieves.job; return !J || (p !== J.who && p !== J.t && p !== J.cop); }
  /** Looking at the bike right now (people.js turns heads on a bell, a near miss or a rider on the pavement), so they hold on to it. */
  alert(p) { const t = this.P.t; return t > p.heed + .55 && t < p.stop; }
  lootOf(p) { if (!p.loot) { const role = roleOf(p); p.loot = { role, ...phoneOf(role, hash(p.n, 977)) }; } return p.loot; }
  /** Where the phone is now, worked out from the bones the person is drawn with. */
  hand(p, out) { const b = this.P.crowd.bonesOf(p.row), o = p.L === 'phone' ? HAND + 12 : HAND, k = p.scale || 1, c = Math.cos(p.yaw), s = Math.sin(p.yaw), x = b[o + 3] * k, z = b[o + 11] * k; return out.set(p.x + c * x - s * z, (p.y || 0) + b[o + 7] * k, p.z + s * x + c * z); }
  /** Every frame. mode: what Play.mode() says. */
  step(dt, mode) {
    this.mask.show(mode === 'ride'); this.t += dt; this.wait -= dt; this.fly(dt); this.reach(dt); this.run.step(dt, mode);
    if (mode !== 'ride') { this.target = null; this.near = false; this.wish = 0; return this.hint(); }
    if (!this.run.on && this.ready()) this.run.feed(dt);
    this.look(); if (this.wish > 0) { this.wish -= dt; if (this.near && this.wait <= 0) this.grab(this.target); } this.hint(); this.sell();
  }
  /** The next one worth riding for: ahead and near the line she rides, in reach first. */
  look() {
    const B = this.bike, P = B.pos, [fx, fz] = B.fwd(); let best = null, bs = 1e9, bd = 0, side = 1;
    if (this.ready()) for (const p of this.P.p) {
      const dx = p.x - P.x, dz = p.z - P.z;
      if (Math.abs(dx) > SEE || Math.abs(dz) > SEE || !this.can(p)) continue;
      const f = dx * fx + dz * fz, s = dz * fx - dx * fz;
      if (f < -REACH || f > SEE || Math.abs(s) > 9) continue;
      const d = Math.hypot(dx, dz);
      if (f < 0 && d >= REACH) continue;
      const q = d + Math.abs(s) - (d < REACH ? 20 : 0) + (this.alert(p) ? 9 : 0) - (p === this.target ? 1.2 : 0);
      if (q < bs && this.play.streets.clear(P.x, P.z, p.x, p.z)) { bs = q; best = p; bd = d; side = s < 0 ? -1 : 1; }
    }
    this.target = best; this.dist = bd; this.near = !!best && bd < REACH; if (best) this.side = side;
  }
  /** E on the bike. True if it was meant for a phone: one in reach, or so nearly in reach that the hand waits for it. */
  key(k) {
    if (k !== 'use') return false;
    if (this.street.thieves.job?.crew?.shove()) return true;
    if (!this.ready()) return false;
    this.look();
    if (!this.target || this.dist >= REACH + EARLY) return false;
    if (this.wait <= 0 && this.near) this.grab(this.target);
    else this.wish = 1;
    return true;
  }
  grab(p) {
    this.wait = .6; this.wish = 0; this.arm = .001; this.armSide = this.side; if (this.alert(p)) return this.spotted(p);
    const at = this.hand(p, this.v).clone(), L = this.lootOf(p), B = this.bike, S = this.play.sound;
    for (const h of ['L', 'R']) { if (IN_HAND.has(p[h])) p[h] = null; if (IN_HAND.has(p.s0[h])) p.s0[h] = null; } p.has = p.has.filter(h => h !== 'phone' && h !== 'phoneL'); p.robbed = 1; p.given = 0;
    const { worth, note } = this.run.snatched(L, B.v); this.bag.push({ name: L.name, value: L.value, worth }); this.saved.phones++; this.play.ui.save();
    this.react(p); this.flight = { a: at, t: 0 }; this.phone.visible = true; this.sparks(at); this.heat.steal(this.bag.length);
    this.play.hud.pop(L.name, 0, { note }); S.ping(1480, .07, .06, 'triangle'); S.ping(1975, .16, .06, 'triangle', .05); this.play.keys.rumble(.6, .4, 120);
    emit('snatch', { x: p.x, z: p.z, what: L.name, value: worth });
  }
  /** They looked up in time: they hold on to it, say so, and it costs most of a star. */
  spotted(p) { const D = this.bodies; D.look(p, 5); D.face(p, 2.5); D.gest(p, 'clutch', 2.2); this.voices.soon('spotted', [p], 2); this.heat.add(.7); this.run.spotted(); this.play.hud.pop('Spotted!', 0, { note: this.street.zone ? 'On the pavement everybody looks up' : 'They looked up in time' }); this.play.sound.ping(233, .26, .06, 'square'); }
  /** The owner shouts and runs after her for a few steps; those about point. */
  react(p) {
    const D = this.bodies, B = this.bike; this.voices.soon('phone', [p], 2.5, { thief: HER }); D.gest(p, 'up', 2.4);
    if (!p.sit) { D.held.delete(p); p.stray = p.mode === 'walk' ? 1 : 0; let n = 0; D.lead(p, 6, (q, dt) => { n += dt; q.dg = 0; const P = B.pos; if (n > .4 && n < 3) D.go(q, P.x, P.z, 3.3, dt, 2); else { q.v = damp(q.v, 0, 6, dt); if (q.v < .05) q.v = 0; q.yaw += clamp(angleTo(q.yaw, Math.atan2(P.x - q.x, q.z - P.z)), -6 * dt, 6 * dt); if (n > 3 && !q.shook) { q.shook = 1; D.gest(q, 'fist', 2.5); } } }); }
    for (const q of this.P.p) if (q !== p && !q.ctl && !q.gone && !q.fallen && Math.abs(q.x - p.x) < 12 && Math.abs(q.z - p.z) < 12 && this.dice() < .5) { D.look(q, 3); D.gest(q, 'point', 1.6); }
  }
  sparks(a) { const B = this.bike, [fx, fz] = B.fwd(); for (let i = 0; i < 10; i++) { const r = this.dice() * 6.283, k = 1 + this.dice() * 2; this.play.fx.add(a.x, a.y, a.z, Math.cos(r) * k + fx * B.v * .5, 1 + this.dice() * 2.4, Math.sin(r) * k + fz * B.v * .5, 5, 3.4, .9, .02 + this.dice() * .015, .3 + this.dice() * .3, SPARK); } }
  /** The phone flies from their hand into the basket on the front of her bike in two fifths of a second, where it is seen from both views. */
  fly(dt) {
    const F = this.flight; if (!F) return; F.t += dt / .4; const u = Math.min(1, F.t), e = u * u * (3 - 2 * u), B = this.bike, [fx, fz] = B.fwd(), m = this.phone, x = B.pos.x + fx * .62, z = B.pos.z + fz * .62;
    m.position.set(F.a.x + (x - F.a.x) * e, F.a.y + (B.y + .95 - F.a.y) * e + Math.sin(u * Math.PI) * .45, F.a.z + (z - F.a.z) * e); m.rotation.set(u * 11, u * 6, 0); m.scale.setScalar(1.4 * (1 - clamp((u - .85) / .15, 0, 1)));
    if (u >= 1) { m.visible = false; this.flight = null; }
  }
  /** The arm goes out to the side in a tenth of a second, holds, and comes back to the bars. poses.js reads tricks.p.grab, grabSide and grabbed. */
  reach(dt) { if (!this.arm) return; const p = this.play.tricks.p, a = this.arm += dt; p.grab = a < .1 ? a / .1 : a < .3 ? 1 : Math.max(0, 1 - (a - .3) / .3); p.grabSide = this.armSide; p.grabbed = a > .12; if (a > .6) { this.arm = 0; p.grab = 0; } }
  /** No police on her any more: what is in the bag is sold, no questions asked. */
  sell() { const H = this.heat; if (!this.bag.length || H.cop || H.coming || H.stars > 0) return; const n = this.bag.length, sum = this.worth; this.bag = []; this.saved.cash += sum; this.play.ui.save(); this.play.hud.pop(`Sold: €${num(sum)}`, 0, { note: `${n} phone${n > 1 ? 's' : ''}, no questions asked` }); this.play.sound.found(); this.run.sold(sum, n); }
  /** Caught by the Guardia Urbana: the phones go back to their owners. */
  seize(title = 'Caught', why) { if (!this.bag.length) return; const n = this.bag.length, sum = this.worth; this.bag = []; this.saved.caught++; this.play.ui.save(); this.play.hud.pop(title, 0, { note: why || (n > 1 ? `${n} phones go back to their owners` : 'The phone goes back to its owner') }); this.run.busted(sum, n); }
  hint() { const U = this.play.ui, want = this.target && this.dist < REACH + EARLY ? `<kbd class="tap">${this.play.keys.pad ? 'R3' : 'E'}</kbd> Snatch the phone` : ''; if (want) { if (U.h0 !== want) U.hint(want); } else if (/Snatch the phone/.test(U.h0 || '')) U.hint(''); }
  /** The mark over the next one: what it is worth, E when it is in reach, and a warning while they look. Runs after the camera has moved. */
  draw() {
    const T = this.target, on = !!T && this.play.mode() === 'ride'; if (on !== this.shown) { this.shown = on; this.tag.classList.toggle('off', !on); } if (!on) return;
    const L = this.lootOf(T), a = this.alert(T), c = 'snatchmark' + (a ? ' alert' : this.near ? ' near' : ''), h = a ? 'Looking!' : `€${num(L.value)}${this.dist < 16 ? `<small>${esc(L.name)}</small>` : ''}`;
    if (h !== this.h) { this.h = h; this.tag.innerHTML = h; } if (c !== this.tag.className) this.tag.className = c;
    const [x, y, s] = this.voices.spot(T.x, (T.tall || 1.9) + (T.y || 0) + .3, T.z, 70); this.tag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%) scale(${s.toFixed(2)})`;
  }
}
