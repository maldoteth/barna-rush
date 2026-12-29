import * as THREE from 'three';
import { pass, v, v2, v4, VIEW, GRAIN } from './pass.js';
import { FACE } from './chunks.js';

/** Follows the mirrored view of everything smooth through the picture itself: wet ground, car paint, glass, polished stone, metal. Rough things scatter the ray. Writes the light it met, times how sure that is (a). Where it meets nothing, the mirror that the material has worked out by itself stays (mirrored() in chunks.js, streetSee() in kit.js). */
export const follow = () => pass({ tC: v(null), tZ: v(null), tF: v(null), P: v4(), up: v(new THREE.Vector3()), res: v2(), tick: v(0), wet: v(0), paving: v(0), far: v(110) }, `uniform sampler2D tC, tF; uniform highp sampler2D tZ; uniform vec3 up; uniform vec2 res; uniform float tick, wet, far, paving; ${VIEW} ${GRAIN} ${FACE}
  void main() {
    gl_FragColor = vec4(0.); vec4 f = texelFetch(tF, ivec2(gl_FragCoord.xy) * 2, 0); float z = texture2D(tZ, u).r; if (f.a < .03 || f.b <= 0. || f.b > .6 || z > far) return;
    vec3 p = vp(u, z), n = unocta(f.xy); float j = grain(gl_FragCoord.xy, tick), k = grain(gl_FragCoord.yx + 31., tick), rough = f.b * f.b, turn = k * 6.2831853, lean = rough * sqrt(j / max(1. - j, .08)) * .5;
    bool ground = wet > .3 && dot(n, up) > .8; if (paving > .5 && !ground) return; if (ground) n = normalize(n + (j - .5) * .035 * vec3(.25, 0., 1.)); else { vec3 a = normalize(cross(n, abs(n.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.))), b = cross(n, a); n = normalize(n + (a * cos(turn) + b * sin(turn)) * min(lean, .35)); }
    vec3 r = reflect(normalize(p), n); vec2 veiled = vec2(-1.); if (r.z > .2 || dot(r, unocta(f.xy)) < .01) return;
    float t = .06 + z * .012, st = .1 + z * .03, last = 0.; bool hit = false; vec2 s;
    for (int i = 0; i < 28; i++) {
      if (paving > .5 && i == 14) break;
      float a = t + st * j; vec3 q = p + r * a; if (q.z > -.1) break; s = at(q); if (s.x < 0. || s.x > 1. || s.y > 1. || s.y < 0.) break; float g = -q.z - texture2D(tZ, s).r;
      if (g > .004 * z && g < st * 1.6 + .25) { hit = true; float lo = last, hi = a; for (int m = 0; m < 5; m++) { float h = (lo + hi) * .5; q = p + r * h; s = at(q); if (-q.z - texture2D(tZ, s).r > 0.) hi = h; else lo = h; } break; }
      if (g > 0. && -q.z - g < 1.6 && z > 1.6) veiled = s;
      last = a; t += st; st *= paving > .5 ? 1.32 : 1.17;
    }
    if (paving < .5 && (!hit && veiled.x >= 0. || hit && texture2D(tZ, s).r < 1.6 && z > 1.6)) { if (hit) veiled = s; for (int i = 1; i < 15; i++) { vec2 q = veiled + vec2(float(i >> 1) * (.018 + .012 * j) * ((i & 1) == 0 ? 1. : -1.), 0.); if (q.x < .01 || q.x > .99) continue; float d = texture2D(tZ, q).r; if (d > 2.5) { vec3 l = texture2D(tC, q).rgb; gl_FragColor = vec4(min(l, 9.) * .7, .7); return; } } return; }
    if (!hit) return; float zs = texture2D(tZ, s).r; if (zs < 1.6 && z > 1.6 || dot(vp(s, zs) - p, unocta(f.xy)) < .02 + z * .002 || abs(-(p + r * last).z - zs) > st * 1.4 + .25) return;
    vec2 e = smoothstep(vec2(0.), vec2(.08, .05), s) * smoothstep(vec2(0.), vec2(.08, .05), 1. - s); float c = e.x * e.y * smoothstep(far, far * .68, z) * smoothstep(.6, .35, f.b); vec3 l = texture2D(tC, s).rgb; if (any(isinf(l)) || any(isnan(l))) return; gl_FragColor = vec4(min(l, mix(9., 2.5, smoothstep(.04, .3, f.b))) * c, c);
  }`);

/** Wet ground is thousands of tiny tilted mirrors, so a lamp in it is drawn out into a long upright streak; everything else is spread a little, the more the rougher it is, and there a single bright dot counts for less, or it would sparkle. */
export const spread = () => pass({ t: v(null), tZ: v(null), tF: v(null), up: v(new THREE.Vector3()), res: v2(), e: v(1 / 450), wet: v(0), tick: v(0), paving: v(0), far: v(110) }, `uniform sampler2D t, tF; uniform highp sampler2D tZ; uniform vec3 up; uniform vec2 res; uniform float e, wet, tick, far, paving; ${GRAIN} ${FACE}
  void main() {
    vec4 f = texelFetch(tF, ivec2(gl_FragCoord.xy) * 2, 0), s = vec4(0.); float z = texture2D(tZ, u).r, w = 0., j = grain(gl_FragCoord.xy, tick); if (f.a < .03 || f.b <= 0. || z > far + 5.) { gl_FragColor = s; return; }
    vec3 n = unocta(f.xy);
    bool ground = wet > .3 && dot(n, up) > .8;
    if (paving > .5 && !ground) { gl_FragColor = s; return; }
    if (ground) { float st = e * mix(1.6, 4.2, smoothstep(2., 22., z)); for (int i = -7; i <= 7; i++) { if (paving > .5 && abs(i) > 3) continue; float x = float(i) * (paving > .5 ? 2. : 1.) + j - .5, k = 1. / (1. + x * x * .09); s += texture2D(t, u + vec2(0., x * st)) * k; w += k; } }
    else { float r = 1.5 + 11. * smoothstep(.02, .45, f.b); for (int i = 0; i < 14; i++) { float a = (float(i) + j) * 2.399963, q = sqrt(float(i) / 13.) * r; vec2 o = u + vec2(cos(a), sin(a)) * q / res; vec4 g = texelFetch(tF, ivec2(o * res) * 2, 0); float k = smoothstep(.8, .97, dot(unocta(g.xy), n)) * max(0., 1. - abs(texture2D(tZ, o).r - z) / (z * .05 + .05)) + 1e-3; vec4 l = texture2D(t, o); k /= 1. + max(l.r, max(l.g, l.b)); s += l * k; w += k; } }
    gl_FragColor = s / w;
  }`);
