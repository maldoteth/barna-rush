const PLACES = [
  [0, 0, 0.6],
  [125, 96, -1.1],
];

export const meta = {
  id: 'miraestels',
  name: 'Miraestels',
  about: 'Robert Llimós set two white figures adrift in the harbour in 2010; rocking on their floats, they look up at the stars.',
  kind: 'landmark',
  at: [41.37504238, 2.18052126],
};

export function build(k, detail) {
  const { cyl, lathe, put, capsule, body, ball, torus } = k,
    far = detail > 0,
    seg = far ? 8 : 20,
    WHITE = 0xe3e2dc,
    plain = [];
  for (const [x, z, turn] of PLACES) {
    const g = [
      lathe([[0, -0.75], [0.7, -0.62], [1.35, -0.2], [1.66, 0.42], [1.7, 0.78], [1.62, 0.84], [0, 0.9]], WHITE, seg),
      body([{ at: [0, 0.85, 0], r: [0.42, 0.4] }, { at: [0, 1.25, 0.02], r: [0.36, 0.34] }, { at: [0.03, 1.8, 0.05], r: [0.33, 0.3] }, { at: [0.05, 2.2, 0.04], r: [0.3, 0.27] }, { at: [0, 2.6, -0.04], r: [0.27, 0.22] }, { at: [-0.02, 3.02, -0.08], r: [0.36, 0.24] }, { at: [-0.02, 3.3, -0.05], r: [0.3, 0.2] }, { at: [0, 3.45, 0], r: [0.12, 0.12] }], WHITE, far ? 7 : 14),
      put(ball(0.24, WHITE), { scale: [0.92, 1.2, 1], at: [0, 3.72, 0.06], rot: [-0.6, 0, 0] }),
    ];
    if (!far)
      g.push(
        capsule([-0.36, 3.12, -0.08], [-0.44, 2.6, 0.04], 0.1, WHITE),
        capsule([-0.44, 2.6, 0.04], [-0.3, 2.14, 0.2], 0.085, WHITE),
        capsule([0.34, 3.12, -0.08], [0.45, 2.62, 0.02], 0.1, WHITE),
        capsule([0.45, 2.62, 0.02], [0.28, 2.2, 0.22], 0.085, WHITE),
        put(torus(1.66, 0.05, 0xbdbcb5), { rot: [Math.PI / 2, 0, 0], at: [0, 0.62, 0] }),
        cyl(0.06, 0.06, 0.1, 0x9a9a95, 8, 0.9, 0.92, 0.5)
      );
    plain.push(...put(g, { at: [x, -1.7, z], rot: [0.02, turn, 0.03] }));
  }
  return { parts: { plain } };
}
