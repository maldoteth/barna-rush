import { hash, tube } from '../../kit.js';
import { bridge, mast, funnel, davits } from './outfit.js';
import { promenade, europaArches } from './promenade.js';
import { white, glass, steel, teak, sides, lamp } from './yard.js';

export function cruise(s) {
  const { id, b, d, l, far, block, loft, pane, repeat, post, dome } = s;
  const europa = id === 'msc-world-europa', costa = id === 'costa-toscana', luxury = id === 'cruise-luxury';
  const n = europa ? 11 : costa ? 10 : luxury ? 6 : 9;
  const pitch = 3.04, bottom = d + (luxury ? 4.7 : 6.8), top = bottom + pitch * n;
  const fore = l * (europa ? -.398 : luxury ? -.31 : -.354), end = l * (luxury ? .456 : .486);
  const breadth = b * (europa ? .846 : .88), mid = (end + fore) / 2;
  loft([[d - .18, b * .91, l * .84, l * .067], [d + .9, b * .96, l * .83, l * .07]], white);
  loft([[d + .87, b * .84, l * .82, l * .07], [bottom, b * .86, l * .84, l * .07]], glass, 'window');
  loft([[bottom - .75, b * .99, end - fore, mid], [bottom, b * .99, end - fore, mid]], white);
  promenade(s, bottom);
  const ranges = europa ? [[-.305, -.083, 5], [-.037, .136, 4], [.18, .367, 4]] : [[-.305, -.075, 5], [-.026, .18, 5], [.228, .36, 3]];
  for (const [a, z, count] of ranges) davits(s, d + 1.15, a * l, z * l, luxury ? count - 1 : count, luxury ? 2.96 : 4.56);
  const sections = europa ? [[fore + 9, -53, .99], [-53, 44, .9], [44, 83, 1], [83, end, .97]]
    : costa ? [[fore + 7, -60, .98], [-60, 16, .91], [16, 86, 1], [86, end, .95]]
      : [[fore + 6, -.09 * l, .98], [-.09 * l, .18 * l, .9], [.18 * l, end, .99]];
  const stagger = luxury ? 2.55 : costa ? 1.75 : europa ? .68 : 1.8;
  for (let j = 0; j < n; j++) {
    const y = bottom + j * pitch;
    const aft = end - j * stagger - (costa && j > 6 ? 4 : 0), front = fore + (j - n + 2) * (europa ? 1.13 : 1.67);
    const nose = front + 9.3, w = breadth * (j > n - 3 ? .97 : .928);
    const sill = costa ? 1.99 : luxury ? 1.54 : 1.23;
    loft([[y, w, 24, nose], [y + sill, w, 24, nose + .5]], white, 'paint', .67);
    loft([[y + sill, w - .18, 24, nose + .62], [y + pitch, w - .54, 24, nose + 1.34]], glass, 'glass', .67);
    if (!far) for (let i = -4; i <= 4; i++) repeat(.19, pitch - sill, .79, white, i * w * .056, y + (pitch + sill) / 2, nose - 11.03);
    if (europa) block(breadth * .6, pitch, 3, white, 0, y + pitch / 2, 82);
    for (const [a, finish, scale] of sections) {
      const limit = Math.min(finish, aft), start = a < fore + 12 ? front + 8.5 : a, length = limit - start;
      if (length < 1) continue;
      const z = (start + limit) / 2, edge = breadth * scale / 2;
      const slot = europa && a === 83 ? 8 + j * .24 : 0;
      for (const side of sides) {
        const width = edge - slot;
        block(width - 1.5, pitch, length, 0x415766, side * (slot + (width - 1.5) / 2), y + pitch / 2, z, far && j % 3 === 1 ? 'window' : 'glass');
        block(width + .14, .39, length, white, side * (slot + width / 2), y + .19, z);
        block(.16, .87, length, europa ? 0x344656 : 0x567d96, side * edge, y + .81, z, 'glass');
        if (finish === end && !far) {
          repeat(width, .83, .25, 0x517383, side * (slot + width / 2), y + .83, limit + .18);
          repeat(width, .12, .25, white, side * (slot + width / 2), y + 1.32, limit + .18);
          for (let i = 1; i < width / 2.55; i++) repeat(.16, 2.88, 1, white, side * (slot + i * 2.55), y + 1.53, limit - .24);
        }
        if (far) continue;
        if (slot) {
          repeat(.34, .18, length, white, side * slot, y + 1.29, z);
          for (let p = start + 1.44; p < limit; p += 3.2) pane(-side, 2.8, 1.3, glass, -slot + .06, y + 2.18, p);
        }
        if (a < fore + 12) {
          repeat(1.7, pitch + .1, 1.22, white, side * (edge - .81), y + pitch / 2, start + .4);
          repeat(4.4, .39, 3.7, white, side * (edge - 2.4), y + .33, start - 1.16, side * .56);
        }
        block(.2, .098, length, white, side * edge, y + 1.29, z);
        const count = Math.max(1, Math.round(length / 3.13)), step = length / count;
        for (let i = 0; i < count; i++) {
          const cabin = start + step * (i + .5), k = hash(i + Math.floor(a), j + 31 * side);
          pane(side, step * .88, 2.13, k < .33 ? 0x6a808b : glass, edge - 1.45, y + 1.52, cabin, k < .4 ? 'window' : 'glass');
          repeat(1.55, 2.7, .125, k > .24 ? 0xbfc6c4 : 0x879697, side * (edge - .74), y + 1.69, cabin - step / 2);
        }
      }
    }
  }
  bridge(s, top - pitch * (europa ? 3.2 : 1.78), fore - (europa ? 4.1 : 2), breadth * 1.01, 13, europa ? 5 : 4.15, b * 1.12);
  const retreat = luxury ? 16 : costa ? 22 : europa ? 7 : 16;
  const sunLength = end - fore - retreat - 3, centre = mid + (3 - retreat) / 2;
  const solidLength = europa ? sunLength - 60 : sunLength, solidMid = europa ? centre - 30 : centre;
  loft([[top - .22, breadth * 1.04, solidLength, solidMid], [top + .45, breadth * 1.05, solidLength, solidMid]], white);
  block(breadth * .88, .18, solidLength - 7, teak, 0, top + .49, solidMid);
  if (europa) {
    for (const side of sides) block(11.6, .76, 63, white, side * 14.65, top + .1, 123);
    europaArches(s, top, breadth);
    const path = Array.from({ length: 60 }, (_, i) => [4.1 * Math.sin(i * .49), top - .53 * i, 103 + 4.1 * Math.cos(i * .49)]);
    s.add(tube(path, .86, steel, far ? 30 : 128, far ? 4 : 8));
    post(.64, 34, white, 0, top - 17, 103);
  }
  for (const side of sides) {
    const x = side * breadth * .482;
    block(2.4, 2.2, sunLength - 18, glass, x, top + 1.53, centre, 'glass');
    block(3.2, .39, sunLength - 17, white, x, top + 2.8, centre);
    if (!far) for (let z = centre - sunLength / 2 + 11; z < centre + sunLength / 2 - 9; z += 5.2) {
      repeat(.23, 2.4, .26, white, x + side * 1.2, top + 1.55, z);
      block(.24, .16, .65, lamp, x + side * 1.23, top + 2.46, z, 'glow');
    }
  }
  const crown = fore + 20;
  loft([[top + .53, breadth * .93, 34, crown], [top + 4, breadth * .83, 33, crown + 1.4]], glass, 'glass', .8);
  loft([[top + 4, breadth * .93, 35, crown + 1], [top + 4.6, breadth * .91, 34, crown + 1]], white, 'paint', .8);
  mast(s, top + 4.6, crown - 6);
  for (const side of sides) {
    const x = side * breadth * .25;
    post(1.32, 2.5, steel, x, top + 5.72, crown + 4);
    dome(5.1, 5, 5.1, white, x, top + 8, crown + 4);
  }
  const fy = top + .56;
  if (europa) {
    for (const side of sides) funnel(s, fy, 48, 7.5, 20, 10.1, 0x1b2c47, 8.8 * side);
  } else funnel(s, fy, l * .206, luxury ? 8 : 13, luxury ? 12 : 17, luxury ? 6.6 : 9.6, costa ? 0xf6be2e : luxury ? 0xdeb27a : 0x1d3851);
  if (costa) {
    for (let i = -2; i <= 2; i++) post(.81, 3.6, 0x293443, i * 1.67, fy + 9.56, l * .206 + 2.8);
    dome(24, 6, 41, 0x8db1c1, 0, fy + 1, -65);
    for (const side of sides) {
      block(3, 5.2, 41, glass, side * 13.3, fy + 2.58, -65, 'glass');
      block(4, .45, 43, white, side * 13.3, fy + 5.38, -65);
      block(5, 6.5, 17, white, side * 14, top - .74, 3);
      block(5.2, 2.3, 16, glass, side * 14, top + .45, 3, 'glass');
    }
  }
  for (const z of europa ? [-l * .08, 12] : [-l * .08, l * (luxury ? .28 : .32)]) {
    loft([[fy, 11, 23, z], [fy + .7, 11.6, 24, z]], white, 'paint', .65);
    loft([[fy + .69, 9.7, 21, z], [fy + .76, 9.7, 21, z]], 0x36becd, 'glass', .65);
    if (!far) for (const side of sides) for (let i = 0; i < 13; i++) {
      repeat(2, .34, .82, 0x6aafbd, side * 8.3, fy + .22, z + i * 1.36 - 8);
      repeat(.57, .41, .83, white, side * 9.1, fy + .47, z + i * 1.36 - 8);
    }
  }
  if (luxury) return;
  const sz = europa ? 76 : 28;
  post(2.64, 9.5, white, 0, fy + 4.75, sz);
  post(3.64, .75, 0xe59a50, 0, fy + 9.5, sz);
  dome(7.7, 3, 7.7, europa ? 0x30a8bd : 0xf3c14d, 0, fy + 10, sz);
  for (const side of sides) {
    post(.32, 6, white, side * 4, fy + 3, sz);
    const path = Array.from({ length: 44 }, (_, i) => {
      const u = i / 43, t = u * Math.PI * 4.2 + side * 1.57;
      return [9 * Math.sin(t), fy + 9 - u * 7.9, sz + 11 * Math.cos(t)];
    });
    s.add(tube(path, .82, side < 0 ? 0xf27032 : 0x28a3bc, far ? 16 : 56, far ? 4 : 7));
  }
  block(12, .5, 7, white, 0, fy + 5.9, sz);
}
