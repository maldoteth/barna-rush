// Big house of the Rambla, carrer de Ferran and carrer de la Princesa, 1820 to 1870: five tall floors, evenly spaced balconies, a long one on stone scrolls on the first floor,
// a ground floor of dressed stone whose round arches take in the mezzanine, brown louvred shutters, a cornice on brackets.
import { balconies } from './bcn_gotic_house.js';
import { ground, foot, blindOf } from '../ground.js';
export const meta = { id: 'bcn_rambla', name: 'House of the Rambla and Ferran', years: [1815, 1880], districts: ['gotic', 'raval', 'born', 'portvell'], chimneys: false, terrace: false, sample: { w: [13.5, 10.8, 16, 12.2, 9], h: [22, 21, 23.5, 22.4, 20], d: 14, mat: ['stucco', 'stone', 'stucco'], use: ['shop', 'shop', 'shop', 'house', 'shop'], district: 'gotic', street: 'La Rambla', rank: 2 } };
const WALL = [0xb8a47e, 0xaf9a78, 0xbcae92, 0xb08c74, 0xa79f8f, 0xc0b49a, 0xa58d6c, 0x9d9f8e], BLIND = [0x5b4030, 0x4e382b, 0x6a4c38, 0x3f5a47, 0x6b7b70], WIDE = /^(la rambla|rambla|carrer de ferran|carrer de la princesa|carrer nou de la rambla|carrer de jaume i|pla[cç]a de sant jaume|passeig d'isabel ii|pla de palau|carrer ample|carrer de l'hospital|carrer del carme)/i;

export function fits(p) {
  if (p.mat === 'glass' || p.mat === 'concrete' || p.H < 14.5 || p.H > 28 || p.W < 6 || p.W > 34) return 0; const wide = WIDE.test(p.street || ''), here = meta.districts.includes(p.district); if (!here && !wide) return 0;
  return (wide ? 1 : p.rank < 5 ? .6 : .3) * (p.year > 0 ? (p.year < 1780 ? .3 : p.year < 1815 ? .7 : p.year <= 1885 ? 1 : p.year <= 1910 ? .4 : .04) : .85) * (p.W < 7.5 ? .5 : 1);
}
export function roof() { return 'parapet'; }

export function layout(f, h) {
  const p = f.plot, W = f.W, n = W < 2.4 ? 0 : Math.max(1, Math.round(W / h.range(p, 'bay', 2.5, 3))), par = h.range(p, 'par', 1, 1.4), hs = h.storeys(f.H - par, { ground: h.range(p, 'ground', 5, 5.7), first: 4, upper: 3.35, attic: h.chance(p, 'attic', .7) ? 2.6 : 0, min: 4, max: 7 }), last = hs.length - 1, ashlar = p.mat === 'stone' || h.chance(p, 'ashlar', .15), stone = h.pick(p, 'stone', [0xa08d72, 0x978368, 0xac9a7e, 0x8f7e68]), color = ashlar ? h.tone(p.color ?? stone, 1.06) : p.color ?? h.tone(h.pick(p, 'wall', WALL), h.range(p, 'fade', .9, 1.08)), ww = h.range(p, 'ww', 1.05, 1.2);
  const floors = hs.map((H, i) => { const low = i === last && last > 2 && H < 3; return { h: H, n, win: { w: low ? ww * .85 : ww, h: low ? Math.min(1.5, H - .95) : Math.min(i === 1 ? 3 : 2.65 - .08 * i, H - .6), sill: low ? .6 : .08, cols: 2, rows: low ? 2 : i === 1 ? 4 : 3, fw: .07, depth: .32 }, trimW: low ? .1 : .18, sills: low, band: i ? .16 : 0 }; });
  floors[0] = ground(f, h, hs[0], { stone, mat: 'stone', head: h.chance(p, 'flat', .22) ? 'flat' : 'arch' });
  return { wall: ashlar ? 'stone' : h.pick(p, 'coat', ['smooth', 'concrete', 'stucco']), color, trim: h.tone(stone, 1.12), frame: h.pick(p, 'frame', [0x4a3425, 0x5d4330, 0x33281f, 0xa9a290]), dirt: h.range(p, 'dirt', .55, .95), cornice: { top: par - .5, h: .5 }, floors };
}

export function dress(f, h) {
  const p = f.plot, L = f.L, F = L.floors, W = f.W, one = F[1], top = f.H - L.parapet; f.band('great', top - .32, { far: true, size: .75 }); f.put('blocks', W / 2, top - .2, { far: true, o: { len: W - .1, kind: 'modillion', d: .3, gap: .55, h: .14, w: .13 } }); f.band('coping', f.H - .13, { far: true });
  if (h.chance(p, 'balus', .35)) { const m = Math.max(1, Math.round(W / 3)); for (let i = 0; i < m; i++) f.put('parapet', (i + .5) * W / m, top + .3, { stay: true, far: true, o: { len: W / m, h: Math.max(.5, L.parapet - .3), gap: .4 } }); } if (!one) return; f.band('string', one.y - .12, { far: true }); for (const q of F.slice(2)) f.band('fillet', q.y + .06, { size: 1.8 });
  const long = one.n > 1 && h.chance(p, 'long', .7); if (long && W > 9) { const m = Math.min(6, Math.max(1, Math.round(W / 4.8))); for (let i = 0; i < m; i++) f.put('bcnv_balcony_small', (i + .5) * W / m, one.y + .07, { far: true, trimColor: h.tone(L.trim, .92), o: { w: W / m - (m > 1 ? .45 : .7), d: .62, h: 1, kind: 'knop', slab: 'stone', brackets: 3 } }); }
  balconies(f, h, { blind: blindOf(p, h, BLIND), shutters: h.chance(p, 'louvre', .72), kind: h.pick(p, 'iron', ['plain', 'knop', 'plain', 'belly']), slab: 'stone', through: long && W <= 9, bare: long && W > 9, deep: .62, d: .52, wide: .75, scrolls: 2, wash: .03, flags: .05, plants: .1, ac: .015 });
  if (h.chance(p, 'pilasters', .25) && F.length > 3) { const y = F[1].y + .2, e = (F.at(-1).h < 3 ? F.at(-1).y : top - .4) - y; for (const x of [.32, W - .32]) f.put('pilaster', x, y, { far: true, o: { w: .46, h: e, d: .1, order: 'doric' } }); } else if (h.chance(p, 'sgraffito', .25)) for (const q of F.slice(1, 4)) for (let i = 1; i < q.n; i++) if (q.bw - q.win.w > 1.25 && q.win.sill < .4) f.put('bcnv_sgraffito', q.x0 + i * q.bw, q.y + q.h * .58, { o: { w: Math.min(.8, q.bw - q.win.w - .85), h: q.h - 1.4, k: p.seed % 4 } });
  foot(f, h, { frames: .8 });
  if (f.main && h.chance(p, 'lamp', .5)) f.put('bcnv_lamp', W * (p.seed & 1 ? .04 : .96), 4, { far: true, stay: true }); if (h.chance(p, 'wires', .4)) f.put('bcnv_cables', W / 2, one.y - .3, { o: { len: Math.round(W - .3), n: 2, k: p.seed % 4, drop: 0 } });
}
