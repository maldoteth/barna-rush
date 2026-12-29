import { Vector3 } from 'three';

function whistle() {
  const sr = 24000;
  const data = Float32Array.from({ length: sr * 4 }, (_, i) => {
    const t = i / sr;
    const pressure = Math.min(1, t * 5, (4 - t) * 2.4);
    const phase = 2 * Math.PI * 94 * (t + .006 * Math.exp(-9 * t));
    return pressure * (.33 * Math.sin(phase) + .27 * Math.sin(phase * 2.003) + .19 * Math.sin(phase * 3.01) + .1 * Math.sin(phase * 4));
  });
  return { ch: [data], sr };
}

export function signals({ scene, sound }) {
  const hoists = [], p = new Vector3();
  scene.traverse(o => { if (o.userData.hoist) hoists.push(o); });
  let last;
  return ({ seconds, departure, audible, x, z }) => {
    const previous = last;
    last = seconds;
    if (!audible || !sound?.m || !sound.ears || previous == null || seconds < previous || seconds - previous > 1) return;
    if (Math.floor(seconds) === Math.floor(previous)) return;
    const blast = departure.entering ? 245 : 8;
    if ([blast, Math.floor(departure.crossing) - 145].includes(Math.floor(departure.elapsed))) {
      sound.m.bank.shipWhistle ??= whistle();
      sound.ears.once('shipWhistle', departure.x, departure.z, { ref: 74, far: 1450, gain: .77, see: false });
    }
    for (const load of hoists) {
      const phase = Math.floor(seconds + load.userData.hoist.offset) % 120;
      if (phase !== 43 && phase !== 45 && phase !== 47 && phase !== 68 && phase !== 70) continue;
      load.getWorldPosition(p);
      if (Math.hypot(p.x - x, p.z - z) < 120) sound.ears.once('bell', p.x, p.z, { ref: 9, far: 120, rate: .71, gain: .46 });
    }
  };
}
