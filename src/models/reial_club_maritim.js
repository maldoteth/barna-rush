import { yard, oblong, turner } from './_port_kit.js';
import { deckside } from './_port_club.js';

const YAW = Math.atan2(0.858, -0.5134),
  toMap = turner(YAW),
  TOP = 7.6,
  ROOMS = [oblong(0, -17, 12.6, 0), oblong(12.6, -17, 33.4, -9.8), oblong(0, -29.4, 33.3, -17)],
  /** The terrace ends at the quay, which bends away behind the pool. */
  EDGE = [[12, -30], [12, 0.3], [46.3, -0.3], [53, -7.1], [58.1, -16], [64, -23], [57.7, -29.6], [38, -30]],
  POOL = oblong(38.6, -27.8, 57, -18.2);

export const meta = {
  id: 'reial_club_maritim',
  name: 'Reial Club Marítim de Barcelona',
  about: 'The club dates from 1902; its members swim in a pool between the masts, beside the Rambla de Mar.',
  kind: 'landmark',
  at: [41.3757008, 2.18177819],
  covers: [oblong(-3, -34, 36, 2).map(toMap)],
  solid: [...ROOMS, POOL].map(L => L.map(toMap)),
  hides: [[oblong(1, -28, 32, -11).map(toMap), 7]],
};

export function build(k, detail) {
  const { box, prism, cyl, hash } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add } = Y,
    WHITE = 0xe5e2d9,
    TILE = 0xa9705a;
  add('plain', prism(EDGE, 0.02, 0.16, TILE));
  add('plain', prism(oblong(0, -17, 12.6, -0.6), 0, TOP - 0.3, 0xd3cfc4), prism(oblong(12.6, -17, 33.4, -10.4), 0, TOP - 0.3, 0xd3cfc4), prism(oblong(0, -29.4, 33.3, -17), 0, TOP - 1.4, WHITE));
  add('plain', prism(oblong(-0.3, -17, 12.8, 0.3), TOP - 0.3, TOP, 0x77766f), prism(oblong(12.4, -17.2, 33.8, -9.4), TOP - 0.3, TOP, 0xe8e6de), prism(oblong(0, -29.4, 33.3, -17), TOP - 1.42, TOP - 1.36, TILE));
  deckside(Y, k, 12.6, [0, 0, 0], 0, { top: TOP, balcony: 1.6 });
  deckside(Y, k, 20.8, [12.6, 0, -9.8], 0, { top: TOP, balcony: 2.6 });
  deckside(Y, k, 9.8, [12.6, 0, 0], Math.PI / 2, { top: TOP, balcony: 0.9 });
  for (let i = 0; i < 8; i++) {
    const x = 2.4 + i * 4;
    add('window', box(1.6, 1.5, 0.12, 0x37464c, x, 4.6, -29.42), box(2.4, 2.2, 0.12, 0x39464c, x, 1.4, -29.42));
    if (!far) add('paint', box(1.8, 0.12, 0.3, WHITE, x, 3.8, -29.5), box(0.06, 1.5, 0.14, 0xd9d7cf, x, 4.6, -29.46));
  }
  add('paint', box(33.4, 0.5, 0.16, 0x1f3f66, 16.7, TOP - 2.1, -29.5));
  Y.extra.push(
    k.decal(
      k.put(k.card(15, 0.44), { at: [16.7, TOP - 2.1, -29.6], rot: [0, Math.PI, 0] }),
      1024,
      30,
      (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = '#f2efe6';
        g.textAlign = 'center';
        g.font = '600 27px "Gill Sans", Optima, Arial, sans-serif';
        g.fillText('REIAL CLUB MARÍTIM DE BARCELONA', w / 2, 24, w - 10);
      },
      { clear: 1, glow: 0.6, key: 'club-maritim' }
    )
  );
  Y.rail([[0.4, -29.2], [32.8, -29.2], [32.8, -17.4]], TOP - 1.36, 0xb9bcba, { wires: 2 });
  Y.plant(2, -20, 12, -18, TOP - 1.36, far ? 2 : 7, 51);
  Y.plant(7, -15, 12, -9, TOP, far ? 2 : 7, 52);
  for (let i = 0; i < 4; i++) Y.parasol(15 + i * 5, -23, TOP - 1.36, 2.8, 0xf0ece1, {});

  add('stone', prism(oblong(37.9, -28.5, 57.7, -17.5), 0.1, 0.62, 0xd9d4c7));
  add('paint', prism(POOL, 0.6, 0.64, 0x2fa6c2));
  add('water', prism(POOL, 0.66, 0.68, 0x59c3d6));
  if (!far) for (let i = 1; i < 4; i++) add('paint', box(18, 0.01, 0.12, 0x1b6f95, 47.8, 0.65, -18.2 - i * 2.4));
  Y.rail([[12.8, 0.1], [46.1, -0.5], [52.7, -7.2], [57.8, -16.1], [63.6, -23], [57.6, -29.3], [38, -29.6]], 0.16, 0xd6d8d4, { wires: 3 });
  for (let i = 0; i < 7; i++) {
    const x = 16 + i * 3.4;
    Y.parasol(x, -3.4 - (i % 2) * 3, 0.16, 2.6, i % 3 ? 0xf0ece1 : 0x2b4c70, { shut: i % 4 === 2 });
    for (const d of [-0.9, 0.9]) Y.table(x + d, -3.4 - (i % 2) * 3, 0.16, i, { chair: 0x3b4d5e });
  }
  for (let i = 0; i < 10; i++) {
    const x = 41 + (i % 5) * 1.5 + hash(i, 2) * 0.3,
      z = -7 - Math.floor(i / 5) * 4;
    if (!far) add('cloth', box(0.66, 0.08, 1.7, 0xf2f0ea, x, 0.44, z), k.put(box(0.66, 0.08, 0.7, 0xf2f0ea), { at: [x, 0.66, z - 1.05], rot: [0.75, 0, 0] }));
  }
  Y.parasol(38.6, -9, 0.16, 6, 0xf3f0e8, { h: 3.1 });
  Y.planter([53.4, -30.6], [38.6, -30.6], 0, 0x6a6862, { h: 0.5, w: 0.8, tall: 0.9 });
  add('metal', cyl(0.07, 0.13, 11, 0xe0e2df, far ? 5 : 9, 35.4, 5.5, -4), box(3.8, 0.08, 0.08, 0xe0e2df, 35.4, 7.8, -4));
  add('cloth', box(1.4, 0.9, 0.02, 0xa5262c, 36.2, 10.3, -4));
  for (let i = 0; i < 6; i++) {
    add('metal', cyl(0.03, 0.04, 3, 0x3b3d3d, 6, 14 + i * 6.2, 1.6, -0.9));
    add('glow', k.put(k.ball(0.2, 0xfff0d8), { at: [14 + i * 6.2, 3.2, -0.9] }));
  }
  return Y.place(YAW);
}
