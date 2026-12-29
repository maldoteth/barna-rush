// David i Goliat, Antoni Llena, 1992: a crumpled steel mask on three bent tubes, 20 m high, in the Vila Olímpica.
export const meta = {
  id: 'david_i_goliat', name: 'David i Goliat', kind: 'landmark', at: [41.387254, 2.195468],
  about: 'It began as a scrap of paper that Antoni Llena pinned up. Two tower blocks came along to play Goliath.',
  solid: [[[-5.6, -.5], [-4.6, -.5], [-4.6, .5], [-5.6, .5]], [[4.4, 1.5], [5.4, 1.5], [5.4, 2.5], [4.4, 2.5]], [[-.5, -3.5], [.5, -3.5], [.5, -2.5], [-.5, -2.5]]],
};
export function build(k, detail) {
  const far = !!detail, W = 0xd9d8d2, leg = L => k.tube(L, .2, 0x6f7678, far ? 10 : 44, far ? 5 : 12), n = far ? 6 : 26;
  const sheet = f => Array.from({ length: n + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n * 2 - 1, v = j / n * 2 - 1, x = u * 4.4 * (1 - .18 * v * v) + .5 * v, y = 16.2 + v * 3.9 + .5 * Math.sin(u * 3), fold = .55 * Math.abs(Math.sin(u * 3.4 + v * 1.7)) + .4 * Math.sin(v * 4.2 - u); return [x, y, fold - .3 + f]; })), hole = (x, y) => Math.hypot((x + 1.4) / 1, (y - 17.1) / .55) < 1 || Math.hypot((x - 1.8) / .8, (y - 17.3) / .5) < 1 || Math.hypot((x - .3) / 1.5, (y - 14.2) / .34) < 1;
  const cut = g => { const P = g.attributes.position, N = g.attributes.normal, p = [], q = []; for (let i = 0; i < P.count; i += 3) { const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3; if (hole(x, y)) continue; for (let j = i; j < i + 3; j++) { p.push(P.getX(j), P.getY(j), P.getZ(j)); q.push(N.getX(j), N.getY(j), N.getZ(j)); } } const o = new k.THREE.BufferGeometry(); o.setAttribute('position', new k.THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new k.THREE.Float32BufferAttribute(q, 3)); return k.paint(o, W); };
  const mask = [cut(k.skin(sheet(.03), W)), cut(k.skin(sheet(-.03).reverse(), W))]; for (const g of mask) k.shade(g, (x, y, z, c) => c.multiplyScalar(.88 + .16 * k.hash(Math.round(x * 2), Math.round(y * 2))));
  return { parts: { metal: [leg([[-5.1, 0, 0], [-5.6, 5, -.4], [-3.4, 10, .6], [-3.6, 14, 0], [-1.5, 19.4, -.3]]), leg([[4.9, 0, 2], [5.6, 6, 1.4], [3.2, 9.5, .3], [3.8, 14.5, 0], [2.6, 19.6, -.3]]), leg([[0, 0, -3], [.6, 6, -3.4], [-.6, 11, -1.4], [.3, 15.5, -.7]])], paint: mask, stone: [[-5.1, 0], [4.9, 2], [0, -3]].map(([x, z]) => k.cyl(.6, .65, .3, 0x8d887e, far ? 7 : 20, x, .12, z)) } };
}
