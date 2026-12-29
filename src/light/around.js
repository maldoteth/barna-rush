// The light that comes from the sky all round: a small, blurred picture of it, which three.js lays on every lit material (scene.environment).
// It is one texture for good, into which each new light is blended: another texture, however alike, makes three.js go through the shaders of all materials again.
import * as THREE from 'three';
export class Around {
  constructor(renderer, scene) {
    this.r = renderer; this.scene = scene; this.maker = new THREE.PMREMGenerator(renderer); this.next = null;
    this.mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { next: { value: null }, lod: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec3 d; void main() { d = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 d; uniform samplerCube next; uniform float lod, k; void main() { gl_FragColor = vec4(textureLod(next, d, lod).rgb, k); }' });
    const box = new THREE.Mesh(new THREE.BoxGeometry(5, 5, 5), this.mat); box.frustumCulled = false; this.room = new THREE.Scene(); this.room.add(box);
  }
  /** Takes the picture of this scene; blend() brings it into the town's light. */
  take(sky) { const p = this.maker.fromScene(sky, .02, .1, 9000); if (!this.rt) { this.rt = p; this.scene.environment = p.texture; return; } this.next?.dispose(); this.next = p; }
  /** Goes this part of the way that is left, 0 to 1, from the present light to the one taken last; 1 ends it. Every size of the picture is drawn, each with a window of its own: three.js keeps that of the largest. */
  blend(part) {
    if (!this.next) return; const u = this.mat.uniforms, c = this.eye ??= new THREE.CubeCamera(1, 10, this.rt), clear = this.r.autoClear; u.next.value = this.next.texture; u.k.value = part; this.r.autoClear = false;
    for (let lod = 0; lod < this.rt.texture.mipmaps.length; lod++) { const size = this.rt.width >> lod; u.lod.value = lod; c.activeMipmapLevel = lod; this.rt.viewport.set(0, 0, size, size); c.update(this.r, this.room); } this.rt.viewport.set(0, 0, this.rt.width, this.rt.width); this.r.autoClear = clear; if (part >= 1) { this.next.dispose(); this.next = null; }
  }
}
