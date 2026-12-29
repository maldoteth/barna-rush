// Which panes stand in which wall, and their colours from bay to bay as in the real temple: green and yellow next to the crossing on both sides, deep blue at the Glory end on the Nativity side, red at the Glory end on the Passion side; darkest below, clear at the top; gold over the altar.

/** Six colours a pane is made of, as the share of red, green and blue light that passes: deep, main, second, light, accent, heart. */
export const TONES = {
  night: [[.012, .035, .3], [.025, .11, .62], [.02, .24, .66], [.3, .62, .92], [.3, .06, .5], [.9, .95, .9]],
  blue: [[.015, .07, .42], [.03, .23, .78], [.03, .42, .72], [.42, .78, .95], [.02, .5, .34], [.95, .96, .82]],
  sea: [[.012, .17, .4], [.02, .42, .6], [.03, .52, .38], [.5, .88, .84], [.03, .16, .66], [.96, .96, .7]],
  green: [[.012, .2, .13], [.04, .5, .2], [.16, .62, .12], [.62, .9, .5], [.02, .34, .6], [.98, .92, .46]],
  leaf: [[.05, .27, .06], [.28, .62, .08], [.62, .74, .07], [.86, .93, .5], [.03, .45, .34], [1, .84, .3]],
  gold: [[.62, .27, .015], [.95, .58, .035], [.98, .74, .12], [1, .92, .6], [.86, .2, .02], [1, .97, .84]],
  orange: [[.56, .09, .008], [.95, .3, .015], [.98, .5, .03], [1, .8, .36], [.7, .03, .03], [1, .93, .66]],
  flame: [[.42, .025, .008], [.88, .12, .012], [.97, .3, .015], [1, .62, .2], [.96, .56, .04], [1, .86, .5]],
  red: [[.27, .008, .012], [.72, .025, .02], [.9, .1, .015], [.98, .46, .22], [.42, .015, .2], [1, .76, .36]],
  clear: [[.6, .66, .66], [.8, .84, .82], [.86, .87, .8], [.95, .96, .93], [.72, .83, .88], [1, .97, .86]],
  garden: [[.02, .1, .5], [.03, .36, .62], [.1, .6, .2], [.98, .8, .22], [.03, .2, .72], [1, .82, .3]],
  dusk: [[.5, .03, .03], [.92, .24, .02], [.98, .52, .04], [1, .84, .36], [.4, .03, .24], [1, .88, .42]],
  ice: [[.62, .74, .72], [.76, .86, .83], [.82, .9, .86], [.92, .97, .95], [.7, .82, .82], [.9, .95, .92]],
  mist: [[.32, .56, .66], [.5, .76, .84], [.6, .84, .8], [.86, .95, .95], [.34, .62, .8], [.98, .96, .82]],
  honey: [[.72, .46, .2], [.93, .7, .34], [.95, .8, .5], [.99, .93, .76], [.92, .5, .2], [1, .97, .86]],
  pearl: [[.66, .58, .4], [.88, .82, .66], [.92, .88, .76], [.97, .95, .88], [.94, .74, .42], [1, .97, .86]],
};
/** The light a pane of each tone throws on stone, as photographs of the temple show it: clearer than the glass itself, and never pink. */
const FLOOD = { night: [.06, .36, 1], blue: [.08, .46, 1], sea: [.08, .7, .74], green: [.24, .86, .26], leaf: [.8, .84, .14], gold: [1, .68, .09], orange: [1, .49, .04], flame: [1, .39, .03], red: [1, .27, .03], clear: [.84, .95, 1.06], ice: [.82, .95, 1.04], mist: [.6, .88, 1], honey: [1, .68, .2], pearl: [1, .9, .7], garden: [.1, .5, .9], dusk: [1, .4, .06] };
export const flood = ([a, b, k]) => FLOOD[a].map((v, i) => v + (FLOOD[b][i] - v) * k);
const SHARE = [.2, .34, .22, .13, .06, .05];
/** The mean colour a whole pane lets through, lead included. A tone is [name, second name, share of the second]. */
export const mean = ([a, b, k]) => [0, 1, 2].map(c => SHARE.reduce((s, q, i) => s + q * (TONES[a][i][c] * (1 - k) + TONES[b][i][c] * k), 0) * .8);

const COOL = ['leaf', 'green', 'sea', 'blue', 'night'], WARM = ['leaf', 'gold', 'orange', 'flame', 'red'], APSE = ['red', 'orange', 'green', 'gold', 'gold', 'gold', 'green', 'sea', 'blue'];
/** A place on a row of tones: between two neighbours the pieces of both are mixed. */
const along = (row, t) => { const k = Math.min(row.length - 1.001, Math.max(0, t)), i = Math.floor(k); return [row[i], row[i + 1], k - i]; }, noise = i => { const x = Math.sin(i * 91.7) * 43758.5453; return x - Math.floor(x) - .5; };
/** The tone of a window: which side, how far from the crossing, how high. */
function toneOf(w, i) {
  const cool = w.side === 'nativity', x = w.at[0], z = w.at[2], y = w.at[1] + w.h / 2, row = cool ? COOL : WARM, n = noise(i); if (w.panel === 'glory') return ['ice', 'ice', 0]; if (w.panel === 'high' || w.panel === 'drum') return ['clear', 'ice', .5];
  if (w.panel === 'nave') { const t = (x - 17) / 33 * 4.2 + n * .7; if (y < 5.8 && t < 1.6 && n > -.2) return [row[Math.max(0, Math.round(t))], 'flame', .55 - .2 * t]; if (y < 7.5 && t > 2.6 && n > .28) return [row[Math.min(4, Math.round(t))], cool ? 'green' : 'blue', .35]; return along(row, t - (y > 12 ? .35 : 0)); }
  if (w.panel === 'nativity') return y < 18 ? ['blue', 'night', .4] : w.row === 'lancet' || w.row === 'disc' && y < 26.4 ? (Math.abs(x) < 2 ? ['gold', 'orange', .5 + n * .6] : ['green', 'sea', .5 + n * .6]) : y < 29.4 ? (w.row === 'heart' ? ['gold', 'leaf', .3] : along(['gold', 'leaf', 'green', 'sea'], 1.5 + n * 3)) : w.row === 'heart' ? ['gold', 'leaf', .4] : along(['leaf', 'green', 'sea', 'blue', 'night'], 2.4 + n * 3.4);
  if (w.panel === 'passion') return y < 18 ? ['clear', 'ice', .5] : w.row === 'tall' ? ['orange', 'pearl', .45] : w.row === 'oval' ? ['flame', 'orange', .5] : x > 2.2 && y < 29 ? ['blue', 'sea', .4] : Math.abs(x) > 2 ? ['sea', 'orange', .45 + n * .5] : ['orange', 'flame', .5 + n * .7];
  if (w.panel === 'transept') return x > 0 ? [cool ? 'green' : 'gold', y < 6 ? 'flame' : 'leaf', y < 6 ? .55 : .5 + n * .6] : along(cool ? ['sea', 'blue', 'night'] : ['orange', 'flame', 'red'], 1 + n * 2);
  if (w.panel === 'presbytery') return ['gold', 'honey', w.row === 'tall' ? .25 : .5 + n * .4];
  const k = -z / 19.4, low = w.row !== 'heart' && y < 7 && n > .1; return low && Math.abs(k) > .3 ? [k > 0 ? 'blue' : 'red', k > 0 ? 'red' : 'night', .4] : along(APSE, 4 + k * 4.4 + n * .5);
}

/** An outline without the points that lie on a straight line between their neighbours. */
const corners = O => O.filter((p, i) => { const a = O.at(i - 1), b = O[(i + 1) % O.length]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > .02; });

/** Walls and panes out of plan.json. A wall: n outward (x, z), d its distance from the middle, u0..u1 along (-n.z, n.x), v0..v1 in height; panes lie in it. */
export function openings(plan) {
  const walls = [], H = plan.heights, wall = (nx, nz, d, a, b, v0, v1) => walls.push({ n: [nx, nz], d, u0: Math.min(a, b), u1: Math.max(a, b), v0, v1 });
  const O = corners(plan.outline.filter(p => Math.abs(p[1]) < 30.5)); let area = 0; O.forEach((p, i) => { const q = O[(i + 1) % O.length]; area += p[0] * q[1] - q[0] * p[1]; });
  O.forEach((p, i) => { const q = O[(i + 1) % O.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), s = Math.sign(area), nx = (q[1] - p[1]) / l * s, nz = -(q[0] - p[0]) / l * s, u = c => c[1] * nx - c[0] * nz; wall(nx, nz, p[0] * nx + p[1] * nz + .3, u(p) - .5, u(q) + .5, 0, p[0] > 52 && q[0] > 52 ? H.nave + 2 : p[0] < -20 || q[0] < -20 ? H.ambulatory + 1 : Math.abs(p[1]) > 29 && Math.abs(q[1]) > 29 ? H.nave + 2 : H.aisle); });
  for (const s of [-1, 1]) { wall(0, s, 7.8, -s * 7.6, -s * 53, H.aisle, H.nave + 3); wall(0, s, 7.8, s * 7.6, s * 15.6, H.aisle, H.nave + 3); for (const t of [-1, 1]) wall(t, 0, 7.8, s * 7.6, s * 31, H.aisle, H.nave + 3); }
  const panes = plan.windows.map((w, i) => { const n = [-w.into[0], -w.into[2]], d = w.at[0] * n[0] + w.at[2] * n[1], u = w.at[2] * n[0] - w.at[0] * n[1]; let k = -1, best = .5; walls.forEach((W, j) => { const a = 1 - (W.n[0] * n[0] + W.n[1] * n[1]), e = Math.abs(W.d - d) + a * 50; if (e < best && u > W.u0 && u < W.u1 && w.at[1] >= W.v0 && w.at[1] < W.v1) { best = e; k = j; } });
    if (k < 0) { const own = [w.panel, w.side, w.bay].join(); k = walls.findIndex(W => W.own === own); if (k < 0) k = walls.push({ n, d, own, u0: 1e3, u1: -1e3, v0: 1e3, v1: -1e3 }) - 1; const W = walls[k]; W.u0 = Math.min(W.u0, u - w.w * .7); W.u1 = Math.max(W.u1, u + w.w * .7); W.v0 = Math.min(W.v0, w.at[1] - .5); W.v1 = Math.max(W.v1, w.at[1] + w.h + .5); } const flip = -n[1] * w.right[0] + n[0] * w.right[2]; return { id: w.id, wall: k, u, v: w.at[1], w: w.w, h: w.h, ring: w.ring.map(([a, b]) => [a * flip, b]), tone: toneOf(w, i), row: w.row, seed: i * 7.31 % 97, glow: { presbytery: 4, glory: .5 }[w.panel] || 1, kind: /grid|high|slit|drum/.test(w.row) ? 2 : w.w < 1.4 ? 1 : 0, bars: w.row === 'tall' ? 3 : w.row === 'lancet' && w.h > 1.7 ? 1 : 0 }; });
  return { walls, panes };
}
/** A place on a wall: u along it, v high, off metres into the room. */
export const onWall = (W, u, v, off = 0) => [W.n[0] * (W.d - off) - W.n[1] * u, v, W.n[1] * (W.d - off) + W.n[0] * u];
