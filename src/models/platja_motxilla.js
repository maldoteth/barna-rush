import { flipflops } from './platja_coses.js';
export const meta = {
  id: 'platja_motxilla',
  name: 'Cool box and rucksack',
  kind: 'street',
  about: 'Tortilla, watermelon, and ice from the petrol station.',
};
export function build(k, detail) {
  if (detail)
    return {
      parts: {
        paint: [k.box(0.42, 0.27, 0.28, 0x2b69a6, 0.18, 0.14, 0, 0, 0.25)],
        matte: [k.box(0.44, 0.07, 0.3, 0xf0efe9, 0.18, 0.3, 0, 0, 0.25)],
        canvas: [k.box(0.3, 0.42, 0.16, 0xffffff, -0.28, 0.2, 0.04, -0.2, -0.35, 0.06)],
      },
    };
  const { rbox, put, cyl } = k,
    P = { matte: [], canvas: [], cloth: [], metal: [], paint: [] };
  P.paint.push(...put([rbox(0.42, 0.27, 0.28, 0.035, 0x2b69a6, 0, 0.14)], { at: [0.18, 0, 0], rot: [0, 0.25, 0] }));
  P.matte.push(...put([rbox(0.44, 0.07, 0.3, 0.025, 0xf0efe9, 0, 0.3)], { at: [0.18, 0, 0], rot: [0, 0.25, 0] }));
  {
    P.matte.push(
      ...put(
        [
          k.tube(
            [
              [-0.2, 0.27, 0.152],
              [-0.19, 0.37, 0.152],
              [0.19, 0.37, 0.152],
              [0.2, 0.27, 0.152],
            ],
            0.009,
            0xf0efe9,
            16,
            6
          ),
        ],
        { at: [0.18, 0, 0], rot: [0, 0.25, 0] }
      )
    );
    for (const [x, z, c] of [
      [0.12, -0.03, 0xb4232c],
      [0.24, 0.05, 0xc8ccce],
    ])
      P.metal.push(cyl(0.032, 0.032, 0.115, c, 16, x, 0.395, z), cyl(0.029, 0.032, 0.006, 0xd6d9da, 16, x, 0.455, z));
  }
  P.canvas.push(
    ...put([rbox(0.3, 0.42, 0.16, 0.07, 0xffffff, 0, 0.2), rbox(0.24, 0.2, 0.07, 0.04, 0xffffff, 0, 0.13, -0.1)], {
      at: [-0.28, 0.0, 0.04],
      rot: [-0.2, -0.35, 0.06],
    })
  );
  P.matte.push(
    ...put(
      [
        k.tube(
          [
            [-0.08, 0.38, 0.07],
            [-0.1, 0.3, 0.13],
            [-0.09, 0.1, 0.12],
            [-0.07, 0.03, 0.08],
          ],
          0.014,
          0x23262b,
          16,
          6
        ),
        k.tube(
          [
            [0.08, 0.38, 0.07],
            [0.1, 0.3, 0.13],
            [0.09, 0.1, 0.12],
            [0.07, 0.03, 0.08],
          ],
          0.014,
          0x23262b,
          16,
          6
        ),
        k.tube(
          [
            [-0.05, 0.4, 0.02],
            [0, 0.46, 0.02],
            [0.05, 0.4, 0.02],
          ],
          0.009,
          0x23262b,
          10,
          6
        ),
        k.box(0.2, 0.008, 0.008, 0x23262b, 0, 0.27, -0.09),
      ],
      { at: [-0.28, 0.0, 0.04], rot: [-0.2, -0.35, 0.06] }
    )
  );
  P.matte.push(...flipflops(k, -0.05, -0.36, -0.4, 0x2c2f33, false));
  return { parts: P };
}
