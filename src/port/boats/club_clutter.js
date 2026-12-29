import { mirror, rod, cyl, ball, box, lathe } from '../../kit.js';
import { mix, sheet, pipe } from './lines.js';
import { Boat, pad, hoop } from './boat.js';
import { hank, horseshoe, outboard, STEEL, BLACK, WHITE, set } from './club_gear.js';
import { ensign } from './outfit.js';

/** Things people leave on a boat in winter. Each gives a list of shapes for oddments(); `level` is that of the boat. */
export const taken = (b, make) => { const own = new Boat(b.level); own.lite = b.lite; make(own); return Object.values(own.parts).flat(); };
export const flag = (b, at, kind, o = {}) => taken(b, q => ensign(q, at, { kind, long: .6, staff: 1.1, lean: .28, cells: b.close ? undefined : [6, /spain/.test(kind) ? 4 : 3], ...o }));
export const ropes = (b, at, hex, o) => taken(b, q => hank(q, at, hex, o));
export const buoy = (b, at, turn, hex) => taken(b, q => horseshoe(q, at, turn, hex));

/** A small outboard for the dinghy, clamped to a white pad on the pushpit. */
export const spare = (b, [x, y, z], hex = 0x20242a) => taken(b, q => { q.add('gel', pad(.26, .34, .05, WHITE, x, y - .3, z, { soft: .015 })); outboard(q, [x, y, z + .05], .5, { hex, band: 0xb3242c }); });

/** A folded bicycle standing along the boat, its wheels one behind the other; about .8 m long. */
export function bicycle([x, y, z], hex = 0x2f7a4a, turn = 0) {
  const w = .2, parts = [];
  for (const [dx, dz] of [[-.05, -.24], [.07, .2]]) parts.push(set(hoop(w, .018, BLACK, 13, 4), { at: [dx, w, dz], rot: [0, Math.PI / 2, 0] }), set(hoop(w * .86, .008, 0xb9bec1, 10, 3), { at: [dx, w, dz], rot: [0, Math.PI / 2, 0] }), rod([dx - .03, w, dz], [dx + .03, w, dz], .02, 0x8a8f93, .02, 5), ...[0, 1, 2].map(i => rod([dx, w + Math.sin(i * 1.05) * w * .85, dz + Math.cos(i * 1.05) * w * .85], [dx, w - Math.sin(i * 1.05) * w * .85, dz - Math.cos(i * 1.05) * w * .85], .003, 0xb9bec1, .003, 3)));
  parts.push(rod([-.05, .26, -.24], [.03, .34, .2], .021, hex, .021, 6), rod([.07, w, .2], [.02, .52, .06], .017, hex, .017, 6), rod([-.05, w, -.24], [-.05, .52, -.12], .015, hex, .015, 6), rod([.02, .5, .06], [.02, .66, .05], .013, STEEL, .013, 5), pad(.13, .05, .24, BLACK, .02, .65, .06, { soft: .02 }), rod([-.13, .5, -.12], [.1, .22, -.1], .012, STEEL, .012, 5), rod([.1, .22, -.18], [.1, .22, .02], .014, BLACK, .014, 5), cyl(.055, .055, .01, 0x5a5f63, 10, .1, .22, .1, 0, 0, Math.PI / 2));
  return set(parts, { at: [x, y, z], rot: [0, turn, 0] });
}

/** A paddle board on its edge outside the stanchions or flat on deck: `edge` true stands it up. */
export function board([x, y, z], hex = 0x3aa6a0, { long = 3.1, edge = true } = {}) {
  const n = 12, half = u => .38 * Math.sin(Math.min(1, u * 1.9 + .1) * Math.PI / 2) * (u > .8 ? 1 - ((u - .8) / .2) ** 2 * .6 : 1), rows = [-.055, -.05, .05, .055].map((d, k) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [d, half(u) * (k % 3 ? 1 : .86), mix(-long / 2, long / 2, u)]; }));
  const side = s => sheet(rows.map(r => r.map(([a, c, l]) => [a, c * s, l])), WHITE, s > 0), flat = d => sheet([-1, 0, 1].map(s => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [d, half(u) * .87 * s, mix(-long / 2, long / 2, u)]; })), d > 0 ? hex : WHITE, d < 0), deck = sheet([-1, 1].map(s => Array.from({ length: 5 }, (_, i) => { const u = mix(.38, .9, i / 4); return [.059, half(u) * .7 * s, mix(-long / 2, long / 2, u)]; })), 0x3a4146);
  return set([side(1), side(-1), flat(.055), flat(-.055), deck], { at: [x, y, z], rot: edge ? [0, 0, .06] : [0, 0, Math.PI / 2] });
}

/** An inflatable tender upside down on the foredeck, 2.4 m long. */
export function upturned([x, y, z], hex = 0xb4b9bc) {
  const path = [[.5, .19, 1.2], [.52, .19, 0], [.44, .19, -.75], [.2, .19, -1.1], [0, .19, -1.18]], floor = [[.4, .3, 1.05], [.42, .3, 0], [.34, .28, -.7], [.03, .24, -.98]];
  return set([...mirror(pipe(path, u => u < .02 ? .1 : .18, hex, 8, true)), ball(.18, hex, 0, .19, -1.12), sheet([floor.map(([a, c, l]) => [-a, c, l]), floor.map(([, , l]) => [0, .4, l]), floor], 0x8f9599), sheet([floor.map(([a, c, l]) => [-a, c, l]), floor.map(([, , l]) => [0, .4, l]), floor], 0x8f9599, true), rod([0, .4, 1.05], [0, .34, -.8], .025, 0x7f858a, .015, 5), ...[-.5, .45].map(d => pipe([[-.72, 0, d], [-.52, .4, d], [0, .46, d], [.52, .4, d], [.72, 0, d]], .009, 0x2f5fa8, 4))], { at: [x, y, z] });
}

/** Two towels over the upper wire, from z along the rail by `wide` each. The path of the wire: [x, y, z] at both ends. */
export function towels(p, q, hexes = [0x2f7fb8, 0xe8e2d2]) {
  return hexes.flatMap((hex, i) => { const a = p.map((v, k) => mix(v, q[k], .08 + i * .46)), c = p.map((v, k) => mix(v, q[k], .44 + i * .46)), long = .5 + .12 * i, rows = [[-long, .035], [-long * .5, .028], [-.02, .012], [.012, 0], [-.02, -.012], [-long * .45, -.03], [-long * .8, -.034]].map(([dy, dx]) => [0, .33, .67, 1].map(u => a.map((v, k) => mix(v, c[k], u) + (k === 0 ? dx + .008 * Math.sin(u * 9 + i) : k === 1 ? dy : 0)))); return [sheet(rows, hex), sheet(rows, hex, true)]; });
}

/** A bucket with its rope, a deck brush and a boat hook lying along the coachroof. */
export function cleaning([x, y, z], hex = 0x2f5fa8, long = 1.9) {
  const pail = lathe([[0, .01], [.1, .01], [.135, .26], [.145, .27], [.128, .26], [.095, .03], [0, .03]], hex, 12, x, y, z);
  return [pail, pipe(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return [x + Math.cos(a) * .13, y + .26 - Math.sin(a) * .1, z + .03]; }), .005, 0xb9bec1, 3), rod([x + .2, y + .025, z - .1], [x + .2, y + .03, z - long], .013, 0xc9ccce, .013, 5), box(.05, .04, .06, 0x2b2e33, x + .2, y + .03, z - long - .03), pipe([[x + .2, y + .03, z - long - .05], [x + .2, y + .03, z - long - .15], [x + .15, y + .03, z - long - .13]], .008, 0x2b2e33, 4), rod([x + .27, y + .02, z], [x + .27, y + .16, z - 1.25], .012, 0xa87443, .012, 5), box(.28, .05, .06, 0xe8e4d6, x + .27, y + .03, z + .02)];
}

/** A hose in loops over a rail, and the shore power cable with its plug hanging beside it. */
export function hose(b, at, hex = 0x3f8f5a) { const [x, y, z] = at; return [...Array.from({ length: b.close ? 5 : 3 }, (_, i) => set(hoop(.17 + .008 * (i % 2), b.close ? .011 : .015, hex, b.close ? 20 : 10, 5), { at: [x + (i - 2) * .02, y - .16, z], rot: [.05 * i, Math.PI / 2, 0], scale: [1, 1.15, 1] })), cyl(.02, .02, .1, 0xd9a024, 7, x, y - .37, z + .08)]; }
export function cable(b, at, hex = 0xe0a82a) { const [x, y, z] = at; return [...Array.from({ length: b.close ? 6 : 3 }, (_, i) => set(hoop(.13 + .012 * (i % 3), b.close ? .009 : .013, hex, b.close ? 18 : 9, 5), { at: [x + (i - 2) * .017, y - .13, z], rot: [.07 * i, Math.PI / 2, 0], scale: [1, 1.25, 1] })), set([cyl(.032, .032, .09, 0x2f5fa8, 9), cyl(.038, .038, .02, 0x2f5fa8, 9, 0, .05)], { at: [x + .03, y - .36, z - .04], rot: [.2, 0, .1] })]; }

/** A barbecue of steel on the pushpit under its cover, or a pair of folded chairs, or a crate with bottles: small company for a stern. */
export const barbecue = ([x, y, z]) => [set(lathe([[0, -.13], [.17, -.1], [.2, 0], [.17, .1], [.05, .14], [0, .14]], 0xb9bec1, 14), { at: [x, y, z], scale: [1.25, 1, .8] }), rod([x, y - .1, z], [x, y - .42, z], .015, STEEL, .015, 5), box(.2, .015, .015, BLACK, x, y + .03, z + .18)];
export const crate = ([x, y, z], hex = 0xb3242c) => [...[[0, .02], [0, .13], [0, .24]].map(([, h]) => box(.42, .05, .3, hex, x, y + h + .025, z)), ...[-.2, .2].flatMap(a => [-.14, .14].map(c => box(.03, .28, .03, hex, x + a, y + .14, z + c))), ...[0, 1, 2, 3].map(i => cyl(.035, .04, .24, [0x2f5a3a, 0x7fa8b8][i % 2], 7, x - .13 + i * .085, y + .2, z + (i % 2 - .5) * .12))];

/** A flexible solar panel laid on canvas or roof. */
export const solar = ([x, y, z], w = .55, d = 1.1, tilt = 0) => [set([box(w, .012, d, 0xc9ccce), box(w - .04, .016, d - .04, 0x101826), ...[-.25, 0, .25].map(k => box(w - .05, .0175, .006, 0x46535f, 0, 0, d * k)), box(.006, .0175, d - .05, 0x46535f)], { at: [x, y, z], rot: [tilt, 0, 0] })];
