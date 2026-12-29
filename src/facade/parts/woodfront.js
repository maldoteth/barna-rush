// Carved wood of the shops of 1890 to 1920: a lintel in one long curve over the glass, coloured panes above it, posts with buds, a panelled foot. Goes over a shopfront of the kind 'old'.
export const meta = { id: 'woodfront', name: 'Modernista shop front', size: { w: 5, top: 3.2, stall: .8 } };
const G = [0xb8862c, 0x4f7a5a, 0x9a3c30, 0x5a7f9a, 0xd0b060];
export function build(k, detail, { w, top, stall }) {
  const a = w / 2 - .15, o = { tint: [], gold: [], paint: [] }, n = Math.max(2, Math.round(a * 2 / 1.5)), b = a * 2 / n, y0 = top - .78, seg = detail ? 4 : 10;
  for (let i = 0; i < n; i++) { const x = -a + (i + .5) * b, r = b / 2 - .05, arc = t => y0 + .42 * Math.pow(Math.max(0, 1 - Math.abs(t) ** 2.4), .8), P = [[-r, top], [-r, y0]]; for (let s = 0; s <= seg; s++) { const t = s / seg * 2 - 1; P.push([t * r, arc(t)]); } P.push([r, y0], [r, top]); o.tint.push(k.put(k.plate(P.reverse(), .05, 0xffffff), { at: [x, 0, .06] })); if (!detail) { for (let s = 0; s < seg; s++) { const t = s / seg * 2 - 1, u = (s + 1) / seg * 2 - 1; o.gold.push(k.bar([x + t * r, arc(t), .088], [x + u * r, arc(u), .088], .01, 0xc9a24a, 4)); } for (const s of [-1, 1]) for (let j = 0; j < 3; j++) o.paint.push(k.box(.09, .13 - j * .02, .012, G[(i + j + (s > 0 ? 2 : 0)) % 5], x + s * (r - .09 - j * .11), top - .12, .09)); }
    if (i) { o.tint.push(k.box(.09, top - stall, .09, 0xe8e8e8, x - b / 2, (top + stall) / 2, .05)); if (!detail) o.tint.push(k.put(k.ball(.075, 0xffffff), { at: [x - b / 2, y0, .1], scale: [1, 1.7, .7] })); } }
  for (const s of [-1, 1]) { o.tint.push(k.box(.13, top, .05, 0xe4e4e4, s * (a + .08), top / 2, .05)); if (!detail) for (const y of [.5, .72, .94]) o.gold.push(k.put(k.ball(.035, 0xc9a24a), { at: [s * (a + .08), top * y, .08] })); } return o;
}
