// The old town's wall lantern: four-sided, on a scrolled iron bracket fixed to the wall at y = 0. reach: how far out it hangs
export const meta = { id: 'bcnv_lamp', name: 'Wall lantern on an iron bracket', size: { reach: .8 } };
export function build(k, detail, { reach: R }) {
  const I = 0x17181a, iron = [], T = k.THREE, b = (p, q, r) => iron.push(k.bar(p, q, r, I, detail ? 3 : 4)), cone = (r1, r0, h, y, hex, open = false) => k.put(k.paint(new T.CylinderGeometry(r1, r0, h, 4, 1, open), hex), { at: [0, y, R], rot: [0, Math.PI / 4, 0] });
  iron.push(k.box(.07, .55, .03, I, 0, -.12, .015)); b([0, .02, 0], [0, .02, R], .017); const S = [[.03, -.34], [.2, -.36], [.36, -.28], [.46, -.14], [.62, -.03]].map(([z, y]) => [0, y, z / .8 * R]); for (let i = 1; i < S.length; i++) b(S[i - 1], S[i], .013);
  if (!detail) for (const [z, y, r] of [[.17, -.13, .1], [.33, -.09, .065]]) iron.push(k.put(k.torus(r, .009, I, 3, 9), { at: [0, y, z / .8 * R], rot: [0, Math.PI / 2, 0] }));
  iron.push(cone(.03, .05, .07, .05, I), cone(.13, .12, .025, .1, I), cone(.25, .24, .03, .55, I), cone(.05, .24, .17, .65, I), cone(.06, .05, .06, .76, I)); if (!detail) { iron.push(k.ball(.026, I, 0, .82, R, 5, 4)); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b([x * .083, .11, R + z * .083], [x * .166, .54, R + z * .166], .009); }
  return { iron, glow: cone(.225, .112, .43, .325, 0xd8d2bd, true) };
}
