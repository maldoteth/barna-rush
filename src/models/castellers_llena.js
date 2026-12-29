// Homenatge als castellers, Antoni Llena, 2012: 26.5 m of steel tube, bent into an open tower, on the Plaça de Sant Miquel.
export const meta = {
  id: 'castellers_llena', name: 'Homage to the castellers', kind: 'landmark', at: [41.382033, 2.177009],
  about: 'A human tower drawn in the air with steel tube, 26 metres high. The real ones are lower, and hold their breath.',
  solid: [[[-2.2, -2.2], [2.2, -2.2], [2.2, 2.2], [-2.2, 2.2]]],
};
export function build(k, detail) {
  const far = !!detail, H = 26.5, G = [], C = 0xa9afb2, R = t => 2.35 * (1 - t) ** .55 * (.72 + .28 * Math.sin(t * 17)) + .12, N = far ? 14 : 54, line = (a0, turn, ph) => Array.from({ length: N }, (_, i) => { const t = i / (N - 1), a = a0 + turn * t + .3 * Math.sin(t * 13 + ph), r = R(t) * (1 + .16 * Math.sin(t * 21 + ph)); return [Math.cos(a) * r, t * H, Math.sin(a) * r]; });
  for (let i = 0; i < 8; i++) G.push(k.tube(line(i * Math.PI / 4, i % 2 ? 2.1 : -2.1, i), .055, C, far ? 14 : 72, far ? 3 : 7));
  for (let j = 1; j < 9; j++) { const t = j / 9.4, r = R(t) * 1.02; G.push(k.put(k.paint(new k.THREE.TorusGeometry(r, .035, far ? 3 : 6, far ? 8 : 28), C), { at: [0, t * H, 0], rot: [Math.PI / 2 + .1 * Math.sin(j * 2), .1 * Math.cos(j), 0] })); }
  return { parts: { metal: G, stone: [k.cyl(2.7, 2.7, .08, 0x8d887e, far ? 12 : 40, 0, .03, 0)] } };
}
