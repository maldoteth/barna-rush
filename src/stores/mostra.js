// The example for everybody who writes a store. It stands nowhere in the city; look at it with: node tools/store.mjs mostra
// Origin on the pavement in the middle of the front. The street is towards -z, the room towards +z, y is up.
// Mind: seen from the street +x is on the LEFT. Flat lettering made with k.card must be turned: rot [0, Math.PI, 0].
export const meta = { id: 'mostra', name: 'Botiga de Mostra', names: [], at: null, width: [5, 9], floors: 1, source: 'made up, as an example' };

const GREEN = 0x1f4a3a, CREAM = 0xe9e1cf, WOOD = 0xb58a5a;
export function build(k, detail, { W, H, seed }) {
  const { box, cyl, rbox, card, put, decal, hash } = k, w = W / 2, top = Math.min(H - .35, 3.5), P = { paint: [], plain: [], timber: [], matte: [], clear: [], signal: [], glow: [], metal: [] };
  // the front: pillars, board over the windows, sill, and the wall above up to the next floor
  P.plain.push(box(W, H - top, .3, CREAM, 0, (H + top) / 2, .15)); P.paint.push(box(W, .6, .12, GREEN, 0, top - .3, -.06)); for (const s of [-1, 1]) P.paint.push(box(.3, top, .3, GREEN, s * (w - .15), top / 2, .1)); P.paint.push(box(.12, top - .6, .12, GREEN, .55, (top - .6) / 2, .15), box(w - .8, .45, .12, GREEN, (w + .3) / 2, .22, .15), box(w - .8, .45, .12, GREEN, -(w + .3) / 2, .22, .15), box(.12, top - .6, .12, GREEN, -.55, (top - .6) / 2, .15));
  // the glass, and the door
  if (!detail) P.clear.push(box(w - .7, top - 1.05, .02, 0xdfeeea, (w + .4) / 2, (top - .15) / 2, .16), box(w - .7, top - 1.05, .02, 0xdfeeea, -(w + .4) / 2, (top - .15) / 2, .16), box(1, top - .6, .02, 0xdfeeea, 0, (top - .6) / 2, .5)); P.metal.push(box(.04, .5, .05, 0xc9b27a, -.4, 1.1, .44));
  // the room: floor, back, sides, ceiling with a panel of light
  P.timber.push(box(W, .06, 2.4, WOOD, 0, .0, 1.3)); P.plain.push(box(W, H, .1, CREAM, 0, H / 2, 2.45), box(.1, H, 2.4, CREAM, w - .05, H / 2, 1.3), box(.1, H, 2.4, CREAM, .05 - w, H / 2, 1.3), box(W, .1, 2.4, 0xf4f1ea, 0, top + .05, 1.3)); P.signal.push(box(W * .7, .04, .5, 0xb8ab98, 0, top - .02, 1.2));
  if (!detail) for (let i = 0; i < 3; i++) { P.timber.push(box(W - .4, .05, .35, WOOD, 0, .9 + i * .6, 2.2)); for (let j = 0, n = Math.floor(W / .32); j < n; j++) P.matte.push(cyl(.07, .08, .2 + .2 * hash(seed + j, i), [0xb23a2e, 0xe0b040, 0x2f6b8a, 0xe8e2d0][Math.floor(hash(seed + j * 7, i) * 4)], 8, (j - (n - 1) / 2) * .32, 1.05 + i * .6, 2.2)); }
  // the name: a decal costs one draw call and one picture; give it a key so that several shops share it
  const sign = decal(put(card(3.2, .46), { at: [0, top - .3, -.125], rot: [0, Math.PI, 0] }), 1024, 148, (g, a, b) => { g.fillStyle = '#1f4a3a'; g.fillRect(0, 0, a, b); g.fillStyle = '#e9e1cf'; g.font = '600 104px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Botiga de Mostra', a / 2, b / 2 + 4, a - 40); }, { key: 'mostra-name', glow: .8 });
  if (!detail) { P.paint.push(put(rbox(W - .4, 1.1, .03, .02, 0xe9e1cf), { at: [0, top - .86, -.58], rot: [-1.15, 0, 0] })); }
  return { parts: P, extra: [sign] };
}
