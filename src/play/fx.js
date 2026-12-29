// Sparks off an edge, and the shards of broken tile that come with the special tricks. One small cloud of points, drawn only while something flies.
import * as THREE from 'three'; import { LAND, landUniforms } from '../land.js'; import { sheet } from '../art/library.js'; import { SHEETS } from '../art/manifest.js'; import { U } from '../data.js';
const N = 160, TILES = [0x1f7a8c, 0xf2b632, 0xd1495b, 0x3b8b5a, 0xf4f1e6, 0x2456a6, 0xe07a2f], SENYERA = [0xfcdd09, 0xda121a];
/** The rows of the sheet `shards`: three shards of tile, paper, and a spark that burns down. TURNS: pictures in a row. */
const TURNS = SHEETS.shards.cols, PAPER = 3, SPARK = 4;
export class Fx {
  constructor(scene, streets) {
    this.s = streets; this.p = new Float32Array(N * 3); this.c = new Float32Array(N * 3); this.z = new Float32Array(N); this.v = new Float32Array(N * 3); this.l = new Float32Array(N); this.t = new Float32Array(N); this.row = new Uint8Array(N); this.f = new Float32Array(N); this.i = 0; this.live = 0; this.debt = 0; this.k = new THREE.Color();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('tint', new THREE.BufferAttribute(this.c, 3)); g.setAttribute('size', new THREE.BufferAttribute(this.z, 1)); g.setAttribute('frame', new THREE.BufferAttribute(this.f, 1));
    for (const a of Object.values(g.attributes)) a.setUsage(THREE.DynamicDrawUsage); // rewritten all the time: lean.js leaves it be
    this.o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...landUniforms, tall: U.uTall, tShards: { value: sheet('shards') } }, vertexShader: LAND + 'uniform float tall; attribute vec3 tint; attribute float size, frame; varying vec3 c; varying float s, f; void main() { c = tint; s = size; f = frame; vec4 p = modelViewMatrix * vec4(position, 1.); p.xyz += viewMatrix[1].xyz * landAt(position.xz); gl_PointSize = size <= 0. ? 0. : -p.z < .7 ? 0. : clamp(size * projectionMatrix[1][1] * .5 / -p.z, .0009, .031) * 1.6 * tall; gl_Position = projectionMatrix * p; }', fragmentShader: `uniform sampler2D tShards; varying vec3 c; varying float s, f; void main() { if (s <= 0.) discard; float n = floor(f + .5); vec2 at = (vec2(mod(n, ${TURNS}.), floor(n / ${TURNS}.)) + clamp(gl_PointCoord, .01, .99)) / vec2(${TURNS}., ${SHEETS.shards.rows}.); vec4 t = texture2D(tShards, vec2(at.x, 1. - at.y)); if (t.a < .02) discard;
#ifdef MANY_OUT
pc_face = vec4(0., 0., -1., 1.);
#endif
gl_FragColor = vec4(c * t.rgb * 1.25, t.a); }` }));
    this.o.name = 'play-sparks'; this.o.frustumCulled = false; this.o.visible = false; this.o.renderOrder = 9; scene.add(this.o);
  }
  /** row: which row of the sheet it wears. */
  add(x, y, z, vx, vy, vz, r, g, b, size, life, row) { const i = this.i = (this.i + 1) % N, k = i * 3; this.p.set([x, y, z], k); this.v.set([vx, vy, vz], k); this.c.set([r, g, b], k); this.z[i] = size; this.l[i] = this.t[i] = life; this.row[i] = row; this.f[i] = row * TURNS; this.o.visible = true; }
  /** The picture for this moment: a spark goes through its row once, what tumbles goes round and round, each at its own pace. */
  frame(i) { const row = this.row[i], gone = this.t[i] - this.l[i]; return row * TURNS + (row === SPARK ? Math.min(TURNS - 1, Math.floor(gone / this.t[i] * TURNS)) : Math.floor(gone * (9 + i % 7 * 1.6) + i) % TURNS); }
  sparks(B, dt) { this.debt += dt * (30 + B.v * 9); const [fx, fz] = B.fwd(); for (; this.debt > 1; this.debt--) { const a = Math.random() - .5; this.add(B.pos.x - fx * .1, B.y + .2, B.pos.z - fz * .1, fx * B.v * .35 - fz * a * 2.4 - fx * 1.5, .6 + Math.random() * 1.9, fz * B.v * .35 + fx * a * 2.4 - fz * 1.5, 5, 2.6 + Math.random(), .7, .012 + Math.random() * .012, .22 + Math.random() * .3, SPARK); } }
  burst(what, B) { const T = what === 'castell' ? SENYERA : what === 'confetti' ? [...TILES, ...SENYERA] : TILES, [fx, fz] = B.fwd(); for (let i = 0; i < 70; i++) { const a = Math.random() * 6.283, r = 1 + Math.random() * 2.6; this.k.set(T[i % T.length]); this.add(B.pos.x + fx * B.v * .12, B.y + .9 + Math.random() * .5, B.pos.z + fz * B.v * .12, Math.cos(a) * r + fx * B.v * .85, 1.2 + Math.random() * 3.2, Math.sin(a) * r + fz * B.v * .85, this.k.r, this.k.g, this.k.b, .03 + Math.random() * .035, .7 + Math.random() * .7, what === 'confetti' ? PAPER : i % PAPER); } }
  update(dt) { if (!this.o.visible) return; let any = 0; for (let i = 0; i < N; i++) { if (this.l[i] <= 0) continue; const k = i * 3; if ((this.l[i] -= dt) <= 0) { this.z[i] = 0; continue; } any++; this.f[i] = this.frame(i); this.v[k + 1] -= 9.8 * dt; for (let j = 0; j < 3; j++) this.p[k + j] += this.v[k + j] * dt; if (this.p[k + 1] < .02) { this.p[k + 1] = .02; this.v[k + 1] *= -.35; this.v[k] *= .6; this.v[k + 2] *= .6; } } const a = this.o.geometry.attributes; a.position.needsUpdate = a.tint.needsUpdate = a.size.needsUpdate = a.frame.needsUpdate = true; if (!any) this.o.visible = false; }
}
