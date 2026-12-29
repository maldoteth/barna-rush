// Els Mistos, Claes Oldenburg and Coosje van Bruggen, 1992: a book of matches 20 m high at the Vall d'Hebron, with one alight and others thrown about.
export const meta = {
  id: 'mistos', name: 'Els Mistos', kind: 'landmark', at: [41.430027, 2.150665],
  about: 'A matchbook for a giant, from the Olympic year. Oldenburg said the burnt and bent ones are the interesting ones.',
  solid: [[[-3.2, -1.4], [3.2, -1.4], [3.2, 1.4], [-3.2, 1.4]]],
};
export function build(k, detail) {
  const far = !!detail, P = [], RED = 0xc22a20, YEL = 0xe9bd2d, BLUE = 0x2a4b8f;
  const match = (L, w, head, lit) => { const S = far ? 3 : 9, rows = Array.from({ length: S + 1 }, (_, i) => { const t = i / S * (L.length - 1), a = Math.min(L.length - 2, Math.floor(t)), f = t - a, e = f * f * (3 - 2 * f), p = L[a].map((v, j) => v + (L[a + 1][j] - v) * e); return [[-w, -.16], [w, -.16], [w, .16], [-w, .16]].map(([x, z]) => [p[0] + x, p[1], p[2] + z]); }); const e = L.at(-1); P.push(k.skin(rows.reverse(), YEL, { closeU: true, smooth: false }), k.put(k.ball(1, head), { at: [e[0], e[1] + .8, e[2]], scale: [w * 1.35, 1.25, .62] })); if (lit) P.push(k.lathe([[.2, 0], [.95, .9], [.85, 1.8], [.35, 3], [0, 4.1]], BLUE, far ? 7 : 22, e[0], e[1] + 1, e[2]), k.lathe([[.1, .4], [.62, 1.1], [.4, 2.2], [0, 3]], YEL, far ? 6 : 16, e[0], e[1] + 1, e[2] + .45)); };
  match([[-.4, 1, 0], [-.3, 8, .1], [-.1, 15.4, .2]], .42, RED, true); match([[-1.7, 1, .1], [-1.8, 5, .5], [-2.6, 8.4, 1.6]], .4, RED); match([[.9, 1, 0], [1, 5.5, -.4], [2.1, 9.6, -1.4]], .4, RED); match([[2.1, 1, .1], [2.4, 4.2, .8], [4.2, 5.6, 2]], .4, RED);
  match([[-2.6, 1, 0], [-3.2, 3.4, .6], [-4.8, 3.7, 1.4]], .38, RED);
  P.push(k.box(6.2, 2.7, .3, RED, 0, 1.35, .75), k.box(6.2, 2.2, .3, RED, 0, 1.1, -.75), k.box(6.2, .3, 1.8, 0x23262b, 0, .15, 0)); if (!far) P.push(k.box(5.9, .5, .02, 0x2b2320, 0, .8, .91), ...[-2, 2].map(x => k.put(k.cyl(.11, .11, .08, 0xc6cacb, 12), { at: [x, 1.9, .93], rot: [Math.PI / 2, 0, 0] })));
  for (const [x, z, a] of [[12, 5, .4], [-11, 9, 2.1], [7, -12, 1.1]]) { const c = Math.cos(a), s = Math.sin(a); P.push(k.put(k.box(.8, .32, 6.4, YEL), { at: [x, .18, z], rot: [0, a, 0] }), k.put(k.ball(1, RED), { at: [x + s * 3.7, .5, z + c * 3.7], rot: [0, a, 0], scale: [.55, .5, 1.1] })); }
  return { parts: { paint: P } };
}
