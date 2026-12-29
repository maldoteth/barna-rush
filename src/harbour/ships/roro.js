import { bridge, mast, funnel, davits } from './outfit.js';
import { white, glass, steel, ink, sides, lamp } from './yard.js';

function ramp(s, x, width, height, z) {
  const { d, block, bar, far, repeat } = s;
  block(width + 1.4, height + .6, .68, ink, x, d + height / 2 - .3, z - .63);
  block(width, height, .5, steel, x, d + height / 2, z - .35);
  if (far) return;
  for (let i = 0; i <= 8; i++) repeat(.24, height, .16, 0x677578, x + width * (i / 8 - .5), d + height / 2, z - .09);
  for (let i = 0; i < 12; i++) repeat(width / 12, .43, .14, i % 2 ? ink : 0xe9a528, x + width * ((i + .5) / 12 - .5), d + .27, z - .075);
  for (const dir of sides) {
    const u = x + dir * (width / 2 + .38);
    bar([u, d, z - .24], [u, d + height * 1.15, z - 2.67], .15, 0xe7b958);
    block(.5, .76, .35, 0xf0ac28, u, d + .4, z - .18);
  }
}

export function roro(s) {
  const { l, b, d, h, far, use, id, loft, pane, block, repeat, post } = s;
  const car = use === 'car', italy = id === 'ferry-italy', local = id === 'ferry-balearic';
  const base = car ? 30 : italy ? 16.8 : local ? 13 : 14;
  const f = l * (car ? -.463 : -.389), z = l * .493, width = b * .979;
  loft([[d - .38, b * .926, l * .86, l * .066], [base - .75, width, z - f, (z + f) / 2]], car ? 0xebeae1 : italy || local ? white : 0x0d9094, 'paint', .5);
  loft([[base - .75, width, z - f, (z + f) / 2], [base, b * .99, z - f, (z + f) / 2]], car ? 0xd8853a : white, 'paint', .5);
  if (far && !car) for (const side of sides) {
    block(.21, .5, l * .66, white, side * b / 2, d - .73, .045 * l);
    for (let j = 0; j < 5; j++) block(.48, 1.67, 3.8, ink, side * b * .486, base - 2.15, l * .31 + j * 5.7);
  }
  if (!far) for (const side of sides) {
    const edge = side * b * .486;
    for (let z = -.302 * l; z < .444 * l; z += 5.7) {
      const tall = z > .336 * l;
      block(.42, tall ? 1.86 : .82, tall ? 3.9 : 2.26, ink, edge, base - 2.15, z);
      if (!tall) for (let j = -1; j <= 1; j++) repeat(.47, .091, 2.24, steel, edge, base - 2.15 + j * .24, z);
    }
    for (const z of [-.205, .14, .32]) {
      repeat(.21, 2.87, 2.47, 0x526265, side * b / 2, d * .52, z * l);
      repeat(.23, 2.56, 2.23, steel, side * b / 2, d * .52, z * l);
      pane(side, 1, .7, glass, b / 2 + .144, d * .52 + .4, z * l);
    }
    if (!car) {
      repeat(.16, .45, .68 * l, white, side * b / 2, d - .64, .046 * l);
      repeat(.16, .36, .68 * l, ink, side * b / 2, d - 1.07, .046 * l);
      for (let z = l * .312; z < l * .47; z += 1.84) {
        repeat(.14, 1.36, .16, white, edge, base + .68, z);
        repeat(.15, .12, 1.85, white, edge, base + 1.32, z + .92);
      }
    }
  }
  if (car) {
    ramp(s, b * .18, 12, 16, l / 2);
    for (const side of sides) {
      block(.42, 12.6, 14, 0x485864, side * b * .484, d + 6, 21);
      block(.45, 12, 13, 0xb9c0bc, side * b * .485, d + 6, 21);
      if (!far) for (let i = 0; i < 13; i++) {
        block(1.7, 1.3, 5, steel, side * 12.3, base + .64, -63 + i * 12);
        pane(side, 3.3, .8, ink, 13.2, base + .71, -63 + i * 12, 'glass');
      }
    }
    block(21, 2.4, 22, white, 0, base + 1.2, -69);
    bridge(s, base + 2.4, -72, 22, 10, 3.3, b);
    mast(s, base + 5.7, -71);
    funnel(s, base, 72, 6, 11, 6.7, 0x204667, 8);
    return;
  }
  for (const side of sides) {
    const x = side * b * .196, w = b * .345, h = base - d;
    block(w, h, 1.1, 0x18202a, x, d + h / 2, l / 2 - .64);
    block(w + .4, .52, 1.6, steel, x, base - .17, l / 2 - .4);
    for (const sign of sides) {
      block(.35, h, .55, steel, x + sign * w / 2, d + h / 2, l / 2 - .25);
      if (!far) for (let i = 0; i < 6; i++) repeat(.36, .38, .08, i % 2 ? ink : 0xecad34, x + sign * w / 2, d + .2 + i * .38, l / 2 + .05);
    }
    if (!far) block(w * .77, .12, .14, lamp, x, base - .62, l / 2, 'glow');
  }
  const n = italy ? 5 : local ? 4 : 3, pitch = 3.02, top = base + n * pitch;
  for (let i = 0; i < n; i++) {
    const start = f + 2.1 + i * .65, end = l * (italy ? .45 : local ? .404 : .31) - i * (italy ? 4.1 : local ? 9 : 7.6);
    const y = base + i * pitch, w = b * (i > n - 2 ? .804 : .892);
    const level = [y + pitch - .35, w, end - start, (end + start) / 2];
    loft([[y, w, end - start, (end + start) / 2], level], white);
    loft([level, [y + pitch, w + 1.15, end - start + .4, (end + start) / 2]], steel);
    const windows = Math.floor(w / 2.57);
    if (far) block(w * .72, 1.22, .16, glass, 0, y + 1.51, start, 'glass');
    else for (let j = 0; j < windows; j++) {
      const x = w * .74 * ((j + .5) / windows - .5);
      block(1.37, 1.22, .18, glass, x, y + 1.59, start, 'window');
      repeat(1.47, .16, .21, steel, x, y + .95, start);
      block(1.46, 1.35, .18, glass, x, y + 1.59, end, 'window');
    }
    for (const side of sides) {
      if (far) pane(side, end - start - 11, 1.1, glass, w / 2 + .04, y + 1.55, (start + end) / 2);
      else for (let a = start + 5; a < end - 4; a += 2.34) {
        pane(side, a < 0 && i < n - 1 ? 1.1 : 2.08, 1.34, glass, w / 2 + .06, y + 1.59, a);
        if (i === 0) repeat(.11, .13, 2.35, white, side * b * .49, y + 1, a);
      }
    }
  }
  const front = f + 7, funnelZ = l * (italy ? .249 : local ? .164 : .226);
  if (id === 'hypatia-de-alejandria') {
    loft([[base, b * .68, 34, 57], [top - 1.1, b * .436, 28, 54]], 0x098991);
    for (const side of sides) {
      block(2.6, 4.7, 14, white, side * 7.7, base + 2.33, 75);
      block(2.3, 1.6, 12.7, steel, side * 7.7, base + 5.48, 75);
    }
    post(.29, 9.5, white, 0, base + 4.7, 86, .16);
    block(2.6, .18, .24, steel, 0, base + 8.86, 86);
  }
  bridge(s, top - .38, front, b * .84, 11, 3.1, b * 1.08);
  mast(s, top + 2.72, front + 1);
  if (local) {
    for (const side of sides) funnel(s, top, 36, 4.2, 9.3, 6.2, 0xc13e29, side * 6.4);
    davits(s, base + .4, -26, 24, 4, 3.66);
  } else {
    funnel(s, top, funnelZ, b * .34, 13, Math.min(9, h - top - 2), italy ? 0xf3c056 : 0x06757f);
    davits(s, base + .4, italy ? -44 : -38, italy ? 49 : -7, italy ? 7 : 2, 3.86);
  }
  for (const side of sides) {
    for (let i = 0; i < 5; i++) post(1.3, 1.3, white, side * 6.1, top + .62, -37 + i * 9);
    if (!far) for (let j = 0; j < 11; j++) {
      const p = l * (.056 * j - .27);
      block(.19, .23, .42, lamp, side * b * .49, base - .48, p, 'glow');
    }
  }
}
