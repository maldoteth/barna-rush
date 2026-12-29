// The light that has lost its way: what all panes, sunlit patches, vault openings and lamps together give to every place in the room.
import * as THREE from 'three'; import { BOX, RAYS } from './rays.js';

export const SOURCES = 224; const { nx, ny, nz } = BOX;
const VS = 'varying vec2 u; void main() { u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';

export class Field {
  constructor(renderer, shared) {
    this.r = renderer; this.rt = new THREE.WebGL3DRenderTarget(nx, nz, ny * 3, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.data = new Float32Array(SOURCES * 3 * 4); this.list = new THREE.DataTexture(this.data, SOURCES, 3, THREE.RGBAFormat, THREE.FloatType); this.at = 0;
    this.mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...shared, list: { value: this.list }, y: { value: 0 }, part: { value: 0 } }, vertexShader: VS, fragmentShader: `${RAYS} varying vec2 u; uniform highp sampler2D list; uniform float y; uniform int part;
      bool core(vec3 p) { return abs(p.z) < 7.8 && p.x > -26. || abs(p.x) < 7.8 || length(p.xz + vec2(25., 0.)) < 10.; }
      void main() { vec3 p = vec3(mix(${BOX.x0}., ${BOX.x1}., u.x), y, mix(${BOX.z0}., ${BOX.z1}., u.y)); vec4 s = vec4(0.); for (int i = 0; i < ${SOURCES}; i++) { vec4 c = texelFetch(list, ivec2(i, 2), 0); float k = part == 0 ? c.r : part == 1 ? c.g : c.b; if (k <= 0.) continue; vec4 a = texelFetch(list, ivec2(i, 0), 0), n = texelFetch(list, ivec2(i, 1), 0); vec3 d = a.xyz - p; float q = dot(d, d), l = sqrt(q); d /= max(l, .01); float w = k * a.w * mix(1., max(dot(-d, n.xyz), 0.), n.w) / (q + a.w * .3 + 1.2); if (w < 1e-6) continue;
          if (n.w > .5) { Hit h = leave(p, d); if (h.t < l - .8) continue; } float t = (29.5 - p.y) / (a.y - p.y); if (t > 0. && t < 1. && !core(mix(p, a.xyz, t))) w *= .06; s += vec4(d, 1.) * w; } gl_FragColor = s; }` });
    this.scene = new THREE.Scene(); const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); m.frustumCulled = false; this.scene.add(m); this.cam = new THREE.Camera();
  }
  /** The strongest of these sources: { at, size (m2), n (unit, or none: shines all round), light [r, g, b] }; the weakest beyond that are only felt in the light of the whole room. */
  feed(sources) { const d = this.data; d.fill(0); const power = s => s.size * (s.light[0] + s.light[1] + s.light[2]); if (sources.length > SOURCES) sources = sources.slice().sort((a, b) => power(b) - power(a)).slice(0, SOURCES); sources.forEach((s, i) => { d.set([...s.at, s.size], i * 4); d.set(s.n ? [...s.n, 1] : [0, 1, 0, 0], (SOURCES + i) * 4); d.set(s.light, (2 * SOURCES + i) * 4); }); this.list.needsUpdate = true; }
  /** Works out some slices of the room; all of them by default. */
  run(slices = ny * 3) { const r = this.r, old = r.getRenderTarget(), u = this.mat.uniforms; for (let i = 0; i < slices; i++) { const k = this.at; this.at = (k + 1) % (ny * 3); u.part.value = Math.floor(k / ny); u.y.value = BOX.y0 + (k % ny + .5) / ny * (BOX.y1 - BOX.y0); r.setRenderTarget(this.rt, k); r.render(this.scene, this.cam); } r.setRenderTarget(old); return this.at === 0; }
  dispose() { this.rt.dispose(); this.list.dispose(); this.mat.dispose(); }
}
