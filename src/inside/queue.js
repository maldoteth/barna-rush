import { hash } from '../data.js';
import { visitor } from '../people/tourists.js';
import { DOORS, FRAME, toWorld } from './plan.js';

const complaints = ['Hey! The back of the line is that way!', 'Excuse me! We’ve been waiting too!', 'No cutting in! Wait your turn!'];
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function point(door, place, offset = 0) {
  const [x, z] = door.id === 'nativity'
    ? toWorld(4.1 + place * .39 + offset, -45 - place * 1.02)
    : toWorld(-.55 + offset, 43.35 + place * 1.14);
  return { x, z };
}

export class EntranceQueue {
  constructor(G) {
    this.G = G;
    this.people = G.traffic.people;
    this.nativity = point(DOORS.find(d => d.id === 'nativity'), 0);
    this.line = [];
  }

  clear() {
    const voices = this.G.street.voices;
    if (voices.now?.l.when === 'queue') voices.hush();
    for (const p of this.line) p.gone = true;
    this.line = [];
    this.door = null;
    this.joined = false;
    this.warnedUntil = 0;
  }

  update(B, want) {
    if (this.tourSize) want = Math.max(1, want);
    if (this.door && (!want || distance(B, this.gate) > 76)) this.clear();
    if (!want || distance(B, FRAME) > 120) return;
    if (!this.door) {
      for (const d of DOORS) {
        if (this.tourSize && d.id !== 'nativity') continue;
        const gate = point(d, 0);
        if (distance(B, gate) < 64 && this.people.s.surface(gate.x, gate.z) > 0) {
          this.form(d, gate, want);
          break;
        }
      }
    }
    if (!this.door) return;
    if (distance(B, this.gate) > 12) this.warnedUntil = 0;
    if (!this.joined) return;
    if (!this.G.foot.on || distance(B, this.gate) > 25) return this.clear();
    for (const p of this.line) {
      if (distance(p, this.gate) < .9) p.gone = true;
    }
    this.line = this.line.filter(p => !p.gone);
  }

  form(door, gate, want) {
    const P = this.people, size = this.tourSize || Math.min(14, Math.ceil(want / 12));
    this.door = door;
    this.gate = gate;
    this.back = point(door, 15);
    for (let i = 0; i < size; i++) {
      const place = 1 + i * 13 / Math.max(1, size - 1);
      const { x, z } = point(door, place, (hash(i, 41) - .5) * .55);
      const yaw = Math.atan2(gate.x - x, z - gate.z) + (hash(i, 42) - .5) * .6;
      const id = this.tourSize ? (i % 2 ? 'tourist_man' : 'tourist_woman') : visitor(P, x, z);
      const p = P.make({ id, x, z, yaw, mode: 'stand', how: 'queue', home: [x, z, yaw] });
      if (!p) {
        if (this.tourSize) this.clear();
        break;
      }
      if (this.tourSize) {
        p.fed = 2;
        p.has = [];
        p.R = p.L = p.s0.R = p.s0.L = null;
      }
      this.line.push(p);
    }
  }

  get atBack() { return !this.joined && this.line.length && distance(this.G.foot.pos, this.back) < 3.2; }
  get warned() { return this.people.t < this.warnedUntil; }

  hint(door, key) {
    if (this.atBack) return key + 'Join the queue';
    if (this.joined && !this.line.length) return door ? key + 'Go into the Sagrada Família' : 'Your turn! Walk up to the door';
    if (door && door === this.door && this.line.length) {
      if (this.warned) return key + 'Go in anyway';
      return key + 'Skip the queue' + (this.joined ? ` · ${this.line.length} ahead` : '');
    }
    if (this.joined) return `Follow the queue · ${this.line.length} ahead`;
    return '';
  }

  use(door) {
    if (this.atBack) {
      this.joined = true;
      this.warnedUntil = 0;
      for (const p of this.line) p.home = [this.gate.x, this.gate.z, p.yaw];
      return true;
    }
    if (!door || door !== this.door || !this.line.length || this.warned) return false;
    const { street, foot, ui } = this.G, { bodies, voices } = street;
    const upset = this.line.filter(p => !p.gone && !p.fallen && !p.ctl)
      .sort((a, b) => distance(a, foot.pos) - distance(b, foot.pos)).slice(0, 4);
    if (!upset.length) return false;
    this.warnedUntil = this.people.t + 8;
    for (const [i, p] of upset.entries()) {
      bodies.face(p, 2.8);
      bodies.gest(p, i % 2 ? 'fist' : 'point', 2.3);
    }
    const i = Math.floor(this.people.rnd() * complaints.length), show = complaints[i];
    if (!voices.now) voices.start({ id: `queue-en-${i + 1}`, when: 'queue', lang: 'en', show }, upset[0]);
    else ui.toast(`“${show}”`, 'Sagrada Família', '', 3200);
    return true;
  }
}
