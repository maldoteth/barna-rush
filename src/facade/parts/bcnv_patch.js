// Where the render has come off or been mended: an uneven patch w wide and h high round 0,0. kind: 'mend' new render in the wall's colour (set wallColor) | 'bare' rubble and brick laid open, with a broken edge
export const meta = { id: 'bcnv_patch', name: 'Patched or fallen render', size: { w: 1.2, h: .9, k: 0, kind: 'mend' } };
export function build(k, detail, { w, h, k: s, kind }) {
  const n = 19, r = (i, j) => k.hash(i + s * 23, j), ring = e => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, c = Math.cos(a), d = Math.sin(a), sq = 1 / Math.max(Math.abs(c), Math.abs(d)), q = kind === 'mend' ? sq * (.93 + .07 * r(i, 61)) : (.55 + .3 * r(i >> 2, 61) + .3 * r(i, 63)) * Math.min(sq, 1.2); return [c * w / 2 * q * e, d * h / 2 * q * e]; }), flat = (e, hex, z) => k.put(k.paint(new k.THREE.ShapeGeometry(new k.THREE.Shape(ring(e).map(p => new k.THREE.Vector2(...p)))), hex), { at: [0, 0, z] });
  return kind === 'mend' ? { wall: flat(1, 0xffffff, .01) } : { wall: flat(1.1, 0x8f8b84, .01), [s % 3 ? 'brick' : 'stone']: flat(1, s % 3 ? 0x7d5644 : 0x85775f, .018) };
}
