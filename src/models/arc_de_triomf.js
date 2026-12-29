// Arc de Triomf, Josep Vilaseca 1888, gate of the Universal Exhibition. Built with the masons' kit to the measures of the laser scan (ICGC, LiDAR Territorial, CC BY 4.0):
// parapet 24.08 m, tops of the crowns 27.9 m, eight turrets at x 8.58 and 12.2, z 4.42. Own frame: x along the arch (north-east), +z towards Ciutadella park, 0,0 in the middle.
import * as M from '../monument.js';
const A = 44.16 * Math.PI / 180, OX = 3.81, OZ = 6.47, CA = Math.cos(A), SA = Math.sin(A), PI = Math.PI, TAU = PI * 2;
const toMap = ([x, z]) => [+(x * CA + z * SA + OX).toFixed(2), +(-x * SA + z * CA + OZ).toFixed(2)];
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(toMap);
export const meta = {
  id: 'arc_de_triomf', name: 'Arc de Triomf',
  about: 'It marks no victory in war: it was the front gate of the 1888 world fair, and the stone frieze shows Barcelona greeting the nations.',
  kind: 'landmark',
  at: [41.3911, 2.1806],
  covers: [rect(-15.4, -6.2, 15.4, 6.2)],
  solid: [rect(-14.1, -6.3, -4.6, 6.3), rect(4.6, -6.3, 14.1, 6.3)],
};

export async function build(k, detail) {
  await M.figures(); const m = M.mason(meta.id, detail), { put, block, turned, moulding, plan, tint, hash } = { ...M, hash: k.hash }, near = m.near, far = m.far;
  const lamps = [[-9, .3, 11, 11], [9, .3, 11, 11], [-9, .3, -11, 11], [9, .3, -11, 11], [18, .3, 0, 10], [-18, .3, 0, 10], [0, 9, 0, 6], [0, 26, 0, 3]], flood = { color: 0xffcf96, power: .95, lamps };
  const BR = M.stone('brick', { color: 0xad664b, color2: 0x8c4e3a, flood, dirt: .35 }), ST = M.stone('limestone', { color: 0xcfb896, color2: 0xb09a7a, flood, dirt: .75 }), CE = M.stone('ceramic', { flood, course: .16, length: .16, dirt: .35 }), DK = 0xc9bdb8, LT = 0xfff2e6;
  const W = 12, D = 4.1, R = 4.75, SP = 10.15, both = f => { for (const s of [0, PI]) put(f(s ? 1 : 0), { rot: [0, s, 0] }); }, brick = [], stone = [], glaze = [];
  const at = (g, x, y, z, r = 0) => put(g, { at: [x, y, z], rot: [0, r, 0] }), ring = (list, s) => put(list, { rot: [0, s, 0] });

  // ---------- the body: two piers, the vault, the wall over it
  const hole = M.arch('round', R * 2, SP + R, { n: 40 }), H = 23.1, front = M.wall({ w: W * 2, h: H, d: D * 2, back: true, ends: true, fine: 1.7, openings: [{ kind: 'round', w: R * 2, h: SP + R, n: 40 }] }); brick.push(put(front, { at: [0, 0, D] }));
  // roof behind the parapet: a flat ridge across, as scanned
  brick.push(tint(M.surface([[-11, 2.7], [11, 2.7]].map((_, i) => Array.from({ length: 5 }, (_, j) => { const x = -11 + j * 5.5; return [x, 23.46 - Math.abs(x) * .083, i ? -2.7 : 2.7]; })), { crease: 5 }), 0xd8b8a4));
  const band = (y, h, out, prof = 'band', list = brick, c = 0xffffff) => { if (far && (h < .3 || prof === 'band' && y === 8.63)) return; if (far) prof = 'band'; // runs round each pier, or round everything above the vault
    if (y > SP + R) list.push(tint(moulding(prof, plan(W * 2, D * 2), { closed: true, y, out, h }), c)); else for (const s of [-1, 1]) { const w = W - R, P = plan(w, D * 2).map(([x, z]) => [x + s * (R + w / 2), z]); list.push(tint(moulding(prof, P, { closed: true, y, out, h }), c)); } };
  // plinth with its slope, the diamond band, the belt of glazed tiles, the bands above
  band(0, .5, .85, 'band', stone, 0xb8a896); band(.5, .55, .75); if (!far) band(1.05, .75, .62, [[0, 0], [.62, 0], [.2, .8], [0, .8]]);
  band(2.35, .16, .16); band(3.05, .18, .2, 'cavetto'); band(8.35, .28, .3, 'cavetto'); band(8.63, .8, .12); band(9.43, .32, .42, 'cavetto'); band(18.75, .22, .2, 'cavetto'); band(18.97, .36, .42, 'ovolo');
  // parapet: corbels, belt with stars, cornice
  brick.push(moulding([[0, 0], [.25, .12], [.25, 1.6], [.5, 1.7], [.5, 1.85], [-1.6, 1.85], [-1.6, .2]], plan(W * 2, D * 2), { closed: true, y: 22.23 })); stone.push(tint(moulding('band', plan(W * 2 + .8, D * 2 + .8), { closed: true, y: 24.02, out: .22, h: .07 }), 0xb9a48f));

  // ---------- both faces
  const frieze = (w, n, seed, sit) => { if (far) return [block(w, 2.3, .3)]; // the long reliefs: a slab with a modelled ground and people of stone in three rows of depth
    const g = [put(M.relief((u, v) => .25 + .6 * hash(Math.floor(u * n * 2.3) + seed, Math.floor(v * 3)) * (v > .72 ? .25 : 1), { w, h: 2.3, d: .09, back: .05, nx: Math.round(w * 4.5), ny: 11 }), {})]; if (far) return g; const poses = ['stand', 'offer', 'hold', 'point', 'pray', 'raise', 'staff'], kinds = ['woman', 'man', 'youth', 'woman', 'veiled', 'man'];
    for (let i = 0; i < n; i++) { const x = (i + .5) / n * (w - .3) - w / 2 + .15 + (hash(i, seed) - .5) * .12; if (sit && Math.abs(x) < .85) continue; const h = 1.72 + hash(i, seed + 1) * .22, side = sit ? -Math.sign(x) : 1; g.push(at(M.piece(put(M.figure(kinds[(i * 5 + seed) % 6], poses[Math.floor(hash(i, seed + 2) * 7)], { h, level: near ? 3 : 1, turn: side * (.5 + hash(i, seed + 3) * .8) }), { scale: [1, 1, .62] }), i + seed), x, .1 + (i % 3 === 1 ? .16 : 0), .22 + (i % 3 === 1 ? 0 : .12))); }
    return g; };
  both(b => {
    const B = [], S = [], C = [];
    // the stone arch: jamb of brick steps, a roll, 25 shields of the provinces, a toothed outer edge
    if (near) for (let i = 0; i < 3; i++) B.push(moulding('band', M.over(M.arch('round', R * 2 + .02 + i * .02, SP + R)), { on: 'wall', z: D - 2.2 + i * .75, out: -.12 - .05 * (2 - i), h: .5, n: 40 }));
    const inn = 5.12, out = 6.72, N = 25, P = (r, y = SP) => M.over(M.arch('round', r * 2, y + r, { n: 48 }), SP - 1e-3); S.push(moulding([[0, -.4], [0, .3], [.16, .42], [.32, .32], [.34, .2], [1.3, .2], [1.34, .36], [1.52, .4], [1.6, .28], [1.6, 0]], P(inn), { on: 'wall', z: D })); // hollow for the shields between two rolls
    if (!far) for (let i = 0; i < N; i++) { const a = PI - (i + .5) / N * PI, c = Math.cos(a), s = Math.sin(a), mid = i === 12, w = mid ? .82 : .5, h = mid ? 1.35 : .82, r = 5.55; S.push(M.piece(put(near ? M.shield(w, h, { d: .14, kind: ['pales', 'quarters', 'plain'][mid ? 1 : Math.floor(hash(i, 9 + b) * 3)], crown: mid }) : block(w, h, .12), { at: [c * r, SP + s * r, D + .2], rot: [0, 0, a - PI / 2] }), i + b * 50)); }
    if (near) for (let i = 0; i < 38; i++) { const a = PI - (i + .5) / 38 * PI, r = out - .02; S.push(put(near ? M.rosette(.21, { petals: 5, simple: 2 }) : block(.3, .3, .12), { at: [Math.cos(a) * r, SP + Math.sin(a) * r, D + .16], rot: [0, 0, a - PI / 2] })); }
    for (const s of [-1, 1]) { // feet of the arch on carved corbels; corner columns of round bricks with a capital
      S.push(at(M.corbel(1.7, .75, .42, { scroll: true }), s * 5.95, SP - .78, D)); if (near) S.push(at(M.figure('youth', 'pray', { h: 1.05, level: 3 }), s * 6.35, SP - 1.75, D + .3)); if (!far) { B.push(at(turned(near ? Array.from({ length: 29 }, (_, i) => [i % 2 ? .235 : .25, 1.1 + i * .2857]) : [[.24, 1.1], [.24, 9.1]], { n: 12, blocks: 0 }), s * (R + .08), 0, D + .02)); S.push(at(M.capital('crocket', { r: .22, h: .62, simple: true }), s * (R + .08), 9.05, D + .02)); } }
    // brick lozenges in the corners over the arch
    if (near) for (const s of [-1, 1]) for (const [x, y] of [[6.35, 17.6], [5.05, 18.15], [7.15, 16.55], [7.2, 18.2]]) { const q = .36; if (Math.hypot(x, y - SP) < 6.95) continue; const L = [[s * x - q, y], [s * x, y + q], [s * x + q, y], [s * x, y - q]]; B.push(moulding([[0, 0], [.1, 0], [.1, .09], [0, .09]], [...L].reverse(), { on: 'wall', closed: true, z: D }), at(put(block(.24, .24, .1), { rot: [0, 0, PI / 4] }), s * x, y - .17, D + .05)); }
    if (near) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (const t of [0, 1]) { const x = s * (4.6 + i * .33), y = 17.9 - (t ? i * .33 : 2.4 - i * .33) + .6; if (Math.hypot(x, y - SP) > 7.05 && y < 18.6 && y > 15.6 && Math.abs(x) < 7.8) B.push(at(put(block(.33, .08, .07), { rot: [0, 0, s * (t ? -1 : 1) * PI / 4] }), x, y, D + .035)); }
    // panels of the piers: courses standing out, diamonds below
    for (const s of [-1, 1]) for (const [x, w] of [[6.2, 2.7], [10.39, 1.5]]) { if (!far) for (let i = 0; i < 8; i++) B.push(at(tint(block(w, .3, .11), i % 2 ? DK : LT), s * x, 3.6 + i * .58, D + .055)); if (near) for (let i = 0, n = Math.round(w / .42); i < n; i++) { const X = s * x + (i - (n - 1) / 2) * .42, q = .17; B.push(moulding([[0, 0], [.055, 0], [.055, .09], [0, .09]], [[X - q, 2.78], [X, 2.78 + q], [X + q, 2.78], [X, 2.78 - q]].reverse(), { on: 'wall', closed: true, z: D })); } if (!far) belt(C, S, w, s * x, 9.03, D + .12); }
    // the great relief, on its shelf, under a row of brick corbels; belt of stars above
    S.push(...at(frieze(13.7, near ? 21 : 14, 11 + b * 40, true), 0, 19.42, D)); if (!far) { S.push(at(M.figure(b ? 'woman' : 'virgin', 'sit', { h: 1.95, level: 2 }), 0, 19.72, D + .62), at(M.corbel(1.7, .62, .85, { scroll: true }), 0, 19.05, D), at(block(1.9, .1, .95), 0, 19.66, D + .5)); B.push(at(M.corbels(14.4, { kind: 'corbel', w: .24, h: .5, d: .42, gap: .3 }), 0, 21.78, D), at(M.corbels(14.4, { kind: 'dentil', w: .16, h: .22, d: .3, gap: .18 }), 0, 18.6, D)); belt(C, S, 13.6, 0, 23.22, D + .26); } else S.push(at(block(1.7, 1.7, .5), 0, 19.6, D + .4));
    // the arms of the city, held by two winged figures
    S.push(at(block(3, .3, 1.35), 0, 23.98, D - .1), at(M.shield(1.15, 1.7, { d: .22, crown: near, kind: 'quarters' }), 0, 23.95, D + .35), at(block(1, 1.35, .5), 0, 24.1, D + .05)); if (!far) for (const s of [-1, 1]) S.push(at(M.figure('youth', 'offer', { h: 1.35, level: 3, turn: -s * .9, with: ['wings'] }), s * 1.02, 24.25, D + .1), at(M.volute(.36, .3, { side: s }), s * 1.25, 23.6, D + .5));
    B.forEach(g => ring(g, b * PI)); S.forEach(g => ring(g, b * PI)); C.forEach(g => ring(g, b * PI)); brick.push(B); stone.push(S); glaze.push(C); return [];
  });
  /** a belt of square glazed tiles, each with a round flower or star, in stone frames */
  function belt(C, S, w, x, y, z) { const n = Math.max(1, Math.round(w / .62)), c = w / n; for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * c; C.push(at(tint(block(.5, .5, .05), i % 2 ? 0x45513f : 0x4b2c22), X, y - .25, z + .02)); if (near) C.push(tint(put(M.rosette(.2, { petals: 5 }), { at: [X, y, z + .035], scale: [1, 1, .5] }), 0xd9c48c)); } }

  // ---------- the narrow ends: a relief, sunk panels and lozenges
  for (const s of [-1, 1]) { const B = [], S = [...at(frieze(5.4, near ? 8 : 5, 70 + s, false), 0, 19.42, W)]; if (!far) { for (let i = 0; i < 8; i++) B.push(at(tint(block(5.2, .3, .11), i % 2 ? DK : LT), 0, 3.6 + i * .58, W + .055)); B.push(at(M.corbels(5.8, { kind: 'corbel', w: .24, h: .5, d: .42, gap: .3 }), 0, 21.78, W)); const C = []; belt(C, S, 5.4, 0, 9.03, W + .12); belt(C, S, 5.4, 0, 23.22, W + .26); C.forEach(g => ring(g, s * PI / 2)); glaze.push(C); }
    if (near) for (let r = 0; r < 6; r++) for (let c = 0; c < 4 - r % 2; c++) { const x = (c - (3 - r % 2) / 2) * 1.2, y = 11.4 + r * 1.15, q = .44; B.push(moulding([[0, 0], [.08, 0], [.08, .08], [0, .08]], [[x - q, y], [x, y + q], [x + q, y], [x, y - q]].reverse(), { on: 'wall', closed: true, z: W }), at(put(block(.2, .2, .09), { rot: [0, 0, PI / 4] }), x, y - .14, W + .04)); } B.forEach(g => ring(g, s * PI / 2)); S.forEach(g => ring(g, s * PI / 2)); brick.push(B); stone.push(S); }

  // ---------- eight turrets: octagonal shafts with rolls, heads on stepped corbels, ribbed domes, crowns
  const oct = (p, o = {}) => turned(p, { n: 8, flat: true, blocks: 1, ...o }), r = .9, k8 = 1 / Math.cos(PI / 8); let nth = 0;
  for (const sx of [-1, 1]) for (const x of [8.58, 12.2]) for (const sz of [-1, 1]) {
    const B = [], S = [], C = [], id = nth++;
    S.push(tint(oct([[1.95, 0], [1.95, .5], [1.86, .52]]), 0xb8a896)); B.push(oct([[1.84, .5], [1.8, 1.02], [1.22, 1.95], [1.14, 2.3], [1.3, 2.36], [1.3, 2.52], [1.16, 2.55], [1.16, 3.02], [1.32, 3.08], [1.32, 3.24], [1.02, 3.42], [r, 3.5], [r, 8.1], [1.16, 8.42], [1.24, 8.62], [1.12, 8.66], [1.12, 9.42], [1.3, 9.5], [1.3, 9.76], [1.02, 9.92], [r, 10.05], [r, 14.4], [r, 18.3], [1.08, 18.6], [1.32, 18.92], [1.36, 19.35], [1.02, 19.5], [1.0, 21.4], [1.05, 21.5]]));
    if (!near) { B.length = 0; B.push(oct([[1.84, .5], [1.8, 1.02], [1.2, 2], [1.3, 2.5], [1.3, 3.2], [r, 3.5], [r, 8.2], [1.24, 8.6], [1.3, 9.7], [r, 10], [r, 18.4], [1.36, 19.2], [1.02, 19.5], [1.05, 21.5]])); } const steps = [[1.05, 21.5]]; for (let i = 0; i < 5; i++) steps.push([1.12 + i * .1, 21.6 + i * .24], [1.2 + i * .1, 21.62 + i * .24]); B.push(oct(!near ? [[1.05, 21.5], [1.6, 22.8]] : [...steps, [1.6, 22.85]]), oct([[1.6, 22.85], [1.52, 22.92], [1.52, 23.56], [1.66, 23.62], [1.7, 23.86], [1.6, 24.08], [1.2, 24.1]]));
    if (!far) for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, c = r * k8 - .02, X = Math.sin(a) * c, Z = Math.cos(a) * c; if (near) for (const [y0, y1] of [[3.45, 8.2], [10, 18.5]]) B.push(at(tint(turned([[.13, y0], [.13, y1]], { n: near ? 8 : 4, blocks: 1 }), LT), X, 0, Z)); if (near) { const b = i * PI / 4; C.push(ring([tint(at(block(.42, .42, .05), 0, 8.82, 1.13), i % 2 ? 0x45513f : 0x4b2c22), tint(put(M.rosette(.17, { petals: 3, simple: 2 }), { at: [0, 9.03, 1.16], scale: [1, 1, .5] }), 0xd9c48c)], b)); for (const e of [-1, 1]) C.push(ring([tint(put(M.rosette(.17, { petals: 5, simple: 2 }), { at: [e * .3, 23.24, 1.54], scale: [1, 1, .4] }), 0xdcc894), tint(at(block(.44, .44, .05), e * .3, 23.02, 1.53), 0x4a2a20)], b)); B.push(ring(at(M.corbel(.26, 1.15, .52, { simple: true }), 0, 21.65, 1.02), a)); } }
    // dome: radii and heights from the scan; green tiles between ribs of brick; the crown with its eight balls
    C.push(tint(turned(far ? [[1.5, 24.1], [1.36, 25], [1, 26], [.5, 26.5]] : [[1.42, 24.1], [1.38, 24.5], [1.3, 25], [1.14, 25.6], [.86, 26.1], [.5, 26.45], [.4, 26.5]], { n: near ? 24 : 10, blocks: 1 }), 0x7d7a55)); B.push(oct([[1.62, 24.08], [1.62, 24.3], [1.44, 24.42]]));
    if (!far) for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, L = [[1.46, 24.15], [1.44, 24.6], [1.36, 25.05], [1.2, 25.6], [.92, 26.1], [.55, 26.45]].map(([q, y]) => [Math.sin(a) * q, y, Math.cos(a) * q]); B.push(M.rod(L, .19, { n: near ? 6 : 3, blocks: 0, caps: false })); if (near) B.push(put(block(.3, .34, .3), { at: [Math.sin(a) * 1.5, 24.1, Math.cos(a) * 1.5], rot: [0, a, 0] })); }
    B.push(turned([[.62, 26.3], [.6, 26.55], [.42, 26.62], [.4, 26.95], [.62, 27.05], [.66, 27.2], [.55, 27.3], [0, 27.25]], { n: far ? 6 : 16, blocks: 0 })); const CR = 0xffc9a8; if (far) B.push(turned([[.5, 27.1], [.84, 27.74], [.9, 27.88], [.4, 27.2]], { n: 10 })); else for (let i = 0, n = near ? 10 : 5; i < n; i++) { const a = i / n * TAU, X = Math.sin(a), Z = Math.cos(a); B.push(tint(M.rod([[X * .56, 27.15, Z * .56], [X * .84, 27.74, Z * .84]], .05, { n: far ? 3 : 5, blocks: 0 }), CR)); if (!far) B.push(tint(at(turned([[0, -.11], [.09, -.06], [.11, 0], [.09, .06], [0, .11]], { n: near ? 8 : 5 }), X * .86, 27.79, Z * .86), CR)); }
    // the twelve Fames: one on each turret looking out, a second on the four corners looking along
    const fame = (a, i) => { const [kind, pose, extra] = [['fame', 'blow', []], ['victory', 'raise', []], ['angel', 'offer', ['wreath']], ['fame', 'blow', []], ['victory', 'raise', ['wreath']], ['fame', 'offer', []]][i % 6]; S.push(ring([at(turned([[.05, 0], [.3, .2], [.44, .5], [.46, .62], [0, .62]], { n: 14 }), 0, 18.95, 1.28), at(M.figure(kind, pose, { h: 2.05, level: 3, with: extra, lean: .06 }), 0, 19.55, 1.32)], a)); }; if (far) S.push(ring(at(tint(M.figure('woman', 'stand', { h: 2.2 }), 0xffffff), 0, 19.5, 1.3), sz > 0 ? 0 : PI)); else { fame(sz > 0 ? 0 : PI, id); if (x > 10) fame(sx * PI / 2, id + 3); }
    for (const L of [B, S, C]) put(L.flat(9), { at: [sx * x, 0, sz * 4.42] }); brick.push(B); stone.push(S); glaze.push(C);
  }
  // the vault: bands of render between brick ribs
  if (near) for (let i = -1; i <= 1; i++) brick.push(put(moulding('band', M.over(M.arch('round', R * 2 - .3, SP + R - .15, { n: 40 })), { on: 'wall', out: .16, h: .55 }), { at: [0, 0, i * 2.4 - .27] }));
  m.add(BR, brick).add(ST, stone).add(CE, glaze); return m.done({ at: [OX, 0, OZ], rot: A });
}
