// The player's own electric car. Body and inside come from tools/cars/cars.mjs and tools/cars/cockpit.mjs; here it gets a driver, a steering wheel that turns and the picture on its screen (src/drive/screen.js).
import { car } from './_car.js';
import { screen } from '../drive/screen.js';
export const meta = { id: 'car_own', name: 'Your electric car', about: 'It waits at the charging points. No engine, no gears, and a screen where others have dials.', kind: 'vehicle', demo: { roll: .3 } };
const MIRROR = { at: [.001, 1.272, -.4048], w: .222, h: .043, tilt: .16, turn: .1 }, SCREEN = { at: [.015, .962, -.512], w: .352, h: .205, tilt: -.14, turn: -.09 }, RATIO = 7;
export const build = (k, detail) => car(k, 'car_own', detail, {
  who: 0,
  more({ extra, far }) { if (far) return; const T = k.THREE, plane = q => new T.PlaneGeometry(q.w, q.h).toNonIndexed().applyMatrix4(new T.Matrix4().compose(new T.Vector3(...q.at), new T.Quaternion().setFromEuler(new T.Euler(q.tilt, q.turn, 0)), new T.Vector3(1, 1, 1))); extra.push({ geo: plane(SCREEN), mat: screen(k).material }, { geo: plane(MIRROR), mat: mirror(k) }); },
  move(J, roll, { steer = 0 }) { for (const s of ['L', 'R']) { const rim = J['rim' + s], tyre = J['tyre' + s]; if (!rim) return; rim.rotation.set(roll, -steer, 0, 'YXZ'); tyre.rotation.y = -steer; } J.helm.rotation.z = -steer * RATIO; },
});
let glass; /** What a small mirror shows of the street behind: the rear window, sky above and road below, too small to make out more. It is as bright as the light outside. */
function mirror(k) {
  if (glass) return glass; const T = k.THREE, c = document.createElement('canvas'); c.width = 256; c.height = 50; const g = c.getContext('2d'), sky = g.createLinearGradient(0, 8, 0, 44); g.fillStyle = '#16181b'; g.fillRect(0, 0, 256, 50); for (const [t, q] of [[0, '#b9cbd8'], [.42, '#d5dcdf'], [.5, '#7d837f'], [.56, '#5d6165'], [1, '#494d51']]) sky.addColorStop(t, q); g.filter = 'blur(1.6px)'; g.fillStyle = sky; g.beginPath(); g.moveTo(62, 9); g.lineTo(196, 9); g.lineTo(216, 40); g.lineTo(40, 40); g.closePath(); g.fill(); g.fillStyle = '#23262a'; for (const x of [84, 160]) { g.beginPath(); g.roundRect(x, 24, 24, 24, 8); g.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; glass = new T.MeshStandardMaterial({ map: t, roughness: .35, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .45 }); glass.name = 'car mirror'; glass.userData.noShadow = true;
  glass.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1. - uNight * .96;'); }; glass.customProgramCacheKey = () => 'car-mirror'; return glass;
}
