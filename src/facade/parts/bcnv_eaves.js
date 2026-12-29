// Wooden eaves: rafters and boards seen from below, with the ends of clay tiles over them. y = 0 is the top of the wall, d how far they reach out, len along the wall
export const meta = { id: 'bcnv_eaves', name: 'Eaves with rafters and tiles', size: { len: 5, d: .6, wood: 0 } };
export function build(k, detail, { len, d, wood }) {
  const T = k.THREE, W = [0x4a3627, 0x5d4634, 0x37291f][wood % 3], F = .3, y = z => .16 - z * F, tilt = Math.atan(F), L = d / Math.cos(tilt), timber = [], clay = [], C = [0xb0694a, 0xa35f43, 0xbd7d58, 0x96583f, 0xb98a66];
  timber.push(k.box(len, .035, L, 0x6a5340, 0, y(d / 2), d / 2, tilt)); timber.push(k.box(len, .22, .05, W, 0, .06, .02)); const n = Math.max(2, Math.round(len / (detail ? 1.1 : .48))); if (!detail || len < 14) for (let i = 0; i < n; i++) timber.push(k.box(.09, .12, L * .94, W, ((i + .5) / n - .5) * len, y(d * .47) - .07, d * .47, tilt));
  if (detail) { clay.push(k.box(len, .1, L + .04, C[0], 0, y(d / 2) + .07, d / 2 + .02, tilt)); return { timber, matte: clay }; }
  clay.push(k.box(len, .03, L, 0x7c4a35, 0, y(d / 2) + .035, d / 2 + .02, tilt)); const m = Math.max(2, Math.round(len / .235)); for (let i = 0; i < m; i++) { const g = new T.CylinderGeometry(.088, .078, L + .08, 4, 1, true, -Math.PI / 2, Math.PI); g.rotateX(-Math.PI / 2); clay.push(k.put(k.paint(g, C[Math.floor(k.hash(i, 17) * 5)]), { at: [((i + .5) / m - .5) * len, y(d / 2) + .045, d / 2 + .04], rot: [tilt, 0, 0] }), k.put(k.paint(new T.CircleGeometry(.085, 5, 0, Math.PI), k.hash(i, 19) < .5 ? 0x3a2a22 : 0xb9a58c), { at: [((i + .5) / m - .5) * len, y(d) + .035, d + .045] })); }
  return { timber, matte: clay };
}
