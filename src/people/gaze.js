// Where a person looks. Both eyes turn to ONE point in the world, each from its own centre; two thirds of a look come from the head. Pure numbers, no three.js.
// Metres and radians in the head's own frame: y up, the face towards -z. A positive yaw turns towards +x, a positive pitch upwards.
const { atan2, hypot, sin, cos, tan, PI } = Math, RAD = PI / 180, sub = (a, b) => a.map((v, k) => v - b[k]), hold = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** How far eyes go in degrees: `verge` between both, `side`, `up` and `down` of the middle of the look. `iris` is half its width as seen from the middle of the ball. */
export const LIMIT = { verge: 6, side: 30, up: 24, down: 30, iris: 30 };
export const angles = d => ({ yaw: atan2(d[0], -d[2]), pitch: atan2(d[1], hypot(d[0], d[2])) });
export const direction = ({ yaw, pitch }) => [sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch)];
const apart = (a, b) => 2 * Math.asin(hypot(...sub(a, b)) / 2);
/** eyes: the centres of both balls. point: what is looked at; nearer than `verge` allows it counts as standing further off on the same line. -> { eyes: [{ yaw, pitch }, ...], middle, verge, lids } */
export function gaze(eyes, point, limit = LIMIT) {
  const from = eyes[0].map((v, k) => (v + eyes[1][k]) / 2), to = sub(point, from), a = angles(to), middle = { yaw: hold(a.yaw, -limit.side * RAD, limit.side * RAD), pitch: hold(a.pitch, -limit.down * RAD, limit.up * RAD) };
  const far = Math.max(hypot(...to), hypot(...sub(eyes[0], eyes[1])) / 2 / tan(limit.verge * RAD / 2)), aim = direction(middle).map((v, k) => from[k] + v * far), both = eyes.map(c => angles(sub(aim, c)));
  return { eyes: both, middle, verge: apart(...both.map(direction)), lids: lids(middle.pitch, limit) };
}
/** Heights of the lids' edges on the ball, as angles: the upper one covers the top of the iris by a tenth of its width, the lower one just touches it. */
export const lids = (pitch, limit = LIMIT) => ({ up: pitch + limit.iris * RAD * .80, low: pitch - limit.iris * RAD * .96 });
/** A look shared between head and eyes. pivot: where the head turns on the neck; eyes and point as they are while the head looks straight ahead. -> { head: { yaw, pitch }, ...gaze } */
export function look(eyes, pivot, point, share = 2 / 3, limit = LIMIT) {
  const a = angles(sub(point, eyes[0].map((v, k) => (v + eyes[1][k]) / 2))), head = { yaw: a.yaw * share, pitch: a.pitch * share }, [x, y, z] = sub(point, pivot);
  const cy = cos(head.yaw), sy = sin(head.yaw), cp = cos(head.pitch), sp = sin(head.pitch), x1 = x * cy + z * sy, z1 = z * cy - x * sy;
  return { head, ...gaze(eyes, [x1 + pivot[0], y * cp + z1 * sp + pivot[1], z1 * cp - y * sp + pivot[2]], limit) };
}
