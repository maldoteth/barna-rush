import { yard, oblong, rect, arched, turner } from './_port_kit.js';

const YAW = 0.1099,
  HALF = 4.25,
  STAGE = 4.7,
  SHAFT = [2.42, 1.4],
  CLOCK = [15.05, 18.15],
  toMap = turner(YAW);

export const meta = {
  id: 'torre_rellotge',
  name: 'Torre del Rellotge',
  about: 'Built in 1772 as the harbour’s lighthouse, it got its clocks when the light moved on; Méchain used it when he measured the Earth.',
  kind: 'landmark',
  at: [41.37493503, 2.18576422],
  covers: [oblong(-7, -7, 7, 7).map(toMap)],
  solid: [oblong(-HALF, -HALF, HALF, HALF).map(toMap)],
};

export function build(k, detail) {
  const { THREE, box, cyl, prism, put, paint, lathe, spire, plate } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add, flat, reveal, trim, wall } = Y,
    STONE = 0xae9779,
    PALE = 0xc6bca6,
    IRON = 0x25292a,
    GREEN = 0x1f5a3c,
    sides = [0, 1, 2, 3].map(i => (i * Math.PI) / 2);
  const on = (r, g, ry, slot = 'stone') => add(slot, put([g].flat(3), { at: [Math.sin(ry) * r, 0, Math.cos(ry) * r], rot: [0, ry, 0] }));
  for (const [i, ry] of sides.entries()) {
    const door = i === 0 ? [arched(0, 0.05, 2.5, 3.2, 1.25, far ? 4 : 10)] : [];
    on(HALF, wall(rect(0, 0, HALF * 2, STAGE - 0.5), door, STONE, 0.7, 0xa38b69), ry);
    for (const d of door) {
      add('plain', put(flat(d, 0xb8aa8e, -0.7), { at: [0, 0, HALF] }));
      add('paint', box(1.1, 2.1, 0.12, GREEN, 0, 1.05, HALF - 0.62));
      if (!far) on(HALF, trim(d, 0.34, 0.08, PALE), ry);
    }
    if (!far) for (let r = 0; r < 7; r++) for (let j = 0; j < 7; j++) {
      const w = (HALF * 2) / 7,
        x = -HALF + (j + 0.5 + (r % 2) * 0.5) * w;
      if (x > HALF - 0.3 || (i === 0 && Math.abs(x) < 2.1 && r < 6)) continue;
      on(HALF, box(w - 0.09, 0.52, 0.1, r % 3 ? 0xb79e7a : 0xae9571, x, 0.34 + r * 0.59, 0.02), ry);
    }
  }
  add('stone', box(HALF * 2 + 0.5, 0.34, HALF * 2 + 0.5, PALE, 0, STAGE - 0.4, 0), box(HALF * 2 + 0.9, 0.24, HALF * 2 + 0.9, PALE, 0, STAGE - 0.12, 0));
  Y.rail([[-4.4, -4.4], [4.4, -4.4], [4.4, 4.4], [-4.4, 4.4], [-4.4, -4.4]], STAGE, IRON, { h: 0.95, wires: 1, step: far ? 3 : 0.3 });

  const [a, b] = SHAFT,
    y0 = STAGE,
    y1 = CLOCK[0] - 0.55,
    at = y => a + ((b - a) * (y - y0)) / (y1 - y0);
  add('stone', spire(a, y0, y1, STONE, 4, b), box(a * 2 + 0.7, 1.9, a * 2 + 0.7, 0xaa9270, 0, y0 + 0.95, 0), box(a * 2 + 0.95, 0.2, a * 2 + 0.95, PALE, 0, y0 + 1.95, 0));
  if (!far) {
    for (let y = y0 + 2.6; y < y1 - 0.4; y += 0.62) add('stone', box(at(y) * 2 + 0.05, 0.03, at(y) * 2 + 0.05, 0x8a7657, 0, y, 0));
    for (const ry of sides) {
      const lean = Math.atan2(a - b, y1 - y0);
      for (const [y, h] of [[y0 + 4.1, 1.5], [y0 + 7, 0.75], [y0 + 8.9, 0.75]]) on(at(y) + 0.02, put([box(0.52, h, 0.14, 0x22282a, 0, y, 0), box(0.8, 0.14, 0.24, PALE, 0, y + h / 2 + 0.08, 0.02), box(0.8, 0.12, 0.24, PALE, 0, y - h / 2 - 0.05, 0.02)], { rot: [-lean * 0, 0, 0] }), ry);
    }
  }
  on(a + 0.36, [box(1.5, 2.9, 0.3, PALE, 0, y0 + 1.45, 0)], 0);
  add('paint', box(0.95, 2.25, 0.12, GREEN, 0, y0 + 1.15, a + 0.52));
  add('stone', put(plate([[-1.1, 0], [1.1, 0], [0, 0.62]], 0.6, PALE), { at: [0, y0 + 2.9, a + 0.34] }));

  add('plain', box(b * 2 + 0.7, 0.28, b * 2 + 0.7, PALE, 0, y1 + 0.1, 0), box(b * 2 + 1.05, 0.36, b * 2 + 1.05, PALE, 0, y1 + 0.38, 0), box(3.3, CLOCK[1] - CLOCK[0], 3.3, 0xa9a69b, 0, (CLOCK[0] + CLOCK[1]) / 2, 0), box(3.75, 0.3, 3.75, 0xb3aea0, 0, CLOCK[1] + 0.1, 0));
  const face = (g, w) => {
    const c = w / 2;
    g.fillStyle = '#8f8d83';
    g.fillRect(0, 0, w, w);
    g.fillStyle = '#f3efe2';
    g.beginPath();
    g.arc(c, c, w * 0.45, 0, 7);
    g.fill();
    g.strokeStyle = '#33383a';
    g.lineWidth = w * 0.018;
    g.stroke();
    g.fillStyle = '#23272a';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${w * 0.09}px Georgia, serif`;
    'XII I II III IIII V VI VII VIII IX X XI'.split(' ').forEach((t, i) => {
      g.save();
      g.translate(c, c);
      g.rotate((i * Math.PI) / 6);
      g.fillText(t, 0, -w * 0.355);
      g.restore();
    });
    for (const [turn, l, t] of [[(10.15 / 12) * 2 * Math.PI, 0.24, 0.03], [(9 / 60) * 2 * Math.PI, 0.36, 0.02]]) {
      g.save();
      g.translate(c, c);
      g.rotate(turn);
      g.fillRect((-t * w) / 2, -l * w, t * w, (l + 0.06) * w);
      g.restore();
    }
  };
  for (const ry of sides)
    Y.extra.push(k.decal(put(k.card(2.75, 2.75), { at: [Math.sin(ry) * 1.67, (CLOCK[0] + CLOCK[1]) / 2, Math.cos(ry) * 1.67], rot: [0, ry, 0] }), 256, 256, face, { glow: 0.7, key: 'torre-rellotge' }));
  if (!far) for (const ry of sides) on(1.66, [box(3.3, 0.2, 0.16, 0xc0bbad, 0, CLOCK[0] + 0.1, 0), box(0.2, 3, 0.16, 0xc0bbad, -1.55, 16.6, 0), box(0.2, 3, 0.16, 0xc0bbad, 1.55, 16.6, 0)], ry, 'plain');
  const dome = lathe([[1.92, 0], [1.86, 0.35], [1.66, 0.85], [1.28, 1.32], [0.78, 1.62], [0.5, 1.7], [0.5, 1.85], [0, 1.85]], 0x8f8c80, 4 * (far ? 1 : 2));
  add('roof', put(dome, { at: [0, CLOCK[1] + 0.24, 0], rot: [0, Math.PI / (far ? 4 : 8), 0] }));
  if (!far) for (const x of [-1.7, 1.7]) for (const z of [-1.7, 1.7]) add('metal', k.ball(0.13, 0x6f6d64).translate(x, CLOCK[1] + 0.4, z));
  const crown = CLOCK[1] + 2;
  for (let i = 0; i < 6; i++) {
    const t = (i / 6) * 2 * Math.PI,
      p = (r, y) => [Math.cos(t) * r, crown + y, Math.sin(t) * r];
    add('paint', k.rod(p(0.5, 0), p(0.5, 0.75), 0.03, IRON, 0.03, 4), k.rod(p(0.5, 0.75), p(0.08, 1.25), 0.03, IRON, 0.03, 4));
  }
  add('paint', cyl(0.56, 0.56, 0.05, IRON, 10, 0, crown + 0.75, 0), cyl(0.02, 0.035, 1.9, IRON, 5, 0, crown + 2.1, 0), box(0.8, 0.03, 0.03, IRON, 0, crown + 2.35, 0));
  if (!far) add('glow', paint(new THREE.SphereGeometry(0.16, 8, 6), 0xfff0cc, 0, crown + 0.4, 0));
  add('stone', prism(oblong(-HALF - 1.6, -HALF - 1.6, HALF + 1.6, HALF + 1.6), 0, 0.14, 0x9b9488));
  return Y.place(YAW);
}
