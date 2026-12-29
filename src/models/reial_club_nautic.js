import { yard, oblong, turner } from './_port_kit.js';
import { deckside } from './_port_club.js';

const YAW = Math.atan2(0.8539, -0.5204),
  toMap = turner(YAW),
  TOP = 7.6,
  BAR = oblong(0, -13.3, 48.8, 0),
  WINGS = [oblong(-1.8, -20.2, 11.8, -11), oblong(26.7, -20.3, 42.7, -11)];

export const meta = {
  id: 'reial_club_nautic',
  name: 'Reial Club Nàutic de Barcelona',
  about: 'The club’s members keep classic wooden yachts along this quay; every July they race here for the Puig Vela Clàssica.',
  kind: 'landmark',
  at: [41.37737088, 2.18310446],
  covers: [oblong(-8, -22, 52, 1.5).map(toMap)],
  solid: [BAR, ...WINGS].map(L => L.map(toMap)),
  hides: [[oblong(1, -12, 47, -2).map(toMap), 7]],
};

export function build(k, detail) {
  const { box, prism, put, cyl } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add } = Y,
    GREY = 0x55585a,
    WHITE = 0xe3e1da;
  add('plain', prism(oblong(0, -13.3, 48.8, -0.6), 0, TOP - 0.3, GREY), prism(oblong(-0.3, -13.6, 49.1, 0.4), TOP - 0.3, TOP, WHITE), prism(oblong(0, -13.3, 48.8, 0), TOP, TOP + 0.05, 0xa7674f));
  for (const [i, L] of WINGS.entries()) {
    add('plain', prism(L, 0, 7.1, GREY), prism(L, 7.1, 7.35, 0xe4e3dd));
    const [[x0, z0], [x1]] = L;
    if (!far) for (let y = 2.4; y < 7; y += 2.35) add('plain', box(x1 - x0 + 0.04, 0.03, 0.05, 0x3b3d3e, (x0 + x1) / 2, y, z0 - 0.01));
    add('window', box(x1 - x0 - 5, 1.1, 0.12, 0x39474c, (x0 + x1) / 2 + (i ? 1.6 : 0), 5.9, z0 - 0.02));
    if (!far) for (let x = x0 + 3; x < x1 - 2; x += 1.1) add('metal', box(0.05, 1.1, 0.1, 0x8f9698, x + (i ? 1.1 : 0), 5.9, z0 - 0.06));
  }
  deckside(Y, k, 48.8, [0, 0, 0], 0, { top: TOP, balcony: 1.8 });
  add('room', box(0.12, 2.4, 9, 0x39464c, 48.86, 5.2, -7), box(0.12, 2.4, 9, 0x39464c, -0.06, 5.2, -6));

  const gate = [27.8, 0, -20.4];
  add('plain', box(5.6, 6.9, 0.5, 0xd9d7cf), [gate[0] + 1.4, 3.45, gate[2]]);
  add('room', box(3.2, 2.7, 0.2, 0x39464c), [gate[0] + 1.4, 1.4, gate[2] - 0.24]);
  add('plain', box(6, 0.24, 1.5, WHITE), [gate[0] + 1.4, 2.95, gate[2] - 0.6]);
  Y.extra.push(
    k.decal(
      put(k.card(4.6, 2.3), { at: [gate[0] + 1.4, 5, gate[2] - 0.27], rot: [0, Math.PI, 0] }),
      512,
      256,
      (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = '#5b6064';
        g.textAlign = 'center';
        g.font = '600 74px "Gill Sans", Optima, Arial, sans-serif';
        g.fillText('REIAL CLUB', w / 2, 150, w - 20);
        g.fillText('NÀUTIC', w / 2, 230, w - 60);
        g.beginPath();
        g.moveTo(226, 84);
        g.lineTo(226, 12);
        g.lineTo(306, 36);
        g.lineTo(232, 56);
        g.lineTo(232, 84);
        g.fill();
      },
      { clear: 1, glow: 0.4, key: 'club-nautic' }
    )
  );
  Y.planter([12.4, -19.6], [22.8, -19.6], 0, 0x6a6862, { h: 0.5, w: 1.3, tall: 1.7 });
  Y.planter([14, -15], [25, -15], 0, 0x6a6862, { h: 0.5, w: 2.4, tall: 2.4 });
  Y.planter([43.4, -14.6], [43.4, -20], 0, 0x6a6862, { h: 0.4, w: 1, tall: 0.7 });
  Y.plant(29, -18, 41, -13, 7.35, far ? 2 : 6, 41);
  Y.solar(4, -11.5, 44, -7, TOP, { rows: 3, tilt: 0.06 });
  for (let i = 0; i < 5; i++) Y.parasol(6 + i * 9.2, 3.6, 0.12, 2.9, i % 2 ? 0x24415f : 0xefeae0, {});
  for (let i = 0; i < 12; i++) Y.table(3.6 + i * 3.8, 3 + (i % 2) * 0.9, 0.12, i, { chair: 0x9c7a50 });
  for (const x of [-4, 52]) {
    add('metal', cyl(0.07, 0.14, 13, 0xe0e2df, far ? 5 : 9, x, 6.5, -3), box(4.6, 0.09, 0.09, 0xe0e2df, x, 9.2, -3));
    add('cloth', box(1.5, 0.95, 0.02, x < 0 ? 0xd9b22e : 0x1c4f8f, x + 0.8, 12.2, -3));
  }
  return Y.place(YAW);
}
