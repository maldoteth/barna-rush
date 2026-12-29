import * as THREE from 'three';
import { fleet } from './shapes.js';
import { trains } from './rail.js';
import { crossings } from './gates.js';
import { stacks } from './stacks.js';
import { freightSound } from './sound.js';
import { street } from './street.js';
import { embark } from './embark.js';

export function createFreight({ scene, layout, sound, placements = [] }) {
  const group = new THREE.Group();
  group.name = 'Freight';
  scene.add(group);
  const rail = trains(layout), batch = fleet(group), barriers = crossings(layout, rail);
  const yard = stacks(group, layout.slots);
  const roads = street(layout.slots), audio = freightSound(sound);
  const boarding = embark(placements);
  function update({ x, z, seconds, audible, camera }) {
    batch.reset();
    for (const train of rail) train.draw(batch, x, z, seconds);
    barriers.update(batch, x, z, seconds);
    yard(x, z, camera?.position.y ?? 0);
    const motors = roads(batch, x, z, seconds);
    boarding(batch, x, z, seconds);
    batch.flush();
    audio.update(seconds, audible, rail, barriers.gates, motors);
  }
  function dispose() {
    audio.mute();
    const materials = new Set();
    group.traverse(o => {
      if (!o.isMesh) return;
      o.geometry.dispose();
      o.dispose?.();
      if (!o.material.map) materials.add(o.material);
    });
    for (const material of materials) material.dispose();
    group.removeFromParent();
  }
  return { update, dispose, blocks: barriers.blocks, gates: barriers.gates, trains: rail };
}
