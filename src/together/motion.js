import { ride, sitting, stepping } from '../hero/acts.js';
import { gait, SPRING } from '../play/gait.js';
import { sit } from '../play/moves.js';
import { rude } from '../play/poses.js';
import { personOf } from './people.js';
import { FLAGS } from './wire.js';

const TAU = Math.PI * 2;

export function advance(r, dt) {
  const { flags, deeds, v, way } = r;
  r.time = (r.time || 0) + dt;
  r.distance = (r.distance || 0) + v * dt;
  r.air = flags & FLAGS.air ? (r.air || 0) + dt : 0;
  if (r.air === dt) r.off = Math.cos(r.crank) < 0 ? 'L' : 'R';
  for (const k of deeds) r[k] = r.time;
  r.roll = r.distance / .335;
  r.fx = Math.sin(r.yaw);
  r.fz = -Math.cos(r.yaw);
  r.hl = way === 'bike' ? .92 : .32;
  r.hw = .35;
  r.ground = (way === 'bike' || way === 'foot') && r.y > -.6 && r.y < 1.8 && r.alpha > .25;
}

export function pose(r) {
  const { flags, time: t, v, crank, air } = r;
  let p;
  if (r.way === 'foot') {
    p = flags & FLAGS.sit ? sit(t, 1) : gait({ t, cycle: crank / TAU, cut: personOf(r.looks.person).cut, v, air, vy: SPRING - 9.81 * air, off: r.off });
  } else {
    const s = { t, v, crank, steer: r.steer * 1.15, lean: r.lean, effort: flags & FLAGS.pedal ? 1 : 0, air: air ? 1 : 0, bell: t - r.bell < .5 ? 1 : 0, stand: flags & FLAGS.wheel ? .6 : 0 };
    if (t - r.trick < .85) s.wave = Math.sin((t - r.trick) / .85 * Math.PI);
    p = Math.abs(v) < .35 && !s.effort && !air ? sitting(s) : ride(s);
    if (flags & FLAGS.push) p = stepping(p, r.distance, 1);
  }
  if (t - r.finger < 1) p = rude(p, { finger: Math.min(1, Math.sin((t - r.finger) * Math.PI) * 2) });
  return p;
}
