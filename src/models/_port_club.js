/** The long glazed side of a clubhouse towards its boats: two storeys, a deep white edge at each floor, a balcony above. len along +x, it looks along +z. */
export function deckside(Y, k, len, at, ry, { floor = 3.7, top = 7.4, frame = 0xe3e1da, balcony = 2, lit = 0x3a4244 } = {}) {
  const { box, cyl } = k,
    { add } = Y,
    n = Math.max(2, Math.round(len / 2.4)),
    w = len / n;
  for (const [y0, y1, z] of [[0.1, floor - 0.4, -0.5], [floor, top - 0.5, -0.2]]) {
    add('room', box(len, y1 - y0, 0.1, lit, len / 2, (y0 + y1) / 2, z), at, ry);
    for (let i = 0; i <= n; i += Y.far ? 3 : 1) add('paint', box(0.1, y1 - y0, 0.16, frame, i * w, (y0 + y1) / 2, z + 0.08), at, ry);
    add('paint', box(len, 0.09, 0.14, frame, len / 2, y0 + (y1 - y0) * 0.72, z + 0.08), at, ry);
  }
  add('plain', box(len + 0.4, 0.42, balcony + 0.6, frame, len / 2, floor - 0.2, balcony / 2 - 0.4), at, ry);
  add('plain', box(len + 0.6, 0.5, balcony + 0.8, frame, len / 2, top - 0.2, balcony / 2 - 0.5), at, ry);
  add('metal', box(len, 0.05, 0.05, 0xb9bcba, len / 2, floor + 1.05, balcony - 0.15), at, ry);
  if (!Y.far) for (const y of [0.35, 0.7]) add('metal', box(len, 0.02, 0.02, 0xb9bcba, len / 2, floor + y, balcony - 0.15), at, ry);
  for (let i = 0; i <= n; i += 2) {
    add('metal', cyl(0.06, 0.06, top - 0.4, 0xd4d6d3, Y.far ? 4 : 7, i * w, (top - 0.4) / 2, balcony - 0.2), at, ry);
    add('glow', box(0.9, 0.05, 0.2, 0xffd6a0, (i + 0.5) * w, floor - 0.44, balcony * 0.4), at, ry);
  }
}
