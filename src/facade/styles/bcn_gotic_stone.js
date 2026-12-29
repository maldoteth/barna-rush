// Medieval stone house and its later sisters, 1300 to 1750: bare ashlar of Montjuic stone, few openings and those not in line, a round portal with voussoirs as long as an arm, windows with thin columns,
// a gallery of small arches under wide wooden eaves. Carrer del Bisbe, Montcada, Lledo, Banys Nous.
import { eaves } from './bcn_gotic_house.js';
export const meta = { id: 'bcn_gotic_stone', name: 'Medieval stone house', years: [1300, 1750], districts: ['gotic', 'born'], chimneys: false, tiles: true, sample: { w: [9.5, 7.2, 12, 6.2, 10.4], h: [13.5, 14.8, 15.6, 12.2, 17], d: 13, mat: 'stone', use: ['house', 'house', 'house', 'shop', 'house'], district: 'gotic', street: 'Carrer del Bisbe' } };
const STONE = [0xa8937a, 0x9a8870, 0x8d7c66, 0xb09b7d, 0x93846f];

// streets where most fronts are still bare stone, whatever year the land register gives
const OLD = /^(carrer|pla[cç]a|baixada|passatge) (del |de la |de l'|dels |de les |de )?(bisbe|montcada|lled[oó]|palma de sant just|comtes|pietat|parad[ií]s|sant sever|santa ll[uú]cia|sant felip neri|santa eul[aà]lia|sant domènec del call|marlet|dagueria|sant just|sant iu|rei|santa clara|freneria|segovia|arc de sant ramon del call|sotstinent navarro|correu vell|regomir)$/i;

export function fits(p) {
  if (p.mat === 'glass' || p.mat === 'concrete' || p.H < 6.5 || p.H > 24 || p.W > 30) return 0; const here = p.district === 'gotic' ? 1 : p.district === 'born' ? .85 : p.district === 'raval' ? .4 : 0, stone = p.mat === 'stone'; if (here && OLD.test(p.street || '') && (!(p.year > 0) || p.year <= 1880)) return stone ? 1 : .85;
  return here * (p.year > 0 ? (p.year <= 1700 ? (stone ? 1 : .75) : p.year <= 1780 ? (stone ? .8 : .3) : stone ? .3 : 0) : stone ? .6 : .06) * (p.W < 4.5 ? .5 : 1);
}
export function roof(p, h) { return h.chance(p, 'eaves', .74) ? { kind: 'pitched', rise: 1.7 } : 'parapet'; }

export function layout(f, h) {
  const p = f.plot, W = f.W, color = p.color ?? h.tone(h.pick(p, 'stone', STONE), h.range(p, 'fade', .9, 1.08)), par = p.roof === 'pitched' ? .3 : .9, gallery = f.H > 10.5 && W > 4 && h.chance(p, 'gallery', .62), hs = h.storeys(f.H - par, { ground: h.range(p, 'ground', 4.3, 5.2), first: 4.4, upper: 3.4, attic: gallery ? 2.3 : 0, max: 6 }), last = hs.length - 1, noble = h.pick(p, 'noble', ['columns', 'columns', 'cross', 'plain']), lights = W > 8 && h.chance(p, 'three', .4) ? 3 : 2;
  const floors = hs.map((H, i) => { // windows stand where the rooms wanted them: each floor has its own margin and its own spacing
    if (i === last && gallery && H < 3) { const x0 = .5, n = Math.max(2, Math.round((W - 1) / 1.15)); return { h: H, n, x0, sills: false, band: .14, win: { w: .72, h: Math.min(1.35, H - .75), sill: .5, arch: 1, cols: 1, rows: 1, fw: .03, depth: .5 } }; }
    const n = W < 2.6 ? 0 : Math.max(1, Math.round(W / (i === 1 ? 4 : 3.7) - h.rnd(p, 'n' + i) * .5)), free = W - n * 2.5, x0 = Math.max(.25, free * h.range(p, 'x0' + i, .15, .7)), bw = Math.max(1.9, (W - x0 - Math.max(.25, free * .12)) / Math.max(1, n)), big = i === 1;
    return { h: H, n, x0: Math.min(x0, W - n * bw), bw, sills: true, band: 0, win: big && noble === 'columns' ? { w: .62 * lights, h: Math.min(2.2, H - 1.4), sill: 1.05, cols: 1, rows: 1, lights, fw: .04, depth: .42 } : big ? { w: 1.3, h: Math.min(2.2, H - 1.3), sill: .95, cols: 2, rows: noble === 'cross' ? 2 : 3, lights: noble === 'cross' ? 2 : 1, fw: .06, depth: .42 } : { w: h.range(p, 'uw', .75, 1), h: Math.min(1.45, H - 1.4), sill: .95, cols: 2, rows: 2, fw: .06, depth: .38 } }; });
  const g = floors[0], k = W < 3 ? 1 : W < 6.6 ? 2 : W < 11 ? 3 : Math.round(W / 3.7); Object.assign(g, { n: k, x0: 0, bw: W / k, band: 0, sills: false, win: { w: .62, h: .72, sill: 2.3, cols: 1, rows: 1, fw: .05, depth: .42 } });
  if (f.main) { const w = Math.min(2.2, W / k - .9), top = Math.min(3.5, hs[0] - 1.1); g.doors = [k === 3 && h.chance(p, 'mid', .6) ? 1 : h.chance(p, 'side', .5) ? 0 : k - 1]; if (k > 2 && p.use === 'shop') g.doors.push((g.doors[0] + 1) % k); g.door = { w: Math.max(1, w), h: top, fan: 0, arch: 1, sill: .13, color: h.pick(p, 'door', [0x3d2c20, 0x4a3626, 0x2f2620]), kind: 'boarded', depth: .5 }; }
  return { wall: 'stone', color, trim: h.tone(color, 1.1), frame: 0x3a2c22, dirt: h.range(p, 'dirt', .75, 1), floors };
}

export function dress(f, h) {
  const p = f.plot, L = f.L, F = L.floors, W = f.W, g = F[0], one = F[1], last = F.at(-1), noble = h.pick(p, 'noble', ['columns', 'columns', 'cross', 'plain']), pale = h.tone(L.color, 1.12);
  if (p.roof === 'pitched') eaves(f, h, .85); else { f.band('small', f.H - 1, { far: true }); f.band('coping', f.H - .13, { far: true }); if (h.chance(p, 'spouts', .6)) for (let x = 1.2; x < W - .6; x += 3.6) f.put('spout', x, f.H - .75, { far: true }); }
  if (one && h.chance(p, 'ledge', .6)) f.band('string', one.y + (one.win?.sill ?? 1) - .2, { far: true, size: .8 }); if (last.band) f.band('string', last.y, { far: true, size: .9 });
  if (f.main) for (const o of f.open(0)) if (o.door) f.put('bcnv_arch', o.x, o.y, { far: true, trimColor: pale, o: { w: o.w, h: o.h, arch: 1, t: Math.min(.85, g.h - o.h - .25, (g.bw - o.w) / 2 + .1), blocks: 1, d: .035 } }); else f.put('bars', o.x, o.y, { o: { w: o.w, h: o.h } });
  f.each((o, q) => {
    if (q === last && q.band) { f.put('bcnv_arch', o.x, o.y, { trimColor: pale, o: { w: o.w, h: o.h, arch: 1, t: .15, blocks: 0, d: .03 } }); return; }
    if (q.i === 1 && noble === 'columns') { f.put('coronella', o.x, o.y, { far: true, trimColor: pale, o: { w: o.w, h: o.h, n: q.win.lights } }); return; }
    if (q.i === 1) { f.put('architrave', o.x, o.y, { trimColor: pale, o: { w: o.w, h: o.h, t: .18, d: .07 } }); f.put('hood', o.x, o.y + o.h + .2, { far: true, trimColor: pale, o: { w: o.w + .6, d: .18, kind: 'flat', brackets: 0 } }); f.put('sill', o.x, o.y, { trimColor: pale, o: { w: o.w + .45, h: .14, d: .16 } }); return; }
    f.put('bcnv_arch', o.x, o.y, { trimColor: pale, o: { w: o.w, h: o.h, arch: 0, t: .4, blocks: 0, d: .025 } }); f.put('sill', o.x, o.y, { trimColor: pale, o: { w: o.w + .3 } }); if (f.chance(60 + o.i + o.floor * 9, .3)) f.put('bars', o.x, o.y, { o: { w: o.w, h: o.h } });
  }, { from: 1 });
  if (f.H > 9) f.put('bcnv_putlogs', W / 2, g.h * .8, { o: { w: Math.round(W - .6), h: Math.round(f.H - g.h * .8 - 1.4), k: p.seed % 4 } }); if (h.chance(p, 'lamp', .55) && f.main) f.put('bcnv_lamp', W * (p.seed & 1 ? .07 : .93), Math.max(3.5, g.h - .8), { far: true, stay: true }); if (one && h.chance(p, 'wires', .45)) f.put('bcnv_cables', W / 2, one.y - .1, { o: { len: Math.round(W - .2), n: 2, k: p.seed % 4, drop: 0 } }); if (h.chance(p, 'crest', .2) && f.main && one) f.put('cartouche', W / 2, one.y + .1, { trimColor: pale, o: { w: .7, h: .85 } });
}
const lancet = (w, h, s) => { const a = w / 2, y = h - w * .95, P = [[-a, s], [a, s]]; for (let i = 0; i <= 5; i++) { const t = i / 5; P.push([a * Math.cos(t * 1.2) - a * .36 * t, y + w * .95 * Math.sin(t * 1.5708)]); } for (let i = 4; i >= 0; i--) { const t = i / 5; P.push([-(a * Math.cos(t * 1.2) - a * .36 * t), y + w * .95 * Math.sin(t * 1.5708)]); } return P; };
export const parts = {
  /** Window with thin columns: a stone slab with a pointed head cut for each light, carried by shafts with capitals. */
  coronella: { meta: { size: { w: 1.24, h: 2, n: 2 } }, build: (k, d, { w, h, n }) => {
    const c = w / n, low = h * .62, C = 0xffffff, slab = k.put(k.plate([[-w / 2 - .14, low], [w / 2 + .14, low], [w / 2 + .14, h + .2], [-w / 2 - .14, h + .2]], .07, C, Array.from({ length: n }, (_, i) => { const x = (i + .5 - n / 2) * c; return d ? [[x - c * .4, low + .01], [x + c * .4, low + .01], [x + c * .4, h - c * .5], [x, h - .02], [x - c * .4, h - c * .5]] : lancet(c * .84, h - low - .03, .01).map(([u, v]) => [u + x, v + low]); })), { at: [0, 0, .035] }), o = [slab];
    for (const s of [-1, 1]) o.push(k.box(.14, low, .07, 0xf2f2f2, s * (w / 2 + .07), low / 2, .035)); o.push(k.box(w + .5, .13, .15, C, 0, -.06, .075)); for (let i = 1; i < n; i++) { const x = (i - n / 2) * c; o.push(k.cyl(.042, .042, low - .1, C, d ? 4 : 7, x, low / 2, .04)); if (!d) o.push(k.cyl(.085, .045, .15, C, 6, x, low - .06, .045), k.cyl(.05, .08, .1, C, 6, x, .06, .045)); }
    if (!d) o.push(k.box(w + .5, .07, .13, 0xf4f4f4, 0, h + .23, .06), k.box(.07, .3, .13, 0xf4f4f4, -w / 2 - .22, h + .09, .06), k.box(.07, .3, .13, 0xf4f4f4, w / 2 + .22, h + .09, .06)); return { trim: o }; } },
  bars: { meta: { size: { w: .7, h: .8 } }, build: (k, d, { w, h }) => ({ iron: [...Array.from({ length: Math.max(2, Math.round(w / .16)) }, (_, i, n = Math.max(2, Math.round(w / .16))) => k.bar([((i + .5) / n - .5) * w, -.03, .03], [((i + .5) / n - .5) * w, h + .03, .03], .011, 0x22201e, 3)), ...[.3, .7].map(t => k.box(w + .08, .025, .012, 0x22201e, 0, h * t, .035))] }) },
  spout: { meta: {}, build: (k, d) => ({ trim: [k.box(.17, .16, .7, 0xc9c6c0, 0, 0, .35, .12), ...(d ? [] : [k.box(.09, .06, .3, 0x4a463f, 0, .07, .56, .12)])] }) },
};
