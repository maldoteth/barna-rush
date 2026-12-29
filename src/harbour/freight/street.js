import { H } from '../../land.js';
import { sides, black, iron, rubber, glass, alloy } from './shapes.js';
import { car } from './wagons.js';
import { local } from './stacks.js';

const white = 0xe7e6df, amber = 0xd38824;

function axle(k, z, r = .49) {
  if (k.far) return k.slab(black, 0, r, z, 2.44, 1.8 * r, 1.7 * r);
  for (const s of sides) {
    k.disc(rubber, 'x', s * 1.11, r, z, r, .37);
    k.disc(alloy, 'x', s * 1.301, r, z, r * .62, .05);
    k.disc(iron, 'x', s * 1.336, r, z, r * .31, .038, 8);
  }
}

function tractor(k, yard, paint) {
  const w = yard ? 1.42 : 2.41, x = yard ? -.48 : 0;
  k.slab(iron, 0, .87, 0, 2.3, .46, 5.57);
  k.slab(paint, x, 1.69, -1.57, w, 1.48, 2.46);
  k.slab(glass, x, 2.83, -1.57, w - .03, .93, 2.38);
  k.slab(paint, x, 3.38, -1.57, w + .04, .22, 2.51);
  k.slab(black, x, 1.68, -2.812, w - .64, .89, .04);
  if (!yard) k.shell(paint, 3.47, 1.17, 1.18, 3.96, 1.08, .68, -1.49);
  for (const s of sides) {
    axle(k, s * 1.74);
    k.slab(0xffedbd, s * .89, .91, -2.81, .39, .2, .052);
    if (!k.far) {
      k.slab(paint, x + s * (w / 2 - .064), 2.77, -2.71, .12, 1.1, .17);
      k.slab(black, x + s * (w / 2 + .11), 2.72, -2.54, .16, .43, .23);
      k.slab(alloy, s * 1.04, .65, .04, .42, .61, 1.48);
    }
  }
  if (yard) k.disc(amber, 'y', x, 3.56, -1.25, .14, .21, 8);
  if (!k.far) for (let j = 0; j < 5; j++) k.slab(iron, x, 1.36 + j * .15, -2.847, w - .69, .047, .035);
}

function chassis(k) {
  k.slab(0x5c4440, 0, 1.19, 0, 2.45, .26, 12.35);
  k.slab(iron, 0, .77, 6.11, 2.44, .54, .22);
  for (const s of sides) {
    k.slab(0xc22921, s * .93, .71, 6.24, .45, .24, .07);
    k.slab(alloy, s * 1.21, .74, -.88, .08, .31, 5.3);
  }
  for (let j = 0; j < 3; j++) axle(k, 2.42 + j * 1.35);
}

function reachStacker(k) {
  k.slab(amber, 0, 1.38, 0, 2.58, 1.22, 6.31);
  k.slab(iron, 0, 1.94, 2.26, 2.82, 1.16, 2.63);
  k.slab(glass, 0, 2.72, -.83, 1.78, 1.6, 1.75);
  k.slab(amber, 0, 3.6, -.83, 1.91, .21, 1.91);
  k.slab(black, 0, 5.33, -4.11, 6, .32, 1.85);
  for (const s of sides) {
    axle(k, s * 2.19, .79);
    k.rod(iron, .26, [s * 1.07, 2.2, 2.85], [s * 1.07, 5.89, -4.1]);
    k.rod(alloy, .14, [s * 1.2, 1.29, -1.18], [s * 1.1, 4.1, -.62]);
    k.slab(amber, s * 2.88, 5.18, -4.1, .31, .55, 2.45);
  }
}

function forklift(k) {
  k.slab(iron, 0, .48, 0, 1.24, .38, 2.45);
  k.slab(amber, 0, .84, .16, 1.23, .42, 2.05);
  k.slab(amber, 0, 1.11, .96, 1.22, .37, .62);
  k.slab(black, 0, 1.29, .45, .64, .62, .16);
  k.slab(black, 0, 2.21, .08, 1.28, .11, 1.68);
  k.slab(0xff9d12, .43, 2.35, .59, .14, .21, .14);
  k.slab(iron, 0, 2.86, -1.26, 1.22, .14, .19);
  for (const s of sides) {
    k.slab(iron, s * .54, 1.56, -1.26, .12, 2.56, .19);
    for (const z of [-.82, .79]) {
      k.disc(rubber, 'x', s * .58, .34, z, .34, .27);
      k.disc(alloy, 'x', s * .72, .34, z, .18, .04);
      k.slab(black, s * .54, 1.59, z * .86, .087, 1.17, .087);
    }
  }
}

function pallet(k) {
  k.rest = 'matte';
  k.slab(iron, 0, .43, -1.42, 1.15, .81, .11);
  k.slab(0xb79261, 0, .16, -2.13, 1.22, .16, 1.18);
  k.slab(0xcbb893, 0, .73, -2.13, 1.18, .98, 1.15);
  for (const s of sides) {
    k.slab(iron, s * .37, .04, -2.06, .14, .08, 1.26);
    k.slab(0x485453, s * .37, .74, -2.13, .052, .99, 1.16);
  }
}

const aisles = [{ x: -1778, z: 5424, bearing: 6 }, { x: -1829, z: 5418, bearing: 6 }];

function coach(k, paint) {
  k.slab(white, 0, 1.24, 0, 2.53, 1.73, 12.41);
  k.slab(glass, 0, 2.71, 0, 2.54, 1.33, 12.38);
  k.slab(white, 0, 3.45, 0, 2.54, .19, 12.38);
  k.slab(alloy, 0, 3.62, .3, 1.65, .3, 4);
  k.slab(paint, 0, 1.53, 0, 2.56, .64, 12.43);
  k.slab(glass, 0, 1.93, -6.22, 2.48, 1.38, .08);
  k.slab(glass, 1.28, 1.98, -5.31, .06, 2.69, 1.21);
  for (const s of sides) {
    axle(k, s * 3.72);
    k.slab(0xffe6bc, s * .89, .87, -6.24, .54, .15, .06);
    if (!k.far) for (let j = 0; j < 9; j++) k.slab(black, s * 1.273, 2.73, j * 1.32 - 4.71, .028, 1.3, .08);
  }
}

function passenger(k, n) {
  k.rest = 'cloth';
  const skin = [0xce9570, 0x86583e, 0xdca17b][n % 3];
  const shirt = [0xa34b39, 0x447080, 0xe6e1d4, 0x293f5d][n % 4];
  k.shell(shirt, .82, .18, .133, 1.41, .216, .12);
  k.set({ c: skin }).turn([[.077, 1.39], [.078, 1.48], [.138, 1.55], [.135, 1.72]], [0, 0, 0], 'y', 8);
  k.disc(0x49352e, 'y', 0, 1.71, .015, .15, .12, 8);
  for (const s of sides) {
    k.rod(0x363844, .097, [.09 * s, .88, 0], [.1 * s, .45, -.046], [.105 * s, .08, .104 * s]);
    k.slab(black, .1 * s, .053, .104 * s - .043, .17, .11, .26);
    k.rod(shirt, .074, [.17 * s, 1.35, 0], [.255 * s, 1.14, 0]);
    k.rod(skin, .058, [.255 * s, 1.16, 0], [.26 * s, .86, -.078]);
  }
  if (n % 3) {
    k.rod(iron, .024, [.26, .91, 0], [.35, .39, .34]);
    k.slab(n % 2 ? 0x4c5868 : 0x843d31, .35, .28, .36, .34, .51, .24);
  }
}

function loop(slot, r, run, distance) {
  const half = run * 2 + Math.PI * r, d = (distance % (half * 2) + half * 2) % (half * 2);
  const sign = d < half ? 1 : -1, u = d % half;
  const turn = Math.max(0, u - run * 2) / r;
  const p = local(slot, sign * r * Math.cos(turn), sign * (run - Math.min(u, run * 2) - r * Math.sin(turn)));
  p.yaw = turn + (sign > 0 ? 0 : Math.PI) - slot.bearing * Math.PI / 180;
  return p;
}

const deck = (x, z) => z > 7620 ? 0 : H(x, z);
const north = { x: 597, z: 3448, bearing: 26 }, south = { x: 130, z: 4930, bearing: 9.218 };
const stops = [[north, 42, -806], [north, 44, -519], [north, 37, 84], [north, 34, 493], [south, 46, 17]];

export function street(slots) {
  const routes = slots.filter(q => q.id.startsWith('sud-') ? ['189', '261'].includes(q.id.split('-')[2]) : Number(q.id.split('-')[1]) % 114 === 55);
  const motors = [];
  function update(batch, x, z, seconds) {
    motors.length = 0;
    for (const [i, slot] of routes.entries()) {
      const best = slot.rows === 10;
      if ((x - slot.x) ** 2 + (z - slot.z) ** 2 > 840 ** 2) continue;
      const r = best ? 19 : 12, run = slot.bays * 6.25 + 2, yard = i % 3 !== 1;
      const total = 4 * run + 2 * Math.PI * r, period = best ? 180 : 72;
      const distance = (seconds / period + i * .38197) * total;
      for (let j = 0; j < (best ? 4 : 1); j++) {
        const d = distance + j * total / 4;
        const cab = loop(slot, r, run, d), trailer = loop(slot, r, run, d - 6.87);
        const far = Math.hypot(cab.x - x, cab.z - z) > 140;
        const paint = yard ? amber : i % 2 ? 0x47709b : white;
        batch.place('cab' + paint, 96, k => tractor(k, yard, paint), cab.x, deck(cab.x, cab.z), cab.z, cab.yaw, far);
        batch.place('chassis', 96, chassis, trailer.x, deck(trailer.x, trailer.z), trailer.z, trailer.yaw, far);
        if ((i + j) % 4) batch.load((i + j) % 7 ? '40' : 'reefer', i * 19 + j, 1.32, 0);
        motors.push({ ...cab, speed: total / period });
      }
      if (best || i % 2) continue;
      const phase = seconds * Math.PI / 20 + i;
      const lift = local(slot, -31, 48 + 4.5 * Math.cos(phase));
      batch.place('stacker', 32, reachStacker, lift.x, deck(lift.x, lift.z), lift.z, -slot.bearing * Math.PI / 180, Math.hypot(x - lift.x, z - lift.z) > 135);
      motors.push({ ...lift, speed: .71 * Math.sin(phase) });
    }
    for (const [i, aisle] of aisles.entries()) {
      if (Math.hypot(x - aisle.x, z - aisle.z) > 280) continue;
      const phase = seconds * Math.PI / 24 + i * 2;
      const p = local(aisle, 0, 14 * Math.cos(phase));
      const yaw = -aisle.bearing * Math.PI / 180;
      const lift = .13 + 1.24 * Math.max(0, -Math.cos(phase) * 4 - 3);
      batch.place('forklift', 2, forklift, p.x, 0, p.z, yaw);
      batch.place('pallet', 2, pallet, p.x, lift, p.z, yaw);
      motors.push({ ...p, speed: 14 * Math.PI / 24 * Math.sin(phase) });
    }
    for (const [site, u, v] of stops) {
      const mid = local(site, u, v);
      if (Math.hypot(mid.x - x, mid.z - z) > 510) continue;
      const yaw = -site.bearing * Math.PI / 180;
      for (let i = 0; i < 10; i++) {
        const taxi = i > 2, paint = [0x367988, 0x4c5374, 0xc36d37][i];
        const p = local(site, u + (taxi ? 2 : 5), v + (taxi ? (i - 5) * 5.8 : (i - 1) * 15));
        batch.place(taxi ? 'taxi' : 'coach' + paint, 48, k => taxi ? car(k, 0, 0, 0, true) : coach(k, paint), p.x, H(p.x, p.z), p.z, yaw + Math.PI, Math.hypot(p.x - x, p.z - z) > 140);
      }
      if (Math.hypot(mid.x - x, mid.z - z) > 180) continue;
      for (let i = 0; i < 37; i++) {
        const p = local(site, u - 1.85 + .49 * (i % 5), v + 16 * Math.sin(i * 83.3) + (i % 4 ? 0 : 7 * Math.sin(seconds * .13 + i)));
        batch.place('passenger' + (i % 6), 48, k => passenger(k, i % 6), p.x, H(p.x, p.z), p.z, yaw + i * 3.27);
      }
    }
    return motors;
  }
  return update;
}
