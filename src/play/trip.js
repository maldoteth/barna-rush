// Metro, FGC and bus on the maps, and the guide: a journey of src/transit/journey.js followed leg by leg, with the line on the ground to the right entrance and a small card that says what comes next.
//   offer(card, row, goal)   puts the journey into the goal's card on the big map      start(journey, goal)   stop()      draw(g, X, Y, d)   its lines on the big map
import { net, T, departures, path } from '../transit/timetable.js';
import { now, text } from '../transit/clock.js';
import { plan } from '../transit/journey.js';
import { metres } from './gps.js';
import { on, emit } from './bus.js';
import { bird } from '../pigeon/bird.js';
const el = (t, c, h, p) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; p?.append(e); return e; }, KIND = l => l.kind === 'bus' ? 'bus' : l.op === 'fgc' ? 'fgc' : 'metro', mins = s => Math.max(1, Math.round(s / 60)), CSS = `
.trip-plan { position: relative; background: #14161ae8; border-radius: 14px; padding: 10px 12px 11px; pointer-events: auto; font-variant-numeric: tabular-nums } .trip-plan b { display: block; font: 700 17px/1.2 var(--font-sans); padding-right: 26px } .trip-plan > span { display: block; font-size: 14.5px; line-height: 1.3; opacity: .86; margin-top: 2px } .trip-plan .x { position: absolute; right: 6px; top: 5px; width: 28px; height: 28px; font-size: 20px; line-height: 1; opacity: .7 } .trip-plan .x:hover { opacity: 1 }
.legs { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin: 8px 0 0; padding: 0; list-style: none; font: 600 13.5px/1 var(--font-sans) } .legs li { display: inline-flex; align-items: center; gap: 2px; padding: 0 } .legs li + li::before { content: ''; width: 5px; height: 5px; margin-right: 5px; border: solid currentColor; border-width: 1.5px 1.5px 0 0; transform: rotate(45deg); opacity: .45 } .legs i { font-style: normal; font-weight: 700; padding: 4px 7px; border-radius: 4px; min-width: 14px; text-align: center } .legs .done { opacity: .38 } .legs svg { width: 17px; height: 17px } .legs em { font-style: normal; margin-left: auto; opacity: .8 }
.gps-card .by { border-top: 1px solid #0002; margin-top: 12px; padding-top: 10px } .gps-card .by p { margin: 0 } .gps-card .by .legs + p { margin-top: 7px; font-size: 14.5px; color: #55524a } .lines { display: flex; flex-wrap: wrap; gap: 4px; margin: 8px 0 0 } .lines i { font: 700 13px/1 var(--font-sans); padding: 4px 7px; border-radius: 4px }`;
const FEET = '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-label="on foot"><circle cx="18.6" cy="6.2" r="2.9" fill="currentColor" stroke="none"/><path d="M17.6 12.2l-1.7 8.2M15.9 20.4l4.3 3.6 1.5 5.6M15.9 20.4l-2 5-3.6 4M17.4 12.7l-4.6 2.2-1.4 4.2M18 12.7l2.6 3.8 4 1.3"/></svg>';
/** A line's name on its own colour. */
export const badge = l => { const i = document.createElement('i'); i.textContent = l.id; i.style.background = l.color; i.style.color = l.text; return i; };

export class Trip {
  /** walk: src/play/walk.js */
  constructor(walk) { this.w = walk; this.on = false; this.t = 0; el('style', '', CSS, document.head); on('arrived', e => { if (this.on && e.kind === 'stage') this.reach(); }); on('board', e => this.board(e.car)); on('alight', () => { this.car = null; if (this.on) this.t = 9; }); on('goalgone', () => { if (this.on && !this.own) this.stop(); }); on('goal', e => { if (this.on && !this.own && e.kind !== 'stage') this.stop(true); }); this.ready = this.signs(); }
  get gps() { return this.w.gps(); }
  /** The entrances and stops on both maps, once the timetable is there. */
  async signs() {
    await net(); while (!this.gps?.big) await new Promise(r => setTimeout(r, 300)); await this.w.edge?.ring; const G = this.gps, [x0, z0, x1, z1] = G.game?.bounds || [-1e5, -1e5, 1e5, 1e5], out = o => o.x < x0 || o.x > x1 || o.z < z0 || o.z > z1, L = new Map(T.lines.map(l => [l.id, l])); G.trip = this; let k = 0;
    for (const e of T.entrances) { const s = T.stations.get(e.station); if (!s || out(e)) continue; const lines = s.lines.map(i => L.get(i)).filter(Boolean), fgc = lines.length && lines.every(l => l.op === 'fgc'); G.add({ id: 'way ' + e.id, x: e.x, z: e.z, icon: fgc ? 'fgc' : 'metro', label: s.name, note: fgc ? 'FGC' : lines.some(l => l.op === 'fgc') ? 'Metro and FGC' : 'Metro', lines, data: { address: e.street }, least: .16 }); if (++k % 150 === 0) await new Promise(r => setTimeout(r)); }
    for (const s of T.stops) { if (s.station || out(s) || !s.at.length || this.w.edge?.depth(s.x, s.z) < 0) continue; const lines = new Set(); for (let j = 0; j < s.at.length; j += 2) lines.add(s.at[j].line); G.add({ id: 'stop ' + s.id, x: s.x, z: s.z, icon: 'bus', label: s.name, note: 'Bus stop', lines: [...lines].sort((a, b) => a.id.localeCompare(b.id, 'ca', { numeric: true })), least: .85 }); if (++k % 150 === 0) await new Promise(r => setTimeout(r)); }
    G.learnt = false; this.known = true; if (G.big.on) G.big.legend();
  }
  /** The lines that stop at a sign of the map, for its card. */
  lines(b, card) { if (!b.lines?.length) return; const e = el('div', 'lines', '', card); for (const l of b.lines) e.append(badge(l)); }

  // ---------- the plan
  chips(J, i = -1) { const u = el('ul', 'legs', ''); J.legs.forEach((l, k) => { if (l.how === 'walk' && (l.change || l.m < 60)) return; const li = el('li', k < i ? 'done' : '', '', u); l.how === 'walk' ? li.innerHTML = `${FEET}${mins(l.m / 1.45)}'` : li.append(badge(l.line)); }); return u; }
  async offer(card, row, goal) {
    if (!this.known) return; const no = this.no = (this.no || 0) + 1, p = bird.on ? bird.pos : this.w.bike.pos, box = el('div', 'by', '<p>Looking at the timetable</p>', card), c = now(); card.insertBefore(box, row); const J = await plan([p.x, p.z], [goal.x, goal.z], c); if (no !== this.no || !box.isConnected) return; if (!J || J.legs.length < 2) { box.remove(); return; }
    this.seen = J; this.gps.big.dirty = true; box.innerHTML = ''; box.append(this.chips(J)); const r = J.legs.filter(l => l.how === 'ride'), rail = r.every(l => l.line.kind !== 'bus'), wait = r[0].dep - c.s; el('p', '', '', box).textContent = `${mins(J.arrive - c.s)} min, there at ${text(J.arrive)}. ${wait > 3600 ? `The first one leaves at ${text(r[0].dep)}.` : `${r[0].line.id} leaves ${r[0].stop.name} at ${text(r[0].dep)}.`}`;
    const b = el('button', '', ''); b.textContent = rail ? 'Go there by metro' : r.some(l => l.line.kind !== 'bus') ? 'Go by metro and bus' : 'Go there by bus'; b.onclick = () => { this.gps.big.leave(); this.start(J, goal); }; row.prepend(b);
  }
  start(J, goal) { this.stop(true); this.J = J; this.goal = { ...goal }; this.on = true; this.i = 0; this.car = null; if (!this.box) { this.box = el('div', 'trip-plan', '<b></b><span></span><button class="x" aria-label="End the journey" title="End the journey">×</button>'); this.box.lastChild.onclick = () => this.stop(); } this.gps.box.prepend(this.box); if (!this.w.foot.active && !bird.on) this.w.go('walk'); this.leg(); emit('journey', { legs: J.legs, goal }); }
  /** quiet: something else has become the goal; it stays. */
  stop(quiet) { if (!this.on) return; this.on = false; this.box.remove(); if (!quiet) { this.own = true; this.gps.clear(); this.own = false; } }
  get now() { return this.J.legs[this.i]; }
  aim(o) { this.own = true; this.gps.set(o); this.own = false; }
  /** What a new leg asks for on the map and on the ground. */
  leg() {
    const l = this.now; this.sum = null; this.t = 9; if (!l) return this.stop(true); if (l.how === 'walk') { if (l.last) { this.aim({ ...this.goal, kind: this.goal.kind || 'place' }); return; } if (l.change && l.inside) { this.i++; return this.leg(); } const r = this.J.legs[this.i + 1], x = l.to[0], z = l.to[1]; this.aim({ x, z, name: r.stop.name, icon: KIND(r.line), kind: 'stage', id: l.entrance?.id, r: l.entrance ? 4.5 : 6 }); } else { this.own = true; this.gps.drop(); this.own = false; }
  }
  reach() { if (this.now?.how === 'walk') { this.i++; this.leg(); } }
  /** She has got on something: is it one that goes where the journey goes? */
  board(car) { this.car = car; if (!this.on) return; const l = this.now, r = l?.how === 'ride' ? this.i : this.i + 1, q = this.J.legs[r]; if (q?.how === 'ride') { if (this.i !== r) { this.i = r; this.leg(); } } this.t = 9; }
  /** The train or bus she is in. */
  get run() { return this.car?.train?.run || (this.car && this.w.traffic.aboard?.run) || null; }
  /** The next one that goes there from this stop. */
  next(l, n = 1, after = 0) { const at = l.stop.station ? T.stations.get(l.stop.station).stops : [l.stop]; const c = now(); return departures(at, { day: c.day, s: c.s + after }, n, P => { if (P.line !== l.line) return false; const j = P.stops.findIndex(s => s === l.off || s.station && s.station === l.off.station); return j > 0 && P.stops.findIndex(s => at.includes(s)) < j; }); }
  step(dt) {
    if (!this.on || (this.t += dt) < .5) return; this.t = 0; const l = this.now, F = this.w.foot, p = this.w.bike.pos; if (!l) return this.stop(true); if (l.how === 'walk' && !l.last && F.deep) return this.reach(); const near = s => Math.hypot(s.x - p.x, s.z - p.z);
    if (l.how === 'ride') { const run = this.run, wrong = run && run.line !== l.line; if (this.car) this.rode = !wrong; else if (this.rode && near(l.off) < 190) { this.rode = false; this.i++; return this.leg(); }
      if (this.car && !wrong) { const N = run?.next?.findIndex(q => q.stop === l.off || q.stop.station && q.stop.station === l.off.station); this.say(N === 0 ? 'Get off at the next stop' : N < 0 || N === undefined && run ? 'Get off here' : `Get off at ${l.off.name}`, N > 0 ? `${N + 1} stops, there at ${text(run.next[N].s)}` : N === 0 ? `${l.off.name}, at ${text(run.next[0].s)}` : `${l.n} stops`); }
      else if (wrong) this.say(`This is the ${run.line.id}`, `Get off and take the ${l.line.id} towards ${l.to}`); else { const d = this.next(l)[0], w = d ? d.wait : 0; this.say(`${l.line.id} towards ${d?.headsign || l.to}`, d ? `${w < 45 ? 'Coming in now' : w < 3600 ? `In ${mins(w)} min` : `At ${text(d.s)}`}. Get off at ${l.off.name}, ${l.n} ${l.n === 1 ? 'stop' : 'stops'}` : 'Nothing goes there today'); } return; }
    if (l.last) { const way = this.gps.way, left = way ? way.len - this.gps.done : l.m; if (!this.gps.goal) return this.stop(true); this.say(this.goal.name || 'Your goal', F.deep ? `Up to the street${l.exit?.street ? `: ${l.exit.street}` : ''}` : `${metres(left)} on foot`); return; }
    const r = this.J.legs[this.i + 1], way = this.gps.way, d = this.next(r, 1, (way ? way.len - this.gps.done : l.m) / 1.45 + (l.entrance ? 60 : 0))[0]; this.say(r.stop.name, `${l.entrance?.street ? `Entrance ${l.entrance.street}. ` : ''}${r.line.id} towards ${d?.headsign || r.to}${d ? ` at ${text(d.s)}` : ''}`);
  }
  say(b, s) { const e = this.box, k = `${b}|${s}|${this.i}`; if (k === this.sum) return; this.sum = k; e.children[0].textContent = b; e.children[1].textContent = s; e.querySelector('.legs')?.remove(); e.insertBefore(this.chips(this.J, this.i), e.lastChild); }

  /** Each ride in its own colour, on the big map. */
  draw(g, X, Y, d) {
    const J = this.on ? this.J : this.gps.goal && this.gps.big.chosen?.goal ? this.seen : null; if (!J) return; g.lineCap = g.lineJoin = 'round'; for (const l of J.legs) { if (l.how !== 'ride') continue; const W = path(l.P), m0 = l.P.at[l.i], m1 = l.P.at[l.j]; g.beginPath(); g.moveTo(X(l.stop.x), Y(l.stop.z)); for (let i = 0; i < W.m.length; i++) if (W.m[i] > m0 && W.m[i] < m1) g.lineTo(X(W.x[i]), Y(W.z[i])); g.lineTo(X(l.off.x), Y(l.off.z)); g.strokeStyle = '#fff'; g.lineWidth = 9 * d; g.stroke(); g.strokeStyle = l.line.color; g.lineWidth = 5.5 * d; g.stroke(); for (let i = l.i; i <= l.j; i++) { const s = l.P.stops[i], big = i === l.i || i === l.j; g.beginPath(); g.arc(X(s.x), Y(s.z), (big ? 6 : 3.4) * d, 0, 7); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = big ? '#14161a' : l.line.color; g.lineWidth = (big ? 2.4 : 1.6) * d; g.stroke(); } }
  }
}
