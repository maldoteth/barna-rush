import * as THREE from 'three';
import { FINISH, KIND, NAMES } from './finishes.js';
import { PANEL } from './stations.js';
import { level as storey } from './plan.js';

const VERT = `
precision highp float; precision highp int;
attribute vec4 place; attribute vec4 face; attribute vec4 tint; attribute vec2 pattern, spot;
uniform vec4 uScale; uniform vec4 uAir[2]; uniform vec4 uHigh; uniform sampler2D tAir; uniform float uTime;
varying vec3 vP, vN, vC, vDay, vLamp; varying vec2 vU, vS; flat varying int vF; flat varying float vMap; varying float vSeed;
/** One direction of the light in the air at height k. */
vec3 airAt(vec2 g, float k, float side, float half_) { vec2 n = uAir[1].xy; vec2 q = clamp(g, vec2(.0), n - 1.) + .5; float rows = n.y * uAir[1].z; vec3 c = textureLod(tAir, vec2((side * n.x + q.x) / (n.x * 6.), (half_ * rows + k * n.y + q.y) / (rows * 2.)), 0.).rgb; c *= c; return c * c * uScale.w; }
void air(vec3 p, vec3 n) { vec2 g = (p.xz - uAir[0].xy) / uAir[0].zw; float k = p.y < uHigh.y ? clamp((p.y - uHigh.x) / (uHigh.y - uHigh.x), 0., 1.) : p.y < uHigh.z ? 1. + (p.y - uHigh.y) / (uHigh.z - uHigh.y) : 2. + clamp((p.y - uHigh.z) / (uHigh.w - uHigh.z), 0., 1.), k0 = min(floor(k), 2.), f = k - k0; vec3 w = n * n, s = vec3(n.x > 0. ? 0. : 1., n.y > 0. ? 2. : 3., n.z > 0. ? 4. : 5.); vDay = vLamp = vec3(0.);
  for (int i = 0; i < 3; i++) { if (w[i] < .004) continue; vDay += w[i] * mix(airAt(g, k0, s[i], 0.), airAt(g, k0 + 1., s[i], 0.), f); vLamp += w[i] * mix(airAt(g, k0, s[i], 1.), airAt(g, k0 + 1., s[i], 1.), f); } }
void main() {
  vec3 p = place.xyz * uScale.x + uScale.y, n = face.xyz; vF = int(face.w + .5); vMap = place.w; vC = tint.rgb * tint.rgb * (tint.rgb * .305306 + .682171) + tint.rgb * .012523; vU = pattern * (vF == ${NAMES.indexOf('signs')} || vF == ${NAMES.indexOf('neon')} ? 1. / 32000. : uScale.z); vS = spot; vSeed = 0.;
#ifdef USE_INSTANCING
  mat4 M = instanceMatrix; p = (M * vec4(p, 1.)).xyz; n = mat3(M) * (n / vec3(dot(M[0].xyz, M[0].xyz), dot(M[1].xyz, M[1].xyz), dot(M[2].xyz, M[2].xyz))); vSeed = fract(M[3].x * 7.13 + M[3].z * 3.71); vMap = min(0., place.w);
  if (vF == ${NAMES.indexOf('leaf')}) { float sway = sin(uTime * 1.1 + p.x * 3. + p.z * 5.) * .004 * clamp((p.y - M[3].y) * 1.4, 0., 1.5); p.x += sway; p.z += sway * .6; }
#endif
  n = normalize(n); vN = n; vP = p; if (vMap < .5) air(p + n * .12, n); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`;

const NOISE = `
float h1(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y); }
float ns(vec2 p) { vec2 i = floor(p), q = fract(p); q = q * q * (3. - 2. * q); return mix(mix(h1(i), h1(i + vec2(1., 0.)), q.x), mix(h1(i + vec2(0., 1.)), h1(i + 1.), q.x), q.y); }
float fb(vec2 p) { return ns(p) * .5 + ns(p * 2.03 + 7.1) * .28 + ns(p * 4.1 + 3.7) * .15 + ns(p * 8.3) * .07; }`;

const LIT = `
uniform vec3 uEye, uDay, uSun, uSunC; uniform vec2 uGain; uniform float uLamp, uTime, uGlow; uniform samplerCube tRoom; uniform float uRoom; uniform highp sampler2D tShade; uniform mat4 uShade; uniform float uShadeOn; uniform vec4 uBody[8];
/** What is left of the sun at p: the walls between it and here, with a soft edge. Nothing under the ground, for the earth beside the house is not in the picture of its shadows. */
float sunAt(vec3 p, vec3 n) { if (uShadeOn < .5 || p.y < -.05) return 0.; vec3 q = (uShade * vec4(p + n * .05, 1.)).xyz; vec2 e = abs(q.xy - .5); if (max(e.x, e.y) > .497) return 0.; vec2 m = vec2(textureSize(tShade, 0)), c = q.xy * m - .5, f = fract(c); ivec2 b = ivec2(floor(c)); float s = 0., z = q.z - .0009; for (int y = -1; y < 3; y++) for (int x = -1; x < 3; x++) { vec2 k = vec2(x < 0 ? 1. - f.x : x > 1 ? f.x : 1., y < 0 ? 1. - f.y : y > 1 ? f.y : 1.); s += k.x * k.y * step(z, texelFetch(tShade, b + ivec2(x, y), 0).r); } return s / 9.; }
/** Soft shade under those who stand about. */
float under(vec3 p, vec3 n) { float s = 1.; if (n.y < .5) return s; for (int i = 0; i < 8; i++) { vec4 b = uBody[i]; if (b.w < .1 || abs(p.y - b.y) > .3) continue; s *= 1. - .55 * exp(-dot(p.xz - b.xz, p.xz - b.xz) * 9.); } return s; }`;

const FRAG = `
precision highp float; precision highp int; precision highp sampler2D;
varying vec3 vP, vN, vC, vDay, vLamp; varying vec2 vU, vS; flat varying int vF; flat varying float vMap; varying float vSeed;
uniform sampler2D tLight, tTone, tSigns, tWork; uniform vec2 uTops; uniform vec4 uF[${NAMES.length}], uScale; ${NOISE} ${LIT}
void main() {
  vec4 F = uF[vF]; int kind = int(F.x + .5); vec3 c = vC, n = normalize(vN), v = normalize(uEye - vP); float rough = F.y, metal = floor(F.z) / 10., wet = fract(F.z), ao = 1.; if (!gl_FrontFacing) n = -n; vec2 s = vec2(max(fract(F.w) * 10., .001), floor(F.w) / 100.), w = max(fwidth(vU), vec2(1e-5));
  vec3 tx = normalize(abs(n.y) > .8 ? vec3(1., 0., 0.) : cross(vec3(0., 1., 0.), n)), ty = cross(n, tx); float far = length(uEye - vP);
  if (vMap < 0.) {
    bool key = vMap == ${PANEL.keys}.;
    float panel = key ? 5. : vMap == ${PANEL.welcome}. ? 4. : floor(fract(vSeed * 10.37) * 4.);
    vec2 uv = (vec2(mod(panel, 3.), floor(panel / 3.)) + .006 + .988 * vS) / vec2(3., 2.);
    c = texture2D(tWork, uv).rgb;
    if (!key) {
      float glint = .035 + .22 * pow(1. - max(dot(n, v), 0.), 3.);
      vec3 glass = textureLod(tRoom, reflect(-v, n), 2.).rgb * uRoom;
      gl_FragColor = vec4(c * .86 + glass * glint, 0.); return;
    }
    metal = 0.; rough = .7;
  }
  if (kind == ${KIND.glow}) { gl_FragColor = vec4(c * uGlow * (.4 + 2.6 * max(c.r, max(c.g, c.b))), 0.); return; }
  if (kind == ${KIND.sheet}) { vec4 t = texture2D(tSigns, vU); if (t.a < .35) discard; c *= pow(t.rgb, vec3(2.2)); if (vF == ${NAMES.indexOf('neon')}) { gl_FragColor = vec4(c * uGlow * 2.4, 0.); return; } }
  else if (kind == ${KIND.planks} || kind == ${KIND.mixed} || kind == ${KIND.deck}) {
    vec2 u = vU; float zone = 0.; if (kind == ${KIND.mixed}) { vec2 z = vU * .16; zone = step(fract(z.x + z.y * .55), .5) + 2. * step(fract(z.x * .7 - z.y), .45); if (zone > 1.5) u = mat2(.86, .5, -.5, .86) * u; }
    float row = floor(u.y / s.x), sh = h1(vec2(row, zone + 3.)) * s.y; vec2 q = vec2((u.x + sh) / s.y, u.y / s.x), id = vec2(floor(q.x), row), e = min(fract(q), 1. - fract(q)) * vec2(s.y, s.x); float h = h1(id + zone * 7.), h2 = h1(id * 1.7 + 4.), fade = 1. - smoothstep(.15, .8, max(w.x, w.y) / s.x), gap = kind == ${KIND.deck} ? .004 : .0012;
    float grain = fb(vec2(u.x * 1.6 + h * 30., u.y * 46.)) * .7 + ns(vec2(u.x * 5. + h * 9., u.y * 190.)) * .3; c *= mix(1., .72 + .55 * grain, .5 + .5 * fade); c *= .9 + .2 * h;
    if (kind == ${KIND.mixed}) { float k = h2 + (zone - 1.5) * .16; c *= k < .28 ? vec3(.62, .60, .60) : k < .55 ? vec3(1.05, .98, .92) : k < .8 ? vec3(1.35, 1.12, .88) : vec3(.84, .86, .9); }
    float j = smoothstep(gap, gap + .0016 + w.y, min(e.x, e.y)); c *= mix(1., kind == ${KIND.planks} ? .66 + .34 * j : .3 + .7 * j, fade); rough = clamp(rough + (grain - .5) * .22, .12, 1.); n = normalize(n + ty * (ns(vec2(u.x * 2., u.y * 60.)) - .5) * .02 * fade + tx * (h - .5) * .008); wet *= mix(.5, 1., j); }
  else if (kind == ${KIND.carpet}) { float f = 1. - smoothstep(.002, .02, max(w.x, w.y)); float a = ns(vU * 260.), b = fb(vU * 14.), d = fb(vU * .7); c *= mix(1., .62 + .75 * a, f * .8) * (.9 + .2 * b) * (.93 + .14 * d); n = normalize(n + (tx * (ns(vU * 200. + 3.) - .5) + ty * (ns(vU * 200. + 9.) - .5)) * .5 * f); }
  else if (kind == ${KIND.sisal}) { float f = 1. - smoothstep(.2, .9, w.y / s.x), a = abs(fract(vU.y / s.x) - .5) * 2., m = smoothstep(.0, .5, a); c *= mix(.86, .55 + .55 * m, f) * (.85 + .3 * ns(vec2(vU.x * 90., floor(vU.y / s.x) * 3.))); if (s.y > 0.) { float g = abs(fract(vU.x / s.y) - .5) * s.y; c = mix(c, c * 1.5, smoothstep(.02, .012, g) * .7); } n = normalize(n + ty * (fract(vU.y / s.x) - .5) * .7 * f); }
  else if (kind == ${KIND.slats}) { float q = vU.x / s.x, e = fract(q), id = floor(q), f = 1. - smoothstep(.1, .42, w.x / s.x), g = s.y, k = smoothstep(1. - g - .05, 1. - g + .02, e) + smoothstep(.04, .0, e); vec2 u = vec2(vU.y, vU.x); float grain = fb(vec2(vU.y * 2. + h1(vec2(id, 1.)) * 20., vU.x * 60.)); c *= (.74 + .5 * grain) * (.88 + .24 * h1(vec2(id, 7.))); c *= mix(1. - g * .85, mix(1., .13, clamp(k, 0., 1.)), f); n = normalize(n + tx * (e / (1. - g) - .5) * .55 * f * step(e, 1. - g)); rough = mix(rough, 1., k * f); }
  else if (kind == ${KIND.stacked} || kind == ${KIND.glazed} || kind == ${KIND.mosaic}) { vec2 q = vU / s, id = floor(q), e = min(fract(q), 1. - fract(q)) * s; float h = h1(id), h2 = h1(id * 1.3 + 8.), f = 1. - smoothstep(.2, .8, max(w.x / s.x, w.y / s.y)), g = min(s.x, s.y) * .045, j = smoothstep(g, g * 1.6 + max(w.x, w.y), min(e.x, e.y)); float amp = kind == ${KIND.glazed} ? .55 : kind == ${KIND.stacked} ? .26 : .3; c *= 1. + (h - .5) * amp * mix(.4, 1., f); c *= .86 + .28 * fb(vU / s * 1.4 + h * 9.); c = mix(c, vec3(dot(c, vec3(.33))) * (kind == ${KIND.stacked} ? vec3(1.25, 1.1, .98) : vec3(.55)), (1. - j) * f * .8); rough = mix(.9, clamp(rough + (h2 - .5) * .12, .05, 1.), mix(1., j, f)); wet *= j; n = normalize(n + (tx * (h - .5) + ty * (h2 - .5)) * (kind == ${KIND.glazed} ? .07 : .03) * f); }
  else if (kind == ${KIND.flute}) { float q = vU.x / s.x, id = floor(q), e = fract(q) - .5, f = 1. - smoothstep(.3, .9, w.x / s.x), row = floor(vU.y / s.y), h = h1(vec2(id, row)), odd = step(.86, h1(vec2(id * 1.9, row + 5.))); c = mix(c * (.7 + .6 * h), vec3(.42, .15, .11) * (.8 + .4 * h), odd); float g = abs(e) * 2., y = min(fract(vU.y / s.y), 1. - fract(vU.y / s.y)) * s.y; c *= mix(.8, mix(1.05, .25, smoothstep(.7, 1., g)), f) * mix(1., smoothstep(.0, .004, y) * .6 + .4, f); n = normalize(n + tx * e * 1.7 * f); rough = mix(rough, .8, smoothstep(.8, 1., g) * f); }
  else if (kind == ${KIND.chips}) { vec2 q = vU / s.x, i = floor(q), g = fract(q); float d1 = 9., d2 = 9., id = 0.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 o = vec2(float(x), float(y)), r = o + .15 + .7 * vec2(h1(i + o), h1(i + o + 57.)) - g; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; id = h1(i + o + 13.); } else if (d < d2) d2 = d; } float edge = sqrt(d2) - sqrt(d1), f = 1. - smoothstep(.3, 1., w.x / s.x), chip = smoothstep(.10, .16 + w.x / s.x, edge) * step(.35, id); vec3 k = id > .82 ? vec3(.78, .72, .62) : id > .62 ? c * 1.9 + .06 : id > .48 ? vec3(.30, .26, .24) : c * 1.35; c = mix(c, mix(c, k, chip), mix(.5, 1., f)); }
  else if (kind == ${KIND.spray}) { float a = fb(vU * 24.), b = ns(vU * 70.), k = s.x > .01 ? s.x : 1.; c *= mix(1., .55 + .6 * a + .3 * b, k); n = normalize(n + (tx * (ns(vU * 50.) - .5) + ty * (ns(vU * 50. + 7.) - .5)) * 1.1 * k * (1. - smoothstep(.01, .06, w.x))); }
  else if (kind == ${KIND.cement}) { float a = fb(vU * 1.1 + fb(vU * .6) * 1.4), b = fb(vU * vec2(9., 5.) + 4.); c *= .52 + .72 * a + .24 * b; rough = clamp(rough + (b - .5) * .2, 0., 1.); }
  else if (kind == ${KIND.metal}) { c *= .92 + .16 * ns(vec2(vU.x * 4., vU.y * 160.)); }
  else if (kind == ${KIND.weave}) { float f = 1. - smoothstep(.0012, .006, max(w.x, w.y)); vec2 q = vU * 420.; float a = sin(q.x) * sin(q.y); c *= (.9 + .2 * fb(vU * 5. + vSeed * 9.)) * mix(1., .82 + .3 * a, f); float rim = pow(1. - max(dot(n, v), 0.), 3.); c *= 1. + rim * .5; }
  else if (kind == ${KIND.velvet}) { c *= .86 + .3 * fb(vU * 7. + vSeed * 11.); float rim = pow(1. - max(dot(n, v), 0.), 2.5); c *= .92 + rim * .6; }
  else if (kind == ${KIND.wood}) { vec2 u = vU + vSeed * 3.; float a = fb(vec2(u.x * 2.4, u.y * 34.)), b = ns(vec2(u.x * 9., u.y * 210.)); c *= .74 + .42 * a + .12 * b; rough = clamp(rough + (a - .5) * .2, .1, 1.); }
  else if (kind == ${KIND.rattan}) { vec2 q = vec2(vU.x * 26., vU.y * 70.); float a = sin(q.x * 3.14159), b = fract(q.y + step(0., a) * .5), f = 1. - smoothstep(.1, .7, w.y * 70.), g = smoothstep(.5, .1, abs(b - .5)); if (f > .3 && g < .32 && h1(floor(q)) > .3 && far < 14.) discard; c *= mix(.8, .5 + .75 * g, f) * (.85 + .3 * h1(floor(q))); vec3 lamp = vec3(1., .62, .28) * uGlow * .10; c += lamp * .5; }
  else if (kind == ${KIND.leaf}) {
    float r = abs(vU.x - .5) * 2., k = 1. - smoothstep(.018, .14, max(w.x, w.y));
    float rib = 1. - smoothstep(.006, .038, r), veins = 1. - smoothstep(.015, .104, abs(fract(9. * vU.y - 1.7 * r + .45 * r * r) - .5));
    c *= (.6 + .34 * vU.y + .13 * r) * (.8 + .4 * fb(vU * vec2(9., 7.) + vSeed * 5.));
    c *= 1. + k * (.7 * rib + .3 * veins * (1. - r)) + .7 * pow(max(dot(-v, uSun), 0.), 2.);
    rough = .53 + .24 * r;
  }
  else if (kind == ${KIND.rubber}) { float a = ns(vU * 160.); c *= .8 + .3 * a; c = mix(c, vec3(.35), step(.93, h1(floor(vU * 120.))) * (1. - smoothstep(.004, .02, w.x)) * .6); }
  else if (kind == ${KIND.books}) { float k = vU.x / s.x, id = floor(k + h1(vec2(floor(k), 2.)) * .4), h = h1(vec2(id, floor(vU.y / .4))), g = h1(vec2(id, 9.)); vec3 a = h < .2 ? vec3(.55, .16, .10) : h < .4 ? vec3(.12, .20, .30) : h < .55 ? vec3(.62, .55, .42) : h < .7 ? vec3(.16, .26, .20) : h < .85 ? vec3(.70, .42, .14) : vec3(.72, .70, .66); c = a * (.6 + .5 * g) * mix(1., smoothstep(0., .12, min(fract(k), 1. - fract(k))) * .7 + .3, 1. - smoothstep(.2, .8, w.x / s.x)); }
  else if (kind == ${KIND.marble}) { float a = fb(vU * 2.2), t = abs(fb(vU * 1.4 + a * 1.9) - .48); c *= .92 + .1 * a; c = mix(c, c * vec3(.62, .60, .58), smoothstep(.035, .0, t) * .55); }
  else if (kind == ${KIND.mesh}) {
    vec2 weave = vU / vec2(.006, .008), q = fract(weave) - .5;
    float f = 1. - smoothstep(.22, .78, max(w.x, w.y) / .008);
    if (dot(q, q) < .093 * f) discard;
    float rim = smoothstep(.13, .22, abs(vU.x)), stripe = cos(weave.y * 1.57) * (1. - smoothstep(.002, .018, w.y));
    c *= (1. + (1. - f) * 1.24 + stripe * .37) * (1. - .58 * rim) * (.8 + .35 * smoothstep(.56, .96, vU.y));
  }
  else if (kind == ${KIND.paving}) { vec2 q = vU / s; if (vF == ${NAMES.indexOf('pooltile')}) { float deep = smoothstep(0., .45, ${(storey(-1).y - 0.12).toFixed(2)} - vP.y); vec2 o = vP.xz * 1.9 + vP.y; float t = uTime * .3; q += (vec2(ns(o * 1.3 + t * 1.6), ns(o * 1.5 + 7. - t * 1.6)) - .5) * vec2(.045, .09) * deep; c *= 1. + deep * .5 * (pow(1. - abs(fb(o * 1.1 + vec2(t, -t * .7)) - .47) * 2., 9.) - .25); } q.x += mod(floor(q.y), 2.) * .5; vec2 id = floor(q), e = min(fract(q), 1. - fract(q)) * s; float j = smoothstep(.004, .008 + w.x, min(e.x, e.y)); c *= (.82 + .3 * h1(id)) * (.85 + .3 * fb(vU * 5.)) * (.55 + .45 * j); }
  else if (kind == ${KIND.rock}) { vec2 q = vU * 13., e = vec2(.13, 0.); float f = 1. - smoothstep(.02, .12, w.y), a = fb(q), up = fb(q + e.yx * 3.) - a, side = fb(q + e.xy * 3.) - a; c *= mix(.62, clamp(.74 - up * 3.4, .2, 1.5) * (.6 + .7 * a), .35 + .65 * f); n = normalize(n - (tx * side + ty * up) * 3.2 * f); }
  else if (kind == ${KIND.lattice}) { vec2 q = vU / s, i = floor(q), g = fract(q); float f = 1. - smoothstep(.12, .45, max(w.x / s.x, w.y / s.y)), v = (g.y - .12) / .76, t = abs(abs(g.x * 2. - 1.) - v) * .5, bar = max(1. - smoothstep(.07, .10, min(g.y, 1. - g.y)), 1. - smoothstep(.10, .13, t)); if (bar < .5 && f > .3) { if (far < 15.) discard; c *= .16; } else c *= mix(.62, 1., f) * (.86 + .28 * h1(i)) * (.9 + .2 * fb(vU * 9.)); }
  else if (kind == ${KIND.green}) { c *= .55 + .9 * fb(vU * 9.); }
  else c *= .97 + .06 * fb(vU * 2.1);
  vec3 day = vDay, lamp = vLamp; if (vMap > .5) { vec4 o = vec4(0.); vec2 q = vec2(vS.x * .5, vS.y); vec2 h = q + vec2(.5, 0.); float a = texture2D(tLight, q).g, b = texture2D(tLight, h).g; vec3 s = texture2D(tTone, q).rgb, t = texture2D(tTone, h).rgb; day = a * a * a * uTops.x * s * s; lamp = b * b * b * uTops.y * t * t; }
  vec3 E = day * uDay * uGain.x + lamp * uLamp * uGain.y; float nl = dot(n, uSun), sun = nl > 0. && uSunC.r > .001 ? sunAt(vP, normalize(vN)) * nl : 0.; float shade = under(vP, n); E *= shade; if (kind == ${KIND.leaf}) sun = max(sun, sunAt(vP, n) * abs(nl) * .6);
  float nv = max(dot(n, v), 0.), gloss = 1. - rough; vec3 f0 = mix(vec3(.04), c, metal), fr = f0 + (max(vec3(gloss), f0) - f0) * pow(1. - nv, 5.); vec3 r = reflect(-v, n), room = textureLod(tRoom, vec3(r.x, r.y, r.z), rough * 6.5).rgb * uRoom; float lum = dot(E, vec3(.3, .59, .11)); room *= mix(1., clamp(lum * 1.6, .06, 1.6), .75);
  vec3 hv = normalize(uSun + v); float a2 = pow(max(rough, .12), 4.), nh = max(dot(n, hv), 0.), dd = nh * nh * (a2 - 1.) + 1., spec = a2 / (3.14159 * dd * dd) * .25;
  gl_FragColor = vec4(c * (1. - metal) * (E + uSunC * sun) + fr * room + (fr + .02) * uSunC * sun * min(spec, 12.), 1. - wet * smoothstep(.7, .95, n.y));
}`;

const PANE = `
precision highp float; varying vec3 vP, vN, vC, vDay, vLamp; varying vec2 vU, vS; flat varying int vF; flat varying float vMap; varying float vSeed; ${NOISE} ${LIT}
void main() { vec3 n = normalize(vN), v = normalize(uEye - vP); if (dot(n, v) < 0.) n = -n;
  if (vF == ${NAMES.indexOf('water')}) {
    vec2 q = vP.xz * 1.9; float t = uTime * .5;
    vec2 g = vec2(fb(q + vec2(t, t * .4)) - fb(q + vec2(t + .09, t * .4)), fb(q * 1.13 + vec2(-t * .6, t)) - fb(q * 1.13 + vec2(-t * .6, t + .09)));
    float calm = 1. / (1. + length(uEye - vP) * .16); n = normalize(n + vec3(g.x, 0., g.y) * 1.7 * calm); float nv = abs(dot(n, v));
    float foam = smoothstep(.6, .72, vC.r) * (.3 + .7 * smoothstep(.2, .85, fb(q * 2.4 + vec2(t * 2.8, -t * 2.2)) * .6 + fb(q * 5.6 - t * 3.4) * .5));
    vec3 light = (vLamp + vDay) * uLamp * uGain.y, r = reflect(-v, n); float f = .03 + .97 * pow(1. - nv, 4.), line = smoothstep(.0, .16, r.y) * smoothstep(.62, .16, r.y);
    vec3 above = mix(vec3(.10, .12, .12), vec3(1.15, .88, .6), line) * (.12 + dot(light, vec3(.30))), glint = vec3(.9, 1., 1.) * pow(max(0., 1. - abs(g.x + g.y) * 26.), 6.) * .035 * calm;
    vec3 E = vC * vC * .13 * (light + .08) + glint * light + foam * .4 * light; float a = clamp(.16 + .16 * (1. - nv) + .7 * foam + f * .25, 0., .94);
    gl_FragColor = vec4(E + above * f * .9 * (1. - .85 * step(.6, vC.r)) / a, a); return;
  }
  if (vF == ${NAMES.indexOf('frost')} || vF == ${NAMES.indexOf('haze')}) {
    vec3 E = vC * (vDay * uDay * uGain.x + vLamp * uLamp * uGain.y); if (vF == ${NAMES.indexOf('frost')}) { gl_FragColor = vec4(E * .9 + .01, .9); return; }
    float far = length(uEye - vP); gl_FragColor = vec4(E * .75 + .015, (.03 + .13 * fb(vec2(vP.x * .8 + uTime * .05, vP.y * .7 - uTime * .07) + vP.z)) * smoothstep(.2, 1.1, far) * smoothstep(0., .3, vU.x) * smoothstep(1., .7, vU.x) * smoothstep(1., .45, vU.y)); return;
  }
  float nv = max(dot(n, v), 0.), f = .035 + .965 * pow(1. - nv, 5.); vec3 r = textureLod(tRoom, reflect(-v, n), .6).rgb * uRoom, tone = mix(vec3(1.), vC, .5); float a = clamp(f + .035 + (1. - min(vC.r, min(vC.g, vC.b))) * .35, 0., .9); gl_FragColor = vec4((r * f + (vDay * uDay * uGain.x + vLamp * uLamp * uGain.y) * tone * .02) / a, a); }`;

/** Numbers the shader reads; all skins of the house share them, so one change is a change everywhere. */
export const HOUSE = {
  uEye: { value: new THREE.Vector3() },
  uDay: { value: new THREE.Vector3(1, 1, 1) },
  uLamp: { value: 1 },
  uGlow: { value: 1 },
  uSun: { value: new THREE.Vector3(0, 1, 0) },
  uSunC: { value: new THREE.Vector3() },
  uTime: { value: 0 },
  tRoom: { value: null },
  uRoom: { value: 1 },
  tShade: { value: null },
  uShade: { value: new THREE.Matrix4() },
  uShadeOn: { value: 0 },
  uBody: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
  tSigns: { value: null },
  tWork: { value: null },
};
/** kind, roughness, metal and wetness in one number, size of the pattern in another. */
const table = () =>
  NAMES.map(k => {
    const f = FINISH[k],
      [a, b] = f.size || [0, 0];
    return new THREE.Vector4(KIND[f.kind], f.rough, Math.round((f.metal || 0) * 10) + (f.wet || 0), Math.round(b * 100) + Math.min(0.999, a / 10));
  });

/** The skins of one level: walls, things, glass. level as the file has it, light and tone: how bright and of which colour its walls are lit, day beside lamps; air: the light between them. */
export function skins(head, level, light, tone, air) {
  const A = level.air,
    own = {
      uScale: { value: new THREE.Vector4(head.step * 65535, head.low, head.unit, head.most) },
      uAir: { value: [new THREE.Vector4(A.x0, A.z0, A.dx, A.dz), new THREE.Vector4(A.nx, A.nz, A.ys.length, 0)] },
      uHigh: { value: new THREE.Vector4(...A.ys) },
      tAir: { value: air },
      tLight: { value: light },
      tTone: { value: tone },
      uTops: { value: new THREE.Vector2(...level.tops) },
      uGain: { value: new THREE.Vector2(...storey(level.id).light) },
      uF: { value: table() },
    },
    make = (fragmentShader, o = {}) => {
      const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms: { ...HOUSE, ...own }, ...o });
      m.landKind = 3;
      return m;
    };
  return { solid: make(FRAG), thing: make(FRAG, { side: THREE.DoubleSide }), glass: make(PANE, { transparent: true, depthWrite: false, side: THREE.DoubleSide }) };
}
