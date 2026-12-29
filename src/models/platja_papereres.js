export const meta = {
  id: 'platja_papereres',
  name: 'Beach bins',
  kind: 'street',
  about: 'Three hundred of these pairs stand on the sand. The gulls know the days they are full.',
};
export function build(k, detail) {
  if (detail) {
    const pair = [k.cyl(0.029, 0.029, 1.12, 0xa3a8a9, 6, 0, 0.56)];
    for (const [x, color, lid] of [
      [-0.32, 0xd9a514, 0xb98a0c],
      [0.32, 0x4a4d4f, 0x3a3d3f],
    ]) {
      pair.push(k.cyl(0.28, 0.22, 0.83, color, 8, x, 0.51), k.cyl(0.18, 0.28, 0.19, lid, 8, x, 1.02));
      for (const s of [-1, 1]) pair.push(k.box(0.28, 0.1, 0.035, 0x111215, x, 1, s * 0.22));
    }
    return { parts: { matte: pair } };
  }
  const { rbox, rod, cyl, put } = k,
    P = { matte: [], metal: [], paint: [] },
    extra = [];
  const bin = (x, c, dark, word, ink, id) => {
    const rows = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8,
        y = 0.09 + t * 0.82,
        w = 0.2 + 0.055 * t ** 0.7 + (i === 8 ? 0.012 : 0),
        d = 0.18 + 0.05 * t ** 0.7 + (i === 8 ? 0.012 : 0),
        r = [];
      for (let j = 0; j < 28; j++) {
        const a = (-j / 28) * Math.PI * 2,
          n = 3.2,
          cx = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** (2 / n) * w,
          cz = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / n) * d;
        r.push([x + cx, y, cz]);
      }
      rows.push(r);
    }
    P.matte.push(k.skin(rows, c, { closeU: true }), rbox(0.4, 0.34, 0.03, 0.08, dark, x, 0.1, 0, Math.PI / 2));
    P.matte.push(
      k.skin(
        [0, 1, 2, 3, 4].map((i) => {
          const t = i / 4,
            s = Math.cos(t * 1.35),
            r = [];
          for (let j = 0; j < 28; j++) {
            const a = (-j / 28) * Math.PI * 2,
              n = 3.2;
            r.push([
              x + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** (2 / n) * 0.27 * s,
              0.93 + Math.sin(t * 1.35) * 0.2,
              Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / n) * 0.245 * s,
            ]);
          }
          return r;
        }),
        dark,
        { closeU: true }
      )
    );
    for (const s of [-1, 1]) P.matte.push(...put([rbox(0.3, 0.13, 0.03, 0.05, 0x101112)], { at: [x, 0.985, s * 0.222], rot: [s * -0.42, 0, 0] }));
    {
      for (const y of [0.3, 0.79]) P.matte.push(rbox(0.44 + y * 0.06, 0.014, 0.4 + y * 0.06, 0.004, dark, x, y, 0));
      for (const s of [-1, 1])
        extra.push(
          k.decal(
            put(k.card(0.26, 0.26), { at: [x, 0.62, s * 0.229], rot: [s * -0.06, s < 0 ? Math.PI : 0, 0] }),
            128,
            128,
            (g, w, h) => {
              g.clearRect(0, 0, w, h);
              g.fillStyle = ink;
              g.textAlign = 'center';
              g.font = `800 25px ${k.FONT}`;
              g.fillText(word, 64, 112);
              g.lineWidth = 9;
              g.strokeStyle = ink;
              for (let i = 0; i < 3; i++) {
                g.beginPath();
                g.arc(64, 50, 28, i * 2.094 + 0.25, i * 2.094 + 1.7);
                g.stroke();
              }
            },
            { clear: 1, key: 'platja-bin' + id }
          )
        );
    }
  };
  bin(-0.32, 0xd9a514, 0xb98a0c, 'ENVASOS', '#2c2a22', 1);
  bin(0.32, 0x4a4d4f, 0x3a3d3f, 'RESTA', '#e6e6e0', 2);
  P.metal.push(
    rod([0, 0, 0], [0, 1.12, 0], 0.028, 0xa3a8a9),
    k.box(1.24, 0.03, 0.05, 0xa3a8a9, 0, 0.86),
    k.box(1.24, 0.03, 0.05, 0xa3a8a9, 0, 0.2),
    cyl(0.14, 0.16, 0.05, 0x8d8f8c, 12, 0, 0.02)
  );
  return { parts: P, extra };
}
