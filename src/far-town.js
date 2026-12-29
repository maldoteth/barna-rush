// The town beyond the built cells as the street sees it: the roofs and trees of horizon.js, gathered once for every place of the window into one shape for each wedge of the compass.
// What stands in the cells of the window itself is kept apart and drawn only while one of them is missing. The nearest trees of all, at the edge of the city, get pictures from forest.js, tile by tile: until then the twin of such a tile shows them. See docs/HORIZON.md
import * as THREE from 'three';
import { CELL, cellOf } from './pack.js';
import { READY, slot } from './outline.js';
import { span } from './land.js';

const WEDGES = 10, SWAY = 330, EDGE = 500, CLOSE = 650, SMALL = 1500, TURN = Math.PI * 2, EYE = 26; // metres: how far the rider may stray from the middle before all is laid out anew; up to where a tree is a whole ball; from where it is a speck; how high above the ground the eye may be
const flat = kind => kind > 1.5 && kind < 4.5 || kind > 6.5 && kind < 7.5;
/** How many of the n things of a tile are drawn from the street at d metres: the largest come first in every list. */
const some = { roof: (q, d) => d < 2300 || q.high > 24 && d < 5200 ? Math.ceil(q.n * (d > 900 ? Math.min(1, (1500 / d) ** 1.4) : 1)) : 0, tree: (q, d) => d < 350 || q.high > 24 && d < 2600 ? Math.ceil(q.n * (d > 1100 ? (1100 / d) ** 1.4 : 1)) : 0 };

/** A list of places that grows, four numbers each, with four more for a box. */
class Heap {
  constructor(boxes) { this.n = 0; this.a = new Float32Array(4096); this.b = boxes ? new Uint16Array(4096) : null; }
  add(a, b, i, x, z) {
    if (this.n * 4 === this.a.length) { const a = new Float32Array(this.n * 8); a.set(this.a); this.a = a; if (this.b) { const b = new Uint16Array(this.n * 8); b.set(this.b); this.b = b; } }
    const k = this.n++ * 4, j = i * 4; this.a[k] = a[j] + x; this.a[k + 1] = a[j + 1]; this.a[k + 2] = a[j + 2] + z; this.a[k + 3] = a[j + 3]; if (b) for (let q = 0; q < 4; q++) this.b[k + q] = b[j + q];
  }
}

export class FarTown {
  /** shape(kind, instances, radius) makes a geometry of horizon.js: 'roof', a house with slopes; 'terrace', one with a flat roof; 'block', one whose flat roof is higher than the eye, so that its two near walls are all there is to see; 'tree', a ball; 'crown' and 'speck', the near half of one, turned to the eye. */
  constructor(parent, materials, shape) { this.group = new THREE.Group(); this.group.name = 'far town'; this.group.visible = false; parent.add(this.group); this.materials = materials; this.shape = shape; this.now = []; this.next = null; this.job = null; this.close = new Set(); this.laid = 0; }
  /** Starts anew when the window round cells.at has moved. tiles: of horizon.js, with their numbers. */
  follow(cells, tiles) {
    const at = cells?.at || [0, 0], key = at.join() + (cells?.only ? [...cells.only].join() : ''); if (key === this.key) return; this.key = key;
    this.job = this.lay((at[0] + .5) * CELL, (at[1] + .5) * CELL, tiles.filter(o => !o.userData.far && some[o.userData.kind]), (i, j) => !!cells && cells.all.has(i + '_' + j) && cells.inside({ cx: i, cz: j }));
  }
  *lay(X, Z, tiles, ours) {
    const eye = span(X, Z, SWAY)[1] + EYE, heaps = new Map(), heap = (kind, w, tile) => { const k = kind + w; let h = heaps.get(k); if (!h) heaps.set(k, h = Object.assign(new Heap(!/tree|crown|speck/.test(kind)), { kind, own: w === 'own', tile })); return h; }, inside = new Map(), stands = (i, j) => { const k = slot(i, j); let v = inside.get(k); if (v === undefined) inside.set(k, v = ours(i, j)); return v; };
    for (const o of tiles) {
      const q = o.userData, away = Math.max(0, Math.hypot(q.x - X, q.z - Z) - q.r - SWAY), close = q.kind === 'tree' && away < EDGE, n = some[q.kind](q, away), a = o.geometry.attributes.iA.array, b = o.geometry.attributes.iB?.array, roof = q.kind === 'roof';
      for (let i = 0; i < n; i++) {
        const x = a[i * 4] + q.x, z = a[i * 4 + 2] + q.z, home = roof ? Math.floor(a[i * 4 + 3] / TURN + 1e-4) : 4, own = home < 9 && stands(cellOf(x) + home % 3 - 1, cellOf(z) + Math.floor(home / 3) - 1), dx = x - X, dz = z - Z, d = Math.hypot(dx, dz) - SWAY, kind = close ? 'crown' : !roof ? d < CLOSE ? 'tree' : d < SMALL ? 'crown' : 'speck' : !flat(b[i * 4 + 3] / 1000) ? 'roof' : a[i * 4 + 1] + b[i * 4 + 2] / 10 > eye ? 'block' : 'terrace';
        heap(kind, own ? 'own' : close ? ':' + o.id : Math.floor((Math.atan2(dz, dx) / TURN + .5) * WEDGES) % WEDGES, close && !own ? o : null).add(a, b, i, q.x, q.z);
      }
      if (n) yield;
    }
    this.next = []; for (const h of heaps.values()) { this.next.push(this.mesh(h)); yield; } this.cellsNext = [...inside].filter(e => e[1]).map(e => e[0]);
  }
  mesh({ kind, own, tile, n, a, b }) {
    let x0 = Infinity, x1 = -x0, y1 = 0, z0 = x0, z1 = x1; for (let i = 0; i < n * 4; i += 4) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); y1 = Math.max(y1, a[i + 1]); z0 = Math.min(z0, a[i + 2]); z1 = Math.max(z1, a[i + 2]); }
    const g = this.shape(kind, { iA: a.slice(0, n * 4), ...(b && { iB: b.slice(0, n * 4) }) }, 1); g.boundingSphere.set(new THREE.Vector3((x0 + x1) / 2, y1 / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 + 60, z1 - z0) / 2 + 40);
    const o = new THREE.Mesh(g, this.materials[kind]); o.name = 'far ' + kind; o.matrixAutoUpdate = false; o.receiveShadow = true; o.frustumCulled = false; o.userData = { n, own, tile }; g.instanceCount = 0; return o;
  }
  /** Once a frame, for at most ms: works on, hands the new shapes to the graphics card (one frame with nothing in them) and then puts them in the place of the old ones. */
  step(ms) {
    if (this.next && !this.job) { if (!this.next[0].parent) { for (const o of this.next) this.group.add(o); return; } for (const o of this.now) { this.group.remove(o); o.geometry.dispose(); } this.now = this.next; this.cells = this.cellsNext; for (const o of this.close) o.twin = null; this.close = new Set(); for (const o of this.now) if (o.userData.tile) { this.close.add(o.userData.tile); o.userData.tile.twin = o; } this.laid++; this.next = null; for (const o of this.now) { o.frustumCulled = true; o.geometry.instanceCount = o.userData.n; } }
    if (this.job) { if (this.next?.[0]?.parent) { for (const o of this.next) { this.group.remove(o); o.geometry.dispose(); } this.next = null; } for (const t = performance.now(); performance.now() - t < ms;) if (this.job.next().done) { this.job = null; break; } }
    const missing = this.cells?.some(k => !READY[k]); for (const o of this.now) if (o.userData.own) o.visible = missing;
  }
  get busy() { return !!(this.job || this.next); }
}
