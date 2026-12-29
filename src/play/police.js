// The report: which station, how she gets there, and a short scene at the desk with an officer who has seen everything.
// Stations: the Guàrdia Urbana's own contact page (ajuntament.barcelona.cat/guardiaurbana/ca/contacte: reports taken day and night) and the city's entries in OpenStreetMap, both read on 25 December 2026. Only those whose street was found in one of the two.
import { clamp, angleTo, project } from '../data.js'; import { emit } from './bus.js'; import { isReady } from '../outline.js'; import { mine } from '../hire/brands.js';
export const STATIONS = [
  ['Guàrdia Urbana, Ciutat Vella', 'La Rambla, 43', 41.37956, 2.17440],
  ['Mossos i Guàrdia Urbana, Barceloneta', 'Passeig de Joan de Borbó, 32', 41.37881, 2.18817],
  ['Mossos d’Esquadra, Eixample', 'Plaça d’Espanya, 1', 41.37546, 2.15051],
  ['Guàrdia Urbana, Eixample', 'Carrer de Nàpols', 41.39339, 2.18253],
  ['Guàrdia Urbana, Sant Martí', 'Carrer del Marroc', 41.40856, 2.20112],
  ['Mossos i Guàrdia Urbana, Gràcia', 'Avinguda de Vallcarca, 169', 41.41669, 2.14125],
  ['Guàrdia Urbana, Nou Barris', 'Carrer de Marie Curie, 20', 41.43721, 2.16524],
].map(([name, street, lat, lon]) => { const [x, z] = project(lat, lon); return { name, street, x, z }; });
export const TAXI = 9; // euros, our guess
const REACH = 5; // metres to the officer at the door
// one scene, always another ticket: who speaks, what, and what can be answered. min: city minutes it costs
const talk = (n, F) => ({
  start: { who: 'The officer', say: `Ticket number ${n}, please. ... You are number ${n}. We are at ${n - 1}. Patience.`, options: [{ text: `They stole my ${mine().name}!`, then: 'stolen' }, { text: 'There is nobody else here.', then: 'nobody' }, { text: 'I will wait.', then: 'wait', min: 6 }] },
  nobody: { who: 'The officer', say: `Number ${n - 1} may come back. They only went for a coffee. In 2019. Fine: what was stolen?`, options: [{ text: mine().said, then: 'red' }, { text: 'My faith in people.', then: 'faith', min: 2 }] },
  wait: { who: 'The officer', say: `Number ${n}! See? The system works. What was stolen?`, options: [{ text: mine().said, then: 'red' }, { text: 'Six minutes of my life.', then: 'faith' }] },
  stolen: { who: 'The officer', say: 'Again? You are the fourth today. This happens all the time, and between us: there is not much we can do about it. Do you want to describe the bike anyway?', options: [{ text: 'So nobody will look for it?', then: 'why' }, { text: `${mine().hue}, heavy, somebody on it.`, then: 'red' }, { text: 'Like all the others.', then: 'red' }] },
  faith: { who: 'The officer', say: 'That is a different form, and it is on the second floor. Here we do bikes.', options: [{ text: 'Then: a' + mine().said.slice(1), then: 'red' }] },
  red: { who: 'The officer', say: `${mine().hue}. Good, that leaves ${mine().rest}. Did you ${mine().tariff ? 'lock it to a stand' : 'leave it in a dock'}?`, options: [{ text: F.wasLong ? 'No. I left it for ages.' : 'No. Only for a minute.', then: 'honest' }, { text: `Define “${mine().tariff ? 'stand' : 'dock'}”.`, then: 'dock', min: 2 }] },
  dock: { who: 'The officer', say: `${mine().tariff ? 'The steel thing in the shape of a U, upside down.' : 'The thing with the number on it.'} It holds the bike. That is all it does, and it does it very well.`, options: [{ text: 'Then no.', then: 'honest' }] },
  honest: { who: 'The officer', say: 'Honest. I write “honest”. Then I am honest, too: this happens every day, and we never find them. By now it has another colour, or it is four parts.', options: [{ text: 'And you can do nothing?', then: 'why' }] },
  why: { who: 'The officer', say: `We keep our eyes open. Both of them. But take the report: with it ${mine().name} does not charge you for the bike, and you can go and hire another one. Català, castellano or English?`, options: [{ text: 'Català, sisplau.', then: 'ca', min: 8 }, { text: 'Castellano.', then: 'es', min: 9 }, { text: 'English.', then: 'en', min: 14 }] },
  ca: { who: 'The officer', say: 'Molt bé! For that you get the pen that writes. Sign here, here, and here.', options: [{ text: 'Sign everything.', then: 'end', min: 3 }, { text: 'Read it first.', then: 'read', min: 9 }] },
  es: { who: 'The officer', say: 'Perfecto. Page two is in Catalan, page three is a map of the car park. Sign all of them.', options: [{ text: 'Sign everything.', then: 'end', min: 3 }, { text: 'Read it first.', then: 'read', min: 9 }] },
  en: { who: 'The officer', say: 'The English one says: “The bicycle has been subtracted.” We know. We have asked for a new one since the Olympics.', options: [{ text: 'It has been subtracted.', then: 'end', min: 3 }, { text: 'Read it first.', then: 'read', min: 9 }] },
  read: { who: 'The officer', say: 'Somebody who reads it! Wait, I must tell the others. ... Nobody believes me. Sign here.', options: [{ text: 'Sign.', then: 'end', min: 2 }] },
  end: { who: 'The officer', say: `Stamp. Stamp. The second one was for me, I like the sound. If we find your bike, we call you. We will not call you. Send this to ${mine().name}, and next time: the thing ${mine().tariff ? 'in the shape of a U' : 'with the number on it'}.`, options: [{ text: `Thank you. The ${mine().tariff ? 'stand' : 'dock'}.`, then: null }] },
});

export class Police {
  constructor(loss) { this.L = loss; this.on = false; this.scene = null; this.station = null; }
  get F() { return this.L.F; }
  get list() { const [x0, z0, x1, z1] = this.F.game.bounds; return STATIONS.filter(s => s.x > x0 + 20 && s.x < x1 - 20 && s.z > z0 + 20 && s.z < z1 - 20); }
  nearest(x = this.F.pos.x, z = this.F.pos.z) { return this.list.map(s => [Math.hypot(s.x - x, s.z - z), s]).sort((a, b) => a[0] - b[0])[0]?.[1]; }
  /** The pavement before the house: from the middle of the street towards the station, until the wall. */
  door(s) { if (s.door && (s.sure || !isReady(s.x, s.z))) return s.door; s.sure = isReady(s.x, s.z); /* before its cell stands nobody knows where its wall is */ const S = this.F.s, q = S.nearest(s.x, s.z, 90, 7) || { x: s.x, z: s.z }, d = Math.hypot(s.x - q.x, s.z - q.z) || 1, ux = (s.x - q.x) / d, uz = (s.z - q.z) / d; let x = q.x, z = q.z; for (let k = 0; k < Math.min(d, 40); k += .25) { const nx = q.x + ux * k, nz = q.z + uz * k; if (S.resolve({ x: nx, z: nz }, .55)) break; if (S.bumpPosts({ x: nx, z: nz }, .4)) continue; x = nx; z = nz; } return s.door = { x, z, yaw: Math.atan2(-ux, uz) }; } // the officer looks out to the street
  /** The nearest station is where she has to go now. Without one in reach she owes the bike. */
  open() { this.rode = false; const F = this.F, s = this.station = this.nearest(); if (!s) { this.L.settle('nothing', 'There is no station in reach.'); return null; } const d = this.door(s); this.on = true; F.gps?.()?.set({ x: d.x, z: d.z, name: s.name, icon: 'police', kind: 'police' }); return s; }
  hurry() { if (this.open()) this.taxi(); }
  /** due: seconds of ours that are left to report the theft */
  offer(title, due) {
    const F = this.F, s = this.open(); if (!s) return; const d = this.door(s), far = Math.hypot(d.x - F.pos.x, d.z - F.pos.z);
    F.ask.show({ sudden: true, title, text: `A theft must be reported within two hours. In this game that leaves you ${Math.max(1, Math.round(due / 60))} minutes. The nearest station is ${s.name}, ${s.street}.`, options: [{ text: 'Go there on foot', note: `${Math.round(far / 10) * 10} m` }, { text: 'Take a taxi', note: `about €${TAXI}`, go: () => this.taxi() }, { text: 'Let it go', note: 'you owe the full amount', go: () => { this.stop(); this.L.settle('nothing', 'You walked away.'); } }] });
  }
  /** By taxi to the desk itself. */
  async taxi() { const F = this.F, s = this.station; if (!s) return; await F.arrive(s.x, s.z); if (!this.on) return; const d = this.door(s); this.rode = true; this.L.due -= Math.min(60, Math.hypot(d.x - F.pos.x, d.z - F.pos.z) / 9); F.arm = null; F.props.last = null; F.traffic.clear(); F.ui.toast('Taxi!', `“${s.name}? What did you do?”`, '', 3200); this.L.say('taxi'); this.enter(); F.bike.camYaw = F.yaw; F.y = F.s.height(F.pos.x, F.pos.z); }
  stop() { if (this.on) { const g = this.F.gps?.(); if (g?.target?.kind === 'police') g.clear(); } this.on = false; this.scene = null; this.F.shot = null; const p = this.cop; this.cop = null; if (p && !p.gone) this.F.street.bodies.free(p, true); }
  update(dt) {
    const F = this.F, s = this.station; if (!s) return; const d = this.door(s), r = Math.hypot(d.x - F.pos.x, d.z - F.pos.z); this.far = r; if (this.cop?.gone) this.cop = null;
    if (!this.cop && r < 80) { const p = F.people.make({ id: 'guardia', x: d.x, z: d.z, yaw: d.yaw, mode: 'walk', sp: 1, lead: { gone: 1 } }); if (p) { this.cop = p; p.has = []; p.L = p.R = p.s0.L = p.s0.R = null; F.street.bodies.lead(p, 9999, (q, dt) => { q.v = 0; q.x = d.x; q.z = d.z; const to = this.far < 9 ? Math.atan2(F.pos.x - q.x, q.z - F.pos.z) : d.yaw; q.yaw += clamp(angleTo(q.yaw, to), -3 * dt, 3 * dt); }); } }
    if (this.scene) { this.L.due += dt; this.frame(d); this.space(d, dt); } /* the clock is polite and waits while they talk; the answers cost minutes */ else F.ask.chase(`${s.name} ${Math.round(r)} m`, `${Math.max(0, Math.floor(this.L.due / 120))}:${String(Math.floor(Math.max(0, this.L.due) / 2 % 60)).padStart(2, '0')} h left`, Math.atan2(d.x - F.pos.x, F.pos.z - d.z) - F.bike.camYaw - F.bike.look);
  }
  hint() { return this.on && !this.scene && this.far < REACH ? '<kbd class="tap">E</kbd> Report the bike' : ''; }
  key(k) { if (k !== 'use' || !this.on || this.scene || !(this.far < REACH)) return false; this.enter(); return true; }
  enter() { const F = this.F, d = this.door(this.station), c = 1.55; F.glide(); F.v = 0; F.pos.set(d.x + Math.sin(d.yaw) * c, 0, d.z - Math.cos(d.yaw) * c); F.yaw = d.yaw + Math.PI; F.ask.chase(null); F.ui.hint(''); const n = 40 + Math.floor(this.L.dice() * 59); this.number = `BCN-${100000 + Math.floor(this.L.dice() * 899999)}`; this.scene = { talk: talk(n, { wasLong: this.L.t > 120 }), min: 0 }; this.L.say('desk', { at: this.station.name }); this.go('start'); }
  go(id) { const Z = this.scene; if (!Z) return; if (!id) return this.done(); const N = Z.talk[id]; Z.id = id; Z.turn = 0; if (this.cop) this.F.street.bodies.gest(this.cop, id === 'end' ? 'clap' : 'point', 1.1); this.F.ask.show({ who: N.who, text: N.say, options: N.options.map(o => ({ text: o.text, note: o.min ? `${o.min} min` : '', go: () => { Z.min += o.min || 0; this.L.due -= (o.min || 0) * 2; this.go(o.then); } })) }); }
  /** The camera stands at her shoulder, a little to one side of the two. */
  frame(d) { const F = this.F, s = Math.sin(d.yaw), c = Math.cos(d.yaw), y = F.s.height(d.x, d.z), side = this.scene.id === 'end' ? -1 : 1, out = 2.5, r = .85 * side; F.shot = { from: [d.x + s * out + c * r, y + 1.62, d.z - c * out + s * r], at: [d.x + s * .5 - c * .12 * side, y + 1.42, d.z - c * .5 - s * .12 * side], fov: 42 }; }
  /** Passers-by go round the two of them. */
  space(d, dt) { const x = d.x + Math.sin(d.yaw) * 1.4, z = d.z - Math.cos(d.yaw) * 1.4; for (const p of this.F.people.p) { if (p.ctl || p.sit || p.fallen) continue; const dx = p.x - x, dz = p.z - z, r = Math.hypot(dx, dz); if (r < 3.4) this.F.street.bodies.step(p, dx / (r || 1) * 2.6 * dt, dz / (r || 1) * 2.6 * dt); } }
  done() { const F = this.F, min = this.scene.min; F.glide(); this.L.say('reported', { min }); emit('reported', { station: this.station.name, number: this.number }); this.L.due = Infinity; this.stop(); F.ask.chase(null); this.L.settle('report'); }
}
