import * as THREE from 'three';
import { H } from '../land.js';
import { Painter, pass, v, v2 } from '../light/pass.js';

/** SIZE: dots along an edge of the cube. LAYER: what the car mirrors is drawn on it. REACH: metres within which houses and trees are mirrored; beyond them the sky begins. AGAIN: seconds between two looks at what stands round the car. */
const SIZE = 160, REACH = 205, AGAIN = .6, NEAR = .3, FAR = 3000;
/** The order in which the six faces are drawn, one a picture: the four sides far more often than what is above, and the road below least. */
const TURNS = [0, 5, 1, 4, 2, 0, 5, 1, 4, 3];
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), minus = q => q.clone().negate();
/** Where each face looks and what is up in it, so that it lies in the cube as the graphics card reads it. */
const FACES = [[X, minus(Y)], [minus(X), minus(Y)], [Y, Z], [minus(Y), minus(Z)], [Z, minus(Y)], [minus(Z), minus(Y)]];

/** What the shaders read: the cube, with one over the distance in its alpha, from where each face was taken, and how much of it is to be seen (0: off). */
export const AROUND = { cNow: v(null), cAt: v(FACES.map(() => new THREE.Vector3())), cOn: v(0) };

/**
 * carSee(p, R, blur) looks up a reflection from world position p. Each face has its own origin and inverse depth (0 for sky).
 * Reproject the ray to account for the car's travel since each face was drawn.
 */
export const SEE_AROUND = `
uniform samplerCube cNow; uniform vec3 cAt[6]; uniform float cOn;
int faceOf(vec3 d) { vec3 a = abs(d); return a.x >= a.y && a.x >= a.z ? (d.x > 0. ? 0 : 1) : a.y >= a.z ? (d.y > 0. ? 2 : 3) : (d.z > 0. ? 4 : 5); }
vec4 carSee(vec3 p, vec3 R, float blur) {
  float t = 14.; vec3 d = R; vec4 s = vec4(0.);
  for (int i = 0; i < 3; i++) { vec3 o = p - cAt[faceOf(d)]; d = o + R * t; s = textureLod(cNow, d, i < 2 ? max(blur, 1.) : blur); float dist = 1. / max(s.a, .0004), b = dot(o, R), q = b * b - dot(o, o) + dist * dist; t = max(sqrt(max(q, 0.)) - b, 1.); }
  return s;
}`;

export class Surroundings {
  /** G: window.LDN. */
  constructor(G) {
    this.G = G; this.turn = 0; this.wait = 0; this.list = []; this.visible = []; this.trimmed = []; this.filled = 0; this.age = 0; this.painter = new Painter(G.renderer);
    this.cube = new THREE.WebGLCubeRenderTarget(SIZE, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    this.eye = new THREE.PerspectiveCamera(90, 1, NEAR, FAR);
    this.copy = pass({ tC: v(null), tD: v(null), nf: v2() }, `uniform sampler2D tC; uniform highp sampler2D tD; uniform vec2 nf;
      void main() { float d = texture2D(tD, u).r; vec3 c = texture2D(tC, u).rgb; if (any(isnan(c)) || any(isinf(c))) c = vec3(0.); vec2 q = u * 2. - 1.; float z = nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); gl_FragColor = vec4(clamp(c, 0., 60.), d > .99999 ? 0. : 1. / (z * sqrt(1. + dot(q, q)))); }`);
    this.copy.uniforms.nf.value.set(NEAR, FAR); AROUND.cNow.value = this.cube.texture;
  }
  async ready() {
    const { painter, G, copy } = this; painter.mesh.material = copy;
    await G.firsts.ready(painter.mesh, painter.scene);
    if (this.on) { this.rt = G.finish.alike(SIZE, SIZE, 0); G.renderer.initRenderTarget(this.rt); G.renderer.initRenderTarget(this.cube); }
  }
  /** Works on the finer levels only: on Low the car mirrors the drawn street of src/kit.js. */
  get on() { return this.G.finish.level > 0 && this.G.finish.ao; }
  /** Notes what is worth mirroring round x, z: the sky, the walls, the ground, the trees and the halos of the lamps. */
  look(x, z) {
    const { scene, sky, cells } = this.G, L = this.list; L.length = 0;
    scene.traverseVisible(o => { if (o.isLight) L.push(o); });
    for (const o of scene.children) if (o === sky.dome || o.name.startsWith('green:') && !o.name.endsWith(':shade')) L.push(o);
    for (const c of cells.live.values()) {
      if (c.state !== 'ready') continue;
      const d = Math.hypot(Math.max(0, Math.abs(c.x - x) - 256), Math.max(0, Math.abs(c.z - z) - 256));
      if (d > REACH) continue;
      for (const o of c.meshes) if (o.material.name === 'walls' || d < 55 && o.material.isMeshStandardMaterial && !o.material.transparent || o === c.halo) L.push(o);
    }
  }
  /** Once a picture, before the town is drawn: takes the next face from this place, a height over the flat town. */
  step(dt, x, y, z) {
    if (!this.on) { AROUND.cOn.value = this.filled = this.wait = 0; return; }
    if (this.G.sky.sun.shadow.needsUpdate) return;
    const travel = Math.hypot(x - this.x, z - this.z);
    if (travel > 30) this.filled = this.wait = 0;
    this.age += dt; this.wait -= dt;
    if (this.filled >= 20 && travel < .55 && this.age < .05) return;
    if (this.wait <= 0) { this.wait = AGAIN; this.look(x, z); }
    this.x = x; this.z = z; this.age = 0;
    this.take(TURNS[this.turn++ % TURNS.length], x, y, z); this.filled++; AROUND.cOn.value = THREE.MathUtils.smoothstep(this.filled, TURNS.length, 20);
  }
  take(face, x, y, z) {
    const { renderer: r, scene, finish } = this.G, { eye, visible, trimmed } = this, target = r.getRenderTarget(), shade = r.shadowMap;
    const a = shade.autoUpdate, n = shade.needsUpdate, m = scene.matrixWorldAutoUpdate, all = scene.children;
    this.rt ??= finish.alike(SIZE, SIZE, 0);
    const [to, up] = FACES[face]; y += H(x, z); eye.position.set(x, y, z); eye.up.copy(up); eye.lookAt(x + to.x, y + to.y, z + to.z); AROUND.cAt.value[face].copy(eye.position);
    visible.length = 0;
    for (const o of this.list) {
      if (!o.visible || !o.parent?.visible || o.parent !== scene && !o.parent.parent) continue;
      const trees = o.crowd?.items;
      if (trees?.[0]?.d != null) {
        let n = 0; while (n < o.count && trees[n]?.d < 30) n++;
        if (!n) continue;
        if (n < o.count) { trimmed.push(o, o.count); o.count = n; }
      }
      visible.push(o);
    }
    shade.autoUpdate = shade.needsUpdate = scene.matrixWorldAutoUpdate = false; scene.children = visible;
    try {
      r.setRenderTarget(this.rt); r.clear(); r.render(scene, eye);
      const c = this.copy.uniforms; c.tC.value = this.rt.texture; c.tD.value = this.rt.depthTexture;
      r.setRenderTarget(this.cube, face); r.render(this.painter.scene, this.painter.camera);
    } finally {
      for (let i = 0; i < trimmed.length; i += 2) trimmed[i].count = trimmed[i + 1]; trimmed.length = 0;
      scene.children = all; shade.autoUpdate = a; shade.needsUpdate = n; scene.matrixWorldAutoUpdate = m; r.setRenderTarget(target);
    }
  }
}
