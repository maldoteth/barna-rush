import * as THREE from 'three';
import { Ring } from './ring.js';
import { AIR, airy } from './lit.js';

/** Small things that fly: glowing metal, water, earth and stones, flakes of paint, leaves. */
export const SPARK = 0, DROP = 1, CLOD = 2, FLAKE = 3, LEAF = 4;

const vertex = `
attribute vec4 originTime, launch, particle, tint; uniform float uDot; varying vec2 vQ; varying vec4 vC; varying vec2 vGo; flat varying vec2 vKind;
mat3 tumble(vec3 a) { vec3 s = sin(a), c = cos(a); return mat3(c.y * c.z, c.y * s.z, -s.y, s.x * s.y * c.z - c.x * s.z, s.x * s.y * s.z + c.x * c.z, s.x * c.y, c.x * s.y * c.z + s.x * s.z, c.x * s.y * s.z - s.x * c.z, c.x * c.y); }
void main() {
  vec3 birth = originTime.xyz, thrown = launch.xyz; float age = uNow - originTime.w, u = age / max(particle.x, .01), what = particle.y, seed = particle.z, size = launch.w; vQ = position.xy; gl_Position = vec4(2., 2., 2., 1.); if (originTime.w <= 0. || age < 0. || u >= 1.) return;
  bool leaf = what > 3.5; float k = leaf ? 2.2 : what > .5 && what < 1.5 ? .9 : .5, e = exp(-k * age), reach = (1. - e) / k; vec3 p = birth.xyz + thrown.xyz * reach, v = thrown.xyz * e; float lying = 0.;
  if (leaf) { float idle = age - reach; p.xz += uWind * idle * .8 + vec2(sin(age * 5. + seed * 40.), cos(age * 4.3 + seed * 31.)) * .10 * min(idle * 2., 1.); p.y = birth.y + thrown.y * reach - .62 * idle + .05 * sin(age * 7. + seed * 9.); lying = smoothstep(.05, .0, p.y); p.y = max(p.y, .014); }
  else { float up = thrown.y, hard = sqrt(up * up + 19.62 * birth.y), land = (up + hard) / 9.81; if (age < land) { p.y = birth.y + up * age - 4.905 * age * age; v.y = up - 9.81 * age; } else { float t = age - land, w = hard * (what < .5 ? .42 : what < 1.5 ? 0. : .24); p.y = max(0., w * t - 4.905 * t * t); v.y = w - 9.81 * t; if (what > .5 && what < 1.5) return; if (p.y <= 0.) { v = vec3(0.); lying = 1.; } p.xz = birth.xz + thrown.xz * ((1. - exp(-k * land)) / k + (reach - (1. - exp(-k * land)) / k) * .5); } p.y += size * .5; }
  vec3 at = p + vec3(0., landAt(p.xz), 0.); vec4 c = viewMatrix * vec4(at, 1.); float z = -c.z; if (z < .5) return; float dot_ = z * uDot / projectionMatrix[1][1] * 2., thin = min(1., size / dot_), wide = max(size, dot_ * .6), fade = smoothstep(1., what < .5 ? .3 : .8, u);
  if (what < 1.5) { vec2 fast = (viewMatrix * vec4(v, 0.)).xy; float l = length(fast) + 1e-4; vec2 d = fast / l; float far = wide + l * (what < .5 ? .011 : .007); c.xy += d * position.x * far + vec2(-d.y, d.x) * position.y * wide; fade *= thin * mix(1., .55, clamp(l * .06, 0., 1.)); if (what > .5) fade *= smoothstep(.5, 1.6, z); gl_Position = projectionMatrix * c; }
  else { vec3 spin = vec3(seed * 40. + age * (seed - .5) * 26., seed * 91. + age * 9., seed * 17. + age * (fract(seed * 7.) - .5) * 20.); if (leaf) spin = spin * vec3(1. - lying, .35, 1. - lying) + vec3(-1.45 * lying, 0., 0.); vec3 q = tumble(spin) * vec3(position.xy * wide * (leaf ? vec2(1., .72) : vec2(1., .8)), 0.); c = viewMatrix * vec4(at + q, 1.); fade *= mix(thin, 1., .3); gl_Position = projectionMatrix * c; }
  vec3 sun, all, col; lit(at, p.y, sun, all); float into = max(dot(normalize(at - cameraPosition), lSun.xyz), 0.); if (what < .5) col = tint.rgb * mix(1., .25, u) * mix(vec3(1.), vec3(1., .55, .25), u); else if (what < 1.5) col = sun * (.35 + 2.6 * pow(into, 5.)) + all * .9; else col = tint.rgb * (sun * (.45 + .4 * fract(seed * 13.) + (leaf ? .5 * pow(into, 3.) : 0.)) + all * .8);
  vec4 h = haze(at); vC = vec4(mix(h.rgb, col, h.a), fade); vKind = vec2(what, seed); vGo = went(at, v * uFrame);
}`;
const fragment = `
varying vec2 vQ; varying vec4 vC; varying vec2 vGo; flat varying vec2 vKind;
void main() {
  if (vKind.x < .5) { float g = max(0., 1. - dot(vQ, vQ)); put(vC.rgb * g * g * vC.a, 0., vec2(0.), .9); }
  else if (vKind.x < 1.5) { float a = max(0., 1. - dot(vQ, vQ)) * vC.a * .75; if (a < .01) discard; put(vC.rgb * a, a, vec2(0.), .9); }
  else { float a = vKind.x > 3.5 ? smoothstep(0., .12, .62 * pow(max(0., 1. - vQ.x * vQ.x), .8) * (1. + .22 * sin(vQ.x * 19. + vKind.y * 9.)) - abs(vQ.y)) : smoothstep(0., .2, 1. + .25 * sin(vKind.y * 50.) * vQ.x - abs(vQ.x) - abs(vQ.y) * .8); a *= vC.a; if (a < .02) discard; float rib = vKind.x > 3.5 ? 1. - .3 * smoothstep(.09, .02, abs(vQ.y)) : 1.; put(vC.rgb * rib * a, a, vGo, 0.); }
}`;

/** All small things that fly, in one draw call: up to `max`, each thrown once. */
export class Bits {
  constructor(max) {
    this.ring = new Ring(max, ['originTime', 'launch', 'particle', 'tint'], [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], [0, 1, 2, 0, 2, 3]); this.dot = { value: 1 / 720 }; this.material = airy('car-bits', { uDot: this.dot }, vertex, fragment);
    const m = this.mesh = new THREE.Mesh(this.ring.geometry, this.material); m.name = 'car-bits'; m.frustumCulled = false; m.renderOrder = 8; m.matrixAutoUpdate = false;
  }
  /** x, y, z: where from, y above the street. vx, vy, vz: how it is thrown. size: half its width in metres. r, g, b: its colour; for a spark how bright it glows. */
  add(what, x, y, z, vx, vy, vz, size, life, r = 1, g = 1, b = 1, ago = 0) {
    const { ring } = this, t = AIR.uNow.value - ago, a = ring.array, i = ring.take(t + life); a[i] = x; a[i + 1] = y; a[i + 2] = z; a[i + 3] = t; a[i + 4] = vx; a[i + 5] = vy; a[i + 6] = vz; a[i + 7] = size; a[i + 8] = life; a[i + 9] = what; a[i + 10] = Math.random(); a[i + 11] = 0; a[i + 12] = r; a[i + 13] = g; a[i + 14] = b; a[i + 15] = 0;
  }
  step() { this.dot.value = 1 / innerHeight; this.mesh.visible = this.ring.until > AIR.uNow.value; this.ring.send(); }
}
