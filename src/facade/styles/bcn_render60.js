// The same block of flats of 1950 to 1980 in smooth render or in small mosaic tile: cream, grey, pale green.
import * as B from '../blocks60.js';
export const meta = { id: 'bcn_render60', name: 'Rendered block of flats', years: [1950, 1980], districts: ['eixample_esquerra', 'sagrada', 'fortpienc', 'santantoni', 'raval', 'barceloneta', 'sants', 'hostafrancs', 'poblesec', 'gracia'], chimneys: false, sample: { w: [13, 11, 15, 14, 9], h: [25, 22, 27, 24, 19], d: 20, mat: 'stucco', use: ['shop', 'shop', 'house', 'shop', 'house'], district: 'eixample_esquerra', year: 1964 } };
const OUT = { pedralbes: .45, sarria: .5, santgervasi: .5, lescorts: .6, vallvidrera: .5, noubarris: .8, besos: .65, carmel: .8, horta: .75, zonafranca: .7, santandreu: .8, sagrera: .7, guinardo: .8, diagonalmar: .6 }; // there bcn_garden70 and bcn_estate say it better
export function fits(p) {
  if (p.H < 9 || p.H > 40 || p.mat === 'glass' || p.mat === 'red' || p.use === 'theatre') return 0; const y = p.year ? (p.year >= 1945 && p.year <= 1982 ? 1 : p.year > 1938 && p.year < 1992 ? .45 : 0) : p.era === 'postwar' ? .9 : .12;
  return y * (p.mat === 'stucco' || p.mat === 'concrete' ? 1 : .6) * (p.corner ? .95 : 1) * (OUT[p.district] ?? 1);
}
const own = (f, h) => { const p = f.plot, tile = h.chance(p, 'mosaic', .3); return { wall: p.read?.photo ? { red: 'red', stone: 'smooth', concrete: 'concrete' }[p.mat] ?? 'stucco' : tile ? 'tile' : 'stucco', color: p.color ?? h.pick(p, 'wall', tile ? [0xcfc9b8, 0xa9b0a4, 0xb9b2a0, 0x9fa9ab, 0xc2b08e] : [0xd9cfb6, 0xcfc5ae, 0xc9c5b9, 0xb9b5a9, 0xd2bd94, 0xc4a78c]), slab: h.pick(p, 'slab', [0xe0dacb, 0xcfc8b8, 0xb5ae9f, 0xd6cdb6]), tint: h.pick(p, 'tint', [0x8c6452, 0xb9c0b8, 0x6c7570, 0x86705a, 0xcfc9ba, 0x5f6f6a]) }; };
export const layout = (f, h) => B.layout(f, h, own(f, h)), dress = (f, h) => B.dress(f, h, own(f, h));
