// What a loading gate has round it: guide rails, the box of the roller shutter, rubber buffers, a lamp, and over some of them a small roof. y = 0 is the foot of the gate, w and h its opening.
export const meta = { id: 'bcno_dock', name: 'Loading gate', size: { w: 4, h: 4.2, roof: 0, buffers: 1 } };
export function build(k, detail, { w, h, roof, buffers }) { // the shutter itself takes the color of f.put
  const M = 0x8f9596, a = w / 2, metal = [k.box(w + .5, .5, .34, M, 0, h + .28, .17)], matte = []; for (const s of [-1, 1]) metal.push(k.box(.14, h, .12, M, s * (a + .07), h / 2, .06)); if (buffers) for (const s of [-1, 1]) matte.push(k.box(.26, .6, .2, 0x191a1a, s * (a + .3), .75, .1), k.box(.16, 1, .1, 0xc9a21a, s * (a + .28), .5, .05));
  const tint = [k.box(w, h, .05, 0xffffff, 0, h / 2, .035)]; if (!detail) for (let i = 1, n = Math.round(h / .28); i < n; i++) tint.push(k.box(w, .035, .02, 0xb4b4b4, 0, i * h / n, .065));
  if (roof) { metal.push(k.box(w + 1.2, .08, 1.7, 0xa3a9aa, 0, h + .75, .85, .07)); if (!detail) for (const s of [-1, 1]) metal.push(k.bar([s * a, h + 1.5, .02], [s * a, h + .8, 1.55], .02, M, 4)); }
  if (!detail) metal.push(k.box(.34, .12, .2, 0x4a4d4e, a + .5, h + .3, .1)); return { metal, matte, tint };
}
