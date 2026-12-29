import * as THREE from 'three';
import { glasses } from './mirrors.js';
import { HOUSE, skins } from './skin.js';
import { unpack } from './unpack.js';
import { office, stations } from './stations.js';
import { screens } from './screens.js';
import { contacts } from './contacts.js';
const DIR = './data/norrsken/',
  SLICE = 26;

/** A picture as a texture. It is unpacked beside the game and not in the middle of a frame, and comes as it is written: no colour profile, no alpha worked in. */
async function picture(url, o = {}) {
  const r = await fetch(DIR + url);
  if (!r.ok) throw new Error(`norrsken: ${url} answers ${r.status}; node tools/norrsken/bake.mjs makes it`);
  const t = new THREE.Texture(await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
  t.flipY = false;
  t.generateMipmaps = !!o.mips;
  t.minFilter = o.mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  if (o.mips) t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}
/** The corners of n of its faces from the first one on, in the smallest numbers that hold them. */
const faces = (I, r, from = 0, n = r.in) => {
  const T = r.wide ? Uint32Array : Uint16Array;
  return new THREE.BufferAttribute(new T(I, r.i0 + from * T.BYTES_PER_ELEMENT, n), 1);
};
/** One stretch of the packed corners as a geometry. */
function shape(V, I, r) {
  const g = new THREE.BufferGeometry(),
    at = r.v0 * 24,
    a16 = new THREE.InterleavedBuffer(new Uint16Array(V, at, r.vn * 12), 12),
    i8 = new THREE.InterleavedBuffer(new Int8Array(V, at, r.vn * 24), 24),
    u8 = new THREE.InterleavedBuffer(new Uint8Array(V, at, r.vn * 24), 24),
    i16 = new THREE.InterleavedBuffer(new Int16Array(V, at, r.vn * 12), 12);
  const P = new Float32Array(r.vn * 4),
    N = new Float32Array(r.vn * 4);
  for (let i = 0; i < r.vn; i++) {
    for (let k = 0; k < 3; k++) {
      P[i * 4 + k] = a16.array[i * 12 + k] / 65535;
      N[i * 4 + k] = i8.array[i * 24 + 8 + k] / 127;
    }
    P[i * 4 + 3] = a16.array[i * 12 + 3];
    N[i * 4 + 3] = u8.array[i * 24 + 11];
  }
  g.setAttribute('place', new THREE.BufferAttribute(P, 4));
  g.setAttribute('face', new THREE.BufferAttribute(N, 4));
  g.setAttribute(
    'tint',
    new THREE.BufferAttribute(
      Uint8Array.from({ length: r.vn * 4 }, (_, k) => (k % 4 < 3 ? u8.array[(k >> 2) * 24 + 12 + (k % 4)] : 255)),
      4,
      true
    )
  );
  g.setAttribute(
    'pattern',
    new THREE.BufferAttribute(
      Float32Array.from({ length: r.vn * 2 }, (_, k) => i16.array[(k >> 1) * 12 + 8 + (k % 2)]),
      2
    )
  );
  g.setAttribute(
    'spot',
    new THREE.BufferAttribute(
      Uint16Array.from({ length: r.vn * 2 }, (_, k) => a16.array[(k >> 1) * 12 + 10 + (k % 2)]),
      2,
      true
    )
  );
  g.setIndex(faces(I, r));
  return g;
}
/** The box round some corners, for leaving out what is not in the picture. */
function bound(g, head) {
  const P = g.attributes.place.array,
    X = g.index.array,
    b = new THREE.Box3(),
    v = new THREE.Vector3(),
    k = head.step * 65535;
  for (let i = 0; i < X.length; i++) {
    const o = X[i] * 4;
    b.expandByPoint(v.set(P[o] * k + head.low, P[o + 1] * k + head.low, P[o + 2] * k + head.low));
  }
  g.boundingBox = b;
  g.boundingSphere = b.getBoundingSphere(new THREE.Sphere());
  return g;
}

/** Loads the house: { head, group, levels: Map(id -> { group, solid, things, glass, info }) }. breath lets a picture of the game pass between two pieces of work. */
export async function load(breath = async () => {}) {
  const B = await unpack(DIR + 'house.bin'),
    [j, v, i] = new Uint32Array(B, 0, 3),
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(B, 12, j))),
    V = B.slice(12 + j, 12 + j + v),
    I = B.slice(12 + j + v, 12 + j + v + i),
    group = new THREE.Group(),
    levels = new Map(),
    lib = {};
  group.name = 'norrsken';
  const [signs, mirrored] = await Promise.all([picture('signs.webp', { mips: true }), picture('mirrors.webp')]);
  HOUSE.tSigns.value = signs;
  await breath();
  HOUSE.tWork.value ??= screens();
  for (const [name, model] of Object.entries(stations(head))) lib[name] = bound(model, head);
  for (const [k, q] of Object.entries(head.library)) {
    lib[k] ??= bound(shape(V, I, q), head);
    await breath();
  }
  const M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    P = new THREE.Vector3(),
    S = new THREE.Vector3(),
    UP = new THREE.Vector3(0, 1, 0);
  for (const L of head.levels) {
    const [light, tone, air] = await Promise.all(['light', 'tone', 'air'].map(k => picture(`${k}${L.id}.webp`))),
      skin = skins(head, L, light, tone, air),
      G = new THREE.Group(),
      whole = shape(V, I, L.solid);
    G.name = 'level ' + L.id;
    for (const [i0, n] of L.solid.chunks) {
      const g = new THREE.BufferGeometry();
      for (const [k, a] of Object.entries(whole.attributes)) g.setAttribute(k, a);
      g.setIndex(faces(I, L.solid, i0, n));
      const m = new THREE.Mesh(bound(g, head), skin.solid);
      G.add(m);
    }
    await breath();
    const things = office(L, whole);
    if (things.desk) G.add(contacts(things));
    for (const [name, list] of Object.entries(things)) {
      const slices = new Map();
      for (const q of list) {
        const k = Math.floor(q[0] / SLICE);
        if (!slices.has(k)) slices.set(k, []);
        slices.get(k).push(q);
      }
      for (const list of slices.values()) {
        const m = new THREE.InstancedMesh(lib[name], skin.thing, list.length);
        list.forEach((q, n) => m.setMatrixAt(n, M.compose(P.set(q[0], q[1], q[2]), Q.setFromAxisAngle(UP, -q[3]), S.set(q[4], q[5], q[6]))));
        m.name = name;
        m.computeBoundingSphere();
        G.add(m);
      }
    }
    await breath();
    if (L.glass.in) {
      const m = new THREE.Mesh(bound(shape(V, I, L.glass), head), skin.glass);
      m.renderOrder = 5;
      m.name = 'glass';
      G.add(m);
    }
    for (const m of glasses(L, mirrored)) G.add(m);
    group.add(G);
    levels.set(L.id, { group: G, info: L, skin });
    await breath();
  }
  return { head, group, levels, lib };
}
