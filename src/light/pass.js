import * as THREE from 'three';

/** A uniform holding x. */
export const v = x => ({ value: x }), v2 = () => v(new THREE.Vector2()), v4 = () => v(new THREE.Vector4());

/** `P`: half the picture's size one metre before the eye. vp(q, z): the place, seen from the eye, that is drawn at q (0..1) and lies z metres deep; at(p): where p is drawn. */
export const VIEW = 'uniform vec4 P; vec3 vp(vec2 q, float z) { return vec3((q * 2. - 1.) * P.xy * z, -z); } vec2 at(vec3 p) { return p.xy / (P.xy * -p.z) * .5 + .5; }';
/** grain(p, t): a scatter from 0 to 1 whose neighbours differ as much as they can, another one for each t. */
export const GRAIN = 'float grain(vec2 p, float t) { return fract(52.9829189 * fract(dot(p + 5.588238 * t, vec2(.06711056, .00583715)))); }';

const VERTEX = 'varying vec2 u; void main() { u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
/** A shader that works on a whole picture: `u` runs from 0 to 1 over it. */
export const pass = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: VERTEX, fragmentShader: 'varying vec2 u;\n' + fragmentShader });

/** Draws passes, one triangle over the whole target. */
export class Painter {
  constructor(renderer) {
    this.r = renderer; const shape = new THREE.BufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.mesh = new THREE.Mesh(shape); this.mesh.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.mesh);
  }
  /** set: values for the uniforms, by name. target: null is the screen. */
  draw(material, target, set) {
    if (set) for (const k in set) material.uniforms[k].value = set[k];
    this.mesh.material = material; this.r.setRenderTarget(target); this.r.render(this.scene, this.camera);
  }
}
