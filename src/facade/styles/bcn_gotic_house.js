// House of the old town, 1700 to 1890: narrow and tall, stained stucco in ochre, salmon or grey, small balconies one above the other that get smaller towards the top,
// a ground floor of bare Montjuic stone with an arch or a stone frame. Barri Gotic, Sant Pere, La Ribera. Each house for itself, no two alike.
// balconies() and crown() also dress bcn_raval, bcn_rambla and bcn_barceloneta.
import { ground, foot, blindOf } from '../ground.js';
export const meta = { id: 'bcn_gotic_house', name: 'Old-town house with small balconies', years: [1700, 1890], districts: ['gotic', 'born', 'raval'], chimneys: false, tiles: true, sample: { w: [5.2, 7.2, 4.4, 6.1, 7.8], h: [16.5, 18.6, 15.2, 17.8, 14.2], d: 12, mat: 'stucco', use: ['shop', 'house', 'shop', 'house', 'shop'], district: 'gotic', street: 'Carrer de la Princesa' } };
const WALL = [0xa89067, 0xa08a66, 0xb09c78, 0xa08270, 0x967566, 0xa88f7e, 0x8f8a80, 0x868a7b, 0x988e7e, 0xb0a68d, 0xa2967f, 0x87614f, 0x978976], STONE = [0x8f7b62, 0x7d6d59, 0xa08d72, 0x86725a], BLIND = [0x3f5a47, 0x5b4030, 0x4d6152, 0x6a4a35, 0x7d785f, 0x6b7b70, 0x39483f], FLAG = [0x7a3c3a, 0xa38a50, 0xc6c2b6, 0x4a6075, 0x565565, 0xc6c2b6];

export function fits(p) {
  if (p.mat === 'glass' || p.mat === 'concrete' || p.H < 7.5 || p.H > 25 || p.W > 17) return 0; const here = meta.districts.includes(p.district); if (!here && p.year > 1890) return 0;
  const age = p.year > 0 ? (p.year < 1700 ? .6 : p.year <= 1890 ? 1 : p.year <= 1920 ? .5 : .05) : .8; return age * (here ? (p.district === 'raval' ? .7 : 1) : { barceloneta: .3, gracia: .4, sants: .3, hostafrancs: .3, poblesec: .25, poblenou: .3 }[p.district] ?? .1) * (p.W > 12 ? .7 : 1) * (p.mat === 'stone' ? .7 : 1);
}
export function roof(p, h) { return p.H < 19 && h.chance(p, 'eaves', .28) ? { kind: 'pitched', rise: 1.5 } : 'parapet'; }

export function layout(f, h) {
  const p = f.plot, W = f.W, n = W < 2.3 ? 0 : Math.max(1, Math.round(W / h.range(p, 'bay', 2.25, 3.1))), par = p.roof === 'pitched' ? .25 : h.range(p, 'par', .85, 1.25);
  const hs = h.storeys(f.H - par, { ground: h.range(p, 'ground', 3.7, 4.5), first: 3.6, upper: 3, attic: h.chance(p, 'attic', .6) ? 2.45 : 0, max: 7 }), last = hs.length - 1, stone = h.pick(p, 'stone', STONE), color = p.color ?? h.tone(h.pick(p, 'wall', WALL), h.range(p, 'fade', .86, 1.12)), ww = h.range(p, 'ww', .92, 1.1), attic = last > 2 && h.chance(p, 'small', .6), frame = h.chance(p, 'frames', .6);
  const floors = hs.map((H, i) => { const low = i === last && attic; return { h: H, n, win: { w: low ? .82 : ww, h: low ? Math.min(1.25, H - 1.1) : Math.min(i === 1 ? 2.65 : 2.4 - .12 * i, H - .5), sill: low ? .85 : .07, cols: 2, rows: low ? 2 : 4, fw: .07, depth: .3 }, trimW: low ? 0 : frame ? .16 : 0, sills: low, band: i && h.chance(p, 'strings', .45) ? .14 : 0 }; });
  floors[0] = ground(f, h, hs[0], { stone, mat: h.chance(p, 'rough', .6) ? 'stone' : undefined });
  return { wall: h.pick(p, 'coat', ['stucco', 'concrete', 'smooth', 'concrete']), color, trim: h.mix(stone, 0xb5a78c, h.range(p, 'pale', .1, .7)), frame: h.pick(p, 'frame', [0x4a3425, 0x5d4330, 0x3c4f41, 0xa9a290, 0x8f8a7c, 0x33281f]), dirt: h.range(p, 'dirt', .7, 1), floors };
}

/** Balconies from floor `from` up, with what hangs on them. o: kind, slab, through (one long balcony on the first floor), shutters, blind, alike (no odd blinds), bare (the style puts up its own on the first floor), and how often: wash, flags, plants, ac */
export function balconies(f, h, o) {
  const p = f.plot, F = f.L.floors, one = F[1], bal = p.read?.photo ? p.read.bal : '', roll = (q, key) => h.hash(p.seed + q.i * 37 + q.floor * 101, key), W = f.W, soot = h.tone(f.L.trim, .88); if (!one) return;
  if (bal) o = { ...o, through: /c1?\b/.test(bal) && W < 9 }; if (o.through && one.n > 1) f.put('bcnv_balcony_small', W / 2, one.y + .06, { far: true, trimColor: soot, o: { w: W - .7, d: o.deep ?? .5, kind: o.kind, slab: 'stone', brackets: Math.max(2, one.n + 1) } });
  f.each((q, fl) => {
    if (q.y - fl.y > .4) { f.put('sill', q.x, q.y, { o: { w: q.w + .2 } }); if (roll(q, 3) < .35) f.put('bcnv_blind', q.x, q.y, { color: o.blind, o: { w: q.w, h: q.h, kind: 'roll', drop: .7 } }); return; }
    const up = fl.i - 1, own = !(o.through && up === 0), d = own ? Math.max(.26, (o.d ?? .44) - .05 * up) : .5, bw = Math.min(fl.bw - .16, q.w + Math.max(.3, (o.wide ?? .62) - .1 * up)), r = roll(q, 5), kind = o.shutters ? (r < .55 ? 'shut' : r < .85 && fl.bw > q.w * 2 + .3 ? 'open' : '') : r < .22 ? 'over' : r < .8 ? 'roll' : ''; if (fl.trimW) f.put('bcnv_arch', q.x, q.y, { o: { w: q.w, h: q.h, arch: 0, t: fl.trimW * 1.75, d: .04, blocks: 0 } });
    if (own && !(o.bare && up === 0)) f.put('bcnv_balcony_small', q.x, fl.y + .06, { far: true, trimColor: soot, o: { w: bw, d, h: .96, kind: o.kind, slab: o.slab, brackets: o.slab !== 'tile' && up < (o.scrolls ?? 1) ? 2 : 0, gap: [.14, .16, .19, .24][Math.min(up, 3)] } });
    if (kind) f.put('bcnv_blind', q.x, q.y, { color: o.alike || roll(q, 6) < .8 ? o.blind : h.pick(p, 'odd' + (q.i + q.floor) % 3, BLIND), far: true, o: { w: q.w, h: q.h, kind, drop: r < .4 ? .9 : r < .6 ? .55 : .2, reach: d } });
    const v = roll(q, 7), y = fl.y + 1; let t = o.wash ?? .12; if (v < t) f.put('bcnv_laundry', q.x, y - .06, { z: d - .02, stay: true, o: { w: Math.min(1.5, bw), k: Math.floor(roll(q, 8) * 12) } }); else if (v < (t += o.flags ?? .05)) f.put('bcnv_laundry', q.x, y, { z: d + (o.kind === 'belly' ? .05 : -.02), color: h.pick(p, 'flag' + q.i, FLAG), o: { kind: 'banner', w: .9, h: 1, k: 1 } }); else if (v < (t += o.plants ?? .18)) f.put('potplant', q.x + (roll(q, 9) < .5 ? -1 : 1) * (bw / 2 - .22), fl.y + .07, { z: d * .55, stay: true, o: { k: Math.floor(roll(q, 10) * 9) } });
    if (roll(q, 11) < (o.ac ?? .05) && q.i < fl.n - 1 && fl.bw - bw > .85) f.put('bcnv_ac', q.x + fl.bw / 2, fl.y + .45, { z: .01 });
  }, { from: 1 });
}
/** Wooden eaves in pieces of one size, since a long one takes too long to build. */
export function eaves(f, h, d) { if (!f.main && f.rank > 8) return; const n = Math.max(1, Math.ceil(f.W / 3.6)); for (let i = 0; i < n; i++) f.put('bcnv_eaves', (i + .5) * f.W / n, f.H - .02, { far: true, o: { len: f.W / n, d, wood: f.plot.seed % 3 } }); }
/** Top of the wall: eaves, or a cornice under a parapet. */
export function crown(f, h, kinds) {
  if (f.plot.roof === 'pitched') { eaves(f, h, .62); return; } f.band(h.pick(f.plot, 'crown', kinds), f.H - Math.max(.6, f.L.parapet) - .05, { far: true, size: h.range(f.plot, 'crownS', .75, 1.1) }); f.band('coping', f.H - .13, { far: true });
}
/** Mended and fallen render, only on the blank wall between two windows. n: how many places */
export function patches(f, h, n) { const p = f.plot, F = f.L.floors; for (let i = 0; i < n; i++) { const q = F[1 + Math.floor(h.rnd(p, 'pf' + i) * (F.length - 1))]; if (!q?.n || q.i === 0) continue; const gap = q.bw - (q.win?.w ?? 1) - .5; if (gap < .5 || q.n < 2) continue; const x = q.x0 + (1 + Math.floor(h.rnd(p, 'px' + i) * (q.n - 1))) * q.bw; f.put('bcnv_patch', h.clamp(x, gap / 2, f.W - gap / 2), q.y + q.h * h.range(p, 'py' + i, .3, .75), { wallColor: h.tone(f.L.color, h.range(p, 'pt' + i, .86, 1.07)), o: { w: Math.min(1.5, gap * .75), h: .5 + .5 * h.rnd(p, 'ph' + i), k: (p.seed + i) % 5, kind: h.chance(p, 'bare' + i, .2) ? 'bare' : 'mend' } }); } }

export function dress(f, h) {
  const p = f.plot, F = f.L.floors, W = f.W, one = F[1]; crown(f, h, ['small', 'cornice', 'small', 'string']); if (one && h.chance(p, 'ledge', .7)) f.band('plat', one.y - .1, { far: true, size: .7 }); for (const q of F.slice(1)) if (q.band) f.band('fillet', q.y + .04, { size: 1.6 });
  balconies(f, h, { blind: blindOf(p, h, BLIND), shutters: h.chance(p, 'louvre', .4), kind: h.pick(p, 'iron', ['plain', 'plain', 'knop', 'belly']), slab: h.chance(p, 'tiled', .3) ? 'tile' : 'stone', through: W < 9 && h.chance(p, 'through', .3) }); foot(f, h);
  if (one && h.chance(p, 'wires', .75)) f.put('bcnv_cables', W / 2, one.y - .32, { o: { len: Math.round(W - .2), n: 2 + p.seed % 3, k: p.seed % 4, drop: h.chance(p, 'drop', .5) ? 4 : 0 } }); if (one && f.main && h.chance(p, 'lamp', .3)) f.put('bcnv_lamp', W * (p.seed & 1 ? .08 : .92), Math.max(3.5, one.y - .15), { far: true, stay: true }); if (h.chance(p, 'patch', .6)) patches(f, h, 2);
}
