import { THREE, paint, put } from '../../kit.js';
import { geometry } from './lines.js';

/**
 * A boat being built: shapes by material slot. There are three versions of every boat: `far` leaves out what is small; the plain one is seen from
 * across a quay; `close` is for the one or two boats right before the eye and holds everything one can see from a step away.
 */
export class Boat {
  constructor(detail) { this.far = detail > 0; this.close = detail < 0; this.level = Math.sign(detail); this.parts = {}; this.extra = []; }
  add(slot, ...shapes) { (this.parts[slot] ??= []).push(...shapes.flat(3).filter(Boolean)); return this; }
  /** Only in the near version. */
  near(slot, shapes) { if (!this.far) this.add(slot, typeof shapes === 'function' ? shapes() : shapes); return this; }
  /** Only in the version for a step away: hinges, screws of the rail, seams of cushions, things on a table. */
  fine(slot, shapes) { if (this.close) this.add(slot, typeof shapes === 'function' ? shapes() : shapes); return this; }
  /** A small round light in a ceiling, looking down. */
  lamp([x, y, z], r = .05, hex = 0xffe2b0) { const P = [], N = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, c = (i + 1) / 6 * Math.PI * 2; P.push(x, y, z, x + Math.cos(a) * r, y, z + Math.sin(a) * r, x + Math.cos(c) * r, y, z + Math.sin(c) * r); N.push(0, -1, 0, 0, -1, 0, 0, -1, 0); } this.add('glow', geometry(P, N, hex)); }
  /** Several shapes made by `make`, moved as one. make gets a small Boat of its own. */
  group(at, turn, make, scale = 1) { const own = new Boat(this.level); make(own); for (const [slot, list] of Object.entries(own.parts)) this.add(slot, put(list, { at, rot: [0, turn, 0], scale })); this.extra.push(...own.extra.map(e => ({ ...e, geo: put(e.geo, { at, rot: [0, turn, 0], scale }) }))); }
  /** The far version may use five slots: small ones join a neighbour that looks alike from afar. */
  done() {
    if (this.far) for (const g of this.parts.teak || []) { const c = g.attributes.color.array; for (let i = 0; i < c.length; i += 3) { c[i] = .29; c[i + 1] = .215; c[i + 2] = .145; } } if (this.far) for (const [from, to] of [['chrome', 'gel'], ['metal', 'gel'], ['paint', 'gel'], ['cloth', 'gel'], ['leather', 'gel'], ['matte', 'gel'], ['rubber', 'gel'], ['timber', 'gel'], ['signal', 'glow'], ['teak', 'gel']]) if (this.parts[from]) { this.add(to, this.parts[from]); delete this.parts[from]; }
    return { parts: this.parts, extra: this.extra };
  }
}

const RING = [[1, .62], [.62, 1], [-.62, 1], [-1, .62], [-1, -.62], [-.62, -1], [.62, -1], [1, -.62]];
/** A box with soft edges for cushions, cowlings and lockers: about 60 triangles. The centre of its base is at x, y, z. `soft` radius of the edges, `taper` shrinks its top. */
export function pad(w, h, d, hex, x = 0, y = 0, z = 0, { soft = Math.min(w, h, d) * .28, taper = 0, turn = 0 } = {}) {
  const level = (yy, inset, k) => RING.map(([a, c]) => { const X = w / 2 * k - inset, Z = d / 2 * k - inset, q = soft * .38; return [Math.sign(a) * (Math.abs(a) === 1 ? X : X - soft + q * .2), yy, Math.sign(c) * (Math.abs(c) === 1 ? Z : Z - soft + q * .2)]; });
  const k = 1 - taper, L = [level(0, 0, 1), level(h - soft, 0, k), level(h - soft * .3, soft * .3, k), level(h, soft, k)], P = [], N = [];
  const cos = Math.cos(turn), sin = Math.sin(turn), push = (p, n) => { P.push(x + p[0] * cos + p[2] * sin, y + p[1], z - p[0] * sin + p[2] * cos); N.push(n[0] * cos + n[2] * sin, n[1], -n[0] * sin + n[2] * cos); };
  const normal = (i, j) => { const [a, c] = RING[j % 8], up = [0, .25, .75, 1][i], l = Math.hypot(a, c), s = Math.sqrt(1 - up * up); return [a / l * s, up, c / l * s]; };
  for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) { const n = (j + 1) % 8, a = [L[i][j], normal(i, j)], c = [L[i][n], normal(i, n)], e = [L[i + 1][j], normal(i + 1, j)], f = [L[i + 1][n], normal(i + 1, n)]; for (const q of [a, e, c, c, e, f]) push(...q); }
  for (let j = 1; j < 7; j++) for (const q of [0, j + 1, j]) push(L[3][q], [0, 1, 0]);
  return geometry(P, N, hex);
}
/** A plain ring of about 200 triangles, lying in the xy plane: life rings, tyres, handles. */
export const hoop = (R, r, hex, round = 18, sides = 6) => paint(new THREE.TorusGeometry(R, r, sides, round), hex);
