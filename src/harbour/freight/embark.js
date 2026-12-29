import { frame, rad } from '../terminals/structure.js';
import { ferryDeck } from '../terminals/ferries.js';
import { car } from './wagons.js';

export function embark(placements) {
  const ramps = placements.filter(p => p.use === 'ferry').map(ship => {
    const [x, z] = frame(ship.x, ship.z, ship.bearing)(0, ship.length / 2);
    const slope = (ferryDeck(ship) - .38) / 24;
    return { x, z, at: frame(x, z, ship.bearing), bearing: ship.bearing * rad, slope, sign: ship.side === 'port' ? -1 : 1, lane: ship.beam * .196 };
  });
  return (batch, x, z, seconds) => {
    for (const ramp of ramps) {
      if (Math.hypot(x - ramp.x, z - ramp.z) > 400) continue;
      for (let i = 0; i < 4; i++) {
        const distance = (seconds * 1.9 + i * 12 + ramp.lane) % 48;
        const angle = Math.min(Math.PI / 2, Math.max(0, (distance - 10) / 6));
        const along = 30 - 6 * (1 - Math.cos(angle)) - Math.max(0, distance - 10 - 3 * Math.PI);
        if (along < -2.2) continue;
        const side = ramp.lane + Math.max(0, 10 - distance) + 6 * (1 - Math.sin(angle));
        const [u, v] = ramp.at(ramp.sign * side, along);
        const height = .43 + ramp.slope * Math.max(0, 24 - along);
        const yaw = -ramp.bearing + ramp.sign * (Math.PI / 2 - angle);
        batch.place('boarding-' + i, 8, k => car(k, i), u, height, v, yaw, false, 0, along < 24 ? Math.atan(ramp.slope) : 0);
      }
    }
  };
}
