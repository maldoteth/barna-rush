// The station alone on a page, for tools/urquinaona.mjs. Not part of the game.
import * as THREE from 'three';
import { Finish, LOOK } from '../../../light/finish.js'; import { build } from '../../kit/index.js'; import { FAR, OUT } from './plan.js'; import { stand } from './street.js'; import { EXPOSURE, INSIDE } from '../../below.js'; import { COMMON } from '../../kit/surface.js'; import { U } from '../../../data.js';

const cv = document.getElementById('view'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: true }); R.autoClear = false; R.info.autoReset = false; R.setPixelRatio(1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(48, 1.5, .05, 400), fin = new Finish(R); let S = null; scene.background = new THREE.Color(.75, .85, 1.0); scene.add(new THREE.HemisphereLight(0xfff6ea, 0x77736a, 2.2));
Object.assign(LOOK, INSIDE); COMMON.uSky.value.set(.46, .44, .46); // an afternoon in December
const size = (w, h) => { R.setSize(w, h, false); fin.resize(w, h, 4); cam.aspect = w / h; };
window.URQ = {
  THREE, scene, R, fin, cam,
  async load() { U.uNight.value = 0; const t = performance.now(); S = this.S = await build('urquinaona', { G: {}, foot: { pos: { x: 0, z: 0 } } }); S.group.updateMatrixWorld(true); scene.add(S.group); S.group.add(cam); stand(scene); for (const z of [FAR, OUT]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 9), new THREE.MeshBasicMaterial({ color: 0, side: 2 })); m.position.set(z < 0 ? -20 : 0, -.6, z); S.group.add(m); } let v = 0, i = 0; S.group.traverse(o => { if (o.geometry) { v += o.geometry.attributes.position.count; i += (o.geometry.index?.count || 0) / 3; } }); return { ms: Math.round(performance.now() - t), corners: v, triangles: i }; },
  /** c: { p: [x, y, z], to: -1 towards the hill or 1 towards the sea, yaw to the right, pitch up, roll, f: focal length for a picture 36 wide }, all in the frame of the station. */
  shot(c, w = 1200, h = 800) { size(w, h); cam.fov = 2 * Math.atan(18 / c.f * h / w) * 180 / Math.PI; cam.updateProjectionMatrix(); cam.position.set(...c.p); cam.rotation.set(c.pitch || 0, (c.to > 0 ? Math.PI : 0) - (c.yaw || 0), c.roll || 0, 'YXZ'); cam.updateMatrixWorld(true); this.draw(24); return { calls: R.info.render.calls, triangles: R.info.render.triangles }; },
  draw(n = 1) { for (let i = 0; i < n; i++) { R.info.reset(); for (const f of S.ticks) f(.05); fin.render(scene, cam, EXPOSURE); } },
  /** Milliseconds a picture takes, read back so that the card has really finished. */
  time(n = 60) { const g = R.getContext(), b = new Uint8Array(4); this.draw(3); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); const t = performance.now(); for (let i = 0; i < n; i++) { this.draw(1); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); } return (performance.now() - t) / n; },
};
window.READY = true;
