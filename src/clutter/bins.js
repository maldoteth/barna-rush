// The city's big street bins, one kind for each stream, each where the map has it. src/placing.js sets them in rows: in the road like a parked car, or on a wide pavement.
// People use them from the pavement: that side is -z. The road sees their backs, with reflecting chevrons.
import { slots } from './lib.js';
const Q = Math.PI / 2, W = 1.78, BODY = 0x92979a, DARK = 0x43494c;
const BINS = [['RESTA', 0x6f7577, '#5e6466'], ['VIDRE', 0x2f7d45, '#2c7a42'], ['PAPER I CARTRÓ', 0x23599c, '#215697'], ['ENVASOS', 0xe2ad1c, '#e0a918'], ['ORGÀNICA', 0x7a4a2a, '#754626']];

/** Rounded rectangle seen from above, w wide and d deep at height y; p is how square it is. */
const ring = (n, w, d, y, p = 5) => Array.from({ length: n }, (_, i) => { const a = (i + (n < 12 ? .5 : 0)) / n * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), r = (Math.abs(s) ** p + Math.abs(c) ** p) ** (-1 / p); return [s * r * w / 2, y, c * r * d / 2]; });

function label(k, b) {
  const [word, , colour] = BINS[b], H = k.hash;
  return (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textBaseline = 'middle'; c.fillStyle = colour; c.beginPath(); c.roundRect(w * .19, h * .06, w * .62, h * .4, 8); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `700 ${h * .22}px ${k.FONT}`; c.fillText(word, w / 2, h * .27, w * .57);
    c.save(); c.translate(w * (.1 + H(b, 1) * .3), h * .72); c.rotate(-.08 + H(b, 2) * .12); c.font = `italic 900 ${h * (.26 + H(b, 3) * .1)}px "Brush Script MT", "Marker Felt", cursive`; c.textAlign = 'left'; c.fillStyle = ['#17191e', '#e4e6e2', '#a8262b', '#17191e', '#dfe2df'][b]; c.fillText(['Kroma', 'sab7', 'NÚVOL', 'oi!', 'Mar 21'][b], 0, 0); c.restore();
    c.save(); c.translate(w * .82, h * (.66 + H(b, 5) * .14)); c.rotate(-.1 + H(b, 6) * .2); c.fillStyle = ['#d3a62a', '#c0402f', '#e5e1d3', '#2f6f9a', '#3d7f58'][b]; c.fillRect(-w * .09, -h * .11, w * .18, h * .22); c.restore();
  };
}
function chevrons(c, w, h) { c.fillStyle = '#e9e8e2'; c.fillRect(0, 0, w, h); c.fillStyle = '#c4261d'; for (let i = -2; i < 7; i++) { const y = i * h / 4; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + h * .27); c.lineTo(w, y + h * .4); c.lineTo(0, y + h * .13); c.fill(); } }

function bin(k, far, b) {
  const p = slots(), hex = BINS[b][1], n = far ? 8 : 24, skin = (rows, colour, round) => k.skin(rows.map(([a, d, y]) => ring(n, W * a, 1.4 * d, y, round && y > 1.5 ? 3.4 : 5)), colour, { closeU: true }), mud = new k.THREE.Color(0x524a3e), M = [], S = [];
  M.push(skin(far ? [[.92, .8, .12], [1, .93, 1.12]] : [[.86, .74, .1], [.9, .78, .13], [.93, .83, .42], [.935, .84, .46], [.955, .87, .72], [.96, .88, .76], [.99, .925, 1.09], [1, .935, 1.12]], BODY));
  M.push(skin(far ? [[1.03, .97, 1.1], [1.03, .97, 1.24]] : [[1, .935, 1.1], [1.035, .975, 1.11], [1.045, .985, 1.14], [1.045, .985, 1.2], [1.02, .955, 1.235]], DARK));
  M.push(k.shade(skin(far ? [[1, .94, 1.23], [.93, .84, 1.55], [.55, .4, 1.7], [.001, .001, 1.71]] : [[1.005, .94, 1.23], [1, .93, 1.32], [.965, .885, 1.47], [.88, .77, 1.6], [.72, .58, 1.68], [.4, .3, 1.715], [.001, .001, 1.72]], hex, true), (x, y, z, c) => { c.multiplyScalar(.92 + .14 * k.hash(Math.round(x * 5) + b, Math.round(z * 5))); if (y > 1.6) c.lerp(new k.THREE.Color(0xb3aea1), .1); }));
  if (!far) {
    for (const s of [-1, 1]) { M.push(k.put(k.plate([[-.09, 0], [.09, 0], [.05, .62], [-.05, .62]], .05, DARK, [], .01), { rot: [0, Q, 0], at: [s * (W / 2 + .005), .62, 0] })); S.push(k.cyl(.05, .05, .09, 0xb2b7b8, 12, s * (W / 2 + .045), 1.02, 0, 0, 0, Q)); for (const z of [-.42, .42]) p.rubber(k.box(.18, .1, .16, 0x1b1d1e, s * .62, .05, z)); }
    S.push(k.tube([[-.42, .3, -.55], [-.42, .2, -.72], [-.3, .17, -.77], [.3, .17, -.77], [.42, .2, -.72], [.42, .3, -.55]], .014, 0xa9aeaf, 20, 5)); M.push(k.box(.5, .018, .07, 0x24282a, 0, .185, -.765));
    const face = (g, y, z, tip = .16) => k.put(g, { at: [0, y, z], rot: [tip, Math.PI, 0] });
    if (b === 1) for (const x of [-.42, .42]) M.push(face(k.lathe([[.17, 0], [.165, .03], [.12, .04], [.115, 0]], 0x1d2022, 16).rotateX(Q).translate(x, 0, 0), 1.42, -.632), face(k.paint(new k.THREE.CircleGeometry(.12, 14), 0x050606).translate(x, 0, .004), 1.42, -.635));
    else if (b === 2 || b === 3) M.push(face(k.plate([[-.6, -.11], [.6, -.11], [.6, .11], [-.6, .11]], .05, 0x1d2022, [[[-.55, -.06], [.55, -.06], [.55, .06], [-.55, .06]]], .008), 1.41, -.64), face(k.box(1.12, .13, .01, 0x050606), 1.41, -.638));
    else { M.push(face(k.plate([[-.62, -.14], [.62, -.14], [.58, .15], [-.58, .15]], .04, hex, [], .012), 1.4, -.65, .2)); S.push(k.tube([[-.24, 1.33, -.68], [-.2, 1.32, -.73], [.2, 1.32, -.73], [.24, 1.33, -.68]], .012, 0xb0b5b6, 12, 5)); }
  }
  for (const g of M) k.shade(g, (x, y, z, c) => { if (y < .6) c.lerp(mud, .55 * (1 - y / .6)); });
  p.matte(...M); p.metal(...S); const both = (w, h, x, y, z) => [-1, 1].map(f => k.put(k.card(w, h), { rot: [f < 0 ? .105 : -.105, f < 0 ? Math.PI : 0, 0], at: [x, y, f * z] })), tape = [-1, 1].flatMap(s => both(.15, .5, s * .755, .8, .636));
  return { parts: p.out(), extra: [k.decal(k.merge(both(1.1, .5, 0, .83, .655)), 256, 116, label(k, b), { key: 'contenidor-' + b, clear: 1, rough: .6 }), k.decal(k.merge(tape), 64, 176, chevrons, { key: 'contenidor-tape', rough: .5 })] };
}
const kind = b => ({ id: 'contenidor_' + b, n: 1, place: { at: 'set', of: b, order: 12, size: [W, 1.4], tall: 1.72, face: 'wall', solid: .7, maxLean: 0, near: 26, far: 190 }, build: (k, far) => bin(k, far, b) });
export const resta = kind(0), vidre = kind(1), paper = kind(2), envasos = kind(3), organica = kind(4);

/** The lid over an underground hydrant: cast iron in the pavement, painted red. */
export const hidrant = { id: 'hidrant', n: 2, place: { at: 'real', spots: ['here'], reach: 6, order: 88, size: [.62, .5], flat: true, face: 'road', near: 13, far: 45 },
  build(k, far, v) { const p = slots(), R = v ? 0x9b2a22 : 0x7c3a31; p.matte(k.box(.62, .012, .5, 0x4a4d4e, 0, .006), k.box(.54, .008, .42, R, 0, .015)); if (!far) { for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) p.matte(k.box(.07, .004, .06, 0x5f2a24, -.2 + i * .1, .02, -.14 + j * .095)); for (const x of [-.22, .22]) p.metal(k.box(.05, .005, .02, 0x8e9293, x, .021, 0)); } return { parts: p.out(), extra: far ? [] : [k.decal(k.put(k.card(.3, .09), { rot: [-Q, Math.PI, 0], at: [0, .0225, .12] }), 128, 40, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#d8d3c4'; c.font = `700 26px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('INCENDIS', w / 2, h / 2, w * .95); }, { key: 'hidrant', clear: 1 })] }; } };
/** The few that stand up: a red pillar with three outlets. */
export const hidrantDret = { id: 'hidrant_dret', n: 1, place: { at: 'real', spots: ['here'], reach: 6, order: 60, size: [.42, .42], tall: .95, solid: .2, near: 16, far: 90 },
  build(k, far) { const p = slots(), R = 0xb3261e, n = far ? 7 : 18; p.paint(k.lathe([[.17, 0], [.17, .04], [.115, .06], [.115, .62], [.14, .65], [.14, .7], [.12, .8], [.07, .88], [0, .9]], R, n)); for (const a of [0, Q, -Q]) p.metal(k.put(k.cyl(.055, .055, .1, 0xb9bcbc, far ? 6 : 12, 0, 0, 0, Q), { at: [Math.sin(a) * .15, .52, -Math.cos(a) * .15], rot: [0, -a, 0] })); if (!far) p.metal(k.cyl(.03, .03, .05, 0xb9bcbc, 5, 0, .92, 0)); return { parts: p.out() }; } };
