import { hash, tube } from '../../kit.js';
import { glass, ink, white, lamp, sides, steel } from './yard.js';

export function promenade(s, bottom) {
  const { b, l, d, far, pane, repeat, block, id } = s;
  const europa = id === 'msc-world-europa', luxury = id === 'cruise-luxury';
  const half = b / 2, k = Math.min(1, d / 10);
  for (const side of sides) {
    const edge = side * half;
    for (const [a, end] of [[-.277, -.114], [-.082, .098], [.13, .24], [.268, .35]]) {
      const z = (a + end) / 2 * l, length = (end - a) * l;
      block(.14, 1.55 * k, length, glass, edge, d - 2.45 * k, z, 'glass');
      if (far) continue;
      for (let i = a * l + 1; i < end * l; i += 2.54) {
        pane(side, 1.76, 1.27 * k, 0x223447, half + .11, d - 2.45 * k, i);
        repeat(.17, 1.68 * k, .31, white, edge, d - 2.45 * k, i - 1.07);
        pane(side, 1.02, .87 * k, glass, half + .087, d - 4.86 * k, i);
      }
    }
    if (!far) {
      for (let i = 0; i < l * .23; i++) {
        const z = l * -.252 + i * 2.56;
        if (hash(i, 89) < .24) continue;
        pane(side, .45 * k, .44 * k, ink, half + .038, d - 7.24 * k, z, 'glass');
      }
      for (const t of [-.235, -.098, .115, .253]) {
        const z = t * l, y = 4.66 * k;
        block(.24, 4.98 * k, 4.58 * k, 0x8e989c, edge, y, z);
        block(.29, 4.53 * k, 4.18 * k, white, edge, y, z);
        repeat(.34, 4.48 * k, .11, steel, edge, y, z);
        block(.4, .21, 3.8 * k, lamp, edge, y + 2.24 * k, z, 'glow');
        for (const a of sides) pane(side, .74 * k, .68 * k, ink, half + .18, y + .37, z + a * k, 'glass');
      }
      for (const t of [-.18, -.03, .31]) {
        const z = t * l;
        block(.22, 1.8 * k, 6, 0x67767c, edge, 3.18 * k, z);
        for (let j = -3; j <= 3; j++) repeat(.3, .11, 6.1, steel, edge, (3.18 + .24 * j) * k, z);
      }
      for (let z = -.29 * l; z < .36 * l; z += 5.3) {
        repeat(.22, 1.42, .16, white, side * (half - .14), bottom + .55, z);
        repeat(.16, .12, 5.36, steel, side * (half - .14), bottom + 1.18, z + 2.65);
      }
    }
    for (const t of [europa ? -.06 : -.049, europa ? .16 : .204]) {
      const z = t * l, width = luxury ? 8 : 13;
      block(1.7, bottom - d - 1, width, white, side * (half - .92), (d + bottom) / 2, z);
      block(1.87, bottom - d - 2, width - .92, 0x182b3a, side * (half - .89), (d + bottom) / 2, z, 'glass');
      if (!far) for (let j = -2; j <= 2; j++) {
        repeat(.18, bottom - d - 1.7, .23, steel, edge, (d + bottom) / 2, z + j * width / 5);
        block(.2, .22, .35, lamp, edge, bottom - 1.24, z + j * width / 5, 'glow');
      }
    }
  }
}

export function europaArches(s, top, breadth) {
  const { far, add, post, block, dome, loft } = s;
  for (const side of sides) {
    const x = side * breadth * .535;
    for (const [z, length, rise] of [[-117, 90, 8.3], [45, 114, 7.2]]) {
      const points = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, y = top + 1.54 + rise * (1 - (2 * t - 1) ** 2);
        points.push([x, y, z + t * length]);
        if (!far && i % 2 === 1) post(.13, y - top, steel, x, (y + top) / 2, z + t * length);
      }
      add(tube(points, .54, white, far ? 10 : 24, far ? 4 : 7));
    }
    block(2.1, 3.7, 37, 0x233d4a, x * .91, top + 4.56, -78, 'glass');
    block(3.2, .4, 38, white, x * .91, top + 6.57, -78);
    for (let i = 0; i < 4; i++) post(.64, 4.6, steel, side * 8.8 + (i % 2 - .5) * 2.1, top + 10.77, 48 + Math.floor(i / 2) * 3);
  }
  loft([[top + .6, 28, 46, -76], [top + 6.54, 24, 45, -76]], glass, 'glass', .62);
  dome(22, 3.25, 27, 0x91b3c2, 0, top + 6, -73);
}
