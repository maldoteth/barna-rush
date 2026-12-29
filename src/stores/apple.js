// Apple, Passeig de Gràcia 1: the old bank of pale stone. On the cut corner the way in between two pairs of columns, a white apple on the glass above the doors;
// along both streets tall sheets of glass without bars between plain piers. Inside maple tables in rows, white ceiling panels with dark lamp tracks, blue shirts.
import { shop } from './_shop.js';
export const meta = { id: 'apple', name: 'Apple', names: [/^apple store/i, /^apple$/i], at: [[41.387946, 2.169553, 100]], width: [8, 11], floors: 2, source: 'Commons: Apple Store, Barcelona - 01 to 05 and 0001, 0002 (2013), 2016 Apple Store, Barcelona. Seen there: corner, columns, logo on the glass, tables, ceiling, piers of the side windows' };

const STONE = 0xcbc5b6, PALE = 0xd6d1c3, STEEL = 0x25272a, MAPLE = 0xc7a071;
export function build(k, detail, o) {
  const s = shop(k, detail, o, 'apple'), { W, H, far, add, room } = s, { box, column, put, lathe } = k, corner = !o.side, top = H - (corner ? .95 : .7), n = corner ? 1 : Math.max(2, Math.round(W / 4.4)), bw = W / n, ow = corner ? Math.min(W * .52, 4.6) : bw - 1.35;
  const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * bw);
  s.wall('plain', STONE, xs.map(x => ({ x, y: 0, w: ow, h: top })), { d: .5 }); // smooth ashlar: joints as thin grooves would be lost, the piers get two steps instead
  for (const x of xs) { add('plain', box(ow + .36, .16, .1, PALE, x, top + .1, .03)); }
  add('plain', box(W, .2, .16, PALE, 0, H - .12, .06), box(W, .08, .24, PALE, 0, H - .04, .1)); if (!corner) for (let i = 0; i <= n; i++) { const x = -W / 2 + i * bw, w = i && i < n ? 1.05 : .6; add('plain', box(w, .5, .1, 0xbdb6a6, x + (i ? i < n ? 0 : -.3 : .3), .25, .04)); }
  if (corner) { // two pairs of columns on plinths, under a deep beam
    const r = .24, a = ow / 2 + .42, b = a + .78; for (const q of [-1, 1]) for (const x of far ? [a] : [a, b]) if (x + r < W / 2) add('plain', far ? k.cyl(r, r, top, PALE, 8, q * x, top / 2, .02) : put(column(top + .02, r, PALE, 'doric', 20), { at: [q * x, 0, -.02] })); add('plain', box(ow + 3.1 < W ? ow + 3.1 : W, .42, .34, PALE, 0, top + .24, .15), box(ow + 3.3 < W ? ow + 3.3 : W, .1, .44, PALE, 0, top + .5, .2));
  }
  // glass: one sheet to a bay; doors only at the corner
  for (const x of xs) { if (corner) { const dh = Math.min(2.7, top * .56), dw = ow * .5; s.pane({ x, y: 0, w: ow, h: top, z: -.38, t: .06, d: .1, hex: STEEL, cols: [.25, .75], rows: [dh / top], open: true }); add('clear', box(ow, top - dh, .015, 0xb8c6c6, x, dh + (top - dh) / 2, -.4), box(ow * .25, dh, .015, 0xb8c6c6, x - ow * .375, dh / 2, -.4), box(ow * .25, dh, .015, 0xb8c6c6, x + ow * .375, dh / 2, -.4));
      if (!far) for (const q of [-1, 1]) { const g = [box(dw / 2, dh - .08, .02, 0xb8c6c6, -q * dw / 4, dh / 2, 0)], f = [box(.05, dh - .08, .05, STEEL, 0, dh / 2, 0), box(.05, dh - .08, .05, STEEL, -q * dw / 2, dh / 2, 0), box(dw / 2, .07, .05, STEEL, -q * dw / 4, dh - .08, 0), box(dw / 2, .1, .05, STEEL, -q * dw / 4, .07, 0), box(.03, .9, .03, 0xb8b8b4, -q * dw * .42, 1.15, .05)], at = { at: [x + q * dw / 2, 0, -.42], rot: [0, -q * 1.25, 0] }; add('clear', put(g, at)); add('paint', put(f, at)); } // both leaves stand open, inwards
      s.logo('apple', { x, y: dh + (top - dh) * .5, z: -.34, h: Math.min(1.25, (top - dh) * .74), hex: '#ffffff', glow: 1, px: 200 });
    } else { s.pane({ x, y: 0, w: ow, h: top, z: -.38, t: .035, d: .06, hex: STEEL, foot: .08 }); if (x === xs[n >> 1]) s.logo('apple', { x, y: top * .72, z: -.34, h: .62, hex: '#ffffff', glow: 1 }); } }
  // the hall
  const h = H - .35; s.box({ h, z: -.45, deep: 1.97, wall: 0x9d9a92, back: 0xaaa69c, floor: 0x7f7c75, ceil: 0xf2f0ea });
  for (const z of [-.8, -1.6]) { room(box(W - .2, .02, .16, 0x3a3a3a, 0, h - .03, z)); } s.spots(h - .05, { zs: [-.8, -1.6], hex: 0xf4eee0 });
  const m = Math.max(1, Math.round(W / 4.2)); for (let i = 0; i < m; i++) {
    const x = (i - (m - 1) / 2) * W / m + (corner ? 0 : W / m * .1), tw = Math.min(2.9, W / m * .72); s.table(x, corner ? -1.75 : -1.35, tw, .85, { hex: MAPLE, leg: .13, top: .13, h: .92 }); const tz = corner ? -1.75 : -1.35;
    const px = corner ? (i ? 1 : -1) * W * .4 : x + W / m * .42; room(box(1.0, 1.4, .02, 0x18191b, px, 2.5, -2.4), [[.62, 0xb9c6cf, .36], [.2, 0xd8b48a, -.05], [.34, 0x7a8a94, -.32], [.16, 0x4c5a64, -.57]].map(([h, c, y]) => box(.94, h, .02, c, px, 2.5 + y, -2.39)));
    if (!far) { for (let j = 0; j < 7; j++) { const X = x - tw / 2 + .25 + j * (tw - .5) / 6, big = j % 3 === 1; room(j > 4 && !corner ? [] : big ? [box(.32, .012, .22, 0xc9cbcd, X, .93, tz + .2), box(.32, .21, .01, 0xc9cbcd, X, 1.04, tz + .08, -.25)] : box(.075, .15, .01, 0x202226, X, 1.0, tz + .18, -.4)); add('signal', big ? box(.29, .18, .004, 0x35506a, X, 1.04, tz + .087, -.25) : box(.066, .135, .004, [0x36506e, 0x6a4a38, 0x4a4068][j % 3], X, 1.0, tz + .186, -.4)); }
      s.person(x - tw * .3, tz - .58, { coat: 0x1f5fa8, turn: .2, arms: 'fwd' }); s.person(x + tw * .12, tz - .57, { turn: -.3, arms: 'fwd' }); s.person(x + tw * .36, tz + .66, { turn: 3.0, arms: 'fwd' }); if (i % 2 === 0) s.person(x - tw * .1, tz + .68, { turn: 3.4, arms: 'fwd' }); if (i % 2) s.person(x + tw * .62, tz - .2, { coat: 0x1f5fa8, turn: -1.4 }); }
  }
  return s.done();
}
