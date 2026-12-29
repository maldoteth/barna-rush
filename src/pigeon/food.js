// Food that lies about: under terraces, by the bins, on tables, and what an old lady throws. It is laid out afresh round the bird from the lists of the moment, because parts of the city come and go.
import * as THREE from 'three'; import { hash, project } from '../data.js'; import { KERB } from '../ground.js'; import { district } from '../district.js';
import { shape } from '../art/library.js';
const FAR = 85, AGAIN = 80, TABLE = .74;
/** id: name on the card, how much it fills, what colour it gives the drop. Its shape is the model of that name in the art kit `food`. */
export const LYING = {
  crumbs: { name: 'Crumbs', fill: 9, mix: 0xe6d3a4 },
  chips: { name: 'Patates fregides', fill: 18, mix: 0xe9c24c },
  churro: { name: 'A bit of churro', fill: 20, mix: 0x7a4a26 },
  croissant: { name: 'Half a croissant', fill: 26, mix: 0xd9b06a },
  seeds: { name: 'Seeds', fill: 14, mix: 0xcfc08a },
  curry: { name: 'Curry from the bin', fill: 28, mix: 0xd98a16 },
  paella: { name: 'Rice from the paella', fill: 32, mix: 0xe8b52a },
};
const TERRACE = ['crumbs', 'crumbs', 'chips', 'croissant', 'churro', 'crumbs'], KINDS = Object.keys(LYING), MAX = 36;

export class Food {
  /** o: { scene, props, streets, place } */
  constructor(o) {
    Object.assign(this, o); this.items = []; this.eaten = new Map(); this.t = 0; this.at = -9; this.thrown = []; this.meshes = {}; const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }); m.name = 'food';
    for (const id of KINDS) { const q = this.meshes[id] = new THREE.InstancedMesh(shape('food', id), m, MAX); q.name = 'food-' + id; q.count = 0; q.frustumCulled = false; q.receiveShadow = true; o.scene.add(q); } this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.P = new THREE.Vector3(); this.S = new THREE.Vector3(1.25, 1.25, 1.25); this.U = new THREE.Vector3(0, 1, 0);
  }
  /** What there is to eat round x, z: crumbs by the tables, something on a table now and then, and what falls beside a bin. */
  lay(x, z) {
    const L = this.props.L, T = L.things || {}, out = [], near = (list, f) => { (list || []).forEach((q, i) => { if (Math.abs(q.x - x) < FAR && Math.abs(q.z - z) < FAR) f(q, i); }); }, add = (key, kind, px, py, pz, yaw, table) => { const k = key + kind; if ((this.eaten.get(k) || -1e9) > this.t - AGAIN) return; out.push({ k, kind, x: px, y: py, z: pz, yaw, table }); }, floor = (px, pz) => this.streets.height(px, pz);
    near(T.terrassa, q => { const s = Math.round(q.x * 10) * 31 + Math.round(q.z * 10), rice = district(q.x, q.z) === 'barceloneta', fx = Math.sin(q.yaw), fz = -Math.cos(q.yaw), at = (lx, lz) => [q.x - fz * lx - fx * lz, q.z + fx * lx - fz * lz]; for (let j = 0; j < 5; j++) { const lx = (j - 2) * 1.03; if (hash(s, j) < .5) { const [px, pz] = at(lx + (hash(s, j + 5) - .5) * .8, (hash(s, j + 9) - .5) * 1.9); add('t' + s + j, TERRACE[Math.floor(hash(s, j + 14) * TERRACE.length)], px, floor(px, pz), pz, hash(s, j) * 9); } if (hash(s, j + 21) < .3) { const [px, pz] = at(lx, 0); add('t' + s + 't' + j, rice ? 'paella' : hash(s, j + 25) < .5 ? 'croissant' : 'chips', px, KERB + TABLE, pz, hash(s, j) * 7, true); } } });
    for (const [name, list] of [['p', L.litter_bin], ['k', [0, 1, 2, 3, 4].flatMap(i => T['contenidor_' + i] || [])], ['s', T.bin_side], ['r', T.trade_bin]]) near(list, q => { const s = Math.round(q.x * 10) * 31 + Math.round(q.z * 10); if (hash(s, 1) > (name === 'r' ? .12 : .45)) return; const a = hash(s, 2) * 6.283, px = q.x + Math.cos(a) * 1.1, pz = q.z + Math.sin(a) * 1.1; if (this.streets.surface(px, pz) > 0) add(name + s, hash(s, 3) < .35 ? 'curry' : hash(s, 3) < .7 ? 'chips' : 'crumbs', px, floor(px, pz), pz, a); });
    FEEDERS.forEach(([a, b], i) => { if (Math.hypot(a - x, b - z) < FAR + 20) for (let j = 0; j < 7; j++) { const u = hash(i, j) * 6.283, r = 1.5 + hash(i, j + 9) * 9, px = a + Math.cos(u) * r, pz = b + Math.sin(u) * r; if (this.streets.surface(px, pz) > 0) add('f' + i + j, j % 3 ? 'seeds' : 'crumbs', px, floor(px, pz), pz, u); } });
    this.items = out;
  }
  /** Something lands on the ground and may be eaten for a minute. */
  toss(kind, x, z, y = this.streets.height(x, z)) { this.thrown.push({ k: 'toss' + this.t + x, kind, x, y, z, yaw: x * 7 % 6, till: this.t + 60 }); if (this.thrown.length > 24) this.thrown.shift(); this.at = -9; }
  /** The nearest thing within r of a beak at pos. */
  near(pos, r) { let b = null, bd = r; for (const L of [this.items, this.thrown]) for (const q of L) { const d = Math.hypot(q.x - pos.x, (q.y - pos.y) * .7, q.z - pos.z); if (d < bd) { bd = d; b = q; } } return b; }
  take(q) { this.eaten.set(q.k, this.t); this.items = this.items.filter(o => o !== q); this.thrown = this.thrown.filter(o => o !== q); this.draw(); return LYING[q.kind]; }
  update(dt, x, z) { this.t += dt; const n = this.thrown.length; this.thrown = this.thrown.filter(q => q.till > this.t); if (this.t - this.at < 1.5 && n === this.thrown.length) return; this.at = this.t; for (const [k, t] of this.eaten) if (t < this.t - AGAIN) this.eaten.delete(k); this.lay(x, z); this.draw(); }
  draw() { for (const id of KINDS) this.meshes[id].count = 0; for (const L of [this.thrown, this.items]) for (const q of L) { const m = this.meshes[q.kind]; if (m.count >= MAX) continue; m.setMatrixAt(m.count++, this.M.compose(this.P.set(q.x, q.y, q.z), this.Q.setFromAxisAngle(this.U, q.yaw), this.S)); } for (const id of KINDS) this.meshes[id].instanceMatrix.needsUpdate = true; }
  clear() { this.items = []; this.thrown = []; this.at = -9; this.draw(); }
}
/** The squares where somebody always feeds the pigeons. */
export const FEEDERS = [[41.38705, 2.17005], [41.38425, 2.17590], [41.40020, 2.15765], [41.37595, 2.17760], [41.40310, 2.17330]].map(q => project(...q));
