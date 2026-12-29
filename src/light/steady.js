import * as THREE from 'three';
import { pass, v, v2, v4 } from './pass.js';

const RING = 'const ivec2 RING[8] = ivec2[8](ivec2(-2, 0), ivec2(2, 0), ivec2(0, -2), ivec2(0, 2), ivec2(-2, -2), ivec2(2, -2), ivec2(-2, 2), ivec2(2, 2));';
/**
 * note(tF, tD, c): what steady() has to know about the dots round dot c, as one whole number. It is worked out for each dot of the small picture, for the finished one has several times as many.
 * + 0 to 8: which of the nine is the nearest to the eye, row by row; + 16: one of them is sky; + 32: all are; + 64: something thin, or gone in the next picture, is so near that it must be looked for.
 */
export const NOTE = `${RING}
  float note(sampler2D tF, highp sampler2D tD, ivec2 c) {
    ivec2 m = textureSize(tF, 0) - 1; float deep = 1., near = 4., some = 0., all = 1., odd = 0.;
    for (int i = 0; i < 9; i++) { ivec2 q = clamp(c + ivec2(i % 3, i / 3) - 1, ivec2(0), m); float f = texelFetch(tF, q, 0).b, d = texelFetch(tD, q, 0).r, sky = step(.99999, d); some = max(some, sky); all = min(all, sky); if (f < 0. || f > 1.5) odd = 1.; if (d < deep) { deep = d; near = float(i); } }
    for (int i = 0; i < 8; i++) if (texelFetch(tF, clamp(c + RING[i], ivec2(0), m), 0).b > 1.5) odd = 1.;
    return near + some * 16. + all * 32. + odd * 64.;
  }`;

/** Where a dot of the scene's picture stood in the last picture. `was`: from this picture's coordinates to the last one's; `jit`: how far this picture was shaken, in dots; tGo: what moved by itself (motion.js). */
export const BEFORE = `uniform sampler2D tGo; uniform highp sampler2D tD; uniform highp mat4 was; uniform vec4 inner; uniform vec2 jit;
  vec2 moved(ivec2 c, float d) { vec2 q = (vec2(c) + .5 - jit) * inner.zw; highp vec4 h = was * vec4(q * 2. - 1., d * 2. - 1., 1.); return q - (h.xy / h.w * .5 + .5) + texelFetch(tGo, c, 0).xy; }`;

/**
 * The picture that remembers: every picture is drawn a part of a dot to the side, and here they are laid over one another along the way each thing has moved. That smooths edges, stills what glitters, evens out every scattered shadow and mirror, and brings a smaller picture up to the size of the screen.
 * A shader that writes -1 as its roughness (pc_face.b) draws something that is gone in the next picture, a drop of rain or a spark: it is taken as it is, as strongly between the dots of the small picture as on them.
 * One that writes 2 there draws part of something thinner than a dot (a bar, a strand), scattered over the pictures: its colour counts for the memory if it is seen anywhere within two dots, or bars would fade away and break up.
 * The alpha of tC is a note(). What the memory holds must look like something near by in the new picture, or it is bent towards it; that keeps ghosts away. Writes light, and in a whether it is sky.
 */
export const steady = () => pass({ tC: v(null), tF: v(null), tH: v(null), tGo: v(null), tD: v(null), was: v(new THREE.Matrix4()), inner: v4(), outer: v4(), jit: v2(), fresh: v(1) }, `uniform sampler2D tC, tF, tH; uniform vec4 outer; uniform float fresh; ${BEFORE}
  vec3 ycc(vec3 c) { return vec3(dot(c, vec3(.25, .5, .25)), dot(c, vec3(.5, 0., -.5)), dot(c, vec3(-.25, .5, -.25))); }
  vec3 rgb(vec3 c) { float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }
  vec3 tame(vec3 c) { return c / (1. + max(c.r, max(c.g, c.b))); }
  vec3 wild(vec3 c) { return c / max(1. - max(c.r, max(c.g, c.b)), .008); }
  vec3 dot_(ivec2 q) { vec3 c = texelFetch(tC, q, 0).rgb; if (any(equal(floatBitsToUint(c) & uvec3(0x7f800000u), uvec3(0x7f800000u)))) return vec3(0.); return ycc(tame(max(c, 0.))); }
  vec4 memory(vec2 q) {
    vec2 p = q * outer.xy, c = floor(p - .5) + .5, f = p - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w = w1 + w2, a = (c - 1.) * outer.zw, b = (c + w2 / w) * outer.zw, d = (c + 2.) * outer.zw;
    vec4 s = texture2D(tH, vec2(b.x, a.y)) * (w.x * w0.y) + texture2D(tH, vec2(a.x, b.y)) * (w0.x * w.y) + texture2D(tH, b) * (w.x * w.y) + texture2D(tH, vec2(d.x, b.y)) * (w3.x * w.y) + texture2D(tH, vec2(b.x, d.y)) * (w.x * w3.y);
    return max(s / (w.x * w0.y + w0.x * w.y + w.x * w.y + w3.x * w.y + w.x * w3.y), 0.);
  }
  ${RING}
  void main() {
    vec2 p = u * inner.xy + jit; ivec2 m = ivec2(inner.xy) - 1, c = ivec2(floor(p)), here = clamp(c, ivec2(0), m); int note = int(texelFetch(tC, here, 0).a + .5), n = note & 15; ivec2 near = clamp(here + ivec2(n % 3, n / 3) - 1, ivec2(0), m); bool rim = (note & 48) == 16;
    float deep = texelFetch(tD, near, 0).r, open = float(note >> 4 & 1), shut = float(note >> 5 & 1), sky = 0., w = 0., best = 0., brief = 0., big = outer.x * inner.z;
    vec3 s = vec3(0.), a = vec3(0.), b = vec3(0.), lo = vec3(1e9), hi = vec3(-1e9), low = lo, high = hi;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      ivec2 q = clamp(c + ivec2(x, y), ivec2(0), m); vec3 l = dot_(q); vec2 o = (vec2(c + ivec2(x, y)) + .5 - p) * mix(1., big, .6); float k = exp(-2.29 * dot(o, o));
      s += l * k; w += k; if (rim) sky += step(.99999, texelFetch(tD, q, 0).r) * k; best = max(best, k); a += l; b += l * l; lo = min(lo, l); hi = max(hi, l);
    }
    if (note > 63) {
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { ivec2 q = clamp(c + ivec2(x, y), ivec2(0), m); float f = texelFetch(tF, q, 0).b; vec2 o = (vec2(c + ivec2(x, y)) + .5 - p) * mix(1., big, .6); brief = max(brief, -f * exp(-2.29 * dot(o, o))); if (f > 1.5) { vec3 l = dot_(q); low = min(low, l); high = max(high, l); } }
      for (int i = 0; i < 8; i++) { ivec2 q = clamp(c + RING[i], ivec2(0), m); if (texelFetch(tF, q, 0).b > 1.5) { vec3 l = dot_(q); low = min(low, l); high = max(high, l); } }
    }
    s /= w; sky = rim ? sky / w : shut; vec2 go = moved(near, deep), from = u - go;
    if (fresh > .5 || min(from.x, from.y) < 0. || max(from.x, from.y) > 1.) { gl_FragColor = vec4(wild(rgb(s)), sky); return; }
    vec4 h = memory(from); vec3 old = ycc(tame(h.rgb)); float speed = length(go * outer.xy); a /= 9.; vec3 sd = sqrt(max(b / 9. - a * a, 0.)) * mix(1.35, .95, clamp(speed * .12, 0., 1.)) + .002; lo = max(min(lo, s), a - sd); hi = min(max(hi, s), a + sd); lo = min(lo, low); hi = max(hi, high);
    vec3 mid = (lo + hi) * .5, half_ = max((hi - lo) * .5, 1e-4), off = (old - mid) / half_; float out_ = max(abs(off.x), max(abs(off.y), abs(off.z))); if (out_ > 1.) old = mid + (old - mid) / out_;
    float k = mix(.07, .14, clamp(speed * .15, 0., 1.)) * mix(.35, 1., best); k = mix(k, min(1., k * 1.6), clamp((out_ - 1.) * .5, 0., 1.));
    k = max(k, brief / best * .7);
    gl_FragColor = vec4(wild(clamp(rgb(mix(old, s, k)), 0., .9921)), mix(clamp(h.a, shut, open), sky, k));
  }`);

/** The places inside a dot at which it is looked at, one after the other: evenly spread whichever number of them one takes. */
export const shake = (i, out) => { const at = (n, base) => { let f = 1, r = 0; while (n > 0) { f /= base; r += f * (n % base); n = Math.floor(n / base); } return r; }; return out.set(at(i % 16 + 1, 2) - .5, at(i % 16 + 1, 3) - .5); };
