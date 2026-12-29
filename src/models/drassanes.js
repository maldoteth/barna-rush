// Drassanes Reials: the royal shipyard, stone arches under a field of tiled gables, begun in the 13th century and rebuilt from 1590.
// Measured from the laser scan of 2021-23 (ICGC, LiDAR Territorial, CC BY 4.0): every ridge, valley and step of the roofs.
// Own frame: the gable ends towards the Columbus column; x to the right for somebody who stands before them, z out of the front, 0,0 under the great gable.
import { mason } from './santa_maria_del_mar.js';
const CX = 50.9, CZ = 37.3, TURN = 66.3 * Math.PI / 180;
const PLOT = [[-103.3, 22.3], [-86.1, 30], [-81.5, 18.9], [-75.8, 21.5], [-71, 23.7], [16.4, 62.6], [35.9, 71.4], [65.9, 3.3], [46.5, -9.7], [61.8, -44], [4.1, -69.8], [-6.7, -47], [2.9, -29.1], [4.7, -33.4], [-57.9, -61.1], [-65.8, -69.5], [-101.7, 10.3]];

export const meta = {
  id: 'drassanes', name: 'Drassanes Reials',
  about: 'The flagship that led the Christian fleet at Lepanto in 1571 was built here; a full-size copy still fills one of the naves.',
  kind: 'landmark',
  at: [41.37532, 2.17608],
  covers: [PLOT],
  solid: [PLOT],
};

export function build(k, detail) {
  const far = detail > 0, m = mason(k, detail), { THREE, box, plate, put, paint, prism } = k, PI = Math.PI, { arch, ring, shift, sweep, course, cornice, belt } = m;
  const S0 = 0xa99a80, S1 = 0xb7a88d, S2 = 0x94866f, CLAY = 0x8f6d54, STEEL = 0x34393a, WOOD = 0x5a4130, IRON = 0x1b1c1d, B0 = -1;
  const B = m.site('dras', { ledges: [7.4, 9.2], cells: .42, most: 6, stone: { course: .36, block: .68, joint: .012, tone: .2, hue: .75, soot: 1.4, foot: 1.3 }, light: '.1 + .3 * exp(-y * .13)' });
  const { add, hall, face } = B, two = f => { for (const s of [-1, 1]) f(s); };
  /**
   * The end wall of a nave with its big arch. fill: 'glass' behind steel bars, 'slats' of timber with a door in them, 'wall' for an arch that was walled up and has a small window.
   * x middle, w width, z place, ry which way it looks, v height of the valley, r of the ridge, a and h of the arch
   */
  const end = (x, w, z, ry, v, r, a, h, fill, up = .35) => {
    const rise = a * .5, top = r + up, side = v + up, hole = arch(a, h, rise, far ? 5 : 14, .02), at = [x, 0, z], q = Math.atan2(r - v, w / 2), L = Math.hypot(w / 2, r - v);
    add('stone', m.panel([[-w / 2, B0], [w / 2, B0], [w / 2, side], [0, top], [-w / 2, side]], .95, S0, fill === 'wall' && far ? [] : [hole]).translate(0, 0, -.475), at, ry); if (up) two(s => add('stone', put(box(L + .1, .2, 1.25, S1), { at: [s * w / 4, (side + top) / 2 + .08, -.47], rot: [0, 0, -s * q] }), at, ry));
    // long wedge stones round the arch
    const n = Math.round(a * 1.9), sp = h - rise; if (!far) for (let i = 0; i < n; i++) { const t0 = i / n * PI, t1 = (i + .94) / n * PI, R = a / 2, o = (t, d) => [Math.cos(t) * (R + d), sp + Math.sin(t) * (R + d)]; add('stone', plate([o(t0, .02), o(t0, .62), o(t1, .62), o(t1, .02)], .16, i % 2 ? S1 : S0).translate(0, 0, .04), at, ry); } two(s => add('stone', box(.62, .34, 1.1, S1, s * (a / 2 + .06), sp - .1, -.42), at, ry));
    const pane = (d, slot, hex) => add(slot, m.flat(arch(a, h, rise, far ? 5 : 14, .02), hex, -d), at, ry);
    if (fill === 'wall') { add('stone', plate(arch(a + .1, h, rise, far ? 5 : 14, 0), .3, S2, [arch(1.3, 2.2, .65, 6).map(([X, y]) => [X, y + 2.6])]).translate(0, 0, -.6), at, ry); add('window', box(1.4, 2.3, .06, 0x20262c, 0, 3.75, -.72), at, ry); return; }
    if (fill === 'glass') { pane(.62, 'window', 0x252d30); const b = far ? 0 : Math.round(a / 1.45); for (let i = 1; i < b; i++) { const X = (i / b - .5) * a, H = sp + Math.sqrt(Math.max(0, (a / 2) ** 2 - X * X)); add('paint', box(.09, H, .16, STEEL, X, H / 2, -.54), at, ry); } for (let y = 2.6; y < h - .4 && !far; y += 1.55) { const W = y < sp ? a : 2 * Math.sqrt(Math.max(0, (a / 2) ** 2 - (y - sp) ** 2)); add('paint', box(W, y < 3 ? .2 : .07, .16, STEEL, 0, y, -.54), at, ry); } if (!far) add('paint', [box(2.3, .12, .2, STEEL, 0, 2.55, -.5), ...[-1.1, 0, 1.1].map(X => box(.1, 2.5, .2, STEEL, X, 1.25, -.5))], at, ry); }
    else { pane(.66, 'timber', 0x33261c); const b = far ? 0 : Math.floor(a / .24); for (let i = 0; i < b; i++) { const X = (i + .5) / b * a - a / 2, H = sp + Math.sqrt(Math.max(0, (a / 2) ** 2 - X * X)); add('timber', box(.13, H - .04, .09, WOOD, X, H / 2, -.56), at, ry); } if (!far) add('timber', [1.4, 3.1, 4.8].filter(y => y < sp + 1).map(y => box(a * .98, .18, .12, 0x4a3527, 0, y, -.5)), at, ry); } };
  /** pier in the valley between two naves, with a sloping top and a lead spout */
  const pier = (x, z, ry, h, d = 1.5, w = 1.25) => { add('stone', [box(w, h - .9 - B0, d, S0, 0, (h - .9 + B0) / 2, d / 2), box(w * 1.12, 1.4, d * 1.16, S0, 0, -.1, d * .55), box(w, 1.1, d * .5, S0, 0, h - .6, d * .22), put(box(w * 1.1, .2, Math.hypot(d, .9) + .15, S1), { at: [0, h - .42, d * .5], rot: [Math.atan2(.9, d), 0, 0] })], [x, 0, z], ry); if (!far) add('stone', [box(.42, .3, 1.1, S2, 0, h + .16, .5), box(.2, .1, 1.12, 0x3a342b, 0, h + .29, .5)], [x, 0, z], ry); };
  const roof = (x0, x1, z0, z1, v, r, foot = v - .5) => hall([x0, z1, x1, z0], foot, v, r, 'z', S0, CLAY, { skip: 'left right', over: 0, thick: .4 });

  // ---------- the main hall: three naves, the great one, three naves; the first twelve metres lie two metres lower
  const E = [-37, -27.3, -18.3, -9.25, 9.25, 18.35, 27.3, 36.9], V = [[0, -12, 7.75, 10.05], [-12, -62.5, 9.9, 12], [-62.5, -117.5, 9.25, 11.2]], fills = ['slats', 'glass', 'glass', null, 'glass', 'slats', 'glass'];
  for (let i = 0; i < 7; i++) { const [a, b] = [E[i], E[i + 1]], x = (a + b) / 2, w = b - a; if (i === 3) { roof(a, b, -.4, -117.5, 9.6, 14.15); end(x, w, -117.5, PI, 9.6, 14.15, 10, 9.2, 'wall'); continue; }
    V.forEach(([z0, z1, v, r], j) => { if (i === 6 && j === 2) return; roof(a, b, j ? z0 : z0 - .4, z1, v, r, j === 1 ? 7 : v - .5); if (j === 1) for (const s of [-1, 1]) add('window', far ? [] : box(.9, .7, .1, 0x252d30, x + s * 1.4, 10.6, -11.7)); }); end(x, w, 0, 0, 7.75, 10.05, 6.7, 6.9, fills[i], .2); if (i < 6) end(x, w, -117.5, PI, 9.25, 11.2, 6.6, 7.2, 'wall'); }
  for (const x of [-36.4, ...E.slice(1, 7), 36.3]) { pier(x, 0, 0, 7.5); if (x < 27) pier(x, -117.5, PI, 7.6, 1.2); }
  // the great gable: shoulders, a raking parapet, two pinnacles and a cross
  end(0, 18.5, .35, 0, 9.4, 12.4, 10.9, 10.1, 'glass', 0); add('stone', [plate([[-9.35, 9.2], [9.35, 9.2], [9.35, 12.45], [7.1, 12.65], [.7, 15.45], [.7, 15.9], [-.7, 15.9], [-.7, 15.45], [-7.1, 12.65], [-9.35, 12.45]], .95, S0, [arch(10.9, 10.1, 5.45, 14, 0).map(([x, y]) => [x, Math.max(y, 9.21)]).filter((p, i, a) => !i || p[1] > 9.21 || a[i - 1][1] > 9.21)]).translate(0, 0, -.1), box(1.7, .16, 1.2, S1, 0, 15.95, -.1), m.urn(1.2, S1).translate(0, 16, -.1)]); add('paint', [k.rod([0, 17, -.1], [0, 18.4, -.1], .04, IRON, .03, 5), box(.7, .06, .06, IRON, 0, 17.9, -.1)]);
  two(s => { const q = Math.atan2(2.8, 6.4); add('stone', [put(box(7.1, .2, 1.2, S1), { at: [s * 3.9, 14.12, -.1], rot: [0, 0, -s * q] }), box(2.5, .2, 1.2, S1, s * 8.2, 12.6, -.1), box(.8, 1, .8, S1, s * 8.2, 13.1, -.1), m.urn(1.5, S1).translate(s * 8.2, 13.6, -.1)]); });
  // coat of arms with crown over the great arch
  if (!far) add('stone', [plate([[-.65, .8], [-.65, -.1], [0, -.85], [.65, -.1], [.65, .8]], .2, S1, [], .04).translate(0, 12.1, .42), ...[-.3, 0, .3].map(x => box(.12, .95, .08, S2, x, 12.1, .56)), k.cyl(.55, .42, .3, S1, 10, 0, 13.15, .42), ...Array.from({ length: 16 }, (_, i) => m.leaf(.2, S1, Math.sin(i * PI / 8) * 1.02, 12.15 + Math.cos(i * PI / 8) * 1.12, .42))]);

  // ---------- naves behind the yard, and the wide one along the garden
  const E3 = [-37, -27.4, -18.6, -9.6, -.6, 8.4, 17.6, 27.4]; for (let i = 0; i < 7; i++) { const [a, b] = [E3[i], E3[i + 1]]; roof(a, b, -122.6, -150, 9.45, 11.25); end((a + b) / 2, b - a, -122.6, 0, 9.45, 11.25, 6.4, 7.1, i % 3 === 1 ? 'slats' : 'glass'); end((a + b) / 2, b - a, -150, PI, 9.45, 11.25, 6.4, 7.1, 'wall'); if (i) { pier(a, -122.6, 0, 7.6, 1.1); pier(a, -150, PI, 7.6); } }
  roof(27.4, 46.4, -65, -150, 9.4, 11.5); end(36.9, 19, -150, PI, 9.4, 11.5, 7, 7, 'wall'); end(36.9, 19, -65, 0, 9.4, 11.5, 7, 7, 'wall'); add('stone', walls2([[27.4, -122.6], [27.4, -117.5]], 9.3)); hall([-49.8, -149.5, -37.2, -129], B0, 14.6, 17.2, 'z', 0xb4a484, CLAY, { slot: 'smooth', ops: { left: rows(20.5), back: rows(12.6), front: rows(12.6) } }); hall([-46, -129, -37.2, -112], B0, 8.6, 10, 'z', S0, CLAY, { skip: 'back', ops: { left: rows(17, [4.4]), front: rows(8.8, [4.4]) } });

  // ---------- the three taller halls towards the avenue
  const T = [41.3, 53.8, 66.6, 78.9]; for (let i = 0; i < 3; i++) { const [a, b] = [T[i], T[i + 1]], x = (a + b) / 2, z1 = i ? -87 : -62.5; roof(a, b, -25.5, z1, 9.75, 13.95); end(x, b - a, -25.5, 0, 9.75, 13.95, 8.2, 8.7, i === 1 ? 'slats' : 'glass'); end(x, b - a, z1, PI, 9.75, 13.95, 8.2, 8.7, i ? 'glass' : 'wall'); }
  for (const x of [42, 53.8, 66.6, 78.2]) { pier(x, -25.5, 0, 8.6, 3.4, .8); if (x > 50) pier(x, -87, PI, 8.6, 3, .8); } B.face([53.8, -87], [53.8, -62.5], B0, 9.9, S0);
  add('tiles', prism([[36.7, -25.5], [41.5, -25.5], [41.5, -62.5], [36.7, -62.5]], 9.7, 9.95, CLAY)); B.face([36.9, -25.5], [41.3, -25.5], B0, 9.8, S0, [{ x: 0, y: 5, w: 1.3, h: 2.2, plain: true, rise: .01, hex: S1 }]); B.slab([36.9, 8, -12], [36.9, 8, -5], [41.4, 5.3, -5], [41.4, 5.3, -25.5], CLAY); B.slab([36.9, 8, -25.5], [36.9, 8, -12], [41.4, 5.3, -25.5], [41.4, 5.2, -25.6], CLAY); B.face([41.3, -5], [41.3, -25.5], B0, 5.2, S0, rows(20.5, [2])); B.face([36.9, -5], [41.3, -5], B0, 5.2, S0);

  // skylights along the great nave and one of the low ones, copper on the ridges, pale ribs across the tiles
  { const strip = (x, xr, v, r, z0, z1, a, b) => { const t = Math.atan2(r - v, Math.abs(xr - x)), s = Math.sign(x - xr), n = far ? 1 : Math.round((z0 - z1) / 3.4), L = Math.abs(xr - x) / Math.cos(t); for (let i = 0; i < n; i++) { const f = (a + b) / 2, z = z0 + (z1 - z0) * (i + .5) / n; add('window', put(box(L * (b - a), .1, (z0 - z1) / n - .3, 0x9fb0b2), { at: [xr + (x - xr) * f, r + (v - r) * f + .07, z], rot: [0, 0, -s * t] })); if (!far) add('paint', put(box(L * (b - a) + .16, .14, .12, 0xb9bdb8), { at: [xr + (x - xr) * f, r + (v - r) * f + .07, z - 1.65], rot: [0, 0, -s * t] })); } };
    strip(9.25, 0, 9.6, 14.15, -26, -112, .62, .84); strip(-9.25, 0, 9.6, 14.15, -26, -112, .62, .84); strip(27.3, 22.8, 9.9, 12, -30, -60, .3, .75);
    const ridge = (x, y, z0, z1) => add('paint', put(box(.34, .34, z0 - z1, 0x6f9c80), { at: [x, y + .06, (z0 + z1) / 2], rot: [0, 0, PI / 4] })); T.slice(0, 3).forEach((a, i) => ridge((a + T[i + 1]) / 2, 13.95, -26.4, i ? -86.2 : -61.8)); ridge(36.9, 11.5, -76, -149);
    const rib = (x0, x1, v, r, z) => { const xm = (x0 + x1) / 2, t = Math.atan2(r - v, (x1 - x0) / 2), L = (x1 - x0) / 2 / Math.cos(t); two(s => add('smooth', put(box(L, .1, .3, 0xb9ad98), { at: [xm + s * (x1 - x0) / 4, (v + r) / 2 + .05, z], rot: [0, 0, -s * t] }))); }; if (!far) { for (let i = 0; i < 3; i++) for (let z = -35; z > (i ? -86 : -62); z -= 10.2) rib(T[i], T[i + 1], 9.75, 13.95, z); for (let i = 0; i < 7; i++) { if (i === 3) continue; for (let z = -22; z > -61; z -= 9.6) rib(E[i], E[i + 1], 9.9, 12, z); } }
    // the old wall between the halls with its battlements, and the square tower
    const merlon = (a, b, y) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 1.5), ry = Math.atan2(-(b[1] - a[1]) / L, (b[0] - a[0]) / L); for (let i = 0; i < n; i++) { const f = (i + .5) / n; add('stone', [box(.85, .7, .6, S0, a[0] + (b[0] - a[0]) * f, y + .35, a[1] + (b[1] - a[1]) * f), box(.42, .35, .6, S0, a[0] + (b[0] - a[0]) * f, y + .85, a[1] + (b[1] - a[1]) * f)].map(g => { const x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; return put(put(g, { at: [-x, 0, -z] }), { at: [x, 0, z], rot: [0, ry, 0] }); })); } };
    add('stone', [box(14, 15.6, .9, S0, 34, 6.8, -68.3)]); merlon([27.2, -68.3], [40.8, -68.3], 14.6); B.face([40.6, -70.2], [46.2, -70.2], B0, 14.4, S0, [{ x: 0, y: 9, w: .9, h: 1.6, rise: .01, plain: true, hex: S1 }]); B.face([46.2, -70.2], [46.2, -76], B0, 14.4, S0, [{ x: 0, y: 9, w: .9, h: 1.6, rise: .01, plain: true, hex: S1 }]); B.face([46.2, -76], [40.6, -76], B0, 14.4, S0); B.face([40.6, -76], [40.6, -70.2], B0, 14.4, S0); add('smooth', box(5.4, .2, 5.6, S2, 43.4, 13.5, -73.1)); merlon([40.7, -70.5], [46.1, -70.5], 14.4); merlon([45.9, -70.4], [45.9, -75.8], 14.4); merlon([46.1, -75.7], [40.7, -75.7], 14.4); merlon([40.9, -75.8], [40.9, -70.4], 14.4); }

  // ---------- the long outer walls with their buttresses and small deep windows
  const side = (a, b, h, gap, ops = [2.2]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / gap), f = face(a, b, B0, h, S0, far ? [] : Array.from({ length: n }, (_, i) => ({ x: ((i + .5) / n - .5) * L, y: h * .52, w: .95, h: 1.7, rise: .475, lights: 1, foils: 0, orders: 1, hood: .12, hex: S1 }))); for (let i = 1; i < n; i++) { const t = (i / n - .5) * L; pier(f.spot(t)[0], f.spot(t)[2], f.ry, h - .9, 1.25, 1.15); } add('stone', belt([a, b], cornice(.26, .26), S1, h - .3, false)); };
  side([-37, -12], [-37, 0], 7.7, 6); side([-37, -62.5], [-37, -12], 9.85, 7.2); side([-37, -112], [-37, -62.5], 9.2, 7); side([36.9, 0], [36.9, -5], 7.7, 9); side([78.9, -25.5], [78.9, -87], 9.7, 7.7); side([46.4, -87.5], [46.4, -150], 9.35, 7.8); side([27.4, -65], [27.4, -62.5], 9.3, 9);
  two(s => add('stone', box(.5, 3.2, 117, S0, s * 9.05, 8.05, -59))); // side walls of the great nave, seen above the lower roofs
  add('smooth', box(64, .1, 5, 0x8a8172, -5, .02, -120)); for (let i = 1; i < 7; i++) add('stone', [box(.8, 8.6, 5.2, S0, E[i] > 27 ? 27 : E[i], 4.2, -120.05)].slice(0, i % 2)); // arches across the yard, every second one still stands
  for (const x of far ? [] : [-27.3, -9.25, 9.25, 27.3, 53.8, 66.6]) { const l = m.lantern(IRON), z = x > 40 ? -21.9 : 1.6; add('paint', l.iron, [x, 4.6, z]); add('glow', l.glow, [x, 4.6, z]); }
  return { parts: {}, joints: { halls: { at: [CX, 0, CZ], rot: [0, TURN, 0], ...B.done() } } };
  function rows(L, ys = [2, 5.6, 9.6]) { const n = Math.floor((L - 1) / 3.4); return far ? [] : Array.from({ length: n }, (_, i) => ys.map(y => ({ x: (i - (n - 1) / 2) * L / n, y, w: 1.1, h: 1.8, rise: .01, plain: true, hex: S1 }))).flat(); }
  function walls2(L, h) { return m.walls(L, B0, h, S0, false); }
}
