// A bus stop without a shelter: the post with its white flag and the case with the times. What is printed on them comes from src/transit/bus/stops.js.
import { sheets, draw, AW, AH } from './parada_bus.js';
export const meta = {
  id: 'parada_pal', name: 'Bus stop post', kind: 'street',
  about: 'Where the pavement is too narrow for a shelter, a post and a flag must do.',
};
export function build(k, detail) {
  const far = !!detail, paint = [far ? k.box(.06, 2.95, .06, 0x8b9193, 0, 1.475, 0) : k.rbox(.06, 2.95, .06, .012, 0x8b9193, 0, 1.475, 0), k.box(.034, .98, .48, 0xd5d7d4, 0, 2.4, .28), k.box(.03, .7, .35, 0x474d50, 0, 1.4, .215)], metal = [];
  if (!far) { metal.push(k.box(.18, .012, .18, 0x757b7d, 0, .006, 0)); for (const s of [-1, 1]) metal.push(k.cyl(.009, .009, .014, 0xa5a9aa, 6, s * .065, .018, s * .065)); }
  return { parts: { paint, metal }, extra: [k.decal(k.merge(sheets(k, 0, 0).post), AW, AH, c => draw(c, k.FONT, k), { key: 'parada-blank', rough: .4, glow: .25 })] };
}
