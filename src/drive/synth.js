/** The electric car as sound, worked out sample by sample from what gauge.js tells: no recording, no loop. Runs in the AudioWorklet (worklet.js) and in Node (tools/drive/listen.mjs). */
import { AT, W, R, LIGHT, SETTS } from './gauge.js';
import { RADIUS } from './body.js';

/**
 * What the motor sounds like. calm: close to a real electric car, tyres and wind come first. sport: a full voice that climbs with the speed and opens up under load. race: rawer, louder, with a siren on top. engine: no motor at all, for a car with a petrol engine (engine.js).
 * pull, coast, regen: how loud each multiple of the motor's turning (ORDERS) is while it works, rolls and brakes; level: loudness of the three in dB; bite: how far it is driven into saturation, rolling and pulling; open: how bright, in hertz, rolling and more under load; rough: ripple of the torque; song: the inverter; kick: the push at a start.
 */
export const CHARACTERS = {
  calm: { pull: [0, .5, .2, .8, .3, .7, .22, .1, .1], coast: [0, .5, .1, .5, .1, .25, .04, .02, .02], regen: [0, .2, .1, .4, .5, .5, .3, .12, .06], level: [-40, -26, -33], bite: [.5, .9], open: [700, 1900], rough: .12, song: .5, kick: .55 },
  sport: { pull: [.5, .8, .66, .74, .6, .42, .32, .15, .05], coast: [.2, .7, .2, .4, .1, .12, .03, .01, .008], regen: [0, .35, .1, .5, .7, .3, .4, .14, .04], level: [-36, -17.5, -28], bite: [.7, 2.1], open: [750, 3000], rough: .26, song: 1, kick: 1 },
  engine: { pull: [0, 0, 0, 0, 0, 0, 0, 0, 0], coast: [0, 0, 0, 0, 0, 0, 0, 0, 0], regen: [0, 0, 0, 0, 0, 0, 0, 0, 0], level: [-90, -90, -90], bite: [.5, .9], open: [700, 1900], rough: 0, song: 0, kick: 0 },
  race: { pull: [.8, .75, .95, .5, .9, .35, .62, .45, .1], coast: [.35, .8, .4, .4, .22, .12, .05, .03, .01], regen: [.1, .4, .3, .5, .9, .3, .6, .25, .06], level: [-32, -12.5, -23.5], bite: [1, 3.6], open: [900, 4300], rough: .4, song: 1.3, kick: 1.2 },
};
const ORDERS = [1, 2, 3, 4, 6, 8, 12, 16, 24], GEAR = [9.2, 9.13], DEEP = 4, BLOCK = 64, QUIET = .4;

const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, dB = v => 10 ** (v / 20), lerp = (a, b, t) => a + (b - a) * t;
const TABLE = Float32Array.from({ length: 4098 }, (_, i) => Math.sin(i / 4096 * TAU));
/** Sine of so many turns, 0 or more. */
const sine = p => { const x = (p - (p | 0)) * 4096, i = x | 0; return TABLE[i] + (TABLE[i + 1] - TABLE[i]) * (x - i); };
/** Rounds off what is too loud; small values pass unchanged. */
const soft = x => { const y = x < -3 ? -3 : x > 3 ? 3 : x; return y * (27 + y * y) / (27 + 9 * y * y); };

/** A filter that may be retuned while it sounds (state variable, trapezoidal). */
class Band {
  constructor(rate, f, q) { this.rate = rate; this.a = this.b = 0; this.tune(f, q); }
  tune(f, q = this.q) { this.f = f; this.q = q; const g = Math.tan(Math.PI * clamp(f, 10, this.rate * .45) / this.rate), k = this.k = 1 / q; this.g = g; this.a1 = 1 / (1 + g * (g + k)); this.a2 = g * this.a1; this.a3 = g * this.a2; return this; }
  /** Only what lies about f; as loud at f as it came in. */
  mid(x) { const v = x - this.b, m = this.a1 * this.a + this.a2 * v, l = this.b + this.a2 * this.a + this.a3 * v; this.a = 2 * m - this.a; this.b = 2 * l - this.b; return m * this.k; }
  low(x) { const v = x - this.b, m = this.a1 * this.a + this.a2 * v, l = this.b + this.a2 * this.a + this.a3 * v; this.a = 2 * m - this.a; this.b = 2 * l - this.b; return l; }
  /** What makes white noise of -1 to 1 through mid() come out with a loudness (rms) of 1. */
  get even() { return 1 / Math.sqrt(Math.PI / 3 * this.f / this.q / this.rate); }
}
/** A number on its way to another without a step in it. */
class Slide {
  constructor(rate, sec, v = 0) { this.v = this.at = v; this.d = 0; this.k = 1 - Math.exp(-BLOCK / rate / sec); }
  to(goal, k = this.k) { this.at += (goal - this.at) * k; this.d = (this.at - this.v) / BLOCK; }
  next() { return this.v += this.d; }
}

// loudness in dB of four bands of noise at 50 km/h, for each kind of ground: rumble, body, tread, hiss; then small stones, and joints: metres between them, how uneven, how deep
const BANDS = [[88, .8], [330, .8], [930, .85], [3400, .6]], CLIMB = [.75, .85, .9, 1], CABIN = [11, 4, -7, -12];
const GROUND = { 0: { say: [-46, -42.5, -41, -51] }, 1: { say: [-43, -41, -41, -51], joint: [.2, .12, .22] }, 2: { say: [-38, -41, -47, -42], stones: .05 }, 3: { say: [-37, -36, -38, -42], stones: 1 }, 4: { say: [-37, -36, -41, -45], stones: .22 }, [SETTS]: { say: [-42, -40, -39, -49], joint: [.125, .5, .62] } };
const SINGS = [812, 868, 701, 748];
// a blow: the thud, how long the crunch lasts, how bright, and the metal that rings: [hertz, seconds, loudness]
const BLOW = [
  { thud: [56, .06, .8], crunch: .018, bright: 420, ring: [[143, .05, .22]] }, { thud: [63, .055, .8], crunch: .022, bright: 1100, ring: [[171, .04, .3], [395, .03, .16]] },
  { thud: [47, .12, 1], crunch: .15, bright: 2600, ring: [[168, .09, .4], [391, .07, .26], [742, .05, .16], [1430, .03, .1]] }, { thud: [74, .05, .6], crunch: .045, bright: 3600, ring: [[433, .2, .3], [987, .15, .24], [1734, .1, .15], [2893, .07, .08]] }, { thud: [52, .1, .9], crunch: .12, bright: 3300, ring: [[238, .1, .34], [523, .08, .26], [1127, .05, .16], [2270, .035, .09]] },
];
const RATIO = [1, 1.09, .93, 1.16, .88, 1.05, .97, 1.12];

export class CarSynth {
  constructor(rate, character = 'sport') {
    this.rate = rate; this.seed = 9241; this.row = new Float32Array(AT.rival + LIGHT * 7); this.silent = 1e9; this.asleep = true; const S = (sec, v) => new Slide(rate, sec, v), B = (f, q) => new Band(rate, f, q), two = f => [f(0), f(1)];
    this.on = S(.09); this.cab = 0; this.speed = this.load = this.slow = this.regen = this.wind = this.wet = this.gone = this.trembles = this.way = 0; this.air = [0, 0];
    this.units = two(() => ({ at: 0, fast: 0, amps: ORDERS.map(() => S(.03)) })); this.bite = S(.04, 1); this.motor = S(.04); this.tone = two(() => B(1500, .62)); this.ripple = B(38, .7); this.rough = S(.05); this.song = { at: [0, 0, 0], hz: 2000, sway: 0, level: S(.03) }; this.kick = { at: 0, level: S(.035) }; this.wake = { at: 0, level: S(.12), left: 0 };
    this.roll = two(() => BANDS.map(q => ({ f: B(...q), g: S(.05) }))); this.blow = two(() => ({ f: B(330, .55), g: S(.08) })); this.rush = two(() => ({ f: B(620, .6), g: S(.018) })); this.spray = two(() => ({ f: B(5200, .6), g: S(.08) })); this.kinds = new Float32Array(6); this.kinds[0] = 1;
    this.joints = [0, 1, 2, 3].map(() => ({ next: .1, left: 0, long: 1, deep: 0 })); this.tiles = two(() => [B(128, 2), B(345, 1.7), B(1080, 1.1)]); this.tile = S(.04); this.tileBright = S(.05); this.grain = two(() => [B(1250, 1.8), B(3300, 1.3)]); this.stone = S(.04);
    this.sing = SINGS.map(() => ({ at: 0, hz: 700, step: 0, sway: 0, shake: 0, chirp: 0, most: 0, level: S(.02), rough: .3, flutter: 0 })); this.tear = two(() => ({ f: B(1050, .9), g: S(.025) })); this.scrub = two(() => ({ f: B(560, .8), g: S(.03) }));
    this.blows = Array.from({ length: 8 }, () => ({ left: 0, thud: 0, ring: [0, 1, 2, 3].map(() => ({ at: 0, step: 0, a: 0, k: 0 })), f: B(1000, .6) })); this.rub = { f: [B(470, 1.4), B(1370, 3.5), B(2750, 4.5)], g: S(.03), catch: 0, want: 0, wait: 0, side: 0 }; this.shell = two(() => [B(16000, .6), B(16000, .6)]);
    this.rivals = RATIO.map(k => ({ k, at: 0, cry: 0, hz: 0, tone: S(.05), hiss: S(.05), call: S(.04), l: S(.04), r: S(.04), f: B(750, .6), dull: 0, cut: .5 })); this.choose(character);
  }
  choose(name) { this.c = CHARACTERS[name] || CHARACTERS.sport; }
  tell(row) { this.row.set(row); this.silent = 0; }
  chance() { return ((this.seed = Math.imul(this.seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296; }
  noise() { return (this.seed = Math.imul(this.seed, 1664525) + 1013904223 | 0) / 2147483648; }
  /** A random walk that stays about 0, as wide as 1, forgetting itself in sec seconds. */
  stray(v, sec) { const k = Math.exp(-BLOCK / this.rate / sec); return v * k + this.noise() * Math.sqrt(1 - k * k) * 1.7; }

  /** kind: a place in BLOWS of gauge.js; force: 0..1; side: -1 left to 1 right. */
  strike(kind, force, side = 0) {
    const q = BLOW[kind]; if (!q || this.on.at < .05) return; let s = this.blows[0]; for (const b of this.blows) if (b.left < s.left) s = b; const f = clamp(force, 0, 1), rate = this.rate, long = .6 + .8 * f, size = (kind < 2 ? .23 : .46) * f ** .8;
    s.age = 0; s.left = Math.round(rate * .75 * long); s.side = side; s.thud = size * q.thud[2]; s.at = 0; s.hz = q.thud[0] * (.94 + .12 * this.chance()) / rate; s.thudK = Math.exp(-1 / (q.thud[1] * long * rate)); s.crunch = size * (kind < 2 ? .5 : .75); s.crunchK = Math.exp(-1 / (q.crunch * long * rate)); s.grit = s.want = 1; s.wait = 0; s.loose = kind > 1; s.bright = q.bright * (.35 + .9 * f); s.f.tune(s.bright);
    s.ring.forEach((m, i) => { const g = q.ring[i]; m.a = g ? g[2] * size : 0; if (g) { m.at = 0; m.step = g[0] * (.95 + .1 * this.chance()) / rate; m.k = Math.exp(-1 / (g[1] * long * rate)); } });
  }

  /** Every 64 samples: from the row to where each sound has to go. */
  plan() {
    const { row: q, rate, c } = this, sec = BLOCK / rate, near = (t, up) => 1 - Math.exp(-sec / (up ?? t)); this.silent += sec; const on = this.silent < QUIET ? q[AT.on] : 0;
    if (on && this.on.at < .01) this.arrive(); this.on.to(on); if (!on && this.on.at < 1e-5) { this.asleep = true; return; }
    this.cab += clamp(q[AT.inside] - this.cab, -sec / .12, sec / .12); const cab = ease(0, 1, this.cab);
    this.speed += (q[AT.speed] - this.speed) * near(.04); this.load += (q[AT.pull] - this.load) * near(q[AT.pull] > this.load ? .05 : .09); this.slow += (this.load - this.slow) * near(2.6); this.regen += (q[AT.regen] - this.regen) * near(.09); this.wet += (q[AT.wet] - this.wet) * near(.3); const v = this.speed;
    this.planMotor(near, cab); this.planGround(v, cab, near); this.planTyres(v, cab, near); this.planRivals(q); if (this.cab > 0) for (const s of this.shell) for (const f of s) f.tune(17000 * (1350 / 17000) ** cab);
    const rub = this.rub, r = q[AT.scrape]; rub.g.to(ease(.3, 11, r) * dB(-15 - 3 * cab), r > 0 ? near(.015) : near(.07)); rub.f[1].tune(1250 + 14 * Math.min(r, 30)); if (r > 0) rub.side += (q[AT.side] - rub.side) * near(.03);
  }
  /** Fresh behind the wheel: nothing slides over from where the car was heard last. */
  arrive() { const q = this.row; this.asleep = false; this.cab = q[AT.inside]; this.speed = q[AT.speed]; this.load = this.slow = q[AT.pull]; this.regen = q[AT.regen]; this.wet = q[AT.wet]; this.gone = 0; this.wake.left = 1; this.wake.at = 0; this.units.forEach((u, i) => u.fast = this.turning(i)); }
  /** Turns a second of the motor on one axle: 0 in front, 1 behind. */
  turning(i) { const q = this.row, k = AT.wheel + 8 * i; return Math.abs(q[k + W.rate] + q[k + 4 + W.rate]) / 2 / TAU * GEAR[i]; }
  planMotor(near, cab) {
    const { row: q, c, rate, load, regen } = this, sec = BLOCK / rate, v = this.speed, revs = q[AT.revs]; this.gone += (revs - this.gone) * near(revs > this.gone ? .3 : .22); this.trembles = (this.trembles + sec * 8.5) % 1; const held = this.gone * 7 * GEAR[0] / TAU / RADIUS * (1 + .02 * Math.sin(this.trembles * TAU)), work = Math.max(load, this.gone * .55), brake = regen * (1 - work), rest = Math.max(0, 1 - work - brake), hot = clamp(work * 1.15, 0, 1), sum = work + brake + rest;
    let fastest = 0; this.units.forEach((u, i) => {
      u.fast += (Math.max(this.turning(i), held) - u.fast) * near(.022); const n = u.fast; fastest = Math.max(fastest, n); u.step = n / rate;
      ORDERS.forEach((o, j) => { const f = n * o, body = f * f / (f * f + 2300) * (1 + .75 * hill(f, 172, .5) + .6 * hill(f, 415, .42) + .35 * hill(f, 1120, .4)) / (1 + (f / 2500) ** 2); u.amps[j].to(i && j < DEEP ? 0 : (c.pull[j] * work + c.coast[j] * rest + c.regen[j] * brake) / sum * body); });
    });
    const moves = ease(1.2, 24, fastest), climb = clamp(v / 45, 0, 1), level = (dB(c.level[1] + 7 * climb + 3 * (work - this.slow)) * hot ** 1.2 + dB(c.level[0] + 3 * climb) * rest + dB(c.level[2] + 2 * climb) * brake) * moves;
    this.bite.to(lerp(c.bite[0], c.bite[1], work)); this.motor.to(level * (1 - .2 * cab) * (1 + .22 * this.gone * Math.sin(this.trembles * TAU))); this.rough.to(c.rough * (.25 + work)); const open = (c.open[0] + c.open[1] * hot * (.45 + .55 * climb) + v * 14) * (1 - .5 * cab); for (const f of this.tone) f.tune(open);
    const s = this.song; s.sway = this.stray(s.sway, .05); s.hz = 1750 + 95 * Math.min(v + this.gone * 4, 16) + 26 * s.sway; s.wide = fastest * 8; s.level.to(c.song * dB(-37 - 7 * cab) * ease(.3, .85, work) * ease(.2, 2, v + this.gone * 3) * (1 - ease(7, 19, v))); this.kick.hz = 43 + v * 2.6; this.kick.level.to(c.kick * dB(-22) * ease(.35, .9, load) * ease(.05, 1, v) * (1 - ease(3, 13, v))); const w = this.wake; w.left = Math.max(0, w.left - sec / .8); w.level.to(w.left > 0 ? Math.sin(Math.PI * w.left) * dB(-36) : 0);
  }
  planGround(v, cab, near) {
    const { row: q, kinds } = this, want = new Float32Array(6); let turns = 0; for (let i = 0; i < 4; i++) { const k = AT.wheel + 4 * i, g = q[k + W.ground] | 0; want[GROUND[g] ? g : 0] += .25; turns += Math.min(1, Math.abs(q[k + W.rate]) * RADIUS / Math.max(v, .5)) / 4; } let stones = 0, tile = 0; const say = [0, 0, 0, 0], pace = Math.max(v, .01) / 13.9;
    this.way += v * BLOCK / this.rate; const spot = this.way / 7.3, patch = knoll(spot) * 2.6 + knoll(spot * 6.1 + 50) * 1.2; this.turns = turns;
    kinds.forEach((_, g) => { kinds[g] += (want[g] - kinds[g]) * near(.03); const s = kinds[g], G = GROUND[g]; if (s < .002) return; G.say.forEach((l, b) => say[b] += s * dB(l + patch + CABIN[b] * cab) ** 2); stones += s * (G.stones || 0); if (G.joint) tile += s * G.joint[2]; });
    const moves = ease(.1, 2.2, v) * (.25 + .75 * turns); for (const side of this.roll) side.forEach((b, i) => b.g.to(Math.sqrt(say[i]) * pace ** CLIMB[i] * moves * b.f.even * (i > 1 ? 1 - .3 * this.wet : 1)));
    this.tile.to(tile * moves * Math.min(pace, 2.2) ** .7 * dB(-7 + 2 * cab)); this.tileBright.to(ease(1, 12, v) * (1 - .8 * cab)); this.shape = kinds[SETTS] > kinds[1] ? GROUND[SETTS].joint : GROUND[1].joint; let drag = 0; for (let i = 0; i < 4; i++) drag = Math.max(drag, q[AT.wheel + 4 * i + W.slip]); this.pebbles = clamp((v + drag * 1.5) * 70 * stones / this.rate, 0, .1); this.stone.to(Math.sqrt(stones) * ease(.2, 10, v + drag) * dB(-10 - 7 * cab));
    const paved = kinds[0] + kinds[1] + kinds[SETTS], a = pace / 2.6; for (let s = 0; s < 2; s++) {
      this.air[s] = this.stray(this.air[s], .4); const w = this.blow[s], r = this.rush[s], h = this.spray[s], close = q[s ? AT.right : AT.left];
      w.f.tune(210 + v * 11 * (1 - .45 * cab)); w.g.to(dB(-34 - 1.5 * cab + 1.4 * this.air[s]) * a ** 1.9 * w.f.even); r.f.tune(480 + v * 10); r.g.to(close * dB(-20.5 - 9 * cab) * a ** 1.3 * r.f.even); h.g.to(this.wet * paved * dB(-35 - 8 * cab) * Math.min(pace, 2.6) ** 1.6 * moves * h.f.even);
    }
  }
  planTyres(v, cab, near) {
    const { row: q } = this, tear = [0, 0], scrub = [0, 0];
    this.sing.forEach((s, i) => {
      const k = AT.wheel + 4 * i, g = q[k + W.ground], slip = q[k + W.slip], load = clamp(q[k + W.load], 0, 2), roll = Math.abs(q[k + W.rate]) * RADIUS, side = i & 1, holds = g === 0 ? 1 : g === 1 ? .8 : g === SETTS ? .5 : 0, dry = holds * (1 - .88 * this.wet);
      const lock = v > 2 && roll < v * .3 ? 1 : 0, spin = roll > v * 1.25 + 1.5 ? 1 : 0, much = ease(.55, 3.4, slip) * dry * Math.sqrt(load);
      if (much > .08 && s.level.at < .004) s.chirp = 1; s.chirp *= Math.exp(-BLOCK / this.rate / .075); s.most = Math.max(much, s.most * Math.exp(-BLOCK / this.rate / .35)); s.sway = this.stray(s.sway, .21); s.shake = this.stray(s.shake, .017);
      const hz = SINGS[i] * (lock ? .69 : spin ? 1.2 : 1) * (1 + .055 * s.sway + .014 * s.shake) * (.88 + .12 * Math.min(slip / 5, 1)) * (1 - .15 * s.chirp) * (.9 + .1 * (s.most > .01 ? much / s.most : 1)) * clamp(load, .6, 1.6) ** -.1;
      s.step += (hz / this.rate - s.step) * (s.level.at < .002 ? 1 : near(.018)); s.rough = .22 + .3 * lock + .16 * spin; s.flutter = (s.flutter + (spin ? 23 + roll * .4 : 11 + 3 * s.sway) * BLOCK / this.rate) % 1;
      s.level.to(much * dB(-23 - 9 * cab) * (1 + .75 * s.chirp) * (1 + .16 * s.shake) * (1 - (spin ? .3 : .1) * (.5 + .5 * Math.sin(s.flutter * TAU))) * (lock ? .8 : 1), much > s.level.at ? near(.012) : near(.045));
      tear[side] += much * (.7 + .8 * lock + .5 * spin); scrub[side] += ease(.12, 1.6, slip) * (.35 + .65 * holds) * (1 + .5 * lock) * load;
    });
    for (let s = 0; s < 2; s++) { const t = this.tear[s], u = this.scrub[s]; t.f.tune(this.turns < .6 ? 760 : 1150); t.g.to(tear[s] * dB(-34 - 8 * cab) * t.f.even); u.g.to(Math.min(scrub[s], 2.5) * dB(-37 - 4 * cab) * u.f.even); }
  }
  planRivals(q) {
    this.rivals.forEach((r, i) => {
      const k = AT.rival + 7 * i, g = q[k + R.gain]; r.live = g > 0 || r.l.at + r.r.at > 1e-5; if (!r.live) return; const v = q[k + R.speed], pull = q[k + R.pull], pan = q[k + R.pan], dop = g > 0 ? q[k + R.pitch] : 1; if (r.l.at + r.r.at < 1e-5) r.hz = 0;
      const hz = v / RADIUS / TAU * GEAR[0] * 2 * r.k * dop / this.rate; r.hz = r.hz ? r.hz + (hz - r.hz) * .06 : hz; r.l.to(g * Math.cos((pan + 1) * Math.PI / 4)); r.r.to(g * Math.sin((pan + 1) * Math.PI / 4)); r.cut = 1 - Math.exp(-TAU * clamp(q[k + R.low], 300, 16000) / this.rate);
      r.tone.to((pull > 0 ? dB(-24 + 9 * pull) : dB(-26)) * ease(.3, 6, v)); r.f.tune(700 * dop); r.hiss.to(dB(-27) * Math.min(v / 14, 3) ** 1.3 * r.f.even); r.call.to(ease(.8, 4, q[k + R.slip]) * dB(-20)); r.whine = 640 * r.k * dop / this.rate * (1 + .05 * this.sing[i & 3].sway);
    });
  }

  render(left, right) { for (let from = 0; from < left.length; from += BLOCK) { this.plan(); if (this.asleep) { left.fill(0, from, from + BLOCK); right.fill(0, from, from + BLOCK); } else this.fill(left, right, from); } }
  fill(L, Rt, from) {
    const { rate, units, roll, blow, rush, spray, tiles, joints, grain, sing, tear, scrub, rub, shell, rivals, song, kick, wake, tone } = this, forward = this.speed / rate, shut = this.cab > 0, amps = units.map(u => u.amps), n = ORDERS.length, jointed = this.tile.at > 1e-5 || this.tile.v > 1e-5, rubbed = rub.g.at > 1e-6 || rub.g.v > 1e-6, hit = this.blows.some(b => b.left > 0), wide = song.wide / rate, shape = this.shape;
    for (let i = from; i < from + BLOCK; i++) {
      const a = this.noise(), b = this.noise(), m = this.noise();
      // the motor: two units, each turned by its own axle, driven into the same iron
      let one = 0, two = 0; const ua = units[0], ub = units[1]; ua.at += ua.step; if (ua.at >= 1) ua.at -= 1; ub.at += ub.step; if (ub.at >= 1) ub.at -= 1;
      for (let j = 0; j < n; j++) one += sine(ua.at * ORDERS[j] + j * .13) * amps[0][j].next(); for (let j = DEEP; j < n; j++) two += sine(ub.at * ORDERS[j] + j * .29) * amps[1][j].next(); /* both sing the high notes; two deep ones side by side would only throb */
      const drive = this.bite.next(), ripple = 1 + this.ripple.mid(m) * 7 * this.rough.next(), loud = this.motor.next() * ripple / (.35 + .5 * drive); let ml = tone[0].low(soft((one + two * .3) * drive) * loud), mr = tone[1].low(soft((one * .9 + two * .42) * drive) * loud);
      const hz = song.hz / rate, sl = song.level.next(); if (sl > 1e-6) { for (let j = 0; j < 3; j++) { song.at[j] += hz + (j - 1) * wide * .5; song.at[j] -= song.at[j] | 0; } const s = (sine(song.at[0]) + .55 * sine(song.at[1]) + .8 * sine(song.at[2])) * sl; ml += s; mr += s; }
      const kl = kick.level.next(); if (kl > 1e-6) { kick.at += kick.hz / rate; kick.at -= kick.at | 0; const s = (soft(1.7 * sine(kick.at)) + .3 * sine(kick.at * 2)) * kl; ml += s; mr += s; }
      const wl = wake.level.next(); if (wl > 1e-6) { wake.at += (92 + 74 * (1 - wake.left)) / rate; const s = (sine(wake.at) + .5 * sine(wake.at * 1.5) + .25 * sine(wake.at * 3)) * wl; ml += s; mr += s; }

      let l = 0, r = 0;
      for (let s = 0; s < 2; s++) {
        const y = s ? b : a, x = y * .8 + m * .6, bands = roll[s]; let o = 0; for (let j = 0; j < 4; j++) o += bands[j].f.mid(x) * bands[j].g.next();
        o += blow[s].f.mid(x) * blow[s].g.next() + rush[s].f.mid(y) * rush[s].g.next() + spray[s].f.mid(y) * spray[s].g.next() + tear[s].f.mid(y) * tear[s].g.next() + scrub[s].f.mid(y) * scrub[s].g.next(); if (s) r = o; else l = o;
      }
      if (jointed) {
        const deep = this.tile.next(), bright = this.tileBright.next(); let tl = 0, tr = 0;
        for (let w = 0; w < 4; w++) { const t = joints[w]; t.next -= forward; if (t.next <= 0) { t.next += shape[0] * (1 + shape[1] * (this.chance() - .5)); t.deep = (.35 + this.chance()) * (this.chance() < .5 ? -1 : 1); t.long = t.left = clamp(.028 / Math.max(this.speed, .4) * rate, 45, 520) | 0; } if (t.left > 0) { const x = sine(.5 * (1 - --t.left / t.long)) * t.deep; if (w & 1) tr += x; else tl += x; } }
        const [p, q] = tiles; l += (p[0].mid(tl) + p[1].mid(tl) * .7 + p[2].mid(tl + a * .02) * 1.5 * bright) * deep; r += (q[0].mid(tr) + q[1].mid(tr) * .7 + q[2].mid(tr + b * .02) * 1.5 * bright) * deep;
      }
      const st = this.stone.next(); if (st > 1e-6) { const hitL = this.chance() < this.pebbles ? (.1 + this.chance() ** 4) * (a > 0 ? 5 : -5) : 0, hitR = this.chance() < this.pebbles ? (.1 + this.chance() ** 4) * (b > 0 ? 5 : -5) : 0; l += (grain[0][0].mid(hitL) + grain[0][1].mid(hitL)) * st; r += (grain[1][0].mid(hitR) + grain[1][1].mid(hitR)) * st; }
      for (let w = 0; w < 4; w++) { const s = sing[w], g = s.level.next(); if (g < 1e-5) continue; s.at += s.step * (1 + s.rough * .35 * (w & 1 ? a : b)); s.at -= s.at | 0; const x = (sine(s.at) + .42 * sine(s.at * 2 + .1) + .27 * sine(s.at * 3 + .31) + .1 * sine(s.at * 5)) * (1 + s.rough * m) * g; if (w & 1) { r += x; l += x * .45; } else { l += x; r += x * .45; } }
      if (hit) for (const k of this.blows) if (k.left > 0) {
        k.left--; k.age++; const start = Math.min(1, k.age / 28); k.thud *= k.thudK; k.at += k.hz * (1 + 1.6 * k.thud); let x = sine(k.at) * k.thud; if (k.loose && --k.wait < 0) { k.wait = rate * (.0015 + .005 * this.chance()) | 0; k.want = .15 + 1.6 * this.chance() ** 2; } k.grit += (k.want - k.grit) * .02; k.crunch *= k.crunchK; x += k.f.low(a) * k.crunch * k.grit * 1.7; for (const m of k.ring) if (m.a > 1e-5) { m.a *= m.k; m.at += m.step; x += sine(m.at) * m.a; } x *= start * Math.min(1, k.left / 400); l += x * (1 - Math.max(0, k.side)); r += x * (1 + Math.min(0, k.side));
      }
      if (rubbed) { if (--rub.wait < 0) { rub.wait = rate * (.008 + .035 * this.chance()) | 0; rub.want = .25 + 1.1 * this.chance(); } rub.catch += (rub.want - rub.catch) * .004; const x = (rub.f[0].mid(m) * 1.6 + rub.f[1].mid(a) * 2.6 + rub.f[2].mid(b) * 2) * rub.catch * rub.g.next(); l += x * (1 - .8 * Math.max(0, rub.side)); r += x * (1 + .8 * Math.min(0, rub.side)); }
      for (let j = 0; j < LIGHT; j++) { const q = rivals[j]; if (!q.live) continue; q.at += q.hz; if (q.at >= 1) q.at -= 1; let x = soft((sine(q.at) + .6 * sine(q.at * 2 + .2) + .45 * sine(q.at * 3 + .4) + .3 * sine(q.at * 6)) * 1.3) * q.tone.next() + q.f.mid(j & 1 ? a : b) * q.hiss.next(); const c = q.call.next(); if (c > 1e-5) { q.cry += q.whine * (1 + .1 * m); q.cry -= q.cry | 0; x += (sine(q.cry) + .4 * sine(q.cry * 2)) * (1 + .4 * a) * c; } q.dull += (x - q.dull) * q.cut; l += q.dull * q.l.next(); r += q.dull * q.r.next(); }
      if (shut) { l = shell[0][1].low(shell[0][0].low(l)); r = shell[1][1].low(shell[1][0].low(r)); }
      const on = this.on.next(); l = (l + ml) * on; r = (r + mr) * on; L[i] = round(l); Rt[i] = round(r);
    }
  }
}
/** Up to .5 untouched, then ever less of more: never above .92. */
const round = x => { const a = x < 0 ? -x : x; if (a <= .5) return x; const y = .5 + .42 * Math.tanh((a - .5) / .42); return x < 0 ? -y : y; };
/** 1 at the hertz of the hill, falling off within so many octaves either side. */
const hill = (f, at, wide) => { const o = Math.log2(Math.max(f, 1) / at) / wide; return Math.exp(-o * o); };
/** A smooth random line along the road, -1 to 1. */
const knoll = x => { const i = Math.floor(x), t = x - i, h = k => { let n = Math.imul(k + 77, 1597334677); n = Math.imul(n ^ n >>> 15, 812015); return ((n ^ n >>> 13) >>> 0) / 2147483648 - 1; }; return lerp(h(i), h(i + 1), t * t * (3 - 2 * t)); };
