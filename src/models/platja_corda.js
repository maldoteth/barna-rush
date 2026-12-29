export const meta = { id: 'platja_corda', name: 'Rope fence', kind: 'street', about: 'It keeps the sand from walking into town.' };
export function build(k, detail) {
  const far = detail > 0,
    P = { timber: [k.cyl(0.055, 0.06, 1.05, 0x8a7355, far ? 6 : 14, -1.5, 0.5)], matte: [], cloth: [] };
  if (!far)
    P.timber.push(
      k.lathe(
        [
          [0.056, 0],
          [0.05, 0.02],
          [0, 0.032],
        ],
        0x9a8262,
        14,
        -1.5,
        1.025
      )
    );
  for (const y of [0.88, 0.5]) {
    const L = Array.from({ length: far ? 4 : 9 }, (_, i, n = far ? 3 : 8) => {
      const t = i / n;
      return [-1.5 + t * 3, y - 0.13 * Math.sin(Math.PI * t), 0];
    });
    P.cloth.push(k.tube(L, 0.014, 0xc9b994, far ? 5 : 20, far ? 4 : 7));
    if (!far) P.cloth.push(k.torus(0.066, 0.014, 0xc9b994, -1.5, y, 0, Math.PI / 2));
  }
  return { parts: P };
}
