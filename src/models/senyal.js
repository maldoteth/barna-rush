// Traffic sign on a grey post, 2.95 m tall. All the faces are on one sheet. Which stands where: public/data/signs.json (tools/signs.mjs, src/signs.js). The face looks to the drivers (-z).
export const meta = {
  id: 'senyal', name: 'Traffic sign', kind: 'street',
  about: 'Every sign stands where the city’s own list has one. Barcelona keeps count of 133,835 of them.',
};
const POST = 0x8f9596, COLS = 8, CELL = 256;

// The faces, by the code of the Reglamento General de Circulación (or a word for the city's own plates): [height in metres, how to draw it]. Every face is .64 m wide and hangs from its upper edge. tools/signs.mjs says which stands where.
const BL = '#1c5fb0', RD = '#c4201f', WH = '#f3f3ee', BK = '#1c1e20', GR = '#3f9a55', P = Math.PI, BIG = .62;
function tools(g, F) {
  const disc = (r, f, x = 128, y = 128) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, sq = (f, x, y, w, h, r = 12) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, poly = (f, ...p) => { g.fillStyle = f; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill(); };
  const t = (s, y, px, f, max = 220, x = 128, w = 700) => { g.font = `${w} ${px}px ${F}`; g.fillStyle = f; g.fillText(s, x, y, max); }, line = (f, w, ...p) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); }, arc = (f, w, x, y, r, a, b) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  const tip = (x, y, a, s, f) => { g.save(); g.translate(x, y); g.rotate(a); poly(f, [-.5 * s, .12 * s], [0, -.6 * s], [.5 * s, .12 * s]); g.restore(); }; // the head of an arrow, pointing up when a = 0
  const way = (f, w, a, ...p) => { line(f, w, ...p); tip(...p[p.length - 1], a, w * 2.5, f); };
  const blue = () => { disc(122, WH); disc(117, BL); }, ban = () => { disc(122, WH); disc(118, RD); disc(90, WH); }, board = (f = BL, y = 8, h = 240) => { sq(WH, 8, y, 240, h, 14); sq(f, 14, y + 6, 228, h - 12, 10); };
  const warn = () => { g.lineJoin = 'round'; for (const [f, w] of [[WH, 26], [RD, 18]]) { g.strokeStyle = g.fillStyle = f; g.lineWidth = w; g.beginPath(); g.moveTo(128, 26); g.lineTo(238, 218); g.lineTo(18, 218); g.closePath(); g.stroke(); g.fill(); } poly(WH, [128, 58], [212, 204], [44, 204]); };
  const plate = (L, h = 16 + L.length * 30, f = WH, ink = BK) => { sq(BK, 12, 2, 232, h, 9); sq(f, 15, 5, 226, h - 6, 7); L.forEach((s, i) => t(s, 2 + (h - L.length * 30) / 2 + 16 + i * 30, 25, ink, 210)); };
  const bike = (x, y, s, f) => { const q = (a, b) => [x + a * s, y + b * s], w = 9 * s; arc(f, w, ...q(-46, 22), 30 * s, 0, 7); arc(f, w, ...q(46, 22), 30 * s, 0, 7); line(f, w, q(-46, 22), q(-24, -24), q(28, -24), q(-6, 22), q(-46, 22)); line(f, w, q(46, 22), q(24, -40), q(42, -44)); line(f, w, q(-6, 22), q(-30, -38)); line(f, w * 1.1, q(-44, -40), q(-16, -40)); };
  const man = (x, y, s, f, k = 1) => { const q = (a, b) => [x + a * s * k, y + b * s], w = 13 * s; disc(11 * s, f, ...q(4, -58)); line(f, w * 1.5, q(2, -36), q(-3, 2)); line(f, w, q(-3, 2), q(16, 26), q(18, 54)); line(f, w, q(-3, 2), q(-12, 28), q(-32, 50)); line(f, w * .8, q(2, -36), q(20, -14), q(34, -10)); line(f, w * .8, q(2, -36), q(-18, -20), q(-22, 0)); };
  return { g, disc, sq, poly, t, line, arc, tip, way, blue, ban, board, warn, plate, bike, man };
}
const speed = n => [BIG, d => { d.ban(); d.t(n, 137, 116, BK, 164); }], slope = (n, up) => [BIG, d => { d.warn(); up ? d.poly(BK, [62, 196], [194, 196], [194, 152]) : d.poly(BK, [62, 196], [194, 196], [62, 152]); d.t(n + '%', 134, 34, BK, 66); }], stop = both => [BIG, d => { const { g } = d; d.disc(122, WH); d.disc(118, RD); d.disc(94, BL); g.save(); g.beginPath(); g.arc(128, 128, 97, 0, 7); g.clip(); d.line(RD, 24, [58, 58], [198, 198]); if (both) d.line(RD, 24, [198, 58], [58, 198]); g.restore(); }];
const turnBan = k => [BIG, d => { d.ban(); const x = a => 128 + (a - 128) * k; d.way(BK, 20, P / 2 * k, [x(100), 186], [x(100), 108], [x(160), 108]); d.line(RD, 20, [k > 0 ? 64 : 192, 64], [k > 0 ? 192 : 64, 192]); }], go = f => [BIG, d => { d.blue(); f(d); }], one = a => go(d => { const c = Math.sin(a), s = -Math.cos(a); d.way(WH, 32, a, [128 - c * 78, 128 - s * 78], [128 + c * 34, 128 + s * 34]); }), bend = k => go(d => { const x = a => 128 + (a - 128) * k; d.way(WH, 30, P / 2 * k, [x(92), 204], [x(92), 108], [x(162), 108]); });
const fork = (...K) => go(d => { d.line(WH, 26, [128, 210], [128, 140]); for (const k of K) k ? d.way(WH, 26, P / 2 * k, [128, 142], [128 + 48 * k, 142]) : d.way(WH, 26, 0, [128, 146], [128, 78]); }), words = (L, h, f, ink) => [(h ?? 16 + L.length * 30) / 400 + .01, d => d.plate(L, h, f, ink)], zone = (f, name, hours) => [.64, d => { d.sq(WH, 8, 4, 240, 248, 14); d.sq(f, 14, 10, 228, 236, 10); d.t('P', 82, 142, WH); d.t(name, 170, 34, WH); d.t(hours, 214, 25, WH); }], ends = (...K) => [.17, d => { d.plate([''], 62); for (const k of K) d.way(BK, 13, P / 2 * k, [K.length > 1 ? 128 : 128 - 74 * k, 33], [128 + 74 * k, 33]); }];
const rings = (d, f, r, w) => { for (let i = 0; i < 3; i++) { const a = i * P * 2 / 3 - .4; d.arc(f, w, 128, d.ringY ?? 128, r, a, a + 1.45); d.tip(128 + Math.cos(a) * r, (d.ringY ?? 128) + Math.sin(a) * r, a, w * 2.3, f); } }; // round to the left, as traffic goes
const home = d => { d.board(); d.poly(WH, [150, 112], [194, 72], [238, 112]); d.g.fillStyle = WH; d.g.fillRect(160, 108, 68, 92); d.man(92, 118, 1.1, WH); d.man(44, 146, .72, WH, -1); d.disc(9, WH, 138, 190); };
const FACES = {
  'P-1': [BIG, d => { d.warn(); d.way(BK, 24, 0, [128, 194], [128, 104]); d.line(BK, 11, [88, 154], [168, 154]); }], 'P-4': [BIG, d => { d.warn(); d.ringY = 158; rings(d, BK, 33, 11); d.ringY = undefined; }], 'P-15a': [BIG, d => { d.warn(); d.g.fillStyle = BK; d.g.beginPath(); d.g.moveTo(66, 188); d.g.bezierCurveTo(102, 188, 98, 138, 128, 138); d.g.bezierCurveTo(158, 138, 154, 188, 190, 188); d.g.fill(); }],
  'P-16a_10': slope(10), 'P-16a_12': slope(12), 'P-16a_15': slope(15), 'P-16a_18': slope(18), 'P-16b_10': slope(10, 1), 'P-16b_12': slope(12, 1), 'P-16b_15': slope(15, 1), 'P-16b_18': slope(18, 1),
  'P-17': [BIG, d => { d.warn(); for (const k of [-1, 1]) d.line(BK, 14, [128 + 38 * k, 196], [128 + 38 * k, 168], [128 + 14 * k, 146], [128 + 14 * k, 106]); }], 'P-21': [BIG, d => { d.warn(); d.man(108, 154, .7, BK); d.man(150, 162, .56, BK); }], 'P-22': [BIG, d => { d.warn(); d.bike(128, 158, .72, BK); }], 'P-25': [BIG, d => { d.warn(); d.way(BK, 17, P, [106, 122], [106, 180]); d.way(BK, 17, 0, [150, 194], [150, 136]); }], 'P-50': [BIG, d => { d.warn(); d.poly(BK, [116, 92], [140, 92], [134, 162], [122, 162]); d.disc(11, BK, 128, 182); }],
  'R-1': [BIG, d => { d.g.lineJoin = 'round'; for (const [f, w] of [[WH, 26], [RD, 18]]) { d.g.strokeStyle = d.g.fillStyle = f; d.g.lineWidth = w; d.g.beginPath(); d.g.moveTo(18, 38); d.g.lineTo(238, 38); d.g.lineTo(128, 230); d.g.closePath(); d.g.stroke(); d.g.fill(); } d.poly(WH, [52, 58], [204, 58], [128, 190]); }], 'R-2': [BIG, d => { const o = r => Array.from({ length: 8 }, (_, i) => [128 + Math.cos((i + .5) * P / 4) * r, 128 + Math.sin((i + .5) * P / 4) * r]); d.poly(WH, ...o(126)); d.poly(RD, ...o(117)); d.t('STOP', 134, 80, WH, 192); }],
  'R-402': go(d => rings(d, WH, 62, 22)), 'R-101': [BIG, d => { d.disc(122, WH); d.disc(118, RD); d.sq(WH, 36, 105, 184, 46, 4); }], 'R-100': [BIG, d => d.ban()], 'R-302': turnBan(1), 'R-303': turnBan(-1),
  'R-400a': one(P / 2), 'R-400b': one(-P / 2), 'R-400c': one(0), 'R-400d': bend(1), 'R-400e': bend(-1), 'R-401a': one(P * .75), 'R-401b': one(-P * .75), 'R-403a': fork(0, 1), 'R-403b': fork(0, -1), 'R-403c': fork(1, -1),
  'R-301_20': speed('20'), 'R-301_30': speed('30'), 'R-301_40': speed('40'), 'R-301_50': speed('50'), 'R-301_60': speed('60'), 'R-301_80': speed('80'), 'R-407': go(d => d.bike(128, 128, .98, WH)),
  'S-11': [BIG, d => { d.board(); d.way(WH, 40, 0, [128, 214], [128, 94]); }], 'S-13': [BIG, d => { d.board(); d.poly(WH, [128, 34], [220, 206], [36, 206]); for (const x of [74, 98, 122, 146, 170]) d.poly(BK, [x, 196], [x + 12, 196], [x + 14, 182], [x + 5, 182]); d.man(126, 134, .8, BK); }], 'S-15a': [BIG, d => { d.board(); d.line(WH, 38, [128, 216], [128, 92]); d.g.fillStyle = RD; d.g.fillRect(70, 50, 116, 42); d.g.strokeStyle = WH; d.g.lineWidth = 6; d.g.strokeRect(70, 50, 116, 42); }],
  'S-28': [BIG, home], 'S-29': [BIG, d => { home(d); d.line(RD, 20, [22, 232], [234, 24]); }], 'S-35': [BIG, d => { d.board(); d.bike(128, 126, 1.1, WH); }], 'S-18': [BIG, d => { d.board(); d.sq(WH, 34, 92, 188, 76, 6); d.t('TAXI', 133, 62, BK, 170); }], bus: [BIG, d => { d.board(); d.t('BUS', 92, 74, WH, 190); d.t('TAXI', 168, 64, WH, 190); }],
  'R-307': stop(1), 'R-308': stop(0), 'S-17': [BIG, d => { d.board(); d.t('P', 140, 200, WH); }], bicis: [BIG, d => { d.board(); d.t('P', 92, 122, WH); d.bike(128, 188, .72, WH); }], blava: zone(BL, 'Zona blava', 'Feiners 9-20 h'), verda: zone(GR, 'Residents', 'Feiners 8-20 h'), carrega: words(['Càrrega', 'i descàrrega', 'Feiners 8-20 h']),
  escola: words(['Zona escolar'], 50, '#f0c22e'), pmr: [.24, d => { d.plate([''], 88); d.disc(8, BK, 124, 16); d.line(BK, 9, [124, 26], [126, 50], [150, 50], [160, 72]); d.arc(BK, 7, 120, 56, 22, .5, 4.3); }], motos: words(['Motos'], 50), vorera: words(['Motos', 'en vorera']), incl_motos: words(['Inclús motos', 'en vorera']), exc_bus: words(['Excepte bus'], 50), exc_carrega: words(['Excepte càrrega', 'i descàrrega']), exc_serveis: words(['Excepte serveis'], 50),
  esq: ends(-1), dre: ends(1), dos: ends(1, -1), '0-24': words(['0-24 h'], 50),
};
const NAMES = Object.keys(FACES), ROWS = Math.ceil(NAMES.length / COLS);
/** Height in metres of face `name`, and its number on the sheet; null for a name that has no face. */
export const faceOf = name => FACES[name] ? { h: FACES[name][0], i: NAMES.indexOf(name) } : null;

let face; // one material for every copy: front from the sheet, back bare aluminium with the same outline
/** attribute true: each copy says in aFace which face it shows; otherwise the place decides (for the album and the workshop). */
export function faceMaterial(k, own) {
  if (own) { const m = faceMaterial(k).clone(); m.onBeforeCompile = s => paint(s, 'aFace', 'attribute float aFace;'); m.customProgramCacheKey = () => 'senyal-own'; return m; }
  if (face) return face; const c = document.createElement('canvas'); c.width = COLS * CELL; c.height = ROWS * CELL; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = 'butt'; g.lineJoin = 'round'; const d = tools(g, k.FONT);
  NAMES.forEach((n, i) => { g.save(); g.translate(i % COLS * CELL, Math.floor(i / COLS) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); g.save(); FACES[n][1](d); g.restore(); g.globalCompositeOperation = 'source-atop'; for (let j = 0; j < 20; j++) { g.fillStyle = `rgba(74,66,54,${.04 + k.hash(i, j) * .08})`; g.fillRect(k.hash(j, i + 9) * 256, k.hash(i + 30, j) * 230, 2 + k.hash(j, 5) * 5, 20 + k.hash(j, 6) * 80); } g.restore(); });
  const m = new k.THREE.CanvasTexture(c); m.colorSpace = k.THREE.SRGBColorSpace; m.anisotropy = 8; face = new k.THREE.MeshStandardMaterial({ map: m, roughness: .38, alphaTest: .5, side: k.THREE.DoubleSide }); face.name = 'senyal-face';
  face.onBeforeCompile = s => paint(s, `mod(floor(sm[3].x * .37) * 3. + floor(sm[3].z * .29) * 5., ${NAMES.length - 12}.)`, ''); face.customProgramCacheKey = () => 'senyal-face'; return face;
}
function paint(s, pick, head) {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + head).replace('#include <uv_vertex>', `#include <uv_vertex>
      mat4 sm = modelMatrix;
      #ifdef USE_INSTANCING
      sm = sm * instanceMatrix;
      #endif
      float pick = ${pick}; vMapUv = vec2((mod(pick + .1, ${COLS}.) - .1 + uv.x) / ${COLS}., 1. - (floor((pick + .1) / ${COLS}.) + 1. - uv.y) / ${ROWS}.);`);
  s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(.2, .208, .212);');
}

export function build(k, detail) {
  const far = !!detail, { put, box, cyl, lathe, THREE } = k, Q = Math.PI / 2, paint = [], metal = [];
  const plates = put(k.card(.64, .64), { rot: [0, Math.PI, 0], at: [0, 2.62, -.047] });
  if (far) return { parts: { paint: [k.paint(new THREE.CylinderGeometry(.03, .03, 2.95, 4, 1, true), POST, 0, 1.475, 0)] }, extra: [{ geo: plates, mat: faceMaterial(k) }] };
  paint.push(lathe([[.03, 0], [.03, 2.93]], POST, 14), lathe([[.034, 2.925], [.034, 2.95], [.02, 2.958], [0, 2.96]], 0x34393b, 14), lathe([[.055, 0], [.05, .012], [.031, .03]], 0x74746c, 14)); for (const y of [2.76, 2.45, 2.2]) metal.push(lathe([[.031, y - .015], [.0345, y - .015], [.0345, y + .015], [.031, y + .015]], 0xaab0b1, 14), box(.12, .03, .012, 0xa0a6a7, 0, y, -.038), cyl(.007, .007, .02, 0xc4c8c8, 6, .042, y, -.028, Q), cyl(.007, .007, .02, 0xc4c8c8, 6, -.042, y, -.028, Q));
  const mud = new THREE.Color(0x544c3e); for (const g of paint) k.shade(g, (x, y, z, c) => { if (y < .5) c.lerp(mud, .55 * (1 - y / .5)); });
  const stuck = k.decal(k.paint(new THREE.CylinderGeometry(.0312, .0312, .42, 14, 1, true), 0xffffff, 0, 1.42, 0), 256, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; const st = (x, y, a, bw, bh, col, t, tc, px) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(-bw / 2, -bh / 2, bw, bh); c.fillStyle = tc; c.font = `700 ${px}px sans-serif`; c.fillText(t, 0, 2, bw * .88); c.restore(); }; st(128, 90, .06, 84, 90, '#e6e2d4', 'CLASSES', '#7d2320', 17); st(60, 210, -.1, 76, 56, '#c0402f', 'PROU!', '#fff', 22); st(170, 250, .12, 70, 70, '#24282c', 'RUMBA', '#e2b52d', 18); st(110, 390, -.05, 88, 60, '#3d7f58', 'HORT', '#fff', 24); st(220, 420, .08, 60, 90, '#d3a62a', '?', '#1b1b1b', 46); }, { key: 'senyal-stickers', clear: 1, rough: .6 });
  return { parts: { paint, metal }, extra: [{ geo: plates, mat: faceMaterial(k) }, stuck] };
}
