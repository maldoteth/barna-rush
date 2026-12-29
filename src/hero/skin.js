import * as THREE from 'three';
import { U } from '../data.js';
import { DROPS, fineTile } from './wet.js';
export const texture = (im, srgb) => { const t = new THREE.Texture(im); t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
export const STIR = { uStory: { value: 0 }, uStir: { value: 0 }, uFlap: { value: 0 }, uSway: { value: new THREE.Vector3() }, uEyes: { value: 0 }, uHelm: { value: 0 }, uBare: { value: 0 } };
export const DYE = { uTop: { value: new THREE.Color(0xd9930f) }, uBottom: { value: new THREE.Color(0x36486b) }, uShoes: { value: new THREE.Color(0xe4e0d6) }, uSkin: { value: new THREE.Color(1, 1, 1) } };
const CLOTH = 'float dye = clamp((1. - cl.a) * 2.008, 0., 1.); diffuseColor.rgb = mix(cl.rgb, (vKind < 2.5 ? uTop : vKind < 3.5 ? uBottom : uShoes) * cl.rgb / .2140, dye);';
/** Hands of another skin: nails and palms stay a little lighter. */
const SKINNED = 'diffuseColor.rgb *= mix(uSkin, sqrt(uSkin), .5 * smoothstep(.50, .78, diffuseColor.g));';
/** People see a face by a warm lamp or a low sun as skin, not as orange: her own light is part of the way back to white. In front of three's own lines for one light. */
const EYE_USED = 'directLight.color = mix(directLight.color, vec3(dot(directLight.color, vec3(.33, .52, .15))) * vec3(1.07, .99, .92), gSkin > 0. ? .58 : .42); ';
/** Shade in folds and corners, painted beforehand: soft light loses most of it, sun a little, and what comes back is tinted by the thing itself. occ: GLSL for 0 shut .. 1 open */
export const OCCLUDE = occ => `{ float occ = ${occ}; vec3 a = 2.0404 * material.diffuseColor - .3324, b = -4.7951 * material.diffuseColor + .6417, c = 2.7552 * material.diffuseColor + .6903; reflectedLight.indirectDiffuse *= max(vec3(occ), ((occ * a + b) * occ + c) * occ); reflectedLight.directDiffuse *= mix(1., occ, .45); float so = clamp(pow(max(dot(normal, normalize(vViewPosition)), 0.) + occ, exp2(-16. * material.roughness - 1.)) - 1. + occ, 0., 1.); reflectedLight.indirectSpecular *= so * occ; reflectedLight.directSpecular *= mix(1., occ, .7); }`;
/** Skin under one light: red creeps furthest into the shade, a thin finger glows with the light behind it, and the oil on it shines twice, once broad and once tight. thin: GLSL, 0 deep flesh .. 1 a finger tip */
const FLESH = thin => `{ float wl = dot(geometryNormal, directLight.direction); reflectedLight.directDiffuse += directLight.color * max(vec3(0.), (wl + vec3(.34, .17, .12)) / (1. + vec3(.34, .17, .12)) - dotNL) * vec3(.86, .66, .58) * BRDF_Lambert(material.diffuseColor); float thru = ${thin} * (pow(clamp(dot(geometryViewDir, -normalize(directLight.direction + geometryNormal * .35)), 0., 1.), 3.) * .8 + .3 * clamp(-wl, 0., 1.)); reflectedLight.directDiffuse += directLight.color * thru * vec3(.62, .13, .055) * uSkin * RECIPROCAL_PI; }`;
/** The skin of her hands over the bars, and with `arm`, { turn, fold } of the sleeves, of bare arms that go with them. This picture is painted lighter than the face, which shows on dark skin: there it is taken down a little more. map and relief from tools/hero/grip-bake.mjs */
export function handSkin(map, normalMap, arm) { const m = new THREE.MeshStandardMaterial({ map, normalMap }); m.name = arm ? 'herArms' : 'herHands'; m.customProgramCacheKey = () => 'herHands5' + !!arm; m.onBeforeCompile = s => { s.uniforms.uWet = U.uWet; s.uniforms.uBare = STIR.uBare; s.uniforms.uSkin = DYE.uSkin; s.uniforms.tFine = { value: fineTile() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float thin; varying float vThin; varying vec3 vP, vPn;' + (arm ? 'attribute float aH; attribute vec3 by; attribute vec2 what; uniform mat4 uTurn; uniform vec2 uFold;' : 'attribute float cuff; varying float vCuff;')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvThin = thin; vP = position; vPn = normal;' + (arm ? 'transformed = mix(transformed, (uTurn * vec4(transformed, 1.)).xyz, aH) + by * (what.y > 0. ? uFold.y : uFold.x);' : 'vCuff = cuff;')); if (arm) { s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize(mix(objectNormal, mat3(uTurn) * objectNormal, aH));'); s.uniforms.uTurn = { value: arm.turn }; s.uniforms.uFold = { value: arm.fold }; }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vThin; varying vec3 vP, vPn; uniform float uWet; uniform vec3 uSkin; uniform sampler2D tFine; uniform float uBare; vec4 hN; const float gSkin = 1.;\n' + (arm ? '' : 'varying float vCuff;\n') + DROPS)
      .replace('#include <roughnessmap_fragment>', 'hN = texture2D(normalMap, vNormalMapUv); vec4 fi = texture2D(tFine, vMapUv * ' + (arm ? 'vec2(38., 95.)' : '26.') + ') - .5; ' + (arm ? '' : 'hN.b = mix(hN.b, max(hN.b, .9), vCuff * uBare);') + ' hN.xy = (hN.xy - .5) * 1.45 + .5 + fi.rg * .2; hN.b = pow(hN.b, 1.35); diffuseColor.rgb = max(vec3(0.), mix(vec3(.655, .392, .27), diffuseColor.rgb, 1.45)) * mix(vec3(.74, .5, .44), vec3(1.), smoothstep(.25, .95, hN.b)); ' + SKINNED + ' diffuseColor.rgb *= pow(dot(uSkin, vec3(.3, .59, .11)), .7); float roughnessFactor = clamp(hN.a * .86 + (fi.r + fi.g) * .15, .05, 1.); if (uWet > .1) { roughnessFactor *= 1. - .35 * uWet; vec3 d = dropsOn(abs(vPn.y) > .55 ? vP.xz : vP.yz, uWet * .5); hN.xy -= d.xy * .17 * d.z; roughnessFactor = mix(roughnessFactor, .06, d.z); }')
      .replace('#include <normal_fragment_maps>', 'vec3 mapN = vec3(hN.xy * 2. - 1., 0.); mapN.z = sqrt(max(.02, 1. - dot(mapN.xy, mapN.xy))); normal = normalize(tbn * mapN);')
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('RE_Direct_Physical( const in IncidentLight directLight', 'RE_Direct_Physical( in IncidentLight directLight').replace('vec3 irradiance = dotNL * directLight.color;', EYE_USED + 'vec3 irradiance = dotNL * directLight.color; ' + FLESH('vThin')))
      .replace('#include <aomap_fragment>', OCCLUDE('hN.b')); }; return m; }
let M = null;
export function looks() { return M ??= fabric(STIR, DYE); }
// Shape the fine folds in the undeformed garment, so the weave follows the
// skeleton. Differentiate in view space and fade each ridge before it aliases.
const TAILOR = /* glsl */ `
  vec3 p = vTailor;
  float sleeve = smoothstep(.16,.27,abs(p.x));
  float elbow = sleeve*(1.-smoothstep(.035,.22,abs(p.y-1.10)));
  float lap = (1.-sleeve)*(1.-smoothstep(.018,.19,abs(p.y-.947)));
  float knee = 1.-smoothstep(.024,.20,abs(p.y-.51));
  float ankle = 1.-smoothstep(.016,.109,abs(p.y-.162));
  float textile = uStory * step(1.5,vKind) * (1.-step(3.5,vKind));
  float seam = abs(abs(p.x)-.105);
  float phase = p.y*88. + (p.z*34. + seam*22.)*cos(19.*p.y) + 2.8*sin(p.z*18.+abs(p.x)*11.);
  float fold = sin(phase+.48*sin(phase*.47)) + .35*sin(1.86*phase+2.);
  float weight = textile * (.19 + elbow*.91 + knee*.63 + ankle*.86 + lap*.74);
  float foldMask = 1.-smoothstep(.68,2.88,fwidth(phase));
  float height = .00235*weight*fold;
  vec3 dx = -dFdx(vViewPosition), dy = -dFdy(vViewPosition);
  vec3 a = cross(dy,normal), b = cross(normal,dx);
  float scale = dot(dx,a);
  vec3 tilt = sign(scale)*(a*dFdx(height) + b*dFdy(height))/max(abs(scale),1.e-9);
  normal = normalize(normal - tilt*foldMask*inversesqrt(1.+2.8*dot(tilt,tilt)));
  float ridge = clamp(fold*weight*foldMask,-1.,1.);
  diffuseColor.rgb *= 1. + min(0.,ridge)*.17 + max(0.,ridge)*.078;
  // Diagonal twill on denim, cross-knit on jackets. Stop at the thread scale.
  vec2 panel = vec2(p.x+p.z*.5,p.y);
  vec2 warp = mat2(.8,.6,-.6,.8)*panel*1370.;
  float threads = 1.-smoothstep(.65,3.,max(fwidth(warp.x),fwidth(warp.y)));
  float yarn = sin(warp.y)*mix(cos(warp.x),1.,step(2.5,vKind));
  diffuseColor.rgb *= 1.+textile*yarn*threads*.117;
`;

export function fabric(stir = THREE.UniformsUtils.clone(STIR), dye = THREE.UniformsUtils.clone(DYE)) {
  const blank = new THREE.DataTexture(new Uint8Array([128, 128, 255, 200]), 1, 1); blank.needsUpdate = true; const white = new THREE.DataTexture(new Uint8Array([170, 120, 90, 255]), 1, 1); white.needsUpdate = true;
  const body = new THREE.MeshStandardMaterial({ map: white, normalMap: blank, roughness: 1, metalness: 0, side: THREE.DoubleSide }); body.name = 'hero'; body.shadowSide = THREE.DoubleSide; body.onBeforeCompile = s => { Object.assign(s.uniforms, stir, dye, { uWet: U.uWet, tFine: { value: fineTile() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind; varying float vKind, vCut, vUnderarm; uniform float uStir, uFlap, uEyes, uStory; varying vec3 vTailor;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vTailor = position;
      // The soft parts of the jacket and jeans compress at cuffs, elbows and knees.
      float clothPanel = uStory * step(1.5,kind) * (1.-step(3.5,kind));
      float sidePanel = smoothstep(.16,.33,abs(position.x));
      float elbow = sidePanel * (1.-smoothstep(.0,.18,abs(position.y-1.11)));
      float kneeBand = 1.-smoothstep(.0,.14,abs(position.y-.49));
      float ankle = 1.-smoothstep(.0,.10,abs(position.y-.155));
      float waist = 1.-smoothstep(.0,.135,abs(position.y-1.0));
      float pinch = position.y*78. + abs(position.x)*23. + position.z*19.;
      float tuck = sin(pinch + .52*sin(pinch*.58) + .29*uStir*sin(uFlap));
      transformed += objectNormal*clothPanel*(.0038*elbow+.0032*kneeBand+.0026*ankle+.0033*waist)*tuck;
      vUnderarm = kind == 2. ? smoothstep(.08, .125, abs(position.x)) * smoothstep(1.16, 1.23, position.y) * (1. - smoothstep(1.36, 1.43, position.y)) * (1. - smoothstep(.07, .14, abs(position.z))) : 0.;
      vKind = kind; vCut = uEyes * step(1.475, position.y) * step(abs(position.x), .15); if (abs(kind - 1.) > .5) { float m = smoothstep(.95, 1.3, position.y) * (.35 + .65 * smoothstep(-.02, .14, position.z)) + .35 * smoothstep(.8, .3, position.y) * smoothstep(.12, .3, position.y); transformed += objectNormal * uStir * m * .0055 * (sin(position.y * 46. + position.x * 19. + uFlap) + .6 * sin(position.y * 83. - position.x * 41. + uFlap * 1.7)); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vKind, vCut, vUnderarm; uniform float uWet, uStory; varying vec3 vTailor; uniform vec3 uTop, uBottom, uShoes, uSkin; uniform sampler2D tFine; float gSkin; vec4 gFine;').replace('#include <map_fragment>', `if (vCut > .5) discard;\nbool faces = gl_FrontFacing || dot(vNormal, vViewPosition) > 0.;\nvec4 cl = texture2D(map, vMapUv); diffuseColor.rgb = cl.rgb; if (vKind < 1.5) { ${SKINNED} } else { ${CLOTH} } if (!faces) diffuseColor.rgb *= .5;`).replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing', 'faces'))
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('RE_Direct_Physical( const in IncidentLight directLight', 'RE_Direct_Physical( in IncidentLight directLight').replace('vec3 irradiance = dotNL * directLight.color;', EYE_USED + 'vec3 irradiance = dotNL * directLight.color; if (gSkin > 0.) { float wl = dot(geometryNormal, directLight.direction); reflectedLight.directDiffuse += gSkin * directLight.color * max(vec3(0.), (wl + vec3(.3, .19, .15)) / (1. + vec3(.3, .19, .15)) - dotNL) * vec3(.74, .7, .66) * BRDF_Lambert(material.diffuseColor); }'))
      .replace('#include <roughnessmap_fragment>', 'vec4 hN = texture2D(normalMap, vNormalMapUv); gSkin = step(.5, vKind) * step(vKind, 1.5); gFine = texture2D(tFine, vMapUv * mix(20., 38., gSkin)) - .5; float roughnessFactor = hN.a; if (gSkin > .5) { roughnessFactor = clamp(roughnessFactor * 1.06 + .03 + (gFine.r + gFine.g) * .12, .05, 1.); diffuseColor.rgb *= 1. - .16 * vec3(.7, 1., 1.) * clamp(-(gFine.r + gFine.g), 0., 1.); } else { roughnessFactor = mix(roughnessFactor, roughnessFactor * .45, uWet * .8); float hem = 1. - smoothstep(.84,1.18,vTailor.y); float knuckle = smoothstep(.17,.33,abs(vTailor.x)); float knee = 1.-smoothstep(.0,.175,abs(vTailor.y-.49)); float folds = .35 + .5*knee + .3*knuckle + .35*hem; float ridge = sin(vTailor.y * 76. + vTailor.x*20. + vTailor.z*29.); float crease = ridge * (.45 + .55 * sin(vTailor.y*36. + vTailor.z*34.)); float wear = (gFine.b + gFine.a)*.12 + (hN.b-.87)*.38; float cotton = 1.-smoothstep(3.1,3.8,vKind); float fade = cotton*(.07*knee + .04*hem + .035*knuckle); diffuseColor.rgb *= 1. + uStory*(wear + .14 * crease * folds + fade); hN.y += .048*uStory*folds*crease; roughnessFactor = mix(roughnessFactor, clamp(roughnessFactor+.1*wear,.38,.94),uStory*(1.-uWet)); }')
      .replace('#include <normal_fragment_maps>', 'vec3 mapN = vec3(hN.xy * 2. - 1., 0.); mapN.xy += gSkin > .5 ? gFine.rg * .3 : gFine.ba * (.34 + .14*uStory); mapN.z = sqrt(max(.01, 1. - dot(mapN.xy, mapN.xy))); normal = normalize(tbn * mapN);' + 'if (uStory > .5) {' + TAILOR + '}')
      .replace('#include <aomap_fragment>', `float occ = mix(hN.b, 1., .86 * vUnderarm); { vec3 a = 2.0404 * material.diffuseColor - .3324, b = -4.7951 * material.diffuseColor + .6417, c = 2.7552 * material.diffuseColor + .6903; vec3 ob = max(vec3(occ), ((occ * a + b) * occ + c) * occ); reflectedLight.indirectDiffuse *= ob; reflectedLight.directDiffuse *= mix(1., occ, .35) * smoothstep(.04, .3, occ); float so = clamp(pow(max(dot(normal, normalize(vViewPosition)), 0.) + occ, exp2(-16. * material.roughness - 1.)) - 1. + occ, 0., 1.); reflectedLight.indirectSpecular *= so * occ; reflectedLight.directSpecular *= mix(1., occ, .7);
        // Dye softens white glints at grazing angles. Water flattens the nap.
        float cloth = uStory * step(1.5,vKind) * (1.-step(3.5,vKind)) * (1.-.86*uWet);
        vec3 pigment = sqrt(max(diffuseColor.rgb,vec3(.01)));
        reflectedLight.directSpecular *= mix(vec3(1.),.29+.48*pigment,cloth);
        reflectedLight.indirectSpecular *= mix(vec3(1.),.46+.47*pigment,cloth);
        float velvet = 1.-saturate(dot(normal,geometryViewDir)); reflectedLight.indirectDiffuse += cloth*occ*velvet*velvet*pigment*.072; if (gSkin > .5) { float e = 1. - clamp(dot(geometryNormal, geometryViewDir), 0., 1.); reflectedLight.indirectDiffuse *= 1. + vec3(.55, .42, .34) * e * e * e; /* the fine down on skin catches the light at its edge */ } }`); };
  return { body, stir, dye }; }
