// The terrace of a block of flats since the fifties: a concrete slab with a parapet of bars, rails, panels, brick or coloured glass. y = 0 is the top of the slab. flats: how many households share it, with a screen between each two.
export const meta = { id: 'bcnm_terrace', name: 'Terrace of a block of flats', size: { w: 6, d: 1.2, h: 1, kind: 'bars', flats: 1, slab: .24 } };
import { sheet } from '../rail.js';
export function build(k, detail, { w, d, h, kind, flats, slab }) {
  const S = 0xffffff, M = 0x4a4d4e, a = w / 2, z = d - .04, out = { trim: [k.box(w, slab, d, S, 0, -slab / 2, d / 2)], metal: [], tint: [], wall: [] }, side = Math.max(.1, d - .1);
  if (detail && (kind === 'bars' || kind === 'rails')) out.rail = [[-a + .03, .02, -a + .03, z], [-a, z, a, z], [a - .03, z, a - .03, .02]].map(([x0, z0, x1, z1], i) => sheet(k, [x0, z0], [x1, z1], [[0, 0], [h + .02, 0]], h, kind === 'bars' ? i === 1 ? .145 : .17 : i === 1 ? 1.5 : 0, kind === 'bars' ? 'bars' : 'lines', i !== 1));
  else if (kind === 'bars' || kind === 'rails') {
    out.metal.push(k.box(w, .045, .05, M, 0, h, z)); for (const s of [-1, 1]) out.metal.push(k.box(.04, .04, side, M, s * (a - .03), h, d / 2));
    if (kind === 'rails') { for (let i = 0; i < (detail ? 2 : 5); i++) out.metal.push(k.box(w, detail ? .05 : .025, .02, M, 0, .14 + i * (detail ? .42 : .18), z)); const n = Math.max(2, Math.round(w / 1.5) + 1); for (let i = 0; i < n; i++) out.metal.push(k.box(.04, h, .04, M, (i / (n - 1) - .5) * (w - .06), h / 2, z)); }
    else { out.metal.push(k.box(w, .03, .03, M, 0, .09, z)); const g = detail ? .6 : .145, n = Math.max(2, Math.round(w / g)); for (let i = 0; i <= n; i++) out.metal.push(k.bar([(i / n - .5) * (w - .06), .08, z], [(i / n - .5) * (w - .06), h, z], detail ? .014 : .0095, M, 3)); if (!detail) for (const s of [-1, 1]) for (let i = 1; i < d / .17; i++) out.metal.push(k.bar([s * (a - .03), .08, i * .17], [s * (a - .03), h, i * .17], .0095, M, 3)); }
  } else if (kind === 'glass' || kind === 'panel') { // sheets of glass or ribbed metal between posts
    const n = Math.max(1, Math.round(w / (kind === 'glass' ? 1.3 : 1.05))), u = w / n; const front = (wide, x, c, back) => k.put(k.paint(new k.THREE.PlaneGeometry(wide, h - .18), c), { at: [x, h / 2 + .01, z + (back ? -.01 : .01)], rot: [0, back ? Math.PI : 0, 0] }); if (detail) out.tint.push(front(w, 0, 0xf8f8f8, true)); for (let i = 0; i < n; i++) out.tint.push(detail ? front(u - .05, (i + .5) * u - a, i % 2 ? 0xffffff : 0xf2f2f2) : k.box(u - .05, h - .18, .02, i % 2 ? 0xffffff : 0xf2f2f2, (i + .5) * u - a, h / 2 + .01, z)); for (const s of [-1, 1]) out.tint.push(k.box(.02, h - .18, side, 0xe8e8e8, s * (a - .02), h / 2 + .01, d / 2)); out.metal.push(k.box(w + .02, .05, .06, 0x8d9192, 0, h, z)); if (!detail) for (let i = 0; i <= n; i++) out.metal.push(k.box(.04, h, .05, 0x8d9192, Math.max(-a + .02, Math.min(a - .02, i * u - a)), h / 2, z - .02));
  } else { // a solid parapet, of the wall's brick or render, with a rail on top
    out.wall.push(k.box(w, h - .14, .12, S, 0, (h - .14) / 2, d - .06)); for (const s of [-1, 1]) out.wall.push(k.box(.12, h - .14, side, S, s * (a - .06), (h - .14) / 2, d / 2)); out.trim.push(k.box(w + .04, .05, .18, S, 0, h - .115, d - .06)); if (!detail) out.metal.push(k.box(w, .035, .035, M, 0, h + .05, d - .06));
  }
  for (let i = 1; i < flats; i++) out[kind === 'solid' ? 'wall' : 'tint'].push(k.box(.06, 1.9, d - .1, 0xf4f4f4, (i / flats - .5) * w, .95, d / 2));
  return out;
}
