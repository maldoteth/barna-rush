import { CatmullRomCurve3, Vector3 } from 'three';

export const sailing = 17 * 3600 + 26 * 60;
const arrival = 7 * 3600;
const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const radians = Math.PI / 180;

/** A simulated exceptional passage from the South berth. Distances follow the fairway, not the curve parameter. */
export function passage(berth) {
  const a = berth.bearing * radians;
  const out = new Vector3(Math.sin(a), 0, -Math.cos(a));
  const offshore = new Vector3(Math.cos(a), 0, Math.sin(a));
  const quay = new Vector3(berth.x, 0, berth.z).addScaledVector(offshore, 65);
  const start = quay.clone().addScaledVector(out, 110);
  const channel = new CatmullRomCurve3([
    quay, start, ...[
      [1000, 1980], [1056, 2110], [1042, 2259], [949.1, 2452.4],
      [846, 2667], [706, 2950], [536, 3220], [305, 3700], [72, 4190],
      [-166, 4620], [-230, 5060], [-243, 5500], [-332, 6250],
      [-473, 7040], [-613, 7980], [-535, 8810], [-226, 9540], [1420, 11350], [7600, 15800],
    ].map(([x, z]) => new Vector3(x, 0, z)),
  ]);
  channel.arcLengthDivisions = 2048;
  const length = channel.getLength();
  const bridgeAt = channel.getLengths()[Math.round(channel.arcLengthDivisions * 5 / (channel.points.length - 1))];
  const run = t => t < 0 ? 0 : t < 120 ? t * t / 120 : t < 1800 ? 2 * t - 120 : 3480 + (t - 1800) * 4.5;
  const crossing = (bridgeAt + 120) / 2 + 80;
  function pose(metres) {
    if (metres < 0) return { x: quay.x + out.x * metres, z: quay.z + out.z * metres, bearing: berth.bearing };
    const u = Math.min(1, metres / length);
    const { x, z } = channel.getPointAt(u);
    const dir = channel.getTangentAt(u);
    return { x, z, bearing: Math.atan2(dir.x, -dir.z) / radians };
  }
  return seconds => {
    const since = (seconds - sailing + 86400) % 86400;
    const until = (arrival - seconds + 86400) % 86400;
    const entering = until < since && until < 6200;
    const elapsed = entering ? until : since < 6200 ? since : -1;
    const distance = run(elapsed - 80);
    const vessel = pose(distance);
    const shift = 65 * (1 - smooth(elapsed / 90));
    vessel.x -= offshore.x * shift;
    vessel.z -= offshore.z * shift;
    if (entering) vessel.bearing += 180 * smooth((distance - 125) / 265);
    const off = elapsed - crossing;
    const closed = Math.abs(off) < 169;
    const barrier = smooth((169 - Math.abs(off)) / 6);
    const bridge = .045 * barrier + .955 * smooth((150 - Math.abs(off)) / 54);
    const away = distance > length || (elapsed === -1 && since < 43200);
    const escort = distance < length && !away;
    const pilot = pose(distance + (entering ? -154 : 154));
    const tug = pose(distance + (entering ? 137 : -137));
    if (entering) {
      pilot.bearing += 180;
      tug.bearing += 180;
    }
    return { ...vessel, elapsed, distance, away, entering, bridge, closed, escort, pilot, tug, crossing };
  };
}
