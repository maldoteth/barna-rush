// The lettering on the hire bikes: made-up names, set in plain type.
const WORD = { bicing: 'barna bici', cooltra: 'blava', bolt: 'fosca', lime: 'verda', sign: '●' }, WIDE = { bicing: 4.6, cooltra: 2.7, bolt: 2.7, lime: 2.9, sign: 1.2 }, TAU = Math.PI * 2;
/** Width over height of a name. */
export const ratio = name => WIDE[name];
/** Draws a name w wide with its upper left corner at x, y. */
export function mark(c, name, x, y, w, first) { const h = w / WIDE[name]; c.save(); c.fillStyle = first; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${h * 1.05}px Helvetica, Arial, sans-serif`; c.fillText(WORD[name], x + w / 2, y + h * .46, w); c.restore(); }
/** The same in the middle of a field w by h, as large as fits. */
export function centred(c, name, w, h, ...inks) { const wide = Math.min(w, h * ratio(name)); mark(c, name, (w - wide) / 2, (h - wide / ratio(name)) / 2, wide, ...inks); }
/** A wheel: a ring and a hub; r is its radius. */
export function slice(c, x, y, r, colour = '#fff') { c.save(); c.strokeStyle = c.fillStyle = colour; c.lineWidth = r * .14; c.beginPath(); c.arc(x, y, r * .9, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, y, r * .25, 0, TAU); c.fill(); c.restore(); }
/** A code that leads nowhere: finder marks and noise. */
export function code(c, k, x, y, s, ink = '#121314', paper = '#f0eee8') {
  const n = 25, u = s / (n + 4); c.fillStyle = paper; c.fillRect(x, y, s, s); c.fillStyle = ink;
  const eye = (i, j) => { for (const [a, b] of [[i, j], [i - 18, j], [i, j - 18]]) if (a >= 0 && a < 8 && b >= 0 && b < 8) return a > 6 || b > 6 ? 0 : [0, 1, 3].includes(Math.max(Math.abs(a - 3), Math.abs(b - 3))) ? 1 : 0; return null; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (eye(i, j) ?? (k.hash(i * 31 + 5, j * 17 + 911) < .48)) c.fillRect(x + (i + 2) * u, y + (j + 2) * u, u + .4, u + .4);
}
