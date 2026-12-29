export const meta = {
  id: 'platja_volei',
  name: 'Beach volleyball court',
  kind: 'street',
  about: 'Book it on the city’s website, or come before nine.',
};
export function build(k, detail) {
  const { cyl, box, card, decal, rod } = k,
    far = detail > 0,
    P = { metal: [], cloth: [], matte: [] },
    extra = [];
  for (const s of [-1, 1]) {
    P.metal.push(cyl(0.05, 0.05, 2.6, 0xb4b9ba, far ? 6 : 14, s * 4.9, 1.3));
    P.cloth.push(cyl(0.13, 0.13, 1.7, 0x1f58a8, far ? 7 : 18, s * 4.9, 0.95));
    P.metal.push(rod([s * 4.9, 2.42, 0], [s * 4.3, 2.4, 0], 0.006, 0x5a5e60));
    if (!far) {
      P.metal.push(rod([s * 4.9, 1.5, 0], [s * 4.3, 1.5, 0], 0.005, 0x5a5e60), rod([s * 4.9, 2.4, 0], [s * 6.3, 0.02, 0], 0.006, 0x4a4e50));
      P.matte.push(rod([s * 4.0, 1.42, 0.02], [s * 4.0, 3.2, 0.02], 0.006, 0xe9e6dc));
      for (let i = 0; i < 5; i++) P.matte.push(cyl(0.0075, 0.0075, 0.1, 0xc4262e, 8, s * 4.0, 2.55 + i * 0.15, 0.02));
    }
  }
  P.cloth.push(box(8.6, 0.075, 0.012, 0xf1efe7, 0, 2.4), box(8.6, 0.055, 0.012, 0xf1efe7, 0, 1.47));
  extra.push(
    decal(
      card(8.6, 0.9, 0, 1.93, 0),
      2048,
      214,
      (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.strokeStyle = '#1c1d20';
        g.lineWidth = 3;
        g.beginPath();
        for (let x = 0; x <= w; x += 24) {
          g.moveTo(x, 0);
          g.lineTo(x, h);
        }
        for (let y = 0; y <= h; y += 24) {
          g.moveTo(0, y);
          g.lineTo(w, y);
        }
        g.stroke();
      },
      { clear: 1, double: 1, key: 'platja-net' }
    )
  );
  for (const [x, z, w, d] of [
    [-4, 0, 0.055, 16],
    [4, 0, 0.055, 16],
    [0, -8, 8, 0.055],
    [0, 8, 8, 0.055],
  ])
    P.cloth.push(box(w, 0.012, d, 0x1f58a8, x, 0.022, z));
  if (!far)
    for (const [x, z] of [
      [-4, -8],
      [4, -8],
      [-4, 8],
      [4, 8],
    ])
      P.cloth.push(k.torus(0.05, 0.008, 0x1f58a8, x, 0.03, z, Math.PI / 2));
  return { parts: P, extra };
}
