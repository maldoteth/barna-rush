// Where the inside of the Sagrada Família lies and what stands in it. No three.js here: it runs in tests too.
// Its own frame is that of src/models/sagrada_familia.js: +x along the nave to the Glory front, -z the Nativity front, +z the Passion front, 0,0 under the tower of Jesus, y 0 the floor.
import { project } from '../data.js';

const [X0, Z0] = project(41.4036, 2.1744), Q = Math.SQRT1_2;
/** The frame in the world: x, z of its origin and how it is turned (compass, radians). */
export const FRAME = { x: X0 - 4.2, z: Z0 + 1.2, yaw: Math.PI / 4 };
export const toWorld = (x, z) => [FRAME.x + (x - z) * Q, FRAME.z + (x + z) * Q];
export const toOwn = (x, z) => { const a = x - FRAME.x, b = z - FRAME.z; return [(a + b) * Q, (b - a) * Q]; };
/** A direction of the frame (radians, 0 looks to the Nativity, a quarter turn to the Glory front) as the compass angle of the game, and back. */
export const turned = a => a + FRAME.yaw;
export const back = a => a - FRAME.yaw;

/** The two doors that stand open. x, z: the threshold, half: half its width, in: where one stands when one has come in, out: where one stands in the street, step: where one steps out to, with room behind her for the camera, yaw: the way one walks in. */
export const DOORS = [
  { id: 'nativity', name: 'Nativity front', street: 'Carrer de la Marina', x: 0, z: -30, half: 3.4, yaw: Math.PI, in: { x: 1.9, z: -26.6 }, out: { x: 1.9, z: -44.9 }, step: { x: 1.9, z: -49.5 } },
  { id: 'passion', name: 'Passion front', street: 'Carrer de Sardenya', x: 0, z: 30, half: 3.4, yaw: 0, in: { x: 1.6, z: 26.6 }, out: { x: 2.4, z: 45.4 }, step: { x: 2.4, z: 47.4 } },
];
/** The door a place of the frame in the street lies before, at most far metres away. */
export function doorOutside(x, z, far = 6.5) { for (const d of DOORS) if (Math.abs(x) < d.half + 2.2 && Math.sign(z) === Math.sign(d.z) && Math.abs(z) > 34 && Math.abs(z - d.out.z) < far) return d; return null; }
/** The door a place inside lies before. */
export function doorInside(x, z, far = 4.2) { for (const d of DOORS) if (Math.abs(x) < d.half + .6 && Math.abs(z - d.z) < far) return d; return null; }

/** The outline with the porch of each open door let into it. */
function porches({ outline: R, doors = [] }) {
  const out = []; R.forEach((a, i) => { const b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; out.push(a); const on = doors.filter(d => d.open && d.deep).map(d => ({ d, t: (d.at[0] - a[0]) * ux + (d.at[2] - a[1]) * uz, off: Math.abs((d.at[2] - a[1]) * ux - (d.at[0] - a[0]) * uz) })).filter(q => q.off < .3 && q.t > 0 && q.t < l).sort((p, q) => p.t - q.t); for (const { d, t } of on) { const w = d.w / 2 - .04, at = (s, k) => [a[0] + ux * s - d.into[0] * k, a[1] + uz * s - d.into[2] * k], k = d.deep - .3; out.push(at(t - w, 0), at(t - w, k), at(t + w, k), at(t + w, 0)); } }); return out;
}
/** Height of the floor over that of the nave: the steps round the altar. */
export function rise(P, x, z) { const L = P.treads; if (!L?.length || !within(L[0].ring, x, z)) return 0; let y = 0; for (const q of L) if (within(q.ring, x, z)) y = q.y; return y; }

/** The plan of public/data/inside/plan.json as the walk needs it: { outline, columns: [{ x, z, r, h }], benches: [{ x, z, w, d, h, yaw }], obstacles: [{ ring, h, kind }], treads, baldachin, vaults }. Sets the doors to where the outline ends. */
export function read(raw) {
  raw = { ...raw, outline: porches(raw) }; const near = raw.outline.filter(q => Math.abs(q[0]) < 16).map(q => q[1]), h = raw.heights; DOORS[0].z = Math.min(...near); DOORS[1].z = Math.max(...near); for (const d of DOORS) d.in.z = d.z - Math.sign(d.z) * 5.6;
  return { ...raw, columns: raw.columns.map(c => ({ ...c, r: c.foot || c.radius, h: c.h || (c.kind === 'sandstone' ? h.aisle : h.nave) - 3 })), benches: raw.benches.map(b => ({ h: .9, seat: .45, ...b, yaw: b.yaw ?? -Math.PI / 2 })), obstacles: raw.obstacles.filter(o => o.kind !== 'column' && o.kind !== 'bench').map(o => ({ ...o, h: o.h ?? { stair: 14, shell: 1.1, candles: 1.2 }[o.kind] ?? 1, ring: o.ring || (o.r ? ring(o.x, o.z, o.r, 10) : box(o.x - o.w / 2, o.z - o.d / 2, o.x + o.w / 2, o.z + o.d / 2)) })), treads: raw.choir?.treads || [], vaults: raw.vaults || [{ ring: box(15, -7.5, 52.5, 7.5), y: h.nave }, { ring: box(15, -22.4, 52.5, -7.5), y: h.aisle }, { ring: box(15, 7.5, 52.5, 22.4), y: h.aisle }, { ring: box(-15, -30, 15, 30), y: h.nave }, { ring: box(-44.1, -19.4, -15, 19.4), y: h.apse }] };
}

const ring = (x, z, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 2 * Math.PI; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Whether x, z lies in a ring of [x, z]. */
export function within(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[i], [bx, bz] = P[j]; if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c; } return c; }
/** Four corners of a bench or any other box { x, z, w, d, yaw }: w along its back, d deep, yaw the way one looks who sits on it. */
export function corners({ x, z, w, d, yaw = 0 }) { const c = Math.cos(yaw), s = Math.sin(yaw); return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]); }

/** What one walks on and into, as a Floors (src/transit/floor.js) at the true height y. */
export function floorOf(P, Floors, y) {
  const F = new Floors({ x: FRAME.x, z: FRAME.z, y, yaw: FRAME.yaw }), X = P.outline.map(q => q[0]), Z = P.outline.map(q => q[1]), fence = (R, h, o) => R.forEach((q, i) => F.wall(q, R[(i + 1) % R.length], -1, h, o));
  F.flat(Math.min(...X) - 1, Math.min(...Z) - 1, Math.max(...X) + 1, Math.max(...Z) + 1, 0, { top: 70, sound: 'stone' });
  const flat = F.piece.bind(F); F.piece = (x, z, h) => { const q = flat(x, z, 1e9), g = y + rise(P, ...toOwn(x, z)); if (!q || g > h + .6) return null; F.at = g; return q; }; // one floor with steps in it
  fence(P.outline, 60, { shell: true }); for (const c of P.columns) fence(ring(c.x, c.z, c.r / Math.cos(Math.PI / 10), 10), 60, { column: true }); for (const o of P.obstacles || []) fence(o.ring || ring(o.x, o.z, o.r, 10), o.h ?? 1); for (const b of P.benches || []) fence(corners(b), Math.max(.5, b.h));
  F.tall = true; return F;
}
/** Is x, z nearer than r to one of the sides of a ring? */
const beside = (R, x, z, r) => R.some(([ax, az], i) => { const [bx, bz] = R[(i + 1) % R.length], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t) < r; });
/** May somebody r wide stand at x, z? */
export function free(P, x, z, r = .3) {
  if (!within(P.outline, x, z) || beside(P.outline, x, z, r)) return false; for (const c of P.columns) if (Math.hypot(c.x - x, c.z - z) < c.r + r) return false; const solid = R => within(R, x, z) || beside(R, x, z, r);
  for (const o of P.obstacles || []) if (o.ring ? solid(o.ring) : Math.hypot(o.x - x, o.z - z) < o.r + r) return false; for (const b of P.benches || []) if (Math.abs(b.x - x) + Math.abs(b.z - z) < b.w + 1 && solid(corners(b))) return false; return true;
}
