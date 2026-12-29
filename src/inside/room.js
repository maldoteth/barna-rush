// The inside of the Sagrada Família as it is walked through: unpacks public/data/inside/room.bin, which tools/inside/bake.mjs builds, and sets every piece at its places.
// Own frame, that of src/models/sagrada_familia.js: +x to the Glory front, -z Nativity, +z Passion, 0,0 under the tower of Jesus, y 0 the floor; metres.
import * as THREE from 'three'; import { stone } from './stone.js';
const breath = () => new Promise(r => setTimeout(r));

async function unpack(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ': ' + r.status); const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), h = new Uint32Array(b, 4, 1)[0]; return { b, at: 8 + h, head: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, h))) };
}
/** One piece out of pack() in tools/sagrada_mesh.mjs. */
function shape({ b, at }, p) {
  const n = p.n, q = new Uint16Array(b, at + p.at[0], n * 3), P = new Float32Array(n * 3), D = [0, 1, 2].map(i => (p.hi[i] - p.lo[i]) / 65535); for (let c = 0; c < 3; c++) for (let i = 0, v = 0; i < n; i++) { v = v + q[c * n + i] & 65535; P[i * 3 + c] = p.lo[c] + v * D[c]; }
  const d = new Uint16Array(b, at + p.at[3], p.i), e = p.big ? new Uint8Array(b, at + p.at[4], p.i) : null, I = p.big ? new Uint32Array(p.i) : new Uint16Array(p.i); for (let i = 0, top = 0; i < p.i; i++) { const v = top - (e ? d[i] + 65536 * e[i] : d[i]); I[i] = v; if (v === top) top++; }
  const g = new THREE.BufferGeometry(), mix = new THREE.InterleavedBuffer(new Uint8Array(b, at + p.at[2], n * 8), 8); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, at + p.at[1], n * 4), 4, true)); g.setAttribute('color', new THREE.InterleavedBufferAttribute(mix, 3, 0, true)); g.setAttribute('aS', new THREE.InterleavedBufferAttribute(mix, 4, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1));
  g.boundingBox = new THREE.Box3(new THREE.Vector3(...p.lo), new THREE.Vector3(...p.hi)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g;
}

/** The room. group fills up while `ready` runs, in slices of a few milliseconds; plan is there when `ready` is done. */
export function room({ data = './data/inside/' } = {}) {
  const group = new THREE.Group(), out = { group, plan: null, material: stone(), meshes: {} }; group.name = 'sagrada-inside';
  out.ready = (async () => {
    const [plan, file] = await Promise.all([fetch(data + 'plan.json').then(r => r.json()), unpack(data + 'room.bin')]); out.plan = plan; const M = new THREE.Matrix4();
    for (const p of file.head) {
      const g = shape(file, p), at = plan.places[p.name], one = at.length === 1, m = one ? new THREE.Mesh(g, out.material) : new THREE.InstancedMesh(g, out.material, at.length); m.name = p.name; m.castShadow = m.receiveShadow = !/^(sky|lamps|lights|sign)-/.test(p.name);
      if (one) { m.position.set(...at[0]); m.rotation.y = at[0][3]; } else { at.forEach(([x, y, z, a], i) => m.setMatrixAt(i, M.makeRotationY(a).setPosition(x, y, z))); m.computeBoundingSphere(); m.computeBoundingBox(); }
      m.updateMatrix(); m.matrixAutoUpdate = false; group.add(m); out.meshes[p.name] = m; await breath();
    } return out;
  })(); return out;
}
