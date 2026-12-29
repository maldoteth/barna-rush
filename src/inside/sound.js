// How it sounds in here: an echo of ten seconds in which every step, a chair, a door go on ringing, the murmur of the visitors, bells through the walls on the hour, and now and then the organ, which plays chords of our own.
import { clamp } from '../data.js'; import { now } from '../transit/clock.js'; import { bird } from '../pigeon/bird.js'; import { toWorld } from './plan.js';
const RATE = 48000, LONG = 10, rnd = Math.random;

/** The tail of the room for both ears, made a little at a time: it dies away by 60 dB in ten seconds, the high notes in three. */
async function tail(breath) {
  const n = RATE * LONG, ch = [new Float32Array(n), new Float32Array(n)]; for (const [q, d] of ch.entries()) { let low = 0, high = 0; for (let i = 0; i < n; i++) { const t = i / RATE, w = rnd() * 2 - 1; low += (w - low) * .11; high = w - low; d[i] = (low * 1.9 * Math.exp(-t * .69) + high * .3 * Math.exp(-t * 2.3)) * Math.min(1, t / .06); if (i % 24000 === 0) await breath(); } for (const [t, g] of [[.044, .5], [.071, .42], [.098, .36], [.133, .28], [.171, .22]]) d[Math.floor((t + q * .006) * RATE)] += g; } return ch;
}
/** Many people talking low, far off: no word can be made out. Eight seconds that run in a ring. */
async function murmur(breath) {
  const sr = 24000, n = sr * 8, d = new Float32Array(n); for (let v = 0; v < 16; v++) { const f0 = v % 2 ? 105 + rnd() * 30 : 185 + rnd() * 50, F = [300 + rnd() * 400, 900 + rnd() * 900]; let ph = rnd(), a = 0, b = 0, c = 0, e = 0, want = 0, left = 0, f = f0, y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { if (--left < 0) { left = sr * (.07 + rnd() * .16); want = rnd() < .24 ? 0 : .3 + rnd() * .7; f = f0 * (.9 + rnd() * .25); F[0] = 280 + rnd() * 450; F[1] = 850 + rnd() * 1100; } e += (want - e) * .0016; ph = (ph + f / sr) % 1; const s = (ph * 2 - 1) * .5 + (rnd() - .5) * .12, k1 = 2 * Math.sin(Math.PI * F[0] / sr), k2 = 2 * Math.sin(Math.PI * F[1] / sr); a += k1 * b; b += k1 * (s - a - b * .18); y1 += k2 * y2; y2 += k2 * (s - y1 - y2 * .2); c = b * .5 + y2 * .22; d[i] += c * e * Math.min(1, i / 2400, (n - i) / 2400); } await breath(); } let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < n; i++) d[i] /= m; return { sr, d };
}
const make = (c, sr, ch) => { const b = c.createBuffer(ch.length, ch[0].length, sr); ch.forEach((d, i) => b.copyToChannel(d, i)); return b; };

/** What the organ plays: chords of our own in D, [pedal, voices ...] as steps above the D of 73 Hz, and how many seconds each lasts. */
const CHORDS = [[[0, 12, 19, 24, 28], 5], [[-3, 13, 16, 21, 28], 4], [[-5, 11, 14, 19, 26], 4], [[2, 14, 17, 21, 26], 5], [[-5, 11, 14, 19, 23], 4], [[-3, 9, 16, 21, 25], 4], [[0, 12, 16, 21, 24], 6], [[5, 9, 17, 21, 24], 4], [[7, 11, 14, 19, 26], 4], [[-3, 13, 16, 19, 28], 4], [[2, 14, 17, 21, 29], 5], [[-5, 11, 14, 19, 28], 4], [[-3, 9, 13, 21, 28], 3], [[-3, 9, 13, 19, 25], 4], [[0, 12, 16, 19, 24], 9]];

export class Sound {
  constructor(I, ir, voices) { this.I = I; this.ir = ir; this.voices = voices; this.s = I.G.sound; this.m = null; this.wait = 24; this.crack = 9; this.hour = null; this.inside = false; }
  static async make(I, breath) { return new Sound(I, await tail(breath), await murmur(breath)); }
  /** Browsers allow no sound before a click: the desk is laid when there is one. */
  open(m) {
    this.m = m; const c = m.c, G = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }; this.all = G(0, m.ui); this.near = G(.75, this.all); const verb = c.createConvolver(); verb.buffer = make(c, RATE, this.ir); const wet = G(1.15, this.all); verb.connect(wet); this.far = G(1, verb); this.in = G(1, this.near); this.in.connect(this.far); this.steps = G(0, this.in); m.bike.connect(this.steps);
    const q = c.createBufferSource(), f = c.createBiquadFilter(); q.buffer = make(c, this.voices.sr, [this.voices.d]); q.loop = true; f.type = 'lowpass'; f.frequency.value = 1700; this.talk = G(0, this.far); q.connect(f).connect(this.talk); q.start(); this.organ = G(.34, this.far); this.organ.connect(G(.12, this.near)); this.pipe = c.createPeriodicWave(new Float32Array(10), Float32Array.from([0, 1, .42, .3, .2, .1, .12, .04, .05, .02]));
  }
  enter() { this.inside = true; this.wait = 16 + rnd() * 14; this.hour = null; }
  leave() { this.inside = false; this.hush(); this.frame(); }
  drop() { this.leave(); this.all?.disconnect(); }
  hush() { for (const o of this.playing || []) { try { o.stop(this.m.c.currentTime + .3); } catch { /* it has ended */ } } this.playing = null; if (this.organ) this.m.to(this.organ.gain, 0, .2); }
  /** Something that rings through the whole room. */
  ring(name, gain, o = {}) { this.m?.shot(name, { gain, send: 0, bus: this.in, ...o }); }
  /** The organ: every note has three ranks of pipes, and speaks and falls silent slowly. */
  play() {
    const m = this.m, c = m.c; let t = c.currentTime + .2; this.organ.gain.cancelScheduledValues(0); this.organ.gain.was = undefined; this.organ.gain.setValueAtTime(.34, c.currentTime); this.playing = []; const t0 = t; for (const [K, sec] of CHORDS) { K.forEach((k, i) => { for (const [mul, g] of i ? [[1, .11], [2, .05], [3, .018]] : [[.5, .16], [1, .12]]) { const o = c.createOscillator(), a = c.createGain(); o.setPeriodicWave(this.pipe); o.frequency.value = 73.42 * 2 ** (k / 12) * mul * (1 + (rnd() - .5) * .0016); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .14); a.gain.setValueAtTime(g, t + sec - .12); a.gain.linearRampToValueAtTime(0, t + sec + .1); o.connect(a).connect(this.organ); o.start(t); o.stop(t + sec + .15); this.playing.push(o); } }); t += sec; } return t - t0;
  }
  step(dt) {
    const m = this.m; if (!m || !this.inside) return; const V = this.I.parts.find(p => p.paths), n = V?.mine.length || 0, me = this.I.own(); this.full = n / 46;
    if ((this.wait -= dt) < 0) this.wait = this.play() + 150 + rnd() * 160; if ((this.crack -= dt) < 0) { this.crack = 7 + rnd() * 24; if (n > 6) this.ring('knock', .012 + rnd() * .03, { rate: .55 + rnd() * .5, low: 1400, pan: rnd() * 1.4 - .7 }); }
    let k = 0; for (const p of V?.mine || []) { if (p.what !== 'walk' || p.v < .3) continue; p.trod = (p.trod || 0) + p.v * dt; if (p.trod < .66) continue; p.trod = 0; const dx = p.own[0] - me[0], dz = p.own[1] - me[1], d = Math.hypot(dx, dz); if (d > 13 || ++k > 3) continue; const a = this.I.G.bike.camYaw, [X, Z] = toWorld(...p.own), P = bird.on ? bird.pos : this.I.foot.pos, side = ((X - P.x) * Math.cos(a) + (Z - P.z) * Math.sin(a)) / (d || 1); this.ring('step' + Math.floor(rnd() * 3), .035 / (1 + d * d / 9), { rate: .9 + rnd() * .25, pan: clamp(side, -.9, .9) }); }
    const s = now().s, h = Math.floor(s / 3600); if (this.hour !== null && h !== this.hour && s % 3600 < 30) { const n = (h + 11) % 12 + 1; for (let i = 0; i < n; i++) m.shot('cathedral', { gain: .16, low: 700, send: 0, at: 1 + i * 2.4, bus: this.far }); } this.hour = h;
  }
  frame() { const m = this.s.m; if (!m) return; if (this.m !== m) this.open(m); const on = this.inside ? 1 : 0; m.to(this.all.gain, on, .2); m.to(this.steps.gain, on * 1.5, .1); m.to(this.talk.gain, on * .05 * (.12 + (this.full ?? .5)), .8); }
}
