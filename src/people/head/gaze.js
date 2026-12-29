/** Where a person looks, and when. The geometry (LIMIT, angles, direction, gaze, look) is that of the film's src/people/gaze.js; here it also gets a life in time.
 * Metres and radians in the head's own frame: y up, the face towards -z. A positive yaw turns towards +x (the person's right), a positive pitch upwards. Eyes: [left, right]. */
import { clamp, mix, ease, smooth, chance, lately } from './time.js';
const { atan2, hypot, sin, cos, tan, PI } = Math, RAD = PI / 180, sub = (a, b) => a.map((v, k) => v - b[k]);

/** How far eyes go in degrees: `verge` between both, `side`, `up` and `down` of the middle of the look. */
export const LIMIT = { verge: 14, side: 32, up: 24, down: 32 };
export const angles = d => ({ yaw: atan2(d[0], -d[2]), pitch: atan2(d[1], hypot(d[0], d[2])) });
export const direction = ({ yaw, pitch }) => [sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch)];

/** eyes: the centres of both balls. point: what is looked at; nearer than `verge` allows it counts as standing further off on the same line. -> { eyes: [{ yaw, pitch }, ...], middle } */
export function gaze(eyes, point, limit = LIMIT) {
  const from = eyes[0].map((v, k) => (v + eyes[1][k]) / 2), to = sub(point, from), a = angles(to);
  const middle = { yaw: clamp(a.yaw, -limit.side * RAD, limit.side * RAD), pitch: clamp(a.pitch, -limit.down * RAD, limit.up * RAD) };
  const far = Math.max(hypot(...to), hypot(...sub(eyes[0], eyes[1])) / 2 / tan(limit.verge * RAD / 2)), aim = direction(middle).map((v, k) => from[k] + v * far);
  return { eyes: eyes.map(c => angles(sub(aim, c))), middle };
}

/** The same for a head that stands anywhere: M are the bones of pose.js, `bone` the head. The eyes hold their point while the head moves. */
export function gazeFrom(M, eyes, point, bone = 5, limit = LIMIT) {
  const o = bone * 12, d = [0, 1, 2].map(r => point[r] - M[o + r * 4 + 3]);
  return gaze(eyes, [0, 1, 2].map(c => M[o + c] * d[0] + M[o + 4 + c] * d[1] + M[o + 8 + c] * d[2]), limit);
}

/** Lids and the skin round the eyes go with the balls, by the same measure as in eyes.js. -> weights to add to a face */
export function lidsFollow(eyes) {
  const out = {};
  eyes.forEach((e, k) => {
    const side = k ? '_R' : '_L', outward = (k ? 1 : -1) * e.yaw / .52;
    out['eyeLookOut' + side] = clamp(outward);
    out['eyeLookIn' + side] = clamp(-outward);
    out['eyeLookUp' + side] = clamp(e.pitch / .42);
    out['eyeLookDown' + side] = clamp(-e.pitch / .50);
  });
  return out;
}

/** 0 to 1: how far a blink has shut the lids u seconds after it began: .07 s down, .18 s up. */
export const blink = (u, k = 1) => u <= 0 || u >= .29 ? 0 : k * (u < .07 ? smooth(-.02, .07, u) : u < .10 ? 1 : 1 - ease((u - .10) / .19) ** .8);
/** Blinks of a person: about every three seconds and a half, sometimes two at once, and at every moment in `also` (thoughts, turns of the head). `rate` 1 is calm; more is nervous. */
export function blinks(seed, t, also = [], rate = 1) {
  let shut = 0, near = false;
  for (const at of also) { shut = Math.max(shut, blink(t - at)); near ||= Math.abs(t - at) < 1.3; }
  if (near) return shut;
  const b = lately(seed * 1.7 + 11, t, 3.6 / rate, .82);
  shut = blink(t - b.at, .9 + .1 * chance(seed, b.i));
  if (chance(seed + 5, b.i) < .16) shut = Math.max(shut, blink(t - b.at - .36, .85));
  return shut;
}

/** The points of a face one looks at in turn, seen from in front, metres from the middle between the eyes. */
const TRIANGLE = [[-.031, 0, 0], [.031, 0, 0], [0, -.068, .01], [-.031, .002, 0], [.031, .002, 0], [0, .03, 0]];
/** Small darts between the eyes and the mouth of whom one looks at; rests of .3 to 2 s. */
export function darts(seed, t) {
  const d = lately(seed * 2.3 + 3, t, .92, .78), at = i => TRIANGLE[Math.floor(chance(seed + 9, i) * TRIANGLE.length)], k = smooth(0, .035, t - d.at), a = at(d.i - 1), b = at(d.i);
  const quiver = lately(seed + 31, t, .34, .8), q = i => (chance(seed + 1, i) - .5) * .006;
  return a.map((v, n) => mix(v, b[n], k) + q(quiver.i * 3 + n));
}

/** Where eyes go when somebody thinks: up or down to one side, two or three rests, metres at an arm's length off the line to the other. */
export function searching(seed, u) {
  const side = chance(seed, 1) < .5 ? -1 : 1, up = chance(seed, 2) < .62 ? .30 : -.32, n = Math.floor(u / .62 + .3 * chance(seed, 7)), k = smooth(0, .045, u - (n - .3 * chance(seed, 7)) * .62);
  const spot = i => i < 0 ? [0, 0, 0] : [side * (.26 + .24 * chance(seed, 10 + i)), up * (.7 + .6 * chance(seed, 20 + i)), 0];
  return spot(n - 1).map((v, i) => mix(v, spot(n)[i], k));
}

/**
 * Eyes and head along a score. score: [[second, where, { share, hold, still }], ...], where is a name in `places`, a point, or 'away' and 'thinking': next to whom one looked at before. share: how much of the turn the head takes (.62; a short glance .2).
 * places: { you: { at: [x, y, z], face: true }, board: { at } }: points in the space of the person. from: the middle between the eyes.
 * -> { eyes: point the eyes go to, head: point the head turns to, turns: [seconds of wide turns, for blinks] }
 */
export function attend(score, places, from, t, seed = 1) {
  const goal = i => {
    const [, where] = score[i];
    if (Array.isArray(where)) return { at: where };
    if (where === 'away' || where === 'thinking') { let j = i - 1; while (j >= 0 && (score[j][1] === 'away' || score[j][1] === 'thinking')) j--; return { ...(j >= 0 ? goal(j) : { at: [from[0], from[1], from[2] - 1.5] }), aside: where, face: false }; }
    if (!places[where]) throw new Error('head: nobody to look at called ' + where);
    return places[where];
  };
  const spot = (i, at) => {
    const g = goal(i);
    if (g.face) { const d = darts(seed, at); return g.at.map((v, k) => v + d[k]); }
    if (!g.aside) { const d = darts(seed + 4, at); return g.at.map((v, k) => v + d[k] * .8); }
    const d = searching(seed + score[i][0] * 7.7, at - score[i][0]), far = hypot(...sub(g.at, from)), k = far * (g.aside === 'away' ? .55 : .8);
    return g.at.map((v, n) => v + d[n] * k);
  };
  let now = 0;
  while (now + 1 < score.length && score[now + 1][0] <= t) now++;
  const turns = [];
  for (let i = 1; i < score.length; i++) { const a = goal(i - 1), b = goal(i); if (Math.acos(clamp(direction(angles(sub(a.at, from))).reduce((s, v, k) => s + v * direction(angles(sub(b.at, from)))[k], 0), -1, 1)) > .24) turns.push(score[i][0] - .01); else if (b.aside === 'thinking') turns.push(score[i][0]); }
  const here = spot(now, t), before = now ? spot(now - 1, Math.min(t, score[now][0])) : here, wide = angles(sub(here, from)).yaw - angles(sub(before, from)).yaw, k = smooth(0, .030 + .05 * Math.min(1, Math.abs(wide)), t - score[now][0]);
  const eyes = before.map((v, n) => mix(v, here[n], k));
  const rest = i => { const g = goal(i), stays = (score[i + 1]?.[0] ?? 99) - score[i][0], share = score[i][2]?.share ?? (g.aside ? .30 : stays < .9 ? .22 : .66); return { at: g.aside ? spot(i, score[i][0] + .5) : g.at, share, forward: [from[0], from[1], from[2] - 2] }; };
  let yaw = 0, pitch = 0;
  for (let i = 0; i <= now; i++) {
    const r = rest(i), a = angles(sub(r.at, from)), last = i ? rest(i - 1) : r, b = angles(sub(last.at, from)), way = Math.abs(a.yaw * r.share - b.yaw * last.share), w = i ? ease((t - score[i][0] - .07) / (.34 + .55 * way)) : 1;
    yaw += (a.yaw * r.share - yaw) * w;
    pitch += (a.pitch * r.share - pitch) * w;
  }
  return { eyes, head: { yaw, pitch }, turns };
}
