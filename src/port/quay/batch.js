import * as THREE from 'three';
import { FINISH } from '../../kit.js';

const colour = new THREE.Color();
/** Where the shape has its own origin: a place in the harbour, because a mesh stands on the height of the land under its origin (docs/LAND.md). */
export const ORIGIN = [1300, 0, 1000];

/** Collects flat faces of many plain things into one shape in the layout that uber() of src/kit.js draws: one draw call for all of them. */
export class Batch {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.a = [];
  }
  /** hex: sRGB colour. slot: a name of FINISH, which gives roughness, metal and glow. Holds until the next call. */
  use(hex, slot = 'plain') {
    colour.set(hex);
    const f = FINISH[slot];
    this.tone = [colour.r, colour.g, colour.b].map(v => Math.min(65535, Math.round(v * 65535)));
    this.finish = [f[0] * 255, f[1] * 255, (f[2] || 0) * 255, Math.round((f[3] || 0) * 255)];
    return this;
  }
  /** Four corners, counter-clockwise as seen from outside. */
  quad(a, b, c, d) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]],
      n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
      l = Math.hypot(...n) || 1;
    for (const q of [a, b, c, a, c, d]) {
      this.p.push(q[0] - ORIGIN[0], q[1], q[2] - ORIGIN[2]);
      this.n.push((n[0] / l) * 127, (n[1] / l) * 127, (n[2] / l) * 127, 0);
      this.c.push(...this.tone, 65535);
      this.a.push(...this.finish);
    }
  }
  /** A beam from a to b, [x, y, z] each on its middle line, width across and height upwards; it stays upright, its top may slope. Without ends the two small faces are left out. */
  beam(a, b, width, height, ends = true) {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1,
      nx = ((-(b[2] - a[2]) / l) * width) / 2,
      nz = (((b[0] - a[0]) / l) * width) / 2,
      h = height / 2,
      at = (q, side, up) => [q[0] + nx * side, q[1] + h * up, q[2] + nz * side],
      [A, B, C, D] = [at(a, 1, 1), at(b, 1, 1), at(b, -1, 1), at(a, -1, 1)],
      [E, F, G, H] = [at(a, 1, -1), at(b, 1, -1), at(b, -1, -1), at(a, -1, -1)];
    this.quad(A, B, C, D);
    this.quad(H, G, F, E);
    this.quad(E, F, B, A);
    this.quad(G, H, D, C);
    if (!ends) return;
    this.quad(H, E, A, D);
    this.quad(F, G, C, B);
  }
  /** An upright post with a square foot of the given width. */
  post(x, y0, y1, z, width) {
    this.beam([x - width / 2, (y0 + y1) / 2, z], [x + width / 2, (y0 + y1) / 2, z], width, y1 - y0);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.n), 4, true));
    g.setAttribute('color', new THREE.BufferAttribute(new Uint16Array(this.c), 4, true));
    g.setAttribute('aM', new THREE.BufferAttribute(new Uint8Array(this.a), 4, true));
    return g;
  }
  get empty() {
    return !this.p.length;
  }
}
