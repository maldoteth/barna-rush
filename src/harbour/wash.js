import * as THREE from 'three';
import { hash } from '../data.js';

export function wash(group, { length, beam }) {
  const vertices = [];
  for (const sign of [-1, 1]) for (let i = 0; i < 180; i++) {
    const propeller = i < 85;
    const t = hash(i, 12), width = beam * (.005 + .022 * hash(i, 8)) * (1 - .7 * t);
    const x = beam * sign * (propeller ? (.2 + .75 * t) * hash(i, 77) : .49 + t * (.3 + hash(i, 3) * .28));
    const z = length * (propeller ? .46 + .5 * t : -.3 + 1.18 * t);
    const streak = (.027 + .06 * hash(i, 2)) * length;
    vertices.push(x - width, .08, z, x + width, .08, z, x + sign * .15 * streak, .08, z + streak);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  const material = new THREE.MeshBasicMaterial({ color: 0xc3e1dc, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const foam = new THREE.Mesh(geometry, material);
  group.add(foam);
  function update({ elapsed }) {
    foam.visible = elapsed > 80;
    if (!foam.visible) return;
    material.opacity = .46 * Math.min(1, (elapsed - 80) / 120);
    foam.scale.z = 1 + .016 * Math.sin(elapsed * 2);
  }
  return { update, dispose() { geometry.dispose(); material.dispose(); } };
}
