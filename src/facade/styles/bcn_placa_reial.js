// The one front of the Placa Reial, by Francesc Daniel Molina, 1848 to 1859: a stone arcade, over it two floors held together by tall Corinthian pilasters, a balcony before every window,
// brown louvred shutters, an entablature, a low attic and a balustrade. The same on every plot, so that the square reads as one palace.
import { balconies } from './bcn_gotic_house.js';
export const meta = { id: 'bcn_placa_reial', name: 'Front of the Placa Reial', years: [1848, 1859], districts: ['gotic'], chimneys: false, whole: true, sample: { w: [12.4, 15.5, 12.4, 9.3, 12.4], h: 19.6, d: 14, mat: 'stucco', use: 'shop', district: 'gotic', street: 'Plaça Reial', rank: 5 } };
export function fits(p) { return /^pla[cç]a reial$/i.test(p.street || '') && p.H > 11 && p.H < 27 && p.mat !== 'glass' ? 2 : 0; } // 2, so that luck never gives a plot of the square to another style
export function roof() { return 'parapet'; }

export function layout(f, h) {
  const W = f.W, n = Math.max(W < 2 ? 0 : 1, Math.round(W / 3.1)), par = 1.05, attic = f.H > 14 ? 2.8 : 0, rest = f.H - par - attic, ground = h.clamp(rest * .4, 4.2, 6.4), up = (rest - ground) / 2, stone = 0xa8987c;
  const bay = W / Math.max(1, n), room = (H, i) => ({ h: H, n, win: { w: 1.12, h: Math.min(2.95, H - .85), sill: .1, cols: 2, rows: 3, fw: .07, depth: .3 }, trimW: .16, sills: false, band: i === 1 ? .3 : 0 });
  const floors = [{ h: ground, n, wall: 'stone', color: stone, sills: false, win: { w: Math.min(2.15, bay - .8), h: ground - .7, sill: .13, arch: 1, cols: 2, rows: 3, fw: .06, depth: .9 } }, room(up, 1), room(up, 2)]; if (attic) floors.push({ h: attic, n, band: .5, sills: true, win: { w: .95, h: 1.3, sill: .95, cols: 2, rows: 1, fw: .06, depth: .28 }, trimW: .1 });
  if (f.main && n) { floors[0].doors = Array.from({ length: n }, (_, i) => i); floors[0].door = { w: Math.min(2.15, bay - .8), h: ground - .7, fan: 0, arch: 1, sill: .13, color: 0x1f1b17, kind: 'glazed', depth: 1.1 }; } // under the arcade it is dark; what shines through are the bars behind it
  return { wall: 'smooth', color: 0xad9360, trim: 0xc2b79f, frame: 0x4a3425, dirt: h.range(f.plot, 'dirt', .35, .7), floors };
}

export function dress(f, h) {
  const L = f.L, F = L.floors, W = f.W, g = F[0], one = F[1], n = g.n, bay = W / Math.max(1, n), attic = F[3], top = f.H - L.parapet, cap = attic ? attic.y : top; if (!n) return;
  f.band('string', one.y - .18, { far: true, size: 1.2 }); f.band('great', cap - .02, { far: true, size: .72 }); f.band('plat', cap - .42, { size: 1.1 }); if (attic) f.band('small', top - .16, { far: true }); f.band('coping', f.H - .13, { far: true }); const m = Math.max(1, Math.round(W / 3)); for (let i = 0; i < m; i++) f.put('parapet', (i + .5) * W / m, top + .16, { stay: true, far: true, o: { len: W / m, h: L.parapet - .2, gap: .36 } });
  // a pilaster between every two bays, half of one at each end where the next plot goes on with it
  const y = one.y + .1, e = cap - .44 - y; for (let i = 0; i <= n; i++) { const x = i === 0 ? .2 : i === n ? W - .2 : i * bay; f.put('pilaster', x, y, { far: true, o: { w: i % n ? .5 : .38, h: e, d: .13, order: 'corinthian' } }); }
  if (f.main) for (const o of f.open(0)) { f.put('bcnv_arch', o.x, o.y, { far: true, trimColor: h.tone(g.color, 1.08), o: { w: o.w, h: o.h, arch: 1, t: Math.min(.42, (bay - o.w) / 2 - .02), blocks: 0, d: .07 } }); if (o.i % 2) f.put('hook', o.x, o.y + o.h - .1); } for (let i = 0; i <= n; i++) f.put('impost', h.clamp(i * bay, .22, W - .22), g.y + g.door?.sill + g.door?.h - g.door?.w / 2 || 3, { o: { w: i % n ? Math.max(.4, bay - g.win.w) : .44 } });
  balconies(f, h, { blind: 0x5b3f2c, shutters: true, alike: true, kind: 'plain', slab: 'stone', d: .5, wide: .7, scrolls: 1, wash: 0, flags: .02, plants: .08, ac: 0 });
}
export const parts = {
  impost: { meta: { size: { w: .9 } }, build: (k, d, { w }) => ({ trim: [k.box(w, .1, .13, 0xeeeeee, 0, .02, .065), k.box(w - .04, .1, .1, 0xe0e0e0, 0, -.08, .05)] }) },
  /** The lamp that hangs in each second arch. */
  hook: { meta: {}, build: k => ({ iron: [k.bar([0, 0, .06], [0, -.45, .06], .01, 0x17181a, 3), k.cyl(.03, .14, .1, 0x17181a, 6, 0, -.5, .1)], glow: k.cyl(.12, .07, .26, 0xd8d2bd, 6, 0, -.68, .1) }) },
};
