import * as THREE from 'three';
import { LAND, landUniforms } from '../land.js';

/** CELL: squares of the woods along one side of a spot of the map. TALL: trees from this height on (eighths of a metre) hold the mist. REACH: metres from the eye to which misty() looks. */
const CELL = 8, TALL = 40, REACH = 160;
const picture = (w, h, data) => { const t = new THREE.DataTexture(data, w, h, THREE.RedFormat, THREE.UnsignedByteType); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
let map = null;

/** What a shader with MIST needs. tMist: which share of the ground stands under trees. uMist: its corner, and one over its width and depth in metres. */
export const mistUniforms = { tMist: { value: picture(1, 1, new Uint8Array(1)) }, uMist: { value: new THREE.Vector4(0, 0, 1, 1) }, ...landUniforms };

/** Lays the mist under the trees of the woods. a: four bytes a square as in loadWoods() of src/green/woods.js, the height of the tree first, then its kind. */
export function layMist({ x0, z0, step, nx, nz, a }) {
  const w = Math.ceil(nx / CELL), h = Math.ceil(nz / CELL), n = new Uint8Array(w * h);
  for (let j = 0, i = 0; j < nz; j++) { const row = Math.floor(j / CELL) * w; for (let k = 0; k < nx; k++, i += 4) if (a[i] >= TALL && a[i + 1] & 7) n[row + Math.floor(k / CELL)]++; }
  const data = n.map(q => q * 255 / (CELL * CELL)), wide = CELL * step; map = { x0, z0, wide, w, h, data };
  mistUniforms.tMist.value.dispose(); mistUniforms.tMist.value = picture(w, h, data); mistUniforms.uMist.value.set(x0, z0, 1 / (w * wide), 1 / (h * wide));
}

/** Is there any mist near enough to be seen from here? False until the woods are loaded. */
export function misty(x, z) {
  if (!map) return false; const { x0, z0, wide, w, h, data } = map, at = (v, o, n) => Math.min(n - 1, Math.max(0, Math.floor((v - o) / wide)));
  for (let j = at(z - REACH, z0, h); j <= at(z + REACH, z0, h); j++) for (let i = at(x - REACH, x0, w); i <= at(x + REACH, x0, w); i++) if (data[j * w + i]) return true;
  return false;
}

/** mistAt(p, t): how thick the mist is at p, a place at its true height, from 0 to about 1.3; t: seconds, for it drifts. MIST_DEEP: metres over which it thins to a third. */
export const MIST = /* glsl */`
${LAND}
#define MIST_DEEP 7.
uniform sampler2D tMist; uniform highp vec4 uMist;
float mistAt(highp vec3 p, float t) {
  float under = smoothstep(.12, .5, texture2D(tMist, (p.xz - uMist.xy) * uMist.zw).r); if (under <= 0.) return 0.;
  float drift = sin(dot(p.xz, vec2(.071, .043)) - t * .11 + 1.3 * sin(dot(p.xz, vec2(-.031, .087)) + t * .07)) * sin(dot(p.xz, vec2(-.052, .113)) + p.y * .21 - t * .09);
  return under * (1. + .3 * drift) * exp(-max(p.y - landAt(p.xz), 0.) / MIST_DEEP);
}`;
