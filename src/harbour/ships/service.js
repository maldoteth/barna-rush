import { bridge, mast, funnel } from './outfit.js';
import { pipes } from './cargo.js';
import { white, ink, sides, steel, glass, lamp } from './yard.js';

export function service(s) {
  const { id, b, d, l, far, block, bar, post, repeat, loft, pane, dome } = s;
  if (id === 'bunker-barge') {
    pipes(s);
    block(9.8, 4.55, 11, white, 0, d + 2.26, 33);
    bridge(s, d + 4.54, 31, 8.7, 7, 2.72, b * .91);
    mast(s, d + 7.26, 31);
    funnel(s, d + 4, 37, 2, 2.4, 4.6, 0xca662d, 3.3);
    return;
  }
  const tug = id === 'tug', pilot = id === 'pilot';
  const y = d + (tug ? 3.4 : pilot ? 1 : .43), z = -l * (tug ? .07 : pilot ? .035 : .136), h = tug ? 2.96 : pilot ? 1.91 : 1.68;
  const color = pilot ? 0xf48620 : white;
  loft([[d, b * .73, l * (pilot ? .53 : .386), z], [y, b * .63, l * .35, z]], color);
  if (pilot) {
    loft([[y, 3.28, 6.37, z], [y + 1.52, 3.03, 5.02, z + .48]], glass, 'glass');
    loft([[y + 1.52, 3.36, 5.55, z + .42], [y + h, 3.21, 5.26, z + .46]], color);
    for (const side of sides) {
      block(.14, 1.59, .16, color, side * 1.54, y + .78, z - 1.83, 'paint', .59);
      block(.18, 1.55, .28, color, side * 1.53, y + .76, .35);
      block(.26, .21, .22, side > 0 ? 0x28d683 : 0xe23424, side * 1.62, y + 1.68, -.3, 'glow');
    }
  } else bridge(s, y, z, b * .6, l * .247, h, b * .73);
  mast(s, y + h, z + .34);
  for (const side of sides) {
    const r = tug ? .56 : .17;
    block(2 * r, r * 1.75, l * .648, ink, side * (b / 2 - r * .42), d - .32, l * .077, 'rubber');
    bar([side * (b / 2 - r * .42), d - .32, -l * .246], [side * b * .241, d, -l * .438], r, ink);
    bar([side * b * .241, d, -l * .438], [0, d + r * .4, -l * .48], r, ink);
    if (tug) {
      funnel(s, d, 2.3, 1.86, 2.9, 6.45, 0xc34b32, side * 4.05);
      if (!far) for (let i = 0; i < 10; i++) repeat(.31, .76, .35, 0x353a38, side * 6.22, d - .36, -6.9 + i * 1.87);
    }
    if (!far) {
      const x = side * b * .314;
      if (tug) {
        block(.56, 2.64, 1.47, 0x989d90, x, d + 1.39, z + 1.12);
        pane(side, 1, .83, glass, Math.abs(x) + .36, d + 2.1, z + 1.12);
        for (let j = 0; j < 5; j++) repeat(.31, .088, .22, white, x + side * .43, d + 1.57 + j * .3, z + 3.95);
        bar([x, d + .21, z - 3.27], [x, y + .48, z - 2.36], .21, white);
        post(.14, 1.28, steel, x, y + h + .42, z - 1);
        dome(.67, .67, .67, lamp, x, y + h + 1.04, z - 1);
      }
      for (let j = 0; j < 6; j++) {
        const a = l * (-.22 + j * .102), u = side * (b / 2 + r * .38);
        block(.27, 1.73 * r, .31, ink, u, d - .32, a);
        bar([u, d + .24, a], [u, d - .82, a], .11, steel);
      }
      for (let i = 0; i < 10; i++) repeat(.06, .87, .06, white, side * b * .455, d + .44, l * (-.22 + i * .067));
      block(.07, .08, .61 * l, white, side * b * .455, d + .86, l * .082);
    }
  }
  if (tug) {
    bar([-2.17, d + 1.3, 8.4], [2.17, d + 1.3, 8.4], 1, steel);
    for (const side of sides) block(.48, 2.6, 2.4, 0xe9a636, side * 2.19, d + 1.26, 8.4);
    block(7.4, 1.64, 1.42, ink, 0, d - .17, l / 2 - .71, 'rubber');
    if (!far) for (let i = -7; i <= 7; i++) {
      const z = i * .24;
      bar([z, d + 1.32, 8.4], [z + .142, d + 1.32, 8.4], 1.06, 0xcbb27e);
    }
  } else {
    if (!pilot) {
      block(b * .86, .32, 1.43, 0x90603f, 0, d + .16, l * .134);
      for (const side of sides) {
        post(.13, .8, white, .74 * side, d + .4, l * .165);
        if (!far) bar([side * .74, d + .79, l * .165], [side * b * .435, d + .82, l * .24], .061, steel);
      }
    }
    post(.32, .76, steel, 0, d + .38, l * .283);
    if (!far) post(.43, .14, ink, 0, d + .8, l * .283);
  }
}
