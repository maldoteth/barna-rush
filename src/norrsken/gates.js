import * as THREE from 'three';
import { GROUND } from './plan.js';

const { x: X, z0: Z0, lanes: LANES, step: STEP, r: R, post: POST, hinge: HINGE, end: END, high: HIGH, reader: READER } = GROUND.gates,
  FIRST = Z0 + 0.1,
  WAIT = new THREE.Color(2.6, 1.05, 0.24),
  YES = new THREE.Color(0.12, 2.6, 0.65);
const glass = (color, opacity) => new THREE.MeshStandardMaterial({ color, roughness: 0.06, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });

/** One of the two clear wings of a lane, its hinge at the origin, reaching along x; its edge has a material of its own. */
function wing(long) {
  const s = new THREE.Shape();
  s.moveTo(0, 0.14);
  s.lineTo(long - 0.1, 0.14);
  s.bezierCurveTo(long - 0.01, 0.16, long, 0.3, long, 0.53);
  s.bezierCurveTo(long, 0.76, long - 0.01, 0.9, long - 0.1, 0.92);
  s.lineTo(0, 0.92);
  return new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -0.005);
}

/** What moves and shines at the gates of the hall: smoked glass in the five machines (the rest of them is baked: tools/norrsken/machines.mjs), two clear wings a lane, a ring of light on each reader. Gives a function that sets them as the floors' gates say: g.open from 0 to 1, g.want above 0 once a card was accepted. */
export function gatesOf(hall, gates) {
  const smoked = glass(0x0a0d0d, 0.58),
    clear = glass(0xc3e7e6, 0.11),
    edge = new THREE.MeshStandardMaterial({ color: 0xd3efe5, roughness: 0.2, transparent: true, opacity: 0.85 }),
    shape = wing((STEP - 2 * R) / 2 - 0.022),
    side = new THREE.PlaneGeometry(END - 0.045 - POST - 0.08, HIGH - 0.115),
    ring = new THREE.TorusGeometry(0.0375, 0.0026, 8, 48).rotateX(Math.PI / 2),
    add = (parent, geometry, material, x, y, z) => {
      const m = new THREE.Mesh(geometry, material);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    };
  for (let i = 0; i <= LANES; i++) for (const s of [-1, 1]) add(hall, side, smoked, X + (POST + 0.08 + END - 0.045) / 2, (HIGH + 0.015) / 2, FIRST + STEP * i + s * (R - 0.012)).renderOrder = 4;
  const lanes = gates.map((g, i) => ({
    g,
    lamp: add(hall, ring, new THREE.MeshBasicMaterial(), X + READER, HIGH + 0.0225, FIRST + STEP * (i + 1)).material,
    wings: [-1, 1].map(s => {
      const hinge = new THREE.Group();
      hinge.position.set(X + HINGE, 0, FIRST + STEP * (i + (s < 0 ? 0 : 1)) - s * (R + 0.006));
      hall.add(hinge);
      const leaf = add(hinge, shape, [clear, edge], 0, 0, 0);
      leaf.rotation.y = (s * Math.PI) / 2;
      leaf.renderOrder = 6;
      return { hinge, s };
    }),
  }));
  const show = () => {
    for (const { g, lamp, wings } of lanes) {
      const t = g.open * g.open * (3 - 2 * g.open);
      lamp.color.copy(g.want > 0 ? YES : WAIT);
      for (const { hinge, s } of wings) hinge.rotation.y = -s * t * 1.52;
    }
  };
  show();
  return show;
}
