// A ten-metre sloop under main and jib, heeling a little. Front faces -z, water at y = 0. The boat's own roll comes from src/life.js.
export const meta = {
  id: 'sailing_boat', name: 'Sailing boat',
  about: 'On Sundays the sea off Barceloneta fills with small sails. In 1992 the Olympic races were sailed on this water.',
  kind: 'boat', demo: { speed: 1 },
};
export function build(k, detail) {
  const { skin, box, cyl, rod, put, shade, capsule, hash } = k, far = detail > 0, L = 10, B = 3.1, P = { paint: [], timber: [], metal: [], cloth: [], glass: [], matte: [] }, N = far ? 7 : 20, beam = t => B / 2 * Math.sin(Math.min(1, t * 1.55 + .02) * Math.PI / 2) * (1 - .3 * Math.max(0, t - .6) / .4), S = [[-.5, .02], [-.42, .45], [-.05, .84], [.12, .9], [1, 1]];
  const side = s => Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return S.map(([y, w]) => [s * Math.max(.015, beam(t)) * w, y < 1 ? y : 1.02 + .24 * (1 - t) ** 2, -L / 2 + t * L + (1 - t) ** 5 * (1 - (y + .5) / 1.5) * 1.2 - (t === 1 ? (1 - y) * -.0 : 0)]); }), col = g => shade(g, (x, y, z, c) => { if (y < .03) c.setHex(0x2c3f5a); else if (y > .68 && y < .86) c.setHex(0x2c4a72); }); P.paint.push(col(skin(side(-1).reverse(), 0xf1f2ef)), col(skin(side(1), 0xf1f2ef)), col(skin([side(1)[N], side(-1)[N]], 0xf1f2ef)));
  P.timber.push(skin(Array.from({ length: N + 1 }, (_, i) => { const t = i / N, b = Math.max(.012, beam(t) * .98), y = 1.0 + .24 * (1 - t) ** 2; return [[-b, y, -L / 2 + t * L], [b, y, -L / 2 + t * L]]; }).reverse(), 0xc9b48c)); P.paint.push(box(1.7, .42, 3.4, 0xf3f4f1, 0, 1.22, -.7), box(1.35, .1, 3.0, 0xe6e8e4, 0, 1.47, -.7), box(1.9, .3, .1, 0xf3f4f1, 0, 1.15, 1.35)); for (const s of [-1, 1]) P.glass.push(box(.03, .2, 2.3, 0x28363c, s * .86, 1.27, -.8)); P.matte.push(box(1.5, .02, 2.2, 0x6a5136, 0, 1.03, 2.7));
  // mast, boom, stays
  const mz = -1.35, top = 13.2; P.metal.push(cyl(.045, .075, top - 1.1, 0xd4d7d8, far ? 5 : 9, 0, (top + 1.1) / 2, mz), rod([0, 2.15, mz], [.75, 2.1, 3.0], .05, 0xd4d7d8, .05, 6)); if (!far) { for (const e of [[0, 1.25, -L / 2 + .1], [0, 1.05, L / 2 - .1], [B / 2 - .1, 1.1, mz + .2], [-B / 2 + .1, 1.1, mz + .2]]) P.metal.push(rod([0, top - .2, mz], e, .008, 0xaeb2b4, .008, 3)); for (const s of [-1, 1]) { P.metal.push(rod([s * 1.35, 1.6, -2.6], [s * 1.35, 1.6, 4.2], .011, 0xc9ccce, .011, 4)); for (let i = 0; i < 5; i++) P.metal.push(rod([s * 1.35, 1.03, -2.6 + i * 1.7], [s * 1.35, 1.6, -2.6 + i * 1.7], .013, 0xc9ccce, .013, 4)); } }
  // sails: bellied sheets, seen from both sides
  const sail = (a, b, c, belly, n = far ? 4 : 10) => { const R = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return Array.from({ length: n + 1 }, (_, j) => { const u = j / n, p = [0, 1, 2].map(q => (a[q] + (c[q] - a[q]) * t) * (1 - u) + (b[q] + (c[q] - b[q]) * t) * u); p[0] += belly * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, t * .9 + .12)); return p; }); }), tone = g => shade(g, (x, y, z, q) => q.multiplyScalar(Math.abs((y * 1.1) % 1) < .05 ? .86 : .97 + .03 * hash(Math.round(y * 3), 2))); return [tone(skin(R, 0xf4f2ea)), tone(skin([...R].reverse().map(r => r.map(([x, y, z]) => [x + .006, y, z])), 0xf4f2ea))]; };
  P.cloth.push(...sail([0, 2.25, mz + .08], [.74, 2.2, 2.95], [0, top - .3, mz + .08], .55), ...sail([0, 1.45, -L / 2 + .2], [.95, 1.75, mz + .7], [0, top - 1.9, mz - .28], .6));
  // two people in the cockpit
  for (const [x, z, c] of [[.55, 2.9, 0xc4453a], [-.6, 2.2, 0x35608a]]) P.cloth.push(capsule([x, 1.35, z], [x * .9, 1.78, z], .17, c)), P.matte.push(k.ball(.115, 0xc9906c, x * .9, 2.05, z), put(k.ball(.12, 0xf0ece0), { at: [x * .9, 2.09, z], scale: [1, .75, 1.1] }));
  return { parts: P };
}
