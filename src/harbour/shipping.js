import * as THREE from 'three';
import { WATER } from '../road/sand.js';
import { rod, merge, cyl, torus } from '../shapes.js';
import { axis } from './ground/batches.js';
import { wash } from './wash.js';
import { catalogue } from './ships/index.js';

const rad = Math.PI / 180;
const hawser = new THREE.MeshStandardMaterial({ roughness: .86, vertexColors: true });

function moorings(p, hull, berth, line) {
  const quay = axis(...line);
  const jetty = berth.quay.startsWith('energia-') && berth.quay !== 'energia-nord';
  const count = Math.ceil(quay.length / (jetty ? 74 : 17));
  const pitch = quay.length / count;
  const offsets = [];
  const a = p.bearing * rad;
  for (let i = 0; i < count; i += jetty ? 1 : 2) {
    const [x, z] = quay.at((i + .5) * pitch, .77);
    offsets.push([(x - p.x) * Math.cos(a) + (z - p.z) * Math.sin(a), (z - p.z) * Math.cos(a) - (x - p.x) * Math.sin(a)]);
  }
  const side = berth.side === 'port' ? -1 : 1;
  const y = .53 - WATER;
  const pieces = [];
  for (const [u, v, w] of hull.cleats) {
    if (u * side < 0) continue;
    const fairlead = [side * (hull.beam / 2 + .05), v - 1.15 + hull.draught - p.draught, Math.max(-.24, Math.min(.38, w / hull.length)) * hull.length];
    pieces.push(cyl(.42, .42, .12, 0x242526, 12, ...fairlead, 0, 0, Math.PI / 2), torus(.42, .09, 0x79736e, ...fairlead, 0, Math.PI / 2));
    for (const k of [1, -1]) {
      const goal = w + k * Math.sign(w) * Math.min(36, hull.length * .15);
      const [x, z] = offsets.reduce((best, q) => Math.abs(q[1] - goal) < Math.abs(best[1] - goal) ? q : best);
      let prev = fairlead;
      for (let i = 1; i <= 8; ++i) {
        const t = i / 8;
        const next = [fairlead[0] + (x - fairlead[0]) * t, fairlead[1] + (y - fairlead[1]) * t - 3.2 * t * (1 - t), fairlead[2] + (z - fairlead[2]) * t];
        pieces.push(rod(prev, next, .068, k > 0 ? 0x997d58 : 0x64594e, .068, 5));
        prev = next;
      }
    }
  }
  return new THREE.Mesh(merge(pieces), hawser);
}

export function* shipping({ scene, layout, placements }) {
  const templates = new Map();
  function model(id, far) {
    const key = id + far;
    const original = templates.get(key);
    if (original) return original.clone();
    const built = catalogue[id].build(far);
    templates.set(key, built);
    return built;
  }
  const vessels = [...placements, { id: 'tug', model: 'tug' }, { id: 'pilot', model: 'pilot' }].map(p => {
    const group = new THREE.Group();
    group.name = 'berth-' + p.id;
    const { hull } = catalogue[p.model].meta;
    const berth = layout.berths.find(b => b.id === p.berth);
    scene.add(group);
    const wake = (!berth || p.id === 'wtc-sud') && wash(group, hull);
    return { p, berth, group, hull, wake };
  });
  for (const item of vessels) {
    const { p, group, hull } = item;
    item.far = model(p.model, true);
    item.far.position.y = hull.draught - (p.draught ?? hull.draught);
    group.add(item.far);
    yield;
  }
  function update({ x, z, camera, departure }) {
    let built = false;
    for (const item of vessels) {
      const { p, group, hull, berth } = item;
      const outbound = p.id === 'wtc-sud';
      const pose = outbound ? departure : berth ? p : departure[p.id];
      group.visible = outbound ? !departure.away : !!berth || departure.escort;
      if (!group.visible) continue;
      group.position.set(pose.x, WATER, pose.z);
      group.rotation.y = -pose.bearing * rad;
      const d = Math.hypot(x - pose.x, z - pose.z, camera.position.y) - hull.length / 2;
      if (hull.length < 50 && d > 1400) { group.visible = false; continue; }
      if (item.wake) item.wake.update(departure);
      const range = Math.min(570, hull.length * 1.5 + 150);
      if (!item.near && !built && d < range + 90) {
        item.near = model(p.model, false);
        item.near.position.y = item.far.position.y;
        group.add(item.near);
        if (berth && hull.length > 50) {
          item.ropes = moorings(p, hull, berth, layout.quays.find(q => q.id === berth.quay).line);
          group.add(item.ropes);
        }
        built = true;
      }
      if (item.near) {
        item.near.visible = d < range + (item.near.visible ? 60 : 0);
        item.far.visible = !item.near.visible;
        if (item.ropes) item.ropes.visible = item.near.visible && (!outbound || departure.elapsed < 0);
      }
    }
  }
  function dispose() {
    for (const { group, ropes, wake } of vessels) {
      if (wake) wake.dispose();
      group.removeFromParent();
      group.traverse(mesh => { if (mesh.isInstancedMesh) mesh.dispose(); });
      ropes?.geometry.dispose();
    }
    for (const model of templates.values()) model.traverse(o => o.geometry?.dispose());
  }
  return { update, dispose };
}
