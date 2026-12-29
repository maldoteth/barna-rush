// What the hire bikes of the city share: the measures that a rider needs, tools to draw a bike as one measures it from photographs, and the parts that hands and feet touch. Not a model of its own.
// Bike axes: x forwards from the rear axle, y to the left, z up. q() turns them into the game's.
export const BASE = .55, AXLE = 1.10, BB = [.43, .30], TILT = .324, PIV = [0, .335, -.474];
export const GRIP_IN = [.745, .205, 1.163], GRIP_OUT = [.668, .345, 1.145]; // src/rider.js, src/bike.js and src/hero/acts.js know these too: every bike keeps its grips, saddle and crank here, so that one rider fits them all
export const BLK = 0x0d0e0f, SOFT = 0x17181a, GRIP = 0x1c1c1e, STL = 0x8d9396, SIL = 0xb4b9bc, TYRE = 0x161617;
export const q = ([x, y, z, ...r]) => [-y, z, BASE - x, ...r], dir = ([x, y, z]) => [-y, z, -x];
export const add = (a, b, t = 1) => a.map((v, i) => v + b[i] * t), unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** The middle of the steering axis at height z. */
export const steer = z => BASE - PIV[2] - Math.tan(TILT) * (z - PIV[1]);
const X = Math.PI / 2;

/** detail: -1 the bike she rides, 0 near, 1 far. R: radius of the wheels. */
export function tools(k, detail, R = .335) {
  const { THREE, skin, rod, lathe, box, paint, clamp, lerp, tube } = k, far = detail > 0, fine = detail < 0, N = (a, b, c) => fine ? a : far ? c : b, v3 = a => new THREE.Vector3(...a);
  /** A bar through control points [x, y, z, r1, r2]; r1 is measured towards ref, e above 2 squares it off. */
  const sweep = (c, hex, { seg = 10, n = 16, e = 2, ref = [0, 1, 0], cap = true } = {}) => {
    c = c.map(q); const cu = new THREE.CatmullRomCurve3(c.map(p => v3(p.slice(0, 3))), false, 'centripetal'), rows = [], F = v3(dir(ref)), m = c.length - 1;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = cu.getPoint(u), t = cu.getTangent(u), sx = F.clone().addScaledVector(t, -F.dot(t)).normalize(), sy = t.clone().cross(sx), a = Math.min(m - 1, Math.floor(u * m)), f = u * m - a, g = f * f * (3 - 2 * f), rx = lerp(c[a][3], c[a + 1][3], g), ry = lerp(c[a][4] ?? c[a][3], c[a + 1][4] ?? c[a + 1][3], g), r = [];
      for (let j = 0; j < seg; j++) { const w = (j + .5) / seg * Math.PI * 2, C = Math.cos(w), S = Math.sin(w); r.push(p.clone().addScaledVector(sx, Math.sign(C) * Math.abs(C) ** (2 / e) * rx).addScaledVector(sy, Math.sign(S) * Math.abs(S) ** (2 / e) * ry).toArray()); }
      rows.push(r); if (cap && (i === 0 || i === n)) { const z = Array.from({ length: seg }, () => p.toArray()); i ? rows.push(r.map(o => [...o]), z) : rows.unshift(z, r.map(o => [...o])); }
    }
    return skin(rows, hex, { closeU: true });
  };
  const bar = (a, b, r, hex, seg = N(20, 12, 5), r2 = r) => rod(q(a), q(b), r, hex, r2, seg), pipe = (pts, r, hex, n, seg) => tube(pts.map(q), r, hex, n, seg);
  const rbox = (w, h, d, r, hex, x, y, z, rx = 0, ry = 0, rz = 0) => { if (fine && r >= .012) return k.rbox(w, h, d, r, hex, x, y, z, rx, ry, rz); const a = w / 2, b = h / 2, c = r * .7, S = new THREE.Shape(); [[a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c], [-a + c, -b], [a - c, -b]].forEach((o, i) => S[i ? 'lineTo' : 'moveTo'](...o)); const e = Math.min(r * .5, d * .2), g = new THREE.ExtrudeGeometry(S, { depth: d - e * 2, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 1 }); g.translate(0, 0, -d / 2 + e); return paint(g, hex, x, y, z, rx, ry, rz); };
  /** w across, h up, d along. */
  const block = (w, h, d, r, hex, at, rx = 0, ry = 0, rz = 0) => far || Math.min(w, h, d) < .008 ? box(w, h, d, hex, ...q(at), rx, ry, rz) : rbox(w, h, d, r, hex, ...q(at), rx, ry, rz);
  const pea = (r, at, hex, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, N(12, 6, 5), N(8, 4, 3)); g.scale(sx, sy, sz); return paint(g, hex, ...q(at)); };
  /** A thing built upright on the origin, stood at `at` along the axis `up`. */
  const stand = (g, at, up) => { g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3(dir(unit(up))))); g.translate(...q(at)); return g; };
  /** A surface f(u, v) in game axes: u along the reading direction, v up. reg = [x, y, w, h] on the sheet of pictures. */
  const sheet = (f, nu, nv, hex = 0xffffff, reg, size = 1024) => {
    const rows = []; for (let i = 0; i <= nv; i++) rows.push(Array.from({ length: nu + 1 }, (_, j) => f(j / nu, i / nv))); const g = skin(rows, hex); if (!reg) return g;
    const uv = new Float32Array(nu * nv * 12); let o = 0; for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) for (const [a, b] of [[j, i], [j + 1, i], [j, i + 1], [j + 1, i], [j + 1, i + 1], [j, i + 1]]) { uv[o++] = (reg[0] + a / nu * reg[2]) / size; uv[o++] = 1 - (reg[1] + (1 - b / nv) * reg[3]) / size; }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
  };
  /** From the bike's place into that of its fork, which leans. */
  const toFork = g => { for (const o of [g].flat(4)) if (o) { o.translate(-PIV[0], -PIV[1], -PIV[2]); o.rotateX(-TILT); } return g; };
  /** Round an axle, from straight ahead, up and over: [x, z]. */
  const pol = (x, r, a) => [x + Math.cos(a) * r, R + Math.sin(a) * r];
  /** Mudguard: rows round the wheel, columns from the right edge over the top to the left. rin(a): how far the sides hang down; ro may be a function of the angle, too. */
  const guard = (ax, a0, a1, rin, hw, ro, n, hex = BLK) => {
    const out = typeof ro === 'function' ? ro : () => ro, prof = (a, d) => { const L = [], w = hw - d, r2 = out(a) - d, s = .02; for (const t of far ? [0, 1] : [0, .5, 1]) L.push([w, lerp(rin(a), r2 - s, t)]); const m = N(5, 3, 1); for (let i = 1; i <= m; i++) { const t = i / m * X; L.push([w - s * 1.3 + Math.cos(t) * s * 1.3, r2 - s + Math.sin(t) * s]); } return [...L, ...L.map(([y, r]) => [-y, r]).reverse()]; };
    const surf = (d, back) => { const rows = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), p = prof(a, i % n ? d : 0).map(([y, r]) => { const [x, z] = pol(ax, r, a); return q([x, -y, z]); }); rows.push(back ? p.reverse() : p); } return skin(rows, back ? 0x070708 : hex); };
    return far ? [surf(0)] : [surf(0), surf(.003, true)];
  };
  const rod3 = (a, b, r, hex) => { const A = v3(a), B = v3(b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 3, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return paint(g, hex, ...A.add(B).multiplyScalar(.5).toArray()); };
  /** A profile [across, radius] turned once round an axle. */
  const spin = (sec, n, hex) => { const rows = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; rows.push(sec.map(([x, r]) => [x, Math.sin(a) * r, -Math.cos(a) * r])); } return skin(rows, hex); };
  const hoop = (r0, r1, w, hex) => lathe([[r0, w], [r0, -w], [r1, -w], [r1, w], [r0, w]], hex, 14, 0, 0, 0, 0, 0, -X);
  /** Tyre with its tread and the reflecting line on both sides, round its own axle. */
  const tyre = (n = N(46, 26)) => {
    const d = R - .335, half = (fine ? [[.0165, .298], [.0215, .308], [.0215, .320], [.0165, .3285], [.0105, .3325], [.0085, .3312], [.0035, .3345]] : [[.0165, .298], [.0215, .311], [.0165, .3285], [.0035, .3345]]).map(([x, r]) => [x, r + d]), sec = [...half, ...half.map(([x, r]) => [-x, r]).reverse()];
    const M = [k.shade(spin(sec, n, TYRE), (x, y, z, c) => { const r = Math.hypot(y, z); if (r > .325 + d) c.multiplyScalar((Math.round((Math.atan2(y, z) / 6.2832 + 1) * n) & 1) !== (x > 0 ? 1 : 0) ? 1.7 : .75); })];
    for (const s of [-1, 1]) M.push(spin([[s * .0218, (s > 0 ? .3115 : .3155) + d], [s * .0218, (s > 0 ? .3155 : .3115) + d]], n, 0xb9bab4)); return M;
  };

  /** Saddle on its rails and clamp; at: [shift along x, shift up]. The post runs from post(0) up along its own slope. */
  const ax = unit([-.175, 0, .40]), post = t => add([.262, 0, .685], ax, t), SX = -.052, SZ = .058;
  const saddle = () => {
    const st = far ? [[-.055, .085, 0], [.06, .08, 0], [.262, .015, 0]] : [[-.060, .060, -.004], [-.052, .082, .002], [-.030, .1, .006], [.010, .104, .004], [.050, .090, -.003], [.095, .063, -.008], [.140, .040, -.009], [.190, .029, -.006], [.235, .024, -.003], [.256, .017, -.007], [.262, .009, -.014]], m = N(24, 12, 6), top = .987 + SZ;
    const rows = st.map(([x, w, dy]) => Array.from({ length: m }, (_, j) => { const a = (j + .5) / m * Math.PI * 2, C = Math.cos(a), S = Math.sin(a), dip = far ? 0 : .008 * Math.exp(-((C * w / .017) ** 2)) * (S > 0 ? 1 : 0); return q([x + SX, C * w, top + dy - .014 + (S > 0 ? S ** .7 * .02 - dip : -((-S) ** .6) * (.026 + w * .16))]); }));
    rows.unshift(rows[0].map(() => q([-.063 + SX, 0, top - .03]))); rows.push(rows.at(-1).map(() => q([.264 + SX, 0, top - .034]))); const o = { leather: [skin(rows, 0x101011, { closeU: true })], metal: [], matte: [] }; if (far) return o;
    for (const s of [-1, 1]) o.metal.push(pipe([[.215 + SX, s * .010, top - .045], [.14 + SX, s * .020, top - .062], [.05 + SX, s * .024, top - .062], [-.035 + SX, s * .055, top - .045]], .0035, STL, 12, 6));
    o.matte.push(block(.06, .03, .05, .008, BLK, [post(.33)[0], 0, post(.33)[2] - .004])); return o;
  };

  /** Grips, brake levers and the bell. Each works along the grip of one side, s = 1 the left. */
  const side = s => { const Y = p => [p[0], p[1] * s, p[2]], a = Y(GRIP_IN), b = Y(GRIP_OUT), way = unit(add(b, a, -1)), ahead = unit(cross(way, [0, 0, 1]).map(v => v * s)); return { Y, a, b, way, ahead, at: (u, f = 0, h = 0) => add(add(add(a, way, u), ahead, f), [0, 0, 1], h), along: (prof, hex, n) => stand(lathe(prof, hex, n), a, way) }; };
  const grip = s => { const { along } = side(s), p = [[0, 0], [.0168, .0002]], m = N(18, 6); for (let i = 0; i < m; i++) { const u = .006 + i * .132 / m, w = .132 / m, r = .0178 + .0012 * clamp((u - .11) / .03, 0, 1); p.push([r - .0009, u], [r + .0004, u + w * .3], [r + .0004, u + w * .7]); } return [along([...p, [.0170, .1385]], GRIP, N(20, 10)), along([[.017, .138], [.0196, .1385], [.0204, .1405], [.0204, .1525], [.0190, .1565], [.0152, .1582], [.0105, .1586], [.0100, .1575], [0, .1575]], SOFT, N(32, 10))]; };
  /** A clamp under the bar, then a long flat blade in front of the fingers: { matte, metal, paint }, and lev(forwards, along, up) for what is fixed to it. */
  const lever = (s, hex = BLK) => {
    const { at, way, ahead } = side(s), piv = at(-.018, .026, -.004), lev = (f, w, h = 0) => add(add(add(piv, ahead, f), way, w), [0, 0, 1], h);
    return { lev, matte: [sweep([[...at(-.030, .010), .0165, .011], [...at(-.020, .022, -.003), .0145, .010], [...lev(.010, .004), .0115, .008]], SOFT, { seg: N(20, 8), n: N(8, 2), e: 3, ref: [0, 0, 1] })], metal: [bar(lev(.006, .004, -.011), lev(.006, .004, .0095), .0042, SIL, N(14, 7))],
      paint: [sweep([[...lev(.002, .002), .0062, .0120], [...lev(.018, .018), .0052, .0120], [...lev(.030, .060, -.002), .0042, .0105], [...lev(.031, .110, -.004), .0038, .0100], [...lev(.028, .143, -.005), .0040, .0095], [...lev(.0265, .152, -.005), .0032, .0065]], hex, { seg: N(14, 6), n: N(26, 7), e: 3.2, ref: [0, 0, 1] })] };
  };
  const bell = () => {
    const a = GRIP_IN, way = unit(add(GRIP_OUT, a, -1)), up = [.10, 0, .995], base = add(add(a, way, -.012), up, .019), put = (g, h = 0) => stand(g, add(base, up, h), up), n = N(44, 14), t = N(36, 0), o = { matte: [], paint: [], metal: [] };
    o.matte.push(put(lathe([[.0150, -.004], [.0215, .0005], [.0228, .002], [.0228, .011], [.0205, .0125]], SOFT, n))); for (let i = 0; i < t; i++) { const g = box(.0013, .0085, .0016, 0x232426, 0, .0065, .0231); g.rotateY(i / t * Math.PI * 2); o.matte.push(put(g)); }
    o.paint.push(put(lathe([[.0200, .0125], [.0212, .0132], [.0212, .0165], [.0203, .021], [.0180, .0262], [.0138, .0303], [.0075, .0327], [0, .0333]], BLK, n))); o.metal.push(put(lathe([[.0046, .0328], [.0046, .0345], [.0030, .0353], [0, .0354]], SIL, N(20, 10))));
    o.matte.push(bar(add(base, up, .006), add(add(add(base, up, .009), unit([-1, .3, 0]), .031), [0, 0, 0]), .0040, SOFT, N(12, 7), .0052)); return o;
  };
  /** Both crank arms and pedals round their own middle; the right-hand pedal is forward at zero. */
  const cranks = () => {
    const C = { metal: [], matte: [] };
    for (const s of [-1, 1]) {
      const d = -s; if (far) { C.metal.push(box(.012, .02, .17, STL, s * .1, 0, d * .085)); C.matte.push(box(.095, .022, .08, BLK, s * .15, 0, d * .17)); continue; }
      C.metal.push(paint(arm([[s * .078, 0, d * -.014, .008, .017], [s * .088, 0, d * .04, .008, .014], [s * .094, 0, d * .12, .007, .012], [s * .096, 0, d * .17, .008, .015], [s * .096, 0, d * .183, .006, .01]]), 0xb4b8ba), k.cyl(.017, .017, .02, STL, N(20, 12), s * .088, 0, 0, 0, 0, X), k.cyl(.0055, .0055, .1, SIL, 8, s * .15, 0, d * .17, 0, 0, X));
      C.matte.push(rbox(.095, .026, .022, .007, BLK, s * .156, 0, d * .17 - .036), rbox(.095, .026, .022, .007, BLK, s * .156, 0, d * .17 + .036), rbox(.095, .018, .03, .006, 0x232629, s * .156, 0, d * .17), rbox(.012, .026, .086, .005, BLK, s * .112, 0, d * .17), rbox(.012, .026, .086, .005, BLK, s * .2, 0, d * .17));
      for (const e of [-1, 1]) { C.matte.push(box(.05, .013, .004, 0xd98410, s * .156, 0, d * .17 + e * .0475)); for (let i = 0; i < 5; i++) C.metal.push(k.cyl(.0018, .0022, .004, SIL, 5, s * .156 + (i - 2) * .019, .0145, d * .17 + e * .036)); }
    }
    return C;
  };
  const arm = c => sweep(c.map(([x, y, z, a, b]) => [BASE - z, -x, y, a, b]), 0xffffff, { seg: N(10, 6), n: N(8, 4), e: 2.6 });
  /** Corners [x, z, radius] of a side view, rounded. */
  const rounded = (pts, n = N(6, 4, 1)) => pts.flatMap((p, i) => { const r = p[2] || 0; if (!r || far) return [[p[0], p[1]]]; const o = [pts.at(i - 1), pts[(i + 1) % pts.length]].map(w => { const d = Math.hypot(w[0] - p[0], w[1] - p[1]), m = Math.min(r, d * .48) / d; return [p[0] + (w[0] - p[0]) * m, p[1] + (w[1] - p[1]) * m]; }); return Array.from({ length: n + 1 }, (_, j) => { const u = j / n, e = 1 - u; return [0, 1].map(c => e * e * o[0][c] + 2 * e * u * p[c] + u * u * o[1][c]); }); });
  /** A plate cut to a side view [[x, z, radius], ...], d thick, its middle y to the left. */
  const panel = (pts, d, hex, y = 0, bevel = far ? 0 : .004, holes = []) => k.put(k.plate(rounded(pts), d, hex, far ? [] : holes.map(h => rounded(h)), bevel), { rot: [0, X, 0], at: [-y, 0, BASE] });
  /** Lettering on the flank of side s, y from the middle, h high, along the line from a to b: [x, z] where the first and the last letter stand as one reads. round: [half the depth of the beam, how square it is, how far the line lies from its middle towards the heads of the letters], and the letters follow the beam instead of lying before it like a card. */
  const label = (s, a, b, h, y, reg, round) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), bent = round && !far, out = d => bent ? (y - .0014) * Math.max(0, 1 - Math.min(1, Math.abs(d + round[2]) / round[0]) ** round[1]) ** (1 / round[1]) + .0014 : y; return sheet((u, v) => { const d = (v - .5) * h; return q([a[0] + dx * u + s * dz / l * d, s * out(d), a[1] + dz * u - s * dx / l * d]); }, 1, bent ? N(12, 8) : 1, 0xffffff, reg); };
  const spoke = (a, r0, r1, off, w, d, hex, across = 0) => { const g = far ? box(d, r1 - r0, w, hex) : rbox(d, r1 - r0, w, .004, hex, 0, 0, 0); g.translate(across, (r0 + r1) / 2, off); g.rotateX(a); return g; };
  /** Wheel cast in one piece with pairs of spokes. hub: [radius, width]. */
  const cast = ({ hex = 0x1b1c1e, pairs = 6, hub = [.05, .06], turn = 0 } = {}) => {
    const d = R - .335, M = []; if (far) { for (let i = 0; i < pairs; i++) M.push(spoke(i / pairs * 6.2832 + turn, 0, .27 + d, 0, .034, .012, hex)); return { rubber: [hoop(.300 + d, R, .02, TYRE)], matte: [hoop(.262 + d, .300 + d, .014, hex), k.cyl(hub[0], hub[0], hub[1], hex, 8, 0, 0, 0, 0, 0, X), ...M] }; }
    M.push(spin([[.0165, .302], [.0185, .294], [.0165, .268], [.010, .258], [-.010, .258], [-.0165, .268], [-.0185, .294], [-.0165, .302]].map(([x, r]) => [x, r + d]).reverse(), N(60, 30), hex));
    for (let i = 0; i < pairs; i++) for (const e of [-1, 1]) M.push(spoke(i / pairs * 6.2832 + turn + e * .035, .03, .264 + d, e * .019, .015, .017, hex));
    M.push(motor(hub, hex)); return { rubber: tyre(), matte: M, paint: [light(.234 + d, 2.6, 0xe07c0a)] };
  };
  const motor = ([r, w], hex) => { const h = w / 2; return lathe([[.012, -h - .012], [.03, -h - .008], [r * .72, -h], [r * .94, -h + .006], [r, -h + .016], [r, h - .016], [r * .94, h - .006], [r * .72, h], [.03, h + .008], [.012, h + .012]], hex, N(40, 18), 0, 0, 0, 0, 0, -X); };
  /** The long reflector near the rim, hex its colour. */
  const light = (r, a, hex) => { const b = new THREE.SphereGeometry(1, N(18, 8), N(10, 5)); b.scale(.012, .015, .042); b.translate(0, r, 0); b.rotateX(a); return paint(b, hex); };
  /** Wheel with wire spokes. */
  const wire = ({ rim = 0x1c1d1f, thread = 0x2c2e30, hub = [.045, .06], hex = 0x141516, reflect = 0xc9ccc8 } = {}) => {
    const d = R - .335; if (far) return { rubber: [hoop(.300 + d, R, .02, TYRE)], matte: [hoop(.280 + d, .300 + d, .013, rim), k.cyl(hub[0], hub[0], hub[1], hex, 8, 0, 0, 0, 0, 0, X)] };
    const S = [], n = N(36, 24); for (let i = 0; i < n; i++) { const s = i & 1 ? 1 : -1, a = i / n * Math.PI * 2, b = a + ((i >> 1) & 1 ? .34 : -.34); S.push(rod3([s * hub[1] * .42, Math.sin(b) * hub[0] * .92, Math.cos(b) * hub[0] * .92], [s * .003, Math.sin(a) * (.279 + d), Math.cos(a) * (.279 + d)], .0013, thread)); }
    return { rubber: tyre(), metal: S, matte: [spin([[.0155, .300], [.0155, .285], [.008, .276], [-.008, .276], [-.0155, .285], [-.0155, .300]].map(([x, r]) => [x, r + d]).reverse(), N(46, 24), rim), motor(hub, hex)], paint: [light(.22 + d, 2.5, reflect)] };
  };
  /** The stand on two legs, round its hinge under the crank: long = how far it is to the ground. */
  const legs = (long, hex = 0x17181a) => { const L = []; for (const s of [-1, 1]) { const foot = [s * .115, -long + .012, .012]; L.push(rod([s * .022, 0, 0], foot, .0095, hex, .0085, N(12, 7, 3))); if (!far) L.push(rod(foot, [s * .13, -long + .009, .045], .0095, hex, .0085, N(10, 6, 3))); } if (!far) L.push(k.cyl(.013, .013, .085, hex, 10, 0, 0, 0, 0, 0, X)); return { matte: L }; };
  /** Chain, its two wheels and the arm on the right; y0 how far out it runs. */
  const chain = (y0 = .052) => { const at = [[-.044, .028], [.044, -.026]]; if (far) return { metal: at.map(([a, b]) => bar([BB[0], -y0, BB[1] + a], [0, -y0, R + b], .004, 0x55585a, 3)) }; return { metal: [...at.map(([a, b]) => pipe([[BB[0], -y0, BB[1] + a], [.215, -y0, (R + BB[1]) / 2 + (a + b) / 2 - .002], [0, -y0, R + b]], .0042, 0x55585a, N(20, 8), 4)), lathe([[.012, y0 - .006], [.028, y0 - .006], [.029, y0 + .004], [.012, y0 + .004]], 0x6d7072, N(26, 12), 0, R, BASE, 0, 0, -X)], matte: [bar([BB[0], -.050, BB[1]], [BB[0], .050, BB[1]], .040, BLK, N(32, 16))] }; };
  return { far, fine, N, v3, sweep, bar, pipe, rbox, block, pea, stand, sheet, toFork, pol, guard, rod3, spin, hoop, tyre, ax, post, saddle, side, grip, lever, bell, cranks, arm, rounded, panel, label, spoke, cast, wire, motor, legs, chain };
}

/** Adds the lists of `more` to those of `into`, slot by slot. */
export const give = (into, more) => { for (const s in more) if (Array.isArray(more[s])) (into[s] ??= []).push(...more[s]); return into; };
/** Slots without a shape in them would each cost a draw. */
export const none = o => { for (const n in o) if (!o[n].length) delete o[n]; return o; };
/** A place on the bike as the fork's own frame counts it. */
export const inFork = (k, p) => new k.THREE.Vector3(...p).sub(new k.THREE.Vector3(...PIV)).applyAxisAngle(new k.THREE.Vector3(1, 0, 0), -TILT).toArray();
/** Fork, wheels, crank and the stand on two legs, moved by { steer, roll, crank, ride }. Without `ride` the bike stands parked. */
export const moves = (J, t, s) => { J.fork.rotation.y = -(s.steer || 0); J.front.rotation.x = J.rear.rotation.x = -(s.roll || 0); J.crank.rotation.x = -(s.crank || 0); if (J.stand) J.stand.rotation.x = -1.32 * (s.ride || 0); };
