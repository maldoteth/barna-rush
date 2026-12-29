import * as THREE from 'three';
import { Crowd, grains } from '../kit.js';

/**
 * How the eight dents of damage.js look. The bodywork is pushed in where it was struck, folds and loses its paint; glass crazes. The same shape on every copy of a car, near and far, here and on the screens of the others, because it follows from the eight numbers alone.
 * dA: front left, front, front right, right. dB: back right, back, back left, left. dHull: half length, half width.
 */
const FIELD = `
float dentAt(vec3 p, vec4 dA, vec4 dB, vec2 dHull) { float w = clamp(-p.z / dHull.x, -1.1, 1.1), u = clamp(p.x / dHull.y, -1.1, 1.1), l = smoothstep(0., .8, -u), r = smoothstep(0., .8, u), m = max(0., 1. - l - r); return clamp((dA.x * l + dA.y * m + dA.z * r) * smoothstep(.2, .8, w) + (dB.z * l + dB.y * m + dB.x * r) * smoothstep(.2, .8, -w) + (dA.w * r + dB.w * l) * (1. - w * w), 0., 1.) * smoothstep(.06, .13, p.y); }
vec3 dentMove(vec3 p, vec4 dA, vec4 dB, vec2 dHull) {
  float w = clamp(-p.z / dHull.x, -1.1, 1.1), u = clamp(p.x / dHull.y, -1.1, 1.1), l = smoothstep(0., .8, -u), r = smoothstep(0., .8, u), m = max(0., 1. - l - r), F = dA.x * l + dA.y * m + dA.z * r, R = dB.z * l + dB.y * m + dB.x * r, nose = smoothstep(.22, 1., w), tail = smoothstep(.22, 1., -w), holds = (1. - .8 * smoothstep(.95, 1.45, p.y)) * smoothstep(.06, .13, p.y);
  float arch = smoothstep(.5, .78, abs(u)) * (1. - smoothstep(.14, .29, abs(abs(w) - .61))) * (1. - smoothstep(.72, 1., p.y));
  holds *= 1. - .94 * arch;
  float fold = sin(p.x * 8.3 + p.y * 7.1) * .5 + sin(p.z * 13.7 + p.x * 4.3 + p.y * 3.) * .5, crease = sin(p.x * 21. + p.z * 17. + p.y * 25.);
  vec3 d = vec3(0.); d.z += F * nose * (.56 + .11 * fold + .02 * crease) - R * tail * (.5 + .1 * fold + .02 * crease);
  float high = smoothstep(.55, .85, p.y), hood = smoothstep(.2, .55, w) * smoothstep(1.02, .7, w), boot = smoothstep(.35, .6, -w) * smoothstep(1.02, .8, -w);
  d.y += high * (F * hood * (.17 + .06 * sin(u * 5. + 1.)) + R * boot * .12) - (F * nose + R * tail) * (1. - high) * (.05 + .03 * fold);
  d.x += -u * (F * nose + R * tail) * .1 + (dB.w * l - dA.w * r) * (1. - w * w) * (.25 + .07 * fold + .015 * crease); return d * holds;
}
vec3 dentTurn(vec3 p, vec3 n, vec3 at, vec4 dA, vec4 dB, vec2 dHull) { vec3 a = normalize(abs(n.y) < .9 ? cross(n, vec3(0., 1., 0.)) : cross(n, vec3(1., 0., 0.))), b = cross(n, a); const float e = .035; vec3 A = a * e + dentMove(p + a * e, dA, dB, dHull) - at, B = b * e + dentMove(p + b * e, dA, dB, dHull) - at, c = cross(A, B); return dot(c, c) > 1e-12 ? normalize(c) * (dot(c, n) < 0. ? -1. : 1.) : n; }
`;
const EACH = `attribute vec4 dentA, dentB, dentHull; varying vec4 vDent; ${FIELD}`, OWN = `uniform vec4 dentA, dentB; uniform vec4 dentHull; uniform mat4 dentCar; varying vec4 vDent; ${FIELD}`;
const SHIFT = 'vec3 dentGo = vec3(0.); if (dot(dentA, dentA) + dot(dentB, dentB) > 1e-4) { mat4 dM = dentCar * modelMatrix; dentGo = dentMove((dM * vec4(position, 1.)).xyz, dentA, dentB, dentHull.zw) * mat3(dM); }';
const NORMAL = own => `vec3 dentGo = vec3(0.); vDent = vec4(position, 0.); if (dot(dentA, dentA) + dot(dentB, dentB) > 1e-4) { ${own ? 'mat4 dM = dentCar * modelMatrix; vec3 dP = (dM * vec4(position, 1.)).xyz, dN = normalize(mat3(dM) * objectNormal);' : 'vec3 dP = position + vec3(0., dentHull.xy), dN = normalize(objectNormal);'} vec2 dH = dentHull.zw; vec3 dG = dentMove(dP, dentA, dentB, dH); dN = dentTurn(dP, dN, dG, dentA, dentB, dH); vDent = vec4(dP, dentAt(dP, dentA, dentB, dH)); ${own ? 'dentGo = dG * mat3(dM); objectNormal = dN * mat3(dM);' : 'dentGo = dG; objectNormal = dN;'} }`;
/** What the glass of a struck car looks like: cracks between splinters, closer together where the blow was hard. */
const CRAZE = `varying vec4 vDent;
vec2 dentHash(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float dentCracks(vec2 q) { vec2 i = floor(q), f = fract(q), near = vec2(0.); float d = 9., e = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(x, y), r = g + dentHash(i + g) - f; float k = dot(r, r); if (k < d) { d = k; near = r; } } for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(x, y), r = g + dentHash(i + g) - f; if (dot(r - near, r - near) > 1e-5) e = min(e, dot(.5 * (near + r), normalize(r - near))); } return e; }
float dentGlass(vec3 n) { float a = smoothstep(.1, .55, vDent.w); if (a <= 0.) return 0.; vec2 q = abs(n.x) > .6 ? vDent.zy : vec2(vDent.x, vDent.y * .6 - vDent.z * .8); float line = 1. - smoothstep(.0, .035 + .03 * a, dentCracks(q * mix(5., 11., a))), fine = 1. - smoothstep(.0, .05, dentCracks(q * 27. + 3.7)); return clamp(line * (.55 + .45 * a) + fine * a * a * .6 + a * a * .1, 0., 1.); }
`;
/** Bodywork: folds that the shape is too coarse for, paint scraped down to primer and steel. */
const BODY = { pars: `varying vec4 vDent; uniform sampler2D dentNoise; float dentBare = 0.;`,
  coat: share => `if (vDent.w > .02) { vec3 q = vDent.xyz; float n = texture2D(dentNoise, q.xy * vec2(.9, 1.3) + q.z * .7).r * .6 + texture2D(dentNoise, q.zy * vec2(2.7, .55)).b * .4, a = vDent.w; dentBare = smoothstep(.70 - .34 * a, .76 - .30 * a, n) * smoothstep(.02, .2, a) * ${share.toFixed(2)}; float deep = smoothstep(.5, .62, texture2D(dentNoise, q.zy * 3.1 + q.x).g); diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .35 * a * a * ${share.toFixed(2)}), mix(vec3(.23, .225, .22), vec3(.055, .05, .048), deep), dentBare); roughnessFactor = mix(roughnessFactor, .62, max(dentBare, a * .3)); }`,
  bend: `if (vDent.w > .02) { vec3 q = vDent.xyz; vec2 b = texture2D(dentNoise, q.xy * 1.7 + q.z * 1.1).rg + texture2D(dentNoise, q.zy * 3.3 + q.x * .6).ba * .5 - .75; normal = normalize(normal + (viewMatrix * vec4(b.x, b.x * b.y * 2., b.y, 0.)).xyz * vDent.w * .75); }` };

/** Writes the dents into a shader of three.js. own: one car with uniforms, whose parts stand anywhere in it; otherwise copies that each bring their own numbers. glass: null, 'over' where alpha covers, 'film' for the panes of paint.js. share: how much of the paint comes off. flat: a material without light, which only follows the shape. */
export function writeDents(s, { own = false, glass = null, share = 1, flat = false } = {}) {
  const put = (k, a, b) => { if (!s[k].includes(a)) throw new Error(`dents: no ${a} in ${s.name || s.shaderName}`); s[k] = s[k].replace(a, () => b); };
  put('vertexShader', '#include <common>', '#include <common>\n' + (own ? OWN : EACH)); if (flat) return put('vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\n' + SHIFT + ' transformed += dentGo;'); put('vertexShader', '#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + NORMAL(own)); put('vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\ntransformed += dentGo;');
  if (glass) {
    put('fragmentShader', '#include <common>', '#include <common>\n' + CRAZE);
    if (glass === 'over') put('fragmentShader', '#include <opaque_fragment>', '{ float k = dentGlass(vec3(0.)); outgoingLight = mix(outgoingLight, vec3(.5) * (reflectedLight.indirectDiffuse + reflectedLight.directDiffuse) / max(diffuseColor.rgb, vec3(.02)), k * .8); diffuseColor.a = mix(diffuseColor.a, .9, k); }\n#include <opaque_fragment>');
    return;
  }
  s.uniforms.dentNoise = grains.tNz; put('fragmentShader', '#include <common>', '#include <common>\n' + BODY.pars); put('fragmentShader', '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + BODY.coat(share)); put('fragmentShader', '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + BODY.bend);
}
/** The uniforms of one car that is drawn by itself: set() them each frame. */
export function dentUniforms(hl, hw) { const u = { dentA: { value: new THREE.Vector4() }, dentB: { value: new THREE.Vector4() }, dentHull: { value: new THREE.Vector4(0, 0, hl, hw) }, dentCar: { value: new THREE.Matrix4() } }; return { u, set(d, root) { if (d) { u.dentA.value.fromArray(d, 0); u.dentB.value.fromArray(d, 4); } else { u.dentA.value.set(0, 0, 0, 0); u.dentB.value.set(0, 0, 0, 0); } root.updateMatrix(); u.dentCar.value.copy(root.matrix).invert(); } }; }

const made = new Map(), SHINY = /^(car|livery)/;
/** The same material for cars that may be dented. */
function dented(m) {
  let q = made.get(m); if (q) return q; q = m.clone(); q.name = m.name + ' dented'; q.userData = { ...m.userData }; q.defines = { ...m.defines };
  q.onBeforeCompile = (s, r) => { writeDents(s, m.transparent ? { glass: 'over' } : { share: SHINY.test(m.name) ? 1 : .35 }); m.onBeforeCompile.call(q, s, r); };
  q.customProgramCacheKey = () => 'dent ' + m.customProgramCacheKey(); made.set(m, q); return q;
}
const TURNS = new Set(['front', 'back', 'crew']);
/** What src/light/motion.js writes for one crowd and no other. */
const MOTION = new Set(['lGoA', 'lGoB']);

/** Copies of one vehicle, each with its own dents: items as for Crowd, with `dents`. c: a compiled model as the fleets of the traffic hold it; hl, hw: its half length and width. dress(material): a last word on each material. */
export class DentCrowd extends Crowd {
  constructor(home, c, max, hl, hw, dress = m => m) {
    const A = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); A.setUsage(THREE.DynamicDrawUsage); B.setUsage(THREE.DynamicDrawUsage); const hulls = new Map();
    const hull = j => { const [, y, z] = c.joints[j]?.at || [0, 0, 0], k = `${y},${z}`; if (!hulls.has(k)) { const a = new Float32Array(max * 4); for (let i = 0; i < max; i++) a.set([y, z, hl, hw], i * 4); hulls.set(k, new THREE.InstancedBufferAttribute(a, 4)); } return hulls.get(k); };
    const list = c.list.map(p => {
      const g = new THREE.BufferGeometry(); for (const n in p.geo.attributes) if (!MOTION.has(n)) g.setAttribute(n, p.geo.attributes[n]); g.setIndex(p.geo.index); g.boundingBox = p.geo.boundingBox; g.boundingSphere = p.geo.boundingSphere; if (TURNS.has(p.joint) || !p.mat.isMeshStandardMaterial) return { ...p, geo: g, mat: dress(p.mat) }; g.setAttribute('dentA', A); g.setAttribute('dentB', B); g.setAttribute('dentHull', hull(p.joint)); return { ...p, geo: g, mat: dress(dented(p.mat)) };
    });
    super(home, { ...c, list }, max); this.A = A; this.B = B;
  }
  pose(t, force) {
    super.pose(t, force); if (!this.A) return; const n = Math.min(this.items.length, this.max);
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const d = this.items[i].dents; this.A.array[i * 4 + k] = d ? d[k] : 0; this.B.array[i * 4 + k] = d ? d[k + 4] : 0; } this.A.needsUpdate = this.B.needsUpdate = true;
  }
}

const MOST = 12, SEEN = 170;
/** The vehicles of the traffic that have been in a crash, drawn dents and all; one crowd for each kind, made when it is first needed. Until it is ready, and far off, the ordinary fleet draws them. */
export class Battered {
  constructor(scene, prepare) { this.scene = scene; this.prepare = prepare; this.crowds = new Map(); }
  /** T: a kind of src/traffic.js with its items for this frame. Takes out those that are dented and near x, z, and draws them. */
  draw(T, x, z, t) {
    const L = T.items.filter(v => { const d = (v.loose || v).damage; v.dents = d ? d.dents : v.dents; return v.dents && v.dents.some(q => q > .04) && Math.hypot(v.x - x, v.z - z) < SEEN; }); let q = this.crowds.get(T.id);
    if (L.length && !q) { this.crowds.set(T.id, q = { crowd: null }); this.make(T, q); }
    if (!q?.crowd) return; if (L.length > MOST) L.length = MOST; if (L.length) { const own = new Set(L); T.items = T.items.filter(v => !own.has(v)); } else if (!q.crowd.items.length) return; q.crowd.items = L; q.crowd.pose(t, true);
  }
  async make(T, q) {
    const c = T.fleet?.a?.c; if (!c) return; const home = new THREE.Group(), crowd = new DentCrowd(home, c, MOST, T.L / 2, T.w); home.name = 'battered ' + T.id;
    for (const m of crowd.meshes) if (m.tinted) m.setColorAt(0, crowd.col.set(0xffffff));
    try { await this.prepare?.(home); this.scene.add(home); q.crowd = crowd; } catch (e) { console.error(e); }
  }
}
