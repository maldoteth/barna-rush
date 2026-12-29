// Rings of brushed steel on a low drum.
export const meta = {
  id: 'escultura_anells', name: 'Steel rings', kind: 'street',
  about: 'Children find out what a sculpture is for long before the critics do. This kind is for climbing through.',
  place: { order: 9, at: 'real', spots: ['here'], reach: 9, alone: true, size: [1.6, 1.6], tall: 3, solid: 0.6, face: 'road', near: 30, far: 190, maxNear: 4, maxFar: 14, farShadow: true },
};
export function build(k, detail) {
  const ring = (R, y, rot, r = .055) => k.put(k.paint(new k.THREE.TorusGeometry(R, r, detail ? 4 : 10, detail ? 14 : 44), 0xaeb4b6), { at: [0, y, 0], rot });
  return { parts: { metal: [ring(1.05, 1.62, [0, .3, 0]), ring(.82, 1.62, [1.1, .2, .5]), ring(.56, 1.62, [.4, 1.2, 0])], stone: [k.cyl(.72, .78, .55, 0x8f8b84, detail ? 10 : 28, 0, .275, 0)] } };
}
