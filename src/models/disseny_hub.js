// Disseny Hub Barcelona (MBM Arquitectes, 2013), the "stapler": a long dark box clad in aluminium plates that leans out over the square,
// cut by deep windows, on a glass foot; most of the museum lies below the ground.
const A = [-28.1, -47.6], DIR = [.7071, .7071], L = 83, W = 20.4;                      // A = middle of the north-west end; the long axis runs south-east
const at2 = (u, v) => [+(A[0] + DIR[0] * u - DIR[1] * v).toFixed(2), +(A[1] + DIR[1] * u + DIR[0] * v).toFixed(2)];
const rect = (u0, u1, v0, v1) => [at2(u0, v0), at2(u1, v0), at2(u1, v1), at2(u0, v1)];

export const meta = {
  id: 'disseny_hub', name: 'Disseny Hub Barcelona',
  about: "Neighbours call it the stapler. Its design won a competition in 2001, twelve years before the building was finished.",
  kind: 'landmark', at: [41.4024, 2.1880],
  covers: [[[-37, -41], [-8, -11], [-14, -7], [11, 18], [16, 13], [23, 20], [39, 4], [-21, -56.5]]], solid: [rect(29, 80, -W / 2 + 1.2, W / 2 - 1.2)],
};

export function build(k, detail) {
  const { box, plate, put, merge, card, hash, THREE } = k, far = detail > 0, PI = Math.PI, P = { paint: [], metal: [], window: [], glass: [], plain: [], glow: [] }, ry = -Math.PI / 4;
  const GREY = 0x3a3e41, DARK = 0x2b2e30, lay = (slot, g) => { P[slot].push(...put([g].flat(3), { at: [A[0], 0, A[1]], rot: [0, ry, 0] })); };   // built along +x, z across
  const top = 30.6, side = [[0, top], [4.6, 17.2], [31, 10.4], [31, 5.2], [80.4, 5.2], [83, 12.5], [83, 26.2], [74, top]];
  // the body: outline seen from the south-west, a mouth cut into each end
  lay('paint', plate(side, W - 1.2, GREY)); for (const s of [-1, 1]) lay('paint', plate(side, .6, GREY).translate(0, 0, s * (W / 2 - .3)));
  const uAt = y => y > 17.2 ? (top - y) / (top - 17.2) * 4.6 : 4.6 + (17.2 - y) / 6.8 * 26.4;
  if (!far) for (let y = 11.2; y < top; y += .62) for (const s of [-1, 1]) { const u0 = uAt(y) + .1, u1 = y < 12.5 ? 82.3 : y < 26.2 ? 82.95 : 83 - (y - 26.2) / (top - 26.2) * 9 - .1; let u = u0; for (let i = 0; u < u1; i++) { const l = Math.min(u1 - u, 4.5 + hash(i, Math.round(y * 9)) * 6); lay('paint', box(l - .03, .6, .05, hash(i, y) > .5 ? 0x3f4346 : 0x393d40, u + l / 2, y, s * (W / 2 + .02))); u += l; } }
  // windows sunk in the sides, each with its own slant
  const cut = (u0, u1, y0, y1, s, sl = 0) => { const z = s * (W / 2 + .06), pts = [[u0, y0], [u1, y0 + sl], [u1, y1], [u0, y1 - sl]], n = Math.round((u1 - u0) / 2.2); lay('window', plate(pts, .1, 0x232c31).translate(0, 0, z)); lay('metal', plate(pts.map(([x, y]) => [x + (x === u0 ? -.35 : .35), y + (y > (y0 + y1) / 2 ? .35 : -.35)]), .5, 0x5c6063, [pts]).translate(0, 0, z + s * .1)); if (!far) for (let i = 1; i < n; i++) lay('metal', box(.09, y1 - y0 - Math.abs(sl), .14, 0x2c3032, u0 + (u1 - u0) * i / n, (y0 + y1) / 2, z + s * .1)); };
  cut(41, 56, 12.6, 15.2, -1, .7); cut(12, 24, 21.4, 25.4, -1, .8); cut(60, 74, 20, 23.2, -1); cut(38, 52, 22, 24.4, 1, -.6); cut(58, 70, 11, 14, 1); cut(14, 22, 22.6, 26, 1);
  // the mouth over the square: glass set back under a heavy brow
  { const l = Math.hypot(4.6, top - 17.2), t = Math.atan2(4.6, top - 17.2), g = []; g.push(put(card(W - 3.2, l - 3.6), { rot: [0, -PI / 2, 0] }).translate(-.14, l / 2 - .2, 0)); lay('window', g.map(q => { k.shade(q, (x, y, z, c) => c.set(0x28333a)); return q.rotateZ(t).translate(4.6 - .02, 17.2, 0); }));
    const f = [box(.7, 1.5, W, DARK, -.2, l - .75, 0), box(.7, 1.5, W, DARK, -.2, .75, 0), box(.7, l, 1.5, DARK, -.2, l / 2, W / 2 - .75), box(.7, l, 1.5, DARK, -.2, l / 2, -W / 2 + .75)]; if (!far) for (let i = 1; i < 9; i++) f.push(box(.35, l - 3, .1, 0x24282a, -.2, l / 2, (i / 9 - .5) * (W - 3))); lay('paint', f.map(q => q.rotateZ(t).translate(4.6, 17.2, 0))); }
  lay('window', [k.shade(card(W - 4, 4.4, 0, 0, 0), (x, y, z, c) => c.set(0x28333a)).rotateY(PI / 2).translate(83.06, 21.4, 0), k.shade(card(W - 7, 3, 0, 0, 0), (x, y, z, c) => c.set(0x28333a)).rotateY(PI / 2).translate(83.06, 15.2, 0)]);
  // the glass foot
  lay('glass', box(48.5, 5.2, W - 3, 0x1f282b, 55, 2.6, 0)); lay('plain', box(51, .5, W - .6, 0x8f918f, 55, 5.1, 0));
  if (!far) for (let i = 0; i <= 24; i++) for (const s of [-1, 1]) lay('metal', box(.12, 5, .3, 0x6b6f70, 31 + i * 2, 2.5, s * (W / 2 - 1.4)));
  if (!far) for (let i = 0; i < 9; i++) lay('glow', box(1.4, .05, .18, 0xfff0d0, 33 + i * 5.4, 4.83, -W / 2 + .9)); lay('paint', box(5, 3.1, .2, 0x8aa33a, 36, 1.6, -W / 2 + 1.35));
  return { parts: P };
}
