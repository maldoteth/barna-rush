// The big fashion houses and stores: tall glass between piers, a door, a sign, dummies or goods in the windows, a lit floor with rails and customers behind. Each store says how its own looks.
import { shop, CLOTHES } from './_shop.js';
/** v: { wall, slot, plinth, course, jamb (the stone of the real house: foot, joints, frames), gate, crown (s, x, y, w, i, z: what fills the head of each opening), pier, bay, frame, t (bar), foot, topbar, board, boardSlot, sign(s, y, h, g), signH, head, door ('middle' | 'left' | 'right'), doorSlot, room: {wall, back, floor, ceil}, spots, lamp,
 *  show: (s, x, w, h, i) => fills one window, inside: (s, g) => the floor behind, over: (s, g) => anything else } */
export function flagship(k, detail, o, id, v) {
  const s = shop(k, detail, o, id), { W, H, far, add } = s, { box } = k, signH = v.signH ?? .7, head = v.head ?? .12, top = Math.min(H - head, v.max ?? 99), y1 = v.over_glass ? top : top - signH, pier = v.pier ?? .5, n = Math.max(v.min ?? 1, Math.round((W - pier) / (v.bay ?? 3))), bw = (W - pier) / n, ow = bw - pier, foot = v.foot ?? .12, z = v.deep ?? -.22;
  const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * bw), di = v.door === 'left' ? 0 : v.door === 'right' ? n - 1 : n >> 1, g = { xs, bw, ow, n, di, y1, top, z, signH, y: y1 + signH / 2, dh: Math.min(2.75, y1 - .1) };
  const gi = v.gate === undefined ? -1 : Math.min(n - 1, v.gate), holes = xs.map((x, i) => ({ x, y: i === di || i === gi ? 0 : foot, w: ow, h: y1 - (i === di || i === gi ? 0 : foot), rise: v.rise })); // gate: which opening is the door of the house and not of the shop
  if (v.plinth) s.house({ stone: v.wall, slot: v.slot, openings: holes, foot: v.plinth, footHex: v.plinthHex ?? 0x8f8a80, course: v.course ?? .6, jamb: v.jamb, d: .42 }); else s.wall(v.slot || 'plain', v.wall, holes, { d: .42 }); if (H - top > .05 && v.cap) add('plain', box(W, .1, .16, v.cap, 0, top + .05, .06));
  if (v.board !== undefined) add(v.boardSlot || 'paint', box(W - (v.boardIn ?? 0), signH, v.boardD ?? .1, v.board, 0, g.y, (v.boardD ?? .1) / 2));
  xs.forEach((x, i) => { if (i === gi) return s.gate(x, ow, y1, { iron: v.gateIron, hex: v.gateHex ?? 0x2e2620 }); v.crown?.(s, x, y1, ow, i, z); const door = i === di, t = v.t ?? .045, fr = v.frame ?? 0x18191b, h = y1 - (door ? 0 : foot);
    if (door) { const dw = Math.min(ow, v.doorW ?? 2); s.pane({ x, y: 0, w: ow, h, z, t, hex: fr, slot: v.frameSlot || 'paint', rows: h - g.dh > .4 ? [g.dh / h] : [], cols: ow > dw + .3 ? [.5 - dw / ow / 2, .5 + dw / ow / 2] : [], open: true }); if (h > g.dh + .1) add('clear', box(ow, h - g.dh, .01, 0xb8c6c6, x, (h + g.dh) / 2, z)); if (ow > dw + .3) for (const q of [-1, 1]) add('clear', box((ow - dw) / 2, g.dh, .01, 0xb8c6c6, x + q * (dw + ow) / 4, g.dh / 2, z)); add('matte', box(dw, .025, 1, v.mat ?? 0x2a2a2c, x, .035, z - .55)); }
    else { s.pane({ x, y: foot, w: ow, h, z, t, hex: fr, slot: v.frameSlot || 'paint', cols: v.cols?.(ow) || [], rows: v.rows || [] }); v.show?.(s, x, ow, h, i, foot, z); } });
  s.box({ h: H - .35, z: z - .02, deep: 2.45 + z, ...v.room }); if (H > 6) upper(s, g, v); if (v.spots !== 0) s.spots(H - .4, { zs: [z - .35, z - 1.4], hex: v.lamp ?? 0xe8dcc8 }); v.sign?.(s, g); (v.inside || people)(s, g); v.over?.(s, g); return s.done();
}
/** Fronts of two storeys: the floor above, seen through the same glass, with lamps under it, dummies at its edge and rails behind. */
function upper(s, g, v) {
  const { box } = s.k, y = Math.min(3.7, s.H * .5), c = v.room?.ceil ?? 0xf0ede6; s.room(box(s.W - .1, .32, 1.55, c, 0, y, -1.62)); s.add('signal', box(s.W - .1, .03, .03, 0x8a8478, 0, y - .17, -.84)); s.spots(y - .17, { zs: [-1.25, -2], hex: v.lamp ?? 0xe8dcc8 }); s.add('clear', box(s.W - .1, .95, .012, 0xc6d0d0, 0, y + .64, -.86));
  g.xs.forEach((x, i) => { s.rail(x + .1, -2, g.ow * .7, { y: 1.45, colors: v.goods, up: y + .16 }); if (!s.far) { for (const q of [-.3, .12]) s.dummy(x + q * g.ow, -1.15, { y: y + .16, coat: s.pick(v.goods || CLOTHES), legs: s.pick(v.goods || CLOTHES) }); if (i % 2) s.person(x + g.ow * .36, -1.2, { y: y + .16, turn: .3 }); } });
}
/** A few customers and rails, the ordinary floor of a clothes shop. */
export function people(s, g, { colors = CLOTHES, n = Math.round(s.W / 3), rails = 1, long = .85 } = {}) {
  if (rails) for (const x of g.xs) s.rail(x + .1, -1.85, g.ow * .8, { colors, long }); if (s.far) return; for (let i = 0; i < n; i++) s.person((i + .5 - n / 2) * s.W / n + (s.rnd() - .5), -1.35 - s.rnd() * .3); const x = g.xs[g.di]; s.person(x - .3, g.z - .65, { turn: .2, arms: 'down' });
}
/** Dummies in a window on a low plinth before a coloured panel. */
export const dummies = ({ colors, n, skin = 0xe9e6df, plinth = 0xd8d4ca, back = 0, legs, skirt } = {}) => (s, x, w, h, i, foot, z) => {
  const m = Math.max(1, n ?? Math.round(w / .85)), c = colors || CLOTHES; s.room(s.k.box(w, .12, .8, plinth, x, foot + .06, z - .5)); if (back) s.room(s.k.box(w * .86, Math.min(h - .5, 2.6), .03, Array.isArray(back) ? back[i % back.length] : back, x, foot + .15 + Math.min(h - .5, 2.6) / 2, z - .95));
  for (let j = 0; j < m; j++) s.dummy(x + (j - (m - 1) / 2) * w / (m + .15), z - .48 - (j % 2) * .14, { y: foot + .12, skin, coat: s.pick(c), legs: s.pick(legs || c), ...(skirt === undefined ? {} : { skirt }) });
};
/** Handbags, shoes or boxes on slim stands. */
export const bags = ({ colors, stand = 0xb8a27a, back = 0, boxes = 0, tall = 1.15 } = {}) => (s, x, w, h, i, foot, z) => {
  const { box, torus, put } = s.k, m = Math.max(1, Math.round(w / .8)); if (back) s.room(box(w * .9, Math.min(h - .4, 2.7), .03, Array.isArray(back) ? back[i % back.length] : back, x, foot + .1 + Math.min(h - .4, 2.7) / 2, z - .9));
  for (let j = 0; j < m; j++) { const X = x + (j - (m - 1) / 2) * w / (m + .1), y = foot + tall * (.7 + .3 * ((i + j) % 3) / 2), c = s.pick(colors); s.room(box(.26, y - foot, .26, stand, X, foot + (y - foot) / 2, z - .5), box(.34, .24, .13, c, X, y + .13, z - .5), box(.35, .07, .14, 0x2a1c14, X, y + .235, z - .5), s.far ? 0 : put(torus(.09, .009, c), { at: [X, y + .27, z - .5] })); s.add('gold', box(.04, .04, .15, 0xc9a24a, X, y + .19, z - .5)); if (boxes) for (let q = 0; q < 3; q++) s.room(box(.34 - q * .06, .14, .28 - q * .04, boxes, X + .32, foot + .07 + q * .145, z - .42)); }
};
