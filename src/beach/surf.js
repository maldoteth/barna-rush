import * as THREE from 'three';
import { WATER } from '../road/sand.js';
import { lies } from '../land.js';
import { sheetOfWater } from '../road/reflection.js';
import { WAVES, depthAt } from './waves.js';

const wakes = Array.from({ length: 10 }, () => new THREE.Vector4());
const count = { value: 0 };

/** The nearest moving bodies disturb the water. Each vector holds the centre and the direction of travel. */
export function stir(people) {
  count.value = 0;
  for (const p of people) {
    if (p.d > 32 || count.value === wakes.length) break;
    if (!p.water || p.water === 'walk') continue;
    const scale = p.water === 'swim' ? 1 : 0.35;
    wakes[count.value++].set(p.x, p.z, scale * Math.sin(p.yaw), -scale * Math.cos(p.yaw));
  }
}

export const SURF_VERTEX = {
  uniforms: { uWakes: { value: wakes }, uWakeCount: count },
  vary: 'varying vec3 vSurf; varying float vOver;',
  vhead: `attribute vec3 aAt; uniform float uTime; ${WAVES}`,
  vert: `vSurf = aAt; { float lift = waveAt(max(aAt.x, 0.), position.xz, uTime).h * (aAt.x < 0. ? exp(aAt.x * .6) : 1.), water = ${WATER.toFixed(3)} + .02 + lift; vOver = water - position.y; transformed.y = aAt.x < 0. ? max(position.y, water) : water; }`,
};

/** Bubbles that hold on to each other: 1 in the walls between them, 0 in the holes. Two sizes, so that nothing repeats. */
export const LACE = `
  uniform vec4 uWakes[${wakes.length}]; uniform int uWakeCount;
  float cells(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 c = vec2(x, y), o = vec2(hs(i + c), hs(i + c + 57.)); o = .5 + .42 * sin(uTime * .5 + 6.283 * o); float d = length(c + o - f); if (d < a) { b = a; a = d; } else b = min(b, d); } return b - a; }
  float lace(vec2 w, float full, float far) { vec4 n = texture2D(tN, w / 3.7), m = texture2D(tN, w / .83); vec2 u = w + (n.rg - .5) * .9; float big = cells(u * 1.7), small = far < 26. ? cells(u * 5.3 + 7.) : .3, web = max(1. - smoothstep(.02, .10 + .34 * full, big), (1. - smoothstep(.02, .10 + .30 * full, small)) * smoothstep(.30, .62, full + n.b * .4 - .1)); return clamp(web * smoothstep(.04, .4, full + (n.r - .5) * .5) + smoothstep(.66, 1., full + (m.r - .5) * .34), 0., 1.); }`;

/** Goes where src/road/water.js paints the shore. In: w, far, bd, the noises n1 to n3, s (slope of the ripples); out: br, fo, gLip and gShallow (rgb what lies under the water, a how much of it is seen). */
export const SURF_COLOUR = `
  float br = 0.; float lobes = (texture2D(tN, w / 7.).r - .5) * 1.5 + (n3.g - .5) * .35, run = runUp(w, uTime) + lobes * smoothstep(.3, 2., runUp(w, uTime)), up = -bd; if (bd < 0. && up > run && vOver < 0.) discard;
  { float x = max(bd, 0.), e = .12; vec2 out1 = normalize(vSurf.yz + 1e-5); Wave v = waveAt(x, w, uTime); float rise = (waveAt(x + e, w, uTime).h - waveAt(max(x - e, 0.), w, uTime).h) / (x < e ? e + x : 2. * e), wet = bd < 0. ? smoothstep(run, run - 1.4, up) : 1.;
    s *= mix(1., .22, smoothstep(16., 0., bd)) * wet; s -= out1 * clamp(rise, -1.3, 1.3) * (bd < 0. ? .25 : 1.);
    float churn = (texture2D(tN, w / 1.9 + vec2(uTime * .05, 0.)).r - .5) + (texture2D(tN, w / .57 - vec2(0., uTime * .07)).g - .5) * .6, front = smoothstep(-.075, -.012, v.back) * smoothstep(.075, .0, v.back), trail = v.back > 0. ? exp(-v.back * 5.5) : exp(v.back * 2.) * .10;
    float curl = smoothstep(1.5, 1.05, x / (5.5 + 6.5 * v.power)) * smoothstep(.93, .995, v.crest + churn * .05) * smoothstep(.4, .8, v.power);
    float full = max(max(v.broken * front * (1.05 + churn * .5), curl * .75), v.broken * trail * .74); full = max(full, .20 * smoothstep(12., 1., bd) * smoothstep(.45, .62, n2.g * .5 + n3.b * .5));
    if (bd < .8) { float edge = bd < 0. ? smoothstep(.55, .0, abs(run - up - .10)) : 0., sheet = bd < 0. ? smoothstep(0., 1.8, run - up) : 1.; full = max(full, edge * (.72 + churn * .5)); full = max(full, sheet * .36 * smoothstep(1., .1, max(v.back, 0.) * 1.8)); }
    if (far < 35.) for (int i = 0; i < uWakeCount; ++i) {
      vec4 wake = uWakes[i]; vec2 q = w - wake.xy;
      if (dot(q, q) > 5.) continue;
      float scale = length(wake.zw), along = dot(q, wake.zw) / scale;
      float radius = length(q - wake.zw * (.48 * along + .19)) / scale;
      float ring = sin(radius * 25. - uTime * 8. + churn * 2.);
      float disturbance = (1. - smoothstep(.18, 1.18, radius)) * wet;
      s += q * ring * disturbance * .46;
      full = max(full, disturbance * (.32 + .35 * churn + .13 * ring));
    }
    fo = far < 140. ? lace(w - out1 * v.back * 1.2, clamp(full, 0., 1.), far) : full; fo *= smoothstep(.02, .12, full); s += (vec2(texture2D(tN, w / .31).r, texture2D(tN, w / .31 + .37).g) - .5) * fo * .9 * smoothstep(60., 10., far); br = v.broken * front;
    float deep1 = bd < 0. ? max(vOver, 0.) + .035 * smoothstep(run, run - 1.5, up) : 1.9 * (1. - exp(-x * .062)) + v.h + .04, look = max(.25, normalize(landEye - vP).y); vec3 through = exp(-max(deep1, .004) * vec3(1.9, .62, .55) * (1. + .55 / look));
    vec2 rp = w / 2.1 + s * .15; float ripple = texture2D(tN, rp).r, net = 1. - smoothstep(.0, .22, abs(texture2D(tN, w / 1.6 + s * .5 + vec2(uTime * .03, -uTime * .02)).r - .5)); vec3 bed = vec3(.37, .295, .195) * mix(.60, .52, smoothstep(0., 3., bd)) * (.86 + .3 * ripple); bed *= 1. + .55 * net * smoothstep(.12, .5, deep1) * smoothstep(2.2, .6, deep1) * smoothstep(60., 8., far);
    float clearWater = clamp(dot(through, vec3(.2, .4, .4)), 0., 1.);
    diffuseColor.a = 1. - (1. - smoothstep(8., 14., x)) * (1. - fo) * (.18 + .37 * clearWater) * smoothstep(.02, .38, look);
    gShallow = vec4(bed * through, clearWater); gLip = smoothstep(.35, 1., v.crest) * smoothstep(2.2, 1., x / (5.5 + 6.5 * v.power)) * v.power * (1. - .6 * v.broken); }`;

export const seabed = lies(new THREE.MeshStandardMaterial({ color: 0x9d9580, roughness: 1, vertexColors: true }));
const WET_SAND = [0.5, 0.41, 0.36],
  PALES = 4.5;

/** The seabed ends beyond the transparent part of the surf. The sand itself lies under the run-up, so the seabed starts in the colour of wet sand and pales over PALES metres. */
export function surf({ pos, at, blocks }, mat, put) {
  const floor = pos.slice(),
    triangles = [];
  const tint = new Float32Array(at.length);
  for (let i = 0; i < at.length; i += 3) {
    floor[i + 1] = WATER - depthAt(at[i]) - 0.025;
    const pale = THREE.MathUtils.smoothstep(at[i], 0, PALES);
    WET_SAND.forEach((wet, k) => (tint[i + k] = wet + (1 - wet) * pale));
  }
  for (const { index } of blocks)
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i],
        b = index[i + 1],
        c = index[i + 2],
        x = at[3 * a],
        y = at[3 * b],
        z = at[3 * c];
      if (Math.max(x, y, z) > 0 && Math.min(x, y, z) < 14) triangles.push(a, b, c);
    }
  if (triangles.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(floor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(tint, 3));
    g.setIndex(triangles);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, seabed);
    mesh.name = 'Shallow seabed';
    mesh.receiveShadow = true;
    put(mesh);
  }
  const n = new Float32Array(pos.length);
  for (let i = 1; i < n.length; i += 3) n[i] = 1;
  const all = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(n, 3), aAt: new THREE.BufferAttribute(at, 3) };
  for (const { index, box } of blocks) {
    const g = new THREE.BufferGeometry();
    for (const k in all) g.setAttribute(k, all[k]);
    g.setIndex(new THREE.BufferAttribute(index, 1));
    g.boundingBox = new THREE.Box3(new THREE.Vector3(...box.slice(0, 3)), new THREE.Vector3(...box.slice(3)));
    g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(g, mat);
    m.name = 'surf';
    m.receiveShadow = true;
    const [x1, , z1, x2, , z2] = box;
    m.userData.sheets = [sheetOfWater(WATER, Float32Array.of(x1, z1, x2, z1, x2, z2, x1, z1, x2, z2, x1, z2))];
    put(m);
  }
}
