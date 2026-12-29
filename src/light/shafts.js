import * as THREE from 'three';
import { pass, v, v2, v4, VIEW, GRAIN } from './pass.js';
import { L, KEEP } from './chunks.js';
import { MIST, mistUniforms } from './mist.js';

/** Sunshine that hangs in the air: walks along the view through the kept shadows (kept.js) and adds up the lit stretches, brightest towards the sun. Haze itself is laid on by the materials; `thick` is only what trees and houses cut out of it. The mist under trees (mist.js) is laid on here: `mist` is how much of it one metre holds. It takes light from what lies behind it and from the sunbeams on their way down, so that these fade into it. rgb: the light that is added; a: the share of the light behind that comes through. */
export const shafts = () => pass({ tZ: v(null), P: v4(), eye: v(new THREE.Vector3()), back: v(new THREE.Matrix3()), sun: v(new THREE.Vector3()), light: v(new THREE.Vector3()), sky: L.lSky, thick: v(0), mist: v(0), tick: v(0), lKept: L.lKept, ...mistUniforms }, `uniform highp sampler2D tZ; uniform highp vec3 eye; uniform mat3 back; uniform vec3 sun, light, sky; uniform float thick, mist, tick; uniform highp sampler2DArrayShadow lKept;
  ${KEEP} ${VIEW} ${GRAIN} ${MIST}
  float seen(vec3 c, int a, float rim) { vec4 b = lKeep[a], s = lKeep[a + 1]; if (s.x <= 0.) return -1.; vec2 q = (c.xy - b.xy) * s.x; if (max(abs(q.x), abs(q.y)) > rim) return -1.; return texture(lKept, vec4(q + .5, b.w, (b.z - c.z - .3) * s.y)); }
  float lit(vec3 w, vec3 sway, float j) {
    vec3 c = sunward(1, w); float rim = .4 + .09 * j, k = seen(c, 4, rim); if (k == 0.) return 0.;
    if (k > 0.) { float leaves = seen(c - sway, 10, .495); if (leaves >= 0.) return k * leaves; }
    k = seen(c, 6, rim); return max(k < 0. ? seen(c, 8, .495) : k, 0.);
  }
  float forward(float g, float s) { return (1. - g * g) / pow(1. + g * g - 2. * g * s, 1.5) * .0796; }
  void main() {
    vec3 ray = vp(u, 1.), d = back * ray, glow = vec3(0.); float far = min(texture2D(tZ, u).r, 150.), long_ = length(ray), s = max(dot(d / long_, sun), 0.), j = grain(gl_FragCoord.xy, tick), through = 1., m = mist * lKeep[0].w;
    vec3 beam = light * (forward(.72, s) + .02), soft = light * (forward(.6, s) + .02), sway = sunward(1, stir(eye + d * min(far, 14.)));
    const int N = 24; for (int i = 0; i < N; i++) {
      float a = (float(i) + j) / float(N), w = (2. * float(i) + 1.) / float(N * N) * far * long_; vec3 p = eye + d * a * a * far; float k = lit(p, sway, j);
      glow += beam * (k * thick * w * through);
      if (m > 0.) { float q = mistAt(p, lKeep[0].y) * m, stay = exp(-q * w); glow += (soft * (k * exp(-q * MIST_DEEP / max(sun.y, .12))) + sky * .1) * ((1. - stay) * through); through *= stay; }
    }
    gl_FragColor = vec4(glow, through);
  }`);

/** Evens the shafts out along the way they run, which leaves their edges sharp, and keeps them behind whatever stands before them. to: where the sun stands, seen from the eye. */
export const soften = () => pass({ t: v(null), tZ: v(null), res: v2(), P: v4(), to: v(new THREE.Vector3()) }, `uniform sampler2D t; uniform highp sampler2D tZ; uniform vec2 res; uniform vec4 P; uniform vec3 to;
  void main() {
    float z = min(texture2D(tZ, u).r, 150.), w = 0.; vec4 s = vec4(0.); vec2 way = (to.xy / P.xy + (u * 2. - 1.) * to.z) * res; way /= max(length(way), 1e-3); vec2 side = vec2(-way.y, way.x);
    for (int y = -1; y <= 1; y++) for (int x = -4; x <= 4; x++) { vec2 q = u + (way * float(x) * 1.7 + side * float(y)) / res; float k = (1. - .4 * abs(float(y))) * max(0., 1. - abs(min(texture2D(tZ, q).r, 150.) - z) / (z * .15 + .5)) + 1e-3; s += texture2D(t, q) * k; w += k; } gl_FragColor = s / w;
  }`);
