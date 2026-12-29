// The sea, the harbour and the ponds of the parks. Outside the breakwater the water is blue-green with a long low swell that breaks at the beaches; inside it is dark and nearly still.
// A picture seen from above, tBank, says where quays (g), piers (r) and beaches (a) are, for foam and breakers.
import * as THREE from 'three';
import { patch } from './shade.js';
import { R } from './map.js';
import { project } from '../city.js';
import { cellOf } from '../pack.js';
import { MIRROR, PLANAR } from './reflection.js';
/** Height of the sea and the harbour, in metres. The one place where it is set: a quay stands about 1.8 m above it. */
import { WATER } from './sand.js'; export { WATER };
import { WAVES } from '../beach/waves.js'; import { SURF_VERTEX, SURF_COLOUR, LACE } from '../beach/surf.js';
/** Where the open sea begins, from north to south: the beaches, then the outer foot of the breakwater south of the sail-shaped hotel, so that Marina Vela lies in still water. West of this line lies the harbour. */
const COAST = [[41.4120, 2.2290], [41.4040, 2.2170], [41.3950, 2.2080], [41.3870, 2.2010], [41.3835, 2.1962], [41.3800, 2.1932], [41.3725, 2.1893], [41.3684, 2.1896], [41.36814, 2.19152], [41.36581, 2.18985], [41.36467, 2.18889], [41.36323, 2.18817], [41.36215, 2.18767], [41.36107, 2.18704], [41.3560, 2.1850], [41.3300, 2.1700]].map(([lat, lon]) => new THREE.Vector2(...project(lat, lon)));
const N = 1024, HALF = 256, NEAR = 9; // the picture covers 512 m; a wall is felt 9 m out
export const SHORE = 60; // metres from a beach at which the swell begins to rise
export const W = { tBank: { value: null }, uBank: { value: new THREE.Vector2(1e6, 1e6) }, tWave: { value: null }, uFlow: { value: new THREE.Vector2(-.86, -.51) }, uCoast: { value: COAST }, ...MIRROR };
/** How far a wave runs up the sand, in metres, at one moment: the water and the beach must agree on it. */
export const SWASH = `float swash(vec2 w) { float n = texture2D(tN, w / 97.).r; return 1.5 + 1.25 * sin(uTime * .62 + n * 9.) + .5 * sin(uTime * .37 + n * 17.) + (texture2D(tN, w / 9.).r - .5) * 1.6; }`;
export const ESTUARY = `void estuary(vec2 w, inout vec3 colour, inout float rough, inout vec3 wave) {
  const vec4 llobregat = vec4(-2820., 9913., -2623., 9732.), besos = vec4(5258., -3535., 5285., -3549.);
  vec4 mouth = w.y > 0. ? llobregat : besos;
  vec2 p = w - mouth.xy, across = mouth.zw - mouth.xy;
  float d = length(p - across * clamp(dot(p, across) / dot(across, across), 0., 1.));
  float river = 1. - smoothstep(8., w.y > 0. ? 180. : 65., d);
  colour = mix(colour, pow(vec3(62., 78., 66.) / 255., vec3(2.2)), river);
  rough = mix(rough, .12, river); wave = mix(wave, vec3(0., 1., 0.), river);
}`;
const SEA = `${ESTUARY}
uniform sampler2D tBank, tWave; uniform vec2 uBank, uFlow; uniform vec2 uCoast[${COAST.length}]; float gStill = 1., gSea = 0., gFlat = 0., gLip = 0.; vec4 gShallow = vec4(0.); ${SWASH} ${PLANAR}
  float openSea(vec2 w) { float x = uCoast[0].x; for (int i = 0; i < ${COAST.length - 1}; i++) { vec2 a = uCoast[i], b = uCoast[i + 1]; if (w.y >= a.y) x = mix(a.x, b.x, clamp((w.y - a.y) / (b.y - a.y), 0., 1.)); } return smoothstep(-50., 40., w.x - x); }`;
/** surf: this is the water in front of a beach, which has a shape of its own and says itself how far the edge is. */
const SURFACE = (sea, surf) => `
  vec2 w = vP.xz; float far = length(vP - landEye); vec4 n1 = texture2D(tN, w / 190. + uTime * .0004), n2 = texture2D(tN, w / 41. - uTime * uFlow * .004), n3 = texture2D(tN, w / 7. - uTime * uFlow * .012); float calm = smoothstep(.42, .62, n1.r * .55 + n2.g * .45);
  vec2 q = w - uFlow * uTime * .05, v = uTime * vec2(.31, .17); vec2 a = texture2D(tWave, q / 23. + v * .04).xy * 2. - 1., b = texture2D(tWave, q.yx / 8.7 - v.yx * .10).yx * 2. - 1., c = texture2D(tWave, q / 3.1 + v.yx * .16).xy * 2. - 1., d = texture2D(tWave, w / 67. - v * .012).xy * 2. - 1.; float k1 = smoothstep(260., 40., far), k2 = smoothstep(70., 12., far);
  vec2 s = a * .60 * mix(1., .55, calm) + b * .50 * k1 * mix(1., .35, calm) + c * .34 * k2 * mix(1., .3, calm) + d * .45; float fo = 0., rough, sun = 0.; vec3 col;
  ${sea ? `float sea = openSea(w); gSea = sea; vec2 u = (w - uBank) / ${(HALF * 2).toFixed(1)}, e = abs(u) * 2.; float in1 = smoothstep(1., .92, max(e.x, e.y)); vec4 m = textureLod(tBank, u + .5, 0.) * in1; float sh = (1. - m.g) * ${NEAR.toFixed(1)}; ${surf ? 'float bd = vSurf.x, near = smoothstep(60., 20., bd);' : `float bd = (1. - m.a) * ${SHORE.toFixed(1)}, near = smoothstep(${SHORE.toFixed(1)}, 20., bd);`}
  s *= mix(.085, .20, sea); rough = mix(mix(.20, .30, sea), mix(.05, .09, sea), k1 * .6 + k2 * .4);
  // the swell: long and low, from the south-east; near a beach it turns to the shore, shortens, and one or two lines of it break
  float w1 = dot(w, uFlow), sw = cos(w1 * .235 - uTime * .92 + n1.g * 9.) * .6 + cos(dot(w, vec2(-.62, -.78)) * .151 - uTime * .74 + n1.r * 7.) * .4; s += uFlow * sw * .075 * sea * (1. - near) * smoothstep(900., 200., far);
  ${surf ? SURF_COLOUR : `if (bd < 57. && in1 > .99) discard;
  float br = 0.; if (near > .001) { vec2 g = vec2(textureLod(tBank, u + .5 + vec2(.006, 0.), 0.).a - textureLod(tBank, u + .5 - vec2(.006, 0.), 0.).a, textureLod(tBank, u + .5 + vec2(0., .006), 0.).a - textureLod(tBank, u + .5 - vec2(0., .006), 0.).a); g /= length(g) + 1e-4; float ln = texture2D(tN, w / 131.).g, ph = sqrt(bd + 2.) * 3.3 + uTime * .62 + ln * 8., cr = cos(ph), rise = smoothstep(30., 8., bd); s += g * sin(ph) * near * (.030 + .075 * rise * smoothstep(0., 3., bd)); br = smoothstep(.55, .98, cr) * smoothstep(13., 6., bd + (n2.r - .5) * 9.) * smoothstep(.40, .56, texture2D(tN, w / 37. + .2).r * .6 + ln * .4 + .06); float fz = texture2D(tN, w / 1.7).r * .45 + texture2D(tN, w / .73 + .3).g * .35 + n3.r * .2; fo = br * smoothstep(.40, .56, fz + br * .10); fo = max(fo, smoothstep(1.6, .0, bd + (n3.r - .5) * 1.6) * smoothstep(.34, .52, fz) * .9); fo = max(fo, .55 * smoothstep(9., 1., bd) * smoothstep(.54, .66, texture2D(tN, w / 3.3 + uFlow * uTime * .02).r * .6 + n3.g * .4)); }`}
  fo = max(fo, (smoothstep(.55, .05, sh + (n3.r - .5) * .6 + sin(uTime * 1.1 + n2.r * 20.) * .10) * mix(.22, .6, sea) + smoothstep(.1, .6, m.r) * .25) * smoothstep(.40, .62, n3.r * .5 + texture2D(tN, w / 1.9).r * .5) * in1);
  vec3 harbour = mix(vec3(.010, .026, .030), vec3(.016, .040, .042), n1.g * .5 + n2.r * .5), deep = mix(vec3(.006, .050, .078), vec3(.012, .076, .100), smoothstep(.3, .7, n1.r * .6 + n2.g * .4)); deep = mix(deep, vec3(.034, .128, .130), smoothstep(${SHORE.toFixed(1)}, 14., bd + (n2.r - .5) * 14.) * in1); ${surf ? 'deep = mix(deep, mix(vec3(.040, .112, .112), vec3(.085, .125, .105), smoothstep(13., 2., bd) * (.6 + .6 * n2.g)), smoothstep(40., 8., bd)); col = deep * (1. - gShallow.a) + gShallow.rgb; col += vec3(.012, .070, .058) * gLip;' : 'deep = mix(deep, vec3(.150, .180, .130), smoothstep(12., 0., bd) * in1 * .8); col = mix(harbour, deep, sea); col = mix(col, col * 1.5 + vec3(.01, .03, .03), br * .5);'} s += uWet * rings(w, far * .6) * .25;
  float hi = smoothstep(22., 110., cameraPosition.y); if (hi > .001) { // from the air: silvered by the sky, in soft patches where the wind touches it
    float chop = texture2D(tN, w / 17. - uTime * .004).r * .5 + texture2D(tN, w / 5.3 + uTime * .006).g * .5, sil = smoothstep(.30, .72, texture2D(tN, w / 420. + .37).r * .45 + texture2D(tN, w.yx / 173. - uTime * .0008).g * .35 + chop * .2); col = mix(col, mix(vec3(.030, .078, .098), vec3(.070, .150, .175), sil) * (.75 + .5 * chop), hi * .75); }`
  : `s *= .085; rough = mix(.12, .05, k1 * .6 + k2 * .4); col = mix(vec3(.020, .030, .018), vec3(.040, .052, .028), n2.r); s += uWet * rings(w, far) * .3;`}
  col = mix(col, vec3(.70, .73, .72), clamp(fo, 0., 1.) * .88); rough = mix(rough, .7, clamp(fo, 0., 1.)); diffuseColor.rgb = col; gRough = rough; gN = normalize(vec3(s.x, 1., s.y)); gStill = 1. - .85 * clamp(fo, 0., 1.);
  ${sea ? 'estuary(w, diffuseColor.rgb, gRough, gN);' : ''}`;
/** Sunlight comes back from the whole depth of the water, also from beside a shadow: a mast leaves a hint of shade on it, not a painted line. */
const DEPTH = `
  #if NUM_DIR_LIGHTS > 0
  reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse, directionalLights[0].color * saturate(dot(geometryNormal, directionalLights[0].direction)) * RECIPROCAL_PI * diffuseColor.rgb, .6);
  #endif`;
/** Light that the surface throws back never reaches the depth: seen at a low angle, water shows the dark hull that it mirrors and little of its own colour. */
const VEIL = `
  { float veil = 1. - .85 * gFlat * gStill * pow(1. - clamp(dot(geometryNormal, geometryViewDir), 0., 1.), 5.); reflectedLight.directDiffuse *= veil; irradiance *= veil; }`;
/** Distant ripples lean every way, so far water mirrors less than a flat sheet would, and what it mirrors comes from higher up. */
const LIGHT = (sea, surf) => `#include <${sea ? 'water' : 'lights'}_fragment_maps>
  { vec3 vi = normalize(vP - landEye), nw = gN; vec3 rr = reflect(vi, nw); rr.y = max(rr.y, .02); float gz = clamp(-vi.y, 0., 1.), jt = lGrain(lDot); radiance *= mix(${sea ? '.46, .92' : '.34, .8'}, smoothstep(.02, .35, gz)) * ${sea ? '.86' : '.7'}; float local = 1. - smoothstep(350., 800., length(vP - landEye)), flatly = ${surf ? `planarShare(${WATER.toFixed(3)} + vLand) * smoothstep(.4, .05, abs(vP.y - ${WATER.toFixed(3)}))` : 'planarShare(vP.y + vLand)'}; if (flatly > 0.) { vec4 pr = planar(vP + vec3(0., vLand, 0.), nw, gRough, jt); flatly *= pr.a * local; radiance = mix(radiance, pr.rgb * mix(.74, .92, smoothstep(.02, .35, gz)), flatly * mix(1., .6, gSea)); gFlat = flatly; } if (local * (1. - flatly) > .01) { vec4 mr = mirror(vP + vec3(0., .1, 0.), normalize(rr + vec3(0., .02, 0.)), jt * .4, ${sea ? '1.6' : '.7'}); radiance = mix(radiance, mr.rgb * .62, local * (1. - flatly) * mr.a * mix(.85, .40, gSea)); } radiance *= gStill; }${sea ? DEPTH : ''}${VEIL}`;
/** Where the mirror picture serves, the finishing pass must not lay its own reflections over it (src/light/gloss.js). */
const FINISHED = `#include <opaque_fragment>
  #ifdef MANY_OUT
  pc_face.a *= 1. - gFlat;
  #endif`;
/** sea: the big water, open or harbour; otherwise a pond. */
export function waterMat(T, sea) { return watery(T, 'water' + sea, sea, { head: SEA, colour: SURFACE(sea) }); }
/** The sea within 60 m of a beach, on the shape of src/beach/surf-shape.js. */
export function surfMat(T) { const m = watery(T, 'surf', true, { ...SURF_VERTEX, head: SEA + WAVES + LACE, colour: SURFACE(true, true) }); m.transparent = true; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -12; return m; }
function watery(T, key, sea, look) { const t = { value: 0 }; W.tWave.value = T.water.normal; const m = patch(new THREE.MeshStandardMaterial(), key, { ...look, uniforms: { ...W, ...look.uniforms }, light: LIGHT(sea, key === 'surf') }); const make = m.onBeforeCompile; m.onBeforeCompile = s => { make(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', FINISHED); }; m.defines.WATER_SURFACE = ''; if (sea) m.defines.SKY_WATER = 'gSea > .5'; m.userData.t = t; return m; }

/** Quay walls: big blocks of grey-gold stone, green and black where the water licks them (there is hardly a tide), salts and rust runs above. uv.x runs along in metres. */
export function wallMat(T) {
  return patch(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), 'riverwall', { head: 'uniform sampler2D tWall, tWallN;', vary: 'varying vec2 vWl; varying vec3 vWn;', vert: 'vWl = uv; vWn = normalize(mat3(modelMatrix) * normal);', uniforms: { tWall: { value: T.ashlar.map }, tWallN: { value: T.ashlar.normal } }, colour: `
  float y = vP.y; bool top = abs(vWn.y) > .5; vec2 u = top ? vP.xz / 3.6 : vec2(vWl.x / 3.6, y / 2.4); vec3 c = texture2D(tWall, u).rgb * vec3(.78, .73, .64); vec4 n1 = texture2D(tN, vP.xz / 31. + y * .02), n2 = texture2D(tN, vec2(vWl.x / 6.1, y / 9.)), n3 = mix(texture2D(tN, vec2(vWl.x / 7.3, y / 2.9)), texture2D(tN, vec2(vWl.x / 2.17 + y * .13, y / 1.3)), .45), run = texture2D(tN, vec2(vWl.x / 11.7, y / 90.)); c *= .74 + .55 * n1.r; gRough = .86;
  if (!top) { c *= 1. - .34 * smoothstep(.45, .7, run.r) * smoothstep(${(WATER - .6).toFixed(2)}, .8, y); float tide = ${(WATER + .42).toFixed(2)} + (n2.r - .5) * .35, wetb = smoothstep(tide + .22, tide - .22, y), weed = smoothstep(tide - .12, tide - .42, y + (n3.r - .5) * .35); c = mix(c, c * vec3(.50, .49, .43), wetb); c = mix(c, mix(vec3(.030, .036, .016), vec3(.072, .088, .026), n3.g * n3.g * 2.), weed * (.62 + .38 * smoothstep(.35, .6, n3.r))); c = mix(c, vec3(.34, .33, .30), smoothstep(.62, .75, n2.g) * (1. - wetb) * .25); gRough = mix(.86, .48, max(wetb * .6, weed * .7)); }
  diffuseColor.rgb = c; vec3 tn = texture2D(tWallN, u).xyz * 2. - 1.; vec3 nw = vWn * (gl_FrontFacing || top ? 1. : 1.); if (dot(nw, landEye - vP) < 0.) nw = -nw; vec3 al = normalize(vec3(-nw.z, 0., nw.x) + 1e-5); gN = top ? normalize(nw + vec3(tn.x, 0., tn.y) * .7) : normalize(nw + al * tn.x * .8 + vec3(0., tn.y * .8, 0.)); if (uWet > .01) { diffuseColor.rgb *= mix(1., .62, uWet); gRough = mix(gRough, .42, uWet); }` });
}

/** Draws tBank: the river walls as lines, and a slice at water level through every bridge and pier near the rider. */
export class Banks {
  constructor(renderer, scene, level, mat) {
    this.r = renderer; this.scene = scene; this.y = level; this.at = [1e9, 1e9]; this.pts = new Map(); this.m = mat.clone(); this.m.uniforms = { uAt: W.uBank, uHalf: { value: HALF } }; this.lines = new THREE.Scene(); const rt = () => new THREE.WebGLRenderTarget(N, N, { depthBuffer: false, generateMipmaps: false }); this.cut = rt(); this.out = rt(); W.tBank.value = this.out.texture;
    this.cam = new THREE.OrthographicCamera(-HALF, HALF, HALF, -HALF, .5, 40); this.cam.rotation.x = -Math.PI / 2; this.cam.layers.set(7); this.flat = new THREE.Camera(); this.white = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false, toneMapped: false });
    const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.blur = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { t: { value: this.cut.texture } }, vertexShader: 'varying vec2 u; void main() { u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', // the slice is seen from above with north up, so its rows run the other way
      fragmentShader: `varying vec2 u; uniform sampler2D t; void main() { float a = 0.; for (int i = 0; i < 24; i++) { float r = sqrt((float(i) + .5) / 24.) * 2.6, q = float(i) * 2.39996; a += texture2D(t, vec2(u.x, 1. - u.y) + vec2(cos(q), -sin(q)) * r / ${(HALF * 2).toFixed(1)}).r; } gl_FragColor = vec4(a / 24., 0., 0., 0.); }` }); const f = new THREE.Mesh(tri, this.blur); f.frustumCulled = false; this.post = new THREE.Scene(); this.post.add(f);
  }
  /** The water's edges of a cell: walls from its pack, and the shore of its beach. */
  add(c) {
    const L = c.pack.lines('bank'), beach = c.pack.get('bankkind'), all = c.pack.get('shore'), a = [], pts = []; for (let i = 0; i < L.n; i++) { if (beach[i]) continue; const p = L.of(i); for (let k = 2; k < p.length; k += 2) { a.push(p[k - 2], p[k - 1], p[k], p[k + 1]); const n = Math.ceil(Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]) / 60); for (let j = 0; j < n; j++) pts.push(p[k - 2] + (p[k] - p[k - 2]) * j / n, p[k - 1] + (p[k + 1] - p[k - 1]) * j / n); } }
    const walls = a.length / 4; for (let i = 0; i < all.length; i += 4) { const x = (all[i] + all[i + 2]) / 2, z = (all[i + 1] + all[i + 3]) / 2; if (cellOf(x) !== c.cx || cellOf(z) !== c.cz) continue; a.push(all[i], all[i + 1], all[i + 2], all[i + 3]); pts.push(all[i], all[i + 1]); } if (!a.length) return;
    const g = new THREE.InstancedBufferGeometry(), n = a.length / 4, b = new Float32Array(n * 4); for (let i = 0; i < n; i++) { b[i * 4] = i < walls ? NEAR : SHORE; b[i * 4 + 1] = i < walls ? 1 : 3; b[i * 4 + 2] = 1; } g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = n; const q = c.banks = new THREE.Mesh(g, this.m); q.frustumCulled = false; this.lines.add(q); this.pts.set(c, pts); if (Math.hypot(c.x - this.at[0], c.z - this.at[1]) < 800) this.at = [1e9, 1e9];
  }
  remove(c) { if (!c.banks) return; this.lines.remove(c.banks); c.banks.geometry.dispose(); c.banks = null; this.pts.delete(c); }
  near(x, z, r) { for (const [c, p] of this.pts) if (Math.abs(c.x - x) < r + 300 && Math.abs(c.z - z) < r + 300) for (let i = 0; i < p.length; i += 2) if (Math.abs(p[i] - x) < r && Math.abs(p[i + 1] - z) < r) return true; return false; }
  update(x, z, force) { if (!force && Math.hypot(x - this.at[0], z - this.at[1]) < 60) return; if (!force && !this.near(x, z, 330)) return; this.at = [x, z];
    const r = this.r, S = this.scene, old = r.getRenderTarget(), sh = r.shadowMap.autoUpdate, om = S.overrideMaterial, c = r.getClearColor(this.cc ??= new THREE.Color()).clone(), al = r.getClearAlpha(); W.uBank.value.set(x, z);
    const mark = o => { if (/^far:/.test(o.name) || o.userData.pier) o.layers.enable(7); }; for (const o of S.children) mark(o); this.cam.position.set(x, this.y + 1, z); this.cam.updateMatrixWorld(); r.shadowMap.autoUpdate = false; r.setClearColor(0, 0); S.overrideMaterial = this.white; r.setRenderTarget(this.cut); r.clear(); r.render(S, this.cam); S.overrideMaterial = om; r.setRenderTarget(this.out); r.clear(); r.render(this.post, this.flat); r.render(this.lines, this.flat); r.setRenderTarget(old); r.setClearColor(c, al); r.shadowMap.autoUpdate = sh; }
}
