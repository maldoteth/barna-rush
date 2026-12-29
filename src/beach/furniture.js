import * as THREE from 'three';
import * as kit from '../kit.js';
import { model } from '../world.js';
import { totem } from '../models/platja_retol.js';
import { SIGHT } from './sight.js';

const reach = {
  torre: 184,
  guingueta: 185,
  retol: 120,
  volei: 115,
  parasol: 125,
  ombrella: 105,
  dutxa: 95,
  passera: 90,
  gandula: 80,
  papereres: 80,
  corda: 90,
  boia: 175,
  tovallola: 61,
  tovallola_llisa: 61,
  pareo: 61,
  motxilla: 36,
  coses: 30,
  algues: 35,
};
const detail = { torre: 24, guingueta: 25, retol: 21, volei: 14, algues: 5, tovallola: 6, tovallola_llisa: 6, pareo: 6 };
const color = new THREE.Color();
const transform = new THREE.Matrix4();

/** Each batch shares a material. Reuse its instance slots even when an object changes detail level. */
class Batch {
  constructor(scene, parts) {
    const n = parts.reduce((sum, p) => sum + p.geo.attributes.position.count, 0);
    const m = (this.mesh = new THREE.BatchedMesh(SIGHT.pieces, n, 0, parts[0].mat));
    m.name = 'Beach ' + parts[0].slot;
    m.frustumCulled = m.sortObjects = m.perObjectFrustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    m.visible = false;
    scene.add(m);
    this.count = 0;
    for (const p of parts) {
      p.batch = this;
      p.id = m.addGeometry(p.geo);
    }
  }
  put(part, matrix, tint) {
    const m = this.mesh,
      i = this.count++;
    if (i === m.instanceCount) m.addInstance(part.id);
    else {
      m.setVisibleAt(i, true);
      if (m.getGeometryIdAt(i) !== part.id) m.setGeometryIdAt(i, part.id);
    }
    m.setMatrixAt(i, matrix);
    if (part.slot === 'canvas') m.setColorAt(i, color.setHex(tint ?? 0xffffff));
  }
  finish() {
    const m = this.mesh;
    m.visible = this.count > 0;
    for (let i = this.count; i < this.previous; i++) m.setVisibleAt(i, false);
    this.previous = this.count;
    this.count = 0;
  }
}

export class Furniture {
  constructor(scene) {
    this.scene = scene;
    this.batches = [];
    this.models = {};
    this.labels = new Map();
    this.signs = new Map();
  }
  async load() {
    const groups = new Map();
    for (const name in reach) {
      const levels = (this.models[name] = []);
      for (const lod of [0, 1]) {
        const { list } = await model('platja_' + name, lod);
        const parts = [],
          labels = [];
        let triangles = 0;
        for (const { slot, geo, mat } of list) {
          if (slot === 'extra') {
            if (name !== 'retol') labels.push({ geo, mat });
            continue;
          }
          const part = { slot, geo: geo.index ? geo.toNonIndexed() : geo, mat };
          if (!groups.has(mat)) groups.set(mat, []);
          groups.get(mat).push(part);
          parts.push(part);
          triangles += part.geo.attributes.position.count / 3;
        }
        levels.push({ parts, labels, triangles });
      }
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    for (const parts of groups.values()) this.batches.push(new Batch(this.scene, parts));
    return this;
  }
  label({ geo, mat }, matrix) {
    let m = this.labels.get(geo);
    if (!m) {
      m = new THREE.InstancedMesh(geo, mat, 6);
      m.name = 'Beach lettering';
      m.frustumCulled = false;
      m.count = 0;
      this.scene.add(m);
      this.labels.set(geo, m);
    }
    if (m.count < 6) m.setMatrixAt(m.count++, matrix);
  }
  draw(list) {
    for (const m of this.labels.values()) m.count = 0;
    let budget = SIGHT.triangles;
    for (const q of list) {
      const { name, x, y, z, yaw, d } = q;
      if (d > reach[name] * SIGHT.reach) continue;
      const [near, far] = this.models[name];
      const shape = d < (detail[name] ?? 10) && near.triangles < budget * 0.65 ? near : far;
      if (shape.triangles > budget) continue;
      budget -= shape.triangles;
      const c = Math.cos(yaw),
        s = Math.sin(yaw),
        dx = q.dx || 0,
        dz = q.dz || 0;
      transform.set(c, 0, -s, x, dx * c + dz * s, 1, dz * c - dx * s, y, s, 0, c, z, 0, 0, 0, 1);
      for (const part of shape.parts) part.batch.put(part, transform, q.tint);
      if (d > 40) continue;
      if (name === 'retol') {
        const key = q.sign.join(' ') + q.number;
        if (!this.signs.has(key)) this.signs.set(key, totem(kit, 1, q.sign, q.number, key).extra);
        for (const label of this.signs.get(key)) this.label(label, transform);
      } else for (const label of shape.labels) this.label(label, transform);
    }
    this.triangles = SIGHT.triangles - budget;
    for (const b of this.batches) b.finish();
    for (const m of this.labels.values()) {
      m.visible = m.count > 0;
      if (m.visible) m.instanceMatrix.needsUpdate = true;
    }
  }
}
