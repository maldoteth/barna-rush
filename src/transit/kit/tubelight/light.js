// Light of long tubes: one material for a whole station of tiles, panels and steel (first made for Urquinaona). Its light is worked out, not baked: every row of tubes is a straight line, and a straight line of light
// has an exact answer for how much it gives a surface (Heitz and Hill, "Linear-light shading with linearly transformed cosines") and for
// where its mirror image lies. So the vault shines tile by tile, and nothing has to be downloaded.
import * as THREE from 'three';
import { aloof } from '../../../land.js';

export const NL = 10;
/** What a face is made of: the first number of its `kind`. */
export const K = { PLAIN: 0, VAULT: 1, FLOOR: 2, STRIPS: 3, PANEL: 4, STEEL: 5, GRIME: 6, BED: 7, GRATE: 8, SIGN: 9, GLOW: 10, STONE: 11, RIB: 12, TILES: 13, SLATS: 14, RUBBER: 15, PERF: 16, BLUE: 17, MOSAIC: 18, BROWN: 19, OLD: 20 };

const VS = /* glsl */`
attribute vec4 tint; attribute vec4 kind; attribute vec2 at; uniform vec3 uStep;
varying vec3 vP; varying vec3 vN; varying vec2 vU; varying vec4 vT; flat varying vec4 vK; flat varying vec3 vE;
void main() {
  vec3 pos = position; pos.y = clamp(pos.y + uStep.z, uStep.x, uStep.y) - uStep.z; // moving steps lie flat at both ends
  vP = pos; vN = normal; vU = at; vT = tint; vK = kind; mat3 m = mat3(modelMatrix);
  vE = transpose(m) * (cameraPosition - modelMatrix[3].xyz);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.);
}`;

const FS = /* glsl */`
precision highp float;
uniform vec4 uA[${NL}]; uniform vec4 uB[${NL}]; uniform vec4 uC[${NL}]; uniform int uN; uniform vec3 uSky; uniform vec3 uGround; uniform float uHall; uniform sampler2D uInk; uniform float uGain; uniform vec4 uForm; uniform vec2 uDim;
varying vec3 vP; varying vec3 vN; varying vec2 vU; varying vec4 vT; flat varying vec4 vK; flat varying vec3 vE;
const float PI = 3.14159265;
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 h3(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
float ns(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
float fb(vec2 p) { return ns(p) * .5 + ns(p * 2.13 + 7.) * .28 + ns(p * 4.31 + 3.) * .15 + ns(p * 9.1) * .07; }
// a joint every 1, half as wide as w: how much of this pixel it covers; far away it melts into its share
float ln(float x, float w, float f) { float d = abs(fract(x - .5) - .5); return mix(clamp((w - d) / max(f, 1e-4) + .5, 0., 1.), min(1., w * 2.), smoothstep(.35, .9, f)); }
float step2(float e, float x, float f) { return clamp((x - e) / max(f, 1e-4) + .5, 0., 1.); }

float fpo(float d, float l) { return l / (d * (d * d + l * l)) + atan(l / d) / (d * d); }
float fwt(float d, float l) { return l * l / (d * (d * d + l * l)); }
float lit(vec3 p, vec3 n, vec3 a, vec3 b) {
  vec3 A = a - p, B = b - p; float x = dot(n, A), y = dot(n, B); if (x <= 0. && y <= 0.) return 0.;
  if (x < 0.) A = mix(B, A, y / (y - x)); if (y < 0.) B = mix(A, B, x / (x - y));
  vec3 w = B - A; float len = length(w); if (len < 1e-4) return 0.; w /= len; float l1 = dot(A, w), l2 = dot(B, w); vec3 o = A - l1 * w; float d = max(length(o), .02);
  return max(0., (fpo(d, l2) - fpo(d, l1)) * dot(n, o) + (fwt(d, l2) - fwt(d, l1)) * dot(n, w)) / PI;
}
// the trays above the tubes, the hanging bands and the edges of the platforms keep the light from where it does not fall
float seen(int i, vec3 p) {
  float w = uC[i].w; if (abs(w) < .5) return 1.; if (w > 2.5) { vec3 a = uA[i].xyz, d = uB[i].xyz - a; return smoothstep(.14, -.22, p.y - a.y - d.y * clamp(dot(p - a, d) / max(dot(d, d), 1e-4), 0., 1.)); } float s = sign(w), v = 1., x = p.x * s, lx = uA[i].x * s, ly = uA[i].y;
  if (abs(w) > 1.5) { float e = lx - .35; if (x < e) v = 1. - smoothstep(uForm.y - .10, uForm.y + .03, mix(ly, p.y, clamp((lx - e) / max(lx - x, 1e-3), 0., 1.))); v *= smoothstep(2.45, 2.2, p.y); }
  else { vec2 d = normalize(p.xy - uA[i].xy + 1e-4); v = smoothstep(-.42, .3, dot(d, normalize(vec2(-.42 * s, -1.)))); float e = lx + .2; if (abs(p.x) > e + .02) { float c = e * sign(p.x) * s; v *= 1. - smoothstep(uForm.y - .06, uForm.y + .05, mix(ly, p.y, clamp((c - lx) / (x - lx), 0., 1.))); } }
  if (p.y < -.02) { float c = mix(p.x, uA[i].x, clamp(-p.y / (ly - p.y), 0., 1.)); v *= 1. - smoothstep(uForm.x - .04, uForm.x + .03, abs(c)); }
  return v;
}
// what a mirror would see in a platform hall: the two walls with their bands, the vault, the dark over the tracks
vec3 room(vec3 p, vec3 r) {
  if (uHall < .5) { // a hall as steel sees it: pale walls with dark things before them, a dark ceiling, the floor bright further off and dark at one's feet
    vec3 q = p + r * 2.4; float a = ns(q.xz * .9 + vec2(q.y * .35, 0.)), wall = mix(.10, 1., smoothstep(.34, .62, a)), low = mix(.22, 1.35, smoothstep(.30, .70, ns(q.xz * 1.7 + 9.))); vec3 w = uSky * 3.4 * wall; return r.y < 0. ? mix(w, vec3(1., .94, .87) * mix(low * .05, .27 * mix(.40, 1.25, smoothstep(.25, .75, ns((p + r * .5).xz * 2.6 + 3.))), smoothstep(.20, .66, -r.y)), smoothstep(.0, .22, -r.y)) : mix(w, uSky * .22, smoothstep(.10, .30, r.y)); }
  float side = r.x < 0. ? -1. : 1., tx = (side * uForm.z - p.x) / (abs(r.x) < 1e-4 ? 1e-4 * side : r.x), ty = r.y > 0. ? (uForm.w - p.y) / r.y : 1e3, y = p.y + r.y * tx;
  vec3 c = tx < ty ? (y < -.02 ? vec3(.008) : y < .75 ? vec3(.66, .36, .004) : y < uForm.y - .02 ? vec3(.66, .65, .62) : y < uForm.y + .21 ? vec3(.72, .40, .006) : y < uForm.y + .38 ? vec3(.012) : vec3(.05, .044, .035)) : vec3(.10, .083, .062);
  return c * (p.y < -.03 ? .22 : 1.) * (1. - smoothstep(44., 56., abs(p.z + r.z * min(tx, ty))));
}
void main() {
  int k = int(vK.x + .5); vec3 n = normalize(vN), P = vP, V = normalize(vE - vP); if (!gl_FrontFacing) n = -n; vec3 base = pow(vT.rgb, vec3(2.2)); float gl = vT.a, occ = 1., seed = vK.w, spark = 1., mir = 1.; vec2 u = vU, f = fwidth(vU); vec3 glow = vec3(0.); float bump = 1.; vec3 col = base; float metal = 0.;
  vec3 tU = normalize(dFdx(vP) * dFdy(vU).y - dFdy(vP) * dFdx(vU).y + 1e-9), tV = normalize(-dFdx(vP) * dFdy(vU).x + dFdy(vP) * dFdx(vU).x + 1e-9);
  if (dot(cross(tU, tV), n) < 0. && false) tV = -tV;
  if (k == ${K.VAULT} || k == ${K.BLUE}) { // small glazed tiles of 1926: u.x round the vault, u.y along it
    vec2 size = vec2(.075, .15), g = u / size; float row = floor(g.x); g.y += mod(row, 2.) * .5 + (h1(vec2(row, 3.)) - .5) * .12; vec2 c = vec2(row, floor(g.y)), fg = f / size; vec3 h = h3(c + 11.);
    float jw = .035 + .05 * ns(c * .21); float j = max(ln(g.x, jw, fg.x), ln(g.y, jw * .5, fg.y)); float far = smoothstep(.25, 1.1, max(fg.x, fg.y));
    float dirt = fb(u * vec2(.55, .38) + 4.), patch_ = fb(u * vec2(.9, .7) + 31.);
    vec3 tile = mix(vec3(.55, .485, .40), vec3(.43, .37, .30), h.x * h.x); tile = mix(tile, vec3(.43, .345, .12), step(.965, h.y) * smoothstep(.5, .65, patch_) * .7); tile *= .80 + .34 * dirt + .10 * (h.z - .5);
    float worn = smoothstep(.60, .70, patch_ + .10 * (h.x - .5)); tile = mix(tile, tile * vec3(.60, .57, .52), worn * (.35 + .65 * h.z));
    float gone = step(.993, h.z) * step(.55, patch_) ; tile = mix(tile, vec3(.16, .135, .11), gone);
    float black = smoothstep(.5, .85, dirt) * .55 + worn * .35; vec3 joint = mix(vec3(.50, .47, .41), vec3(.10, .085, .07), clamp(black + .25 * ns(u * 5.), 0., 1.));
    if (k == ${K.BLUE}) { tile = vec3(.006, .007, .017) * (.7 + .6 * h.x); joint = vec3(.018, .018, .022); }
    col = mix(tile, joint, j); gl = mix(.93 - .2 * worn, .25, max(j, gone)); float amp = mix(.034, .055, step(.90, h.y)) * (1. - .75 * far) * (1. - j); vec2 e = (fract(g) - .5);
    n = normalize(n + tU * ((h.x - .5) * amp + e.x * abs(e.x) * .16 * (1. - far)) + tV * ((h.y - .5) * amp * 1.3 + e.y * abs(e.y) * .10 * (1. - far)));
    gl -= far * .13; spark = mix(mix(.34, 1.25, step(.90, h.y)), .34, far);
    occ = mix(.55, 1., smoothstep(.6, 4.2, abs(P.x)));
  } else if (k == ${K.FLOOR}) { // u.x from the edge of the platform, u.y along it
    float x = u.x, T = .34, dj = step2(.245, x, f.x) * (1. - step2(.28, x, f.x)), white = 1. - step2(.51, x, f.x), rib = step2(1.53, x, f.x) * (1. - step2(1.87, x, f.x)), grey = (1. - white) * (1. - step2(1.87, x, f.x));
    vec2 g = vec2((x - .51) / T, u.y / T), fg = f / T; vec2 c = floor(g); if (x < .51) c.x = x < .26 ? -2. : -1.; vec3 h = h3(c + seed);
    float j = max(x > .52 ? ln(g.x, .013, fg.x) : 0., ln(g.y, .013, fg.y)); mir = 2.4; vec3 cream = vec3(.56, .485, .385), gr = vec3(.315, .312, .315);
    col = mix(cream, gr, grey) * (.93 + .12 * h.x); float w = fb(u * vec2(1.7, 1.1)); col *= .86 + .24 * w; col = mix(col, col * vec3(.72, .66, .58), smoothstep(.62, .8, fb(u * 2.6 + 9.)) * .6);
    float l = ln(x / .021, .22, f.x / .021); col = mix(col, vec3(.21, .205, .20), rib * l * .8); col = mix(col, vec3(.030, .026, .022), j * .97); col = mix(col, vec3(.075, .075, .078) * (.7 + .9 * ns(u * vec2(90., 60.))), dj);
    if (vK.y > .5) { float stripe = step2(.5, fract(u.y / .5), f.y / .5), z = 1. - step2(.30, x, f.x), chip = smoothstep(.60, .66, fb(u * 9.)); col = mix(col, mix(mix(vec3(.60, .045, .04), vec3(.70, .68, .65), stripe), vec3(.30, .27, .24), chip * .8), z); }
    gl = mix(.72, .3, max(max(j, dj), rib * .6)) - .10 * w; n = normalize(n + vec3(h.y - .5, 0., h.z - .5) * .012 + vec3(rib * (fract(x / .021) - .5) * .5 * (1. - smoothstep(.1, .5, f.x / .021)), 0., 0.));
  } else if (k == ${K.TILES}) { // floors of the halls: size in cm in kind.y, joint in kind.z
    float T = vK.y * .01; mir = 2.2; vec2 g = u / T, fg = f / T, c = floor(g); vec3 h = h3(c + seed); float j = max(ln(g.x, .015, fg.x), ln(g.y, .015, fg.y)); float w = fb(u * 1.3); col = base * (.90 + .13 * h.x) * (.84 + .28 * w); col = mix(col, base * .16, j * (vK.z > .5 ? vK.z / 255. : .85)); gl = gl * mix(1., .4, j) - .08 * w; n = normalize(n + vec3(h.y - .5, 0., h.z - .5) * .010);
    { vec2 q = u / .9, i = floor(q); vec3 r = h3(i + seed + 50.); float d = length((q - i - .15 - .7 * r.xy) * .9); col = mix(col, vec3(.05, .045, .04), step(.72, r.z) * (1. - smoothstep(.011, .017, d + .004 * ns(u * 160.))) * .75); }
  } else if (k == ${K.RUBBER}) { float w = vK.z > .5 ? vK.z / 1000. : .04, l = ln(u.x / w, .24, f.x / w), j = ln(u.y / .34, .012, f.y / .34); col = mix(base, base * (vK.y > .5 ? vK.y / 100. : .36), max(l, j)) * (.85 + .3 * fb(u * 2.)); gl = mix(gl, .2, l); }
  else if (k == ${K.STRIPS}) { // 1972: strips across the station, u.y along the station
    float w = .20, g = u.y / w, c = floor(g), j = ln(g, .035, f.y / w), h = h1(vec2(c, seed)); float d = fb(vec2(u.x * .35, u.y * .5) + 20.); base *= mix(.42, .85, smoothstep(uDim.x, uDim.y, P.z)); col = base * (.90 + .13 * h) * (.66 + .56 * d); col = mix(col, vec3(.045, .036, .028), j * .9); gl = .35; float e = fract(g) - .5; n = normalize(n + vec3(0., 0., e * e * e * 1.1)); if (uHall > .5) occ = mix(.34, 1., smoothstep(1.2, 4.6, abs(P.x)));
  } else if (k == ${K.PANEL}) { // the bent walls: narrow boards lying along the platform; kind.y the height in cm where yellow begins, kind.z how worn
    float w = .152, g = u.x / w, c = floor(g), j = ln(g, .016, f.x / w); vec3 h = h3(vec2(c, seed)); float yel = 1. - step2(vK.y * .01, u.x, f.x); float bay = vK.z > 127.5 ? 3.03 : 2.4, side = min(fract(u.y / bay), 1. - fract(u.y / bay)) * bay; vec3 wh = vec3(.80, .785, .75), ye = mix(vec3(.95, .535, .002), vec3(.88, .56, .02), mod(vK.z, 128.) / 127.); col = mix(wh, ye, yel) * (.955 + .06 * h.x);
    float d = fb(vec2(u.y * .8, u.x * 2.2) + seed); col *= .93 + .12 * d; col = mix(col, col * vec3(.80, .76, .68), smoothstep(.30, 0., u.x) * .5); col = mix(col, col * .34, j * .8); gl = mix(.62, .5, yel); occ = mix(.42, 1., smoothstep(-.05, .75, u.x)) * mix(.5, 1., smoothstep(.03, .24, side)) * mix(1., .62, smoothstep(1.75, 2.2, u.x)); n = normalize(n + tU * ((fract(g) - .5) * .035 + (h.y - .5) * .012));
  } else if (k == ${K.RIB}) { // u.x along the rib, u.y across it (0 to 1)
    float w = .062; vec2 q = vec2((fract(u.x / w) - .5) * w, (u.y - .5) * .075); float r = length(q), a = clamp((.0175 - r) / max(f.x, 1e-4) + .5, 0., 1.) * step(.16, u.x) * step(u.x, 1.55); col = mix(vec3(.33, .32, .30), u.x < vK.y * .01 ? vec3(.62, .40, .02) : vec3(.60, .59, .56), a); metal = .55 * (1. - a); gl = .62; float rim = smoothstep(.026, .018, r) * (1. - a); col *= 1. - .6 * rim * step(.16, u.x);
  } else if (k == ${K.STEEL}) { metal = .85; float b = ns(vec2(u.x * 3., u.y * 420.)) * .5 + ns(u * 6.) * .5; col = base * (.82 + .3 * b); gl = gl * (.86 + .2 * b); }
  else if (k == ${K.PERF}) { metal = .8; vec2 g = u / .021; g.x += floor(g.y) * .5; float r = length(fract(g) - .5), ff = f.x / .021, hole = mix(clamp((.33 - r) / max(ff, 1e-3) + .5, 0., 1.), .34, smoothstep(.4, 1.2, ff)); col = mix(base, vec3(.055, .052, .048), hole); metal *= 1. - hole; gl = mix(.72, .1, hole); }
  else if (k == ${K.GRIME}) { float d = fb(u * vec2(1.3, 2.7) + seed), e = fb(u * vec2(6., 11.) + 3.); col = base * (.35 + 1.1 * d) * (.7 + .6 * e); col = mix(col, vec3(.30, .28, .25), smoothstep(.70, .78, d * .62 + e * .42) * vK.y / 255.); float cb = ln(u.x / .055 + .8 * ns(vec2(u.y * .35, floor(u.x / .055))), .22, f.x / .055); col = mix(col, col * .35, cb * vK.z / 255.); gl = .28 + .3 * cb * vK.z / 255.; }
  else if (k == ${K.BED}) { float d = fb(u * vec2(1.2, .5) + 2.), e = ns(u * vec2(34., 26.)); col = base * (.55 + .8 * d) * (.82 + .3 * e); float j = ln(u.y / 6.1, .0022, f.y / 6.1); col = mix(col, vec3(.02), j); col = mix(col, vec3(.05, .032, .022), smoothstep(.5, .8, fb(u * 3.1 + 40.)) * .35); gl = .22; }
  else if (k == ${K.GRATE}) { vec2 g = u / .034; vec2 fg = f / .034; float b = max(ln(g.x, .17, fg.x), ln(g.y, .17, fg.y)); col = mix(vec3(.006), base, b); gl = .12; }
  else if (k == ${K.STONE}) { float s = h1(floor(u * 260.)), t = ns(u * 90.), far = smoothstep(.002, .008, max(f.x, f.y)); col = base * mix(.62 + .55 * s * t + .25 * t, .93, far) * (.78 + .4 * fb(u * 1.9 + seed)); }
  else if (k == ${K.MOSAIC}) { vec2 g = u / .058, c = floor(g), fg = f / .058; float under = -2.56 + sqrt(max(0., 48.5 - P.x * P.x)) - P.y; vec3 h = h3(c + 5.); float j = max(ln(g.x, .05, fg.x), ln(g.y, .05, fg.y)); col = base * (.86 + .16 * h.x) * (.75 + .4 * fb(u * 1.5)); col = mix(col, vec3(.13, .11, .09), j * .8); gl = .78; n = normalize(n + (tU * (h.y - .5) + tV * (h.z - .5)) * .05);
    if (vK.y > .5) { // round the old arch: plaster that has come through, and under the vault what is left of a painted frieze
      float e = fb(u * 2.3 + 9.), big = fb(u * vec2(.75, .95) + 3.7), rag = (e - .5) * .55, pl = smoothstep(.505, .52, big + rag * .5) * step(1.72, P.y + rag); vec3 plaster = vec3(.60, .555, .49) * (.72 + .45 * e); plaster = mix(plaster, vec3(.20, .17, .14), smoothstep(.62, .8, fb(u * 5.)) * .5); col = mix(col, plaster, pl); gl = mix(gl, .1, pl);
      float a = P.x * 1.1, keep = smoothstep(.55, .565, ns(vec2(a * 1.5 + 4., 2.)) + rag * .8) * (1. - smoothstep(.30, .32, under + rag * .25)); vec2 q = vec2(a, under) / .15; float leaf = abs(fract(a * 1.6 + sin(under * 17.) * .22) - .5), fr = length(fract(vec2(a, under) * vec2(4.2, 5.) + .3) - .5); vec3 paint = mix(vec3(.030, .042, .095), vec3(.105, .105, .055), smoothstep(.20, .14, leaf)); paint = mix(paint, vec3(.34, .18, .05), smoothstep(.24, .18, fr) * step(.45, h1(floor(vec2(a, under) * vec2(4.2, 5.) + .3)))); paint = mix(paint, vec3(.34, .31, .25), step(.27, under)); paint *= .75 + .5 * e; paint = mix(paint, vec3(.05, .045, .04), max(ln(q.x, .02, fwidth(q.x)), ln(q.y, .02, fwidth(q.y))) * .8); col = mix(col, paint, keep); gl = mix(gl, .7, keep); } }
  else if (k == ${K.OLD}) { // the lining of the old tunnel: soot above, below it paint that peels off damp masonry; u.x round it, u.y along
    float d = fb(u * vec2(.8, .45) + 3.), e = fb(u * vec2(3.4, 2.1) + 5.), low = smoothstep(3.1, 1.9, P.y + (d - .5) * 1.4); col = mix(vec3(.013, .013, .017), mix(vec3(.026, .019, .018), vec3(.085, .062, .055), d), low); col = mix(col, vec3(.135, .118, .110), smoothstep(.565, .66, e * .62 + d * .40) * low * .8); col *= .7 + .6 * ns(u * vec2(23., 19.)); gl = mix(.08, .3, low); n = normalize(n + (tU * (ns(u * 21.) - .5) + tV * (ns(u * 21. + 40.) - .5)) * .34 + (tU * (e - .5) + tV * (d - .5)) * .3); }
  else if (k == ${K.SLATS}) { float w = .115, g = u.x / w, j = ln(g, .16, f.x / w); col = mix(base * (.75 + .5 * h1(vec2(floor(g), seed))), vec3(.002), j); gl = .4; }
  else if (k == ${K.BROWN}) { float w = .30, g = u.x / w, j = ln(g, .03, f.x / w); col = base * (.72 + .5 * fb(u * vec2(2.2, 3.4))); vec2 q = vec2(fract(g) - .5, fract(u.y / .3 + .5 * mod(floor(g), 2.)) - .5) * .3; col *= 1. - .8 * clamp((.011 - length(q)) / max(f.x, 1e-3) + .5, 0., 1.); col = mix(col, vec3(.34, .31, .29), j * .75); gl = .66; }
  else if (k == ${K.SIGN}) { vec4 t = texture2D(uInk, u); if (vK.y > 1.5 && t.a < .5) discard; col = t.rgb * (vK.y > .5 && vK.y < 1.5 ? .56 : 1.); if (vK.z > .5) glow = t.rgb * vK.z * .02; gl = vT.a; }
  else if (k == ${K.GLOW}) glow = base * vK.y * .1;
  else { col = base * (.90 + .16 * fb(u * 2.3 + seed)); }

  vec3 R = reflect(-V, n); float nv = max(dot(n, V), 1e-3), ro = max(.045, (1. - gl) * (1. - gl)), a2 = ro * ro; vec3 F0 = mix(vec3(.045), col, metal), dif = vec3(0.), spe = vec3(0.);
  for (int i = 0; i < ${NL}; i++) { if (i >= uN) break; float s = seen(i, P); if (s < .004) continue; vec3 A = uA[i].xyz, B = uB[i].xyz; dif += uC[i].rgb * (s * lit(P, n, A, B));
    // the spot of the line nearest to the mirrored look
    vec3 a = A - P, b = B - P, ab = b - a; float rr = dot(R, ab), t = clamp((dot(R, a) * rr - dot(a, ab)) / max(dot(ab, ab) - rr * rr, 1e-4), 0., 1.); vec3 q = a + ab * t; float d2 = dot(q, q), d = sqrt(d2), len = length(ab); vec3 l = q / d; float nl = dot(n, l); if (nl <= 0.) continue;
    vec3 h = l + V; h /= max(length(h), 1e-3); float nh = min(max(dot(n, h), 0.), 1.), wide = clamp(a2 + uA[i].w / (d * 3.), 0., 1.), D = nh * nh * (a2 - 1.) + 1.; D = a2 / (PI * D * D); float norm = a2 / max(wide * wide, 1e-5) * wide * .5; vec3 F = F0 + (1. - F0) * pow(clamp(1. - dot(h, V), 0., 1.), 5.);
    float gap = uB[i].w > 0. ? mix(1., .12, ln(t * len / uB[i].w, .045, d * .006 + ro * 2.)) : 1.; float kk = ro * .5; float G = 1. / ((nl * (1. - kk) + kk) * (nv * (1. - kk) + kk) * 4.); spe += uC[i].rgb * F * (D * norm * G * nl * s * gap * min(1., len / d) * 2.2 * (1. - .25 * metal) / max(d, .12)); }
  vec3 amb = mix(uGround, uSky, n.y * .5 + .5); if (uHall > .5) { amb *= P.y < 0. ? .32 * mix(1., .6, smoothstep(0., -1.1, P.y)) : 1.; amb *= smoothstep(66., 47., abs(P.z)) * .85 + .15; }
  vec3 F = F0 + (max(vec3(gl), F0) - F0) * pow(clamp(1. - nv, 0., 1.), mir > 1. ? 3.6 : 5.); spe *= smoothstep(.0, .32, gl) * spark * mix(1., occ, .6); vec3 c = col * (1. - metal * .84) * (dif + amb) * occ + spe + room(P, R) * F * smoothstep(.25, .8, gl) * (metal > .3 ? 1.5 : min(mir, 1.6)) * occ; { float lum = dot(c, vec3(.3, .59, .11)); c *= .60 + .40 * smoothstep(.0, .11, lum); } c += glow; if (any(equal(floatBitsToUint(c) & uvec3(0x7f800000u), uvec3(0x7f800000u)))) c = vec3(.02); c = clamp(c, 0., 48.); if (k != ${K.GLOW}) c = max(mix(vec3(dot(c, vec3(.3, .59, .11))), c, mix(1.17, .75, metal)), vec3(-.2)); // the film curve of finish.js pales every strong colour: a share below nought keeps enamel deep
 
  c *= uGain; gl_FragColor = vec4(c, k == ${K.PLAIN} && vK.y > .5 ? vK.y / 255. : 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** How bright all of it stands in the picture: a street is developed much lighter than a hall, so from up there the inside is held back. */
export const GAIN = { value: 1 };
const v4 = () => Array.from({ length: NL }, () => new THREE.Vector4());
/** lines: [{ a: [x, y, z], b: [x, y, z], color: [r, g, b], power, side, width, every }]; side 1 or -1: a tray over it opens to the tracks, 2 or -2: a tube behind the band that lights the wall, 3: a tray above it all along, 0: free.
 * hall: a platform hall about x 0; form: the edge of its platforms, the under side of the band, the wall, the vault (metres); dim: from where to where along z the strips of a ceiling grow lighter. */
export function material({ lines, sky, ground, hall = false, ink, glass = false, form = [3.09, 1.92, 5.95, 3.95], dim = [-1e4, -9e3] }) {
  const A = v4(), B = v4(), C = v4(); lines.slice(0, NL).forEach((l, i) => { A[i].set(...l.a, l.width ?? .02); B[i].set(...l.b, l.every ?? 0); C[i].set(...l.color.map(c => c * l.power), l.side ?? 0); });
  if (lines.length > NL) console.warn('urquinaona: more than', NL, 'lines of light in one part');
  return aloof(new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: glass, depthWrite: !glass, side: glass ? THREE.DoubleSide : THREE.FrontSide, uniforms: { uA: { value: A }, uB: { value: B }, uC: { value: C }, uN: { value: Math.min(NL, lines.length) }, uSky: { value: new THREE.Vector3(...sky) }, uGround: { value: new THREE.Vector3(...ground) }, uHall: { value: hall ? 1 : 0 }, uInk: { value: ink }, uGain: GAIN, uForm: { value: new THREE.Vector4(...form) }, uDim: { value: new THREE.Vector2(...dim) }, uStep: { value: new THREE.Vector3(-1e3, 1e3, 0) } } }));
}

/** The soft dark of Bag.shade. */
export const shades = () => aloof(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  vertexShader: 'attribute vec4 kind; attribute vec2 at; varying vec2 vU; varying vec2 vK; void main() { vU = at; vK = kind.yz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'varying vec2 vU; varying vec2 vK; void main() { vec2 e = 1. - smoothstep(vec2(.25), vec2(1.), abs(vU)); float v = 1. - vU.y; gl_FragColor = vec4(.010, .008, .006, vK.x / 255. * (vK.y > .5 ? e.x * e.y : v * v)); }' }));
