import { Box3, Vector3 } from 'three';
import { DEEP, FLOORS, GROUND, HEAD, LEVELS, TIERS, WELL, level } from './plan.js';

const box = (x0, y0, z0, x1, y1, z1) => new Box3(new Vector3(x0, y0, z0), new Vector3(x1, y1, z1));
const orbit = FLOORS[1].orbit,
  spa = GROUND.studio.stairs,
  walk = level(4).y,
  courts = box(1, 0, 0, 24, 19, 28),
  /** The opening of the stairs to the spa. */
  down = box(spa.x0, -1, spa.z0, spa.x1, 0.2, spa.z1),
  /** All of those stairs, as they stand in the spa. */
  steps = box(spa.x0, level(-1).y, spa.z0, spa.x1, 0.2, spa.z1),
  shaft = box(WELL.x0 - 0.2, 0, WELL.z0 - 0.3, HEAD.east, level(5).y + 3, DEEP),
  round = box(orbit.x0, 7.2, 4, orbit.x1, 8.2, 15),
  above = box(TIERS.x - TIERS.half, walk - 0.7, TIERS.bend - TIERS.sea, TIERS.x + TIERS.half, walk + 3.3, TIERS.bend + TIERS.city),
  below = box(TIERS.x - TIERS.half, level(3).y, 0, TIERS.x + TIERS.half, walk, TIERS.bend + TIERS.city);

/** Whether an eye at x, z stands so near the rail of the opening, or so well behind its gate, that it sees the Town Hall below. */
const overRail = ({ x, z }) => (z > TIERS.back - 0.4 && Math.abs(x - TIERS.x) < 9) || Math.hypot((x - TIERS.x) / (TIERS.half + 4), (z - TIERS.bend) / (TIERS.sea + 4)) < 1;

/** Which groups of the house an eye can see: a set of numbers of LEVELS. id: the storey whoever looks stands on; eye: where the eye is, in metres of the house; view: what the picture takes in, in the same frame. */
export function inSight(id, eye, view) {
  const seen = new Set([id]),
    add = (...list) => list.forEach(n => seen.add(n)),
    { x, y, z } = eye,
    stairs = x > WELL.x0 - 0.1 && x < HEAD.east && z > WELL.z0 - 0.1;
  if (id >= 0 && view.intersectsBox(shaft)) add(8);
  if (stairs && id >= 0) {
    add(8);
    for (const l of LEVELS) if (!l.hidden && l.id >= 0 && l.y > y - 5.7 && l.y < y + (l.id === 5 ? 9 : 4)) add(l.id);
  }
  if (id <= 0 && (view.intersectsBox(id ? steps : down) || (x > spa.x0 && x < spa.x1 && z > spa.z0 - 0.5))) add(-1, 0);
  if (id >= 0 && id <= 4 && view.intersectsBox(courts)) {
    add(9);
    if (x < (id <= 1 ? 46 : 29)) add(0, 1);
    if (id === 4 && x < 40) add(5);
  }
  if ((id === 1 || id === 2) && (view.intersectsBox(round) || (x > orbit.x0 - 1 && x < orbit.x1 + 1 && z > 4 && z < 15))) add(1, 2);
  if (id === 3 && view.intersectsBox(above)) add(4);
  if (id === 4 && overRail(eye) && view.intersectsBox(below)) add(3);
  if (id === 5) {
    if (z < 3.4 || z > 25) add(4);
    if (x < 27) add(9);
  }
  return seen;
}
