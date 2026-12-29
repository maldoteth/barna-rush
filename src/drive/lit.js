import * as THREE from 'three';
import { U } from '../data.js';
import { LAND, landUniforms } from '../land.js';
import { L, HAZE } from '../light/chunks.js';
import { R } from '../road/map.js';

/** What everything that flies about behind a car shares: the clock of src/drive/extras.js, wetOver (the road is a mirror), and the lamps of the player's car: where it is, which way it points, how bright the brake lamps and the headlamps are. */
export const AIR = { uNow: { value: 0 }, uFrame: { value: 1 / 60 }, uWind: { value: new THREE.Vector2(.55, .28) }, wetOver: { value: 0 }, uCar: { value: new THREE.Vector4(0, 0, 0, 0) }, uLamps: { value: new THREE.Vector2() } };

/** For the vertex shader. lit(p, h, sun, all): the sunlight and the light from all round at p, h metres above the street. haze(p): colour and, in a, how much of what lies behind it comes through. went(p, d): how far a thing at p that moved by d since the last picture has moved on the screen. */
export const LIT = `
${LAND}
${HAZE}
uniform highp sampler2DArray lTown; uniform highp sampler2DArrayShadow lKept; uniform vec4 lMap, lSun, lGlow, lAir; uniform vec3 lSunC, lSky, fogColor; uniform float fogDensity; uniform highp mat4 lWas;
uniform float uNow, uFrame; uniform vec2 uWind, uLamps; uniform vec4 uCar;
layout(std140) uniform Keep { highp vec4 lKeep[23]; };
vec4 town(vec2 p, float k) { return textureLod(lTown, vec3((p - lMap.xy) * lMap.zw, k), 0.); }
float keptSun(vec3 p) {
  if (lKeep[0].w <= 0.) return 1.; int at = lKeep[0].x > .5 ? 12 : 1; vec3 c = vec3(dot(lKeep[at].xyz, p), dot(lKeep[at + 1].xyz, p), dot(lKeep[at + 2].xyz, p)); float s = 1.;
  for (int i = 0; i < 3; i++) { int j = at + (i == 0 ? 3 : i == 1 ? 9 : 5); vec4 b = lKeep[j], e = lKeep[j + 1]; vec2 q = (c.xy - b.xy) * e.x; if (max(abs(q.x), abs(q.y)) > .47) continue; s = min(s, texture(lKept, vec4(q + .5, b.w, (b.z - c.z - .12) * e.y))); if (i == 1) break; }
  return s; }
void lit(vec3 p, float h, out vec3 sun, out vec3 all) {
  vec4 low = town(p.xz, 2.); float shade = low.a * 80., open = town(p.xz, 0.).r; sun = lSunC * smoothstep(-.5, 1.5, h + 1.4 - shade) * step(.01, lSun.w) * keptSun(p) * .3183;
  vec3 lamp = town(p.xz, 3.).rgb; all = lSky * mix(.42, 1.55, open) * (1. - .44 * lAir.y) + low.rgb * low.rgb * lSunC * .16 + lamp * lamp * lAir.y * .57;
  vec2 d = p.xz - uCar.xy; float ahead = dot(d, uCar.zw), side = dot(d, vec2(-uCar.w, uCar.z)); float tail = max(0., -ahead - 1.9); all += vec3(1.6, .06, .03) * uLamps.x * step(1.9, -ahead) * exp(-tail * .9) * exp(-pow(max(0., abs(side) - .75), 2.) * 1.6) * exp(-(h - .8) * (h - .8) * .8);
  float front = ahead - 2.1; all += vec3(1., .95, .86) * uLamps.y * step(0., front) * (1. - smoothstep(.2, 1., abs(side) / (1. + max(0., front) * .4))) / (1. + front * front * .06) * (1. - smoothstep(.5, 1.6, h)) * 2.4; }
vec4 haze(vec3 p) { vec3 v = p - cameraPosition; float k = exp(-hazeDepth(v, cameraPosition.y, fogDensity, max(lAir.x, 1.))); return vec4(hazeAt(normalize(v), fogColor, lSun.xyz, lGlow), k); }
vec2 went(vec3 p, vec3 d) { vec3 e = p - cameraPosition; vec4 a = lWas * vec4(e, 1.), b = lWas * vec4(e - d, 1.); return min(a.w, b.w) > .05 ? (a.xy / a.w - b.xy / b.w) * .5 : vec2(0.); }`;

/** For the fragment shader. soft(z, reach): 0 where something solid stands right behind a place z metres from the eye, 1 where there are reach metres of air; asks the last picture, because this one is still being drawn. put(c, a, go, flash): colour, already multiplied by how much it covers. */
export const PUT = `
uniform highp sampler2D tPrevD; uniform vec3 uLens; uniform float wetOver;
float soft(float z, float reach) { if (uLens.x < .5) return 1.; vec2 size = vec2(textureSize(tPrevD, 0)); float d = texture2D(tPrevD, gl_FragCoord.xy / size * (uLens.x > 1.5 ? .5 : 1.)).r; if (uLens.x < 1.5) { d = d * 2. - 1.; d = 2. * uLens.y * uLens.z / (uLens.z + uLens.y - d * (uLens.z - uLens.y)); } return clamp((d - z) / reach, 0., 1.); }
void put(vec3 c, float a, vec2 go, float flash) { gl_FragColor = vec4(c, a);
#ifdef MANY_OUT
  pc_face = vec4(.5 * a, .5 * a, -flash, a) * (1. - wetOver); pc_go = vec4(go * a, 0., a);
#endif
}`;

/** A material for things in the air. What it covers no longer mirrors and is not shaded by the corners behind it; over a wet road, where the finishing pass reads the alpha of the picture as dryness, that is said the other way round (see compose() in src/light/finish.js). */
export function airy(name, uniforms, vertexShader, fragmentShader) {
  const m = new THREE.ShaderMaterial({ name, uniforms: { fogColor: { value: new THREE.Color() }, fogDensity: { value: 0 }, fogNear: { value: 1 }, fogFar: { value: 1000 }, ...L, ...landUniforms, ...AIR, tPrevD: R.tPrevD, uLens: R.uLens, tN: R.tN, ...uniforms }, vertexShader: LIT + vertexShader, fragmentShader: PUT + fragmentShader, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquationAlpha: THREE.ReverseSubtractEquation, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
  return m;
}
/** To be called once a step, with how wet the road is. */
export function wetness(materials) { const wet = +(U.uWet.value > .3); if (AIR.wetOver.value === wet) return; AIR.wetOver.value = wet; for (const m of materials) m.blendEquationAlpha = wet ? THREE.AddEquation : THREE.ReverseSubtractEquation; }
