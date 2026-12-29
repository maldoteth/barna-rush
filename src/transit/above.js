// Whatever will be seen soon is drawn once beforehand where nobody sees it: into a picture of a few points, of the same kind as the real one, a few things a frame. Only a true drawing makes all that a graphics card wants to have ready (shapes, pictures, bindings, its own version of the shader); left to the first sight of a thing it holds up that frame.
//   ready(scene, L, breath)   for what is built below: stations, trains, tunnels
//   tick()                    for the street, while only the world below is drawn: the city goes on being built over her head, and all of it would come at once in the first frame in which she sees daylight
import * as THREE from 'three'; import { lull } from '../firsts.js';
const NEAR = 420, MS = 3; // metres round her; milliseconds a frame

export class Above {
  constructor(G, scene) { this.G = G; G.firsts.scenes.add(scene); this.drawn = new WeakSet(); this.made = new WeakMap(); this.list = []; this.i = 0; this.at = 0; }
  /** Draws these objects of a scene once in secret, and nothing else of it: src/firsts.js. */
  draw(scene, L) { this.G.firsts.draw(scene, L); }
  /** The shaders of an object, made beside the game; a promise, or null when they stand. */
  shaders(o, scene) {
    const { renderer: r, camera, finish } = this.G; let wait = null; for (const m of [].concat(o.material)) { const kind = m.uuid + !!o.isInstancedMesh + !!o.instanceColor; let K = this.made.get(m); if (!K) this.made.set(m, K = new Map()); let q = K.get(kind); if (q === undefined) { const t = r.getRenderTarget(); r.setRenderTarget(finish.rt); q = r.compileAsync(o, camera, scene).then(() => K.set(kind, null), () => K.set(kind, null)); r.setRenderTarget(t); K.set(kind, q); } if (q) wait = q; } return wait;
  }
  /** The next picture of an object that is not on the graphics card yet goes there; false when all are. */
  picture(o) { const r = this.G.renderer; for (const m of [].concat(o.material)) for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map(u => u?.value)]) if (v?.isTexture && !v.isRenderTargetTexture && v.image && v.version > 0 && r.properties.get(v).__version !== v.version) { r.initTexture(v); return true; } return false; }

  async ready(scene, o, breath) {
    const L = []; o.traverse(q => q.isMesh && L.push(q)); await this.G.firsts.ready(o, scene); await lull();
    const box = new THREE.Group(), home = o.parent; if (!home) { box.visible = false; box.add(o); scene.add(box); } for (const q of L) { do await breath(); while (this.picture(q)); if (!q.geometry) continue; const chain = []; q.traverseAncestors(a => { if (!a.visible) { chain.push(a); a.visible = true; } }); try { this.draw(scene, [q]); this.drawn.add(q); } finally { for (const a of chain) a.visible = false; } } if (!home) { box.remove(o); scene.remove(box); }
  }
  /** Once for every picture in which the street is not drawn. */
  tick() {
    const { G } = this, { scene, cells } = G, t = performance.now(), p = G.foot.pos; if (cells.staged?.length) this.draw(scene, cells.stage.children.slice());
    if (this.i >= this.list.length && t - this.at > 700) { this.at = t; this.i = 0; this.list.length = 0; const V = new THREE.Vector3(); scene.traverseVisible(o => { if (!o.geometry || !o.material || this.drawn.has(o) || o.count === 0 || o.geometry.drawRange.count === 0 || o.parent === cells.stage) return; const b = o.geometry.boundingSphere; if (o.frustumCulled && !o.isInstancedMesh && b) { V.copy(b.center).applyMatrix4(o.matrixWorld); if (Math.hypot(V.x - p.x, V.z - p.z) - b.radius > NEAR) return; } this.list.push(o); }); }
    const L = []; let n = 0; while (this.i < this.list.length && L.length < 6 && performance.now() - t < MS) { const o = this.list[this.i]; if (!o.parent) { this.i++; continue; } if (this.shaders(o, scene)) { this.i++; if (++n > 2) break; continue; } if (this.picture(o)) break; this.i++; L.push(o); this.drawn.add(o); } if (L.length) this.draw(scene, L);
  }
}
