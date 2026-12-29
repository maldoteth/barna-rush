import * as THREE from 'three';
import { Ring } from './ring.js';
import { AIR, LIT } from './lit.js';
import { L } from '../light/chunks.js';
import { landUniforms } from '../land.js';
import { R } from '../road/map.js';

/** What a wheel leaves on the ground: rubber on stone, a rut in what is soft, a dry path through the wet, dirt carried onto the road. */
export const RUBBER = 0, RUT = 1, DRIED = 2, DIRT = 3;
const NONE = .015, LOST = 5;

const vertex = `
attribute vec4 start, finish, sides, habit, order; uniform float uLaid, uMost; varying vec4 vAt; varying vec3 vWhere; flat varying vec2 vKind; flat varying vec2 vSide;
void main() {
  gl_Position = vec4(2., 2., 2., 1.); vec2 offset = start.xz - cameraPosition.xz; if (habit.z <= 0. || dot(offset, offset) > 160. * 160.) return;
  float fade = 1. - smoothstep(uMost * .82, uMost, uLaid - order.x); if (order.y > 1.5 && order.y < 2.5) fade *= exp(-(uNow - order.z) * .43); if (fade < .004) return;
  vec4 a = mix(start, finish, position.x); vec2 side = mix(sides.xy, sides.zw, position.x); float width = mix(habit.z, habit.w, position.x); vec3 p = a.xyz; p.xz += side * position.y * width; p.y += .007 + landAt(p.xz);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); vAt = vec4(position.y, habit.x + habit.y * position.x, a.w * fade * haze(p).a, width); vWhere = vec3(p.xz, distance(p, cameraPosition)); vKind = vec2(order.y, order.w); vSide = side;
}`;
const fragment = `
uniform sampler2D tN; uniform vec4 lSun; varying vec4 vAt; varying vec3 vWhere; flat varying vec2 vKind; flat varying vec2 vSide;
void main() {
  float x = vAt.x, s = vAt.y, k = vAt.z, near = smoothstep(26., 5., vWhere.z); vec2 w = vWhere.xy; vec4 patchy = texture2D(tN, w / 1.9), grain = texture2D(tN, w * 1.7), along = texture2D(tN, vec2(x * .06 + vKind.y, s * .012)); vec3 c = vec3(1.); float dry = 0.;
  float edge = 1. - smoothstep(.70, 1., abs(x) + (grain.g - .5) * .34 + (patchy.r - .5) * .12);
  if (vKind.x < .5) {
    float rolled = smoothstep(.15, .115, vAt.w), groove = max(smoothstep(.07, .02, abs(abs(x) - .24)), smoothstep(.06, .02, abs(abs(x) - .62))) * near * rolled, block = smoothstep(.30, .5, abs(x)) * smoothstep(.14, .04, abs(fract(s * 26.) - .5)) * near * rolled;
    float streaks = smoothstep(.22, .74, along.r * .7 + along.g * .4), tops = mix(.86, smoothstep(.22, .62, grain.r * .65 + texture2D(tN, w * 5.3).r * .45), near * .75);
    k *= edge * (.55 + .52 * streaks) * tops * (1. - .5 * groove) * (1. - .22 * block) * (.80 + .30 * smoothstep(.35, .85, abs(x))) * (.72 + .5 * patchy.g); c = mix(vec3(1.), vec3(.16, .155, .165), clamp(k, 0., .93));
  } else if (vKind.x < 1.5) {
    float ridge = smoothstep(.55, .8, abs(x)) * smoothstep(1., .86, abs(x)), bars = sin((s * 11. + abs(x) * 1.6) * 6.283) * near, tilt = (sign(x) * (smoothstep(.5, .72, abs(x)) - 1.8 * smoothstep(.78, .98, abs(x)))) * .8, sunny = dot(vSide, lSun.xz) * tilt * step(.01, lSun.w);
    k *= 1. - smoothstep(.86, 1., abs(x) + (grain.r - .5) * .3); c = vec3(1.) + (vec3(-.30, -.32, -.33) * (1. - ridge) + ridge * .10 + sunny * .55 + bars * .09 * (1. - ridge) + (grain.r - .5) * .3) * k;
  } else if (vKind.x < 2.5) { dry = clamp(k * edge * (.7 + .5 * along.r), 0., 1.); c = mix(vec3(1.), vec3(1.10), dry); }
  else c = mix(vec3(1.), vec3(1.9, 1.72, 1.42), clamp(k * edge * smoothstep(.3, .7, along.g * .5 + patchy.r * .4 + grain.r * .2), 0., 1.));
  gl_FragColor = vec4(max(c, .05), dry);
#ifdef MANY_OUT
  pc_face = vec4(1., 1., 1. + dry * 2., 0.); pc_go = vec4(1., 1., 1., 0.);
#endif
}`;

/** Bands on the ground, one behind each wheel, in one draw call. They darken what is there already, so that sun, shade, wet and the grain of the road stay as they are. */
export class Tracks {
  /** max: how many pieces are kept, of `piece` metres each; the oldest fade first. */
  constructor(max, piece) {
    this.ring = new Ring(max, ['start', 'finish', 'sides', 'habit', 'order'], [0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], [0, 1, 2, 2, 1, 3]); this.piece = piece; this.laid = { value: 0 };
    this.material = new THREE.ShaderMaterial({ name: 'car-tracks', uniforms: { fogColor: { value: new THREE.Color() }, fogDensity: { value: 0 }, fogNear: { value: 1 }, fogFar: { value: 1 }, ...L, ...landUniforms, ...AIR, tN: R.tN, uLaid: this.laid, uMost: { value: max } }, vertexShader: LIT + vertex, fragmentShader: fragment, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -12, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
    const m = this.mesh = new THREE.Mesh(this.ring.geometry, this.material); m.name = 'car-tracks'; m.frustumCulled = false; m.renderOrder = 3; m.matrixAutoUpdate = false; m.visible = false;
  }
  /** One band. Hand it to lay() again and again. */
  band() { return { on: false, x: 0, y: 0, z: 0, k: 0, sx: 0, sz: 0, half: 0, run: 0, what: 0, seed: Math.random() }; }
  /** Whether lay() would add a piece here: the height of the ground need not be looked up before. */
  due(b, x, z, k, what) { return !b.on ? k > NONE : b.what !== what || k <= NONE || (x - b.x) ** 2 + (z - b.z) ** 2 > this.piece ** 2; }
  /** The wheel is at x, y, z now (y above the street) and leaves a mark of strength k (0 to 1), half a width `half` wide. */
  lay(b, x, y, z, k, what, half) {
    const dx = x - b.x, dz = z - b.z, l = Math.hypot(dx, dz); if (!b.on || l > LOST) { b.on = k > NONE; b.x = x; b.y = y; b.z = z; b.k = 0; b.half = half; b.sx = b.sz = 0; b.what = what; return; }
    if (b.what !== what) k = 0; if (l > .02) {
      const sx = -dz / l, sz = dx / l, bent = b.sx || b.sz, a = this.ring.array, i = this.ring.take(b.what === DRIED ? AIR.uNow.value + 13 : Infinity); a[i] = b.x; a[i + 1] = b.y; a[i + 2] = b.z; a[i + 3] = b.k; a[i + 4] = x; a[i + 5] = y; a[i + 6] = z; a[i + 7] = k; a[i + 8] = bent ? b.sx : sx; a[i + 9] = bent ? b.sz : sz; a[i + 10] = sx; a[i + 11] = sz;
      a[i + 12] = b.run; a[i + 13] = l; a[i + 14] = b.half; a[i + 15] = half; a[i + 16] = ++this.laid.value; a[i + 17] = b.what; a[i + 18] = AIR.uNow.value; a[i + 19] = b.seed; b.run = (b.run + l) % 500; b.sx = sx; b.sz = sz;
    }
    b.x = x; b.y = y; b.z = z; b.k = k; b.half = half; b.on = k > NONE; if (!b.on) b.sx = b.sz = 0;
  }
  step() { this.mesh.visible = this.ring.until > AIR.uNow.value; this.ring.send(); }
}
