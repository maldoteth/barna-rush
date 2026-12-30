// Draws every tree and plant in town. Close by: the full shape. A little further: the same shape with fewer, larger leaf cards (they shrink and grow smoothly).
// Beyond that: pictures of the tree taken at load from eight sides and from above, lit like the real thing. One draw call per kind, and one for all the pictures.
import * as THREE from 'three';
import { LITE } from '../lite.js';
import { distanceMaps } from '../light/distance.js';
import { U, clamp, hash } from '../data.js';
import { MASK, IN_TOWN } from '../cells.js';
import { Grid } from '../streets.js';
import { L } from '../light/chunks.js';
import { owns, H } from '../land.js';
import { woodUniforms, uGrid, WOODS_GROUND, WOOD_TREE, YOUNG } from './woods.js';
import { mat, depthMat, load, G, FAR, WOOD, DRY, MOONLIT, LIGHT, NOISE, TINT } from './mat.js';
import { SMALL } from './wild.js';
import { above, reachFrom } from '../sticky.js';
const FILM = /[?&]film/.test(globalThis.location?.search || ''), AHEAD = new THREE.Vector3(), VIEWS = 8, PX = distanceMaps(LITE).tree, COLS = 16, ROWS = 15; export const SHADE = 178; // pictures per tree, their size, the sheet; how far trees still throw a shadow

const view = (geo, [s, n]) => { const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index); g.setDrawRange(s, n); g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox; return g; };
export class Copies { // one InstancedMesh with a tint, a reach and a wind phase for each copy
  constructor(scene, geo, range, max, name) { const g = this.g = view(geo, range); this.max = max; this.I = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.I.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aI', this.I); const m = this.m = new THREE.InstancedMesh(g, mat, max); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.crowd = this; this.meshes = [m]; this.items = []; m.customDepthMaterial = depthMat; m.name = 'green:' + name; m.receiveShadow = m.castShadow = true; m.count = 0; m.visible = false; m.renderOrder = 2; scene.add(m); this.n = 0; }
  begin() { this.n = 0; this.items = []; }
  /** tree: 0 a plant, .3 a shrub on wild ground, 1 a tree of the town, 2 one of the woods. */
  add(o, tree, reach) { const i = this.n; if (i >= this.max) return false; const M = this.m.instanceMatrix.array, k = i * 16, c = Math.cos(o.yaw), s = Math.sin(o.yaw), w = o.sx, h = o.sy; M[k] = c * w; M[k + 1] = 0; M[k + 2] = s * w; M[k + 4] = 0; M[k + 5] = h; M[k + 6] = 0; M[k + 8] = -s * w; M[k + 9] = 0; M[k + 10] = c * w; M[k + 12] = o.x; M[k + 13] = o.y; M[k + 14] = o.z; M[k + 15] = 1; const A = this.I.array; A[i * 4] = o.tint; A[i * 4 + 1] = reach; A[i * 4 + 2] = tree; A[i * 4 + 3] = o.phase; this.items.push(o); this.n++; return true; }
  end() { const m = this.m; m.count = this.n; m.visible = this.n > 0; if (this.n) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, this.n * 16); m.instanceMatrix.needsUpdate = true; this.I.clearUpdateRanges(); this.I.addUpdateRange(0, this.n * 4); this.I.needsUpdate = true; } }
}

/** The trees of the woods (woods.js) in copies of their own, because they are many: whole ones close by, and a few large cards of each to WOOD.b. */
class Stand {
  constructor(scene, k) { const g = k.geo, R = g.userData; this.near = new Copies(scene, g, R.a, 90, k.id + k.v + ':wood'); this.mid = new Copies(scene, g, R.w, 520, k.id + k.v + ':wood mid'); this.mid.m.renderOrder = 2.2; /* from near to far, so that what is hidden is not worked out */ for (const [q, a] of [[this.near, R.a], [this.mid, R.w]]) { q.m.onBeforeShadow = () => q.g.setDrawRange(R.c[0], R.c[1]); q.m.onBeforeRender = () => q.g.setDrawRange(a[0], a[1]); } }
}
/** One kind of tree or plant: near copies, thinned copies, and shapes that only throw a shadow. */
class Kind {
  constructor(scene, id, v, geo, o) { this.id = id; this.v = v; this.geo = geo; this.o = o; const R = geo.userData; this.near = new Copies(scene, geo, R.a, o.max ?? 36, id); this.mid = new Copies(scene, geo, R.b, o.maxMid ?? 170, id + ':mid'); this.all = [this.near, this.mid]; for (const [q, a] of [[this.near, R.a], [this.mid, R.b]]) { q.m.onBeforeShadow = () => q.g.setDrawRange(R.s[0], R.s[1]); q.m.onBeforeRender = () => { const w = q === this.mid && !G.uFull.value ? R.b2 : a; q.g.setDrawRange(w[0], w[1]); }; }
    if (o.pic && !o.see) { const f = this.far = new Copies(scene, geo, R.c, 260, id + ':shade'), m = f.m; m.onBeforeShadow = () => { m.count = f.n; }; m.onBeforeRender = () => { m.count = 0; }; m.shade = true; m.renderOrder = -5; this.all.push(f); } else { this.mid.m.castShadow = (o.see ?? 60) > 50 && o.shadow !== false; if (o.shadow === false) this.near.m.castShadow = false; } }
}

// ---------- the pictures. Colour is kept multiplied by its cover, so that small versions average correctly; the shader divides it again
export const pic = { tC: { value: null }, tN: { value: null }, uSun: { value: new THREE.Vector3(0, 1, 0) } };
const bakeMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { tLeaf: G.tLeaf, tTilt: G.tTilt, tBark: G.tBark },
  vertexShader: 'in vec3 aC; in vec4 aT, aG; out vec2 vU, vB; out vec3 vN, vP; out vec4 vT; flat out float vK; void main() { vU = uv; vB = aC.xy; vN = normal; vT = vec4(aT.rgb * aT.rgb * 2., aT.a); vK = aG.x; vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: `precision highp sampler2DArray; in vec2 vU, vB; in vec3 vN, vP; in vec4 vT; flat in float vK;
    layout(location=0) out vec4 colour;
    layout(location=1) out vec4 surface; uniform sampler2D tLeaf, tTilt; uniform sampler2DArray tBark;
    void main() { vec3 c = vT.rgb, n = normalize(vN); if (vK < .5) { vec4 t = texture(tLeaf, vU); vec3 fn = normalize(cross(dFdx(vP), dFdy(vP))); if (t.a * smoothstep(.0, .3, abs(fn.z)) < .4) discard; c *= t.rgb; vec3 k = texture(tTilt, vU).rgb; n = normalize(n + vec3(k.x * 2. - 1., 0., k.y * 2. - 1.) * .5); } else if (vK < 6.5) c *= texture(tBark, vec3(vB, vK - 1.)).rgb;
      colour = vec4(sqrt(clamp(c, 0., 1.)), 1.);
      surface = vec4(n * .5 + .5, max(vT.a, .06)); }` });
/** wood: the trees are read out of the bytes of woods.js by the graphics card, a square of uGrid.z trees a side round uGrid.xy, instead of coming as attributes. */
const uKinds = { value: Array.from({ length: 24 }, () => new THREE.Vector4(1, 1, 1, 0)) };
const pictureMat = wood => { const farMat = owns(new THREE.MeshStandardMaterial({ roughness: 1, alphaToCoverage: true, side: THREE.DoubleSide })); farMat.name = wood ? 'green-wood-far' : 'green-far';
farMat.onBeforeCompile = s => {
  if (wood) Object.assign(s.uniforms, woodUniforms, { uGrid, uKinds }); Object.assign(s.uniforms, pic, { uEye: G.uEye, uNight: U.uNight, uWet: U.uWet, tReady: MASK });
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
    ${wood ? `vec4 aP, aQ; vec3 aR; bool k7 = false; varying float vBush; uniform highp vec4 uGrid; uniform vec4 uKinds[24]; ${WOODS_GROUND} ${WOOD_TREE}` : 'attribute vec4 aP, aQ; attribute vec3 aR;'} uniform vec4 uEye; uniform vec3 uSun; varying vec2 vA, vA2; varying float vMix, vFade, vTint, vYaw; varying vec3 vOut; ${IN_TOWN}`)
    .replace('#include <begin_vertex>', `
      ${wood ? `{ int side = int(uGrid.z); ivec2 e = ivec2(uGrid.xy) + ivec2(gl_InstanceID % side, gl_InstanceID / side); highp vec2 at; float h, r, c; uint k = woodTree(e, at, h, r, c); vBush = 0.; if (k == 0u) { gl_Position = vec4(2., 2., 2., 1.); return; } k7 = k == 7u; float aTall = h; if (k7) h = max(h, r * .8); /* a bush is as high as it is half wide, not a plate */ vBush = k7 ? 1. : 0.; vec4 K = uKinds[int(k) * 3 + (k7 ? int(fract(c * 7.31) * 3.) : aTall < ${YOUNG.toFixed(1)} ? 2 : int(fract(c * 7.31) * 2.))]; /* height, crown, size, row */ aP = vec4(at.x, .07, at.y, mod(c * 57., 6.283)); aQ = vec4(r / K.y * .97, h / K.x, K.w, c); aR = vec3(K.z, K.y, 2.); }` : ''}
      float landOwn = abs(aR.z - 1.) < .5 ? 0. : landAt(aP.xz); /* those beyond the map know their true height */ vec2 to = cameraPosition.xz - aP.xz; float d = length(vec3(uEye.xy - aP.xz, uEye.z)), flat_ = length(to), up = cameraPosition.y - landOwn - aP.y - aQ.y * aR.x * .4; vec2 dir = to / max(flat_, .01); bool top = up > flat_ * ${wood ? '(k7 ? .9 : 1.6)' : '.95'}; float lean = ${wood ? 'top ? 0. : smoothstep(.15, 1.6, up / max(flat_, .01)) * .95' : '0.'};
      vFade = aR.z > 1.5 ? smoothstep(${WOOD.b.toFixed(1)}, ${(WOOD.b + 8).toFixed(1)}, d) : aR.z > .5 ? smoothstep(24., 40., d) : smoothstep(${(FAR.b - 6).toFixed(1)}, ${FAR.b.toFixed(1)}, d); ${wood ? 'vFade *= 1. - smoothstep(.8, 1., distance(aP.xz, (uGrid.xy + uGrid.z * .5) * uWoods.w + uWoods.xy) / (uGrid.z * .5 * uWoods.w));' : ''} vYaw = aP.w; vTint = aQ.w;
      vec3 transformed; vec2 c = position.xy; float w = aR.x * aQ.x, h = aR.x * aQ.y, a = atan(dir.x, dir.y) + aP.w, k = mod(a / 6.2831853 * ${VIEWS.toFixed(1)}, ${VIEWS.toFixed(1)}), f0 = floor(k), row = aQ.z * ${(VIEWS + 1).toFixed(1)};
      vec2 q = vec2(c.x + .5, c.y); if (top) { f0 = ${VIEWS.toFixed(1)}; vec2 r = vec2(c.x, c.y - .5) * aR.x; float cs = cos(aP.w), sn = sin(aP.w); r *= vec2(aQ.x, aQ.x); transformed = aP.xyz + vec3(cs * r.x + sn * r.y, h * .55, sn * r.x - cs * r.y); vMix = 0.; } else { transformed = aP.xyz + vec3(dir.y * c.x * w, (c.y - .02) * h, -dir.x * c.x * w); vMix = smoothstep(.3, .7, fract(k)); ${wood ? 'float tall = (c.y - .02) * h; transformed.xz = aP.xz + (transformed.xz - aP.xz) - dir * tall * sin(lean) * .8; transformed.y = aP.y + tall * mix(1., cos(lean) + .25, step(.01, lean)) ; /* seen from above it leans back, so that it still faces the eye */' : ''} }
      ${wood ? 'if (k7 && top) { float l = length(vec2(up, flat_)); vec3 v = vec3(-dir.x * up, flat_, -dir.y * up) / l; transformed = aP.xyz + vec3(0., h * .4, 0.) + (vec3(dir.y, 0., -dir.x) * (cos(aP.w) * c.x - sin(aP.w) * (c.y - .5)) + v * (sin(aP.w) * c.x + cos(aP.w) * (c.y - .5))) * w * 1.3; } // bushes from the air: round heads turned to the eye' : ''}
      ${wood ? 'transformed += normalize(cameraPosition - transformed - vec3(0., landOwn, 0.)) * aR.y * aQ.x * 1.1;' : ''} // forward along the line of sight by the depth of its crown, or a slope behind it swallows half
      if (vFade <= 0. || d > 2600. || abs(aR.z - 1.) < .5 && inTown(aP.xz)) transformed = vec3(0., -900., 0.);
      float t0 = row + f0, t1 = row + (top ? f0 : mod(f0 + 1., ${VIEWS.toFixed(1)})); vec2 g = vec2(${COLS.toFixed(1)}, ${ROWS.toFixed(1)}), e = clamp(q, 1. / ${PX}., 1. - 1. / ${PX}.); vA = (vec2(mod(t0, g.x), floor(t0 / g.x)) + e) / g; vA2 = (vec2(mod(t1, g.x), floor(t1 / g.x)) + e) / g;`)
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);').replace('#include <worldpos_vertex>', 'vOut = uSun * aR.y * aQ.x * 1.25; vec4 worldPosition = vec4(transformed + vOut + vec3(0., vLand, 0.), 1.);');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n uniform sampler2D tC, tN; uniform float uNight, uWet; varying vec2 vA, vA2; varying float vMix, vFade, vTint, vYaw; varying vec3 vOut; ${wood ? 'varying float vBush;' : ''} vec4 gN; float gLeafy; ${NOISE} ${TINT}`).replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + LIGHT)
    .replace('#include <map_fragment>', `
      if (vFade < 1. && lGrain(lDot) < 1. - vFade) discard; /* the dots that mat.js gives up, not the same ones: or one saw through every tree between the two distances */ vec4 c = mix(texture2D(tC, vA, -.4), texture2D(tC, vA2, -.4), vMix); if (c.a < .08) discard; vec2 px = dFdx(vA) * vec2(${COLS * PX}., ${ROWS * PX}.), py = dFdy(vA) * vec2(${COLS * PX}., ${ROWS * PX}.); float lod = max(0., .5 * log2(max(dot(px, px), dot(py, py))) - .6 + ${LITE ? '1.' : '0.'});
      gN = mix(texture2D(tN, vA, -.4), texture2D(tN, vA2, -.4), vMix) / c.a; c.rgb /= c.a; float a = clamp((c.a - max(.22, .42 - lod * .05)) / max(fwidth(c.a), .25) + .5, 0., 1.); if (a < .05) discard; c.rgb *= c.rgb; gLeafy = smoothstep(.03, .13, (c.g - c.r) / max(c.g, .01)); diffuseColor = vec4(c.rgb * mix(vec3(1.), treeTint(vTint) * mix(1., .82, uWet)${wood ? ` * mix(${DRY}, vec3(1.), vBush) * ${MOONLIT}` : ''}, gLeafy), a); // the tint of a tree is for its leaves, not for the trunk`)
    .replace('#include <alphatest_fragment>', '').replace('#include <normal_fragment_begin>', 'vec3 wn = normalize(gN.xyz * 2. - 1.); { float cs = cos(vYaw), sn = sin(vYaw); wn = vec3(cs * wn.x - sn * wn.z, wn.y, sn * wn.x + cs * wn.z); } vec3 normal = normalize((viewMatrix * vec4(wn, 0.)).xyz), nonPerturbedNormal = normal; float faceDirection = 1.;')
    .replace('#include <lights_physical_fragment>', '').replace('#include <lights_fragment_begin>', `float leafy = gLeafy; gOut = vOut; ${wood ? 'gWild = 1.;' : ''} // trunks and limbs do not glow, and stand in the shade of the crown
      reflectedLight.directDiffuse = greenLight(diffuseColor.rgb * mix(.3, .64, clamp(gN.a * 1.1, 0., 1.)) * mix(.8, 1., leafy), normal, normalize(vViewPosition), .36 * leafy, gN.a, 0., -vViewPosition, normal);`).replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '').replace('#include <aomap_fragment>', '');
}; farMat.customProgramCacheKey = () => farMat.name; return farMat; };
const farMat = pictureMat(false), woodMat = pictureMat(true);

export class Forest {
  constructor(scene) { this.scene = scene; this.kinds = []; this.by = new Map(); this.grid = new Grid(48); this.last = null; const seed = this.pictures([[0, -900, 0, 0]], [[0, 0, 0, 0]], [[1, 1, 0]]); seed.visible = false; scene.add(seed); /* so that its shader is made while loading */ }
  /** Trees as pictures, in one draw. P: x, y, z, yaw; Q: width, height, row on the sheet, tint; R: size, crown, 1 beyond the window. */
  pictures(P, Q, R) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [n, d, c] of [['aP', P, 4], ['aQ', Q, 4], ['aR', R, 3]]) g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(d.flat()), c)); g.instanceCount = P.length; const m = new THREE.Mesh(g, farMat); m.name = 'green:far'; m.receiveShadow = true; m.renderOrder = 1; m.userData.fixed = true; m.userData.spots = new Float32Array(P.flatMap((p, i) => { const wide = R[i][0]; return [p[0], p[1] + (R[i][2] === 1 ? 0 : H(p[0], p[2])) + wide * Q[i][1], p[2], wide * Q[i][0] * .6]; })); return m; }
  /** Grows the shapes of one model file. Returns its kinds, one for each variant. */
  add(id, mod) { if (this.by.has(id)) return this.by.get(id); const g = mod.green, L = []; for (let v = 0; v < (g.variants || 1); v++) { const k = new Kind(this.scene, id, v, g.make(v), g); if (g.pic) { k.row = this.rows = (this.rows ?? -1) + 1; } this.kinds.push(k); L.push(k); } this.by.set(id, L); return L; }
  /** list: {x, y, z, yaw, sx, sy, tint 0..1, phase 0..1, kind: Kind} */
  *plant(c, list) { c.green = list; let n = 0; for (const o of list) { this.grid.add(o, o.x, o.z, o.x, o.z); if (++n % 500 === 0) yield; } const T = list.filter(o => o.kind.o.pic); if (!T.length) return; yield; const m = this.pictures(T.map(o => [o.x, o.y, o.z, o.yaw]), T.map(o => [o.sx, o.sy, o.kind.row, o.tint]), T.map(o => [o.kind.size ?? 20, o.kind.geo.userData.crown?.r ?? 4, 0])); m.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(c.x, 10, c.z), 420); c.put(m); }
  *remove(c) { let n = 0; for (const o of c.green || []) { this.grid.take(o, o.x, o.z, o.x, o.z); if (++n % 500 === 0) yield; } c.green = null; }
  /** Photographs every kind of tree. Called once, while the loading screen is up. */
  bake(r) {
    const K = this.kinds.filter(k => k.o.pic); if (!K.length || pic.tC.value) return; const was = r.getRenderTarget(), auto = r.autoClear, tone = r.toneMapping, col = r.getClearColor(new THREE.Color()), al = r.getClearAlpha(), sh = r.shadowMap.enabled; r.autoClear = false; r.shadowMap.enabled = false; r.setClearColor(0, 0);
    // The same leaves win the depth test in both attachments. Resolve
    // four samples of colour and normals together, once per direction.
    const S = PX * 2;
    const tmp = new THREE.WebGLRenderTarget(S,S,{ count:2, minFilter:THREE.LinearFilter });
    const atlas = new THREE.WebGLRenderTarget(COLS*PX,ROWS*PX,{
      count:2, depthBuffer:false, generateMipmaps:true,
      minFilter:THREE.LinearMipmapLinearFilter, magFilter:THREE.LinearFilter, anisotropy:4
    });
    r.setRenderTarget(atlas);
    for (const t of atlas.textures) t.generateMipmaps = false;
    r.clear();
    const one = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1,1,1,-1,-200,200);
    const tri = new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
      glslVersion:THREE.GLSL3, depthTest:false, depthWrite:false, blending:THREE.NoBlending,
      uniforms:{ tC:{value:tmp.textures[0]}, tN:{value:tmp.textures[1]} },
      vertexShader:'out vec2 u; void main() { u=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader:`in vec2 u;
        uniform sampler2D tC, tN;
        layout(location=0) out vec4 colour;
        layout(location=1) out vec4 surface;
        void main() { colour=texture(tC,u); surface=texture(tN,u); }`
    }));
    const flat = new THREE.Scene(), oc = new THREE.Camera();
    tri.frustumCulled = false;
    flat.add(tri);
    let views = 0;
    for (const k of K) { const b = k.geo.boundingBox, R = Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z), size = k.size = Math.max(R * 2, b.max.y) * 1.03, g = view(k.geo, k.geo.userData.a), m = new THREE.Mesh(g, bakeMat); m.frustumCulled = false; one.add(m);
      for (let v = 0; v <= VIEWS; v++) { const a = v / VIEWS * Math.PI * 2, h = size / 2, tile = k.row * (VIEWS + 1) + v; if (v < VIEWS) { cam.position.set(Math.sin(a) * 60, h * .96, Math.cos(a) * 60); cam.up.set(0, 1, 0); cam.lookAt(0, h * .96, 0); } else { cam.position.set(0, 60, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); } cam.left = cam.bottom = -h; cam.right = cam.top = h; cam.near = -200; cam.far = 200; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
        r.setRenderTarget(tmp);
        r.clear();
        r.render(one,cam);
        const X = (tile % COLS)*PX, Y = Math.floor(tile/COLS)*PX;
        atlas.viewport.set(X,Y,PX,PX);
        atlas.scissor.set(X,Y,PX,PX);
        atlas.scissorTest = true;
        r.setRenderTarget(atlas);
        r.render(flat,oc);
        views++;
      }
      one.remove(m);
    }
    for (const t of atlas.textures) t.generateMipmaps = true;
    r.render(new THREE.Scene(),oc);
    [pic.tC.value,pic.tN.value] = atlas.textures;
    this.scene.userData.treeViews = { views, kinds:K.length, maps:atlas.textures };
    tmp.dispose(); tri.geometry.dispose(); tri.material.dispose(); bakeMat.dispose();
    r.setRenderTarget(was); r.autoClear = auto; r.toneMapping = tone; r.shadowMap.enabled = sh; r.setClearColor(col, al);
  }
  /** Beyond the edge of the city horizon.js stands every tree as a round lump, which is right from the air and looks like a row of green balls from the saddle. Near the edge, and only from the street, the same trees get our pictures instead. */
  beyond(x, z, moved, high) {
    const H = this.scene.userData.horizon; if (!H?.done || !pic.tC.value) return; const E = this.edge ??= new Map();
    let made = 0; if (moved) for (const o of H.tiles) { const q = o.userData; if (q.kind !== 'tree' || q.far) continue; const on = !high && Math.max(0, Math.hypot(q.x - x, q.z - z) - q.r) < 500; let m = E.get(o); if (on && !m) { if (made++) { this.wait = 59; continue; } m = this.lumps(o); E.set(o, m); } /* one square a frame, or the ride would hitch */ if (m) m.visible = on; }
    if (moved) for (const [o, m] of E) if (m && Math.hypot(o.userData.x - x, o.userData.z - z) > 3000) { this.scene.remove(m); m.geometry.dispose(); E.delete(o); } // far behind: made anew when it is wanted
    if (!high) for (const [o, m] of E) if (m.visible) { o.visible = false; if (o.twin) o.twin.visible = false; }
  }
  lumps(o) {
    const a = o.geometry.attributes.iA.array, q = o.userData, by = id => this.by.get(id) || [], K = ['plane_tree', 'stone_pine', 'nettle_tree', 'stone_pine', 'holm_oak', 'tipuana', 'cypress'].map(id => by(id)[0]).filter(Boolean), P = [], Q = [], R = [];
    for (let i = 0; i < a.length; i += 4) { const X = a[i] + q.x, Z = a[i + 2] + q.z, h = hash(Math.round(X * 3), Math.round(Z * 3)); const g = hash(Math.floor(X / 45), Math.floor(Z / 45)), p = .12 + .5 * g * g; if (h > p) continue; const k = K[Math.floor(((g * .7 + h / p * .3) % 1) * K.length)], s = clamp(a[i + 3] * 1.5 / (k.geo.userData.crown?.r ?? 5), .55, 1.1); P.push([X, a[i + 1], Z, h * 60]); Q.push([s, s * (.9 + g * .25), k.row, h / p]); R.push([k.size ?? 20, k.geo.userData.crown?.r ?? 4, 1]); }
    const m = this.pictures(P, Q, R); m.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(q.x, 10, q.z), q.r + 60); m.name = 'green:beyond'; this.scene.add(m); return m;
  }
  /** The woods round the rider. The pictures are laid out anew every 12 m, the rest every 3 m. */
  wood(x, z, rise) {
    const W = this.woods; if (!W?.by) return; for (const k of this.stands) { k.near.begin(); k.mid.begin(); }
    { const r = reachFrom(WOOD.b + 11, rise), low = reachFrom(29, rise); if (r) for (const o of W.near(x, z, r)) { const k = o.kind.stand; if (!(Math.hypot(o.d, rise) < WOOD.a + 3 && k.near.add(o, 2, 0))) k.mid.add(o, 2, 0); } if (low) for (const o of W.bushes(x, z, low)) { const k = o.kind; if (!(Math.hypot(o.d, rise) < 9 && k.near.add(o, .3, k.o.see))) k.mid.add(o, .3, k.o.see); } for (const o of W.wild?.near(x, z, rise) || []) { const k = o.kind, w = k.id === 'garrigue' ? .3 : 0; if (!(Math.hypot(o.d, rise) < 11 && k.near.add(o, w, k.o.see))) k.mid.add(o, w, o.near ? SMALL : k.o.see); } }
    for (const k of this.stands) { k.near.end(); k.mid.end(); }
    const p = this.stood ??= (() => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0; const m = new THREE.Mesh(g, woodMat); m.name = 'green:wood pictures'; m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = 2.5; this.scene.add(m); return m; })();
    for (const [k, L] of [...Object.entries(W.by), [7, W.scrub]]) for (let v = 0; v < 3; v++) { const K = L[v % L.length], u = K.geo.userData; uKinds.value[k * 3 + v].set(u.h, u.crown?.r ?? 3, K.size ?? 20, K.row); }
  }
  /** Where the pictures of the wood stand: round the rider, or from the air round the spot looked at. Called once a frame with the camera. */
  spread(cam) {
    const p = this.stood, w = woodUniforms.uWoods.value; if (!p) return; const d = cam.getWorldDirection(AHEAD), l = Math.hypot(d.x, d.z); let x = cam.position.x, z = cam.position.z, n = 2 * Math.ceil(WOOD.c / w.w); const y = cam.position.y, up = clamp((y - 25) / 60, 0, 1); if (up) { const go = clamp(d.y < -.05 ? y / -d.y * l : 1e4, 0, 420) * up; n = above('wood pictures', y, 1100) ? 0 : 2 * Math.ceil((n + (230 - n) * up) / 2); x += d.x / (l || 1) * go; z += d.z / (l || 1) * go; }
    if (FILM && n) n = Math.max(n, 2 * Math.ceil(WOOD.film / w.w)); { const go = WOOD.ahead * (G.uFull.value ? 1 : .5) * n / 2 * w.w * (1 - up) * Math.min(1, l * 2); x += d.x / (l || 1) * go; z += d.z / (l || 1) * go; } if (!FILM && n && !this.woods.canopy.any(x, z, n / 2 * w.w)) n = 0; /* in town: none */ if (!G.uFull.value) n >>= 1; uGrid.value.set(Math.floor((x - w.x) / w.w - n / 2), Math.floor((z - w.y) / w.w - n / 2), n || 1, 0); p.geometry.instanceCount = n * n; p.visible = n > 0;
  }
  /** Says what the trees of the woods look like: kind of woods.js -> kinds of this forest. */
  dress(by, scrub) { this.stands = [...new Set(Object.values(by).flat())].map(k => k.stand = new Stand(this.scene, k)); this.woods.dress(by, scrub); }
  /** rise: how far the eye is above the street (riseOf). All reaches are true distances, so that trees leave one by one as one climbs. */
  update(x, z, rise = 0) {
    const high = above('trees', rise, 88); G.uEye.value.set(x, z, rise, clamp((rise - 45) / 70, 0, 1)); G.uFull.value = L.lQ.value.x > 1.5 ? 1 : 0; const sun = this.sun ??= this.scene.children.find(o => o.isDirectionalLight); if (sun) pic.uSun.value.copy(sun.position).sub(sun.target.position).normalize();
    const still = this.last && Math.hypot(this.last[0] - x, this.last[1] - z) < 3 && Math.abs(this.last[2] - rise) < 3 && this.high === high; this.beyond(x, z, !still || (this.wait = (this.wait || 0) + 1) % 60 === 0, high); this.woods?.wild?.grow(x, z, rise); if (still) return; this.last = [x, z, rise]; this.high = high; for (const k of this.kinds) for (const c of k.all) c.begin();
    if (rise < SHADE) { const N = []; for (const o of this.grid.near(x, z, reachFrom(SHADE, rise))) { const d = Math.hypot(o.x - x, o.z - z, rise), k = o.kind; if (k.o.pic) { if (d < FAR.b + FAR.band + 3) { o.d = d; N.push(o); } else if (d < SHADE) k.far.add(o, 1, 0); } else if (d < k.o.see + 3) { o.d = d; N.push(o); } } N.sort((a, b) => a.d - b.d); for (const o of N) { const k = o.kind, t = k.o.pic ? 1 : 0; if (!(o.d < FAR.a + 4 && k.near.add(o, t, k.o.see ?? 0))) k.mid.add(o, t, k.o.see ?? 0); } }
    this.wood(x, z, rise);
    for (const k of this.kinds) for (const c of k.all) c.end();
  }
}
