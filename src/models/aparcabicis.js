// Three U-shaped steel stands, as the city sets them, in the road or on the pavement: 2.7 x 1.95 m, room for six. Who stands at them is up to src/hire/racks.js.
export const meta = {
  id: 'aparcabicis', name: 'Bike stands', kind: 'street',
  about: 'A U of steel, upside down. Two bicycles to each, and the only places where Blava, Verda and Fosca may leave their bikes.',
  place: { order: 16, at: 'real', spots: ['bay', 'here', 'kerb'], quarter: true, road: q => q[3] === 1, each: q => Math.max(1, Math.min(4, Math.round(q[2] / 6))), size: [2.8, 1.95], tall: .8, out: 1.35, walk: 1.2, face: 'wall', near: 18, far: 120, maxNear: 10, maxFar: 60 },
};
export function build(k, detail) {
  const far = !!detail, C = 0xa7adb0, X = [-.9, 0, .9], bends = [[.004, -.42], [.35, -.4], [.66, -.385], [.765, -.33], [.785, -.22], [.785, .22], [.765, .33], [.66, .385], [.35, .4], [.004, .42]];
  const metal = X.flatMap(x => far ? [k.rod([x, 0, -.4], [x, .76, -.36], .025, C, .025, 4), k.rod([x, 0, .4], [x, .76, .36], .025, C, .025, 4), k.rod([x, .76, -.36], [x, .76, .36], .025, C, .025, 4)] : [k.tube(bends.map(([y, z]) => [x, y, z]), .0245, C, 26, 7), ...[-.42, .42].flatMap(z => [k.cyl(.062, .068, .01, 0x81878a, 16, x, .005, z), ...[0, 1, 2].map(i => k.cyl(.007, .007, .01, 0xc0c5c6, 6, x + Math.sin(i * 2.1) * .048, .013, z + Math.cos(i * 2.1) * .048))])]);
  return { parts: { metal } };
}
