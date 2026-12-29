import * as THREE from 'three';
import { LAND, landUniforms } from '../../land.js';
import { clamp } from '../../data.js';

const N = 110, STEP = 2, HALF = 1.15, NOSE = 1.4, NOTICE = 3, LEAST = 45, SMOOTH = 3;
const vertexShader = LAND + 'attribute vec3 mark; varying vec3 vMark; void main() { vMark = mark; vec4 p = modelViewMatrix * vec4(position, 1.); p.xyz += viewMatrix[1].xyz * landAt(position.xz); gl_Position = projectionMatrix * p; }';
const fragmentShader = /* glsl */`
varying vec3 vMark; uniform float from, to, light;
const vec3 GO = vec3(.05, 1., .36), LIFT = vec3(1., .6, .04), BRAKE = vec3(1., .05, .1);
void main() {
  float u = abs(vMark.x), m = vMark.y, heat = clamp(vMark.z, 0., 1.), soft = fwidth(vMark.x) + .01, bent = m + u * 2.2, blur = fwidth(bent) + .02, d = mod(bent, 8.);
  vec3 tint = heat < .5 ? mix(GO, LIFT, heat * 2.) : mix(LIFT, BRAKE, heat * 2. - 1.);
  float edge = smoothstep(.88 - soft, .88 + soft, u), chevron = smoothstep(0., blur, d) * (1. - smoothstep(1.1, 1.1 + blur, d)) * (1. - smoothstep(.62 - soft, .62 + soft, u));
  float bars = mix(step(.5, fract(m)), .5, clamp(fwidth(m) * 2., 0., 1.)), fill = .24 + heat * .3 * bars;
  float shown = smoothstep(from, from + 3., m) * (1. - smoothstep(to - 22., to, m));
  gl_FragColor = vec4(tint * light, max(fill, max(edge, chevron) * .92) * shown);
}`;

/** The way to drive, drawn on the road as a band with arrows: green to go, amber to lift, red and barred to brake. Its marks lie still on the road while the car drives over them. */
export class Ribbon {
  constructor(scene, streets) {
    this.streets = streets; const g = this.g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    this.xyz = new Float32Array(N * 6); this.marks = new Float32Array(N * 6); g.setAttribute('position', new THREE.BufferAttribute(this.xyz, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('mark', new THREE.BufferAttribute(this.marks, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { from: { value: 0 }, to: { value: 0 }, light: { value: 1 }, ...landUniforms }, vertexShader, fragmentShader }); m.name = 'race line'; this.uniforms = m.uniforms;
    this.mesh = new THREE.Mesh(g, m); this.mesh.name = 'race line'; this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; this.mesh.visible = false; scene.add(this.mesh); this.x = new Float32Array(N); this.z = new Float32Array(N);
  }
  hide() { this.mesh.visible = false; }
  /** line: from racingLine(); i: where on it the car is; aside: metres to the right of the line where there is room; side: metres to the right of the line where the car is, from where the band leads over; finish: metres along the way where it ends; heat(v): 0 to 1 for a place that allows v metres a second. */
  draw(line, i, car, { aside, side, finish, heat, night }) {
    const { x, z, xyz: P, marks: M, uniforms: U } = this, last = line.length - 1, q = line[i], at = q.m + (car.x - q.x) * q.dx + (car.z - q.z) * q.dz, from = at + car.hl + NOSE, first = Math.floor(from / STEP) * STEP, over = clamp(car.speed * .9, 12, 40); let k = Math.max(0, i - 1), end = Infinity;
    for (let n = 0; n < N; n++) {
      const m = first + n * STEP; while (k < last - 1 && line[k + 1].m < m) k++; const a = line[k], b = line[k + 1], t = clamp((m - a.m) / (b.m - a.m || 1), 0, 1), mix = p => a[p] + (b[p] - a[p]) * t, s = clamp((m - at) / over, 0, 1), o = clamp(aside, -mix('left'), mix('right')), offset = side + (o - side) * s * s * (3 - 2 * s);
      x[n] = mix('x') - mix('dz') * offset; z[n] = mix('z') + mix('dx') * offset; if (mix('way') > finish || m > b.m) end = Math.min(end, m); M[n * 6 + 1] = M[n * 6 + 4] = m; M[n * 6 + 2] = M[n * 6 + 5] = heat(mix('v'));
    }
    for (let r = 0; r < SMOOTH; r++) for (let n = 1; n < N - 1; n++) { x[n] = (x[n - 1] + x[n] * 2 + x[n + 1]) / 4; z[n] = (z[n - 1] + z[n] * 2 + z[n + 1]) / 4; }
    for (let n = 0; n < N; n++) {
      const a = Math.max(0, n - 1), b = Math.min(N - 1, n + 1), dx = x[b] - x[a], dz = z[b] - z[a], l = Math.hypot(dx, dz) || 1, wx = -dz / l * HALF, wz = dx / l * HALF, y = this.streets.height(x[n], z[n]) + .03, v = n * 6;
      P[v] = x[n] - wx; P[v + 1] = P[v + 4] = y; P[v + 2] = z[n] - wz; P[v + 3] = x[n] + wx; P[v + 5] = z[n] + wz; M[v] = -1; M[v + 3] = 1;
    }
    U.from.value = from; U.to.value = Math.min(end, first + (N - 1) * STEP, from + LEAST + car.speed * NOTICE); U.light.value = night ? 1.1 : 1.6; this.g.attributes.position.needsUpdate = this.g.attributes.mark.needsUpdate = true; this.mesh.visible = true;
  }
}
