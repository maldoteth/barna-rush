export const meta = { id: 'platja_passera', name: 'Boardwalk', kind: 'street', about: 'Laid as near to the water as it will stay.' };
export function build(k, detail) {
  const P = { timber: [], matte: [] },
    n = detail ? 5 : 14;
  for (let i = 0; i < n; i++) {
    const z = -1 + ((i + 0.5) * 2) / n,
      h = k.hash(i, 3);
    P.timber.push(
      k.box(
        1.8 + (detail ? 0 : (h - 0.5) * 0.02),
        0.035,
        (2 / n) * (detail ? 0.97 : 0.91),
        [0x9a8262, 0xa58d6c, 0x8d7657, 0xb09a7a][Math.floor(h * 4)],
        0,
        0.045 + (h - 0.5) * 0.004,
        z,
        0,
        (k.hash(i, 9) - 0.5) * 0.008
      )
    );
    if (!detail) for (const x of [-0.72, 0, 0.72]) P.matte.push(k.cyl(0.006, 0.006, 0.004, 0x3b3a38, 6, x, 0.066, z));
  }
  for (const x of [-0.72, 0.72]) P.timber.push(k.box(0.07, 0.04, 2, 0x6f5d45, x, 0.012));
  return { parts: P };
}
