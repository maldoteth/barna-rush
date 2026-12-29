// Three blocks of stone, one through another.
export const meta = {
  id: 'escultura_blocs', name: 'Stone on stone', kind: 'street',
  about: 'The democratic city of the eighties gave every new square a sculpture. Few squares had asked.',
  place: { order: 9, at: 'real', spots: ['here'], reach: 9, alone: true, size: [1.6, 1.6], tall: 2.6, solid: 0.7, face: 'road', near: 30, far: 190, maxNear: 4, maxFar: 14, farShadow: true },
};
export function build(k, detail) {
  const b = (w, h, d, hex, at, rot) => k.shade(k.put(k.box(w, h, d, hex), { at, rot }), (x, y, z, c) => c.multiplyScalar(.88 + .2 * k.hash(Math.round(x * 8), Math.round(y * 8 + z * 5))));
  return { parts: { stone: [b(1.4, .5, 1.2, 0xa39d90, [0, .25, 0], [0, 0, 0]), b(.62, 1.5, .55, 0xb7b0a0, [-.22, 1.2, .05], [0, .25, .06]), b(1.35, .5, .5, 0x8d887e, [.1, 2.05, -.02], [0, -.2, -.1]), b(.4, .42, .4, 0xc2bcae, [.42, .7, -.25], [0, .7, 0])] } };
}
