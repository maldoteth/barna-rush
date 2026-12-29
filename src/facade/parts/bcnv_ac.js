// The outdoor half of an air-conditioner on two brackets, with its hose; y = 0 is its foot
export const meta = { id: 'bcnv_ac', name: 'Air-conditioner on brackets', size: { w: .78, hose: 1 } };
export function build(k, detail, { w, hose }) {
  const h = .54, C = 0xb9b5a8, sheet = [k.box(w, h, .28, C, 0, h / 2, .22)]; const x = -w * .14, R = Math.PI / 2; if (detail) return { matte: [sheet[0], k.put(k.paint(new k.THREE.CircleGeometry(.215, 7), 0x2a2c2d), { at: [x, h / 2, .366] })] };
  sheet.push(k.cyl(.215, .215, .012, 0x2a2c2d, 10, x, h / 2, .362, R), k.torus(.215, .012, 0xb5b2a8, 3, 10, x, h / 2, .366), k.box(.44, .016, .012, 0x8f8d85, x, h / 2, .372), k.box(.016, .44, .012, 0x8f8d85, x, h / 2, .372), k.box(.1, .07, .012, 0x55575a, w * .36, h * .8, .364));
  const o = [], b = (p, q, r, c = 0x6f706c) => o.push(k.bar(p, q, r, c, 3)); for (const s of [-1, 1]) { b([s * w * .36, -.02, 0], [s * w * .36, -.02, .38], .014); b([s * w * .36, -.26, .01], [s * w * .36, -.02, .33], .011); } if (hose) { b([w / 2, .12, .16], [w / 2 + .1, .3, .04], .02, 0xc9c6bb); b([w / 2 + .1, .3, .04], [w / 2 + .1, .85, .02], .02, 0xc9c6bb); b([w * .3, 0, .2], [w * .34, -.7, .02], .009, 0xb9b6ab); } return { matte: [...sheet, ...o] };
}
