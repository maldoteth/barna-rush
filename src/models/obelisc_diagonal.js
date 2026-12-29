// The obelisk of the Cinc d'Oros (Adolf Florensa and Joaquim Vilaseca), begun as the monument to the president Francesc Pi i Margall, 1936. As it stands today:
// his portrait and the figure of the Republic by Josep Viladomat are gone. Place and heights from the laser scan of the city (ICGC, LiDAR Territorial, CC BY 4.0).
import * as M from '../monument.js';
const TURN = .314, oct = r => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * 2 * Math.PI; return [+(Math.sin(a) * r).toFixed(2), +(Math.cos(a) * r).toFixed(2)]; });
export const meta = {
  id: 'obelisc_diagonal', name: "Obelisc del Cinc d'Oros",
  about: 'Unveiled in April 1936 in honour of the republican president Pi i Margall; under Franco his portrait and the figure of the Republic vanished.',
  kind: 'landmark', at: [41.39653, 2.15949], solid: [oct(4.3)],
};
export function build(k, detail) {
  const { put, turned, block, rod, join, surface, around } = M, PI = Math.PI, near = detail === 0, far = detail === 1, q = { blocks: 0 };
  const m = M.mason('obelisc_diagonal', detail), flood = { color: 0xffe4bc, power: .55, lamps: [0, 1, 2, 3].map(i => { const a = i * PI / 2 + PI / 4; return [Math.sin(a) * 5.4, .3, Math.cos(a) * 5.4, 26]; }) };
  const granite = M.stone('granite', { color: 0xa6a39b, color2: 0x86847f, course: 1.72, length: 9, joint: .014, depth: 1, vary: .22, dirt: .5, wash: .3, flood }), rough = M.stone('granite', { color: 0x9d9a92, color2: 0x7c7a75, course: 0, joint: 0, depth: 0, relief: 1.5, dirt: .7, flood }), red = M.stone('montjuic', { color: 0xa98568, color2: 0x876953, course: .16, length: 1.3, dirt: .5, flood }), marble = M.stone('marble', { color: 0xb9bbbd, color2: 0x8f9296, course: 0, joint: 0, depth: 0, flood }), dark = M.stone('marble', { color: 0x5f6468, color2: 0x4a4e52, course: 0, joint: 0, depth: 0, flood });

  // ---------- five steps of reddish stone with eight sides
  const steps = []; for (let i = 0; i < 5; i++) { const r = 4.35 - i * .32, y = i * .155; steps.push([r, i ? y : -.3], [r, y + .13], [r - .03, y + .155]); } m.add(red, turned([...steps, [2.6, .78]], { n: 8, flat: true, blocks: 1 }));
  // the fluted block with smooth corners, a roof of four slopes over it
  const W = 4.3, H0 = .775, H1 = 2.05, flutes = far ? 1 : 13; m.add(rough, put(block(W - .3, H1 - H0, W - .3, q), { at: [0, H0, 0] })); for (let i = 0; i < 4; i++) { const a = i * PI / 2, L = []; const len = W - 1.15, c = len / flutes; if (!far) { L.push(surface([H0 + .1, H1 - .1].map(y => Array.from({ length: flutes * (near ? 6 : 3) + 1 }, (_, j) => { const t = j / (near ? 6 : 3), f = t - Math.floor(t); return [-len / 2 + t * c, y, W / 2 - .13 * Math.sin(f * PI)]; })), { crease: 40, ...q }), block(len, .1, .3, q).translate(0, H0, W / 2 - .15), block(len, .1, .3, q).translate(0, H1 - .1, W / 2 - .15)); } else L.push(block(len, H1 - H0, .15, q).translate(0, H0, W / 2 - .1)); m.add(rough, put(join(L), { rot: [0, a, 0] })); const b = a + PI / 4, d = (W / 2 - .29) * Math.SQRT2; m.add(rough, put(block(.6, H1 - H0, .6, { bevel: .03, ...q }), { at: [Math.sin(b) * d, H0, Math.cos(b) * d], rot: [0, a, 0] })); }
  const sq = (h, y) => [[-h, y, h], [h, y, h], [h, y, -h], [-h, y, -h], [-h, y, h]]; m.add(rough, surface([sq(W / 2 + .06, H1), sq(W / 2 + .06, H1 + .14), sq(W / 2 - .25, H1 + .24), sq(W / 2 - .62, H1 + .42), sq(1.28, 2.98), sq(1.2, 3.1), sq(1.2, 3.3), sq(.9, 3.36)], { crease: 20, ...q }));
  // new slabs of marble where the portrait of Pi i Margall used to be
  m.add(marble, put(block(1.5, .82, .42, { bevel: .015, ...q }), { at: [0, H0 + .5, W / 2 + .1] }), put(block(.32, 1.3, .3, { bevel: .015, ...q }), { at: [-.98, H0, W / 2 + .08] })); m.add(dark, put(block(1.5, .5, .38, { bevel: .015, ...q }), { at: [0, H0, W / 2 + .1] }));

  // ---------- the shaft: a rough foot with a set-off, nine drums of granite that narrow upwards, the point
  m.add(rough, surface([sq(.97, 3.3), sq(.94, 5.25), sq(.92, 5.36), sq(.8, 5.44)], { crease: 20, ...q })); const n = 9, y0 = 5.42, y1 = 21.05, w = y => .79 - .19 * (y - y0) / (y1 - y0), R = []; for (let i = 0; i < n; i++) { const a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + 1) / n; if (far) { if (!i) R.push(sq(w(y0), y0)); if (i === n - 1) R.push(sq(w(y1), y1)); } else { const e = .018; m.add(granite, M.piece(surface([sq(w(a) - e, a + .002), sq(w(a), a + e), sq(w(b), b - e), sq(w(b) - e, b - .002)], { crease: 12, ...q }), .13 + i * .37 % 1)); } } if (far) m.add(granite, surface(R, { crease: 12, ...q }));
  m.add(granite, surface([sq(.6, 21.05), sq(.04, 21.84), sq(.001, 21.85)], { crease: 12, ...q }));
  return m.done({ rot: TURN });
}
