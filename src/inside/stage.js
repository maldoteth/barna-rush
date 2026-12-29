// The scene of the inside: its own, so that nothing of the city or the metro is drawn while one is in here. It has as many lamps of each kind as the street, or the clothes of everybody would need new shaders at the door.
import * as THREE from 'three'; import { sunMap } from '../lean.js';

export class Stage {
  constructor(below) {
    this.b = below; const S = this.scene = new THREE.Scene(); S.name = 'inside'; S.fog = new THREE.FogExp2(0x1a1714, .0012); below.G.firsts.scenes.add(S);
    const sun = this.sun = new THREE.DirectionalLight(0xfff1dc, 1.5), sh = sun.shadow; sun.castShadow = true; sh.mapSize.set(1024, 1024); sh.map = sunMap(1024); sh.camera.left = sh.camera.bottom = -5; sh.camera.right = sh.camera.top = 5; sh.camera.near = 1; sh.camera.far = 24; sh.bias = -.0006; sh.normalBias = .03; sh.camera.updateProjectionMatrix(); S.add(sun, sun.target); this.sky = new THREE.HemisphereLight(0xfff3e2, 0x8a7a66, .9); S.add(this.sky);
    this.lamps = []; below.street.traverse(o => { if (o.isPointLight) { const q = new THREE.PointLight(0, 0, .1); this.lamps.push(q); S.add(q); } else if (o.isSpotLight) { const q = new THREE.SpotLight(0, 0, .1); S.add(q, q.target); } }); S.environment = below.scene.environment; S.environmentIntensity = .7;
  }
  /** The one shadow falls round her, unless the light has taken the sun over. */
  follow(x, y, z) { if (this.taken) return; this.sun.target.position.set(x, y, z); this.sun.position.set(x + 1.6, y + 14, z + 1.1); }
}
