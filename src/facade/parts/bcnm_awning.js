// The canvas awning over a terrace (toldo): fixed under the slab above, y = 0, it comes out d and down drop, with a short valance. Striped or plain; seen from below as often as from in front.
export const meta = { id: 'bcnm_awning', name: 'Terrace awning', size: { w: 2.8, d: 1.4, drop: 1, stripes: 0 } };
export function build(k, detail, { w, d, drop, stripes }) {
  const L = Math.hypot(d, drop), tilt = Math.atan2(drop, d), n = stripes ? Math.max(4, Math.round(w / .26)) : 1, o = { awning: [], cloth: [] }, sheet = (sw, sh, c) => k.paint(new k.THREE.PlaneGeometry(sw, sh), c);
  for (let i = 0; i < n; i++) { const x = ((i + .5) / n - .5) * w, odd = i & 1, c = odd ? 0xe6dfcc : 0xffffff, to = o[odd ? 'cloth' : 'awning']; to.push(k.put(sheet(w / n, L, c), { at: [x, -drop / 2, d / 2], rot: [-Math.PI / 2 + tilt, 0, 0] }), k.put(sheet(w / n, L, odd ? 0xb9b2a2 : 0xc8c8c8), { at: [x, -drop / 2 - .006, d / 2], rot: [Math.PI / 2 + tilt, 0, 0] }), k.put(sheet(w / n, .22, c), { at: [x, -drop - .1, d + .002] }), k.put(sheet(w / n, .22, c), { at: [x, -drop - .1, d - .002], rot: [0, Math.PI, 0] })); }
  if (!detail) o.metal = [k.box(w, .05, .05, 0x9a9d9e, 0, -drop, d), k.box(w, .09, .1, 0x9a9d9e, 0, 0, .05), ...[-1, 1].map(s => k.bar([s * (w / 2 - .06), -.75, .05], [s * (w / 2 - .06), -drop, d - .02], .012, 0x9a9d9e, 3))]; return o;
}
