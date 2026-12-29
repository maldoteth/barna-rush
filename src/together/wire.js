/** How a rider travels over the net: 18 bytes, the same on the page, on the server and in the tests. Places are told from the corner of the patch whose room carries them, so that two bytes reach two centimetres. */
export const PATCH = 768, OVER = 256, BYTES = 18, RATE = 10, VERSION = 2;
/** What a rider is doing. below: in the metro; inside: in a house, at an interview. Those two are not seen in the street. */
export const WAYS = ['bike', 'foot', 'wing', 'below', 'inside', 'car'];
/** Things that happen once. Their count goes up with each, so that a lost packet repeats nothing and hides nothing. */
export const DEEDS = ['', 'bell', 'finger', 'trick', 'hop'];
/** Bits: off the ground, pedalling, on one wheel, walking the bike, sitting, running. */
export const FLAGS = { air: 1, pedal: 2, wheel: 4, push: 8, sit: 16, run: 32 };
export const CAR_FLAGS = { brake: 1, flash: 2, slide: 4 };
/** Metres above the road at which a car is told to be when it is a wreck. A car has no height of its own, so nobody else minds. */
const WRECK = .4;
const CAR = WAYS.indexOf('car'), INSIDE = WAYS.indexOf('inside');
const speedScale = way => way === 'car' ? 2 : 4;
const TURN = Math.PI * 2, clamp = (v, a, b) => v > a ? v < b ? v : b : a, whole = (v, a, b) => Math.round(clamp(v, a, b));
export const patchOf = (x, z) => [Math.floor(x / PATCH), Math.floor(z / PATCH)];

/** Writes a rider into 18 bytes of a DataView. s: { t: ms of the sender's own clock, x, y, z: metres, yaw, lean, steer, pitch: radians, v: metres a second, crank: radians, way, flags, deed, count, car: how a car looks, see src/drive/convoy.js, wrecked }; cx, cz: the patch. A car does not lean, pitch or pedal: those three bytes hold how it looks. */
export function put(d, at, s, cx, cz) {
  d.setUint16(at, Math.round(s.t) & 65535, true);
  d.setUint16(at + 2, whole((s.x - cx * PATCH + OVER) * 50, 0, 65535), true); d.setUint16(at + 4, whole((s.z - cz * PATCH + OVER) * 50, 0, 65535), true); d.setUint16(at + 6, whole((s.y + 60) * 80, 0, 65535), true);
  d.setUint16(at + 8, Math.round((s.yaw / TURN % 1 + 1) * 65536) & 65535, true);
  d.setInt8(at + 10, whole(s.v * speedScale(s.way), -127, 127)); d.setInt8(at + 11, whole((s.lean || 0) * 100, -127, 127)); d.setInt8(at + 12, whole((s.steer || 0) * 100, -127, 127)); d.setInt8(at + 13, whole((s.pitch || 0) * 60, -127, 127));
  if (s.way === 'car') { const n = s.car || 0; d.setUint8(at + 14, n & 255); d.setUint8(at + 11, n >> 8 & 255); d.setUint8(at + 13, n >> 16 & 255); d.setUint16(at + 6, (60 + (s.wrecked ? WRECK : 0)) * 80, true); }
  else d.setUint8(at + 14, Math.round(((s.crank || 0) / TURN % 1 + 1) * 256) & 255); d.setUint8(at + 15, Math.max(0, WAYS.indexOf(s.way))); d.setUint8(at + 16, s.flags & 63); d.setUint8(at + 17, Math.max(0, DEEDS.indexOf(s.deed || '')) | (s.count & 31) << 3);
}
/** Reads what put() wrote. */
export function get(d, at, cx, cz) {
  const deed = d.getUint8(at + 17), way = WAYS[d.getUint8(at + 15)];
  if (way === 'car') { const y = d.getUint16(at + 6, true) / 80 - 60; return { t: d.getUint16(at, true), x: d.getUint16(at + 2, true) / 50 - OVER + cx * PATCH, z: d.getUint16(at + 4, true) / 50 - OVER + cz * PATCH, y: 0, yaw: d.getUint16(at + 8, true) / 65536 * TURN, v: d.getInt8(at + 10) / speedScale(way), lean: 0, steer: d.getInt8(at + 12) / 100, pitch: 0, crank: 0, way, flags: d.getUint8(at + 16), deed: DEEDS[deed & 7] || '', count: deed >> 3, car: d.getUint8(at + 14) | d.getUint8(at + 11) << 8 | d.getUint8(at + 13) << 16, wrecked: Math.abs(y - WRECK) < .1 }; }
  return { t: d.getUint16(at, true), x: d.getUint16(at + 2, true) / 50 - OVER + cx * PATCH, z: d.getUint16(at + 4, true) / 50 - OVER + cz * PATCH, y: d.getUint16(at + 6, true) / 80 - 60, yaw: d.getUint16(at + 8, true) / 65536 * TURN, v: d.getInt8(at + 10) / speedScale(way), lean: d.getInt8(at + 11) / 100, steer: d.getInt8(at + 12) / 100, pitch: d.getInt8(at + 13) / 60, crank: d.getUint8(at + 14) / 256 * TURN, way, flags: d.getUint8(at + 16), deed: DEEDS[deed & 7] || '', count: deed >> 3 };
}
/** Returns the same Uint8Array unless a car needs hiding from a v2 peer. The first rider starts at 0 in a single update or 3 after the batch header and slot. */
export function withoutCars(bytes, at) {
  let out = bytes;
  for (; at < bytes.length; at += BYTES + 1) {
    if (bytes[at + 15] !== CAR) continue;
    if (out === bytes) out = bytes.slice();
    out.fill(0, at + 10, at + 17);
    out[at + 15] = INSIDE;
    out[at + 17] &= 0xf8;
  }
  return out;
}
/** Is this what put() could have written? */
export const sound = (d, at) => d.getUint8(at + 15) < WAYS.length && d.getUint8(at + 16) < 64 && (d.getUint8(at + 17) & 7) < DEEDS.length;

/** The police cars after a player: CONVOY, how many, two bytes of the sender's clock, then for each its number and whether it is a wreck, where it is, its bearing, its speed and its dents. Its length is never that of a rider. */
export const CONVOY = 2, ESCORT = 9, MOST = 8;
export function putConvoy(units, t, cx, cz) {
  const L = units.slice(0, MOST), b = new Uint8Array(4 + L.length * ESCORT), d = new DataView(b.buffer); b[0] = CONVOY; b[1] = L.length; d.setUint16(2, Math.round(t) & 65535, true);
  L.forEach((u, i) => { const at = 4 + i * ESCORT; b[at] = u.id & 127 | (u.wrecked ? 128 : 0); d.setUint16(at + 1, whole((u.x - cx * PATCH + OVER) * 50, 0, 65535), true); d.setUint16(at + 3, whole((u.z - cz * PATCH + OVER) * 50, 0, 65535), true); b[at + 5] = Math.round((u.yaw / TURN % 1 + 1) * 256) & 255; d.setInt8(at + 6, whole(u.v * 2, -127, 127)); d.setUint16(at + 7, u.dents & 65535, true); });
  return b;
}
/** Reads what putConvoy() wrote, `at` bytes into a message. */
export function getConvoy(d, at, cx, cz) {
  const t = d.getUint16(at + 2, true); return Array.from({ length: d.getUint8(at + 1) }, (_, i) => { const o = at + 4 + i * ESCORT, id = d.getUint8(o); return { id: id & 127, wrecked: id > 127, t, x: d.getUint16(o + 1, true) / 50 - OVER + cx * PATCH, y: 0, z: d.getUint16(o + 3, true) / 50 - OVER + cz * PATCH, yaw: d.getUint8(o + 5) / 256 * TURN, v: d.getInt8(o + 6) / 2, lean: 0, steer: 0, pitch: 0, crank: 0, way: 'car', flags: 0, deed: '', count: 0, dents: d.getUint16(o + 7, true) }; });
}
/** Is this what putConvoy() could have written? */
export const soundConvoy = d => d.byteLength >= 4 && d.getUint8(0) === CONVOY && d.getUint8(1) <= MOST && d.byteLength === 4 + d.getUint8(1) * ESCORT;
