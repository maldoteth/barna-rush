import { hash } from '../../kit.js';
import { createContainers, sizes } from '../containers.js';
import { sides, white, glass, steel, ink, lamp } from './yard.js';
import { bridge, mast, funnel } from './outfit.js';

function island(s, z, width, depth) {
  const { h, d, b, block, repeat, far, pane } = s;
  const base = h - Math.min(12.5, (h - d) * .35), roof = base - 3.1;
  const n = Math.round((roof - d) / 3), step = (roof - d) / n;
  block(width, roof - d, depth, white, 0, (roof + d) / 2, z);
  for (let i = 0; i < n; i++) {
    const y = d + step * i;
    block(width + 1.7, .27, depth + 1.4, steel, 0, y + .14, z);
    if (far) continue;
    for (const side of sides) {
      for (let j = 0; j < Math.floor(depth / 2.4); j++) pane(side, 1, 1.2, glass, width / 2 + .03, y + 1.67, z + 1.6 + j * 2.4 - depth / 2);
      for (let x = 1.7 - width / 2; x < width / 2 - 1; x += 2.4) repeat(.97, 1.1, .12, glass, x, y + 1.58, z + side * depth / 2);
      repeat(.1, .11, depth + 1.4, white, side * (width / 2 + .83), y + 1.1, z);
      for (let j = -2; j <= 2; j++) repeat(.1, 1, .1, white, side * (width / 2 + .83), y + .61, z + j * depth / 4);
    }
  }
  bridge(s, roof, z, width + 2.4, depth * .95, 3.1, b * 1.015);
  mast(s, base, z);
}

const pitch = 12.86, xStep = sizes.hc[0] + .043;

export function stowage(l, d) {
  const mega = l > 350, feeder = l < 200;
  const rows = mega ? 24 : feeder ? 9 : 16, towers = mega ? 28 : feeder ? 7 : 20;
  const start = -pitch * (towers - 1) / 2 + (feeder ? -6 : 1.8);
  const loadingBay = mega ? 14 : feeder ? 3 : 9;
  function tiers(bay) {
    if (bay === loadingBay) return mega ? 9 : feeder ? 4 : 6;
    const cluster = Math.floor(bay / 3);
    const empty = mega && (bay === towers - 1 || bay === 11);
    return empty ? 0 : Math.max(2, (mega ? 10 : feeder ? 5 : 8) - Math.floor(hash(cluster, 499) * (mega ? 5 : 3)) - Math.max(0, 3 - bay));
  }
  const pickup = [rows % 2 ? 0 : xStep / 2, d + .95 + tiers(loadingBay) * sizes.hc[1], start + pitch * loadingBay];
  return { mega, feeder, towers, rows, start, tiers, loadingBay, pickup };
}

function stacks(s) {
  const { l, b, d, far, group, block, bar, repeat } = s;
  const { mega, feeder, towers, rows, start, tiers, loadingBay } = stowage(l, d);
  const units = createContainers();
  const house = mega ? 8 : feeder ? towers : 15, stack = mega ? 22 : feeder ? towers + 1 : 16;
  const houseZ = start + pitch * house, stackZ = start + pitch * stack;
  island(s, houseZ, b * .54, 10.4);
  const funnelWidth = b * .29;
  block(funnelWidth + 2.2, s.h - d - 17, 10, white, 0, (s.h + d - 17) / 2, stackZ);
  funnel(s, s.h - 17, stackZ, funnelWidth, 8.6, 9.6, mega ? 0x22292c : 0xba4432);
  for (let bay = 0; bay < towers; bay++) {
    if (bay === house || bay === stack) continue;
    const z = start + bay * pitch;
    const count = rows - (bay === 0 ? (mega ? 12 : 4) : bay === 1 || bay === towers - 1 ? 4 : bay === 2 ? 2 : 0);
    const height = tiers(bay);
    const width = count * xStep;
    block(width + 1.2, .95, 12.62, 0x545e5d, 0, d + .475, z);
    if (height === 0) {
      const color = 0x71463d;
      for (let i = 0; i <= count; i++) {
        const x = (i - count / 2) * xStep;
        repeat(.32, 15, .41, color, x, d + 8.44, z + 6.13);
        if (!far) repeat(.32, 15, .41, color, x, d + 8.44, z - 6.13);
      }
      for (let i = 1; i <= 5; i++) repeat(width, .32, .54, color, 0, d + 1 + i * 2.85, z + 6.13);
      continue;
    }
    for (let row = 0; row < count; row++) {
      const x = (row - (count - 1) / 2) * xStep;
      const index = bay * 103 + row, edge = row === 0 || row === count - 1;
      const levels = bay === loadingBay && row === Math.floor(count / 2) ? height : height - Math.floor(hash(index, 882) * 2) - (edge && height > 3 ? 1 : 0);
      if (far && !edge) {
        const stackHeight = levels * sizes[bay % 4 ? 'hc' : '40'][1];
        block(2.44, stackHeight, 12.15, [0x734238, 0x665b57, 0x465964, 0x8e503c][index % 4], x, d + .95 + stackHeight / 2, z);
        continue;
      }
      let y = d + .95;
      for (let tier = 0; tier < levels; tier++) {
        const run = Math.floor(bay / 2) * 4129 + row * 53 + Math.floor(tier / 3) * 301;
        const seed = hash(index, tier) > .27 ? run : index * 1013 + tier * 37;
        const type = bay % 4 === 0 ? '40' : hash(seed, 39) < .065 ? 'reefer' : 'hc';
        units.add(type, x, y, z, 0, seed);
        y += sizes[type][1];
      }
    }
    if (far) continue;
    for (const side of sides) {
      const x = side * width / 2;
      repeat(.54, 5.94, .5, steel, x, d + 3.44, z - 6.4);
      for (const a of sides) bar([x, d + .9, z + a * 6], [x, d + 6.7, z + a * 3.46], .083, steel);
      block(.48, .3, .48, lamp, x, d + 6.53, z - 6.4, 'glow');
    }
    repeat(width, .38, .56, steel, 0, d + 6, z - 6.43);
  }
  const load = units.build();
  for (const mesh of load.children) {
    const colors = mesh.instanceColor;
    for (let i = 0; i < colors.count; i++) {
      const r = colors.getX(i), g = colors.getY(i), b = colors.getZ(i), grey = (r + g + b) * .068;
      colors.setXYZ(i, r * .74 + grey, g * .74 + grey, b * .74 + grey);
    }
  }
  group.add(load);
}

function bulk(s) {
  const { d, b, block, bar, post, far, repeat } = s;
  for (let i = 0; i < 5; i++) {
    const z = -60 + i * 27;
    block(b * .74, 2.3, 21, 0x723931, 0, d + 1.15, z);
    for (const side of sides) {
      block(b * .375, .65, 21.6, 0xad5d48, side * b * .19, d + 2.6, z);
      if (!far) for (let j = -5; j <= 5; j++) repeat(b * .35, .2, .23, 0xa1513e, side * b * .19, d + 3, z + j * 1.94);
    }
    if (i === 4) continue;
    const p = z + 13.5, x = i % 2 ? -4 : 4, color = 0xe9c384;
    post(2.4, 8, color, 0, d + 4, p, 2.1);
    block(5, 6, 5.2, color, 0, d + 11, p);
    block(2.8, 2, 2.2, glass, 1.2, d + 12, p - 2, 'glass');
    bar([0, d + 9, p], [x, d + 12, p - 24], 1.34, color, .57);
    bar([0, d + 13, p], [0, d + 17, p + 1], 1, color, .36);
    for (const a of sides) bar([a, d + 16, p], [x, d + 12, p - 24], .094, ink);
    bar([x, d + 12, p - 24], [x, d + 8, p - 24], .14, ink);
  }
}

export function pipes(s) {
  const { d, l, b, far, block, bar, post, repeat } = s, k = Math.min(1, l / 145);
  const tint = [0xc1bba8, 0xb35c48, 0x477780, steel];
  block(b * .74, .44, l * .66, 0x6a483d, 0, d + .23, 0);
  for (const side of sides) {
    const y = d + 1.34 * k;
    for (let j = 0; j < (far ? 2 : 6); j++) {
      const x = side * (2 + j * 1.05) * k;
      bar([x, y, -l * .33], [x, y, l * .33], .36 * k, tint[j % 4]);
      if (!far) {
        bar([x, y, -l * .33], [x, d, -l * .33], .36 * k, tint[j % 4]);
        const z = (j - 2.5) * 1.63 * k;
        bar([x, y, z], [x, y + 1.33 * k, z], .32 * k, steel);
        bar([x, y + 1.33 * k, z], [side * b * .43, y + 1.33 * k, z], .32 * k, steel);
        post(.42 * k, 1.36 * k, 0xb35434, side * b * .4, y + 1.7 * k, z);
      }
    }
    for (let i = -3; i <= 3; i++) {
      const z = i * .092 * l;
      post(1.81 * k, 1.3 * k, 0x9b6b53, side * .32 * b, d + .84 * k, z);
      post(1.55 * k, .46 * k, steel, side * .32 * b, d + 1.53 * k, z);
      if (!far) repeat(1.2 * k, 3 * k, .4 * k, steel, side * .43 * b, d + 1.5 * k, z);
    }
  }
  block(k * 3, .35, .69 * l, steel, 0, d + k * 3, 0);
  for (let z = -l * .33; z < l * .34; z += 8 * k) block(k, k * 3, .42, white, 0, d + 1.5 * k, z);
}

export function cargo(s) {
  const { d, b, l, h, use, dome, post, block, far } = s;
  if (use === 'container') return stacks(s);
  island(s, l * .374, b * .62, l * .085);
  funnel(s, d, l * .438, b * .22, l * .048, (h - d) * .59, 0xc34e35);
  if (use === 'bulk') return bulk(s);
  if (use === 'tanker') return pipes(s);
  for (let i = 0; i < 5; i++) {
    const z = -l * .32 + i * 43.9;
    post(20.8, 4.2, 0x8b9b9d, 0, d + 2.1, z);
    dome(40.9, 36, 40.9, 0xd7d9d4, 0, d + 2, z);
    post(2.1, 2.4, 0xb9c2c1, 0, d + 20.48, z);
    if (!far) for (const side of sides) {
      block(.53, 5, .52, steel, side * 21, d + 2.5, z);
      block(.22, 1.2, 43.9, white, side * 21, d + 5.2, z);
    }
  }
  block(3.2, .62, 203, steel, 0, d + 21.72, 0);
}
