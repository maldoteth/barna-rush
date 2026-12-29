// The pigeon in the temple: in through an open door, up into the vaults, onto the baldachin. It meets the same columns, walls and vaults as on the plan, made solid; the flight itself is that of src/pigeon.
import { bird, on } from '../pigeon/bird.js'; import { Shape } from '../pigeon/solid.js'; import { emit } from '../play/bus.js';
import { DOORS, FRAME, corners, toOwn, toWorld, turned, within } from './plan.js';
const TAU = Math.PI * 2, HIGH = 6.2, WALL = 30; // metres: how high a door is, how far the ends of the transept lie from the middle
/** Does it fly towards the street behind this door? */
const turnedOut = d => { const p = bird.pos; return (toOwn(p.x + bird.vel.x, p.z + bird.vel.z)[1] - toOwn(p.x, p.z)[1]) * Math.sign(d.z) > .5; };

/** Triangles of the plan in the world, y 0 the floor. */
function solid(P) {
  const T = [], at = (x, y, z) => { const [X, Z] = toWorld(x, z); T.push(X, y, Z); }, quad = (a, b, c, d) => { for (const q of [a, b, c, a, c, d]) at(...q); }, fence = (R, y0, y1) => R.forEach((a, i) => { const b = R[(i + 1) % R.length]; quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); }), lid = (R, y) => { for (let i = 1; i < R.length - 1; i++) for (const q of [R[0], R[i], R[i + 1]]) at(q[0], y, q[1]); }, ring = (x, z, r, n) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, z + Math.sin(i / n * TAU) * r]), block = (R, y0, y1) => { fence(R, y0, y1); lid(R, y1); lid(R, y0); };
  fence(P.outline, 0, 76); for (const d of DOORS) { const s = Math.sign(d.z), z = s * 30; lid([[-4, z], [4, z], [4, d.z + s], [-4, d.z + s]], HIGH + .6); } /* the porches are low */ for (const v of P.vaults) { lid(v.ring, v.y - .6); fence(v.ring, v.y - .6, 76); } for (const c of P.columns) fence(ring(c.x, c.z, c.r, 8), 0, c.h); for (const b of P.benches) block(corners(b), .3, b.h); for (const o of P.obstacles) if (o.ring) block(o.ring, 0, o.h); for (const q of P.treads) lid(q.ring, q.y); const b = P.baldachin; if (b) block(ring(b.x, b.z, b.r, b.sides || 7), b.y, b.y + (b.h || .5)); return new Float32Array(T);
}

export class Bird {
  constructor(I) {
    this.I = I; const pg = I.G.pigeon, town = this.town = pg.solid, S = new Shape(solid(I.room.plan), 3).build(), P = I.room.plan, b = P.baldachin, inside = { shape: S, what: 'temple', ref: null }, y = I.y;
    /** What the flight asks (src/pigeon/world.js), answered by this room alone. */
    this.air = Object.create(town, { bounds: { value: [-1e6, -1e6, 1e6, 1e6] } }); Object.assign(this.air, { *solids() { yield inside; }, *copies() {}, *crowns() {}, ground: () => 0, water: () => false, ready: () => true, update() {}, look() {}, leaves: () => 0, cars: () => [], things: () => [], marks: () => [], people(...a) { return town.people(...a).map(q => ({ ...q, y: 0, head: { ...q.head, y: q.head.y - q.y } })); }, head(p, o) { const h = town.head(p, o); h.y -= p.y; return h; } });
    this.top = b ? b.y + (b.h || .5) : 1e9; this.lift = y; if (!pg.roofed) { pg.roofed = true; const hold = pg.hold.bind(pg); pg.hold = dt => { if (!I.on || !I.flying) return hold(dt); pg.camera.userData.hold = I.y; pg.level = I.y; return I.y; }; }
    this.off = [on('landed', () => this.sits()), on('pigeon', e => { if (!e.on && I.flying) this.home(); })];
  }
  drop() { for (const f of this.off) f?.(); }
  /** Which air it flies in. */
  world(w) { const pg = this.I.G.pigeon; pg.flight.w = pg.view.w = pg.down.w = w; pg.flight.safe.length = 0; pg.flight.aim = null; pg.view.reset(); pg.view.a = bird.yaw; }
  /** In or out through a door: the same flight goes on behind it. */
  pass(d, into) {
    const I = this.I, side = Math.sign(d.z), x = Math.max(-1.6, Math.min(1.6, toOwn(bird.pos.x, bird.pos.z)[0])); I.shade(async () => { if (!into) await I.ahead(d); const [X, Z] = into ? toWorld(x, d.z - side * 3.4) : toWorld(x, side * 52), y = Math.max(1.6, Math.min(4.6, bird.pos.y)); I.flying = into; I.b.mode = into ? 'below' : 'street'; bird.pos.set(X, y, Z); bird.yaw = turned(into ? d.yaw : d.yaw + Math.PI); bird.roll = 0; I.G.pigeon.flight.gamma = .05; this.world(into ? this.air : this.town); if (into) { I.saved.visits++; for (const p of I.parts) if (p !== this) p.enter?.(d); if (!I.saved.flown) I.ui.toast('A pigeon in the nave', 'Dare: sit on the baldachin over the altar.', 'Un colom a la nau', 5200); } else for (const p of I.parts) if (p !== this) p.leave?.(d); I.ui.save(); emit('inside', { on: into, door: d.id, bird: true }); });
  }
  /** Back on the bike or on foot in the street while it was in here. */
  home() { this.I.flying = false; this.world(this.town); for (const p of this.I.parts) if (p !== this) p.leave?.(); }
  /** Once a picture in the street: does it fly at an open door? */
  street() { if (!bird.on || this.I.busy || bird.mode === 'hit' || this.I.G.pigeon.courier?.queue) return; const p = bird.pos; if (Math.abs(p.x - FRAME.x) + Math.abs(p.z - FRAME.z) > 90 || p.y > HIGH) return; const [x, z] = toOwn(p.x, p.z), [vx, vz] = toOwn(p.x + bird.vel.x, p.z + bird.vel.z); for (const d of DOORS) { const s = Math.sign(d.z); if (Math.abs(x) < d.half + .4 && z * s > 34 && z * s < 48.5 && (vz - z) * s < -.7 * Math.hypot(vx - x, vz - z) && (vz - z) * s < -1.5) return this.pass(d, true); } }
  /** Whatever happens, it stays under this roof: a place outside takes it back to where it last was well. */
  step() { const I = this.I; if (!I.flying || I.busy) return; const p = bird.pos, [x, z] = toOwn(p.x, p.z), P = I.room.plan, v = P.vaults.find(q => within(q.ring, x, z)); if (within(P.outline, x, z) && p.y > 0 && p.y < (v?.y ?? HIGH + 1)) this.well = [p.x, p.y, p.z]; else if (this.well) { p.set(...this.well); bird.yaw += Math.PI; this.I.G.pigeon.flight.gamma = 0; } }
  frame() { const I = this.I; if (!I.flying || I.busy) return; const [x, z] = toOwn(bird.pos.x, bird.pos.z), y = bird.pos.y; for (const d of DOORS) if (Math.abs(x) < d.half && y < HIGH && z * Math.sign(d.z) > WALL - 1.8 && bird.mode === 'air' && turnedOut(d)) return this.pass(d, false); }
  sits() { const I = this.I, b = I.room.plan.baldachin; if (!I.flying || !b || bird.pos.y < this.top - .4) return; const [x, z] = toOwn(bird.pos.x, bird.pos.z); if (Math.hypot(x - b.x, z - b.z) > b.r + .3) return; if (I.saved.flown) return; I.saved.flown = true; I.ui.save(); I.G.sound.found(); I.ui.toast('Un colom a la nau', 'You sit on the baldachin, under the vault of the apse.', '+1200', 6000); emit('dare', { id: 'nau', pts: 1200 }); }
}
