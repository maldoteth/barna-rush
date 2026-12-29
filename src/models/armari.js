// Grey service cabinet for the traffic lights and the street lamps, 1.2 m wide, .42 deep, 1.45 tall, under many layers of stickers and scribbles. Doors face -z.
export const meta = {
  id: 'armari', name: 'Service cabinet', kind: 'street',
  about: 'Inside, the clockwork of the crossing. Outside, a newspaper that anybody with a marker pen may edit.',
  place: { order: 22, at: 'kerb', every: 90, chance: .36, streets: ['main', 'high', 'side'], districts: { gotic: .3, born: .4, barceloneta: .4, ciutadella: .2, montjuic: .3, '*': 1 }, size: [1.24, .48], tall: 1.5, out: .6, walk: 1.6, turn: .02, apart: 42, near: 17, far: 110, maxNear: 5, maxFar: 26 },
};
const GREY = 0x969a98, LITE = 0xa5a9a6, DARK = 0x6e7371;

export function build(k, detail) {
  const far = !!detail, { box, rbox, cyl, put, plate } = k, Q = Math.PI / 2, W = 1.2, H = 1.22, D = .42, Y = .16, paint = [], metal = [], matte = [], plain = [box(1.24, Y, .46, 0x8d8a82, 0, Y / 2)];
  if (far) paint.push(box(W, H, D, GREY, 0, Y + H / 2), box(W + .06, .06, D + .07, LITE, 0, Y + H + .03));
  else {
    paint.push(rbox(W, H, D, .018, GREY, 0, Y + H / 2), k.skin([[[-.63, 1.385, .245], [.63, 1.385, .245], [.63, 1.385, -.245], [-.63, 1.385, -.245]], [[-.63, 1.41, .245], [.63, 1.41, .245], [.63, 1.41, -.245], [-.63, 1.41, -.245]], [[-.56, 1.455, .12], [.56, 1.455, .12], [.56, 1.455, -.12], [-.56, 1.455, -.12]]], LITE, { closeU: true, smooth: false }), box(1.12, .002, .24, LITE, 0, 1.455), box(1.26, .004, .49, DARK, 0, 1.385));
    for (const s of [-1, 1]) {
      paint.push(put(plate([[-.287, 0], [.287, 0], [.287, 1.12], [-.287, 1.12]], .02, s > 0 ? 0x9a9e9b : 0x929694, [], .005), { at: [s * .294, .21, -.214], rot: [0, Math.PI, 0] }));
      for (const y of [.34, .77, 1.2]) metal.push(cyl(.012, .012, .085, 0x868b89, 8, s * .592, y, -.222)); for (const y of [.27, 1.2]) for (let i = 0; i < 5; i++) paint.push(box(.34, .01, .012, DARK, s * .294, y + i * .022, -.23, .5));
      for (let i = 0; i < 6; i++) paint.push(box(.012, .011, .24, DARK, s * .603, 1.08 + i * .026, 0, 0, 0, s * .5)); matte.push(box(.004, .07, .07, 0xd8b52a, s * .6012, .92, 0));
    }
    matte.push(box(.007, 1.12, .014, 0x232625, 0, .77, -.22), box(.05, .16, .016, 0x3a3e3d, .055, .8, -.232)); metal.push(cyl(.013, .013, .02, 0xb9bdbb, 10, .055, .84, -.243, Q), rbox(.022, .085, .014, .006, 0x9da2a0, .055, .775, -.246));
    for (const x of [-.55, .55]) for (const z of [-.18, .18]) metal.push(cyl(.012, .012, .014, 0x8b8d88, 6, x, Y + .006, z)); // holding-down bolts
    matte.push(k.lathe([[.031, 0], [.033, .11], [.028, .118], [.024, .12], [.024, .115], [0, .115]], 0xb23a2e, 14, -.41, 1.456, .04), put(k.lathe([[.031, 0], [.033, .11], [.026, .12], [0, .12]], 0x9ba0a3, 14), { rot: [0, 0, Q], at: [-.18, 1.489, -.03] })); // two cans, one standing
  }
  const mud = new k.THREE.Color(0x5f5848); for (const g of [...paint, ...plain]) k.shade(g, (x, y, z, c) => { if (y < .62) c.lerp(mud, .5 * (1 - y / .62) ** 1.3); });
  if (far) return { parts: { paint, plain } };
  const uv = (g, x, y, w, h) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + u.getX(i) * w) / 1024, 1 - (y + (1 - u.getY(i)) * h) / 512); return g; };
  const skin = k.decal(k.merge([uv(put(k.card(1.17, 1.13), { rot: [0, Math.PI, 0], at: [0, .775, -.2262] }), 0, 0, 512, 512), uv(put(k.card(1.17, 1.13), { at: [0, .775, .2115] }), 512, 0, 512, 512)]), 1024, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textBaseline = 'middle'; c.lineCap = c.lineJoin = 'round'; const F = 'sans-serif', R = k.hash;
    const st = (x, y, a, bw, bh, col, t, tc = '#fff', px = bh * .5, round = 3) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.roundRect(-bw / 2, -bh / 2, bw, bh, round); c.fill(); c.fillStyle = tc; c.font = `700 ${px}px ${F}`; c.textAlign = 'center'; c.fillText(t, 0, 2, bw * .86); c.restore(); };
    const pen = (col, lw, P) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); P.forEach(([x, y], i) => i ? c.quadraticCurveTo(...P[i - 1], (x + P[i - 1][0]) / 2, (y + P[i - 1][1]) / 2) : c.moveTo(x, y)); c.stroke(); };
    // ghosts of older paper first
    for (const [x, y, bw, bh, s] of [[40, 90, 130, 180, 1], [300, 210, 120, 150, 2], [600, 80, 180, 220, 3], [830, 150, 150, 200, 4]]) { c.fillStyle = 'rgba(205,201,188,.82)'; for (let i = 0; i < 70; i++) { const u = R(i, s), v = R(i, s + 9); c.fillRect(x + u * bw, y + v * bh, 6 + R(i, s + 3) * 24, 4 + R(i, s + 5) * 13); } }
    c.fillStyle = '#ded8c6'; c.beginPath(); c.moveTo(48, 96); c.lineTo(176, 90); c.lineTo(180, 250); c.lineTo(150, 268); c.lineTo(134, 250); c.lineTo(92, 282); c.lineTo(52, 262); c.fill(); c.fillStyle = '#1f3f63'; c.textAlign = 'left'; c.font = `700 31px ${F}`; c.fillText('FESTA', 62, 122); c.fillText('MAJOR', 62, 152); c.fillStyle = '#b8472f'; c.beginPath(); c.arc(114, 200, 26, 0, 7); c.fill(); c.fillStyle = '#4c4a43'; for (let i = 0; i < 3; i++) c.fillRect(64, 234 + i * 7, 78 - i * 16, 3);
    st(372, 86, -.1, 96, 44, '#d2ab26', 'BARRI VIU', '#1b1b1b', 19); st(424, 142, .16, 62, 62, '#2c2f33', 'NO', '#e8e5da', 27, 31); st(336, 150, .05, 68, 48, '#3d7f58', 'BICI SÍ', '#f1efe2', 17); st(398, 212, -.25, 90, 32, '#c0402f', 'DESPERTA', '#fff', 16); st(452, 240, .08, 48, 66, '#e8e4d6', ':)', '#25272a', 26); st(320, 330, .03, 100, 66, '#e9e6db', 'BUIDEM PISOS', '#223c74', 14); st(212, 340, -.14, 66, 40, '#7b4b8c', 'RÀDIO', '#fff', 17); st(90, 372, .1, 74, 30, '#e8e6dc', 'SERRALLER', '#a4231c', 12); st(448, 420, -.06, 84, 38, '#223a55', 'GAT NEGRE', '#ddd', 14);
    c.fillStyle = '#e2b920'; c.beginPath(); c.moveTo(246, 44); c.lineTo(272, 90); c.lineTo(220, 90); c.fill(); c.fillStyle = '#15171a'; c.beginPath(); c.moveTo(248, 56); c.lineTo(240, 74); c.lineTo(247, 74); c.lineTo(243, 87); c.lineTo(254, 69); c.lineTo(247, 69); c.fill();
    const tag = (t, x, y, px, col, a, lw) => { c.save(); c.translate(x, y); c.rotate(a); c.transform(1, 0, -.22, 1.25, 0, 0); c.font = `italic 900 ${px}px "Brush Script MT", "Marker Felt", cursive`; c.textAlign = 'left'; c.lineWidth = lw; c.strokeStyle = col; c.fillStyle = col; c.strokeText(t, 0, 0); c.fillText(t, 0, 0); c.restore(); };
    c.globalAlpha = .93; tag('Kroma', 44, 430, 78, '#17191e', -.1, 4); pen('#17191e', 6, [[40, 458], [120, 446], [250, 432], [200, 462]]); tag('sab7', 300, 470, 58, '#e9ebe8', -.06, 3); tag('oi', 196, 224, 46, '#a8262b', .12, 1.5);
    tag('NÚVOL', 548, 330, 130, '#1d2126', -.05, 15); tag('NÚVOL', 548, 330, 130, '#6d9cc4', -.05, 3); tag('x la Mar', 720, 432, 46, '#1d2126', -.03, 2);
    st(640, 150, -.08, 120, 82, '#e7e3d5', 'ES BUSCA', '#8f231f', 23); st(930, 110, .12, 92, 60, '#c9a227', 'ATENEU', '#1d1d1d', 21); st(770, 118, .2, 58, 58, '#b83a30', '!', '#fff', 36, 29); c.globalAlpha = 1;
    c.fillStyle = 'rgba(103,62,34,.75)'; for (let i = 0; i < 60; i++) { const x = R(i, 31) * w, l = 4 + R(i, 34) ** 3 * 40; c.fillRect(x, 508 - l, 1.5 + R(i, 33) * 3, l); } // rust creeping up from the plinth
  }, { key: 'armari-paper', clear: 1, rough: .72 });
  return { parts: { paint, plain, matte, metal }, extra: [skin] };
}
