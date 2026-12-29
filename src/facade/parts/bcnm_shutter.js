// One leaf of a sliding shutter on its rail before a window of the last thirty years: slats, or a perforated sheet in a frame. y = 0 is its foot.
export const meta = { id: 'bcnm_shutter', name: 'Sliding shutter', size: { w: 1, h: 2.6, kind: 'slats' } };
export function build(k, detail, { w, h, kind }) {
  const o = [k.box(w, h, .025, 0xbdbdbd, 0, h / 2, .02)]; if (detail) return { tint: o }; for (const s of [-1, 1]) o.push(k.box(.05, h, .05, 0xffffff, s * (w / 2 - .025), h / 2, .03), k.box(w, .05, .05, 0xffffff, 0, s < 0 ? .025 : h - .025, .03));
  if (kind === 'slats') { const n = Math.round(h / .16); for (let i = 1; i < n; i++) o.push(k.put(k.paint(new k.THREE.PlaneGeometry(w - .1, .13), i % 4 ? 0xf4f4f4 : 0xe6e6e6), { at: [0, i * h / n, .045], rot: [-.5, 0, 0] })); } else { const n = Math.max(1, Math.round(w / .4)), m = Math.round(h / .4); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) o.push(k.put(k.paint(new k.THREE.PlaneGeometry((w - .1) / n - .03, (h - .1) / m - .03), k.hash(i + j * 7, 5) < .4 ? 0x9a9a9a : 0xd4d4d4), { at: [((i + .5) / n - .5) * (w - .1), .05 + (j + .5) * (h - .1) / m, .036] })); }
  return { tint: o };
}
