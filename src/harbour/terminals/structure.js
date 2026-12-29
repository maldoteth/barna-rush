import * as THREE from 'three';
import { box, cyl, merge, paint } from '../../shapes.js';

export const rad = Math.PI / 180;
export const white = 0xe7e6dc, steel = 0x808c90, graphite = 0x34444a, glass = 0x416172, concrete = 0xbeb9ad;
export const sides = [-1, 1];

export function frame(x, z, bearing) {
  const c = Math.cos(bearing * rad), s = Math.sin(bearing * rad);
  return (u, v) => [x + c * u - s * v, z + s * u + c * v];
}

export function group(parent, x = 0, z = 0, bearing = 0, y = 0) {
  const g = new THREE.Group();
  g.rotation.y = -bearing * rad;
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

export function structure(parent, materials) {
  const sets = { body: [], detail: [], light: [] };
  let parts = sets.body;
  const add = g => parts.push(g);
  function beam(a, b, w, h, color) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const len = Math.hypot(dx, dy, dz);
    const shape = box(len, h, w, color);
    shape.rotateZ(Math.atan2(dy, Math.hypot(dx, dz))).rotateY(-Math.atan2(dz, dx));
    add(shape.translate(a[0] + dx / 2, a[1] + dy / 2, a[2] + dz / 2));
  }
  function quad(a, b, c, d, color) {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...c, ...d, ...a], 3));
    geom.computeVertexNormals();
    add(paint(geom, color));
  }
  function layer(k, draw) {
    const old = parts;
    parts = sets[k];
    draw();
    parts = old;
  }
  function finish() {
    for (const [k, list] of Object.entries(sets)) {
      if (!list.length) continue;
      const mesh = new THREE.Mesh(merge(list), k === 'light' ? materials.light : materials.body);
      mesh.castShadow = k === 'body';
      mesh.receiveShadow = k !== 'light';
      mesh.name = k;
      parent.add(mesh);
      list.length = 0;
    }
  }
  return { beam, quad, finish, add, box: (...args) => add(box(...args)), cyl: (...args) => add(cyl(...args)),
    detail: draw => layer('detail', draw), light: draw => layer('light', draw) };
}
