// Walls that follow the vault, as TMB hung them in the old stations of L3 and L4: enamelled boards between bent steel ribs. [distance from the wall, height]; and the shell of pale metal over the platforms of L2.
/** The bend of the boards: upright at the foot, leaning in over the bench. */
export const BEND = Array.from({ length: 12 }, (_, i) => { const y = 2.2 * i / 11; return [.52 * Math.pow(y / 2.2, 2.4), y]; });
export const upTo = (line, y) => { const L = line.filter(p => p[1] < y - .01), i = L.length, a = line[i - 1], b = line[i] || a, t = (y - a[1]) / ((b[1] - a[1]) || 1); return [...L, [a[0] + (b[0] - a[0]) * t, y]]; };
export const from = (line, y) => { const L = line.filter(p => p[1] > y + .01), i = line.length - L.length, a = line[i - 1], b = line[i], t = (y - a[1]) / (b[1] - a[1]); return [[a[0] + (b[0] - a[0]) * t, y], ...L]; };
/** One board w wide: L layers [[from, to, finish], ...] on the bend; rib: the steel between two boards. */
export const board = (e, L, { line = BEND, rib, wide = .07, off = .012 } = {}) => { for (const [y0, y1, f] of L) { let P = y1 >= 2.19 ? line : upTo(line, y1); if (y0 > .01) P = from(P, y0); e.curve(P, 0, e.w, f); } if (rib) e.curve(line.map(([d, y]) => [d + off, y]), 0, wide, rib); return e; };
/** L2: a vault of metal sheets over each platform between two lines of light, everything beyond the edge dark. o: { shell, dark, tall } */
export async function shell(b, { metal, dark, lamps = true, high = 1.15, wire = true }) {
  const at = [], N = 22; for (const q of b.sides) { const s = q.wall, w = b.at(q, { w: 0 }), r = b.at(q, { r: 0 }), m = (w + r) / 2, a = Math.abs(w - r) / 2; at.push([m, a]); await b.skin(Array.from({ length: N + 1 }, (_, i) => { const t = Math.PI * i / N; return [m - a * Math.cos(t), 2.8 + high * Math.pow(Math.sin(t), .8)]; }), metal); const far = b.P.tracks.length > 1 ? Math.min(4.15, Math.abs(r) - .1) : 4.15, out = [[r - s * far, -1.4], [r - s * far, 2.6], [r - s * (far - .55), 3.25], [r - s * (far - 1.5), 3.42], [r - s * .1, 3.42], [r - s * .1, 2.8]]; await b.skin(s > 0 ? out : out.slice().reverse(), dark); await b.pipes([[m - s * .1, 2.8 + high - .02, .035, 'black']]); }
  b.crown = b.P.crown = x => { for (const [m, a] of at) { const u = Math.abs((x - m) / a); if (u <= 1) return 2.8 + high * Math.pow(1 - u * u, .4); } return 3.4; };
  if (lamps) await b.lamps(b.sides.flatMap(q => [[b.at(q, { w: .14 }), 2.76, .06], [b.at(q, { r: 0 }), 2.78, .1]]), { tray: 'zinc', rod: false, piece: 1.25, gap: .02, deep: .05 }); if (wire) await b.wire({ y: 3.3, every: 7, arm: .3, r: .05 });
}
