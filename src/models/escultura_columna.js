// A square column of painted steel, turned a little at every storey.
export const meta = {
  id: 'escultura_columna', name: 'The twisted column', kind: 'street',
  about: 'Four metres of steel that cannot decide which way to look. The dogs have decided what it is.',
  place: { order: 9, at: 'real', spots: ['here'], reach: 9, alone: true, size: [1.1, 1.1], tall: 4.2, solid: 0.45, face: 'road', near: 30, far: 190, maxNear: 4, maxFar: 14, farShadow: true },
};
export function build(k, detail) {
  const n = detail ? 5 : 14, C = 0xb23a2a, sq = (r, y, a) => [0, 1, 2, 3].map(i => [Math.cos(a + i * Math.PI / 2) * r, y, Math.sin(a + i * Math.PI / 2) * r]), rows = Array.from({ length: n }, (_, i) => sq(.42 - i / n * .16, .12 + i / (n - 1) * 4, i / (n - 1) * 1.5));
  return { parts: { paint: [k.skin(rows.slice().reverse(), C, { closeU: true, smooth: false }), k.skin([sq(.26, 4.12, 1.5), sq(.001, 4.12, 1.5)], C, { closeU: true, smooth: false })], stone: [k.box(1.05, .14, 1.05, 0x8f8b84, 0, .07, 0)] } };
}
