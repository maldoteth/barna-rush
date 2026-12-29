import { mirror, rod, cyl, ball, lathe, box, put } from '../../kit.js';
import { mix, sheet, pipe } from './lines.js';
import { pad, hoop } from './boat.js';

export const STEEL = 0xd3d7da, WHITE = 0xf2f1ec, TEAK = 0x9a7c58, BLACK = 0x15171a;
export const LINES = [0xb3242c, 0x2f5fa8, 0xe8e4d6, 0x2f7a4a, 0x23262b, 0xd9a024];
/** put() for lists within lists. */
export const set = (shapes, place) => put([shapes].flat(5).filter(Boolean), place);
const ring = (at, r, y, n) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2; return [at[0] + Math.cos(a) * r, at[1] + y, at[2] + Math.sin(a) * r]; });

/** A self-tailing winch with black drum; `rope` winds a coloured sheet round it. The close version adds the handle and the jaws. */
export function winch(b, [x, y, z], s = 1, { rope, handle = false, bright = false } = {}) {
  if (b.far) return;
  const n = b.close ? b.few ? 12 : 18 : b.lite ? 6 : 8, drum = [[.078, 0], [.078, .022], [.05, .045], [.047, .1], [.06, .118]], jaws = [[.06, .118], [.072, .128], [.055, .136], [.072, .144], [.066, .156], [0, .16]];
  b.add(bright ? 'chrome' : 'gel', set(lathe(drum, bright ? STEEL : BLACK, n), { at: [x, y, z], scale: s }));
  b.add('chrome', set(lathe(b.close ? jaws : [[.06, .118], [.072, .14], [.06, .158], [0, .16]], STEEL, n), { at: [x, y, z], scale: s }));
  if (rope !== undefined) b.fine('cloth', () => Array.from({ length: 4 }, (_, i) => pipe(ring([x, y, z], .056 * s, (.052 + i * .013) * s, 14), .0065 * s, rope, 5)));
  if (handle) b.fine('chrome', () => set([rod([0, .16, 0], [.24, .19, .05], .009, STEEL, .008, 6), cyl(.016, .018, .12, BLACK, 8, .24, .25, .05)], { at: [x, y, z], scale: s }));
}

/** A bank of rope clutches with coloured levers, its lines leading forward to `lead` [x, y, z]. */
export function clutches(b, [x, y, z], n = 4, { lead, turn = 0 } = {}) {
  if (b.far) return;
  const w = n * .038;
  b.add('gel', set(pad(w, .05, .16, BLACK, 0, 0, 0, { soft: .012 }), { at: [x, y, z], rot: [0, turn, 0] }));
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * .038, hex = LINES[i % LINES.length];
    b.fine('gel', () => set(pad(.026, .018, .12, i % 2 ? 0x2b2e33 : 0xc9ccce, 0, 0, 0, { soft: .006 }), { at: [x + dx, y + .052, z - .01], rot: [.12, turn, 0] }));
    if (lead && (b.close || i % 2 === 0)) b.add('cloth', pipe([[x + dx, y + .022, z + .3], [x + dx, y + .022, z - .08], [lead[0] + dx * .9, lead[1], lead[2]]], b.close ? .0055 : .008, hex, b.close ? 5 : 3));
  }
}

/** A rope made up in a hank and hung up: over a winch, a rail, a halyard. `turn` about the upright. */
export function hank(b, [x, y, z], hex = 0xe8e4d6, { long = .4, turn = 0, wide = .11 } = {}) {
  if (b.far) return;
  const loops = b.close ? b.few ? 4 : 5 : 2, r = b.close ? .008 : .016;
  b.add('cloth', set(Array.from({ length: loops }, (_, i) => { const w = wide * (.8 + .1 * i), l = long * (.86 + .05 * i); return pipe(Array.from({ length: b.close ? 15 : 9 }, (_, j, { length } = { length: b.close ? 14 : 8 }) => { const a = j / length * Math.PI * 2; return [Math.sin(a) * w * (.55 + .45 * (1 - Math.cos(a)) / 2), -(1 - Math.cos(a)) / 2 * l, (i - loops / 2) * r * 1.5 + Math.sin(a * 2 + i) * .008]; }), r, hex, b.close ? 5 : 4); }), { at: [x, y, z], rot: [0, turn, 0] }));
  b.fine('cloth', () => Array.from({ length: 4 }, (_, i) => pipe(ring([x, y - long * .28 - i * .015, z], .03, 0, 8), .008, hex, 4)));
}

/** A rope laid down in a flat spiral on deck. */
export function spiral(b, [x, y, z], hex = 0xe8e4d6, r = .2) {
  if (b.far) return;
  const turns = b.close ? 7 : 3, n = turns * (b.close ? 14 : 9), t = r / turns / 2;
  b.add('cloth', pipe(Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = u * turns * Math.PI * 2, q = mix(.03, r, u); return [x + Math.cos(a) * q, y + t, z + Math.sin(a) * q]; }), t, hex, b.close ? 5 : 3));
}

/** Steering wheel of a yacht, facing the bow: thin rim in black leather, five spokes. */
export function wheel(b, [x, y, z], r = .45, { spokes = 5, rim = BLACK, cover } = {}) {
  if (b.far) return b.add('gel', set(hoop(r, .022, rim, 7, 3), { at: [x, y, z] }));
  const at = { at: [x, y, z], rot: [-.09, 0, 0] };
  if (cover !== undefined) return b.add('canvas', set([-1, 1].map(s => lathe([[0, s * .05], [r * .6, s * .05], [r * 1.03, s * .022], [r * 1.05, 0]], cover, 20)), { at: [x, y, z], rot: [Math.PI / 2 - .09, 0, 0] }));
  b.add('leather', set(hoop(r, .0165, rim, b.close ? 40 : b.lite ? 16 : 22, b.close ? 8 : b.lite ? 4 : 5), at));
  b.add('chrome', set(Array.from({ length: spokes }, (_, i) => { const a = i / spokes * Math.PI * 2 + .3; return rod([0, 0, -.06], [Math.cos(a) * r, Math.sin(a) * r, 0], .008, STEEL, .008, b.close ? 6 : 3); }), at), set(cyl(.045, .05, .07, STEEL, b.close ? 14 : 7), { at: [x, y, z - .07], rot: [Math.PI / 2, 0, 0] }));
}

/** The stand before a wheel: a tapered pod with chart plotter, compass, throttle to starboard and a grab rail. Its foot is at y, the hub of the wheel at `hub`. */
export function pedestal(b, [x, y, z], hub, { w = .3, plotter = true, compass = true, throttle = 1 } = {}) {
  const h = hub - y + .08;
  b.add('gel', b.far ? box(w, h, .3, WHITE, x, y + h / 2, z) : pad(w, h, .3, WHITE, x, y, z, { soft: .06, taper: .3 }));
  if (b.far) return;
  if (compass) { b.add('gel', lathe([[.085, 0], [.085, .03], [.07, .045]], BLACK, b.close ? 16 : 8, x, y + h, z + .02)); b.add('pane', lathe([[.07, .045], [.06, .085], [.035, .11], [0, .118]], 0x0b0d0f, b.close ? 16 : 8, x, y + h, z + .02)); }
  if (plotter) { b.add('gel', set(pad(.25, .16, .04, BLACK, 0, -.08, 0, { soft: .012 }), { at: [x, y + h + .1, z - .1], rot: [-.35, 0, 0] })); b.fine('pane', () => set(box(.21, .12, .006, 0x0b1a26), { at: [x, y + h + .1, z - .075], rot: [-.35, 0, 0] })); }
  b.add('chrome', pipe([[x - w * .42, y + h * .72, z - .13], [x - w * .42, y + h + .2, z - .17], [x + w * .42, y + h + .2, z - .17], [x + w * .42, y + h * .72, z - .13]], .012, STEEL, b.close ? 7 : 4));
  if (throttle) { b.add('chrome', set([cyl(.045, .045, .03, STEEL, 10, 0, 0, 0, 0, 0, Math.PI / 2), rod([.03, 0, 0], [.05, .16, -.02], .009, STEEL, .009, 5)], { at: [x + throttle * w * .45, y + h * .62, z + .02], scale: [throttle, 1, 1] })); b.add('rubber', ball(.02, BLACK, x + throttle * (w * .45 + .05), y + h * .62 + .17, z)); }
}

/** An oval aluminium stanchion socket with its post; wires run through at `at` heights. */
export function stanchion(b, [x, y, z], h = .62, lean = .02) {
  const s = Math.sign(x) || 1;
  b.add('chrome', rod([x, y, z], [x + s * lean, y + h, z], .0125, STEEL, .011, b.close ? b.few ? 6 : 8 : 4));
  b.fine('chrome', () => [cyl(.02, .024, .07, STEEL, b.few ? 7 : 10, x, y + .035, z), box(.07, .008, .09, STEEL, x, y + .004, z), b.few ? null : ball(.0135, STEEL, x + s * lean, y + h, z)]);
}

/** Fender with moulded eye and line; `sock` dresses it in a knitted cover, as boats of a club wear them. */
export function fender(b, [ax, ay, az], x, low, { r = .11, long = .58, hex = 0xf0efe9, sock, line = 0x23262b } = {}) {
  if (b.far) return;
  const n = b.close ? b.few ? 11 : 14 : b.lite ? 6 : 8, body = [[.02, -.5], [.55, -.47], [.92, -.4], [1, -.32], [1, .32], [.92, .4], [.55, .47], [.22, .5]].map(([a, c]) => [a * r, c * long]);
  if (sock === undefined) b.add('rubber', lathe(b.close ? body : body.filter((_, i) => i !== 1 && i !== 6), hex, n, x, low, az));
  else { b.add('cloth', lathe([[.3, -.485], [.94, -.41], [1.04, -.3], [1.04, .32], [.6, .45], [.25, .49]].map(([a, c]) => [a * r, c * long]), sock, n, x, low, az)); b.fine('rubber', () => [lathe([[0, -.52], [.32, -.485]].map(([a, c]) => [a * r, c * long]), hex, 8, x, low, az)]); }
  b.add('rubber', lathe([[.24, .47], [.2, .6]].map(([a, c]) => [a * r, c * long]), sock === undefined ? 0x2f5fa8 : hex, b.close ? 8 : 5, x, low, az));
  b.add('cloth', pipe([[ax, ay, az], [mix(ax, x, .7), mix(ay, low + long * .6, .35), az], [x, low + long * .58, az]], .006, line, 3));
  b.fine('cloth', () => [0, .02, .04].map(d => set(hoop(.022, .006, line, 8, 4), { at: [ax, ay - d, az], rot: [Math.PI / 2, 0, 0] })));
}

/** A horseshoe lifebuoy in its bracket on a rail, with reflecting tape; `turn` 0 faces aft. */
export function horseshoe(b, at, turn = 0, hex = 0xe8b21c) {
  if (b.far) return;
  const n = b.close ? 18 : 9, arc = Array.from({ length: n + 1 }, (_, i) => { const a = mix(-.62, Math.PI + .62, i / n); return [Math.cos(a) * .21, Math.sin(a) * .23 + .02, 0]; });
  b.add('cloth', set(pipe(arc, u => .058 * (u < .02 || u > .98 ? .7 : 1), hex, b.close ? 8 : 5, true), { at, rot: [0, turn, 0], scale: [1, 1, .8] }));
  b.fine('cloth', () => set([.18, .5, .82].map(u => { const p = arc[Math.round(u * n)], q = arc[Math.round(u * n) + 1] ?? arc.at(-1); return pipe([p, q.map((v, k) => mix(p[k], v, .6))], .0605, 0xe6e8e8, 8); }), { at, rot: [0, turn, 0], scale: [1, 1, .8] }));
}

/** A hinged ladder of steel tube with wooden treads, folded up against the stern; at: middle of its foot. */
export function ladder(b, [x, y, z], { h = 1.0, w = .36, steps = 4, lean = 0 } = {}) {
  if (b.far) return;
  const side = [-1, 1].map(s => rod([x + s * w / 2, y, z], [x + s * w / 2, y + h, z + lean], .0125, STEEL, .0125, b.close ? 7 : 4));
  b.add('chrome', side); b.add('timber', Array.from({ length: steps }, (_, i) => { const u = (i + .5) / steps; return box(w, .03, .05, 0xa87443, x, y + h * u, z + lean * u + .015); }));
}

/** A deck hatch: aluminium frame, dark acrylic, and close by the handles and hinges. */
export function hatch(b, [x, y, z], w = .5, d = .5, { tilt = 0, flush = false, roll = 0 } = {}) {
  if (b.far) return b.add('pane', set(box(w, .03, d, 0x14191d), { at: [x, y + .02, z], rot: [tilt, 0, roll] }));
  const place = { at: [x, y, z], rot: [tilt, 0, roll] };
  if (!flush) b.add('gel', set(pad(w + .07, .035, d + .07, 0xc9ccce, 0, 0, 0, { soft: .012 }), place));
  b.add('pane', set(b.close ? pad(w, flush ? .012 : .045, d, 0x171d22, 0, 0, 0, { soft: .01 }) : box(w, flush ? .02 : .09, d, 0x171d22), place));
  b.fine('gel', () => set([-1, 1].flatMap(s => [box(.05, .012, .03, BLACK, s * w * .3, flush ? .016 : .05, d * .4), box(.07, .02, .03, 0xb9bec1, s * w * .3, .02, -d / 2 - .02)]), place));
}

/** Anchor in its roller at the stem: `kind` delta or bruce. Its shank lies aft along the roller. */
export function anchor(b, [x, y, z], s = 1) {
  if (b.far) return;
  const plate = [[[0, 0, -.34], [.19, .05, .02], [.1, .02, .16]], [[0, -.17, .02], [.05, -.1, .1], [.03, -.05, .16]]];
  b.add('metal', set([rod([0, .05, .55], [0, .03, .02], .022, 0xb5babd, .02, 6), rod([0, .03, .02], [0, -.1, -.12], .026, 0xb5babd, .02, 6), mirror(sheet(plate, 0xa9aeb1)), mirror(sheet(plate, 0x9ca1a4, true))], { at: [x, y, z], scale: s }));
  b.add('chrome', set([box(.012, .1, .5, STEEL, .06, 0, .25), box(.012, .1, .5, STEEL, -.06, 0, .25), cyl(.03, .03, .1, BLACK, 8, 0, -.02, .04, 0, 0, Math.PI / 2)], { at: [x, y, z], scale: s }));
  b.fine('metal', () => set(Array.from({ length: 14 }, (_, i) => set(hoop(.017, .0045, 0xb5babd, 8, 4), { at: [0, .045 - i * .002, .58 + i * .034], rot: [i % 2 ? Math.PI / 2 : 0, Math.PI / 2, 0], scale: [1.4, 1, 1] })), { at: [x, y, z], scale: s }));
}

/** An outboard with cowling, band, leg, plate and propeller, its bracket at [x, y, z]; the boat lies ahead (-z). `s` 1 is a motor of some 150 horsepower, `tilt` lifts the leg. */
export function outboard(b, [x, y, z], s = 1, { hex = 0x15171a, band = 0xc9ccce, tilt = 0, accent } = {}) {
  const round = (rows, colour, n = b.close ? 20 : b.far ? 6 : 12, e = .62) => sheet((b.far ? rows.filter((_, i) => i % 2 === 0 || i === rows.length - 1) : rows).map(([yy, w, front, back]) => Array.from({ length: n + 1 }, (_, j) => { const a = j / n * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), f = v => Math.sign(v) * Math.abs(v) ** e; return [f(c) * w, yy, (front + back) / 2 + f(q) * (back - front) / 2]; })), colour, true, true);
  const place = { at: [x, y, z], rot: [-tilt, 0, 0], scale: s };
  const cowl = round([[.1, 0, .2, .3], [.1, .19, -.02, .5], [.2, .215, -.05, .55], [.4, .22, -.05, .57], [.56, .2, -.03, .55], [.68, .15, .03, .47], [.73, .08, .12, .36], [.74, 0, .2, .28]], hex), leg = round([[-.86, .04, .13, .34], [-.5, .05, .1, .36], [-.12, .075, .06, .4], [.1, .1, .02, .44]], hex);
  b.add('gel', set([cowl, leg], place)); if (b.far) return;
  b.add('gel', set([round([[.235, .2175, -.054, .556], [.262, .2185, -.054, .559]], band), box(.24, .34, .1, 0x24272a, 0, -.02, -.02), sheet([[[-.14, -.5, .08], [.14, -.5, .08]], [[-.1, -.49, .56], [.1, -.49, .56]]], hex), sheet([[[-.14, -.5, .08], [.14, -.5, .08]], [[-.1, -.49, .56], [.1, -.49, .56]]], hex, true), set(round([[-.3, .001, -.01, .01], [-.22, .055, -.055, .055], [.12, .06, -.06, .06], [.22, .045, -.045, .045]], hex, 8, 1), { at: [0, -.78, .24], rot: [Math.PI / 2, 0, 0] }), sheet([[[0, -.82, .1], [0, -.82, .3]], [[0, -1.02, .2], [0, -1.0, .3]]], hex), sheet([[[0, -.82, .1], [0, -.82, .3]], [[0, -1.02, .2], [0, -1.0, .3]]], hex, true)], place));
  b.add('metal', set(Array.from({ length: 3 }, (_, i) => { const a = i / 3 * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), P = (r, t, d) => [c * r - q * t, -.78 + q * r + c * t, .47 + d]; const B = [[P(.05, -.03, -.03), P(.05, .03, .03)], [P(.13, -.08, -.03), P(.13, .07, .05)], [P(.18, -.03, 0), P(.18, .04, .03)]]; return [sheet(B, 0x3a3e42), sheet(B, 0x3a3e42, true)]; }).flat(), place));
  if (accent !== undefined) b.fine('gel', () => set(round([[.5, .2095, -.036, .557], [.53, .206, -.034, .554]], accent), place));
  b.fine('gel', () => set([box(.3, .012, .012, 0x3a3e42, 0, .1, -.06), mirror(box(.004, .05, .2, accent ?? band, .2195, .33, .24)), box(.09, .06, .01, 0x0b0d0f, 0, .6, .5)], place));
  b.fine('rubber', () => set(mirror(pipe([[.09, .06, -.02], [.14, .02, -.2], [.1, -.12, -.34]], .014, BLACK, 5)), place));
}

/** Cloth stretched over bows, in two skins with a hem; rows as sheet(). `seams` are drawn close by. */
export function canvasOn(b, rows, { slot = 'canvas', hex = 0xffffff } = {}) {
  b.add(slot, sheet(rows, hex, true));
  if (!b.far) b.add(slot, sheet(rows.map(r => r.map(([x, y, z]) => [x * .992, y - .012, z])), hex));
  b.fine(slot, () => rows.filter((_, i) => i % 2 === 0).map(r => pipe(r.map(([x, y, z]) => [x * 1.002, y + .003, z]), .0035, 0xd8d8d2, 3)));
}

/**
 * A sprayhood over the companionway: its foot on the roof at `y`, from z0 (forward) to z1 (aft edge), windows in front and at both sides.
 * `up` false: folded down in front of the hatch under its cover.
 */
export function sprayhood(b, { z0, z1, y, half, high = .75, slot = 'canvas', hex = 0xffffff, up = true, drop = 0 }) {
  const n = b.far ? 3 : b.close ? 10 : 6, m = b.far ? 6 : b.close ? 20 : 12, S = v => Math.sign(v) * Math.abs(v) ** .62;
  if (!up) { const arc = u => Array.from({ length: m + 1 }, (_, j) => { const a = j / m * Math.PI; return [-S(Math.cos(a)) * half, y + .06 + Math.abs(Math.sin(a)) ** .6 * .12, z0 + .22 + .42 * (1 - Math.abs(Math.sin(a)) ** .6)]; }); return b.add(slot, pipe(arc(0), .075, hex, b.far ? 4 : 8, true)); }
  const arch = (u, lift = 0) => Array.from({ length: m + 1 }, (_, j) => { const a = j / m * Math.PI, k = Math.sin(Math.min(1, u * 1.35 + .02) * Math.PI / 2) ** .75, w = half * mix(.9, 1, u) + lift, base = y - drop * u; return [-S(Math.cos(a)) * w, base + Math.abs(Math.sin(a)) ** .5 * ((high + drop * u) * k + lift), mix(z0, z1, u) - (1 - u) * .22 * Math.sin(a) + u * .06 * Math.sin(a)]; });
  canvasOn(b, Array.from({ length: n + 1 }, (_, i) => arch(i / n)), { slot, hex }); if (b.far) return;
  const glass = (u0, u1, a, c) => { const R = Array.from({ length: 4 }, (_, i) => arch(mix(u0, u1, i / 3), .007).filter((_, j) => j / m >= a - 1e-6 && j / m <= c + 1e-6)); b.add('pane', sheet(R, 0x1b2226, true)); b.fine(slot, () => [R[0], R[3], R.map(r => r[0]), R.map(r => r.at(-1))].map(p => pipe(p, .008, 0xe4e4de, 3))); };
  const q = k => Math.round(k * m) / m; glass(.1, .42, q(.27), q(.73)); glass(.3, .8, q(.08), q(.2)); glass(.3, .8, q(.8), q(.92));
  b.add('chrome', pipe(arch(1, .004), .0125, STEEL, b.close ? 7 : 4)); b.fine('chrome', () => [pipe(arch(.55, -.02), .011, STEEL, 6), pipe(arch(1).filter((_, j) => j > m * .3 && j < m * .7).map(([x, yy, z]) => [x, yy + .02, z + .07]), .012, STEEL, 6)]);
}

/** A bimini on three bows standing at `foot`; `up` false: folded back into a roll at its aft bow. */
export function bimini(b, { z0, z1, y, foot, half, slot = 'canvas', hex = 0xffffff, camber = .16, up = true, stand = (z0 + z1) / 2 }) {
  const m = b.far ? 2 : 10, n = b.far ? 1 : 6, row = (u, d = 0) => Array.from({ length: m + 1 }, (_, j) => { const x = j / m * 2 - 1; return [x * half, y + camber * (1 - Math.abs(x) ** 2.4) - .07 * (2 * u - 1) ** 2 - d, mix(z0, z1, u)]; });
  if (!up) { const hoopAt = (z, yy) => [[-half, foot, stand], ...row(1).map(([x, h]) => [x, yy + h - y, z]), [half, foot, stand]], top = y - .25, z = z1 + .1; b.add(slot, pipe(row(1).map(([x, h]) => [x * .98, top + h - y + .03, z]), .085, hex, b.far ? 3 : 8, true)); if (!b.far) b.add('chrome', pipe(hoopAt(z, top), .0125, STEEL, 5)); return; }
  canvasOn(b, Array.from({ length: n + 1 }, (_, i) => row(i / n)), { slot, hex }); if (b.far) return;
  const hem = d => [z0, z1].map((z, i) => row(i, 0).map(([x, h, q]) => [x, h - d, q])); for (const [i, r] of hem(.07).entries()) b.add(slot, sheet(i ? [r, row(1)] : [row(0), r], hex, true), sheet(i ? [r, row(1)] : [row(0), r], hex));
  for (const [u, z] of [[.02, stand - .06], [.5, stand], [.98, stand + .06]]) b.add('chrome', pipe([[-half, foot, z], ...row(u, .015), [half, foot, z]], .0125, STEEL, b.close ? 7 : 4));
  b.add('cloth', mirror([rod([half, y - .05, z1], [half, foot, z1 + .5], .006, BLACK, .006, 3), rod([half, y - .05, z0], [half, foot, z0 - .4], .006, BLACK, .006, 3)]));
}

/** The mainsail in its bag on the boom from the mast aft: a slack V of cloth with zip, battens and lazy jacks' webbing. from and to: [y, z] on top of the boom. */
export function sailbag(b, from, to, { big = .34, slot = 'canvas', hex = 0xffffff, sail = 0xf1efe8, bare = false } = {}) {
  const n = b.far ? 3 : b.close ? 26 : 14, m = b.far ? 4 : b.close ? 14 : 10;
  const row = u => { const h = big * mix(1.55, .72, u ** .8) * (1 + .03 * Math.sin(u * 31)), w = big * mix(.58, .3, u) * (1 + .06 * Math.sin(u * 19 + 1)) * (u < .02 || u > .98 ? .8 : 1), y = mix(from[0], to[0], u), z = mix(from[1], to[1], u); return Array.from({ length: m + 1 }, (_, j) => { const a = j / m * Math.PI * 2 - Math.PI / 2, t = (1 + Math.sin(a)) / 2, wide = Math.sin(Math.min(1, t * 1.55) * Math.PI / 2) ** .8 * (t > .64 ? 1 - ((t - .64) / .36) ** 1.6 * .86 : 1); return [Math.sign(Math.cos(a)) * wide * w * (Math.abs(Math.cos(a)) < 1e-6 ? 0 : 1), y + t * h, z]; }); };
  const R = Array.from({ length: n + 1 }, (_, i) => row(i / n)), cap = r => r.map(() => [0, (r[0][1] + r[m >> 1][1]) / 2, r[0][2]]);
  b.add(bare ? b.far ? 'gel' : 'cloth' : slot, sheet([cap(R[0]), ...R, cap(R[n])], bare ? sail : hex, false, true)); if (b.far) return;
  if (bare) { b.add('cloth', Array.from({ length: 7 }, (_, i) => row((i + .5) / 7)).map(r => pipe(r.map(([x, y, z]) => [x * 1.04, y + .004, z]), .011, i(r), 4))); return; }
  b.fine(slot, () => [pipe(R.map(r => { const p = r[m >> 1]; return [p[0], p[1] + .006, p[2]]; }), .008, 0x9a9a96, 4), ...[.22, .47, .72].flatMap(u => [pipe(row(u).map(([x, y, z]) => [x * 1.015, y, z]), .009, 0xc9c9c4, 3)])]);
  b.add('cloth', pipe(R.slice(1, n - 1).map((r, k) => { const p = r[m >> 1]; return [Math.sin(k * 2.1) * .012, p[1] + .018 + .012 * Math.sin(k * 1.3), p[2]]; }), u => .026 * Math.sin(Math.max(.05, Math.min(.95, u)) * Math.PI) ** .3, sail, 5, true));
  function i(r) { return Math.round(r[0][2] * 10) % 2 ? 0x23262b : 0x2f5fa8; }
}
