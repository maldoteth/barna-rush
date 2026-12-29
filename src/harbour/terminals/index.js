import * as THREE from 'three';
import { aloof } from '../../land.js';
import { buildBridge } from './bridge.js';
import { buildWTC } from './wtc.js';
import { group } from './structure.js';
import { buildCruise } from './cruise.js';
import { wtcGate } from './boarding.js';
import { buildFerries } from './ferries.js';
import { buildCranes } from './cranes.js';
import { buildGantries } from './gantries.js';
import { buildIndustry } from './industry.js';

export function* createTerminals({ scene, layout, placements = [] }) {
  const root = group(scene);
  root.name = 'Terminals';
  const materials = {
    body: aloof(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .74, side: THREE.DoubleSide })),
    light: aloof(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })),
    signal: aloof(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })),
  };
  const moveBridge = buildBridge(root, materials);
  yield;
  buildWTC(root, materials);
  const moveGate = wtcGate(root, materials, placements.some(p => p.berth === 'wtc-sud'));
  yield;
  yield* buildCruise(root, materials, placements);
  buildFerries(root, materials, placements);
  yield;
  yield* buildIndustry(root, materials);
  const moves = yield* buildCranes(root, materials, layout, placements);
  moves.push(...buildGantries(root, materials, layout));
  yield;
  const ranges = [];
  root.updateMatrixWorld(true);
  root.traverse(mesh => {
    if (mesh.name === 'yard-gantry' || mesh.name === 'quay-crane') {
      const limit = mesh.name === 'yard-gantry' ? 1650 : 4150;
      ranges.push({ mesh, center: new THREE.Vector3().setFromMatrixPosition(mesh.matrixWorld), limit: limit ** 2 });
      return;
    }
    if (!mesh.isMesh || (mesh.name !== 'detail' && mesh.name !== 'light')) return;
    if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
    const { center, radius } = mesh.geometry.boundingSphere.clone().applyMatrix4(mesh.matrixWorld);
    ranges.push({ mesh, center, limit: (radius + (mesh.name === 'light' ? 1550 : 460)) ** 2 });
  });
  function update({ x, z, seconds = 0, night = 0, bridge = 0, departure, camera }) {
    for (const move of moves) move(seconds);
    moveBridge(bridge);
    moveGate(departure);
    materials.light.color.setRGB(.095 + night * 3.2, .18 + night * 2.85, .4 + night * 2.4);
    const altitude = camera?.position.y ?? 0;
    for (const { mesh, center, limit } of ranges) {
      const distance = (x - center.x) ** 2 + (z - center.z) ** 2 + altitude ** 2;
      mesh.visible = distance < limit || (altitude > 900 && mesh.name === 'quay-crane') || (night > .3 && mesh.name === 'light' && distance < 3000 ** 2);
    }
  }
  function dispose() {
    root.removeFromParent();
    const geometries = new Set();
    root.traverse(o => {
      if (o.geometry) geometries.add(o.geometry);
      if (o.isInstancedMesh) o.dispose();
    });
    for (const geometry of geometries) geometry.dispose();
    materials.body.dispose();
    materials.light.dispose();
    materials.signal.dispose();
  }
  return { update, dispose };
}
