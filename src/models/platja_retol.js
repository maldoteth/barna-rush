export const meta = {
  id: 'platja_retol',
  name: 'Beach sign',
  kind: 'street',
  about: 'Every way down to the sand has a number, so that you can tell the emergency line where you are.',
};
export const BLUE = 0x1b4fa3;
/** name: of the beach, in at most two lines; number: of the way down. */
export function totem(k, detail, name = ['Platja de la', 'Barceloneta'], number = 12, key = '') {
  const far = detail > 0,
    { box, rod, put, card, decal } = k,
    P = { paint: [], metal: [], cloth: [], plain: [] },
    extra = [],
    H = 3.1;
  P.paint.push(
    k.plate(
      [
        [-0.52, 0.0],
        [0.52, 0.0],
        [0.52, H - 0.34],
        [-0.52, H],
      ],
      0.13,
      BLUE,
      [],
      far ? 0 : 0.012
    )
  );
  P.plain.push(box(1.3, 0.06, 0.5, 0x9b968a, 0, 0.02));
  for (const s of [-1, 1])
    extra.push(
      decal(
        put(card(0.98, 2.62), { at: [0, 1.38, s * 0.069], rot: [0, s < 0 ? Math.PI : 0, 0] }),
        512,
        1368,
        (g, w, h) => {
          g.fillStyle = '#1b4fa3';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#fff';
          g.textAlign = 'left';
          g.font = `700 41px ${k.FONT}`;
          name.forEach((t, i) => g.fillText(t, 26, 90 + i * 50));
          g.textAlign = 'right';
          g.font = `800 96px ${k.FONT}`;
          g.fillText(number, w - 26, 142);
          g.fillRect(26, 178, w - 52, 4);
          g.textAlign = 'left';
          g.font = `600 34px ${k.FONT}`;
          g.fillText('Barcelona', 26, 232);
          [
            ['#d9372b', 'Prohibit', 'el bany'],
            ['#e9c229', 'Precaució', ''],
            ['#2f9a55', 'Bon estat', 'del mar'],
          ].forEach(([c, a, b], i) => {
            const x = 30 + i * 158;
            g.fillStyle = c;
            g.beginPath();
            g.moveTo(x, 280);
            g.lineTo(x + 92, 310);
            g.lineTo(x, 340);
            g.fill();
            g.fillStyle = '#fff';
            g.font = `600 22px ${k.FONT}`;
            g.fillText(a, x, 372);
            g.fillText(b, x, 397);
          });
          g.strokeStyle = '#fff';
          g.lineWidth = 3;
          g.font = `600 22px ${k.FONT}`;
          ['Dutxes', 'Lavabos', 'Socorrisme', 'Guingueta', 'Vòlei', 'Suport al bany'].forEach((t, i) => {
            const y = 470 + i * 62;
            g.beginPath();
            g.roundRect(28, y, 46, 46, 9);
            g.stroke();
            g.beginPath();
            g.arc(51, y + 17, 6, 0, 7);
            g.moveTo(51, y + 24);
            g.lineTo(51 + ((i % 3) - 1) * 9, y + 39);
            g.stroke();
            g.fillText(t, 92, y + 32);
          });
          g.font = `800 60px ${k.FONT}`;
          g.fillText('112', w - 150, 520);
          g.font = `600 22px ${k.FONT}`;
          g.fillText('Emergències', w - 156, 552);
          g.fillStyle = '#f2cf1d';
          g.beginPath();
          g.moveTo(0, 1010);
          for (let x = 0; x <= w; x += 16) g.lineTo(x, 1000 + 22 * Math.sin(x * 0.021) + 12 * Math.sin(x * 0.067 + 1));
          g.lineTo(w, h);
          g.lineTo(0, h);
          g.fill();
          g.fillStyle = '#1b4fa3';
          g.font = `600 21px ${k.FONT}`;
          ['Platja sense fum', 'No es poden fer servir', 'envasos de vidre', 'Gossos: no, de l’1 d’abril', 'al 31 d’octubre'].forEach((t, i) =>
            g.fillText(t, 30, 1090 + i * 34)
          );
          g.font = `800 30px ${k.FONT}`;
          g.fillText('Ajuntament de Barcelona', 30, 1320);
        },
        { key: 'platja-totem' + key, rough: 0.38 }
      )
    );
  P.metal.push(rod([-0.44, H - 0.1, 0], [-0.44, 4.75, 0], 0.02, 0xc9cdcd, 0.014));
  const F = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8,
      wv = Math.sin(t * 5.5) * 0.06 * t;
    F.push([
      [-0.43 + t * 0.85, 4.72 - t * 0.29, wv],
      [-0.43 + t * 0.85, 4.12 + t * 0.29, wv * 1.2],
    ]);
  }
  P.cloth.push(...k.both(k.skin(F, 0x1f8a4c)));
  return { parts: P, extra };
}
export const build = (k, detail) => totem(k, detail);
