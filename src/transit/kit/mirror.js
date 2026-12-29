// What a polished floor shows: the room drawn once more from the mirrored eye, small, before the picture itself. Floors at that one height read it (surface.js), blurred and broken by their own unevenness: lamps, walls, trains, gates and people.
import * as THREE from 'three'; import { COMMON } from './surface.js'; import { alike } from '../../light/finish.js';
const SHARE = .34, BIAS = .015;
export class Mirror {
  constructor() { this.cam = new THREE.PerspectiveCamera(); this.cam.matrixAutoUpdate = false; this.blank = COMMON.uMirror.value; this.size = new THREE.Vector2(); this.y = 0; this.k = 0; this.plane = new THREE.Plane(); this.clip = new THREE.Vector4(); this.q = new THREE.Vector4(); }
  /** y: true height of the floor she is on, or null (stairs, trains); it comes and goes gently, or one would see it jump. */
  follow(y, dt) { const same = y !== null && Math.abs(y - this.y) < .03; if (!same && this.k <= 0 && y !== null) this.y = y; this.k = Math.max(0, Math.min(1, this.k + (same || (this.k <= 0 && y !== null) ? 1 : -1) * dt * 3.2)); }
  /** Draws it for this camera (its matrixWorld as it stands) from the target now set. */
  draw(r, scene, camera) {
    const u = COMMON.uMir.value; u.w = 0; if (this.k <= 0) return; const to = r.getRenderTarget(), W = to ? to.width : r.domElement.width, H = to ? to.height : r.domElement.height, w = Math.max(8, Math.round(W * SHARE)), h = Math.max(8, Math.round(H * SHARE));
    const samples = to?.samples || 0; if (!this.rt || this.rt.width !== w || this.rt.height !== h || this.rt.samples !== samples) { this.rt?.dispose(); this.rt = to?.textures.length > 1 ? alike(w, h, samples) : new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples, stencilBuffer: !!to?.stencilBuffer }); const [light] = this.rt.textures; light.generateMipmaps = true; light.minFilter = THREE.LinearMipmapLinearFilter; }
    // the eye under the floor: height and pitch turned over. What it sees at the left stands at the left, only upside down
    const c = this.cam, e = camera.matrixWorld.elements, m = c.matrixWorld.elements; for (let i = 0; i < 16; i++) m[i] = e[i]; m[1] = -e[1]; m[9] = -e[9]; m[4] = -e[4]; m[6] = -e[6]; m[13] = 2 * this.y - e[13]; c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.near = camera.near; c.far = camera.far; c.layers.mask = camera.layers.mask;
    const P = c.projectionMatrix.copy(camera.projectionMatrix).elements, C = this.clip, q = this.q; this.plane.normal.set(0, 1, 0); this.plane.constant = -(this.y - BIAS); this.plane.applyMatrix4(c.matrixWorldInverse); C.set(this.plane.normal.x, this.plane.normal.y, this.plane.normal.z, this.plane.constant); q.set((Math.sign(C.x) + P[8]) / P[0], (Math.sign(C.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); C.multiplyScalar(2 / C.dot(q)); P[2] = C.x; P[6] = C.y; P[10] = C.z + 1; P[14] = C.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); // nothing under the floor
    const auto = c.matrixWorldAutoUpdate, shade = r.shadowMap.autoUpdate; c.matrixWorldAutoUpdate = false; r.shadowMap.autoUpdate = false; COMMON.uMirror.value = this.blank; r.setRenderTarget(this.rt); r.clear(); r.render(scene, c); r.setRenderTarget(to); r.shadowMap.autoUpdate = shade; c.matrixWorldAutoUpdate = auto; COMMON.uMirror.value = this.rt.texture; u.set(1 / W, 1 / H, this.y, this.k);
  }
  /** The picture is done: other rooms may be drawn elsewhere without it. */
  rest() { COMMON.uMir.value.w = 0; COMMON.uMirror.value = this.blank; }
}
