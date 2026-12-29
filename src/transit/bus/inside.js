// The inside of the buses one can board: seats, bars, driver, reader, doors that open, the screen with the next stops. layout() says where everything stands, for the drawing and for her feet alike.
// Frame of the bus: middle of its length, road at y = 0, front to -z, doors on the right (+x). Not compared with photographs yet: the pattern is that of a low bus of today, the colours are from memory.
import { Floors } from '../floor.js';
export const FLOOR = .36, HALF = 1.2, ROOF = 2.62;
const WALL = 0xc9cbc8, PANEL = 0x9b9fa0, DARK = 0x24272a, LINO = 0x4b5054, SHELL = 0x7d8488, PAD = 0x74222a, SOFT = 0x33465f, BAR = 0xc9ab22, RED = 0xc4121f;

/** o: the spec of a bus in src/models. seats [{ x, y, z, yaw, soft }], boxes [x0, z0, x1, z1, height above the floor], poles [x, z], reader, cab. y of a seat is its height above the floor. */
export function layout(o) {
  if (o.plan) return o.plan; const H = o.L / 2, seats = [], boxes = [], poles = [], cab = -H + 2.02, D = o.doors, mid = D[1], busy = { [-1]: [[-H, cab + .12], [mid[0] - .55, mid[1] + .55]], 1: [[-H, D[0][1] + .1], ...D.slice(1).map(([a, b]) => [a - .12, b + .12])] };
  for (const s of [-1, 1]) {
    for (const a of o.axles) { if (s < 0 && a < cab) continue; boxes.push([s > 0 ? .6 : -HALF, a - .62, s > 0 ? HALF : -.6, a + .62, .72]); busy[s].push([a - .95, a + .95]); for (const [z, yaw] of [[a - .4, 0], [a + .4, Math.PI]]) seats.push({ x: s * .92, y: .77, z, yaw, soft: 1, up: 1 }); }
    if (o.fold) busy[s].push([o.fold[0] - .3, o.fold[1] + .3]); const L = busy[s].sort((a, b) => a[0] - b[0]); let q = -H; L.push([H - 1.02, H]);
    for (const [a, b] of L) { const n = Math.floor((a - q) / .74); for (let i = 0; i < n; i++) { const z = q + (a - q) * (i + .5) / n + .08; for (const x of [.97, .52]) seats.push({ x: s * x, y: .45, z, yaw: 0, soft: s > 0 && i === 0 ? 1 : 0 }); boxes.push([s > 0 ? .3 : -HALF, z - .24, s > 0 ? HALF : -.3, z + .3, 1]); if (i % 2 === 0) poles.push([s * .29, z + .26]); } q = Math.max(q, b); }
  }
  for (const x of [-.96, -.48, 0, .48, .96]) seats.push({ x, y: .5, z: H - .72, yaw: 0, soft: 0 }); boxes.push([-HALF, H - .98, HALF, H - .3, 1]);
  for (const [a, b] of D.slice(1)) for (const z of [a - .1, b + .1]) poles.push([.62, z]); poles.push([-.62, mid[0] - .4], [-.62, mid[1] + .4], [.62, D[0][1] + .1]); boxes.push([-HALF, -H + .3, -.22, cab, 2]);
  seats.forEach((s, i) => { s.id = i; });
  return o.plan = { H, seats, boxes, poles, cab, open: [mid[0] - .5, mid[1] + .5], reader: { x: -.16, y: 1.18, z: -H + 1.2 } };
}

/** What foot.js boards: docs/TRANSIT.md, "a carrier". */
export function carrier(o, matrix) {
  const P = layout(o), F = new Floors(), W = HALF - .02, H = P.H; F.flat(-HALF - .1, -H + .5, HALF + .1, H - .25, FLOOR, { sound: 'rubber', top: ROOF - FLOOR }); F.wall([-W, -H], [-W, H], 0, 3); F.wall([-W, -H + .62], [W, -H + .62], 0, 3); F.wall([-W, H - .3], [W, H - .3], 0, 3);
  let z = -H; for (const [a, b] of o.doors) { F.wall([W, z], [W, a], 0, 3); z = b; } F.wall([W, z], [W, H], 0, 3); for (const [a, b, c, d, h] of P.boxes) F.block(a, b, c, d, FLOOR, FLOOR + h);
  return { matrix, floor: F, flat: true, seats: P.seats.map(s => ({ ...s })), doors: o.doors.map(([a, b]) => ({ x: 1.26, z: (a + b) / 2, w: b - a - .1, side: 1, open: 0 })), spec: o };
}

/** The screen under the ceiling: the next stops, and that somebody has pressed. One picture for the bus she is in. */
export const SCREEN = { W: 640, H: 300, c: null, font: 'sans-serif', mat: null, last: '',
  draw({ line = '', color = '#c8102e', to = '', stops = [], stop = false } = {}) {
    const key = [line, to, stop, ...stops.flat()].join('|'), { c, W, H } = this; if (!c || key === this.last) return; this.last = key; const T = (t, x, y, px, f, w, al = 'left', b = 700) => { c.font = `${b} ${px}px ${this.font}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(t, x, y, w); };
    c.fillStyle = '#f3f4f2'; c.fillRect(0, 0, W, H); c.fillStyle = '#23282d'; c.fillRect(0, 0, W, 58); c.fillStyle = color; c.beginPath(); c.roundRect(14, 9, 84, 40, 7); c.fill(); T(line, 56, 31, 32, '#fff', 76, 'center'); T(to, 114, 31, 28, '#fff', stop ? 270 : 500);
    if (stop) { c.fillStyle = '#d21222'; c.fillRect(W - 236, 0, 236, 58); T('PARADA SOL·LICITADA', W - 118, 31, 21, '#fff', 216, 'center'); }
    c.fillStyle = color; c.fillRect(38, 92, 6, 190); stops.slice(0, 4).forEach(([name, min], i) => { const y = 96 + i * 56; c.fillStyle = '#f3f4f2'; c.strokeStyle = color; c.lineWidth = 6; c.beginPath(); c.arc(41, y, i ? 9 : 13, 0, 7); c.fill(); c.stroke(); T(name, 74, y, i ? 28 : 36, i ? '#4a5055' : '#15181a', 440, 'left', i ? 600 : 700); T(min, W - 18, y, i ? 26 : 32, '#4a5055', 100, 'right'); }); if (this.mat) this.mat.map.needsUpdate = true;
  } };

/** Fills a bus with o.real, in steps: bus() in src/models/tmb_bus.js hands over its lists and measures. */
export function* inside({ k, o, add, extra, joints, surf, cols, uR, uL, LEN, W, H, HEAD, BELT }) {
  const P = layout(o), { box, rbox, cyl, rod } = k, F = FLOOR, turn = (g, x, y, z, yaw) => k.put([g].flat(9), { rot: [0, -yaw, 0], at: [x, y, z] }), out = o.doors, solid = (x0, z0, x1, z1, y0, y1, hex, r = .03) => rbox(x1 - x0, y1 - y0, z1 - z0, r, hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  // ---- floor, walls to the windows, ceiling with two rows of light and the ducts beside them
  add('matte', box(HALF * 2 + .06, .05, o.L - .6, LINO, 0, F - .025, .05)); for (const [a, b] of out) add('matte', box(.3, .012, b - a - .06, 0x33373a, 1.08, F + .004, (a + b) / 2), box(.035, .014, b - a - .06, BAR, 1.215, F + .006, (a + b) / 2));
  const side = (s, a, b) => { for (const w of o.axles) if (a < w + .62 && b > w - .62) { side(s, a, w - .62); return side(s, w + .62, b); } /* the wheels have their own boxes */ const m = (a + b) / 2, l = b - a; if (l < .12) return; add('matte', box(.03, BELT - F + .02, l, WALL, s * (W - .055), (BELT + F) / 2, m), box(.05, .035, l, PANEL, s * (W - .07), BELT + .01, m), box(.04, .16, l, DARK, s * (W - .05), F + .08, m)); }; side(-1, -H + .5, H - .28); { let z = -H + .5; for (const [a, b] of out) { side(1, z, a - .02); z = b + .02; } side(1, z, H - .28); }
  add('matte', box(1.62, .02, o.L - .7, 0xe6e8e6, 0, ROOF, .05)); for (const s of [-1, 1]) { add('matte', k.put(box(.48, .02, o.L - .7, 0xd6d9d7), { rot: [0, 0, -s * .5], at: [s * 1.0, ROOF - .105, .05] })); add('signal', box(.13, .012, o.L - 1.6, 0xb9b6ab, s * .6, ROOF - .016, .1)); for (let z = -H + 1.3; z < H - .8; z += 1.45) add('matte', box(.16, .02, .02, 0xd8d9d5, s * .6, ROOF - .018, z)); }
  add('matte', box(2.3, 1.12, .04, WALL, 0, BELT - .06, H - .3), box(2.3, .3, .05, WALL, 0, 2.52, H - .3), box(2.36, .32, .06, DARK, 0, 2.52, -H + .42));
  if (o.fold) { const [a, b] = o.fold; for (let i = 0; i < 9; i++) { const z = a + (b - a) * (i + .5) / 9; for (const s of [-1, 1]) add('matte', box(.07, ROOF - F, .075, i % 2 ? 0x54585b : 0x43474a, s * 1.12, (ROOF + F) / 2, z)); } add('metal', cyl(1.05, 1.05, .012, 0x8f9496, 40, 0, F + .004, (a + b) / 2)); add('matte', cyl(.98, .98, .014, LINO, 40, 0, F + .005, (a + b) / 2)); }
  yield;
  // ---- seats: a shell of grey plastic with a pad; red ones for those who need them more
  for (const [a, b, c, d, h] of P.boxes) if (h === .72) { const s = Math.sign(a + c), m = (b + d) / 2, x = s * .61; add('matte', box(.03, h, d - b, PANEL, x, F + h / 2, m), box(.6, .025, d - b, PANEL, s * .9, F + h - .012, m), box(.6, h, .03, PANEL, s * .9, F + h / 2, b), box(.6, h, .03, PANEL, s * .9, F + h / 2, d)); }
  const seat = ({ x, y, z, yaw, soft }) => { const q = F + y; add('matte', turn([rbox(.43, .045, .42, .02, SHELL, 0, q - .025, 0), k.put(rbox(.43, .56, .035, .02, SHELL), { rot: [-.14, 0, 0], at: [0, q + .27, .235] }), box(.05, y - .04, .3, DARK, 0, F + (y - .04) / 2, .02)], x, 0, z, yaw)); add('cloth', turn([rbox(.36, .03, .34, .013, soft ? PAD : SOFT, 0, q + .008, -.01), k.put(rbox(.35, .4, .03, .013, soft ? PAD : SOFT), { rot: [-.14, 0, 0], at: [0, q + .29, .212] })], x, 0, z, yaw)); if (Math.abs(x) < .7 && !yaw) add('paint', turn(k.tube([[-.1, q + .53, .29], [-.08, q + .61, .3], [.08, q + .61, .3], [.1, q + .53, .29]], .013, BAR, 8, 6), x, 0, z, yaw)); };
  for (const [i, q] of P.seats.entries()) { seat(q); if (i % 7 === 6) yield; }
  yield;
  // ---- bars: yellow, with red buttons; two long ones under the ceiling with loops of cloth to hold
  P.poles.forEach(([x, z], i) => { add('paint', cyl(.0165, .0165, ROOF - F, BAR, 10, x, (ROOF + F) / 2, z)); if (i % 2 === 0 || Math.abs(x) > .5) { const s = x > .5 || x > 0 ? -1 : 1; add('matte', rbox(.055, .1, .05, .012, 0x2b2e31, x, 1.32, z)); add('signal', turn(cyl(.02, .02, .012, RED, 12, 0, 1.33, -.028, Math.PI / 2), x, 0, z, s * Math.PI / 2 + Math.PI)); } });
  for (const s of [-1, 1]) { const z0 = P.cab + .1, z1 = H - 1.1; add('paint', rod([s * .4, 2.27, z0], [s * .4, 2.27, z1], .0165, BAR, .0165, 8)); for (let z = z0 + .3; z < z1; z += 1.35) add('paint', rod([s * .4, 2.27, z], [s * .4, ROOF, z], .01, BAR, .01, 6)); for (let z = z0 + .75; z < z1; z += 1.35) add('matte', box(.02, .13, .004, 0x26292c, s * .4, 2.2, z), k.put(k.torus(.036, .007, 0x3a3f43), { rot: [0, Math.PI / 2, 0], at: [s * .4, 2.105, z] })); }
  yield;
  // ---- opposite the middle door: room for prams and wheelchairs, with a board to lean on
  add('cloth', rbox(.07, .62, 1.1, .03, SOFT, -HALF + .06, 1.2, (P.open[0] + P.open[1]) / 2)); add('paint', rod([-1.08, 1.02, P.open[0]], [-1.08, 1.02, P.open[1]], .015, BAR, .015, 8)); add('matte', rbox(.05, .7, .34, .02, PANEL, -HALF + .32, F + .45, P.open[0] - .08));
  yield;
  // ---- the driver's place
  { const g = surf(cols(uL(-H + .75) - LEN, uR(-H + .55)), [.34, .7, BELT], DARK, { off: -.03 }); for (const n in g.attributes) { const a = g.attributes[n], q = a.itemSize, A = a.array; for (let i = 0; i < a.count; i += 3) for (let c = 0; c < q; c++) { const t = A[(i + 1) * q + c]; A[(i + 1) * q + c] = A[(i + 2) * q + c]; A[(i + 2) * q + c] = t; } if (n === 'normal') for (let i = 0; i < A.length; i++) A[i] = -A[i]; } add('matte', g); } // the front from within
  const z = -H; add('matte', solid(-1.18, z + .5, .25, z + .92, F, 1.05, DARK, .08), solid(.2, z + .36, 1.1, z + .56, F, 1.0, DARK, .05), solid(-1, z + .17, 1, z + .5, F - .1, 1.0, DARK, .04), k.put(rbox(.82, .07, .4, .03, 0x17191b), { rot: [.42, 0, 0], at: [-.68, 1.1, z + .86] }), k.put(k.torus(.23, .017, 0x101113), { rot: [-1.0, 0, 0], at: [-.68, 1.12, z + 1.0] }), box(.04, .5, .04, DARK, -.68, .9, z + .95), rbox(.5, .1, .48, .04, 0x1f2326, -.68, .86, z + 1.42), k.put(rbox(.5, .75, .1, .04, 0x1f2326), { rot: [-.12, 0, 0], at: [-.68, 1.25, z + 1.7] }), box(.4, .42, .4, 0x202224, -.68, .6, z + 1.45));
  add('matte', solid(-1.18, P.cab - .05, -.24, P.cab, F, 2.42, PANEL, .015), solid(-.27, z + .95, -.22, z + 1.02, F, 1.95, DARK, .012), solid(-.265, z + .95, -.225, P.cab, F, 1.12, PANEL, .012)); add('paint', rod([-.245, 1.13, z + .95], [-.245, 1.13, P.cab], .016, BAR, .016, 8));
  { const c = (g, t) => { const a = g.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, .0104, t / 20, .0104); return g; }; add('clear', c(box(.008, .72, P.cab - z - 1.02, 0xffffff, -.245, 1.52, (P.cab + z + 1.02) / 2), .1)); }
  const him = k.crew(k, { head: [-.68, 1.6, z + 1.42], low: .9, wheel: [-.68, 1.14, z + 1.0, .17], coat: 0x27313f, shirt: 0xc7d3de, hair: 0x2a1d15 }); for (const n in him) add(n, him[n]); add('cloth', box(.36, .14, .46, 0x20252c, -.68, .95, z + 1.2)); // legs under the wheel
  yield;
  // ---- the reader of the cards, on a post beside the driver, and one at the middle door
  for (const [x, y, q, yaw] of [[P.reader.x, P.reader.y, P.reader.z, Math.PI / 2], [.62, 1.12, out[1][0] - .1, -Math.PI / 2]]) { add('paint', cyl(.0165, .0165, y - F, BAR, 10, x, (y + F) / 2 - .04, q)); add('matte', turn([rbox(.15, .24, .07, .025, 0x202427, 0, y, 0)], x, 0, q, yaw)); add('signal', turn([box(.1, .055, .004, 0x3fa7d8, 0, y + .065, -.0365), k.torus(.036, .005, 0xe9eef0, 0, y - .035, -.037)], x, 0, q, yaw)); }
  yield;
  // ---- fire extinguisher, hammers by the windows, a bin at the middle door
  add('paint', cyl(.06, .06, .36, 0xb3121b, 14, -1.05, F + .24, P.cab + .1)); for (const s of [-1, 1]) for (let q = P.cab + 1.2; q < H - 1; q += 2.9) if (!(s > 0 && out.some(([a, b]) => q > a - .1 && q < b + .1))) add('paint', box(.02, .035, .14, RED, s * (W - .09), 2.36, q));
  yield;
  // ---- the screen
  const scr = [-1, ...(o.L > 14 ? [1] : [])].map(i => k.put(k.card(.62, .29), { at: [0, 2.32, i < 0 ? P.cab + .345 : o.fold[1] + .845] })); for (const q of [P.cab + .31, ...(o.L > 14 ? [o.fold[1] + .81] : [])]) add('matte', rbox(.68, .34, .06, .02, 0x15181a, 0, 2.32, q)); extra.push(k.decal(k.merge(scr), SCREEN.W, SCREEN.H, c => { SCREEN.c = c; SCREEN.font = k.FONT; SCREEN.last = ''; SCREEN.draw(); }, { key: 'bus-screen', rough: .25 })); SCREEN.mat = extra[extra.length - 1].mat; if (!SCREEN.mat.emissiveMap) { SCREEN.mat.emissiveMap = SCREEN.mat.map; SCREEN.mat.emissive.set(0xffffff); SCREEN.mat.emissiveIntensity = .8; }
  yield;
  // ---- doors: two leaves each, that turn inwards on their outer edges
  out.forEach(([a, b], i) => [[a, 1], [b, -1]].forEach(([e, s], j) => { const w = (b - a) / 2 - .012, y0 = .4, y1 = HEAD - .04, m = (y0 + y1) / 2, h = y1 - y0, c = s * w / 2, G = g => g; joints[`door${i}${j}`] = { at: [W - .035, 0, e], parts: { matte: [box(.036, h, .045, 0x111214, 0, m, s * .023), box(.036, h, .045, 0x111214, 0, m, s * (w - .022)), box(.036, .07, w, 0x111214, 0, y1 - .035, c), box(.036, .12, w, 0x111214, 0, y0 + .06, c)].map(G), paint: [cyl(.013, .013, .85, BAR, 8, -.05, 1.3, s * (w - .09)), cyl(.011, .011, .06, BAR, 6, -.03, 1.72, s * (w - .09), 0, 0, Math.PI / 2), cyl(.011, .011, .06, BAR, 6, -.03, .88, s * (w - .09), 0, 0, Math.PI / 2)], clear: [(g => { const q = g.attributes.color; for (let n = 0; n < q.count; n++) q.setXYZ(n, .0104, .2 / 20, .0104); return g; })(box(.01, h - .18, w - .08, 0xffffff, 0, m + .025, c))] } }; }));
}
/** The doors follow state.open. */
export function move(J, t, s) { const e = Math.min(1, Math.max(0, s.open || 0)), a = e * e * (3 - 2 * e) * 1.5; for (const n in J) if (n.startsWith('door')) J[n].rotation.y = n.endsWith('0') ? -a : a; }
