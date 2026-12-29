// The stone of the room: one material for everything the masons, smiths and joiners made. The kind of surface comes with every corner; the numbers are S in tools/inside/stone.mjs.
import * as THREE from 'three';

const HEAD = `varying vec3 rP; varying vec3 rL; varying vec3 rN; varying vec4 rS; flat varying int rK; uniform float uGrey, uGlow, uLamp;
float rh(vec3 p) { p = fract(p * vec3(.1031, .1130, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float rn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(rh(i), rh(i + vec3(1,0,0)), f.x), mix(rh(i + vec3(0,1,0)), rh(i + vec3(1,1,0)), f.x), f.y), mix(mix(rh(i + vec3(0,0,1)), rh(i + vec3(1,0,1)), f.x), mix(rh(i + vec3(0,1,1)), rh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float rRo, rMe, rHi; vec3 rEm;
vec3 blocks(vec2 q, float h, float w, float px) { float r = floor(q.y / h); q.x += rh(vec3(r, 7., 1.)) * 9.; float c = floor(q.x / w); vec2 e = vec2(q.x - c * w, q.y - r * h); e = min(e, vec2(w, h) - e); float d = min(e.x, e.y); return vec3(rh(vec3(r, c, 3.)), (1. - smoothstep(.006, .012 + px, d)) * clamp(.03 / px, 0., 1.), smoothstep(0., .05, d)); }
float tri(float x) { return abs(fract(x) * 2. - 1.); }
float bar(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
// J M J, the holy family, in the middle of the crossing; read by who looks to the altar
float letters(vec2 p, float soft) { float d = min(bar(p, vec2(-.42, -.5), vec2(-.42, .55)), bar(p, vec2(.42, -.5), vec2(.42, .55))); d = min(d, min(bar(p, vec2(-.42, .55), vec2(0., -.05)), bar(p, vec2(.42, .55), vec2(0., -.05)))); vec2 j = vec2(p.x < 0. ? p.x + 1.12 : p.x - 1.12, p.y); d = min(d, bar(j, vec2(.14, -.22), vec2(.14, .45))); vec2 h = j - vec2(-.08, -.22); d = min(d, h.y < 0. ? abs(length(h) - .22) : 9.); return 1. - smoothstep(.075, .075 + soft, d); }
// from the nearest lamp of the vault: one in the middle of each square bay; in the high vault large and small ones on the axis and one on each side
vec2 lampOf(vec3 p, bool wide) { if (wide) return p.xz; if (p.y < 32. || max(abs(p.x), abs(p.z)) < 15.) return mod(p.xz, 7.5) - 3.75; vec2 q = abs(p.x) > abs(p.z) ? p.xz : p.zx; q.x = mod(q.x - 15., 7.5) - 3.75; vec2 b = q, c = vec2(q.x - sign(q.x) * 3.75, q.y), d = vec2(q.x, abs(q.y) - 4.1); if (dot(c, c) < dot(b, b)) b = c; return dot(d, d) < dot(b, b) ? d : b; }`;
const BODY = `{ vec3 p = rP, n = normalize(rN); float px = max(length(fwidth(rP)) * .6, 1e-4), near = clamp(.05 / px, 0., 1.), ao = rS.x; vec3 c = diffuseColor.rgb; int K = rK; rRo = .86; rMe = 0.; rHi = 0.; rEm = vec3(0.);
  float big = rn(p * .3 + 4.), mid = rn(p * 1.7), fine = mix(.5, rn(p * 14.), near);
  if (K == 0) { vec2 q = vec2(abs(n.x) > abs(n.z) ? p.z : p.x, p.y); if (abs(n.y) > .7) q = p.xz; vec3 b = blocks(q, .5, 1.25, px); c *= .93 + .14 * b.x; c *= 1. - .22 * b.y; c *= .95 + .1 * mid; rHi = .003 * b.z + .002 * fine; }
  else if (K == 10) { vec3 b = blocks(vec2(.5, rL.y + 40.), 1.2, 90., px); float spot = .5 * rh(floor(p * 160.)) + .5 * rn(p * 85.), vein = rn(vec3(p.x * 2., p.y * .7, p.z * 2.)); c *= (.9 + .14 * mid + .07 * fine) * (.93 + .14 * rh(vec3(floor((rL.y + 40.) / 1.2), floor(rP.xz / 4. + 90.)))); c *= mix(1., .88 + .24 * spot, clamp(.012 / px, 0., 1.)); c = mix(c, c * vec3(1.1, .97, .9), smoothstep(.5, .8, vein) * .5); c *= 1. - .13 * b.y; rRo = .72; rHi = .002 * fine; }
  else if (K == 1 || K == 2) { c *= .92 + .16 * mid; rHi = .003 * fine; rRo = .78; }
  else if (K == 3) { bool wide = max(abs(p.x), abs(p.z)) < 7.52 && p.y > 47.; c *= .95 + .1 * mid; if (abs(n.y) > .25) { vec2 e = 3.75 - abs(mod(p.xz, 7.5) - 3.75); if (wide) e = 7.5 - abs(p.xz); float d = length(e), v = tri(atan(e.y, e.x) / 6.2831853 * 32.), far = smoothstep(.7, 1.6, d); rHi += .05 * v * far; c *= 1. - .1 * (1. - v) * far; } }
  else if (K == 15) { bool wide = max(abs(p.x), abs(p.z)) < 7.52 && p.y > 47.; vec2 q = lampOf(p, wide); float r = length(q), R = wide ? 2.2 : .95, a = atan(q.y, q.x) / 6.2831853, n = wide ? 96. : 64., t = tri(a * n), soft = clamp(px * n / max(r, .3) * .5, .02, 1.), gold = smoothstep(.72 - soft, .72 + soft, t) * mix(1., .28 / .5, clamp(soft - .5, 0., 1.)), rim = 1. - smoothstep(.12, .12 + px, r - R);
    float id = floor(a * n + .5), row = floor(r * 7.), tile = rh(vec3(id, row, 5.)); c *= (.93 + .1 * mid) * (.95 + .1 * rh(vec3(floor(a * n * 2.), floor(r * 4.), 2.))); vec3 g = mix(mix(vec3(.62, .37, .10), vec3(.88, .62, .24), tile), vec3(.34, .42, .16), step(.86, rh(vec3(id, 3., 8.)))); float on = max(gold * smoothstep(R, R + .4, r) * .8, rim); c = mix(c, g, on); rRo = mix(.82, .32 + .2 * tile, on); rMe = .35 * on; }
  else if (K == 4) { bool nave = abs(p.z) < 7.5 && p.x > -7. || abs(p.x) < 7.5; vec2 q = nave && abs(p.x) < 7.5 && abs(p.z) > 7.5 ? p.zx : p.xz, d = vec2(q.x + q.y, q.x - q.y) * .70710678, g = nave ? d / 1.55 : q / 1.25, id = floor(g), f = fract(g), m = min(f, 1. - f); float t = rh(vec3(id, 2.)), joint = (1. - smoothstep(.003, .006 + px, min(m.x, m.y) * 1.4)) * clamp(.03 / px, 0., 1.), soft = max(.012, px), R = length(p.xz);
    vec3 cream = c * mix(vec3(.93), vec3(1.05, 1.03, .98), t), grey = vec3(.42, .43, .42) * (.85 + .3 * rn(vec3(p.x * 1.3, p.z * 3.1, 2.))), red = vec3(.23, .085, .06) * (.85 + .3 * mid), brown = vec3(.47, .35, .235) * (.88 + .24 * t); float B = 5.303301, u = min(abs(mod(d.x, B * 2.) - B), abs(mod(d.y, B * 2.) - B)); // the bands run from column to column across the bays
    if (nave) { c = cream; float band = 1. - smoothstep(.3, .3 + soft, u); c = mix(c, grey, band * .85); vec2 k = vec2(mod(q.x, 3.75) - 1.875, q.y); float loz = 1. - smoothstep(.6, .6 + soft, abs(k.x) * .32 + abs(k.y)), way = 1. - smoothstep(.13, .13 + soft, abs(abs(k.y) - .72)); if (R > 7.2) { c = mix(c, red, loz); c = mix(c, grey, way * .7); joint *= 1. - loz; } }
    else { c = brown; float band = 1. - smoothstep(.52, .52 + soft, u), edge = max(1. - smoothstep(.55, .55 + soft, abs(abs(p.z) - 15.)), 1. - smoothstep(.75, .75 + soft, abs(abs(p.z) - 7.9))); c = mix(c, cream, max(band, edge)); }
    if (R < 7.1 && abs(p.x) < 7.4) { float a = atan(p.z, p.x) / 6.2831853, ray = tri(a * 16.); c = cream; joint *= .4; c = mix(c, red, (1. - smoothstep(.16, .16 + soft, abs(R - 6.6))) * .9); c = mix(c, grey, (1. - smoothstep(.3, .3 + soft, abs(R - 5.7))) * .7); c = mix(c, brown, smoothstep(-soft, soft, (5.2 - R) / 3. - ray) * .8); if (R < 2.3) { vec2 w = p.xz * 9.; float piece = rh(vec3(floor(w), 4.)); c = mix(vec3(.03, .10, .30), vec3(.10, .32, .58), piece); c = mix(c, vec3(.80, .78, .70), 1. - smoothstep(.09, .09 + soft, abs(R - 2.15))); vec2 l = vec2(-p.z, -p.x); float ink = letters(l, soft); c = mix(c, vec3(.88, .87, .80), ink); } }
    c *= .94 + .08 * (fine - .5) + .1 * mid; c *= 1. - .26 * joint; rRo = .2 + .1 * t + .08 * mid; }
  else if (K == 5) { float a = rh(floor(p * vec3(5., 5., 5.))); c = mix(c, mix(vec3(.66, .45, .14), vec3(.95, .74, .32), a), smoothstep(48., 60., p.y) * .85); rRo = .4 + .25 * a; rMe = .4 * smoothstep(48., 60., p.y); }
  else if (K == 6) { c *= .7 + .5 * rn(p * 5.); rRo = .42; rMe = .75; }
  else if (K == 7) { float g = rn(vec3(p.x * 3., p.y * 40., p.z * 3.)); c *= .82 + .3 * g; rRo = .5; }
  else if (K == 9) { c *= .9 + .15 * tri((p.x + p.z) * 9.); rRo = .95; }
  else if (K == 11) { rEm = c * uGlow; c *= .2; }
  else if (K == 14) { float h = p.x * n.z - p.z * n.x, wire = 1.; for (int i = 0; i < 3; i++) { float t = float(i) * 2.0944 + .5, u = abs(fract((h * cos(t) + p.y * sin(t)) * 2.7) - .5) / 2.7; wire *= 1. - .75 * (1. - smoothstep(.008, .008 + px, u)) * clamp(.03 / px, 0., 1.); } rEm = c * uLamp * wire * (.8 + .4 * rn(p * 2.3)); c *= .5; }
  else if (K == 12) { rRo = .3; rMe = .8; }
  else if (K == 13) { c *= .94 + .1 * mid; rRo = .8; }
  c = mix(c, vec3(.62), uGrey); diffuseColor.rgb = c; }`;

/** The one material of a room; every room gets a new one, for three.js asks onBeforeCompile only once for each, and the light of a room that was let go is gone. */
export function stone() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide }); m.name = 'inside-stone'; m.userData.uniforms = { uGrey: { value: 0 }, uGlow: { value: 1 }, uLamp: { value: .35 } }; m.userData.light = { head: '', body: '' };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.uniforms); const X = m.userData.light;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS; varying vec3 rP; varying vec3 rL; varying vec3 rN; varying vec4 rS; flat varying int rK;').replace('#include <color_vertex>', `#include <color_vertex>
vColor.rgb = pow(color.rgb, vec3(2.2)); { float q = floor(aS.z * 255. + .5); rK = int(q > 127. ? q - 128. : q); rS = aS; rL = position; vec4 w = vec4(position, 1.); vec3 nn = normal;
#ifdef USE_INSTANCING
 w = instanceMatrix * w; nn = mat3(instanceMatrix) * nn;
#endif
 rP = w.xyz; rN = nn; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + X.head).replace('#include <color_fragment>', '#include <color_fragment>\n' + BODY).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rRo;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = rMe;')
      .replace('#include <normal_fragment_maps>', `{ vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition), A = cross(b, normal), B = cross(normal, a); float det = dot(a, A), pxl = length(a) + length(b); vec3 g = sign(det) * (dFdx(rHi) * A + dFdy(rHi) * B); normal = normalize(mix(normal, normalize(abs(det) * normal - g), clamp(.03 / pxl, 0., 1.) * step(1e-12, abs(det)))); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += rEm;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\n{ float o = mix(.12, 1., rS.x); reflectedLight.indirectDiffuse *= o; reflectedLight.indirectSpecular *= o * o; }\n' + X.body);
  }; m.customProgramCacheKey = () => 'inside-stone' + m.userData.light.head.length + '-' + m.userData.light.body.length; return m;
}
