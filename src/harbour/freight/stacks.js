import { Matrix4, Vector3 } from 'three';
import { createContainers, containerBatch, containerColor, sizes } from '../containers.js';
import { H } from '../../land.js';

const reserved = new Set(['sud-148-165', 'prat-55-280']);

export function local(q, across, along) {
  const b = q.bearing * Math.PI / 180;
  return { x: q.x + across * Math.cos(b) - along * Math.sin(b), z: q.z + across * Math.sin(b) + along * Math.cos(b) };
}

function fill(slots) {
  const boxes = createContainers();
  for (const q of slots) {
    let state = Math.round(q.x * 17 + q.z * 31);
    const roll = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (let bay = 0; bay < q.bays - Number(reserved.has(q.id)); bay++) {
      const level = Math.floor(roll() * (q.tiers + 1));
      const cold = q.id.startsWith('sud-148-') && q.z > 4190;
      const type = cold || roll() < .095 ? 'reefer' : roll() < .35 ? 'hc' : '40';
      const seed = state;
      for (let row = 0; row < q.rows; row++) {
        const tiers = Math.min(q.tiers, level + Math.round(roll() * 3 - 1));
        if (tiers <= 0) continue;
        const { x, z } = local(q, (row - (q.rows - 1) / 2) * 2.64, (bay - (q.bays - 1) / 2) * 12.5);
        const base = z > 7620 ? 0 : H(x, z);
        for (let j = 0; j < tiers; j++) boxes.add(type, x, base + j * sizes[type][1], z, q.bearing, roll() < .42 ? seed : state);
      }
    }
  }
  return boxes.build();
}

function distantStacks(slots) {
  const mesh = containerBatch('40', slots.reduce((n, q) => n + q.bays, 0));
  const matrix = new Matrix4(), scale = new Vector3();
  mesh.castShadow = false;
  mesh.count = 0;
  for (const q of slots) {
    const seed = Math.round(q.x * 17 + q.z * 31);
    for (let bay = 0; bay < q.bays; bay++) {
      const { x, z } = local(q, 0, (bay - (q.bays - 1) / 2) * 12.5);
      const tiers = 1 + Math.abs((seed + bay * 71) % q.tiers);
      matrix.makeRotationY(-q.bearing * Math.PI / 180).scale(scale.set(q.rows * 1.06, tiers, 1));
      matrix.setPosition(x, (z > 7620 ? 0 : H(x, z)) + tiers * sizes['40'][1] / 2, z);
      mesh.setMatrixAt(mesh.count, matrix);
      mesh.setColorAt(mesh.count++, containerColor(q.id.startsWith('sud-148-') && q.z > 4190 ? 'reefer' : '40', seed + bay));
    }
  }
  return mesh;
}

export function stacks(group, slots) {
  const areas = new Map();
  for (const q of slots) {
    const id = Math.floor(q.x / 275) + ':' + Math.floor(q.z / 275);
    if (!areas.has(id)) areas.set(id, { slots: [], x: q.x, z: q.z });
    areas.get(id).slots.push(q);
  }
  return (x, z, altitude) => {
    for (const cell of areas.values()) {
      const distance = (x - cell.x) ** 2 + (z - cell.z) ** 2;
      const show = distance + altitude ** 2 < 1850 ** 2;
      const distant = !show && (altitude > 900 || distance < 4250 ** 2);
      if (distant && !cell.far) {
        cell.far = distantStacks(cell.slots);
        group.add(cell.far);
      }
      if (cell.far) cell.far.visible = distant;
      if (show && !cell.batch) {
        cell.batch = fill(cell.slots);
        group.add(cell.batch);
      }
      if (cell.batch) cell.batch.visible = show;
    }
  };
}
