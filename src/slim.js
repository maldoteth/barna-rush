import * as THREE from 'three';
import { FINISH, uber } from './kit.js';

// ---- smaller vertices, because hundreds of models stay in memory
export function slim(g) {
  if (g.userData.slim) return g; g.userData.slim = true; const n = g.attributes.normal, c = g.attributes.color;
  if (n?.array instanceof Float32Array) { const a = new Int8Array(n.count * 4); for (let i = 0; i < n.count; i++) for (let k = 0; k < 3; k++) a[i * 4 + k] = Math.round(n.array[i * 3 + k] * 127); g.setAttribute('normal', new THREE.BufferAttribute(a, 4, true)); }
  if (c?.array instanceof Float32Array) { const a = new Uint16Array(c.count * 4); for (let i = 0; i < c.count; i++) { for (let k = 0; k < 3; k++) a[i * 4 + k] = Math.min(65535, Math.max(0, Math.round(c.array[i * 3 + k] * 65535))); a[i * 4 + 3] = 65535; } g.setAttribute('color', new THREE.BufferAttribute(a, 4, true)); }
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'aM', 'aGap'].includes(k)) g.deleteAttribute(k); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
export function pack(c) { // merge what can be merged, joint by joint
  const by = new Map(), out = []; for (const p of c.list) { if (!FINISH[p.slot]) { if (p.slot !== 'extra') slim(p.geo); out.push(p); continue; } if (!by.has(p.joint)) by.set(p.joint, []); by.get(p.joint).push(p); }
  for (const [joint, L] of by) { let n = 0; for (const p of L) n += p.geo.attributes.position.count; const P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint16Array(n * 4), A = new Uint8Array(n * 4); let o = 0; for (const p of L) { const g = p.geo, m = g.attributes.position.count, f = FINISH[p.slot], q = g.attributes.normal, k = g.attributes.color; P.set(g.attributes.position.array.subarray(0, m * 3), o * 3); for (let i = 0; i < m; i++) { const j = (o + i) * 4; N[j] = q.getX(i) * 127; N[j + 1] = q.getY(i) * 127; N[j + 2] = q.getZ(i) * 127; C[j] = Math.min(1, k.getX(i)) * 65535; C[j + 1] = Math.min(1, k.getY(i)) * 65535; C[j + 2] = Math.min(1, k.getZ(i)) * 65535; C[j + 3] = 65535; A[j] = f[0] * 255; A[j + 1] = f[1] * 255; A[j + 2] = (f[2] || 0) * 255; A[j + 3] = Math.round((f[3] || 0) * 255); } o += m; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aM', new THREE.BufferAttribute(A, 4, true)); out.push({ joint, slot: 'uber', geo: slim(g), mat: uber() }); }
  return { ...c, list: out };
}
