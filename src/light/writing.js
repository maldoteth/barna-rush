import * as THREE from 'three';
import { v, v2, v4 } from './pass.js';

/** What stands before the writing of the present picture: the world's depth, its size (inner) and that of the finished picture (outer), how far it was shaken, near and far of the lens. */
const FRONT = { tD: v(null), inner: v4(), outer: v4(), jit: v2(), nf: v2() };

/**
 * The writing that hangs in this scene, a scene of its own. It is not part of the world: drawn into it, letters would be laid over the pictures before and smeared along the way of the wall behind them, for they leave no depth.
 * finish.js draws it over the finished picture, at full size and in the colours of the sheet, so neither the hour nor the glow changes it.
 */
export const writingOf = scene => scene.userData.writing ??= new THREE.Scene();

/** A material for writing on a sheet (map, any colour space: its bytes are taken as they are). Corners carry uv and color; the alpha of color fades it. What stands before it in the world hides it. */
export const ink = map => {
  map.colorSpace = THREE.NoColorSpace;
  return new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, uniforms: { map: v(map), ...FRONT },
    vertexShader: 'attribute vec4 color; varying vec2 vUv; varying float vA, vZ; void main() { vUv = uv; vA = color.a; vec4 p = modelViewMatrix * vec4(position, 1.); vZ = -p.z; gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform sampler2D map; uniform highp sampler2D tD; uniform vec4 inner, outer; uniform vec2 jit, nf; varying vec2 vUv; varying float vA, vZ;
      float open(ivec2 c) { float d = texelFetch(tD, clamp(c, ivec2(0), ivec2(inner.xy) - 1), 0).r * 2. - 1.; return step(vZ - .05, 2. * nf.x * nf.y / (nf.y + nf.x - d * (nf.y - nf.x))); }
      void main() { vec2 p = gl_FragCoord.xy * outer.zw * inner.xy + jit - .5, f = fract(p); ivec2 c = ivec2(floor(p)); float seen = mix(mix(open(c), open(c + ivec2(1, 0)), f.x), mix(open(c + ivec2(0, 1)), open(c + 1), f.x), f.y); if (seen <= 0.) discard; vec4 k = texture2D(map, vUv); gl_FragColor = vec4(k.rgb, k.a * vA * seen); }` });
};

/** Draws the writing of a scene over the finished picture. at: the values for FRONT. */
export function write(renderer, scene, camera, target, at) {
  const W = scene.userData.writing; if (!W?.children.some(o => o.visible)) return;
  for (const k in at) FRONT[k].value = at[k]; const auto = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(target); try { renderer.render(W, camera); } finally { renderer.autoClear = auto; }
}
