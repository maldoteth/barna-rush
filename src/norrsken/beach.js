import * as THREE from 'three';
import { WATER } from '../road/sand.js';
import { beachLight, face } from './beach-light.js';
import { promenade } from './beach-front.js';
import { harbour } from './beach-port.js';

/** The street sleeps during a visit. Keep all the seafront in one indexed draw, in house metres. */
export function beach(sky) {
  const stride = 9, paint = new THREE.Color();
  let data = new Float32Array(110000 * stride), index = new Uint32Array(160000), vertices = 0, used = 0, seed = 193;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function point(p, kind) {
    const i = vertices++ * stride;
    data[i] = p[0]; data[i + 1] = p[1]; data[i + 2] = p[2];
    data[i + 3] = paint.r; data[i + 4] = paint.g; data[i + 5] = paint.b;
    data[i + 6] = kind; data[i + 7] = p[3] ?? 0; data[i + 8] = p[4] ?? 0;
  }
  function quad(a, b, c, d, hex, kind = 0, gain = 1) {
    const i = vertices;
    if ((i + 4) * stride > data.length) {
      const larger = new Float32Array(data.length * 2); larger.set(data); data = larger;
    }
    if (used + 6 > index.length) {
      const larger = new Uint32Array(index.length * 2); larger.set(index); index = larger;
    }
    paint.setHex(hex).multiplyScalar(gain);
    point(a, kind); point(b, kind); point(c, kind);
    index[used++] = i; index[used++] = i + 1; index[used++] = i + 2;
    if (d) {
      point(d, kind);
      index[used++] = i; index[used++] = i + 2; index[used++] = i + 3;
    }
  }
  function box(x, y, z, w, h, d, hex, kind = 0, turn = 0) {
    const u = Math.cos(turn), v = Math.sin(turn);
    const at = (a, b, t) => [x + a * u - b * v, y + t, z + a * v + b * u];
    const corners = t => [at(-w/2,-d/2,t), at(w/2,-d/2,t), at(w/2,d/2,t), at(-w/2,d/2,t)];
    const lo = corners(-h / 2), hi = corners(h / 2);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad(lo[i], lo[j], hi[j], hi[i], hex, kind);
    }
    quad(hi[0], hi[1], hi[2], hi[3], hex, kind);
    if (y > h / 2 + .05) quad(lo[0], lo[1], lo[2], lo[3], hex, kind, .65);
  }
  const kit = { quad, box, random };
  promenade(kit);
  harbour(kit);
  boats(kit);
  shore(quad);
  const geometry = new THREE.BufferGeometry(), buffer = new THREE.InterleavedBuffer(data.subarray(0, vertices * stride), stride);
  for (const [key, offset] of [['position', 0], ['color', 3], ['surface', 6]]) geometry.setAttribute(key, new THREE.InterleavedBufferAttribute(buffer, 3, offset));
  geometry.setIndex(new THREE.BufferAttribute(index.subarray(0, used), 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -3000), 10001);
  return new THREE.Mesh(geometry, beachLight(sky));
}

/** The sand and bank lines of cells 3_3 and 3_2 in the house frame. The last coordinate of a vertex is signed distance inland. */
function shore(quad) {
  const coast = [[-8000,-6200],[-1460,-1690],[-886,-1009],[-784,-818],[-669,-731],[-600,-709],[-579,-603],[-538,-521],[-475,-436],[-385,-348],[-300,-259],[-236,-204],[-186,-164],[-147,-139],[-102,-118],[-81,-111],[-58,-107],[-27,-103],[3,-105],[36,-112],[41,-116],[98,-170],[185,-120],[8000,-4500]];
  const rows = [[-9000,WATER],[-55,WATER],[-12,WATER],[0,WATER],[3,-1.2],[8,-.62],[15,-.17],[22,-.01]];
  const vertex = (j, row) => {
    const [x, z] = coast[j];
    if (row === rows.length) return [x, -.01, 0, 0, -z];
    const [d, y] = rows[row];
    return [x, y, row === 0 ? -9000 : z+d, 0, d];
  };
  for (let i = 1; i < coast.length; i++) {
    for (let k = 1; k <= rows.length; k++) quad(vertex(i-1,k-1), vertex(i,k-1), vertex(i,k), vertex(i-1,k), 0xffffff, face.shore);
  }
}

function boats({ quad, box, random }) {
  for (const [x, z, size] of [[-176,-247,1],[-114,-310,.75],[-76,-214,.85],[-40,-445,1.4],[2,-292,.64],[68,-364,1.1],[167,-560,1.35],[-339,-498,1.25],[-310,-656,.9]]) {
    const direction = random() < .5 ? 1 : -1;
    const p = (a, y, b = 0) => [x + a * size * direction, WATER + y * size, z + b * size, x, 0];
    const sail = (a,b,c,d,hex) => quad(a,b,c,d,hex,face.sail);
    sail(p(-3.3,-.25),p(3.1,-.25),p(4.4,.84),p(-3.8,.72),0xebe4d9);
    sail(p(-3.5,.18),p(3.6,.18),p(3.73,.32),p(-3.6,.32),0x25394b);
    sail(p(-2,.72),p(1,.75),p(.6,1.24),p(-1.6,1.22),0x486074);
    sail(p(-.05,.72),p(.05,.72),p(.05,10),p(-.05,10),0xd6d2bf);
    sail(p(-3.7,1.57),p(-.14,1.54),p(-.14,9.9),p(-1.55,7,-.5),0xfff9ec);
    sail(p(.25,1.35),p(4,.98),p(.25,8.35),null,random() < .25 ? 0xb44a2b : 0xe6e2d6);
    sail(p(-3.2,3.04),p(-.14,3.05),p(-.14,3.36),p(-3.09,3.32),0x426585);
  }
  for (let i = 0; i < 13; i++) {
    const x = 14 - 15 * i;
    box(x,WATER+.16,-162-.0026*x*x,.58,.52,.58,0xffbc2b);
  }
  for (let i = 0; i < 4; i++) {
    const x = (random() - .56) * 2950, z = -1420 - random() * 1450, width = 64 + random()*110;
    box(x,WATER+4,z,width,10,19,0x344551);
    box(x+width*.29,WATER+13,z,13,16,15,0xe6e9df);
    for (let j = 0; j < 5; j++) box(x+(j-2.8)*width*.12,WATER+9,z,width*.115,random()*7+4,15,j%3 ? 0x954d37 : 0x405156);
  }
}
