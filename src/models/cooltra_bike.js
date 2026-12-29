// Blava's shared electric bike of 2025, the Segway A300 in Blava's blue. Front faces -z. Drawn after press photographs of the fleet in Barcelona; bike axes and tools: _hire.js.
import { BASE, AXLE, BB, TILT, PIV, BLK, SOFT, STL, SIL, q, add, unit, steer, tools, give, none, inFork, moves } from './_hire.js';
import { mark, centred, ratio, code } from './_wordmarks.js';
export const meta = {
  id: 'cooltra_bike', name: 'Blava bike',
  about: 'Blava began in Barcelona with scooters. Since 2025 its 497 shared bikes here are of this kind, with cast wheels and a screen on the bar.',
  kind: 'street', demo: { steer: .12, roll: .4, crank: .5 }, tray: [0, .80, -.52],
};
const BLUE = 0x0782dc, GREEN = 0x16b552, R = .335, D = Math.PI / 180;
const A = { word: [0, 0, 1024, 170], badge: [0, 180, 360, 300], ride: [370, 180, 400, 80], app: [370, 270, 440, 170], number: [0, 490, 300, 110], front: [310, 490, 220, 90], screen: [820, 180, 200, 380], plate: [540, 490, 260, 80], small: [540, 580, 260, 60] };

export function build(k, detail) {
  const X = Math.PI / 2, T = tools(k, detail, R), { far, fine, N, sweep, bar, pipe, block, pea, sheet, toFork, pol, guard, panel, label } = T;
  const P = { paint: [], matte: [], metal: [], signal: [], glass: [] }, F = { paint: [], matte: [], metal: [], glow: [], signal: [], rubber: [], glass: [] }, DR = [], DF = [], both = f => [-1, 1].forEach(f);

  // ---- frame: one deep beam from the head to the crank, a flat arm on either side of the wheel
  P.paint.push(sweep([[.876, 0, .868, .050, .038], [.800, 0, .762, .058, .042], [.700, 0, .622, .061, .043], [.590, 0, .462, .061, .043], [.520, 0, .372, .058, .044], [.440, 0, .330, .050, .046], [.350, 0, .328, .044, .046]], BLUE, { seg: N(36, 18, 6), n: N(40, 16, 5), e: 4.2, ref: [.8, 0, -.6] }));
  P.paint.push(bar([steer(.695), 0, .695], [steer(.915), 0, .915], .037, BLUE, N(28, 16, 6)));
  P.paint.push(bar(T.post(-.36), T.post(-.05), .0265, BLUE, N(26, 14, 5)));
  both(s => P.paint.push(panel([[.47, .36, .03], [.36, .385, .02], [.04, .384, .03], [-.045, .374, .03], [-.058, .335, .02], [-.035, .300, .03], [.10, .302, .04], [.34, .288, .04], [.47, .272, .02]], .022, BLUE, s * .064, far ? 0 : .006)));
  P.matte.push(bar(T.post(-.085), T.post(-.02), .0295, SOFT, N(26, 14, 5))); P.metal.push(bar(T.post(-.02), T.post(.012), .0305, SIL, N(26, 14, 5)), bar(T.post(0), T.post(.345), .0155, SIL, N(24, 14, 5)));
  give(P, T.saddle()); give(P, T.chain());
  if (!far) P.metal.push(pipe([add(T.post(-.004), [-.030, -.022, 0]), add(T.post(-.004), [-.046, .004, .002]), add(T.post(-.012), [-.034, .036, .004]), add(T.post(-.03), [0, .044, .004])], .0048, SIL, N(14, 8), 6));
  // battery on the beam, with its handle
  { const n = unit([-.82, 0, .57]), on = (x, z, o) => [x + n[0] * o, 0, z + n[2] * o]; P.matte.push(sweep([[...on(.770, .720, .070), .012, .024], [...on(.755, .699, .074), .024, .031], [...on(.690, .608, .076), .026, .032], [...on(.625, .513, .076), .026, .032], [...on(.592, .465, .071), .018, .028]], 0x141517, { seg: N(26, 12, 4), n: N(22, 8, 2), e: 4, ref: n }));
    if (!far) { P.matte.push(pipe([on(.766, .714, .076), on(.752, .706, .108), on(.722, .665, .112), on(.708, .634, .098)], .0065, BLK, N(18, 9), N(8, 5)), sweep([[...on(.600, .478, .088), .010, .020], [...on(.572, .438, .085), .020, .026], [...on(.560, .420, .072), .014, .022]], BLK, { seg: N(16, 8), n: N(8, 4), e: 3, ref: n })); } }

  // ---- over the rear wheel: black guard, blue flanks with a green edge
  const high = a => R + .058 + .034 * k.clamp((a - 146 * D) / (16 * D), 0, 1) ** 2, low = a => k.clamp(.075 / Math.max(.12, Math.sin(a + .02)), .05, R - .02);
  P.matte.push(...guard(0, 26 * D, 162 * D, a => a > 128 * D ? R + .006 : low(a), .050, high, N(40, 20, 6), 0x111214));
  both(s => {
    P.paint.push(panel([[.415, .408, .008], [.415, .518, .012], [.352, .524, .03], [.312, .556, .06], [.255, .618, .09], [.175, .682, .10], [.085, .718, .10], [-.005, .728, .06], [-.095, .716, .05], [-.196, .690, .010], [-.002, .408, .02]], .012, BLUE, s * .057));
    P.matte.push(panel([[.36, .384], [.36, .410], [.0, .410], [-.02, .384]], .014, SOFT, s * .062, 0)); if (far) return;
    for (const [a, b] of [[[.413, .409], [-.002, .409]], [[-.003, .409], [-.196, .689]]]) P.paint.push(bar([a[0], s * .0635, a[1]], [b[0], s * .0635, b[1]], .0042, GREEN, N(8, 5)));
    P.matte.push(pipe([[.0, s * .0632, .727], [.035, s * .0632, .690], [.075, s * .0632, .610], [.135, s * .0632, .535], [.215, s * .0632, .522], [.35, s * .0632, .522]], .0028, BLK, N(26, 14), 4)); // the seam under the dome
    for (const x of [.33, .19, .05]) P.metal.push(pea(.006, [x, s * .070, .396], SIL, .6));
    P.matte.push(block(.012, .044, .082, .006, SOFT, [.0, s * .078, R])); P.paint.push(block(.012, .028, .058, .006, GREEN, [.0, s * .084, R]));
    P.matte.push(pipe([[.055, s * .058, .722], [.02, s * .060, .752], [-.015, s * .040, .764], [-.02, 0, .766]], .005, BLK, N(12, 7), 5)); // a hook for a strap
  });
  { const [x, z] = pol(0, R + .068, 141 * D); P.signal.push(block(.046, .034, .018, .006, 0xc90d12, [x - .004, 0, z], -.55)); if (!far) P.matte.push(block(.060, .050, .022, .008, SOFT, [x + .010, 0, z], -.55)); }

  // ---- lettering
  if (!far) both(s => {
    const head = [.822, .784], foot = [.553, .400], w = [head, foot]; DR.push(label(s, ...(s > 0 ? w : [...w].reverse()), .078, .0444, A.word, [.0605, 4.2, 0]));
    DR.push(label(s, s > 0 ? [.262, .618] : [.055, .618], s > 0 ? [.055, .618] : [.262, .618], .172, .0637, A.badge), label(s, s > 0 ? [.400, .464] : [.215, .464], s > 0 ? [.215, .464] : [.400, .464], .037, .0637, A.ride));
    DR.push(label(s, s > 0 ? [.032, .462] : [-.110, .672], s > 0 ? [-.110, .672] : [.032, .462], .098, .0637, A.app)); DR.push(label(s, s > 0 ? [.275, .343] : [.155, .343], s > 0 ? [.155, .343] : [.275, .343], .030, .0757, A.small));
  });
  else both(s => DR.push(label(s, ...(s > 0 ? [[.822, .784], [.553, .400]] : [[.553, .400], [.822, .784]]), .078, .0445, A.word), label(s, s > 0 ? [.262, .618] : [.055, .618], s > 0 ? [.055, .618] : [.262, .618], .172, .0637, A.badge)));
  if (!far) DR.push(sheet((u, v) => { const t = k.lerp(.055, .012, v), n = unit([-.82, 0, .57]); return q([.872 - .60 * t * 1.3 + n[0] * .0515, (.5 - u) * .044, .868 - .80 * t * 1.3 + n[2] * .0515]); }, 1, 1, 0xffffff, [A.app[0] + 330, A.app[1] + 20, 100, 100]));

  // ---- everything that steers
  F.matte.push(bar([steer(.680), 0, .680], [steer(.712), 0, .712], .042, BLK, N(28, 16, 6)), sweep([[steer(.905), 0, .905, .038, .036], [steer(.955), 0, .955, .038, .035], [steer(1.01) + .004, 0, 1.01, .042, .038], [.798, 0, 1.050, .046, .042]], SOFT, { seg: N(26, 14, 5), n: N(14, 7, 2), e: 2.8, ref: [1, 0, .3] }));
  both(s => {
    F.paint.push(sweep([[.905, s * .034, .706, .030, .022], [.925, s * .060, .655, .031, .017], [1.005, s * .068, .490, .028, .015], [1.075, s * .070, .365, .024, .014]], BLUE, { seg: N(20, 12, 4), n: N(18, 9, 2), e: 3.4, ref: [1, 0, .4] }));
    F.matte.push(panel([[1.055, .395, .02], [1.112, .395, .02], [1.135, .335, .03], [1.10, .290, .03], [1.065, .335, .02]], .024, 0x141517, s * .071)); if (far) return;
    F.paint.push(block(.012, .058, .026, .006, GREEN, [1.099, s * .086, R + .006], -.35));
    F.matte.push(panel([[.930, .690, .02], [.825, .610, .05], [.763, .480, .08], [.735, .320, .02], [.742, .285, .006], [.780, .318, .03], [.830, .352, .04], [1.085, .348, .01], [1.085, .382, .01], [1.045, .400, .02], [.985, .500, .03]], .010, 0x141517, s * .044, .003, [[[.940, .610, .02], [.850, .560, .05], [.805, .400, .03], [1.000, .395, .02]]]));
  });
  { const tip = a => R + .032 + .026 * k.clamp((a - 176 * D) / (22 * D), 0, 1) ** 2 + .016 * k.clamp((74 * D - a) / (18 * D), 0, 1) ** 2; F.matte.push(...guard(AXLE, 58 * D, 197 * D, () => R + .004, .042, tip, N(34, 16, 5), 0x141517)); }
  // bar, levers, bell
  both(s => {
    const { Y, at } = T.side(s); F.paint.push(sweep([[.812, .016, 1.030, .017], [.822, .060, 1.036, .0165], [.822, .112, 1.066, .0155], [.804, .160, 1.128, .0150], [.776, .190, 1.158, .0145], [.747, .204, 1.163, .0140]].map(p => [...Y(p), p[3]]), BLK, { seg: N(20, 10, 4), n: N(30, 12, 3) }));
    if (far) { F.matte.push(bar(at(-.034), at(.158), .019, 0x1c1c1e, 5)); return; }
    F.rubber.push(...T.grip(s)); give(F, T.lever(s)); F.matte.push(T.bar(at(-.030), at(-.002), .0205, SOFT, N(26, 12)), pipe([at(-.022, .030, -.008), Y([.876, .150, 1.110]), Y([.882, .100, 1.050]), Y([.850, .050, 1.000])], .003, BLK, N(20, 9), 5)); if (s > 0) give(F, T.bell());
  });
  // the screen, tipped towards the rider: a map and a code above, the speed below in a ring of violet light
  { const f = 38 * D, L = [Math.cos(f), 0, Math.sin(f)], n = [-Math.sin(f), 0, Math.cos(f)], c = [.790, 0, 1.072], place = (y, u, h) => [c[0] + L[0] * u + n[0] * h, y, c[2] + L[2] * u + n[2] * h], on = (...p) => q(place(...p)), w = .046, a0 = -.092, a1 = .098, low = a0 + w, m = N(40, 20, 8);
    const rim = Array.from({ length: m }, (_, i) => { const t = (i + .5) / m * Math.PI * 2, C = Math.cos(t), S = Math.sin(t); return [Math.sign(C) * Math.abs(C) ** (S < 0 ? 1 : .34) * w, S < 0 ? low + S * w : k.lerp(low, a1, S ** .34)]; });
    F.matte.push(k.skin([[0, -.026], [.90, -.026], [1, -.018], [1, .004], [.95, .009], [.90, .0095], [0, .0095]].map(([g, h]) => rim.map(([y, u]) => on(y * g, (u - .003) * g + .003, h))), SOFT, { closeU: true }));
    if (!far) { DF.push(sheet((u, v) => on((.5 - u) * .082, k.lerp(a0 + .006, a1 - .006, v), .0102), 1, 1, 0xffffff, A.screen)); F.signal.push(pipe(Array.from({ length: 15 }, (_, i) => { const t = Math.PI * (1 + i / 14); return place(Math.cos(t) * .0435, low + Math.sin(t) * .0435, .010); }), .0022, 0x7a22ff, N(40, 20), 5)); } }
  basket(); toFork(Object.values(F)); toFork(DF);

  /** A crate with slots, open at the top; the bike's number on its flanks and in front. */
  function basket() {
    const x0 = v => .930 - .004 * v, x1 = v => 1.175 + .050 * v, w = v => .128 + .040 * v, z = v => .765 + .180 * v, r = .035, edge = (v, n) => { const L = [], X0 = x0(v), X1 = x1(v), W = w(v); for (const [cx, cy, a0] of [[X1 - r, W - r, 0], [X0 + r, W - r, 1], [X0 + r, -W + r, 2], [X1 - r, -W + r, 3]]) for (let i = 0; i <= n; i++) { const a = (a0 + i / n) * X; L.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z(v)]); } return L; };
    if (far) { const L = [0, .5, 1].map(v => edge(v, 1).map(q)); F.matte.push(k.skin(L.map(r => [...r].reverse()), BLK, { closeU: true }), k.skin(L, 0x0a0b0c, { closeU: true })); return; }
    const n = N(5, 2), wall = (v0, v1, o) => { const a = edge(v0, n), b = edge(v1, n), hex = 0x131416; for (const s of [0, 1]) { const g = [a, b].map(l => l.map(([x, y, h]) => q([x, y, h]))); if (s) g.forEach((l, i) => l.forEach(p => { const m = edge(i ? v1 : v0, n), c = [(x0(0) + x1(0)) / 2, 0]; p[0] *= .985; p[2] = BASE - (c[0] + (BASE - p[2] - c[0]) * .985); })); F.paint.push(k.skin(s ? g.map(l => [...l].reverse()) : g, hex, { closeU: true })); } };
    wall(0, .12); wall(.90, 1); const lip = edge(1, n); F.paint.push(pipe([...lip, lip[0]], .0065, BLK, N(90, 40), N(8, 5)));
    const X0 = x0(0), X1 = x1(0), flank = (u, v, s) => [k.lerp(x0(v), x1(v), u), s * w(v), z(v)], front = (u, v) => [x1(v), (u - .5) * 2 * w(v), z(v)], back = (u, v) => [x0(v), (u - .5) * 2 * w(v), z(v)], rib = (f, r = .0055) => F.paint.push(bar(f(0), f(1), r, BLK, N(8, 5)));
    for (const s of [-1, 1]) for (const u of [.16, .32, .5, .68, .84]) rib(v => flank(u, v, s)); for (const u of [.16, .33, .5, .67, .84]) { rib(v => front(u, v)); rib(v => back(u, v)); } for (const v of [.52]) for (const s of [-1, 1]) F.paint.push(bar(flank(.12, v, s), flank(.88, v, s), .006, BLK, N(8, 5)));
    for (let i = 0; i < 6; i++) F.paint.push(block(.012, .006, X1 - X0 - .02, .002, BLK, [(X0 + X1) / 2, (i - 2.5) * .042, z(0) + .004])); for (const x of [X0 + .05, (X0 + X1) / 2, X1 - .05]) F.paint.push(block(w(0) * 2 - .02, .006, .014, .002, BLK, [x, 0, z(0)]));
    // number boards
    for (const s of [-1, 1]) { const f = (u, v) => { const p = flank(s > 0 ? 1 - u : u, v, s); return q([p[0], p[1] + s * .007, p[2]]); }; F.paint.push(sheet((u, v) => f(k.lerp(.20, .80, u), k.lerp(.24, .74, v)), 1, 1, 0x0b0c0d)); DF.push(sheet((u, v) => { const p = f(k.lerp(.24, .76, u), k.lerp(.27, .72, v)); p[0] -= s * .0012; return p; }, 1, 1, 0xffffff, A.number)); }
    { const f = (u, v) => { const p = front(1 - u, v); return q([p[0] + .007, -p[1], p[2]]); }; F.paint.push(sheet((u, v) => f(k.lerp(.22, .78, u), k.lerp(.50, .86, v)), 1, 1, 0x0b0c0d)); DF.push(sheet((u, v) => { const p = f(k.lerp(.26, .74, u), k.lerp(.53, .84, v)); p[2] -= .0012; return p; }, 1, 1, 0xffffff, A.front)); }
    F.matte.push(block(.070, .062, .030, .008, SOFT, [x1(.2) + .006, 0, z(.22)])); F.glow.push(block(.046, .026, .008, .004, 0xf2f3ee, [x1(.2) + .023, 0, z(.14)])); F.paint.push(block(.040, .018, .008, .004, 0xc9ccca, [x1(.2) + .023, 0, z(.34)]));
    F.matte.push(block(.060, .100, .040, .008, SOFT, [x0(.4) - .018, 0, z(.42)]), block(.05, .03, .10, .006, SOFT, [.900, 0, .800]));
  }

  const C = T.cranks(); if (!far) C.matte.push(k.cyl(.060, .060, .006, 0x1b1c1e, N(40, 18), .060, 0, 0, 0, 0, X));
  const art = L => L.length ? [k.decal(k.merge(L), 1024, 1024, prints(k), { key: 'cooltra-bike', clear: 1, rough: .34, shiny: true })] : [], hinge = [BB[0] - .075, .235];
  return {
    parts: none(P), extra: art(DR),
    joints: {
      fork: { at: PIV, rot: [TILT, 0, 0], parts: none(F), extra: art(DF) },
      front: { at: inFork(k, [0, R, BASE - AXLE]), parent: 'fork', parts: T.cast({ hub: [.066, .088] }) },
      rear: { at: [0, R, BASE], parts: T.cast({ hub: [.040, .070], turn: .3 }) },
      crank: { at: [0, BB[1], BASE - BB[0]], parts: none(C) },
      stand: { at: [0, hinge[1], BASE - hinge[0]], parts: T.legs(hinge[1]) },
    },
    animate: moves,
  };
}

const GREEN_INK = '#18d95c', prints = k => c => {
  const T = (t, x, y, s, col, al = 'center', w = 700, max) => { c.font = `${w} ${s}px ${k.FONT}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y, max); }, at = (r, f) => { c.save(); c.translate(r[0], r[1]); c.beginPath(); c.rect(0, 0, r[2], r[3]); c.clip(); f(r[2], r[3]); c.restore(); }, W = '#f4f6f8';
  c.clearRect(0, 0, 1024, 1024);
  at(A.word, (w, h) => { const a = h * .74, b = h * .92, wide = a * ratio('cooltra'); mark(c, 'cooltra', 8, h * .06, wide, W); mark(c, 'sign', 8 + wide + h * .42, h * .04, b * ratio('sign'), W, GREEN_INK); });
  at(A.badge, (w, h) => centred(c, 'sign', w * .92, h, W, GREEN_INK));
  at(A.ride, (w, h) => T('Time to ride.', 6, h / 2, 62, W, 'left'));
  at(A.app, (w, h) => { T('Download the app', 6, 36, 46, W, 'left', 700, 312); c.fillStyle = W; for (const [x, t, b] of [[8, 'Get it on', 'Google Play'], [170, 'Download on the', 'App Store']]) { c.beginPath(); c.moveTo(x, 84); c.lineTo(x + 26, 100); c.lineTo(x, 116); c.fill(); T(t, x + 34, 88, 14, W, 'left', 600); T(b, x + 34, 108, 22, W, 'left'); } code(c, k, 330, 20, 100, '#0b4fa8', W); });
  at(A.number, (w, h) => T('01917', w / 2, h / 2 + 4, 92, W)); at(A.front, (w, h) => T('01917', w / 2, h / 2 + 3, 66, W));
  at(A.small, (w, h) => { c.fillStyle = '#101214'; c.fillRect(8, 6, 96, h - 12); c.fillRect(128, 6, 124, h - 12); c.fillStyle = '#c9ccc8'; c.fillRect(134, 30, 54, 18); T('cooltra', 56, h / 2, 20, '#3fcf74'); T('01917', 214, 20, 18, '#c9ccc8'); });
  at(A.screen, (w, h) => {
    const g = c.createLinearGradient(0, 0, w, h * .6); g.addColorStop(0, '#7db4ff'); g.addColorStop(1, '#4f8df0'); c.fillStyle = '#0b0c0e'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, [16, 16, 92, 92]); c.fill(); c.fillStyle = g; c.beginPath(); c.roundRect(12, 12, w - 24, h * .56, 8); c.fill(); code(c, k, 46, 52, 108, '#2c55c9', '#fff'); c.fillStyle = '#36d06a'; c.fillRect(46, 38, 108, 7); mark(c, 'sign', w / 2 - 19, 178, 34, '#fff', GREEN_INK);
    T('0', w / 2 - 6, h * .745, 66, '#e8ecf4', 'center', 600); T('km/h', w / 2 + 40, h * .765, 17, '#aeb6c4'); c.fillStyle = '#5a6272'; for (let i = 0; i < 3; i++) c.fillRect(54 + i * 32, h * .845, 26, 4);
  });
};
