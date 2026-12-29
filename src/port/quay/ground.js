import * as THREE from 'three';
import { patch } from '../../road/shade.js';

const FLAT = `
  vec2 w = vP.xz; vec4 n1 = texture2D(tN, w / 17.), n2 = texture2D(tN, w / 3.1), n3 = texture2D(tN, w / .47);
  vec2 joint = vS.zw, metre = fwidth(vS.xy) + 1e-4; float seams = 0., tone = 0.;
  for (int k = 0; k < 2; k++) if (joint[k] > 0.) {
    float q = vS[k] / joint[k], half_ = joint[k] < .3 ? .0045 : .0055, d = (.5 - abs(fract(q) - .5)) * joint[k], soft = max(metre[k], .004);
    seams = max(seams, (1. - smoothstep(half_, half_ + soft, d)) * min(1., half_ * 2.2 / soft));
    tone += (fract(sin(floor(q) * 91.7 + float(k) * 37.) * 4375.85) - .5) * (joint[k] < .3 ? .22 : joint[k] < 1. ? .2 : .1) * (1. - smoothstep(.25, .9, metre[k] / joint[k]));
  }
  vec3 c = vC * (.80 + .30 * n1.r + .16 * n2.g) * (1. + tone) * (.86 + .28 * n3.r) * (.93 + .14 * texture2D(tN, w / .13).g);
  vec4 n0 = texture2D(tN, w / 71.); c *= .86 + .3 * n0.g; c = mix(c, c * vec3(.66, .64, .60), smoothstep(.46, .70, n1.g * .5 + n2.r * .5) * .7);
  float spots = smoothstep(.70, .78, texture2D(tN, w / 1.3 + n1.rg).r * .7 + n0.r * .3); c = mix(c, c * vec3(.55, .53, .50), spots * .5); c = mix(c, c * 1.16, smoothstep(.6, .8, texture2D(tN, w / 5.7 + .4).g) * .5);
  c *= 1. - .46 * seams; float puddle = uWet * smoothstep(.52, .62, n1.b * .6 + n2.r * .4);
  c *= mix(1., .58, uWet); gRough = mix(mix(.88, .42, uWet), .06, puddle);
  diffuseColor.rgb = c; gN = normalize(vNw + vec3((n3.r - .5) * .10, 0., (n3.g - .5) * .10) * (1. - puddle));`;

/** Planks, slabs and coloured paving, in world metres. lifted: it lies over the paving of the map and must win against it from far away. */
export function flatMat(lifted) {
  const m = new THREE.MeshStandardMaterial(lifted ? { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -12 } : {});
  return patch(m, 'port-flat', {
    vary: 'varying vec4 vS; varying vec3 vC; varying vec3 vNw;',
    vhead: 'attribute vec4 aS; attribute vec3 aC;',
    vert: 'vS = aS; vC = aC; vNw = normalize(mat3(modelMatrix) * normal);',
    colour: FLAT,
  });
}

const tint = new THREE.Color();
/** Faces that flatMat() draws: every corner knows its place along and across, and how far apart the joints are both ways. */
export class Flat {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.s = [];
  }
  /** points: [x, y, z, u, v] each, a convex outline; joints: metres between the joints along u and v, 0 for none. */
  face(points, hex, joints) {
    tint.set(hex);
    const [a, b, c] = points,
      u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const up = n[1] >= 0,
      l = Math.hypot(...n) || 1;
    n = n.map(q => (q / l) * (up ? 1 : -1));
    for (let i = 1; i < points.length - 1; i++)
      for (const q of up ? [points[0], points[i], points[i + 1]] : [points[0], points[i + 1], points[i]]) {
        this.p.push(q[0], q[1], q[2]);
        this.n.push(...n);
        this.c.push(tint.r, tint.g, tint.b);
        this.s.push(q[3], q[4], joints[0], joints[1]);
      }
  }
  get empty() {
    return !this.p.length;
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(this.c), 3));
    g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(this.s), 4));
    return g;
  }
}

/** A convex outline [x, z] cut to a triangle. */
function clip(outline, tri) {
  const turn = Math.sign((tri[1][0] - tri[0][0]) * (tri[2][1] - tri[0][1]) - (tri[1][1] - tri[0][1]) * (tri[2][0] - tri[0][0]));
  let out = outline;
  for (let k = 0; k < 3 && out.length > 2; k++) {
    const a = tri[k],
      b = tri[(k + 1) % 3],
      side = p => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * turn,
      next = [];
    out.forEach((p, i) => {
      const q = out[(i + 1) % out.length],
        s = side(p),
        t = side(q);
      if (s >= 0) next.push(p);
      if (s * t < 0) next.push([p[0] + ((q[0] - p[0]) * s) / (s - t), p[1] + ((q[1] - p[1]) * s) / (s - t)]);
    });
    out = next;
  }
  return out.length > 2 ? out : null;
}
const PAVING = 6;

/** Lays the coloured grounds of the plan over the paving of a cell, and only there: streets keep their asphalt. */
export function* layGround(cell, grounds, y, flat) {
  const { head } = cell.pack,
    V = cell.pack.get('v'),
    J = cell.pack.get('i'),
    T = head.tile;
  for (const [order, g] of grounds.entries()) {
    const ring = g.ring.map(([x, z]) => new THREE.Vector2(x, z)),
      parts = THREE.ShapeUtils.triangulateShape(ring, []).map(t => t.map(i => g.ring[i])),
      a = ((g.turn || 0) * Math.PI) / 180,
      along = [Math.cos(a), Math.sin(a)],
      joints = [g.joint, g.joint > 1 ? g.joint : g.joint < 0.2 ? 0 : g.joint * 2];
    const box = tri => [Math.min(tri[0][0], tri[1][0], tri[2][0]), Math.min(tri[0][1], tri[1][1], tri[2][1]), Math.max(tri[0][0], tri[1][0], tri[2][0]), Math.max(tri[0][1], tri[1][1], tri[2][1])],
      apart = (p, q) => p[0] > q[2] || q[0] > p[2] || p[1] > q[3] || q[1] > p[3],
      boxes = parts.map(box);
    let n = 0;
    for (const t of head.tiles) {
      const tile = [t[0] * T, t[1] * T, (t[0] + 1) * T, (t[1] + 1) * T];
      if (boxes.every(b => apart(b, tile))) continue;
      const [vo, , io, count] = t.slice(PAVING, PAVING + 4);
      for (let i = io; i < io + count; i += 3) {
        const tri = [0, 1, 2].map(k => [(V[(vo + J[i + k]) * 2] - 2000) / 100 + tile[0], (V[(vo + J[i + k]) * 2 + 1] - 2000) / 100 + tile[1]]),
          b = box(tri);
        parts.forEach((part, k) => {
          if (apart(b, boxes[k])) return;
          const piece = clip(tri, part);
          if (piece) flat.face(piece.map(([x, z]) => [x, y + order * 0.0015, z, x * along[0] + z * along[1], -x * along[1] + z * along[0]]), g.hex, joints);
        });
        if (++n % 60 === 0) yield;
      }
    }
    yield;
  }
}
