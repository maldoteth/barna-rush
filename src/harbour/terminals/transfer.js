import { createContainers, sizes } from '../containers.js';
import { group, structure, sides, white, glass, steel, graphite } from './structure.js';

const yellow = 0xffb52f;

function tractor(s, x, z) {
  const { box, cyl } = s;
  box(2.42, .39, 12.52, graphite, x, 1.155, z);
  box(2.53, .16, 12.55, yellow, x, 1.27, z);
  box(2.5, .61, 4, 0x294158, x, .88, z - 6.93);
  box(2.36, 1.09, 2.45, white, x, 1.62, z - 7.72);
  box(2.26, 1.04, 2.23, glass, x, 2.63, z - 7.75);
  box(2.43, .23, 2.42, white, x, 3.26, z - 7.75);
  box(1.71, .45, .11, graphite, x, 1.37, z - 8.95);
  for (const sign of sides) {
    for (const i of [-7.87, -5.3, 3.87, 5.29]) {
      cyl(.56, .56, .36, 0x20272a, 10, x + sign * 1.11, .65, z + i, 0, 0, Math.PI / 2);
      cyl(.31, .31, .39, steel, 8, x + sign * 1.12, .65, z + i, 0, 0, Math.PI / 2);
    }
    box(.12, 1.1, .14, white, x + sign * 1.09, 2.62, z - 8.83);
    s.light(() => box(.37, .22, .16, 0xfff0cc, x + sign * .9, 1.04, z - 8.99));
  }
}

function head(parent, materials, height) {
  const trolley = group(parent, 0, 0, 0, height);
  const s = structure(trolley, materials);
  s.box(5.2, 1.55, 11.6, 0x627b8c, 0, 0, 0);
  s.box(4.5, .51, 10, graphite, 0, -.99, 0);
  s.box(2.74, 3.3, 2.62, white, 1, -2.29, -5.63);
  s.box(2.88, 2.12, 2.72, glass, 1, -2.32, -5.63);
  s.box(3.21, .22, 3.03, white, 1, -1.11, -5.63);
  s.light(() => s.box(1.5, .25, 1.72, 0xe6fdff, 1, -4.06, -5.7));
  for (const sign of sides) s.box(.19, 2.77, .23, steel, 1 + sign * 1.36, -2.3, -6.94);
  s.finish();
  const ropes = group(trolley, 0, 0, 0, -1);
  const lines = structure(ropes, materials);
  for (const side of sides) for (const end of sides) {
    for (const x of [.81, 1.19]) lines.box(.071, 1, .071, 0x2a3338, x * side, -.5, 4.26 * end);
  }
  lines.finish();
  const spreader = group(parent);
  const lock = structure(spreader, materials);
  lock.box(1.86, .85, 7.86, yellow, 0, .66, 0);
  lock.box(1.16, .43, 12.14, 0xdf8125, 0, .37, 0);
  for (const sign of sides) {
    lock.box(2.52, .68, 1.38, yellow, 0, .36, 5.42 * sign);
    lock.box(2.15, .95, 1.38, graphite, 0, .99, 4.25 * sign);
    for (const end of sides) lock.box(.27, .73, .33, graphite, .99 * sign, .4, 5.83 * end);
  }
  lock.finish();
  return (x, y) => {
    trolley.position.x = x;
    spreader.position.set(x, y, 0);
    ropes.scale.y = Math.max(.02, height - 2.13 - y);
  };
}

function ease(t) {
  const a = Math.max(0, Math.min(1, t));
  return a * a * (3 - 2 * a);
}

export function transfer(parent, materials, { start, end, lift, height, offset, yard = false }) {
  const move = head(parent, materials, height);
  const s = structure(parent, materials);
  const type = yard ? '40' : 'hc', boxHeight = sizes[type][1];
  if (!yard) tractor(s, end[0], 0);
  s.finish();
  const containers = createContainers();
  containers.add(type, 0, 0, 0, 0, 3451 + offset);
  const load = containers.build();
  load.userData.hoist = { offset, yard };
  parent.add(load);
  return seconds => {
    const t = 60 - Math.abs(60 - (seconds + offset) % 120);
    const across = ease((t - 17) / 18);
    const x = start[0] + (end[0] - start[0]) * across;
    const bottom = start[1] + (lift - start[1]) * ease((t - 3) / 14) + (end[1] - lift) * ease((t - 35) / 16);
    load.position.set(x, bottom, 0);
    move(x, bottom + boxHeight + ease((t - 52) / 8) * (yard ? 4 : 11));
  };
}
