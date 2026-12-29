import * as THREE from 'three';
import { containerBatch, containerColor, sizes } from '../containers.js';
import { FINISH, uber } from '../../kit.js';
import { Ink } from '../../transit/stock/ink.js';
import { aloof } from '../../land.js';

export const sides = [-1, 1];
export const black = 0x232527, rubber = 0x191b1d, glass = 0x273b47, iron = 0x48494a, alloy = 0xadb3b1;

/** What the named colours are made of, and how rough that is. */
const MADE = new Map([[rubber, ['rubber', .8]], [glass, ['glass', .06]], [iron, ['metal', .6]], [alloy, ['metal', .4]], [black, ['paint', .55]]]);

/** Shapes of the freight trains, in the layout that uber() of src/kit.js draws. */
export class Body extends Ink {
  /** rest: the slot of every colour that MADE does not name. */
  rest = 'paint';
  constructor(far) { super(); this.far = far; }
  set(o) {
    const rest = this.rest ?? 'paint', [slot, ro] = MADE.get(o.c) ?? [rest, rest === 'paint' ? .42 : FINISH[rest][0]], [, me, , kind] = FINISH[slot];
    super.set({ ...o, ro, me });
    this.S[3] = Math.round(kind * 255);
    return this;
  }
  slab(c, x, y, z, w, h, l) {
    this.set({ c }).box(x - w / 2, y - h / 2, z - l / 2, x + w / 2, y + h / 2, z + l / 2);
  }
  rod(c, r, ...points) { this.set({ c }).bar(points, r, 5); }
  disc(c, axis, x, y, z, r, l, n = 12) {
    this.set({ c }).turn([[0, -l / 2], [r, -l / 2], [r, l / 2], [0, l / 2]], [x, y, z], axis, n);
  }
  shell(c, y0, w0, l0, y1, w1, l1, z = 0) {
    const p = (y, w, l) => [[-w, y, z + l], [w, y, z + l], [w, y, z - l], [-w, y, z - l]];
    const a = p(y0, w0, l0), b = p(y1, w1, l1);
    this.set({ c }).quad(...b).quad(...a.slice().reverse());
    for (let i = 0; i < 4; i++) this.quad(a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]);
  }
  geometry() {
    const g = super.geometry();
    const colors = new Uint8Array(this.m * 3);
    for (let i = 0; i < this.m; i++) for (let j = 0; j < 3; j++) colors[i * 3 + j] = Math.round(this.c[4 * i + j] ** 2 / 255);
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3, true));
    g.setAttribute('aM', g.attributes.aS);
    for (const a of ['aK', 'aC', 'aS']) g.deleteAttribute(a);
    return g;
  }
}

export function fleet(group) {
  const finish = uber(), material = aloof(finish.clone());
  material.onBeforeCompile = finish.onBeforeCompile;
  material.customProgramCacheKey = finish.customProgramCacheKey;
  const batches = new Map(), pose = new THREE.Matrix4();
  const local = new THREE.Matrix4();
  function lamp(x, y, z, red) {
    const id = red ? 'marker' : 'headlamp';
    let mesh = batches.get(id);
    if (!mesh) {
      const lens = aloof(new THREE.MeshBasicMaterial({ color: red ? 0xff2911 : 0xffefbf, toneMapped: false }));
      mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.119, 8, 5), lens, 160);
      mesh.count = 0;
      mesh.name = id;
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      group.add(mesh);
      batches.set(id, mesh);
    }
    mesh.setMatrixAt(mesh.count++, local.makeTranslation(x, y, z).premultiply(pose));
  }
  function load(type, seed, deck, z) {
    let mesh = batches.get(type);
    if (!mesh) {
      mesh = containerBatch(type, 512);
      mesh.name = type;
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      group.add(mesh);
      batches.set(type, mesh);
    }
    mesh.setMatrixAt(mesh.count, local.makeTranslation(0, deck + sizes[type][1] / 2, z).premultiply(pose));
    mesh.setColorAt(mesh.count++, containerColor(type, seed));
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  }
  function place(id, capacity, draw, x, y, z, yaw, far = false, bank = 0, pitch = 0) {
    const key = far ? id + ':far' : String(id);
    let mesh = batches.get(key);
    if (!mesh) {
      const shape = new Body(far);
      draw(shape);
      mesh = new THREE.InstancedMesh(shape.geometry(), material, capacity);
      mesh.name = key;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      mesh.castShadow = !far;
      mesh.count = 0;
      group.add(mesh);
      batches.set(key, mesh);
    }
    pose.makeRotationY(yaw);
    if (bank) pose.multiply(local.makeRotationZ(bank));
    if (pitch) pose.multiply(local.makeRotationX(pitch));
    mesh.setMatrixAt(mesh.count++, pose.setPosition(x, y, z));
  }
  function reset() { for (const m of batches.values()) m.count = 0; }
  function flush() {
    for (const m of batches.values()) {
      m.visible = m.count > 0;
      if (!m.visible) continue;
      m.instanceMatrix.clearUpdateRanges();
      m.instanceMatrix.addUpdateRange(0, 16 * m.count);
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
  return { place, load, lamp, reset, flush };
}
