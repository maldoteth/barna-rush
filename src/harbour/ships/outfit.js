import { sides, white, glass, steel, ink, lamp } from './yard.js';

export function bridge(s, y, z, width, depth, height, span) {
  const { loft, block, far } = s, sill = y + height * .32, roof = y + height * .89;
  loft([[y, width * .88, depth * .88, z], [sill, width, depth, z]], white);
  loft([[sill, width, depth, z], [roof, width * 1.05, depth * 1.06, z - height * .13]], glass, 'glass');
  loft([[roof, width * 1.08, depth * 1.11, z - height * .13], [y + height, width * 1.07, depth * 1.1, z - height * .13]], white);
  if (!far) {
    const n = Math.ceil(width / (height * .43));
    for (let i = 1; i < n; i++) block(height * .032, height * .62, .14, white, width * .77 * (i / n - .5), (sill + roof) / 2, z - depth * .517 - height * .068, 'paint', -.27);
  }
  for (const side of sides) {
    if (span > width * 1.05) {
      const extension = (span - width) / 2;
      block(extension + width * .12, height * .35, depth * .58, white, side * (span / 2 - extension / 2 - width * .06), y + height * .17, z);
      block(extension * .9, height * .51, depth * .52, glass, side * (span / 2 - extension * .48), y + height * .6, z, 'glass');
      block(extension + .3, height * .12, depth * .6, white, side * (span / 2 - extension / 2), roof, z);
    }
    block(height * .18, height * .12, height * .24, side < 0 ? 0xf53628 : 0x37ed91, side * span * .5, sill, z - depth * .23, 'glow');
  }
}

export function mast(s, base, z, top = s.h) {
  const { post, bar, block, far } = s, h = top - base, size = Math.min(1, h / 10);
  post(size * .44, h * .97, white, 0, base + h * .485, z, size * .09);
  post(.19 * size, .03 * h, lamp, 0, top - h * .015, z, .19 * size, 'glow');
  if (far && s.l < 35) {
    block(size * 5, size * .37, size * .6, steel, 0, base + h * .69, z);
    return;
  }
  for (const side of sides) bar([side * size * 1.7, base, z + size * .8], [0, base + h * .65, z], size * .14, steel);
  for (const t of [.43, .73]) {
    const y = base + h * t;
    block(size * 5, size * .22, size * 1.8, white, 0, y, z - size * .54);
    post(size * .34, size * .7, white, 0, y + size * .35, z - size);
    block(size * 3.8, size * .3, size * .37, ink, 0, y + size * .75, z - size, 'paint', 0, t * 5);
    if (!far) for (const side of sides) post(size * .051, size * 2.4, steel, side * size * 2.3, y + size * 1.2, z);
  }
}

export function funnel(s, y, z, w, depth, height, color, x = 0) {
  const { loft, post } = s, rake = height * .28;
  const band = [y + height * .84, w * .84, depth * .88, z + rake, x];
  loft([[y, w, depth, z, x], band], color, 'paint', .57);
  loft([band, [y + height, w * .8, depth * .84, z + rake * 1.12, x]], ink, 'matte', .57);
  for (const side of sides) post(w * .115, height * .2, 0x353c3e, x + side * w * .19, y + height, z + rake, w * .13);
}

export function davits(s, y, start, end, count, size) {
  const { b, loft, block, far, repeat } = s, pitch = (end - start) / count;
  for (const side of sides) for (let i = 0; i < count; i++) {
    const z = start + pitch * (i + .5), x = side * (b / 2 - size * .38), d = Math.min(size * 3, pitch * .86);
    if (far) {
      block(.92 * size, .66 * size, d, 0xe6772a, x, y + size * .41, z);
      continue;
    }
    loft([[y, size * .54, d * .72, z, x], [y + size * .4, size, d, z, x]], s.id === 'costa-toscana' ? 0xebe4d6 : 0xe45119, 'paint', .78);
    loft([[y + size * .4, size, d, z, x], [y + size * .8, size * .62, d * .76, z, x]], 0xff932d, 'paint', .7);
    block(size * .42, size * .14, d * .4, white, x, y + size * .85, z);
    for (let j = -3; j <= 3; j++) repeat(.16, size * .13, d * .084, ink, x + side * size * .418, y + size * .58, z + j * d * .097);
    for (const t of sides) {
      const a = z + t * d * .33;
      block(size * .13, size * 1.13, size * .14, steel, x - side * size * .52, y + size * .55, a);
      block(size * .63, size * .13, size * .14, white, x - side * size * .26, y + size * 1.1, a);
    }
  }
}
