// House of the Raval, 1780 to 1900: like the old town's, but taller, poorer and more crowded. Six or seven low floors let room by room, worn render with mended places, some with faded sgraffito,
// cables, air-conditioners, washing, and more shutters down than up. Joaquin Costa, Sant Pau, Robador, Hospital.
import { balconies, crown, patches } from './bcn_gotic_house.js';
import { ground, foot, blindOf } from '../ground.js';
export const meta = { id: 'bcn_raval', name: 'Tall poor house of the Raval', years: [1780, 1900], districts: ['raval'], chimneys: false, tiles: true, sample: { w: [5.4, 8.2, 6.4, 4.6, 7.4], h: [19.5, 21.4, 18.2, 20.4, 17.4], d: 13, mat: 'stucco', use: ['shop', 'house', 'shop', 'shop', 'house'], district: 'raval', street: 'Carrer de Joaquin Costa' } };
const WALL = [0x9f8a66, 0x93806a, 0xa3917a, 0x94725f, 0x8b6656, 0x888279, 0x7d8174, 0xa79b84, 0x9a8c74, 0x83796c, 0x8c9088], BLIND = [0x4d6152, 0x6b7b70, 0x7f8b83, 0x5b4030, 0x7d7c72, 0x3f5a47];

export function fits(p) {
  if (p.mat === 'glass' || p.mat === 'concrete' || p.H < 11 || p.H > 26 || p.W > 17) return 0; const here = p.district === 'raval', near = { gotic: .3, born: .35, poblesec: .4, santantoni: .15, hostafrancs: .25 }[p.district] ?? 0;
  return (here ? 1 : near) * (p.year > 0 ? (p.year < 1780 ? .6 : p.year <= 1900 ? 1 : p.year <= 1925 ? .55 : .05) : .8) * (p.H < 14 ? .6 : 1) * (p.W > 14 ? .7 : 1);
}
export function roof(p, h) { return p.H < 17 && h.chance(p, 'eaves', .15) ? { kind: 'pitched', rise: 1.4 } : 'parapet'; }

export function layout(f, h) {
  const p = f.plot, W = f.W, n = W < 2.3 ? 0 : Math.max(1, Math.round(W / h.range(p, 'bay', 2.2, 2.9))), par = p.roof === 'pitched' ? .25 : h.range(p, 'par', .8, 1.2), hs = h.storeys(f.H - par, { ground: h.range(p, 'ground', 3.5, 4.2), first: 3.1, upper: 2.8, attic: h.chance(p, 'attic', .5) ? 2.4 : 0, max: 7 }), last = hs.length - 1;
  const color = p.color ?? h.tone(h.pick(p, 'wall', WALL), h.range(p, 'fade', .82, 1.12)), stone = h.pick(p, 'stone', [0x8f7b62, 0x7d6d59, 0x86725a, 0x807565]), ww = h.range(p, 'ww', .88, 1.02), frame = h.chance(p, 'frames', .45), attic = last > 3 && h.chance(p, 'small', .5), walled = n > 1 && h.chance(p, 'walled', .35);
  const floors = hs.map((H, i) => { const low = i === last && attic; return { h: H, n, blanks: walled && i && h.chance(p, 'wall' + i, .4) ? [Math.floor(h.rnd(p, 'wb' + i) * n)] : [], win: { w: low ? .8 : ww, h: low ? Math.min(1.1, H - 1.1) : Math.min(2.4 - .07 * i, H - .45), sill: low ? .85 : .07, cols: 2, rows: low ? 1 : 3, fw: .07, depth: .28 }, trimW: low ? 0 : frame ? .15 : 0, sills: low, band: i && h.chance(p, 'strings', .35) ? .12 : 0 }; });
  floors[0] = ground(f, h, hs[0], { stone: h.chance(p, 'rough', .5) ? stone : h.tone(color, .74) });
  return { wall: h.pick(p, 'coat', ['concrete', 'smooth', 'concrete']), color, trim: h.mix(stone, color, h.range(p, 'pale', .1, .5)), frame: h.pick(p, 'frame', [0x4a3425, 0x8f8a7c, 0xa9a69c, 0x33281f, 0x5d4330, 0x6b6e6c]), dirt: 1, floors };
}

export function dress(f, h) {
  const p = f.plot, F = f.L.floors, W = f.W, one = F[1]; crown(f, h, ['small', 'string', 'small']); if (one && h.chance(p, 'ledge', .5)) f.band('plat', one.y - .1, { far: true, size: .6 }); for (const q of F.slice(1)) if (q.band) f.band('fillet', q.y + .03, { size: 1.4 });
  balconies(f, h, { blind: blindOf(p, h, BLIND), shutters: h.chance(p, 'louvre', .25), kind: h.pick(p, 'iron', ['plain', 'plain', 'plain', 'knop']), slab: h.chance(p, 'tiled', .35) ? 'tile' : 'stone', through: W < 9 && h.chance(p, 'through', .2), d: .42, wide: .5, wash: .2, flags: .05, plants: .08, ac: .11 }); foot(f, h, { frames: .3 });
  if (!one) return; f.put('bcnv_cables', W / 2, one.y - .3, { o: { len: Math.round(W - .2), n: 3, k: p.seed % 4, drop: 6 } }); if (F[2] && h.chance(p, 'wires2', .4)) f.put('bcnv_cables', W / 2, F[2].y - .22, { o: { len: Math.round(W - .4), n: 2, k: 2, drop: 0 } });
  if (f.main && h.chance(p, 'lamp', .2)) f.put('bcnv_lamp', W * (p.seed & 1 ? .08 : .92), Math.max(3.4, one.y - .1), { far: true, stay: true });
  if (h.chance(p, 'sgraffito', .28) && one.n > 1) { for (const q of F.slice(1, 4)) { const gap = q.bw - q.win.w - .95; if (gap > .35 && q.win.sill < .4) for (let i = 1; i < q.n; i++) f.put('bcnv_sgraffito', q.x0 + i * q.bw, q.y + q.h * .55, { o: { w: Math.min(.9, gap), h: Math.min(1.7, q.h - 1), k: p.seed % 4 } }); } } else patches(f, h, 3);
}
