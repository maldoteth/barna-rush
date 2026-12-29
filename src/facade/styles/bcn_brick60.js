// Block of flats in bare red-brown brick, 1955 to 1980: the most ordinary house of the city outside the old town. Terraces from end to end, awnings all in one colour, more or less.
import * as B from '../blocks60.js';
export const meta = { id: 'bcn_brick60', name: 'Brick block of flats', years: [1955, 1980], districts: ['sagrada', 'fortpienc', 'eixample_esquerra', 'santantoni', 'sants', 'hostafrancs', 'poblesec', 'poblenou', 'glories', 'gracia'], chimneys: false, sample: { w: [13, 11, 16, 14, 12], h: [27, 25, 29, 26, 24], d: 20, mat: 'red', use: ['shop', 'house', 'shop', 'shop', 'house'], district: 'sagrada', year: 1967 } };
const OUT = { pedralbes: .45, sarria: .5, santgervasi: .5, lescorts: .6, vallvidrera: .5, noubarris: .8, besos: .65, carmel: .8, horta: .75, zonafranca: .7, santandreu: .8, sagrera: .7, guinardo: .8, diagonalmar: .6 }; // there bcn_garden70 and bcn_estate say it better
export function fits(p) {
  if (p.H < 11 || p.H > 40 || p.mat === 'glass' || p.mat === 'stone' || p.use === 'theatre') return 0; const y = p.year ? (p.year >= 1955 && p.year <= 1982 ? 1 : p.year > 1948 && p.year < 1990 ? .5 : 0) : p.era === 'postwar' ? .9 : .12;
  return y * (p.mat === 'red' ? 1 : .42) * (p.corner ? .95 : 1) * (['gotic', 'born', 'passeig'].includes(p.district) ? .6 : OUT[p.district] ?? 1);
}
const own = (f, h) => { const p = f.plot; return { wall: p.read && p.mat !== 'red' ? (p.mat === 'concrete' ? 'concrete' : 'stucco') : 'red', color: p.color ?? h.pick(p, 'brick', [0x9c5a3e, 0x8d5139, 0xa3664a, 0x7f4836, 0x98604a, 0x8a5a44]), slab: h.pick(p, 'slab', [0xcfc7b6, 0xbdb5a4, 0xd9d3c4, 0xa9a294, 0x8f5540]), tint: h.pick(p, 'tint', [0xcfc9ba, 0x55665f, 0x8a6a45, 0x9aa5a2, 0x3f4a47, 0xb9a27c]) }; };
export const layout = (f, h) => B.layout(f, h, own(f, h)), dress = (f, h) => B.dress(f, h, own(f, h));
