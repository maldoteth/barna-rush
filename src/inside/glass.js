// The panes: leaded glass drawn by rule, once as one sees it and once laid flat as the map of colours the sun shines through.
import * as THREE from 'three';
import { TONES, onWall } from './windows.js'; import { RAYS, FIELD } from './rays.js';

const NAMES = Object.keys(TONES);
const PATTERN = /* glsl */`
uniform vec3 pal[${NAMES.length * 6}]; varying vec2 vP; flat varying vec4 vS, vR;
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float soft2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + 1.), f.x), f.y); }
// irregular pieces: x how far to the lead, yz which piece
vec3 pieces(vec2 p) { vec2 g = floor(p), f = p - g, m = vec2(0.), o = vec2(0.); float b = 9.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 c = vec2(i, j), r = c + .12 + h2(g + c + vS.z) * .76 - f; float d = dot(r, r); if (d < b) { b = d; m = r; o = c; } } b = 9.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 c = vec2(i, j) + o, r = c + .12 + h2(g + c + vS.z) * .76 - f, q = r - m; float l = dot(q, q); if (l > 1e-4) b = min(b, dot(.5 * (m + r), q) / sqrt(l)); } return vec3(b, g + o); }
float line(float e, float w, float px) { float W = max(w, px * .5); return clamp((W - e) / px + .5, 0., 1.) * w / W; }
struct Pane { vec3 col; float lead, thick; vec2 wave; };
// a disc of rings and rays round c
bool disc(vec2 p, vec2 c, float R, float k, inout vec3 cell, inout float heart, inout float ring) { vec2 q = p - c; float d = length(q); ring = min(ring, abs(d - R)); if (d > R) return false; float rw = R / (2.4 + k * 2.), row = floor(d / rw), n = row < .5 ? 1. : floor(5. + row * 5. + k * 3.), a = (atan(q.y, q.x) / 6.2831853 + .5) * n + k * 7. + .34 * sin(d * 5. / R + k * 9.), i = floor(a); float e = min(d - row * rw, (row + 1.) * rw - d); if (row > .5) e = min(e, min(a - i, i + 1. - a) * 6.2831853 * d / n); cell = vec3(e, mod(i, n) + k * 40., row + 60.); heart = 1. - d / R; return true; }
Pane pane(vec2 p, float px) {
  float sd = vS.z, hw = vS.x * .5, H = vS.y; vec2 rnd = h2(vec2(sd, 3.7)), F = vec2((rnd.x - .5) * vS.x * 1.4, -H * (.12 + .25 * rnd.y)), q = p - F; q.x += .22 * sin(p.y * 1.3 + sd) ; float r = length(q), K = clamp(H * .62, 1.6, 7.) / .33; vec3 cell = pieces(vec2(atan(q.x, q.y) * K, log(r) * K * .58)); cell.x *= r / K; float heart = 0., ring = 9.; bool in1 = false;
  if (vR.z > .5) { float g = vR.z > 1.5 ? 2.2 : 6.2; vec2 s = vec2(g, g * .62); if (vR.z > 1.5) { vec2 w = p * 3.2, f = fract(w); cell = vec3(min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)) / 3.2, floor(w)); } else { s.y *= .8 + .5 * rnd.x; cell = pieces(p * s + vec2(p.y * (rnd.y - .5) * 2.4, 0.)); cell.x /= g * .8; } } else for (int i = 0; i < 3; i++) if (!in1) { vec2 z = h2(vec2(sd + float(i) * 5.3, 9.1)); float R = min(hw * mix(.34, .72, h1(z * 91.)), H * .2); in1 = disc(p, vec2((z.x * 1.5 - .75) * hw, H * (.12 + (float(i) + z.y * .8) * .27)), R, z.x, cell, heart, ring); }
  float e = min(cell.x, in1 ? 9. : ring), a = h1(cell.yz + sd), b = h1(cell.yz * 1.7 + sd + 4.), low = soft2(p * .62 + sd) * .65 + soft2(p * 1.7 + sd * 2.) * .35, x = low * 1.15 + (a - .5) * .62 + heart * .34 - .06 + .16 * (p.y / H - .5); int code = int(vS.w + .5), o = (h1(cell.yz * 2.3 + sd + 9.) < float(code >> 10) / 31. ? (code >> 5) & 31 : code & 31) * 6, o2 = ((code >> 5) & 31) * 6; float share = float(code >> 10) / 31.;
  vec3 c = mix(pal[o], pal[o + 1], smoothstep(.12, .42, x)); c = mix(c, pal[o + 2], smoothstep(.46, .66, x)); c = mix(c, pal[o + 3], smoothstep(.74, .98, x)); if (b > .945) c = pal[o + 4]; if (b < .04 || heart > .8) c = pal[o + 5]; o = (code & 31) * 6; vec3 far = mix(pal[o + 1] * .5 + pal[o] * .22 + pal[o + 2] * .28, pal[o2 + 1] * .5 + pal[o2] * .22 + pal[o2 + 2] * .28, share); c = mix(c, far, smoothstep(.12, .4, px));
  Pane P; float fine = 1. - smoothstep(.004, .03, px); vec2 s = p * mix(vec2(5., 21.), vec2(17., 6.), a) + b * 40.; float th = .72 + .5 * b, w1 = soft2(s), w2 = soft2(s.yx * 1.9 + 7.); th += fine * ((w1 - .5) * .5 + (w2 - .5) * .22); vec2 bg = floor(p * 26.), bf = fract(p * 26.) - .5 - (h2(bg + sd) - .5) * .6; float br = .05 + .13 * h1(bg + 2.), bd = length(bf * vec2(1., .7)), bub = step(.86, h1(bg * 1.3 + sd)) * fine; th *= 1. - bub * .4 * smoothstep(br, br * .5, bd); th += bub * .8 * smoothstep(.07, .0, abs(bd - br));
  P.wave = (vec2(w1, w2) - .5) * (.35 + .4 * a); c = pow(max(c, 1e-4), vec3(max(th, .25))); c *= mix(1., .5 + .5 * smoothstep(0., .05, e), fine * .85 + .15); P.thick = th; float bar = vR.w > .5 ? abs(fract(p.y / H * (vR.w + 1.) + .5) - .5) * H / (vR.w + 1.) : 9.; P.lead = max(max(line(e, (vR.z > 1.5 ? .004 : .0065) + .006 * b, px), line(ring, .016, px)), line(bar, .02, px)); P.col = c; return P; }
`;
const LAY = 'attribute vec2 aP; attribute vec4 aS, aR; varying vec2 vP; flat varying vec4 vS, vR;', DRESS = 'vP = aP; vS = aS; vR = aR;';

/** All panes as one mesh, each cut to the ring of its opening; it wears two dresses, the one to be seen and the one for the sheet. */
export function panesOf({ walls, panes }) {
  const A = { position: [], aN: [], aP: [], aF: [], aS: [], aR: [] }, I = []; for (const p of panes) { const W = walls[p.wall], c = W.map, at = A.position.length / 3, k = 1 + .05 / p.w, l = 1 + .05 / p.h; for (const [a, b] of p.ring) { const x = a * k, y = (b - p.h / 2) * l + p.h / 2; A.position.push(...onWall(W, p.u + x, p.v + y)); A.aN.push(...W.n); A.aP.push(x, y); A.aF.push(c[0] + (p.u + x - W.u0) * c[2], c[1] + (p.v + y - W.v0) * c[3]); A.aS.push(p.w, p.h, p.seed, NAMES.indexOf(p.tone[0]) + 32 * NAMES.indexOf(p.tone[1]) + 1024 * Math.round(Math.min(1, Math.max(0, p.tone[2])) * 31)); A.aR.push(0, 0, p.kind, p.bars || 0); }
    for (const f of THREE.ShapeUtils.triangulateShape(p.ring.map(q => new THREE.Vector2(...q)), [])) I.push(...f.map(v => v + at)); }
  const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['aN', 2], ['aP', 2], ['aF', 2], ['aS', 4], ['aR', 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(A[k], n)); g.setIndex(I); return g;
}
const pal = { value: NAMES.flatMap(k => TONES[k].map(c => new THREE.Vector3(...c))) };

export function glassMaterial(shared) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...shared, pal }, vertexShader: `${LAY} attribute vec2 aN; uniform mat4 place; varying vec3 vW; varying vec3 vN; void main() { ${DRESS} vN = vec3(aN.x, 0., aN.y); vW = position; gl_Position = projectionMatrix * viewMatrix * place * vec4(vW, 1.); }`,
    fragmentShader: `${PATTERN} ${RAYS} ${FIELD} varying vec3 vW, vN; uniform float gain, frost; void main() { vec2 fw = fwidth(vP); float px = max(max(fw.x, fw.y), 1e-4); Pane P = pane(vP, px); vec3 d = normalize(vW - EYE), t = vec3(-vN.z, 0., vN.x), b = normalize(d + t * P.wave.x * .5 + vec3(0., P.wave.y * .5 + .06, 0.)); float on = max(dot(sunDir, vN), 0.), s = max(dot(d, sunDir), 0.);
      vec3 inside = fall(litAt(vW - vN * .6), -vN), c = pow(P.col, vec3(1.18)) * (skyFrom(b) * gain + sunCol * (frost * on * (.55 + .9 * P.thick * P.wave.x + .5) + pow(s, 700.) * 2.6 + pow(s, 60.) * .035)); c += inside * (.006 + .022 * P.col); c = mix(c, inside * .05, P.lead); gl_FragColor = vec4(c, 0.); }` });
}

/** Lays all walls beside each other on one sheet; each wall learns its place (map: corner, share of the sheet per metre). */
export function sheet(walls, size) {
  const order = walls.filter(w => w.glazed).sort((a, b) => (b.v1 - b.v0) - (a.v1 - a.v0)); for (let k = 26; k > 4; k -= .25) { let x = 10, y = 10, row = 0, ok = true; for (const w of order) { const W = (w.u1 - w.u0) * k, H = (w.v1 - w.v0) * k; if (x + W + 10 > size) { x = 10; y += row + 14; row = 0; } if (x + W + 10 > size || y + H + 10 > size) { ok = false; break; } w.map = [x / size, y / size, k / size, k / size]; x += W + 14; row = Math.max(row, H); } if (ok) { for (const w of walls) if (!w.glazed) w.map = [-9, -9, 0, 0]; return k; } } throw new Error('inside: the walls do not fit on the sheet');
}
/** Draws the panes once on that sheet. */
export class Bake {
  constructor(geo, size, perMetre) {
    this.rt = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); this.mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, uniforms: { pal }, vertexShader: `${LAY} attribute vec2 aF; void main() { ${DRESS} gl_Position = vec4(aF * 2. - 1., 0., 1.); }`,
      fragmentShader: `${PATTERN} void main() { const float px = ${(1 / perMetre).toFixed(5)}; vec3 s = vec3(0.); for (int i = 0; i < 4; i++) { vec2 p = vP + (vec2(i & 1, i >> 1) - .5) * px * .5; Pane P = pane(p, px * .5); s += pow(P.col, vec3(2.1)) * (1. - P.lead) * (vR.z > 1.5 ? .4 : 1.35); } gl_FragColor = vec4(s * .25, 1.); }` }); const m = new THREE.Mesh(geo, this.mat); m.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(m);
  }
  run(r) { const old = r.getRenderTarget(), c = r.getClearColor(new THREE.Color()), a = r.getClearAlpha(); r.setRenderTarget(this.rt); r.setClearColor(0, 1); r.clear(); r.render(this.scene, new THREE.Camera()); r.setRenderTarget(old); r.setClearColor(c, a); this.mat.dispose(); }
}
/** The third dress: the panes as the sun sees them; how deep they lie goes into the fourth channel. */
export const sunGlass = shared => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: shared, vertexShader: 'attribute vec2 aN, aF; uniform vec3 sunDir; uniform mat4 mShade; varying vec2 v; varying float z; void main() { v = aF; vec4 p = mShade * vec4(position, 1.); z = p.z; gl_Position = dot(aN, sunDir.xz) > .004 ? vec4(p.xyz * 2. - 1., 1.) : vec4(0., 0., 2., 1.); }', fragmentShader: 'uniform sampler2D tPanes; varying vec2 v; varying float z; void main() { gl_FragColor = vec4(texture2D(tPanes, v).rgb, z); }' });
/** What one sees through an opening that has no pane: the sky of the hour. */
export function skyBehind(shared) { const m = new THREE.Mesh(new THREE.SphereGeometry(160, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: shared, vertexShader: 'uniform mat4 place; varying vec3 v; void main() { v = position; gl_Position = (projectionMatrix * viewMatrix * place * vec4(position, 1.)).xyww; }', fragmentShader: `${RAYS} varying vec3 v; void main() { gl_FragColor = vec4(skyFrom(normalize(v - EYE)) * .8, 0.); }` })); m.frustumCulled = false; m.renderOrder = 5; return m; }
