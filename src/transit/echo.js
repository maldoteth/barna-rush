// How it sounds under the ground: the street fades on the steps, tiles answer every footstep, air hums, escalators rumble, and a wind comes out of the tunnel before the train does.
import { clamp } from '../data.js';

export class Echo {
  constructor(below) { this.b = below; this.s = below.G.sound; this.on = false; this.zone = null; this.kept = new WeakMap(); }
  /** The nodes are made at the first sound; browsers allow none before a click. */
  open(m) {
    const c = m.c, rate = c.sampleRate, gain = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, noise = (sec, fn) => { const b = c.createBuffer(1, Math.floor(sec * rate), rate), d = b.getChannelData(0); fn(d); const n = Math.floor(rate * .2); for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * Math.sqrt(k) + d[d.length - n + i] * Math.sqrt(1 - k); } return b; };
    m.town.disconnect(); this.street = gain(1, m.ui); m.town.connect(this.street); this.room = gain(1, m.ui); const cut = c.createBiquadFilter(); cut.type = 'highpass'; cut.frequency.value = 130; cut.Q.value = .5; cut.connect(this.room); /* the beds go through it: a hall hums, it does not rumble */
    const tail = c.createBuffer(2, Math.floor(rate * 1.7), rate); for (let q = 0; q < 2; q++) { const d = tail.getChannelData(q); let low = 0; for (let i = 0; i < d.length; i++) { const t = i / rate, k = Math.exp(-t * 3.4); low += ((Math.random() * 2 - 1) - low) * (.62 - .3 * Math.min(1, t)); d[i] = low * k * (t < .012 ? t / .012 : 1); } for (const [t, g] of [[.017, .5], [.029, .42], [.043, .3], [.061, .22]]) d[Math.floor((t + q * .003) * rate)] += g; }
    const hall = c.createConvolver(); hall.buffer = tail; const wet = gain(.42, m.ui); hall.connect(wet); this.room.connect(hall); this.steps = gain(0, this.room); m.bike.connect(this.steps);
    const bed = (buffer, type, f, Q = .5) => { const s = c.createBufferSource(), l = c.createBiquadFilter(), g = gain(0, cut); s.buffer = buffer; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = Q; s.connect(l).connect(g); s.start(); return { g: g.gain, f: l.frequency }; }, white = noise(4, d => { let a = 0; for (let i = 0; i < d.length; i++) { a = a * .97 + (Math.random() * 2 - 1) * .09; d[i] = a; } });
    this.air = bed(noise(4, d => { let a = 0; for (let i = 0; i < d.length; i++) { a = a * .985 + (Math.random() * 2 - 1) * .05; const t = i / rate; d[i] = a + (Math.random() * 2 - 1) * .022 + .012 * Math.sin(t * 628.3) + .008 * Math.sin(t * 1256.6); } }), 'lowpass', 3800); this.wind = bed(white, 'bandpass', 240, .7);
    this.stairs = bed(noise(2.4, d => { let a = 0; for (let i = 0; i < d.length; i++) { const t = i / rate, tick = t % .4; a = a * .95 + (Math.random() * 2 - 1) * .12; d[i] = a * (.55 + .2 * Math.sin(t * 47.1)) + (tick < .03 ? Math.exp(-tick * 160) * .22 * Math.sin(tick * 2600) : 0); } }), 'lowpass', 2600);
    // the ears of the street rest while only this world is seen; their last word is on the other side of a closed door by then
    const E = this.s.ears, was = E.update.bind(E); E.update = (...a) => { if (!this.b.on) was(...a); };
  }
  frame() {
    const m = this.s.m; if (!m) return; if (this.m !== m) { this.m = m; const had = this.kept.get(m); if (had) Object.assign(this, had); else { this.open(m); const { street, room, steps, air, wind, stairs } = this; this.kept.set(m, { street, room, steps, air, wind, stairs }); } } /* tools listen on a tape of their own */ const b = this.b, far = b.temple?.on, k = far || b.mode === 'street' ? 0 : b.depth, F = b.foot; m.to(this.street.gain, far ? .012 : 1 - .985 * k, .12); m.to(this.steps.gain, k * 1.7, .12); let esc = 99, wind = 0; const S = F.floor && [...b.here].find(q => q.floors === F.floor);
    if (S && k > 0) { for (const p of F.floor.pieces) if (p.carry) { const t = clamp((F.pos.x - p.ax) * p.ux + (F.pos.z - p.az) * p.uz, 0, p.l), y = p.y0 + (p.y1 - p.y0) * t / p.l; esc = Math.min(esc, Math.hypot(p.ax + p.ux * t - F.pos.x, y - F.y, p.az + p.uz * t - F.pos.z)); } if (F.floor.now?.[0] === 'p') for (const q of S.screens || []) if (q.zone === F.floor.now && q.wait < 34 && q.wait > 16) wind = Math.max(wind, 1 - Math.abs(q.wait - 23) / 11); }
    m.to(this.air.g, k * .085, .4); m.to(this.stairs.g, k * .3 / (1 + (esc / 2.2) ** 2), .15); m.to(this.wind.g, k * wind ** 1.6 * .5, .5); m.to(this.wind.f, 170 + wind * 260, .5);
  }
}
