// The round stair of an Eixample house: its measures and the way of the feet. Plain numbers only, so that a page of the film can read it outside a browser.
// The axis of the well is x = z = 0. Angle a grows as one climbs; a point lies at (cos a * r, y, sin a * r). Each storey takes one turn: 24 steps, then a landing with a door. The hall comes in from -z.
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
/** n steps a storey, their rise, the angle they take; ri, ro: well and wall; line: where one walks; rail: its height; cage: the lift; door: angle of the landing's door; hall: from x0 to x1, its door at z, its height. */
export const WELL = { n: 24, rise: .18, arc: TAU * 5 / 6, ri: 1.6, ro: 2.95, line: 2.14, rail: .97, rr: .03, cage: .5, door: 5.83, thick: .27, hall: { x0: .85, x1: 2.95, z: -4.6, h: 3.1 } };
WELL.h = WELL.n * WELL.rise; WELL.da = WELL.arc / WELL.n; WELL.bar = WELL.ri + .045;
export const at = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
/** Height of the slope through the front edges of the steps, level on the landings. */
export const line = a => { const k = Math.floor(a / TAU + 1e-9); return (k + clamp((a - k * TAU) / WELL.arc, 0, 1)) * WELL.h; };
/** The top of the handrail: it eases into the landings. */
export const railAt = a => { let s = 0; for (let i = -6; i <= 6; i++) s += line(a + i * .04); return s / 13 + WELL.rail; };
/** The painted underside of steps and landings. */
export const under = a => line(a) - WELL.thick;

/** The footfalls from the hall up to a door, one for each foot, the left first: { x, y, z, yaw, rail }, as Actor.climb() takes them. floors: storeys to climb; by: steps at a stride; before: footfalls on the hall's floor; to: how far from the door he stops. */
export function footfalls({ floors = 1, by = 2, before = 4, to = .72 } = {}) {
  const F = [], { n, da, line: R, h, rise } = WELL, go = (x, y, z, a = null) => F.push({ x, y, z, a, rail: a === null ? null : at(a, WELL.bar, railAt(a)) }), pace = by * da * R;
  for (let i = before; i > 0; i--) { const z = (by - .5) * da * R - pace - (i - 1) * .80, k = clamp(-z / 2.8, 0, 1); go(R - .3 * k * k * (3 - 2 * k), 0, z, i < 2 ? 0 : null); }
  for (let f = 0; f < floors; f++) {
    for (let i = by - 1; i < n; i += by) { const a = f * TAU + (i + .5) * da; go(...at(a, R, f * h + (i + 1) * rise), a); }
    if (f < floors - 1) for (let i = 1, k = by > 1 ? 2 : 4; i <= k; i++) { const a = f * TAU + WELL.arc - da / 2 + i * (TAU - WELL.arc + da * by) / (k + 1); go(...at(a, R, (f + 1) * h), a); }
  }
  const e = F.at(-1), end = at(WELL.door, WELL.ro - to, e.y), d = Math.hypot(end[0] - e.x, end[2] - e.z), k = Math.max(1, Math.round(d / (by > 1 ? .6 : .5))); for (let i = 1; i <= k; i++) go(e.x + (end[0] - e.x) * i / k, e.y, e.z + (end[2] - e.z) * i / k); F.push({ ...F.at(-1) });
  F.forEach((q, i) => { const a = F[Math.max(0, i - 1)], b = F[Math.min(F.length - 1, i + 1)]; q.yaw = q.a !== null && i ? Math.atan2(-Math.sin(q.a), -Math.cos(q.a)) : Math.atan2(b.x - a.x, -(b.z - a.z)); }); for (let i = 1; i < F.length; i++) F[i].yaw += TAU * Math.round((F[i - 1].yaw - F[i].yaw) / TAU);
  const out = Math.atan2(Math.cos(WELL.door), -Math.sin(WELL.door)); for (const q of F.slice(-2)) q.yaw = out + TAU * Math.round((q.yaw - out) / TAU); return F;
}
/** Where the body is after so many footfalls (a fraction is on the way to the next): between the feet, at an even flow. { x, y, z, yaw, slope, pace }: slope and pace are what a stride climbs and covers there. */
export function body(F, f) {
  const u = clamp(f - .5, 0, F.length - 1), i = Math.min(F.length - 2, Math.floor(u)), w = u - i, q = k => F[clamp(k, 0, F.length - 1)], cubic = n => { const [a, b, c, d] = [q(i - 1)[n], q(i)[n], q(i + 1)[n], q(i + 2)[n]]; return b + .5 * w * (c - a + w * (2 * a - 5 * b + 4 * c - d + w * (3 * (b - c) + d - a))); };
  const even = f => { const [a, b, c] = [f(q(i - 1), q(i)), f(q(i), q(i + 1)), f(q(i + 1), q(i + 2))]; return w < .5 ? a + (b - a) * (.5 + w) : b + (c - b) * (w - .5); };
  return { x: cubic('x'), y: cubic('y'), z: cubic('z'), yaw: cubic('yaw'), slope: even((a, b) => b.y - a.y), pace: even((a, b) => Math.hypot(b.x - a.x, b.z - a.z)) };
}
