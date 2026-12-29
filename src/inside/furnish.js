// Puts the room together: the stone, the light in it, and whatever lives there. Each part is loaded on its own when somebody comes near the temple.
import { aloof } from '../land.js'; import { FRAME, read } from './plan.js'; import { room } from './room.js'; import { light } from './light.js'; import { Visitors } from './visitors.js'; import { Sound } from './sound.js'; import { Signs } from './signs.js'; import { Seats } from './seats.js'; import { Bird } from './bird.js';

/** I: the Inside of index.js. Gives { group, plan, life }: the plan as read() of plan.js has it, and what makes each part of the life in the room. */
export async function furnish(I, breath) {
  const R = room(); await R.ready; await breath(); R.raw = R.plan; R.plan = read(R.raw); R.group.position.set(FRAME.x, I.y, FRAME.z); R.group.rotation.y = -FRAME.yaw; R.group.updateMatrixWorld(true); R.group.traverse(o => { for (const m of [].concat(o.material || [])) if (m.landKind !== 3) aloof(m); });
  R.light = await light(I, R, breath);
  R.life = [() => R.light, I => Visitors.make(I, breath), I => new Signs(I), I => new Seats(I), () => Sound.make(I, breath), I => new Bird(I)]; return R;
}
