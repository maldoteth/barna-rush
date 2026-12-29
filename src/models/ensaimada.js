// Treasure: two ensaimades in an open cardboard box, one of them already a little squashed. Icing sugar everywhere.
export const meta = {
  id: 'ensaimada', name: 'Ensaimades',
  about: 'The name comes from saïm, the lard folded into the dough. Real ones come from Mallorca; Barcelona pretends it does not know that.',
  kind: 'treasure',
};
export function build(k, detail) {
  const { box, tube, shade, hash, put, cyl } = k, far = detail > 0, board = 0xd9cdb4, P = [], M = [];
  // the octagonal box, lid folded back
  M.push(box(.36, .006, .3, board, 0, .003, 0)); for (const s of [-1, 1]) M.push(box(.006, .06, .3, 0xcfc2a6, s * .18, .033, 0), box(.36, .06, .006, 0xd4c8ae, 0, .033, s * .15)); M.push(put(box(.36, .3, .005, 0xe6dcc6), { at: [0, .2, .205], rot: [.35, 0, 0] }), box(.35, .002, .29, 0xf3efe6, 0, .008, 0));
  // a rope of dough wound from the middle outwards, fatter as it goes
  const bun = (x, z, r, sq, seed) => { const N = far ? 40 : 110, turns = 3.1, pts = []; for (let i = 0; i <= N; i++) { const t = i / N, a = t * turns * Math.PI * 2 + seed, R = r * (.06 + .8 * t); pts.push([x + Math.cos(a) * R, .034 + .012 * (1 - t) + .003 * Math.sin(a * 3), z + Math.sin(a) * R * sq]); }
    const g = tube(pts, r * .155, 0xc98a3f, N, far ? 5 : 9); return shade(g, (X, Y, Z, c) => { const n = hash(Math.round(X * 400), Math.round(Z * 400)), sugar = Math.max(0, Math.min(1, (Y - .034) * 34 - .1 + n * .35)); c.lerp({ r: .93, g: .9, b: .85 }, sugar * .8); if (Y < .03) c.multiplyScalar(.72); }); };
  P.push(bun(-.085, .01, .088, 1, 0), bun(.088, -.02, .08, .94, 2.2), cyl(.03, .034, .02, 0xb97a34, 10, -.085, .02, .01), cyl(.03, .034, .02, 0xb97a34, 10, .088, .02, -.02));
  return { parts: { matte: [M, P] } };
}
