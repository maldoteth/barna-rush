export const meta = { id: 'platja_gandula', name: 'Beach lounger', kind: 'street', about: 'Hired by the day with half a parasol.' };
/** Radians by which the back is raised, the hinge [y, z] and the height of the seat, for whoever lies on it: src/beach/people.js. */
export const LOUNGER = { back: 0.62, hinge: [0.33, 0.22], long: [-0.98, 0.22, 0.95] };
export function build(k, detail) {
  const far = detail > 0,
    { rod, both, skin } = k,
    P = { metal: [], canvas: [], cloth: [] },
    {
      back,
      hinge: [Y, Z],
    } = LOUNGER,
    c = Math.cos(back),
    s = Math.sin(back),
    B = (t) => [Y + t * s, Z + t * c],
    n = far ? 5 : 9,
    al = 0xc3c7c6;
  for (const x of [-0.31, 0.31]) {
    const [y1, z1] = B(0.74);
    P.metal.push(
      rod([x, Y, -0.98], [x, Y, Z], 0.014, al, 0.014, n),
      rod([x, Y, Z], [x, y1, z1], 0.014, al, 0.014, n),
      rod([x, Y, -0.72], [x * 1.05, 0, -0.84], 0.014, al, 0.014, n),
      rod([x, Y, 0.1], [x * 1.05, 0, 0.3], 0.014, al, 0.014, n),
      rod([x, Y, Z + 0.02], [x * 1.05, 0, Z - 0.24], 0.014, al, 0.014, n),
      rod([x * 0.9, B(0.45)[0], B(0.45)[1]], [x * 0.9, 0.16, 0.62], 0.01, al, 0.01, n)
    );
  }
  for (const [y, z] of [[Y, -0.98], B(0.74), [0.012, -0.84], [0.012, 0.3], [0.16, 0.62]])
    P.metal.push(rod([-0.32, y, z], [0.32, y, z], 0.014, al, 0.014, n));
  const N = far ? 3 : 8,
    seat = [],
    rest = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      row = [],
      up = [];
    for (let j = 0; j <= 6; j++) {
      const x = -0.3 + j * 0.1,
        dip = -0.022 * (1 - (x / 0.3) ** 2);
      row.push([x, Y + dip * Math.sin(Math.PI * Math.min(1, 0.2 + t)), -0.97 + t * (Z + 0.96)]);
      const [y, z] = B(0.01 + t * 0.72);
      up.push([x, y + dip * c, z - dip * s]);
    }
    seat.push(row);
    rest.push(up);
  }
  P.canvas.push(...both(skin(seat, 0xffffff)), ...both(skin(rest, 0xffffff)));
  if (!far)
    for (const x of [-0.18, 0, 0.18])
      for (const L of [seat, rest])
        P.cloth.push(
          ...both(
            skin(
              L.map((r) =>
                [-0.03, 0.03].map((d) => {
                  const q = r[Math.round((x + 0.3) / 0.1)];
                  return [x + d, q[1] + 0.003, q[2]];
                })
              ),
              0xf2efe6
            )
          )
        );
  return { parts: P };
}
