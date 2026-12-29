// Plain working-class house of Gràcia, Sant Antoni, Poble-sec and Sants, about 1870 to 1925: 5 to 8 m wide, two or three windows, small balconies one above the other, three to five floors,
// stucco in ochre, salmon or green-grey, a thin cornice, a shop or a garage below.
import { built, plan, street, base, windows, yard, STONE, BLIND, TIMBER } from './bcn_eixample_early.js';
import { blindOf } from '../ground.js';
export const meta = { id: 'bcn_tenement', name: 'Working-class house', years: [1870, 1925], chimneys: false, districts: ['gracia', 'santantoni', 'poblesec', 'sants', 'hostafrancs', 'poblenou'],
  sample: { w: [6, 7.5, 5.4, 8, 6.5], h: [13.5, 16.5, 12, 17, 14.5], mat: 'stucco', use: ['shop', 'house', 'shop', 'shop', 'house'], d: 12, district: 'gracia', street: 'Gran de Gràcia', rank: 3 } };
export function fits(p) { if (p.mat === 'glass' || p.H < 6 || p.H > 20.5 || p.W < 3 || p.W > 11.5) return 0; const d = meta.districts.includes(p.district) ? 1 : ['eixample_esquerra', 'fortpienc', 'sagrada', 'glories'].includes(p.district) ? .5 : .15; return d * built(p, 1868, 1926, .65) * (p.W > 9 ? .6 : 1) * (p.mat === 'stucco' ? 1 : .75); }
export const roof = () => 'parapet';

const COAT = [0xb59d78, 0xc2b08e, 0xb59080, 0xae8976, 0x979c8b, 0xa5a99b, 0xcac1ab, 0xb0a696, 0x9f7d6c, 0xc1baa9];
const own = (f, h) => { const P = plan(f, h, { bay: [2.3, 2.75], G: [3.7, 4.5], first: 3.4, upper: 3.1, attic: 2.7, par: .75, mezz: 0 }), p = P.p; P.leaf = h.pick(p, 'leaf', [0x4a3222, 0x35503f, 0x5a4636, 0x3a3f42]); P.ww = Math.min(h.range(p, 'ww', .95, 1.1), P.B - .5); P.arch = h.pick(p, 'arch', ['square', 'square', 'segment']); return P; };
export function layout(f, h) {
  const P = own(f, h), { p, n, hs, b, last, ww } = P; if (!P.open) return yard(f, h, P); const coat = p.color ?? h.pick(p, 'coat', COAT), bare = h.chance(p, 'stonebase', .4), stone = bare ? h.mix(h.pick(p, 'stone', STONE), 0x85765f, h.range(p, 'soot', .4, .95)) : h.tone(coat, h.range(p, 'foot', .72, .92)), low = h.chance(p, 'lowattic', .3);
  const up = hs.slice(b).map((H, i) => { const attic = low && i === last - b && i > 1; return { h: H, n, sills: attic, band: h.chance(p, 'strings', .35) ? .1 : i === 0 ? .14 : 0, trimW: h.pick(p, 'frame', [0, 0, .12]), head: h.chance(p, 'heads', .3) ? 'stone' : 'none', headH: .18, win: attic ? { w: ww * .85, h: Math.min(1.1, H - 1.2), sill: .8, cols: 2, rows: 1, depth: .22 } : { w: ww, h: Math.min(2.4 - .05 * i, H - .55), sill: .03, cols: 2, rows: 3, fw: .07, depth: .24 } }; });
  return { wall: 'stucco', color: coat, trim: h.mix(coat, 0xd6cbb2, h.range(p, 'pale', .35, .8)), frame: h.pick(p, 'timber', TIMBER), dirt: h.range(p, 'dirt', .6, 1), cornice: { top: P.par - .15, h: .26 }, floors: [...street(f, h, P, { stone, arch: P.arch, skin: bare ? 'stone' : 'stucco' }), ...up] };
}
export function dress(f, h) {
  const P = own(f, h), { p, n, B, W, b, last } = P, F = f.L.floors; f.band(h.pick(p, 'cor', ['small', 'cornice', 'small']), P.top - .12, { far: true, size: .85 }); f.band('coping', f.H - .13, { far: true }); if (!P.open || !n) return; base(f, h, P, { frames: .35 });
  const kind = h.pick(p, 'iron', ['plain', 'plain', 'plain', 'belly']), slab = h.chance(p, 'slab', .5) ? 'iron' : 'stone', long = h.chance(p, 'long', .45), attic = o => f.L.floors[o.floor].win.sill > .5;
  windows(f, h, P, { blind: blindOf(p, h, BLIND), life: 1.5, how: h.chance(p, 'llibret', .25) ? 'leaf' : 'roll', skip: attic, long: k => long && k === 0 && W > 4 ? 1 : 0, balcony: k => F[b + k]?.win.sill > .5 ? null : { d: k ? .36 : .5, kind, slab, brk: slab, br: k || !long ? (slab === 'iron' ? 2 : 0) : n + 1 } });
  if (h.chance(p, 'tidy', .4)) f.each(o => { if (!attic(o)) f.put('bcn_carving', o.x, o.y + o.h + .02, { o: { w: o.w + .35, h: .2, kind: 'lintel', s: 1 } }); }, { from: b });
}
