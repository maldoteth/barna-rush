// The two towers at the gate of the 1929 fair, by Ramon Reventós, after the campanile of Saint Mark in Venice: brick shafts with three tall sunk arches on every side, on a
// base of artificial stone, a bell stage with columns, a steep pyramid. Measured from the laser scan of the ICGC (LiDAR Territorial 2021 to 2023,
// CC BY 4.0): base to 4.3 m, shaft to 32 m, cornice at 33.4 m, eaves at 40.2 m, tip at 46.7 m.
import * as M from '../monument.js';
const AT = [[-14.65, 7.5], [14.65, -7.5]], RY = -.4736, HALF = 4.7; // for the map; the shafts stand at TRUE, from the scan
const TRUE = [[-15.05, 7.56], [14.23, -7.42]];
const sq = (a, c) => [[-a, -a], [a, -a], [a, a], [-a, a]].map(([x, z]) => [+(c[0] + x * Math.cos(RY) + z * Math.sin(RY)).toFixed(2), +(c[1] - x * Math.sin(RY) + z * Math.cos(RY)).toFixed(2)]);
export const meta = {
  id: 'torres_venecianes', name: 'Torres Venecianes',
  about: 'These two copies of the bell tower of Saint Mark in Venice were the gate to the International Exposition of 1929.',
  kind: 'landmark', at: [41.37404, 2.14980], covers: AT.map(c => sq(HALF + .8, c)), solid: AT.map(c => sq(HALF + .25, c)),
};
export async function build(k, detail) {
  const m = M.mason(meta.id, detail), lamps = [[-3.4, .4, 6.4, 22], [3.4, .4, 6.4, 22], [6.4, .4, 0, 22], [-6.4, .4, 0, 22], [0, .4, -6.4, 22], [0, 35.4, 0, 9]], flood = { color: 0xffc48a, power: 1.1, lamps };
  const brick = M.stone('brick', { color: 0x9a5540, color2: 0x7c4334, mortar: 0xa8917a, vary: .3, flood }), stone = M.stone('limestone', { color: 0xcdbb98, color2: 0xb19c78, course: .55, length: 1.1, dirt: .8, flood }), roof = M.stone('bronze', { color: 0x6b4a39, color2: 0x5f7f70, rough: .62, flood }), iron = M.stone('iron', { flood: false }), PI = Math.PI;
  const four = f => Array.from({ length: 4 }, (_, i) => M.put([f(i)].flat(6).filter(Boolean), { rot: [0, i * PI / 2, 0] })).flat(), tower = (id) => {
    const out = new Map([[brick, []], [stone, []], [roof, []], [iron, []]]), add = (mat, ...g) => out.get(mat).push(...g.flat(9).filter(Boolean));
    // base: big blocks with a plinth and a coping
    add(stone, M.prism(M.plan(10, 10), -1.5, 4.05, { blocks: 1 }), M.moulding('plinth', M.plan(10, 10), { closed: true, y: .0, out: .32, h: .55 }), M.moulding('cornice', M.plan(10, 10), { closed: true, y: 3.7, out: .5, h: .62 }), M.block(9.9, .3, 9.9).translate(0, 4.1, 0));
    add(stone, four(() => m.far ? null : [M.put(M.slab([[-1.5, 0], [1.5, 0], [1.5, 1.7], [-1.5, 1.7]], .1, { bevel: .03 }), { at: [0, 1.3, 5.08] })]));
    // shaft: core, then on every side five strips that leave four sunk panels, joined by small round arches near the top; tapering a little
    const h0 = 4.4, h1 = 31.2, w0 = 4.72, w1 = 4.52, H = h1 - h0; add(brick, M.fine(M.prism(M.plan(2 * (w0 - .74), 2 * (w0 - .74)), h0, h1 + .6, { blocks: 1 }), m.near ? 1.6 : 9));
    const cx = [-2.85, 0, 2.85], sink = [6.4, 12.4, 18.8, 25.6];
    add(brick, four(() => { const g = [], lean = Math.atan2(w0 - w1, H); if (m.far) { for (const x of [-4.05, -1.42, 1.42, 4.05]) g.push(M.block(Math.abs(x) > 2 ? 1 : 1.2, H, .42).translate(x, 0, -.21)); g.push(M.block(9.1, 1.6, .42).translate(0, H - 1.6, -.21)); }
      else { const outer = cx.map(x => ({ kind: 'round', x, y: .45, w: 1.72, h: H - 1.15, reveal: .3 })), inner = cx.map(x => ({ kind: 'round', x, y: .45, w: 1.02, h: H - 1.55, reveal: .34 })); g.push(M.wall({ w: w1 * 2 + .1, h: H, d: .3, openings: outer, ends: false }), M.put(M.wall({ w: w1 * 2 - .5, h: H, d: .34, openings: inner, ends: false }), { at: [0, 0, -.3] })); for (const x of cx) g.push(M.put(M.voussoirs({ kind: 'round', w: 1.72, h: 1.2, n: 13, t: .26, proud: .05 }), { at: [x, H - 1.9, 0] }), M.put(M.voussoirs({ kind: 'round', w: 1.02, h: .8, n: 9, t: .24, proud: .04 }), { at: [x, H - 1.9, -.3] })); }
      return M.put(g, { at: [0, h0, w0 - (w0 - w1) / 2], rot: [-lean, 0, 0] }); }));
    add(iron, four(() => cx.map(x => sink.map((y, j) => M.block(.26, 1.7, .06).translate(x, y, w0 - .3 - (w0 - w1) * (y - h0) / H - .34)))));
    // the great cavetto below the bell stage, then its floor and balcony
    add(stone, M.prism(M.plan(9.2, 9.2), 30.9, 35.5), M.moulding('string', M.plan(9.1, 9.1), { closed: true, y: 30.85, out: .22, h: .4 }), M.moulding('cavetto', M.plan(9.2, 9.2), { closed: true, y: 31.4, out: 1.45, h: 1.75 }), M.moulding('cornice', M.plan(10.6, 10.6), { closed: true, y: 32.95, out: .75, h: .5 }), M.prism(M.plan(10.7, 10.7), 32.9, 33.42)); if (!m.far) add(stone, four(() => M.row(21, [.45, 0, 0], () => M.block(.22, .28, .24, { bevel: 0 }).translate(0, 32.62, 5.3))));
    add(stone, M.prism(M.plan(9.9, 9.9), 33.3, 35.1, { blocks: 1 }), M.moulding('string', M.plan(9.9, 9.9), { closed: true, y: 34.95, out: .2, h: .35 })); if (!m.far) add(stone, four(() => [-3.4, -1.7, 0, 1.7, 3.4].map(x => M.put(M.slab([[-.65, 0], [.65, 0], [.65, 1], [-.65, 1]], .07, { bevel: .03 }), { at: [x, 33.75, 5.0] }))));
    // bell stage: solid corner piers and between them eight tall columns on every side; light falls through
    add(stone, four(() => { const g = [M.block(1.5, 4.6, 1.5).translate(3.9, 35.1, 3.9), M.block(6.6, .3, .8).translate(0, 35.15, 4.2), M.block(6.6, .5, .8).translate(0, 38.95, 4.2)]; for (let i = 0; i < 8; i++) { const x = (i - 3.5) * .84; g.push(m.far ? M.block(.3, 3.5, .3).translate(x, 35.45, 4.2) : M.put([M.turned([[.26, 0], [.26, .1], [.2, .2], [.18, .28], [.155, 2.85], [.19, 2.9], [.17, 2.95], [.24, 3.2], [.27, 3.32]], { n: 10 }), M.block(.52, .14, .52).translate(0, 3.32, 0), M.around(4, .19, () => M.block(.12, .2, .07).translate(0, 3.0, 0))], { at: [x, 35.42, 4.2] })); } return g; }));
    add(stone, M.prism(M.plan(9.2, 9.2), 39.4, 40), M.moulding('cornice', M.plan(9.3, 9.3), { closed: true, y: 39.3, out: .98, h: .92 }), M.prism(M.plan(11.1, 11.1), 40.12, 40.24)); if (!m.far) add(stone, four(() => M.row(13, [.72, 0, 0], () => M.block(.26, .26, .5, { bevel: 0 }).translate(0, 39.5, 4.85))));
    // the pyramid: courses of glazed tile, ribs on the edges, a small ball
    const a = 5.25; add(roof, four(() => { const s = [[-a, 40.24, a], [a, 40.24, a], [0, 46.5, 0]], g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(s.flat(), 3)); g.setAttribute('uv', new k.THREE.Float32BufferAttribute([-a, 0, a, 0, 0, 8.2], 2)); g.computeVertexNormals(); return M.fine(M.own(g, { blocks: 1, tint: 0xffffff }), m.near ? 1.4 : 9); })); if (!m.far) add(roof, [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => M.rod([[x * a, 40.3, z * a], [0, 46.55, 0]], .11, { n: 6 })), four(() => [-3, -1.5, 0, 1.5, 3].flatMap(x => M.rod([[x, 40.3, a], [x * .02, 46.4 - Math.abs(x) * 1.19 + .02, Math.max(.02, Math.abs(x)) ]].map((p, i) => i ? [x, 40.24 + 6.26 * (1 - Math.abs(x) / a), Math.abs(x) + .03] : [x, 40.27, a + .03]), .045, { n: 4 })))); add(stone, M.turned([[.3, 46.2], [.22, 46.45], [.28, 46.6], [.03, 46.95]], { n: 10 }));
    return out; };
  TRUE.forEach((c, i) => { for (const [mat, g] of tower(i)) m.add(mat, M.put(g, { at: [c[0], i ? .15 : 0, c[1]], rot: [0, RY, 0] })); });
  return m.done();
}
