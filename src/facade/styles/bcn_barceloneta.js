// House of the Barceloneta: the plots of 1753 are 8.4 m square, built up since then to three, four or five floors and cut into quarters. Two bays, a stair door in the middle or at the side,
// small balconies full of washing and flags, pale worn colours, tiles as high as a man round the doors on the street, windows with bars and blinds where people live at street level.
import { balconies, crown, patches } from './bcn_gotic_house.js';
import { ground, foot, blindOf } from '../ground.js';
export const meta = { id: 'bcn_barceloneta', name: 'House of the Barceloneta', years: [1753, 1920], districts: ['barceloneta'], chimneys: false, sample: { w: [8.4, 8.4, 4.2, 8.4, 8.4], h: [12.4, 15.6, 13, 16.4, 10.2], d: 8.4, mat: 'stucco', use: ['house', 'shop', 'house', 'house', 'shop'], district: 'barceloneta', street: 'Carrer de Sant Carles' } };
const WALL = [0xb9ab8c, 0xb29a70, 0xa9846c, 0xa6a08f, 0x93a09b, 0xb8a794, 0xa88f6a, 0xbdb5a1, 0x9b7360, 0x9aa48f, 0xb09a86], BLIND = [0x3f5a47, 0x4d6152, 0x6b7b70, 0x5b4030, 0x8b8a80, 0x3e5970], TILE = [0x7f8f8c, 0xa9a695, 0x6c4a3c, 0x506a76, 0x8a7d62, 0x59705f];

export function fits(p) { if (p.mat === 'glass' || p.mat === 'concrete' || p.H < 5.5 || p.H > 21 || p.W > 18) return 0; return (p.district === 'barceloneta' ? 1 : 0) * (p.year > 0 ? (p.year <= 1920 ? 1 : p.year <= 1945 ? .6 : .06) : .8) * (p.W > 13 ? .7 : 1); }
export function roof() { return 'parapet'; }

export function layout(f, h) {
  const p = f.plot, W = f.W, n = W < 2 ? 0 : W < 5 ? (W < 3.6 ? 1 : 2) : Math.max(2, Math.round(W / 3.7)), par = h.range(p, 'par', .7, 1.05), hs = h.storeys(f.H - par, { ground: 3.3, first: 3.1, upper: 2.85, max: 6 }), last = hs.length - 1, color = p.color ?? h.tone(h.pick(p, 'wall', WALL), h.range(p, 'fade', .88, 1.1)), ww = Math.min(h.range(p, 'ww', .92, 1.1), W / Math.max(1, n) - .8), frame = h.chance(p, 'frames', .5);
  const top = last > 1 && h.chance(p, 'windows', .3), floors = hs.map((H, i) => { const low = i === last && top; return { h: H, n, win: { w: ww, h: low ? 1.2 : Math.min(2.25, H - .5), sill: low ? .95 : .07, cols: 2, rows: low ? 2 : 3, fw: .07, depth: .24 }, trimW: frame ? .14 : 0, sills: low, band: i && h.chance(p, 'strings', .4) ? .12 : 0 }; });
  const g = floors[0]; g.color = h.chance(p, 'foot', .5) ? h.tone(color, .8) : color; g.wall = h.chance(p, 'rough', .2) ? 'stone' : 'concrete'; g.trimW = 0; g.sills = false; g.band = 0;
  if (p.use !== 'house' || p.read?.photo) floors[0] = ground(f, h, hs[0], { stone: h.tone(color, .85) }); else if (n && f.main) { const k = W < 5 ? 2 : W > 10.5 ? 5 : 4; g.n = k; g.doors = k === 2 ? [p.seed & 1] : h.chance(p, 'middle', .5) ? [1, 2] : [0, k - 1]; g.door = { w: .9, h: 2.45, fan: h.chance(p, 'fan', .7) ? .4 : 0, sill: .13, color: h.pick(p, 'door', [0x4b3324, 0x2f4a5c, 0x3a4a3e, 0x5d5e5c, 0x6a5038, 0x2b2c2b]), kind: h.pick(p, 'dk', ['panel', 'panel', 'glazed', 'boarded']), depth: .24 }; g.win = { w: .95, h: 1.35, sill: 1.05, cols: 2, rows: 2, fw: .06, depth: .22 }; g.sills = true; }
  else g.win = { w: .9, h: 1.2, sill: 1.3, cols: 2, rows: 2, depth: .22 };
  return { wall: h.pick(p, 'coat', ['concrete', 'smooth']), color, trim: h.mix(0xa3937a, 0xc6bea9, h.rnd(p, 'pale')), frame: h.pick(p, 'frame', [0x5d4330, 0xb9b5a8, 0xa9a69c, 0x4a3425, 0x3f5a47]), dirt: 1, floors };
}

export function dress(f, h) {
  const p = f.plot, L = f.L, F = L.floors, W = f.W, g = F[0], one = F[1], blind = blindOf(p, h, BLIND); crown(f, h, ['small', 'string', 'small']); for (const q of F.slice(1)) if (q.band) f.band('fillet', q.y + .03, { size: 1.4 });
  balconies(f, h, { blind, shutters: h.chance(p, 'louvre', .3), kind: h.pick(p, 'iron', ['plain', 'plain', 'belly', 'knop']), slab: h.chance(p, 'tiled', .4) ? 'tile' : 'stone', through: h.chance(p, 'through', .12), d: .46, wide: .8, wash: .32, flags: .16, plants: .14, ac: .07 });
  if (g.openings) foot(f, h, { frames: .3 });
  else if (f.main) { const os = f.open(0), hx = h.pick(p, 'tile', TILE); if (h.chance(p, 'tiles', .6)) { let x = 0; for (const o of [...os.filter(o => o.door), { x: W + .45, w: .9 }]) { const a = o.x - o.w / 2 - .07; if (a - x > .2) f.put('dado', (x + a) / 2, .12, { far: true, o: { w: a - x, h: .9 + .1 * (p.seed % 4), hex: hx } }); x = o.x + o.w / 2 + .07; } }
    for (const o of os) { if (o.door) { f.put('bcnv_arch', o.x, o.y, { far: true, o: { w: o.w, h: o.h, arch: 0, t: .2, blocks: 0, d: .04 } }); if (h.chance(p, 'saint' + o.i, .3)) f.put('plaque', o.x + .78, 2.05, { o: { k: (p.seed + o.i) % 4 } }); } else { f.put('sill', o.x, o.y, { o: { w: o.w + .2 } }); if (h.chance(p, 'bars' + o.i, .55)) f.put('grille', o.x, o.y, { o: { w: o.w, h: o.h } }); else f.put('bcnv_blind', o.x, o.y, { color: blind, o: { w: o.w, h: o.h, kind: 'roll', drop: .75 } }); } } }
  if (one && h.chance(p, 'wires', .85)) f.put('bcnv_cables', W / 2, one.y - .24, { o: { len: Math.round(W - .2), n: 3, k: p.seed % 4, drop: h.chance(p, 'drop', .6) ? 4 : 0 } }); if (one && f.main && h.chance(p, 'lamp', .25)) f.put('bcnv_lamp', W * (p.seed & 1 ? .06 : .94), 3.4, { far: true, stay: true }); if (h.chance(p, 'patch', .5)) patches(f, h, 2);
}
export const parts = {
  dado: { meta: { size: { w: 1, h: 1.1, hex: 0x7f8f8c } }, build: (k, d, { w, h, hex }) => ({ tile: [k.box(w, h, .02, hex, 0, h / 2, .01), k.box(w, .06, .03, [0x5c4a3a, 0x3c4a55][hex & 1], 0, h, .015)] }) },
  /** A small picture in painted tiles beside the door, plain colours and a frame. */
  plaque: { meta: { size: { k: 0 } }, build: (k, d, { k: s }) => ({ tile: [k.box(.34, .46, .02, [0x46607a, 0x6e5a3a, 0x5a6b52, 0x46607a][s], 0, 0, .01), k.box(.28, .4, .02, 0xcfcab8, 0, 0, .016)], matte: [k.cyl(.07, .07, .01, 0xb08a48, 8, 0, .08, .03, Math.PI / 2), k.box(.09, .2, .012, [0x5a7088, 0x8a4a40, 0x5a7088, 0x7a6a48][s], 0, -.08, .032)] }) },
  grille: { meta: { size: { w: 1, h: 1.3 } }, build: (k, d, { w, h }) => ({ iron: [...Array.from({ length: Math.round(w / .13) + 1 }, (_, i, n = Math.round(w / .13)) => k.bar([(i / n - .5) * w, .02, .05], [(i / n - .5) * w, h - .02, .05], .008, 0x1d1e1f, 3)), ...[.12, h / 2, h - .12].map(y => k.box(w + .1, .03, .012, 0x1d1e1f, 0, y, .05))] }) },
};
