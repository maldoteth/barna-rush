// Dona i Ocell, Joan Miró with Joan Gardy Artigas, 1983: 22 m of concrete in broken tiles, standing in a pool in the Parc de Joan Miró.
export const meta = {
  id: 'dona_i_ocell', name: 'Dona i Ocell', kind: 'landmark', at: [41.377782, 2.146952],
  about: 'Woman and Bird, 22 metres in broken tiles. Miró was too ill to come to the unveiling, and died that Christmas.',
  solid: [[[-2.1, -2.1], [2.1, -2.1], [2.1, 2.1], [-2.1, 2.1]]],
};
const RED = 0xc42f26, YELLOW = 0xeab521, GREEN = 0x2c8a4e, BLUE = 0x24569c, WHITE = 0xd8d4c8, BLACK = 0x17181a;
export function build(k, detail) {
  const far = !!detail, n = far ? 14 : 72, up = far ? 14 : 96, G = [], tile = new k.THREE.Color(), H = 16.6;
  const R = t => 2.05 - .75 * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2) + .95 * Math.max(0, t - .62) ** 1.25, at = (a, t, d = 0) => [Math.cos(a) * (R(t) + d) * (1 + .05 * Math.sin(a * 2)), t * H, Math.sin(a) * (R(t) + d)];
  const slit = (a, t) => { const b = Math.abs(((a - Math.PI / 2 + Math.PI * 3) % (Math.PI * 2)) - Math.PI), w = .34 * Math.sin(Math.min(1, Math.max(0, (t - .16) / .62)) * Math.PI) ** .6; return b < w ? 1 - b / w : 0; };
  const skin = k.skin(Array.from({ length: up + 1 }, (_, j) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, t = j / up; return at(a, t, -.55 * Math.min(1, slit(a, t) * 2.5)); })).reverse(), WHITE, { closeU: true });
  k.shade(skin, (x, y, z, c) => {
    const a = Math.atan2(z, x), t = y / H, s = k.hash(Math.round(a * 22), Math.round(y * 5)), back = Math.cos(a + Math.PI / 2); let hex = WHITE;
    if (slit(a, t) > .02) hex = BLACK; else if (slit(a, t - .02) > 0 || slit(a + .09, t) > 0 || slit(a - .09, t) > 0) hex = BLACK; else if (back > .1 && t > .5 + .12 * Math.sin(a * 2)) hex = RED; else if (back > .1 && t > .2 + .08 * Math.sin(a * 3)) hex = GREEN; else if (Math.cos(a) > .55 && t > .28 && t < .72) hex = YELLOW; else if (Math.cos(a) < -.55 && t > .1 && t < .5) hex = BLUE; else if (Math.cos(a) < -.5 && t > .62) hex = RED;
    c.copy(tile.set(hex)).multiplyScalar(.82 + s * .34);
  }); G.push(skin);
  const cap = k.body([{ at: [-2.9, 17.6, 0], r: [.5, .5] }, { at: [-2.5, 17.6, 0], r: [1.35, 1.3] }, { at: [-1, 17.7, 0], r: [1.7, 1.55] }, { at: [1, 17.7, 0], r: [1.7, 1.55] }, { at: [2.5, 17.6, 0], r: [1.35, 1.3] }, { at: [2.9, 17.6, 0], r: [.5, .5] }], RED, far ? 9 : 36);
  k.shade(cap, (x, y, z, c) => { const s = k.hash(Math.round(x * 6), Math.round(y * 6 + z * 4)); c.copy(tile.set(Math.abs(x) > 2.35 ? BLACK : x > .9 ? BLUE : x < -.9 ? YELLOW : RED)).multiplyScalar(.82 + s * .34); }); G.push(cap);
  const m = far ? 7 : 26, moon = Array.from({ length: m + 1 }, (_, i) => { const a = -.35 + i / m * 3.85, r = .06 + .42 * Math.sin(i / m * Math.PI); return { at: [Math.cos(a) * 1.35, 20.6 - Math.sin(a) * 1.35, 0], r: [r * .8, r] }; }), bird = k.body(moon, YELLOW, far ? 5 : 14);
  k.shade(bird, (x, y, z, c) => c.multiplyScalar(.82 + .34 * k.hash(Math.round(x * 7), Math.round(y * 7 + z * 5)))); G.push(bird, k.cyl(.22, .3, .8, BLACK, far ? 6 : 14, 0, 19.2, 0));
  return { parts: { paint: G } };
}
