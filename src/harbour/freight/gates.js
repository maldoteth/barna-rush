import { H } from '../../land.js';
import { sides, black, iron, alloy } from './shapes.js';

function mast(k, on) {
  k.slab(iron, 0, .54, 0, .48, 1.08, .53);
  k.slab(alloy, 0, 1.64, -.35, .1, 3.28, .1);
  k.slab(black, 0, 2.46, -.35, .87, .48, .16);
  for (const s of sides) {
    k.disc(s === on ? 0xff2417 : 0x5a1f19, 'z', s * .215, 2.46, -.23, .153, .11);
    k.rod(0xece6d6, .11, [-.58, 3.31 - s * .31, -.34], [.58, 3.31 + s * .31, -.34]);
    k.rod(0xcf3020, .115, [.33, 3.31 + s * .176, -.34], [.58, 3.31 + s * .31, -.34]);
  }
}

function arm(k, length) {
  k.slab(0xf6f1dd, length / 2, 0, 0, length, .165, .093);
  for (let d = .42; d < length - .2; d += .92) k.slab(0xd63121, d, 0, 0, .41, .172, .102);
}

export function crossings(layout, trains) {
  const gates = [];
  for (const q of layout.crossings) {
    const routes = [];
    for (const train of trains) {
      const { at, distance } = train.path.nearest(q.x, q.z);
      if (distance < 2) routes.push({ train, at });
    }
    if (!routes.length || gates.some(g => Math.hypot(g.x - q.x, g.z - q.z) < 5)) continue;
    const yaw = -q.bearing * Math.PI / 180;
    gates.push({ ...q, routes, yaw, dx: Math.cos(yaw), dz: -Math.sin(yaw), active: false, closed: 0 });
  }
  function update(batch, x, z, seconds) {
    for (const g of gates) {
      let warning = -1;
      for (const { train, at } of g.routes) {
        const from = at - 5, to = at + train.length + 5, head = train.head(seconds);
        if (head >= from && head <= to) { warning = 1; break; }
        const edge = head < from ? from : to;
        for (const d of [-4, 12]) {
          const other = train.head(seconds + d);
          if (other < from || other > to) continue;
          const remaining = Math.abs(d * (other - edge) / (other - head));
          warning = Math.max(warning, Math.min(1, remaining / (d > 0 ? 5 : 4)));
        }
      }
      g.active = warning >= 0;
      g.closed = Math.max(0, warning);
      if ((x - g.x) ** 2 + (z - g.z) ** 2 > 440 ** 2) continue;
      const light = g.active ? Math.floor(seconds * 2.5) % 2 ? 1 : -1 : 0;
      const length = g.width / 2 + .49;
      for (const s of sides) {
        const px = g.x + s * (length * g.dx - 6 * g.dz), pz = g.z + s * (6 * g.dx + length * g.dz);
        const yaw = g.yaw + (s === 1 ? 0 : Math.PI), y = H(px, pz);
        batch.place('mast' + light, gates.length * 2, k => mast(k, light), px, y, pz, yaw);
        if (light) batch.lamp(light * .215, 2.46, -.149, true);
        batch.place('arm' + length, gates.length * 2, k => arm(k, length), px, y + 1, pz, yaw + Math.PI, false, (1 - g.closed) * 1.48);
      }
    }
  }
  function blocks(x, z) {
    for (const g of gates) {
      if (!g.active || Math.abs(x - g.x) > g.width + 7 || Math.abs(z - g.z) > g.width + 7) continue;
      const dx = x - g.x, dz = z - g.z;
      if (Math.abs(dx * g.dx + dz * g.dz) < g.width / 2 + .5 && Math.abs(Math.abs(dz * g.dx - dx * g.dz) - 6) < .9) return true;
    }
    return false;
  }
  return { gates, update, blocks };
}
