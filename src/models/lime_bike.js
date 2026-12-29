// Verda's shared electric bike of the fourth generation. Front faces -z. Drawn after photographs of Verda bikes locked in Barcelona and ridden in London; bike axes and tools: _hire.js.
import { BASE, AXLE, BB, TILT, PIV, BLK, SOFT, SIL, q, add, unit, steer, tools, give, none, inFork, moves } from './_hire.js';
import { mark, centred, slice, code } from './_wordmarks.js';
export const meta = {
  id: 'lime_bike', name: 'Verda bike',
  about: 'White beam, green bucket. Verda’s fourth bike has two gears that change by themselves, and a battery that fits its scooters as well.',
  kind: 'street', demo: { steer: .12, roll: .4, crank: .5 }, tray: [0, .845, -.50],
};
const WHITE = 0xe6e8e4, LIME = 0x52cf1a, INSIDE = 0x3aa011, R = .335, D = Math.PI / 180;
const A = { word: [0, 0, 760, 236], rear: [0, 300, 380, 140], slice: [400, 300, 200, 200], face: [780, 0, 220, 330], pack: [620, 340, 240, 160], small: [0, 460, 200, 120] };

export function build(k, detail) {
  const X = Math.PI / 2, T = tools(k, detail, R), { far, fine, N, sweep, bar, pipe, block, pea, sheet, toFork, pol, guard, panel, label } = T;
  const P = { paint: [], matte: [], metal: [], signal: [] }, F = { paint: [], matte: [], metal: [], glow: [], glass: [], rubber: [] }, DR = [], DF = [], both = f => [-1, 1].forEach(f);

  // ---- frame: a fat white tube that dips to the crank and runs on to the rear axle
  P.paint.push(sweep([[.872, 0, .872, .050, .042], [.796, 0, .760, .060, .046], [.696, 0, .614, .064, .048], [.588, 0, .458, .064, .048], [.512, 0, .378, .060, .048], [.425, 0, .352, .053, .050], [.330, 0, .372, .046, .052], [.300, 0, .380, .040, .050]], WHITE, { seg: N(36, 18, 6), n: N(42, 17, 5), e: 2.7, ref: [.8, 0, -.6] }));
  P.paint.push(bar([steer(.70), 0, .70], [steer(.90), 0, .90], .038, WHITE, N(28, 16, 6)), bar(T.post(-.34), T.post(-.045), .0245, WHITE, N(26, 14, 5)));
  both(s => {
    P.paint.push(panel([[.430, .392, .03], [.300, .426, .06], [-.055, .428, .02], [-.098, .412, .02], [-.094, .368, .02], [-.048, .352, .02], [-.034, .300, .02], [.016, .296, .02], [.046, .346, .03], [.200, .350, .05], [.430, .305, .03]], .026, WHITE, s * .061, far ? 0 : .008)); if (far) return;
    P.metal.push(k.cyl(.014, .014, .012, SIL, 6, s * .080, R, BASE, 0, 0, X)); P.matte.push(bar([-.066, s * .072, .392], [-.066, s * .078, .392], .009, 0x2a2c2e, 12));
  });
  P.matte.push(bar(T.post(-.075), T.post(-.02), .028, SOFT, N(26, 14, 5))); P.metal.push(bar(T.post(-.02), T.post(.014), .029, SIL, N(26, 14, 5)), bar(T.post(0), T.post(.345), .0155, SIL, N(24, 14, 5)));
  give(P, T.saddle()); give(P, T.chain());
  // battery: a grey pack that lies on the tube, its handle upwards
  { const n = unit([-.82, 0, .57]), on = (x, z, o) => [x + n[0] * o, 0, z + n[2] * o]; P.matte.push(sweep([[...on(.764, .714, .084), .030, .036], [...on(.748, .691, .088), .037, .043], [...on(.680, .591, .090), .038, .044], [...on(.612, .493, .088), .036, .043], [...on(.590, .461, .080), .026, .036]], 0x7f858b, { seg: N(32, 16, 4), n: N(22, 8, 2), e: 5, ref: n }), sweep([[...on(.764, .714, .046), .020, .034], [...on(.690, .606, .050), .024, .038], [...on(.590, .461, .046), .020, .034]], 0x1b1c1e, { seg: N(20, 10, 4), n: N(10, 4, 1), e: 5, ref: n }));
    if (!far) { P.matte.push(sweep([[...on(.752, .700, .124), .006, .024], [...on(.768, .718, .134), .007, .026], [...on(.786, .744, .120), .007, .026], [...on(.782, .744, .094), .008, .024]], 0xa3a9ae, { seg: N(18, 10), n: N(18, 8), e: 3, ref: n })); const w = [.82 * .57, .57], t = unit([.57, 0, .82]); DR.push(sheet((u, v) => { const c = on(.690, .606, .1295); return q([c[0] + t[0] * (v - .5) * .085, (.5 - u) * .060, c[2] + t[2] * (v - .5) * .085]); }, 1, 1, 0xffffff, A.pack)); } }

  // ---- the black fairing over the rear wheel, and the light in its corner
  P.matte.push(panel([[.352, .424, .01], [.284, .590, .05], [.236, .672, .06], [.160, .742, .08], [.075, .782, .05], [-.205, .780, .025], [-.232, .748, .02], [-.305, .560, .03], [-.288, .518, .03], [-.098, .424, .03]], .128, 0x1c1d20, 0, far ? 0 : .020));
  P.signal.push(block(.074, .034, .020, .007, 0xb80d12, [-.232, 0, .762], .32)); if (!far) { P.matte.push(block(.092, .048, .018, .008, SOFT, [-.222, 0, .762], .32)); for (const x of [.24, -.05]) both(s => P.metal.push(pea(.006, [x, s * .064, .446], 0x5a5e61, .6))); }

  // ---- lettering
  both(s => { const w = [[.791, .746], [.603, .472]], r = [[-.088, .560], [-.212, .560]]; DR.push(label(s, ...(s > 0 ? w : [...w].reverse()), .1032, .0496, A.word, [.0640, 2.7, 0]), label(s, ...(s > 0 ? r : [...r].reverse()), .046, .0646, A.rear)); if (!far) DR.push(label(s, s > 0 ? [.52, .420] : [.47, .372], s > 0 ? [.47, .372] : [.52, .420], .040, .0492, A.small)); });

  // ---- everything that steers: a green fork whose legs hold bucket and bars
  F.matte.push(bar([steer(.675), 0, .675], [steer(.705), 0, .705], .042, BLK, N(28, 16, 6)), bar([steer(.895), 0, .895], [steer(1.055), 0, 1.055], .036, SOFT, N(26, 14, 5)));
  F.paint.push(sweep([[.945, -.076, .742, .026, .022], [.945, -.070, .742, .034, .030], [.945, .070, .742, .034, .030], [.945, .076, .742, .026, .022]], LIME, { seg: N(20, 14, 4), n: N(8, 5, 1), e: 4, ref: [1, 0, 0] }));
  both(s => {
    F.paint.push(sweep([[.868, s * .058, .945, .020, .012], [.900, s * .064, .850, .025, .013], [.938, s * .068, .745, .030, .014], [.990, s * .070, .620, .028, .013], [1.058, s * .071, .455, .022, .012], [1.098, s * .071, .350, .020, .011], [1.103, s * .071, .318, .013, .010]], LIME, { seg: N(20, 12, 4), n: N(26, 12, 3), e: 3.6, ref: [1, 0, .4] }));
    if (!far) { F.metal.push(k.cyl(.013, .013, .014, SIL, 6, s * .086, R, BASE - AXLE, 0, 0, X)); F.matte.push(pea(.008, [.930, s * .083, .800], 0x24302a, .5)); }
  });
  // moulded arms from the bucket up to the grips
  both(s => {
    const { Y, at } = T.side(s); F.paint.push(sweep([[.868, .056, .930, .024, .016], [.858, .070, .985, .030, .019], [.848, .098, 1.045, .032, .020], [.832, .136, 1.105, .030, .020], [.806, .172, 1.148, .025, .019], [.774, .196, 1.163, .021, .018]].map(p => [...Y(p), p[3], p[4]]), LIME, { seg: N(26, 12, 4), n: N(34, 13, 4), e: 2.5, ref: [1, 0, .25] }));
    if (far) { F.matte.push(bar(at(-.034), at(.158), .019, 0x1c1c1e, 5)); return; }
    F.paint.push(sweep([[.812, .000, 1.075, .017], [.822, .050, 1.076, .017], [.836, .105, 1.082, .016]].map(p => [...Y(p), p[3]]), LIME, { seg: N(18, 9), n: N(12, 5) }));
    F.rubber.push(...T.grip(s)); give(F, T.lever(s)); F.metal.push(T.bar(at(-.030), at(-.004), .0205, 0x3b3e41, N(28, 12))); F.matte.push(pipe([at(-.022, .030, -.008), Y([.890, .146, 1.110]), Y([.905, .110, 1.050]), Y([.880, .080, .980])], .003, BLK, N(20, 9), 5)); if (s > 0) give(F, T.bell());
  });
  // the face of the stem, and the black claws for a telephone
  if (!far) {
    const f = 40 * D, L = [Math.cos(f), 0, Math.sin(f)], n = [-Math.sin(f), 0, Math.cos(f)], c = [.812, 0, 1.092], place = (y, u, h) => [c[0] + L[0] * u + n[0] * h, y, c[2] + L[2] * u + n[2] * h], on = (...p) => q(place(...p)), ring = Array.from({ length: N(44, 22) }, (_, i, a) => { const t = (i + .5) / N(44, 22) * Math.PI * 2, C = Math.cos(t), S = Math.sin(t); return [Math.sign(C) * Math.abs(C) ** .5 * .040, Math.sign(S) * Math.abs(S) ** .5 * .062]; });
    F.matte.push(k.skin([[0, -.032], [.92, -.032], [1, -.022], [1, .002], [.94, .008], [0, .008]].map(([g, h]) => ring.map(([y, u]) => on(y * g, u * g, h))), SOFT, { closeU: true })); DF.push(sheet((u, v) => on((.5 - u) * .068, (v - .5) * .102, .0088), 1, 1, 0xffffff, A.face));
    for (const [y, u] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) F.matte.push(pipe([place(0, .070, .012), place(y * .020, .078 + u * .012, .022), place(y * .040, .082 + u * .034, .026), place(y * .042, .082 + u * .036, .042)], .0042, BLK, N(16, 8), N(7, 4)));
    F.matte.push(T.stand(k.lathe([[.016, 0], [.020, .004], [.020, .012], [.012, .016], [0, .016]], BLK, N(26, 12)), place(0, .074, .006), n));
  }
  bucket(); F.matte.push(...guard(AXLE, 78 * D, 168 * D, () => R + .012, .030, R + .028, N(26, 12, 4), 0x131416)); toFork(Object.values(F)); toFork(DF);

  /** The deep green bucket: smooth sides, a folded rim, a slice of lime on either flank and the lamp under its nose. */
  function bucket() {
    const z = v => .802 + .305 * v, form = (v, o = 0) => ({ x0: k.lerp(.938, .888, v) + o, x1: k.lerp(1.112, 1.246, v ** .86) - o, w: k.lerp(.098, .170, v ** .82) - o, r: k.lerp(.034, .055, v) }), edge = (v, o, n) => { const { x0, x1, w, r } = form(v, o), L = []; for (const [cx, cy, a0] of [[x1 - r, w - r, 0], [x0 + r, w - r, 1], [x0 + r, -w + r, 2], [x1 - r, -w + r, 3]]) for (let i = 0; i <= n; i++) { const a = (a0 + i / n) * X; L.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z(v)]); } return L; };
    const n = N(9, 4, 1), V = far ? [0, 1] : [0, .04, .2, .4, .6, .8, .93], mid = v => { const { x0, x1 } = form(v); return Array.from({ length: (n + 1) * 4 }, () => q([(x0 + x1) / 2, 0, z(v)])); }, row = (v, o) => edge(v, o, n).map(q);
    F.paint.push(k.skin([mid(0), ...V.map(v => row(v, v === 0 ? .012 : 0)), ...(far ? [] : [row(.93, -.005), row(1, -.006), row(1.01, -.002)])], LIME, { closeU: true }));
    F.paint.push(k.skin([mid(.03), row(.03, .008), ...(far ? [] : [row(.5, .005)]), row(1.01, -.001)].map(r => [...r].reverse()), INSIDE, { closeU: true }));
    both(s => DF.push(sheet((u, v) => { const t = .52 + (v - .5) * .27, { x0, x1, w } = form(t), x = k.lerp(x0, x1, .70) + s * (.5 - u) * .083; return q([x, s * (w + .0014), z(t)]); }, 1, far ? 1 : 4, 0xffffff, A.slice)));
    const nose = v => form(v).x1; F.matte.push(block(.074, .100, .034, .014, 0x111214, [nose(.10) + .008, 0, z(.06)], .10)); F.glow.push(block(.050, .034, .010, .006, 0xf2f3ee, [nose(.10) + .027, 0, z(-.05)], .10)); if (!far) F.paint.push(T.stand(k.lathe([[.0215, 0], [.0215, .006], [.018, .009], [0, .0095]], 0xd6d9d6, N(28, 14)), [nose(.10) + .024, 0, z(.17)], [1, 0, -.1]));
  }

  const C = T.cranks(); if (!far) C.matte.push(k.cyl(.064, .064, .005, 0x1b1c1e, N(40, 18), .058, 0, 0, 0, 0, X));
  const art = L => L.length ? [k.decal(k.merge(L), 1024, 640, prints(k), { key: 'lime-bike', clear: 1, rough: .34, shiny: true })] : [], hinge = [BB[0] - .05, .245], sized = L => { for (const g of L) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - (1 - u.getY(i)) * 1.6); } return L; };
  return {
    parts: none(P), extra: art(sized(DR)),
    joints: {
      fork: { at: PIV, rot: [TILT, 0, 0], parts: none(F), extra: art(sized(DF)) },
      front: { at: inFork(k, [0, R, BASE - AXLE]), parent: 'fork', parts: T.wire({ hub: [.066, .092] }) },
      rear: { at: [0, R, BASE], parts: T.wire({ hub: [.050, .080] }) },
      crank: { at: [0, BB[1], BASE - BB[0]], parts: none(C) },
      stand: { at: [0, hinge[1], BASE - hinge[0]], parts: T.legs(hinge[1]) },
    },
    animate: moves,
  };
}

const prints = k => c => {
  const T = (t, x, y, s, col, al = 'center', w = 700) => { c.font = `${w} ${s}px ${k.FONT}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); }, at = (r, f) => { c.save(); c.translate(r[0], r[1]); c.beginPath(); c.rect(0, 0, r[2], r[3]); c.clip(); f(r[2], r[3]); c.restore(); }, W = '#f1f3ee', G = '#46b914';
  c.clearRect(0, 0, 1024, 640);
  at(A.word, (w, h) => centred(c, 'lime', w, h, G));
  at(A.rear, (w, h) => centred(c, 'lime', w, h, W));
  at(A.slice, (w, h) => slice(c, w / 2, h / 2, w * .47, '#eef6e8'));
  at(A.face, (w, h) => { c.fillStyle = '#0c0d0f'; c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 34); c.fill(); c.strokeStyle = '#46d216'; c.lineWidth = 7; c.beginPath(); c.arc(w / 2, 92, 58, 0, 7); c.stroke(); slice(c, w / 2, 92, 34, '#e9f3e2'); code(c, k, 54, 176, 112, '#101214', '#f0f2ec'); T('B 4 1 7 2', w / 2, 308, 22, '#dfe3da', 'center', 600); });
  at(A.pack, (w, h) => { c.fillStyle = '#f0f1ed'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 12); c.fill(); mark(c, 'lime', 24, 28, 130, G); T('36 V  Li-ion', 24, 98, 22, '#24272a', 'left', 600); for (let i = 0; i < 26; i++) { c.fillStyle = '#24272a'; c.fillRect(24 + i * 7, 116, 2 + k.hash(i, 5) * 4, 26); } });
  at(A.small, (w, h) => { for (let i = 0; i < 6; i++) { c.fillStyle = '#5b6066'; c.fillRect(8, 10 + i * 15, 110 + k.hash(i, 9) * 70, 5); } });
};
