import { Matrix4 } from 'three';
import { carry, mix } from '../hero/acts.js';
import { gait } from '../play/gait.js';
import { toWorld, turned } from './entrance.js';

const distance = ([x, z], [a, b]) => Math.hypot(x - a, z - b);

function steps(I, points, name, entering) {
  const F = I.foot;
  const route = points.map(([x, z]) => toWorld(x, z));
  const length = points.reduce((d, p, i) => d + distance(p, i ? points[i - 1] : I.own()), 0);
  F.glide();
  F.start('wade', length / .96 + .2, {
    pose: t => gait({ t, cycle: t * .92, v: route.length ? .96 : 0 }),
    move(t, dt) {
      if (!route.length) return;
      const [x, z] = route[0], dx = x - F.pos.x, dz = z - F.pos.z, d = Math.hypot(dx, dz);
      if (d < .045) { route.shift(); return; }
      I.G.walk.head = F.yaw = Math.atan2(dx, -dz);
      const k = Math.min(1, .96 * dt / d);
      F.pace(dx * k, dz * k);
    },
    end() {
      if (route.length) return;
      if (entering) F.wind = 1;
      I.ui.toast('Inner Flow', entering ? `In the ${name}` : 'Back on the pool deck', entering ? 'Walk in the water or use the steps to get out.' : '', 2800);
    },
  });
}

/** Each entry and exit follows the same collision-tested flight as walking by hand. */
export function poolAction(I, pos) {
  const y = I.foot.y - I.y;
  for (const pool of I.house.levels.get(-1).info.floors) {
    if (pool.kind !== 'basin' || !pool.ways) continue;
    const name = pool.name.toLowerCase();
    for (const { top, foot } of pool.ways) {
      const dx = foot[0] - top[0], dz = foot[1] - top[1], length = Math.hypot(dx, dz);
      const t = Math.max(0, Math.min(1, ((pos[0] - top[0]) * dx + (pos[1] - top[1]) * dz) / (length * length)));
      const onLine = [top[0] + dx * t, top[1] + dz * t];
      if (distance(pos, onLine) > (t > .14 && t < .85 ? .46 : .88)) continue;
      const entering = y > (pool.water + pool.y - pool.deep) / 2;
      const points = [onLine, entering ? foot : top];
      return [`${entering ? 'Step into' : 'Get out of'} the ${name}`, () => steps(I, points, name, entering)];
    }
  }
}

function recline(t, high, angle) {
  const start = gait({ t }), pose = carry(start, new Matrix4().makeRotationX(angle));
  pose.hip.set(0, high + .15, 0);
  for (const [s, m] of [['L', -1], ['R', 1]]) {
    const foot = pose['foot' + s], hand = pose['hand' + s];
    const bent = s === 'L';
    foot.p.set(m * .105, high + (bent ? .115 : .10), bent ? -.59 : -.79);
    foot.pole.set(m * (bent ? .22 : .12), 1, -.2);
    if (bent) foot.q.copy(start.footL.q);
    hand.p.set(m * .23, high + (bent ? .19 : .16), bent ? -.045 : -.09);
    hand.pole.set(m * .5, -.2, .4);
    hand.q = null;
  }
  return mix(start, pose, Math.min(1, t / .84));
}

export function lounger(I, bed) {
  const F = I.foot;
  return [`Lie on the ${bed.cabin === 'Infrared' ? 'infrared' : 'heated'} lounger`, () => {
    const [x, z] = toWorld(bed.x, bed.z), yaw = turned(bed.yaw), high = bed.y + I.y - F.y;
    F.glide();
    F.pos.set(x, 0, z);
    F.sat = bed;
    F.yaw = I.G.walk.head = yaw;
    F.seat = high;
    const dx = Math.sin(yaw + .48), dz = -Math.cos(yaw + .48);
    const arm = Math.min(2, F.room(F.y + 1.32, dx, dz, 2));
    F.shot = { from: [x + arm * dx, F.y + 2.12, z + arm * dz], at: [x, F.y + high, z], fov: 57 };
    const angle = (90 - bed.back) * Math.PI / 180;
    const seat = high / F.bike.hero.root.scale.y;
    F.start('sit', Infinity, { pose: t => recline(t, seat, angle) });
  }];
}
