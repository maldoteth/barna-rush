// The sounds of flying: air past the ears, the clap of wings, and claws on tin.
import { clamp } from '../data.js';
import { on } from './bird.js';
export class Wings {
  constructor(sound) { this.s = sound; on('flap', e => { const m = this.s.m; if (!m) return; const slow = clamp((9 - e.v) / 5, 0, 1); m.shot('wings', { gain: (.05 + .12 * slow) * e.k, rate: 1.5 + .25 * Math.random(), low: 5200, send: .12, bus: m.town }); }); on('landed', () => this.s.m?.shot('knock', { gain: .05, rate: 2.2, send: .1, bus: this.s.m.town })); on('crash', e => { const m = this.s.m; if (!m) return; m.shot('knock', { gain: .3, rate: .8, bus: m.town }); m.shot('wings', { gain: .5, rate: 1.1, bus: m.town }); }); }
  update(dt, b, f, on) { const m = this.s.m; if (!m) return; const v = on && b.mode === 'air' ? b.speed : 0, k = clamp((v - 5) / 23, 0, 1); if (!on && !this.was) return; this.was = on; if (!m.beds.flight) { const h = m.beds.wind; delete m.beds.wind; const mine = m.bed('wind', m.town); if (h) m.beds.wind = h; else delete m.beds.wind; if (!mine) return; m.beds.flight = mine; } /* the bike has a wind of its own */ m.set('flight', on ? k ** 1.4 * .85 + f.leafy * .1 : 0, .72 + v * .032, 420 + v * 330 * (1 + f.fold * .4), m.town, clamp(b.roll * .35, -.4, .4)); }
}
