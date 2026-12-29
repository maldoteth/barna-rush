// Loose feathers: a puff when it brushes a wall, a cloud when it flies into one. They sink slowly, rocking from side to side.
import * as THREE from 'three';
import { hash } from '../data.js';
import { sheet } from '../art/library.js';
import { SHEETS } from '../art/manifest.js';
import { on } from './bird.js';
const MAX = 60, KINDS = SHEETS.feathers.cols, WIDE = .5;
/** One feather of length 1, tip to -z, a little hollow along its shaft. `aKind` says which picture of the sheet each copy wears. */
function feather() {
  const g = new THREE.PlaneGeometry(WIDE, 1, 2, 4), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, x * x * .9 - y * y * .22); uv.setX(i, ((uv.getX(i) - .5) * WIDE + .5) / KINDS); }
  g.computeVertexNormals(); g.rotateX(-Math.PI / 2); g.setAttribute('aKind', new THREE.InstancedBufferAttribute(Float32Array.from({ length: MAX }, (_, i) => i % KINDS / KINDS), 1)); return g;
}
function plumage() {
  const m = new THREE.MeshStandardMaterial({ map: sheet('feathers'), alphaTest: .35, roughness: .9, side: THREE.DoubleSide }); m.name = 'pigeon-down';
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aKind;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.x += aKind;'); }; m.customProgramCacheKey = () => 'pigeon-down'; return m;
}
export class Down {
  constructor(scene, world) {
    this.w = world; this.L = []; this.k = 0; const m = this.m = new THREE.InstancedMesh(feather(), plumage(), MAX); m.count = 0; m.visible = false; m.frustumCulled = false; m.userData.keep = true; m.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(m); this.o = new THREE.Object3D(); this.c = new THREE.Color(); on('feathers', e => this.puff(e));
  }
  puff({ x, y, z, n = 3 }) { for (let i = 0; i < n; i++) { const h = j => hash(this.k, j) - .5; this.k++; if (this.L.length >= MAX) this.L.shift(); this.L.push({ x: x + h(1) * .2, y: y + h(2) * .2, z: z + h(3) * .2, vx: h(4) * 3, vy: h(5) * 2 + 1, vz: h(6) * 3, a: h(7) * 6, p: h(8) * 6, s: .035 + (h(9) + .5) * .05, g: .45 + (h(10) + .5) * .5, t: 0 }); } }
  update(dt) {
    const m = this.m, L = this.L; if (!L.length) { if (m.visible) m.visible = false; return; } for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; q.t += dt; const k = Math.exp(-2.6 * dt), r = Math.sin(q.t * 3.1 + q.p); q.vx = q.vx * k + Math.cos(q.a) * r * .9 * dt; q.vz = q.vz * k + Math.sin(q.a) * r * .9 * dt; q.vy = q.vy * k - q.g * 2.6 * (1 - .4 * Math.abs(r)) * dt; if ((q.f -= dt) < 0 || q.f === undefined) { q.f = .4; q.floor = this.w.floor(q.x, q.y + .05, q.z).y; } if (q.y > q.floor + .01) { q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += dt * .8; } if (q.t > 9) L.splice(i, 1); }
    L.forEach((q, i) => { const o = this.o, r = Math.sin(q.t * 3.1 + q.p), up = q.y > q.floor + .01 ? 1 : .1; o.position.set(q.x, q.y, q.z); o.rotation.set(r * .8 * up, q.a, r * .5 * up); o.scale.setScalar(q.s * Math.min(1, (9 - q.t) * 2)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const g = .55 + .4 * hash(i, 5); m.setColorAt(i, this.c.setRGB(g, g * 1.01, g * 1.04)); }); m.count = L.length; m.visible = true; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}
