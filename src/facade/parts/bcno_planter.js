// The long terrace of a good block of the seventies: a pale parapet that is a trough, with what grows in it hanging over the edge. y = 0 is the floor of the terrace, d how far it comes out.
export const meta = { id: 'bcno_planter', name: 'Planted terrace', size: { w: 8, d: 1.3, h: .82, green: .6, k: 0 } };
export function build(k, detail, { w, d, h, green, k: s }) {
  const W = 0xffffff, a = w / 2, z = d - .22, out = { trim: [k.box(w, h + .3, .1, W, 0, h / 2 - .15, d - .05), k.box(w, .22, d, W, 0, -.19, d / 2), k.box(w, .08, .34, 0xf2f0ea, 0, h - .02, z), ...[-1, 1].map(q => k.box(.1, h + .3, d, W, q * (a - .05), h / 2 - .15, d / 2))], leaf: [], metal: [] };
  const step = detail ? 1.1 : .34, n = Math.max(1, Math.round((w - .4) / step)); for (let i = 0; i < n; i++) { const x = ((i + .5) / n - .5) * (w - .4), clump = k.hash(Math.floor(x / 1.5) + s * 13 + 50, 61), t = k.hash(i + s * 17, 63); if (clump > green) continue; const c = [0x3a4a2c, 0x4a5a35, 0x30402a, 0x5d6844][(i + s) % 4], long = clump < green * .45 ? .75 : .2;
    const blob = (r, y, zz, e) => out.leaf.push(k.put(k.paint(new k.THREE.IcosahedronGeometry(r, 0), k.hash(e + i * 5, 67) < .5 ? c : c - 0x0a0c08), { at: [x + (k.hash(e + i * 3, 69) - .5) * .16, y, zz], rot: [t * 5 + e, t * 9, e], scale: [1.15, 1, .6] }));
    blob(detail ? .46 : .2 + .09 * t, h + .08 + .16 * t, z, 0); const m = detail ? (long > .3 ? 1 : 0) : Math.round((long + .3 * t) / .2); for (let e = 1; e <= m; e++) blob(detail ? .36 : .17 - .018 * e, h + .06 - e * .19, d + .03, e); }
  if (!detail) out.metal.push(k.box(w - .1, .03, .03, 0x55595a, 0, h + .16, d - .12)); return out;
}
