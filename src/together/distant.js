import * as THREE from 'three';
import { buf, tuck, COVERED } from '../hero/clothes.js';
import { Body, REST } from '../hero/body.js';
import { solve } from '../hero/acts.js';
import { INDEX } from '../hero/rig.js';
import { aloof, H } from '../land.js';
import { single } from '../kit.js';
import { personOf } from './people.js';
import { pose } from './motion.js';
import { FLAGS } from './wire.js';
import { L } from '../light/chunks.js';

const ONE = new THREE.Vector3(1, 1, 1), frame = new THREE.Matrix4(), turn = new THREE.Euler(0, 0, 0, 'YXZ');
const bones = REST.length;
export const MAX = 30;
const lit = Array.from({ length: 256 }, (_, i) => new THREE.Color().setRGB(i / 255, 0, 0, THREE.SRGBColorSpace).r);
const fade = 'fract(52.982 * fract(dot(gl_FragCoord.xy + uTick, vec2(.06711056, .00583715))))';

export function dissolve(material, amount) {
  const prior = material.onBeforeCompile, key = material.customProgramCacheKey();
  const many = amount.value instanceof Float32Array;
  material.customProgramCacheKey = () => 'rider:' + many + key;
  material.onBeforeCompile = function (s, renderer) {
    prior.call(this, s, renderer);
    s.uniforms.uDetail = amount;
    s.uniforms.uTick = L.lTick;
    if (many) s.vertexShader = 'uniform float uDetail[' + amount.value.length + ']; varying float vDetail;\n' + s.vertexShader.replace('void main() {', 'void main() { vDetail = uDetail[gl_InstanceID];');
    const decl = many ? 'varying float vDetail;' : 'uniform float uDetail;';
    s.fragmentShader = 'uniform float uTick;\n' + decl + '\n' + s.fragmentShader.replace('void main() {', 'void main() { if (' + fade + ' >= ' + (many ? 'vDetail' : 'uDetail') + ') discard;');
  };
}

function skin(s) {
  const block = THREE.ShaderChunk.skinbase_vertex.replace(/getBoneMatrix\( skinIndex\.([yzw]) \)/g, 'skinWeight.$1 > 0. ? getBoneMatrix(skinIndex.$1) : mat4(0.)');
  s.vertexShader = s.vertexShader.replace('#include <skinbase_vertex>', block);
}

function unpack(f) {
  const p = new Uint16Array(buf(f.pos)), position = Float32Array.from(p, (v, i) => f.min[i % 3] + v / 65535 * (f.max[i % 3] - f.min[i % 3]));
  const skinIndex = f.si ? new Uint8Array(buf(f.si)) : new Uint8Array(f.v * 4).fill(f.bone);
  const skinWeight = f.sw ? new Uint8Array(buf(f.sw)) : Uint8Array.from(skinIndex, (_, i) => i % 4 ? 0 : 255);
  return { position, normal: new Int8Array(buf(f.nrm)), uv: new Uint16Array(buf(f.uv)), skinIndex, skinWeight, index: new Uint16Array(buf(f.ix)), kind: f.kind && new Uint8Array(buf(f.kind)), tone: f.tone };
}

function part(g, bone, tint) {
  const { position: p, normal: n, color: c } = g.attributes, color = new Float32Array(p.count * 4);
  const normal = new Int8Array(p.count * 3);
  for (let i = 0; i < p.count; i++) for (let k = 0; k < 3; k++) {
    color[i * 4 + k] = (c ? c.getComponent(i, k) : 1) * (tint?.['rgb'[k]] ?? 1);
    normal[i * 3 + k] = Math.round(n.getComponent(i, k) * 127);
  }
  return { position: p.array, normal, color, uv: new Uint16Array(p.count * 2).fill(65000), index: g.index?.array ?? Uint32Array.from({ length: p.count }, (_, i) => i), skinIndex: new Uint8Array(p.count * 4).fill(bone), skinWeight: Uint8Array.from({ length: p.count * 4 }, (_, i) => i % 4 ? 0 : 255) };
}

function suit(f, tint, skin) {
  const color = new Float32Array(f.uv.length * 2);
  for (let j = 0; j < f.uv.length / 2; j++) {
    const cloth = f.kind && f.kind[j] !== 1;
    color.set(f.kind?.[j] === 1 ? skin : tint, 4 * j);
    color[4 * j + 3] = cloth ? 1 : 0;
  }
  return { ...f, color };
}

function modelParts(c) {
  const root = single(c), joints = Object.values(root.J);
  const meshes = root.meshes.map(m => part(m.geometry, bones + joints.indexOf(m.parent), m.material.map ? new THREE.Color(0xc42220) : m.material.color));
  for (const m of root.meshes) m.removeFromParent();
  return { root, joints, meshes };
}

const ATTR = { position: [Float32Array, 3], normal: [Int8Array, 3, true], color: [Float32Array, 4], uv: [Uint16Array, 2, true], skinIndex: [Uint16Array, 4], skinWeight: [Uint8Array, 4, true] };
const size = (list, key) => list.reduce((n, m) => n + m[key].length, 0);

function joints(body, out) {
  for (let j = 0; j < bones; j++) {
    const m = out[j].compose(body.p[j], body.q[j], ONE);
    const e = m.elements, { x, y, z } = REST[j];
    e[12] -= x * e[0] + y * e[4] + z * e[8];
    e[13] -= x * e[1] + y * e[5] + z * e[9];
    e[14] -= x * e[2] + y * e[6] + z * e[10];
  }
  return out;
}

/** A straight stretch can use the same pedal cycle for everyone, sampled at each rider's own crank angle. */
class Cycles {
  constructor() {
    this.body = new Body();
    this.cache = new Map();
    this.scratch = REST.map(() => new THREE.Matrix4());
  }
  sample(mode, n) {
    const key = mode * 32 + n;
    if (!this.cache.has(key)) {
      const t = n * Math.PI / 16;
      solve(this.body, pose({ time: 0, way: 'bike', crank: t, v: mode ? 5 : 0, flags: mode === 2 ? FLAGS.pedal : 0, steer: 0, lean: 0 }));
      this.cache.set(key, joints(this.body, REST.map(() => new THREE.Matrix4())));
    }
    return this.cache.get(key);
  }
  at(r) {
    if (r.near) return joints(r.near.body, this.scratch);
    if (r.way !== 'bike' || r.flags & ~FLAGS.pedal || Math.abs(r.steer) > .08 || Math.abs(r.lean) > .12 || r.time - r.finger < 1 || r.time - r.trick < 1 || r.time - r.bell < .5) {
      solve(this.body, pose(r));
      r.head = this.body.p[INDEX.head].y;
      return joints(this.body, this.scratch);
    }
    const mode = r.flags & FLAGS.pedal ? 2 : Math.abs(r.v) < .35 ? 0 : 1;
    const f = r.crank * 16 / Math.PI, i = Math.floor(f), t = f - i;
    const a = this.sample(mode, i & 31), b = this.sample(mode, (i + 1) & 31);
    for (let j = 0; j < bones; j++) {
      const e = this.scratch[j].elements, x = a[j].elements, y = b[j].elements;
      for (let k = 0; k < 16; k++) e[k] = x[k] + t * (y[k] - x[k]);
    }
    r.head = mode ? 1.72 : 1.67;
    return this.scratch;
  }
}

/** One skinned mesh. Each rider owns a range of vertices and a row of joint matrices. Only a change of clothes or vehicle rewrites those vertices. */
export class Distant {
  constructor(scene, data, bike, wing, map) {
    this.bike = modelParts(bike);
    this.wing = modelParts(wing);
    this.parts = {};
    for (const [k, f] of Object.entries(data)) this.parts[k] = unpack({ ...data[f.base], ...f });
    const row = this.row = bones + Math.max(this.bike.joints.length, this.wing.joints.length);
    const g = new THREE.BufferGeometry(), extra = Math.max(...Object.values(this.parts).map(m => m.position.length / 3));
    const max = k => Math.max(size(this.bike.meshes, k), size(this.wing.meshes, k));
    this.width = Math.ceil(max('position') / 3) + extra * 4 + 128;
    this.indices = max('index') + Math.max(...Object.values(this.parts).map(m => m.index.length)) * 4 + 600;
    for (const [k, [Type, n, norm]] of Object.entries(ATTR)) g.setAttribute(k, new THREE.BufferAttribute(new Type(MAX * this.width * n), n, norm));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(MAX * this.indices), 1));
    const alpha = this.alpha = new Float32Array(MAX * 2);
    const m = aloof(new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: .8, side: THREE.DoubleSide }));
    m.onBeforeCompile = s => {
      skin(s);
      s.uniforms.uCover = { value: alpha };
      s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '').replace('#include <map_fragment>', `vec4 texel = texture2D(map, vMapUv);
        if (vColor.a > .5) diffuseColor.rgb = texel.rgb * mix(vec3(1.), vColor.rgb / .214, clamp((1. - texel.a) * 2.008, 0., 1.));
        else { if (texel.a < .24) discard; diffuseColor.rgb = texel.rgb * vColor.rgb; }`);
      s.vertexShader = 'uniform vec2 uCover[' + MAX + ']; varying vec2 vCover;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCover = uCover[int(skinIndex.x) / ' + row + '];');
      s.uniforms.uTick = L.lTick;
      s.fragmentShader = 'uniform float uTick; varying vec2 vCover;\n' + s.fragmentShader.replace('void main() {', 'void main() { float pattern = ' + fade + '; if (pattern < vCover.x || pattern >= vCover.y) discard;');
    };
    const mesh = this.mesh = new THREE.SkinnedMesh(g, m);
    mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.visible = false;
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
    mesh.customDepthMaterial = aloof(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
    mesh.customDepthMaterial.onBeforeCompile = skin;
    mesh.onBeforeShadow = () => g.setDrawRange(0, this.shadowCount);
    mesh.onAfterShadow = () => g.setDrawRange(0, this.colorCount);
    this.colorCount = this.shadowCount = 0;
    this.palette = Array.from({ length: MAX * row }, () => ({ matrixWorld: new THREE.Matrix4() }));
    mesh.bind(new THREE.Skeleton(this.palette), new THREE.Matrix4());
    scene.add(mesh);
    this.cycles = new Cycles();
    this.slots = Array(MAX).fill(null);
    this.hat = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, 1.65).scale(.121, .122, .147).translate(0, 1.698, .012);
  }
  clothes(r) {
    const L = r.look, P = this.parts, h = P[L.person], { cut, skin } = personOf(L.person);
    const tone = (skin ? new THREE.Color(skin).toArray() : h.tone.map(i => lit[i])).map((v, i) => v / [.6172, .2874, .1812][i]);
    const a = ['top', 'bottom', 'shoes'].map(k => suit(P[L[k][0] + (cut && k !== 'shoes' ? '-m' : '')], new THREE.Color(L[k][1]).toArray(), tone));
    const bottom = a[1], coat = L.top[0] === 'raincoat';
    bottom.position = bottom.position.slice();
    tuck(bottom.position, 0, bottom.position.length / 3, coat);
    if (coat) {
      const keep = [], ix = bottom.index;
      for (let i = 0; i < ix.length; i += 3) {
        const tri = ix.subarray(i, i + 3);
        if (!tri.every(j => bottom.position[j * 3 + 1] > COVERED)) keep.push(...tri);
      }
      bottom.index = keep;
    }
    a.push(suit(h, [1, 1, 1], tone));
    if (L.helmet != null) a.push(part(this.hat, INDEX.head, new THREE.Color(L.helmet)));
    return a;
  }
  bind(r, i) {
    const g = this.mesh.geometry, batch = r.way === 'wing' ? this.wing.meshes : this.clothes(r);
    if (r.way === 'bike') batch.push(...this.bike.meshes);
    const start = i * this.width, indices = new Uint32Array(size(batch, 'index'));
    let at = start, j = 0;
    for (const f of batch) {
      for (const k in ATTR) {
        const a = g.attributes[k], offset = at * a.itemSize;
        if (k === 'skinIndex') for (let n = 0; n < f[k].length; n++) a.array[offset + n] = i * this.row + f[k][n];
        else a.array.set(f[k], offset);
      }
      for (const v of f.index) indices[j++] = at + v;
      at += f.position.length / 3;
    }
    for (const a of Object.values(g.attributes)) { a.addUpdateRange(start * a.itemSize, (at - start) * a.itemSize); a.needsUpdate = true; }
    this.slots[i] = { r, look: r.look, way: r.way, indices, far: r.far };
  }
  draw(r, i) {
    const first = i * this.row, vehicle = this[r.way];
    const y = r.y + H(r.x, r.z);
    const mat = frame.makeRotationFromEuler(turn.set(r.pitch, -r.yaw, -r.lean)).setPosition(r.x, y, r.z);
    if (vehicle) {
      const { root, joints } = vehicle;
      root.position.set(r.x, y, r.z); root.rotation.copy(turn);
      root.tick(r.time, r); root.updateMatrixWorld();
      for (let j = 0; j < joints.length; j++) this.palette[first + bones + j].matrixWorld.copy(joints[j].matrixWorld);
    }
    if (r.way === 'wing') return;
    const matrices = this.cycles.at(r);
    for (let j = 0; j < bones; j++) this.palette[first + j].matrixWorld.multiplyMatrices(mat, matrices[j]);
  }
  update(list) {
    let changed = false;
    for (let i = 0; i < MAX; i++) {
      const slot = this.slots[i];
      if (slot && !list.includes(slot.r)) { this.slots[i] = null; slot.r.slot = null; changed = true; }
    }
    for (const r of list) {
      const i = r.slot ??= this.slots.indexOf(null), slot = this.slots[i];
      if (!slot || slot.look !== r.look || slot.way !== r.way) { this.bind(r, i); changed = true; }
      else if (slot.far !== r.far) { slot.far = r.far; changed = true; }
      this.alpha[i * 2] = r.detail * r.alpha;
      this.alpha[i * 2 + 1] = r.alpha;
      this.draw(r, i);
    }
    if (changed) {
      const g = this.mesh.geometry; let n = 0;
      for (const far of [true, false]) {
        for (const s of this.slots) if (s && s.far === far) { g.index.array.set(s.indices, n); n += s.indices.length; }
        if (far) this.colorCount = n;
      }
      this.shadowCount = n;
      g.setDrawRange(0, this.colorCount); this.mesh.visible = n > 0;
      if (n) { g.index.addUpdateRange(0, n); g.index.needsUpdate = true; }
    }
  }
}
