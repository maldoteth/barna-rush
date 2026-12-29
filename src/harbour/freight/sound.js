const beds = ['train', 'bus', 'motorwhine', 'flange'];
const wave = (hz, t) => Math.sin(2 * Math.PI * hz * t);

function samples(bank) {
  if (bank.flange) return;
  const sr = 24000;
  function make(name, duration, signal) {
    const data = Float32Array.from({ length: Math.round(sr * duration) }, (_, i) => {
      const t = i / sr;
      return Math.min(1, t * 190, (duration - t) * 55) * signal(t);
    });
    bank[name] = { ch: [data], sr };
  }
  make('flange', 2, t => .21 * wave(1973, t + .0003 * wave(7, t)) * (.63 + .31 * wave(4, t)) + .07 * wave(3161, t));
  make('freightHorn', .89, t => (.34 * wave(318, t) + .28 * wave(381, t) + .13 * wave(636, t)) * Math.min(1, (.89 - t) * 7));
  make('reverse', .29, t => .32 * wave(1080, t) + .07 * wave(2160, t));
  make('railJoint', .31, t => .48 * wave(127, t) * Math.exp(-t * 27) + .24 * wave(1461, t) * Math.exp(-t * 42) + .11 * wave(729, t) * Math.exp(-t * 13));
}

export function freightSound(sound) {
  let last, mixer;
  function mute() {
    if (mixer) for (const id of beds) mixer.set(id, 0);
    last = mixer = null;
  }
  function update(seconds, audible, trains, gates, vehicles) {
    if (!audible || !sound?.m || !sound.ears) return mute();
    const m = mixer = sound.m, ears = sound.ears;
    const continuous = last != null && seconds >= last && seconds - last < 1;
    const tick = continuous && Math.floor(seconds) !== Math.floor(last);
    const loops = {};
    function loop(id, p, gain, rate, ref, far) {
      const q = ears.hear(p.x, p.z, ref, far);
      if (gain * q.gain > (loops[id]?.gain || .0001)) loops[id] = { gain: gain * q.gain, rate, pan: q.pan, low: q.low };
    }
    function shot(id, p, gain, rate, far) {
      const q = ears.hear(p.x, p.z, 7, far);
      m.shot(id, { ...q, gain: gain * q.gain, rate, bus: m.town });
    }
    for (const t of trains) {
      if (t.distance > 280 ** 2) continue;
      samples(m.bank);
      const v = Math.abs(t.speed), p = t.wheels;
      loop(t.series === 253 ? 'motorwhine' : 'bus', t.engine, .35 + v * .06, .64 + v * .058, 12, 210);
      loop('train', p, Math.min(.61, v * .13), .56 + v * .07, 8, 145);
      const braking = v - Math.abs(t.head(seconds + 1.5) - t.head(seconds + .5));
      if (braking > .04) loop('flange', p, Math.min(.13, v * .12), .88 + v * .02, 7, 75);
      if (!continuous) continue;
      const previous = t.head(last), before = Math.abs(t.head(last + .5) - t.head(last - .5));
      if (v > .16 && before <= .16) shot('freightHorn', t.engine, .37, t.series === 311 ? 1.17 : .88, 245);
      if (v < .08 && before >= .08) {
        shot('airbrake', t.engine, .5, .76, 80);
        shot('knock', p, .64, .48, 80);
        shot('railJoint', p, .7, .53, 80);
      }
      if (v > .45 && t.distance < 65 ** 2) {
        for (const shift of [0, 1.8]) if (Math.floor((previous - shift) / 9) !== Math.floor((t.front - shift) / 9)) shot('railJoint', p, .34, .87 + shift * .06, 65);
      }
    }
    for (const v of vehicles) {
      loop('bus', v, .25 + .04 * Math.abs(v.speed), .9 + .07 * Math.abs(v.speed), 5, 85);
      if (v.speed < -.1 && tick) { samples(m.bank); shot('reverse', v, .4, 1, 63); }
    }
    if (tick) for (const g of gates) if (g.active && g.closed < 1) shot('bell', g, .44, .54, 80);
    for (const id of beds) {
      const q = loops[id];
      if (q) m.set(id, q.gain, q.rate, q.low, m.town, q.pan);
      else m.set(id, 0);
    }
    last = seconds;
  }
  return { update, mute };
}
