// A soft line on the road in the real picture, from just before the wheel to some ninety metres on. It keeps to the lane one should ride in, and leads there from where one is.
import * as THREE from 'three';
import { at } from './ways.js'; import { lies } from '../land.js';
const N = 46, NEAR = 5, STEP = 2;

export class RoadLine {
  constructor(scene, streets) {
    this.s = streets; const g = this.g = new THREE.BufferGeometry(); this.xyz = new Float32Array(N * 9); this.rgba = new Float32Array(N * 12); const I = []; for (let i = 0; i < N - 1; i++) { const a = i * 3; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
    g.setAttribute('position', new THREE.BufferAttribute(this.xyz, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(this.rgba, 4).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I);
    const m = this.mesh = new THREE.Mesh(g, lies(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }))); m.name = 'gps line'; m.frustumCulled = false; m.renderOrder = 6; m.visible = false; scene.add(m); this.x = new Float32Array(N); this.z = new Float32Array(N); this.t = 1; this.c = new THREE.Color(); this.o = {};
  }
  update(dt, way, done, night, color, p) {
    this.t += dt; const m = this.mesh; if (!way || way.len - done < 8) { m.visible = false; return; } if (m.visible && this.t < .05) return; this.t = 0; m.visible = true; const { x, z, o } = this, end = Math.min(N - 1, Math.floor((way.len - done - NEAR) / STEP)); let hint = 0;
    for (let i = 0; i < N; i++) { at(way, Math.min(way.len, done + NEAR + i * STEP), o, hint); hint = o.i; x[i] = o.x - o.dz * o.o; z[i] = o.z + o.dx * o.o; }
    at(way, done, o); let ax = p.x - (o.x - o.dz * o.o), az = p.z - (o.z + o.dx * o.o); if (Math.hypot(ax, az) > 24) ax = az = 0; for (let i = 0; i < 16; i++) { const q = 1 - (NEAR + i * STEP) / 36, f = q * q * (3 - 2 * q); x[i] += ax * f; z[i] += az * f; }
    for (let k = 0; k < 5; k++) for (let i = 1; i < N - 1; i++) { x[i] = (x[i - 1] + x[i] * 2 + x[i + 1]) / 4; z[i] = (z[i - 1] + z[i] * 2 + z[i + 1]) / 4; }
    const c = this.c.set(color), dim = night ? 1.1 : 1.5, P = this.xyz, C = this.rgba; for (let i = 0; i < N; i++) { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1); let dx = x[b] - x[a], dz = z[b] - z[a]; const l = Math.hypot(dx, dz) || 1, w = .2 + i * .004; dx *= w / l; dz *= w / l; const y = this.s.height(x[i], z[i]) + .03, f = i > end ? 0 : Math.min(1, i / 5) * Math.min(1, (N - 1 - i) / 16) * (night ? .5 : .62); for (let k = 0; k < 3; k++) { const v = i * 9 + k * 3, q = i * 12 + k * 4; P[v] = x[i] + (1 - k) * dz; P[v + 1] = y; P[v + 2] = z[i] - (1 - k) * dx; C[q] = c.r * dim; C[q + 1] = c.g * dim; C[q + 2] = c.b * dim; C[q + 3] = k === 1 ? f : f * .35; } }
    this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true;
  }
}
