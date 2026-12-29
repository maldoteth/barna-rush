// A round basin of stone with a plume of water, for the ornamental fountains the map knows. 3.6 m across.
export const meta = {
  id: 'brollador', name: 'Fountain', kind: 'street',
  about: 'Barcelona has some three hundred ornamental fountains. In a dry year they are the first to go quiet.',
  place: { order: 8, at: 'real', spots: ['here'], reach: 8, alone: true, each: q => q[2] < 7 ? 1 : 0, size: [3.7, 3.7], tall: 2, solid: 1.8, face: 'road', near: 34, far: 190, maxNear: 3, maxFar: 10, farShadow: true },
};
export function build(k, detail) {
  const n = detail ? 12 : 40, S = 0xaaa294, rim = k.lathe([[1.8, 0], [1.8, .1], [1.72, .14], [1.72, .4], [1.82, .44], [1.82, .54], [1.5, .54], [1.5, .3], [0, .3]], S, n), stem = k.lathe([[.3, .3], [.22, .5], [.16, .9], [.55, 1.06], [.6, 1.12], [.52, 1.12], [0, 1.04]], S, n);
  for (const g of [rim, stem]) k.shade(g, (x, y, z, c) => { c.multiplyScalar(.86 + .2 * k.hash(Math.round(x * 9 + z * 6), Math.round(y * 14))); if (y < .3) c.multiplyScalar(.86); });
  return { parts: { stone: [rim, stem], water: [k.cyl(1.5, 1.5, .01, 0x3c5a58, n, 0, .42, 0), k.cyl(.52, .52, .01, 0x4a6a66, n, 0, 1.1, 0)], clear: [...jet(k, detail, 0, 1.1, 0, .95), ...(detail ? [] : k.around(18, .56, () => k.rod([0, 1.1, 0], [0, .43, .16], .008, 0xe6f0f2, .02, 4)))] } };
}
/** A plume: a thin core that spreads and falls back. */
export const jet = (k, detail, x, y, z, h) => [k.lathe([[.018, 0], [.03, h * .55], [.07, h * .85], [.1, h * .96], [0, h]], 0xf2f8fa, detail ? 5 : 9, x, y, z), k.lathe([[.1, h * .9], [.2, h * .72], [.25, h * .4], [.27, 0]], 0xdfeaee, detail ? 5 : 11, x, y, z)];
