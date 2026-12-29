import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { hash } from '../../data.js';
import { FINISH, paint, uber } from '../../kit.js';
import { MOUNDS } from './plan.js';

const line = pts => {
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const length = at.at(-1);
  return {
    length,
    of(t) {
      const s = t * length;
      let i = 1;
      while (i < pts.length - 1 && at[i] < s) i++;
      const f = (s - at[i - 1]) / (at[i] - at[i - 1] || 1);
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
    },
  };
};

/** Every block of every mound: kind, place, size and how it lies. They go two rows beyond the water's edge, so that they stand in the sea. */
function* blocks() {
  for (const [m, mound] of MOUNDS.entries()) {
    const crest = line(mound.crest),
      outer = line(mound.outer),
      { size } = mound,
      widest = Math.max(...[0, 0.25, 0.5, 0.75, 1].map(t => Math.hypot(crest.of(t)[0] - outer.of(t)[0], crest.of(t)[1] - outer.of(t)[1]))),
      rows = Math.max(2, Math.round(widest / (size * 0.9))),
      columns = Math.max(1, Math.round(Math.max(crest.length, outer.length) / (size * 0.96)));
    for (let i = 0; i < columns; i++) {
      const s = (i + 0.5) / columns,
        a = crest.of(s),
        b = outer.of(s),
        rise = mound.ramp ? Math.min(1, 0.25 + (s * crest.length) / mound.ramp) : 1;
      for (let j = 0; j < rows + 2; j++) {
        const key = m * 7919 + i * 61 + j,
          r = k => hash(key, k),
          t = (j + 0.5) / rows,
          x = a[0] + (b[0] - a[0]) * t + (r(1) - 0.5) * size * 0.55,
          z = a[1] + (b[1] - a[1]) * t + (r(2) - 0.5) * size * 0.55,
          top = mound.y[0] * rise,
          y = t <= 1 ? top + (mound.y[1] - top) * t : mound.y[1] - (j + 0.5 - rows) * size * 0.62;
        yield { kind: mound.kind, x, z, y: y + (r(3) - 0.4) * size * 0.62, size: size * (mound.kind === 'cube' ? 0.94 + 0.12 * r(4) : 0.6 + 0.8 * r(4)), turn: [(r(5) - 0.5) * 0.9, r(6) * 6.283, (r(7) - 0.5) * 0.9], shade: r(8), wet: y < -0.6 };
      }
    }
  }
}

const shapeOf = points => {
  const g = paint(new ConvexGeometry(points), 0xffffff),
    n = g.attributes.position.count,
    f = FINISH.plain,
    m = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) m.set([f[0] * 255, f[1] * 255, (f[2] || 0) * 255, Math.round((f[3] || 0) * 255)], i * 4);
  g.setAttribute('aM', new THREE.BufferAttribute(m, 4, true));
  g.deleteAttribute('uv');
  return g;
};
const SHAPES = {
  cube() {
    const e = 0.5,
      c = 0.455,
      P = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) P.push(new THREE.Vector3(x * e, y * c, z * c), new THREE.Vector3(x * c, y * e, z * c), new THREE.Vector3(x * c, y * c, z * e));
    return shapeOf(P);
  },
  boulder() {
    const P = [];
    for (let i = 0; i < 15; i++) {
      const v = new THREE.Vector3(hash(i, 3) - 0.5, hash(i, 11) - 0.5, hash(i, 23) - 0.5),
        reach = Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z));
      P.push(v.multiplyScalar((0.42 + 0.14 * hash(i, 31)) / reach).multiply(new THREE.Vector3(1.25, 0.78, 0.95)));
    }
    return shapeOf(P);
  },
};

/** The breakwaters' blocks as instances, one mesh for each kind and cell. */
export class Mounds {
  constructor(cellOf) {
    this.cells = new Map();
    for (const b of blocks()) {
      const key = cellOf(b.x) + '_' + cellOf(b.z);
      if (!this.cells.has(key)) this.cells.set(key, { cube: [], boulder: [] });
      this.cells.get(key)[b.kind].push(b);
    }
    this.shapes = Object.fromEntries(Object.entries(SHAPES).map(([k, f]) => [k, f()]));
  }
  mesh(kind, list) {
    const m = new THREE.InstancedMesh(this.shapes[kind].clone(), uber(), list.length),
      o = new THREE.Object3D(),
      c = new THREE.Color();
    list.forEach((b, i) => {
      o.position.set(b.x, b.y, b.z);
      o.rotation.set(...b.turn);
      o.scale.setScalar(b.size);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      const v = 0.74 + 0.34 * b.shade;
      c.setHex(kind === 'cube' ? 0xb0aa9e : 0x9a958b).multiplyScalar(b.wet ? v * 0.55 : v);
      if (b.shade > 0.72) c.multiply(new THREE.Color(1, 0.93, 0.83));
      m.setColorAt(i, c);
    });
    m.computeBoundingSphere();
    m.castShadow = m.receiveShadow = true;
    m.name = 'mound';
    return m;
  }
  *add(c) {
    const mine = this.cells.get(c.key);
    for (const kind of mine ? Object.keys(mine) : []) {
      if (mine[kind].length) c.put(this.mesh(kind, mine[kind]));
      yield;
    }
  }
}
