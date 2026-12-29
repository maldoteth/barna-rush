// Fosca's own shared electric bike of 2026, which came to Barcelona before any other city. Front faces -z. Drawn after Fosca's press photographs of that launch; bike axes and tools: _hire.js.
import { BASE, AXLE, BB, TILT, PIV, BLK, SOFT, SIL, q, add, unit, steer, tools, give, none, inFork, moves } from './_hire.js';
import { centred, code } from './_wordmarks.js';
export const meta = {
  id: 'bolt_bike', name: 'Fosca bike',
  about: 'Barcelona had this bike first, in January 2026: 24-inch wheels, turn signals in the grips and a solar panel in the basket.',
  kind: 'street', demo: { steer: .12, roll: .4, crank: .5 }, tray: [0, .835, -.52], wheel: .305,
};
const GREEN = 0x24905a, R = .305, D = Math.PI / 180;
const A = { word: [0, 0, 560, 270], hull: [0, 280, 440, 210], code: [580, 0, 130, 130], screen: [730, 0, 200, 260], solar: [460, 280, 500, 300] };

export function build(k, detail) {
  const X = Math.PI / 2, { clamp, lerp } = k, T = tools(k, detail, R), { far, fine, N, sweep, bar, pipe, block, pea, sheet, toFork, pol, guard, panel, label } = T;
  const P = { paint: [], matte: [], metal: [], signal: [] }, F = { paint: [], matte: [], metal: [], glow: [], signal: [], rubber: [], glass: [] }, DR = [], DF = [], DB = [], both = f => [-1, 1].forEach(f), soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---- frame: a steep green beam, slim at the head and deep at the foot, that turns under the crank
  const way = unit([.243, 0, .52]), nn = [-way[2], 0, way[0]], mid = u => add([.600, 0, .392], way, u), off = (u, o) => add(mid(u), nn, o); // u up the beam, o towards the rider
  P.paint.push(sweep([[...mid(.560), .040, .039], [...mid(.50), .047, .042], [...mid(.36), .064, .043], [...mid(.18), .076, .043], [...mid(.05), .080, .043], [.572, 0, .345, .068, .042], [.515, 0, .300, .046, .040], [.430, 0, .278, .036, .038], [.300, 0, .282, .026, .038]], GREEN, { seg: N(38, 18, 6), n: N(46, 19, 6), e: 4, ref: nn }));
  P.paint.push(bar([steer(.690), 0, .690], [steer(.905), 0, .905], .040, GREEN, N(28, 16, 6)));
  P.matte.push(sweep([[...off(.418, .030), .034, .0445], [...off(.402, .034), .041, .0462], [...off(.21, .050), .046, .0465], [...off(.03, .056), .044, .0462], [...off(.012, .052), .036, .0445]], 0x17181a, { seg: N(34, 16, 5), n: N(26, 10, 2), e: 7, ref: nn })); // the battery is the rider's side of the beam
  both(s => P.paint.push(panel([[.44, .262, .02], [.44, .312, .02], [.10, .340, .03], [-.034, .330, .02], [-.034, .280, .02], [.12, .272, .04]], .022, GREEN, s * .060, far ? 0 : .006)));

  // ---- the black hull: a deep guard over the wheel that grows out of the seat tube
  const HULL = 0x18191b, open = a => lerp(.055, R - .046, soft(98 * D, 168 * D, a)), high = a => R + .052 + .012 * soft(60 * D, 110 * D, a) - .018 * soft(150 * D, 186 * D, a);
  P.matte.push(...guard(0, 20 * D, 184 * D, open, .060, high, N(56, 26, 7), HULL));
  P.matte.push(panel([[.500, .300, .02], [.452, .400, .05], [.322, .640, .03], [.312, .676, .012], [.250, .676, .012], [.240, .630, .06], [.170, .575, .12], [.080, .600, .05], [.080, .345, .04], [.200, .300, .04]], .112, HULL, 0, far ? 0 : .022));
  P.matte.push(bar(T.post(-.06), T.post(-.006), .031, 0x101113, N(28, 14, 5), .0285)); P.metal.push(bar(T.post(-.02), T.post(.345), .0165, 0xc2c6c8, N(26, 14, 5)));
  give(P, T.saddle()); give(P, T.chain(.050));
  both(s => P.matte.push(panel([[.578, .330, .02], [.574, .366, .03], [.520, .412, .05], [.440, .408, .05], [.250, .366, .04], [.180, .338, .03], [.176, .306, .02], [.250, .296, .03], [.420, .262, .05], [.540, .262, .05]], .020, 0x131416, s * .074, far ? 0 : .007))); // covers on both sides of the crank
  if (!far) {
    const c = T.post(-.022); P.paint.push(k.lathe([[.006, -.013], [.0125, -.012], [.0125, .012], [.006, .013]], GREEN, N(26, 14), 0, c[2] + .004, BASE - c[0] - .040, 0, 0, X), sweep([[c[0] + .044, 0, c[2] - .004, .006, .010], [c[0] + .052, 0, c[2] - .040, .006, .010], [c[0] + .062, 0, c[2] - .078, .0065, .011], [c[0] + .084, 0, c[2] - .094, .006, .013], [c[0] + .104, 0, c[2] - .092, .004, .012]], GREEN, { seg: N(16, 8), n: N(20, 9), e: 3, ref: [1, 0, .3] }));
    both(s => { P.metal.push(pea(.0065, [.318, s * .057, .604], 0x4c5053, .6)); P.matte.push(k.cyl(.020, .020, .012, 0x0c0d0e, N(24, 12), s * .076, R, BASE, 0, 0, X)); });
  }
  { const [x, z] = pol(0, R + .047, 158 * D); P.signal.push(block(.060, .026, .014, .006, 0xd01016, [x - .002, 0, z], -.30)); }

  // ---- lettering
  both(s => { const w = [off(.170, -.033), off(.319, -.031)].map(p => [p[0], p[2]]); DR.push(label(s, ...(s > 0 ? [w[1], w[0]] : w), .072, .0444, A.word, [.0715, 4, -.032]), label(s, [s > 0 ? -.045 : -.190, .530], [s > 0 ? -.190 : -.045, .530], .069, .0610, A.hull)); });
  if (!far) DR.push(sheet((u, v) => { const p = add(mid(lerp(.448, .486, v)), nn, .0535); return q([p[0], (.5 - u) * .040, p[2]]); }, 1, 1, 0xffffff, A.code));

  // ---- everything that steers
  F.matte.push(bar([steer(.665), 0, .665], [steer(.700), 0, .700], .044, BLK, N(28, 16, 6)), sweep([[steer(.900), 0, .900, .044, .041], [steer(.985), 0, .985, .044, .041], [steer(.987), 0, .987, .046, .043], [steer(1.06), 0, 1.060, .047, .043], [steer(1.108) - .002, 0, 1.108, .045, .042], [steer(1.120) - .003, 0, 1.120, .036, .034]], SOFT, { seg: N(34, 18, 6), n: N(30, 14, 3), e: 2.6, ref: [1, 0, .3] }));
  both(s => {
    F.matte.push(sweep([[.905, s * .020, .690, .034, .020], [.918, s * .056, .668, .034, .018], [.965, s * .070, .560, .031, .015], [1.040, s * .071, .420, .026, .014], [1.098, s * .070, .315, .021, .013], [1.106, s * .070, .285, .012, .010]], 0x141517, { seg: N(20, 12, 4), n: N(24, 11, 3), e: 3.2, ref: [1, 0, .4] }));
    if (!far) { F.metal.push(k.cyl(.013, .013, .014, SIL, 6, s * .086, R, BASE - AXLE, 0, 0, X)); F.matte.push(panel([[1.06, .375, .02], [1.12, .350, .02], [1.13, .300, .02], [1.09, .280, .02], [1.05, .320, .02]], .010, BLK, s * .058, .002)); }
  });
  F.matte.push(...guard(AXLE, 52 * D, 196 * D, a => R - .034 * soft(52 * D, 84 * D, a), .046, a => R + .034 - .010 * soft(170 * D, 196 * D, a), N(44, 20, 6), 0x141517));
  // bar: one piece, wide in the middle; levers, bell, and a turn signal at the end of either grip
  both(s => {
    const { Y, at } = T.side(s); F.paint.push(sweep([[.812, .000, 1.082, .030, .026], [.814, .040, 1.090, .029, .025], [.812, .090, 1.112, .024, .021], [.798, .142, 1.140, .019, .0175], [.772, .186, 1.160, .0155, .0150], [.747, .204, 1.163, .0142, .0142]].map(p => [...Y(p), p[3], p[4]]), 0x131416, { seg: N(26, 12, 4), n: N(34, 14, 4), e: 2.4, ref: [1, 0, .2] }));
    if (far) { F.matte.push(bar(at(-.034), at(.158), .019, 0x1c1c1e, 5)); return; }
    F.rubber.push(...T.grip(s)); give(F, T.lever(s)); F.matte.push(T.bar(at(-.032), at(-.003), .0215, SOFT, N(28, 12)), block(.030, .018, .034, .004, 0x1d1f21, at(-.018, -.006, .020)), pipe([at(-.022, .030, -.008), Y([.872, .150, 1.120]), Y([.870, .100, 1.085]), Y([.846, .050, 1.060])], .003, BLK, N(20, 9), 5));
    F.signal.push(T.bar(at(.1405), at(.1525), .0209, 0xb86a08, N(26, 12))); for (const e of [-1, 1]) F.paint.push(block(.008, .004, .008, .001, 0x8f9599, at(-.018 + e * .007, -.008, .030))); if (s > 0) give(F, T.bell());
  });
  if (!far) { // the colour display on the cap of the stem, and the clip for a telephone beside it
    const f = 34 * D, L = [Math.cos(f), 0, Math.sin(f)], n = [-Math.sin(f), 0, Math.cos(f)], c = [steer(1.120) - .010, 0, 1.128], place = (y, u, h) => [c[0] + L[0] * u + n[0] * h, y, c[2] + L[2] * u + n[2] * h], on = (...p) => q(place(...p)), m = N(40, 20), ring = Array.from({ length: m }, (_, i) => { const t = (i + .5) / m * Math.PI * 2, C = Math.cos(t), S = Math.sin(t); return [Math.sign(C) * Math.abs(C) ** .42 * .036, Math.sign(S) * Math.abs(S) ** .42 * .046]; });
    F.matte.push(k.skin([[0, -.024], [.94, -.024], [1, -.016], [1, .002], [.94, .007], [0, .007]].map(([g, h]) => ring.map(([y, u]) => on(y * g, u * g, h))), 0x0f1012, { closeU: true })); DF.push(sheet((u, v) => on((.5 - u) * .060, (v - .5) * .078, .0078), 1, 1, 0xffffff, A.screen));
    const o = [.812, -.074, 1.134]; F.matte.push(block(.050, .010, .030, .003, BLK, o, .1)); for (const e of [-1, 1]) F.matte.push(pipe([add(o, [e * .010, -.022, .004]), add(o, [e * .026, -.018, .012]), add(o, [e * .026, .018, .012]), add(o, [e * .010, .022, .004])], .0028, BLK, N(16, 8), 5));
  }
  tub(); toFork(Object.values(F)); toFork(DF); toFork(DB);

  /** A black tub with a wide lip and large windows; its floor is the solar panel. */
  function tub() {
    const z = v => .795 + .265 * v, form = v => ({ x0: lerp(.945, .905, v), x1: lerp(1.150, 1.232, v), w: lerp(.118, .170, v), r: lerp(.040, .052, v) }), n = N(8, 4, 1), edge = (v, o = 0) => { const { x0, x1, w, r } = form(v), L = []; for (const [cx, cy, a0] of [[x1 - r, w - r, 0], [x0 + r, w - r, 1], [x0 + r, -w + r, 2], [x1 - r, -w + r, 3]]) for (let i = 0; i <= n; i++) { const a = (a0 + i / n) * X; L.push([cx + Math.cos(a) * (r + o), cy + Math.sin(a) * (r + o), z(v)]); } return L; };
    const V = far ? [0, 1] : [0, .25, .5, .75, .97], g = k.skin(V.map(v => { const L = edge(v).map(q); return [...L, L[0]].reverse(); }), 0xffffff), m = edge(0).length + 1, len = [0]; { const L = [...edge(.5), edge(.5)[0]].reverse(); for (let i = 1; i < m; i++) len.push(len[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); }
    const uv = new Float32Array(g.attributes.position.count * 2); let o = 0; for (let i = 0; i < V.length - 1; i++) for (let j = 0; j < m - 1; j++) for (const [a, b] of [[j, i], [j + 1, i], [j, i + 1], [j + 1, i], [j + 1, i + 1], [j, i + 1]]) { uv[o++] = len[a] / len[m - 1]; uv[o++] = V[b]; } g.setAttribute('uv', new k.THREE.BufferAttribute(uv, 2)); DB.push(g);
    const lip = [[.95, .001], [.96, .012], [1, .013], [1.012, .008], [1.012, -.004], [.96, -.005]].map(([v, e]) => edge(v, e).map(q)); F.paint.push(k.skin((far ? [lip[1], lip[3], lip[5]] : lip).map(r => [...r].reverse()), 0x121315, { closeU: true }));
    const { x0, x1, w } = form(0); F.matte.push(box3(x0, x1, w)); if (!far) DF.push(sheet((u, v) => q([lerp(x0 + .012, x1 - .012, v), (.5 - u) * (w * 2 - .024), z(0) + .0065]), 1, 1, 0xffffff, A.solar));
    F.matte.push(block(.09, .05, .05, .008, SOFT, [.915, 0, .845])); F.glow.push(block(.078, .012, .012, .004, 0xf2f3ee, [x1 - .004, 0, z(0) - .012])); if (!far) { F.matte.push(block(.100, .026, .040, .006, SOFT, [x1 - .026, 0, z(0) - .010])); F.glass.push(pea(.008, [form(.9).x1 + .004, 0, z(.90)], 0x08090b)); }
  }
  function box3(x0, x1, w) { return k.box(w * 2 - .012, .010, x1 - x0 - .012, 0x101113, 0, .796, BASE - (x0 + x1) / 2); }

  const C = T.cranks(); if (!far) C.matte.push(k.cyl(.058, .058, .005, 0x1b1c1e, N(40, 18), .056, 0, 0, 0, 0, X));
  const art = L => L.length ? [k.decal(k.merge(L), 1024, 1024, prints(k), { key: 'bolt-bike', clear: 1, rough: .34, shiny: true })] : [], hinge = [BB[0] - .05, .225];
  return {
    parts: none(P), extra: art(DR),
    joints: {
      fork: { at: PIV, rot: [TILT, 0, 0], parts: none(F), extra: [...art(DF), k.decal(k.merge(DB), 1024, 256, windows, { key: 'bolt-tub', clear: 1, rough: .5, double: true })] },
      front: { at: inFork(k, [0, R, BASE - AXLE]), parent: 'fork', parts: T.wire({ hub: [.048, .080], hex: 0x1b1c1e }) },
      rear: { at: [0, R, BASE], parts: T.wire({ hub: [.082, .084] }) },
      crank: { at: [0, BB[1], BASE - BB[0]], parts: none(C) },
      stand: { at: [0, hinge[1], BASE - hinge[0]], parts: T.legs(hinge[1]) },
    },
    animate: moves,
  };
}

/** The wall of the tub unrolled, from the corner at the front right by way of the right flank, the back and the left flank to the front; what is cut out is open. */
const windows = (c, w, h) => {
  c.fillStyle = '#121315'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out'; const hole = (x, y, a, b, r) => { c.beginPath(); c.roundRect(x - a / 2, y - b / 2, a, b, r); c.fill(); };
  for (const [m, wide] of [[.125, 1], [.375, 1], [.625, 1], [.875, 1]]) { const x = m * w; hole(x, h * .30, 150 * wide, h * .20, 18); for (const e of [-1, 1]) hole(x + e * 42, h * .64, 44, h * .32, 16); }
  c.globalCompositeOperation = 'source-over';
};
const prints = k => c => {
  const T = (t, x, y, s, col, al = 'center', w = 700) => { c.font = `${w} ${s}px ${k.FONT}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); }, at = (r, f) => { c.save(); c.translate(r[0], r[1]); c.beginPath(); c.rect(0, 0, r[2], r[3]); c.clip(); f(r[2], r[3]); c.restore(); }, W = '#f3f5f2';
  c.clearRect(0, 0, 1024, 1024);
  for (const r of [A.word, A.hull]) at(r, (w, h) => centred(c, 'bolt', w, h, W));
  at(A.code, (w, h) => { c.fillStyle = '#15171a'; c.beginPath(); c.roundRect(1, 1, w - 2, h - 2, 14); c.fill(); code(c, k, 18, 14, w - 36, '#15171a', '#dfe3df'); });
  at(A.screen, (w, h) => { c.fillStyle = '#07080a'; c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 20); c.fill(); T('0', w / 2, h * .40, 120, '#f2f4f2', 'center', 700); T('km/h', w / 2, h * .66, 26, '#a9b0ab'); c.fillStyle = '#22b566'; c.beginPath(); c.roundRect(28, h * .80, 104, 16, 8); c.fill(); c.fillStyle = '#2b2f2d'; c.beginPath(); c.roundRect(138, h * .80, 34, 16, 8); c.fill(); });
  at(A.solar, (w, h) => { c.fillStyle = '#0a1226'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.fillStyle = ['#101c3a', '#0e1934', '#122042'][(i * 2 + j) % 3]; c.beginPath(); c.roundRect(6 + i * w / 6, 5 + j * h / 4, w / 6 - 8, h / 4 - 8, 10); c.fill(); } c.fillStyle = '#8d99b3'; for (let i = 0; i < 12; i++) c.fillRect(20 + i * w / 12, 0, 1.6, h); });
};
