// Loose stones of the hills, half sunk in the earth: slate and sandstone in a scatter of small and a few larger ones. Three scatters.
import * as THREE from 'three';
import { Green, stand, noise } from '../green/grow.js';
export const meta = { id: 'hill_stones', name: 'Hill stones', about: 'Licorella, the brown slate under the Turons. It splits in the hand and rings under a bicycle tyre.', kind: 'street' };
const make = v => { const b = new Green(841 + v), n = [9, 5, 13][v]; for (let i = 0; i < n; i++) { const big = !i && v < 2, r = big ? b.r(.1, .17) : b.r(.018, .055), a = b.r(0, 6.283), q = big ? 0 : Math.sqrt(b.r()) * .75, x = Math.cos(a) * q, z = Math.sin(a) * q, g = new THREE.IcosahedronGeometry(1, big ? 1 : 0), P = g.attributes.position, s = b.r(0, 90), flat = b.r(.4, .75), k = b.r(.75, 1.25), warm = b.r(); for (let j = 0; j < P.count; j++) { const u = P.getX(j), w = P.getY(j), t = P.getZ(j), m = .72 + .56 * noise(u * 1.3 + s, w * 1.3 + 9, t * 1.3 + s); P.setXYZ(j, x + u * m * r * 1.25, w * m * r * flat + r * .12, z + t * m * r); } g.computeVertexNormals(); const c = [.2 + .07 * warm, .175 + .025 * warm, .145 - .02 * warm].map(e => e * k); g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: P.count }, () => c).flat(), 3)); b.solid(g, { sky: .85 }); }
  return b.done({ h: .15, girth: 0 }); };
export const green = { variants: 3, make, see: 32, max: 40, maxMid: 260, shadow: false };
export const build = (k, detail) => stand(green, detail);
