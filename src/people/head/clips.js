/** Recorded gestures (public/data/heads/gestures.json, from the Microsoft Rocketbox library, MIT) as postures for the arms score of body.js: [[0, 'tableCalm']]. They run to and fro, so they never end with a jump. */
const CLIPS = new Map(), WIDE = 45;
export const hasClip = name => CLIPS.has(name);
export const clipNames = () => [...CLIPS.keys()];

/** Takes the parsed file. Without it the scores fall back to the postures of body.js. */
export function addClips(file) {
  for (const [name, { fps, frames, data }] of Object.entries(file.clips)) {
    const raw = atob(data), bytes = Uint8Array.from(raw, c => c.charCodeAt(0));
    CLIPS.set(name, { fps, frames, rows: new Int16Array(bytes.buffer) });
  }
}

/** Values from..to of a clip u seconds after it began, smooth between its pictures. */
function read(name, u, from, to) {
  const { fps, frames, rows } = CLIPS.get(name), span = frames - 1, x = Math.max(0, u) * fps % (2 * span), at = x > span ? 2 * span - x : x, i = Math.min(span - 1, Math.floor(at)), f = at - i;
  const row = k => Math.min(span, Math.max(0, k)) * WIDE, a = row(i - 1), b = row(i), c = row(i + 1), d = row(i + 2), out = [];
  for (let k = from; k < to; k++) { const p = rows[a + k], q = rows[b + k], r = rows[c + k], s = rows[d + k]; out.push((q + .5 * f * (r - p + f * (2 * p - 5 * q + 4 * r - s + f * (3 * (q - r) + s - p)))) / 1000); }
  return out;
}

/** One arm as in ARMS of body.js. side: 0 left, 1 right. */
export function clipArm(name, side, u) {
  const v = read(name, u, side * 20, side * 20 + 20);
  return { p: v.slice(0, 3), n: v.slice(3, 6), e: v.slice(6, 9), f: v.slice(9, 12), c: [0, 1, 2, 3].map(k => [v[12 + k * 2], v[13 + k * 2]]) };
}

/** What trunk and head do besides, as differences: { lean, twist, look, nod, tilt }. */
export function clipTrunk(name, u) {
  const [lean, twist, look, nod, tilt] = read(name, u, 40, 45);
  return { lean, twist, look, nod, tilt };
}
