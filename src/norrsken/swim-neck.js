import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { EYES, SCALE } from '../hero/face.js';
import { INDEX } from '../hero/rig.js';

const clamp = x => Math.max(0, Math.min(1, x));
const point = (rest, i) => new Vector3().fromArray(rest, 3 * i).multiplyScalar(SCALE).add(EYES);
const carriers = [INDEX.head, INDEX.neck, INDEX.chest];

function locks(h) {
  const { near, c } = h.S;
  const group = Int32Array.from({ length: c.skin }, (_, i) => i);
  function root(i) {
    while (group[i] !== i) i = group[i];
    return i;
  }
  for (let i = 0; i < near.length; i += 3) {
    const a = near[i], b = near[i + 1], d = near[i + 2];
    if (Math.max(a, b, d) >= c.skin) continue;
    group[root(b)] = root(a);
    group[root(d)] = root(a);
  }
  const front = new Set();
  for (let i = 0; i < c.skin; i++) if (h.d.rest[3 * i + 2] < .11) front.add(root(i));
  const hair = new Set();
  for (let i = 0; i < c.skin; i++) if (!front.has(root(i))) hair.add(i);
  return hair;
}

function cut(h) {
  const { near, weld, c } = h.S, index = [], borders = new Map(), fade = new Float32Array(c.n);
  const hair = locks(h), rest = hair.size ? h.rest.slice() : h.rest;
  for (const v of hair) rest.set(h.d.rest.subarray(3 * v, 3 * v + 3), 3 * v);
  const distance = new Float32Array(c.n);
  for (let i = 0; i < c.n; i++) {
    const p = point(h.d.rest, i);
    distance[i] = p.y - 1.515 - .033 * clamp((p.z + .021) / .061);
    if (i < c.skin && !hair.has(i)) fade[i] = clamp(1 - distance[i] / (p.z > .065 ? .016 : .034));
  }
  for (let i = 0; i < near.length; i += 3) {
    const tri = [near[i], near[i + 1], near[i + 2]];
    if (tri.some(v => v >= c.skin)) {
      if (tri.every(v => h.d.rest[v * 3 + 1] > -.12)) index.push(...tri);
      continue;
    }
    if (hair.has(tri[0])) {
      index.push(...tri);
      continue;
    }
    if (tri.every(v => distance[v] < 0)) continue;
    index.push(...tri);
    for (let k = 0; k < 3; k++) {
      const a = weld[tri[k]], b = weld[tri[(k + 1) % 3]];
      if (a === b || distance[a] > .025 || distance[b] > .025) continue;
      if (!borders.delete(b * c.n + a)) borders.set(a * c.n + b, [a, b]);
    }
  }
  const edges = new Map(borders.values());
  let rim = [];
  while (edges.size) {
    const loop = [];
    let v = edges.keys().next().value;
    while (edges.has(v)) {
      loop.push(v);
      const next = edges.get(v);
      edges.delete(v);
      v = next;
    }
    if (v === loop[0] && loop.length > rim.length) rim = loop;
  }
  if (rim.length < 24) throw Error('Could not join swimmer to the selected head');
  const edge = new Set(rim);
  for (let i = 0; i < c.skin; i++) if (edge.has(weld[i])) fade[i] = 1;
  const geometry = new BufferGeometry();
  for (const [k, attr] of Object.entries(h.near.attributes)) geometry.setAttribute(k, attr);
  geometry.setAttribute('joinSkin', new BufferAttribute(fade, 1));
  geometry.setIndex(index);
  return { geometry, rim: rim.reverse(), rest };
}

function sew(body, lower, h, rim) {
  const first = body.attributes.position.count, extra = rim.length, use = h.near.attributes;
  const top = rim.map(v => point(h.rest, v));
  const fade = new Float32Array(first + extra);
  const pos = body.attributes.position;
  for (let i = 0; i < first; i++) {
    const back = clamp((pos.getZ(i) + .022) / .11);
    fade[i] = clamp((pos.getY(i) - 1.377 - .054 * back) / .065) * clamp((.119 - Math.abs(pos.getX(i))) / .055);
  }
  for (const v of lower) fade[v] = 1;
  fade.fill(1, first);
  for (const [name, attr] of Object.entries(body.attributes)) {
    const values = new attr.array.constructor((first + extra) * attr.itemSize);
    values.set(attr.array);
    const extended = new BufferAttribute(values, attr.itemSize, attr.normalized);
    for (let i = 0; i < extra; i++) {
      const v = rim[i], dest = first + i;
      if (name === 'position' || name === 'pattern') top[i].toArray(values, dest * 3);
      if (name === 'openSky') extended.setX(dest, 1);
      if (name === 'skinIndex') extended.setXYZW(dest, ...carriers, 0);
      if (name === 'skinWeight') values.set(use.skinWeight.array.subarray(4 * v, 4 * v + 4), dest * 4);
    }
    body.setAttribute(name, extended);
  }
  body.setAttribute('joinSkin', new BufferAttribute(fade, 1));
  const index = [...body.index.array], base = lower.map(v => new Vector3().fromBufferAttribute(body.attributes.position, v));
  const start = top.reduce((best, p, k) => p.distanceToSquared(base[0]) < top[best].distanceToSquared(base[0]) ? k : best, 0);
  let i = 0, j = 0;
  while (i < lower.length || j < extra) {
    const a = i % lower.length, b = (start + j) % extra, next = (a + 1) % lower.length, up = (b + 1) % extra;
    const advance = base[next].distanceToSquared(top[b]) < base[a].distanceToSquared(top[up]);
    if (j === extra || (advance && i < lower.length)) {
      index.push(lower[next], lower[a], first + b);
      i++;
    } else {
      index.push(lower[a], first + b, first + up);
      j++;
    }
  }
  body.setIndex(index);
}

function blend(shader, tone, head) {
  shader.uniforms.uComplexion = { value: tone };
  shader.uniforms.uEyesAt = { value: EYES };
  shader.uniforms.uScale = { value: SCALE };
  const pos = head ? 'position * uScale + uEyesAt' : 'position';
  shader.vertexShader = 'uniform vec3 uEyesAt; uniform float uScale; attribute float joinSkin; varying vec4 vThroat;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vec3 nape = ${pos} - vec3(0.,0.,.015);
    nape.y = .008 * smoothstep(.026, .085, abs(nape.x)) - .007 * smoothstep(1.456, 1.53, nape.y);
    vThroat = vec4(normalMatrix * normalize(nape), joinSkin);`);
  shader.fragmentShader = 'uniform vec3 uComplexion; varying vec4 vThroat;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
    if (vThroat.w > .001) {
      vec3 n = normalize(vThroat.xyz);
      vec3 light = ambientLightColor;
      #if NUM_HEMI_LIGHTS > 0
        light += getHemisphereLightIrradiance(hemisphereLights[0], n);
      #endif
      #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_PMREM)
        light += getIBLIrradiance(n);
      #endif
      #if NUM_DIR_LIGHTS > 0
        light += directionalLights[0].color * max(0., dot(n, directionalLights[0].direction));
      #endif
      outgoingLight = mix(outgoingLight, uComplexion * light * RECIPROCAL_PI * .91, smoothstep(0.,1.,vThroat.w));
    }
    #include <opaque_fragment>`);
  if (!head) shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a = -1.;');
}

/** Join the two open contours using the face's own vertices and bone weights. Both distances keep the sewn edge until street clothes return. */
export function neckline(hero, tone) {
  const h = hero.face.h, skin = h.parts.skin, { near, far } = h, original = skin.material;
  const street = h.rest, { geometry, rim, rest } = cut(h);
  const material = original.clone();
  material.uniforms = original.uniforms;
  material.customProgramCacheKey = () => 'swimHead';
  material.onBeforeCompile = shader => { original.onBeforeCompile(shader); blend(shader, tone, true); };
  function wear(on) {
    h.rest = on ? rest : street;
    h.fresh = true;
    h.near = on ? geometry : near;
    h.far = on ? geometry : far;
    skin.geometry = h.level ? h.far : h.near;
    skin.material = on ? material : original;
  }
  return {
    sew: (body, lower) => sew(body, lower, h, rim),
    body: shader => blend(shader, tone, false), wear,
    dispose() { if (skin.material === material) wear(false); geometry.dispose(); material.dispose(); },
  };
}
