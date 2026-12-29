// Torre Glòries (Jean Nouvel, 2005; until 2017 Torre Agbar): a concrete bullet of 144 m clad in coloured metal squares and windows
// scattered without a grid, behind a second skin of glass louvres. The LEDs on the façade light it blue above and red below.
const C = [1.75, -12.8], RX = 19.6, RZ = 18.1, H = 144.4;
const PROFILE = [[0, .93], [10, .955], [24, .985], [40, 1], [58, .99], [74, .955], [90, .885], [104, .79], [116, .67], [126, .55], [134, .42], [140, .28], [143.2, .145], [H, 0]];
const rad = y => { let i = 1; while (i < PROFILE.length - 1 && PROFILE[i][0] < y) i++; const g = j => PROFILE[Math.max(0, Math.min(PROFILE.length - 1, j))], [a, b, c, d] = [g(i - 2), g(i - 1), g(i), g(i + 1)], t = Math.min(1, (y - b[0]) / (c[0] - b[0])), h = c[0] - b[0], m0 = (c[1] - a[1]) / (c[0] - a[0] || 1) * h, m1 = i > PROFILE.length - 2 ? -.35 : (d[1] - b[1]) / (d[0] - b[0] || 1) * h; return Math.max(0, (2 * t ** 3 - 3 * t * t + 1) * b[1] + (t ** 3 - 2 * t * t + t) * m0 + (-2 * t ** 3 + 3 * t * t) * c[1] + (t ** 3 - t * t) * m1); };
const oval = (d, n = 28) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [+(C[0] + Math.cos(a) * (RX + d)).toFixed(2), +(C[1] + Math.sin(a) * (RZ + d)).toFixed(2)]; });
const LOBBY = [[36.6, -31.5], [44.7, -36.3], [48.3, -23.2], [40.2, -18.4]];

export const meta = {
  id: 'torre_glories', name: 'Torre Glòries',
  about: "Behind the glass louvres are 59,619 strips of painted metal, so the tower changes colour with the hour and the season.",
  kind: 'landmark', at: [41.4034, 2.1895], covers: [oval(1.5)], solid: [oval(.4)],
};

let skinMat;
function lit(k) {                                                                     // the wash of LEDs after dark
  if (skinMat) return skinMat; const base = k.materials().paint, m = skinMat = base.clone(), was = base.onBeforeCompile; m.roughness = .3;
  m.onBeforeCompile = (s, r) => { was?.call(base, s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { float y = kP.y + sin(kP.x * .21 + kP.z * .17) * 9.; vec3 L = mix(vec3(1., .035, .11), vec3(.03, .10, 1.), smoothstep(14., 58., y)); totalEmissiveRadiance += L * (.16 + dot(diffuseColor.rgb, vec3(.55))) * .85 * uNight; }`); };
  m.customProgramCacheKey = () => 'torre-glories'; m.name = 'torre-glories'; return m;
}

export function build(k, detail) {
  const { THREE, box, cyl, prism, hash, merge, paint, put } = k, far = detail > 0, PI = Math.PI, P = { window: [], clear: [], metal: [], plain: [], glass: [], glow: [] };
  const NA = far ? 40 : 88, NY = far ? 52 : 118, ang = i => i / NA * 2 * PI, pt = (a, y, d = 0) => { const r = rad(y); return [C[0] + Math.cos(a) * (RX * r + d), y, C[1] + Math.sin(a) * (RZ * r + d)]; };
  const col = new THREE.Color(), MUTE = new THREE.Color(0x7d8a88), pick = (L, h) => L[Math.floor(h * L.length) % L.length];
  const RED = [0x8e3b32, 0xa8584a, 0xb8746a, 0x7a2f2c, 0xc08e84], BLUE = [0x2f5f8c, 0x4a7fa0, 0x6b98a8, 0x274f7c, 0x7fa3a6], GREY = [0x8c9f98, 0xa7b3aa, 0x75908c, 0xbcc4bc, 0x9aa79e], PALE = [0xc6ccc6, 0xb3bfbb, 0xd5d8d2, 0x9fb0b0];
  // the wall: one flat square after another, some of them windows
  const V = [], K = [], W = [], quad = (a, b, c, d, out) => out.push(...a, ...c, ...b, ...a, ...d, ...c), y0 = 5.2;
  const yy = j => y0 + (H - y0) * (j / NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) {
    const y = yy(j), a = ang(i), n = hash(i * 3 + 1, j * 7 + 2), m = hash(i + 91, j + 17), wave = Math.sin(a * 2 + 1.1) * 14 + Math.sin(a * 3 + y * .06) * 10;
    const pr = Math.max(.02, .82 - (y + wave) / 62) + (Math.abs(y - 112 - wave * .4) < 9 ? .16 : 0), pb = Math.max(.12, 1 - Math.abs(y - 62) / 62), q = [pt(a, y), pt(ang(i + 1), y), pt(ang(i + 1), yy(j + 1)), pt(a, yy(j + 1))];
    if (m > .74 && y < 128) { quad(q[0], q[1], q[2], q[3], W); continue; }
    quad(q[0], q[1], q[2], q[3], V); const hex = n < pr ? pick(RED, m * 1.35) : y > 118 && n > .5 ? pick(PALE, m * 1.35) : hash(i, j + 400) < pb * .72 ? pick(BLUE, m * 1.35) : pick(GREY, m * 1.35); col.set(hex).lerp(MUTE, .28); for (let e = 0; e < 6; e++) K.push(col.r, col.g, col.b);
  }
  const geo = (p, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); if (c) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); else paint(g, 0x3c4d57); return g; };
  P.window.push(geo(W));
  // the glass skin: a gallery at each floor, louvres between
  const ring = (y, d0, d1, dy, n, L) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; quad(pt(a, y, d0), pt(b, y, d0), pt(b, y + dy, d1), pt(a, y + dy, d1), L); } };
  const FL = 34, G = [], S = []; for (let f = 0; f < FL; f++) { const y = y0 + f * 3.95; if (y > 137) break; ring(y, 1.12, 1.12, far ? .3 : .1, far ? 40 : 88, S); if (far) ring(y + .3, 1.12, 0, .01, 40, S); if (!far) { ring(y, .05, 1.12, .004, 88, S); ring(y - .004, 1.12, .05, .004, 88, S); for (let i = 1; i < 6; i++) ring(y + i * .66, 1.22, .98, .3, 72, G); } }
  P.metal.push(paint(geo(S), 0x7d8480)); if (G.length) P.clear.push(paint(geo(G), 0xb9cbc8));
  if (!far) for (let i = 0; i < 44; i++) { const a = ang(i * 2); for (let y = y0; y < 118; y += 22.6) P.metal.push(k.rod(pt(a, y, 1.12), pt(a, Math.min(y + 22.6, 136), 1.12), .035, 0x6d7472, .035, 4)); }
  // foot: dark glass, concrete fins, the way in from the Diagonal
  const foot = oval(-1.6, far ? 24 : 48); P.glass.push(prism(foot, 0, y0, 0x20282c)); P.plain.push(prism(oval(.2, far ? 24 : 64), y0 - .5, y0 + .05, 0x9a9b97, [oval(-1.7, far ? 24 : 48)]));
  if (!far) for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI, x = C[0] + Math.cos(a) * (RX * .94 - .3), z = C[1] + Math.sin(a) * (RZ * .94 - .3); P.plain.push(put(box(.5, y0 - .4, .9, 0xa3a39d, 0, (y0 - .4) / 2, 0), { at: [x, 0, z], rot: [0, PI / 2 - a, 0] })); if (i % 2) P.glow.push(cyl(.16, .16, .06, 0xffe2b0, 8, C[0] + Math.cos(a + .1) * (RX - 2.6), y0 - .52, C[1] + Math.sin(a + .1) * (RZ - 2.6))); }
  P.clear.push(prism(LOBBY, 0, 3.6, 0x9fb4b4)); P.metal.push(prism(LOBBY, 3.6, 3.85, 0x8c9291));
  return { parts: P, extra: [{ geo: geo(V, K), mat: lit(k) }] };
}
