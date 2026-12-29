export const meta = { id: 'platja_boia', name: 'Bathing buoy', kind: 'street', about: 'Up to here the sea belongs to swimmers.' };
export function build(k, detail) {
  const n = detail ? 8 : 24,
    P = {
      paint: [
        k.lathe(
          [
            [0, -0.3],
            [0.24, -0.26],
            [0.38, -0.05],
            [0.4, 0.1],
            [0.33, 0.32],
            [0.16, 0.46],
            [0.05, 0.5],
            [0.05, 0.58],
            [0, 0.58],
          ],
          0xe8b80e,
          n
        ),
      ],
      matte: [k.torus(0.4, 0.02, 0x3f4a2a, 0, 0.02, 0, Math.PI / 2)],
      metal: [],
    };
  if (!detail) P.metal.push(k.torus(0.05, 0.01, 0x8f9494, 0, 0.62));
  return { parts: P };
}
