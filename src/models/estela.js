// A slab of rough granite with a bronze plate: memorials that are a stone and a sentence.
import { plate } from './_escultura.js';
export const meta = {
  id: 'estela', name: 'Memorial stone', kind: 'street',
  about: 'A stone, a date and a wreath once a year. The city has some hundred of them.',
  place: { order: 9, at: 'real', spots: ['here'], reach: 9, alone: true, size: [1.2, 1.2], tall: 2, solid: 0.5, face: 'road', near: 30, far: 190, maxNear: 4, maxFar: 14, farShadow: true },
};
export function build(k, detail) {
  const n = detail ? 2 : 6, rows = Array.from({ length: n + 1 }, (_, j) => { const t = j / n, w = .5 - t * .08, d = .2 - t * .05; return [[-w, d], [-w * .4, d * 1.15], [w * .5, d], [w, d * .8], [w, -d], [w * .3, -d], [-w * .5, -d], [-w, -d * .9]].map(([x, z], i) => [x + (k.hash(i, j) - .5) * .07, .1 + t * (1.75 + (x > 0 ? .14 : 0)), (z < 0 ? z : z + (k.hash(j, i) - .5) * .06)]); });
  const top = rows[n], lid = Array.from({ length: 8 }, () => [0, 1.93, 0]), slab = k.skin([...rows, lid], 0x8b867d, { closeU: true, smooth: false }); k.shade(slab, (x, y, z, c) => c.multiplyScalar(.84 + .3 * k.hash(Math.round(x * 14), Math.round(y * 12 + z * 9))));
  return { parts: { stone: [slab, k.box(1.35, .12, .8, 0x7e7a72, 0, .06, 0)], metal: plate(k, .52, .38, 1.15, -.215, detail) } };
}
