// Treasure: the black sash of a casteller, rolled for the journey, with the red spotted scarf tied round it.
export const meta = {
  id: 'castell_sash', name: 'Casteller’s sash',
  about: 'The faixa holds the back, and the others climb on it. Human towers have been on UNESCO’s list of living heritage since 2010.',
  kind: 'treasure',
};
export function build(k, detail) {
  const { skin, hash, shade, put, box } = k, far = detail > 0, n = far ? 60 : 200, W = .15, turns = 7, rows = [[], []];
  for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * Math.PI * 2, r = .012 + .075 * t + .0015 * Math.sin(a * 2.3), tail = Math.max(0, t - .965) / .035, x = tail ? .09 + tail * .13 : 0; const p = tail ? [Math.cos(turns * 6.283 * .965) * .085 + tail * .15, .012 + .07 * (1 - tail) ** 2] : [Math.cos(a) * r, .092 + Math.sin(a) * r]; rows[0].push([p[0], p[1], -W / 2 + .004 * hash(i, 1)]); rows[1].push([p[0], p[1], W / 2 - .004 * hash(i, 2)]); }
  const wool = c0 => (x, y, z, c) => c.multiplyScalar(.8 + .4 * hash(Math.round(x * 300) + Math.round(y * 170), Math.round(z * 260))), a = skin(rows, 0x1b1b1f), b = skin([...rows].reverse().map(r => r.map(([x, y, z]) => [x * .985, .092 + (y - .092) * .985, z])), 0x1b1b1f); const cloth = [shade(b, wool()), shade(a, wool())];
  // fringe at both ends of the tail
  if (!far) for (let i = 0; i < 26; i++) cloth.push(box(.03, .002, .0022, 0x17171a, rows[0][n][0] + .013, .012, -W / 2 + .006 + i * .0055, 0, (hash(i, 4) - .5) * .5));
  const dots = (x, y, z, c) => { const u = Math.atan2(y - .092, x) * 7, v = z * 90, i = Math.round(u), j = Math.round(v); if (Math.hypot(u - i, v - j) < .27) c.setHex(0xf2efe6); };
  const band = []; for (let j = 0; j <= (far ? 2 : 12); j++) band.push(Array.from({ length: (far ? 14 : 48) }, (_, i) => { const q = i / (far ? 14 : 48) * Math.PI * 2, z = -.022 + j / (far ? 2 : 12) * .044; return [Math.cos(q) * (.096 + .003 * Math.sin(j * 1.7 + q * 5)), .092 + Math.sin(q) * .096, z]; })); cloth.push(shade(skin(band, 0xa81d22, { closeU: true }), dots));
  for (const s of [-1, 1]) cloth.push(put(skin([[[0, 0, -.008], [0, 0, .008]], [[s * .03, .02, -.02], [s * .034, .02, .022]], [[s * .062, .01, -.03], [s * .066, .006, .03]]], 0xa81d22), { at: [0, .19, 0] }), put(skin([[[s * .062, .008, -.03], [s * .066, .004, .03]], [[s * .03, .018, -.02], [s * .034, .018, .022]], [[0, -.002, -.008], [0, -.002, .008]]], 0x8e181d), { at: [0, .19, 0] })); cloth.push(k.ball(.012, 0x9a1a1f, 0, .192, 0));
  return { parts: { cloth } };
}
