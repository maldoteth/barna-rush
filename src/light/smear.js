import * as THREE from 'three';
import { pass, v, v2, v4, GRAIN } from './pass.js';
import { BEFORE } from './steady.js';

/** How many dots of the small picture one tile of ways() covers. */
export const TILE = 12;

/** What an open shutter sees each dot do: its way across the screen in dots (rg), held to `most`, and its depth (b). At half the scene's size. */
export const ways = () => pass({ tGo: v(null), tD: v(null), tZ: v(null), was: v(new THREE.Matrix4()), inner: v4(), jit: v2(), outer: v4(), open: v(.5), most: v(20) }, `uniform highp sampler2D tZ; uniform vec4 outer; uniform float open, most; ${BEFORE}
  void main() { ivec2 c = min(ivec2(gl_FragCoord.xy) * 2, ivec2(inner.xy) - 1); vec2 g = moved(c, texelFetch(tD, c, 0).r) * outer.xy * open; float l = length(g); gl_FragColor = vec4(l > most ? g * most / l : g, min(texelFetch(tZ, ivec2(gl_FragCoord.xy), 0).r, 6e4), 1.); }`);

/** The longest way in each tile. */
export const longest = () => pass({ t: v(null) }, `uniform sampler2D t; void main() { ivec2 o = ivec2(gl_FragCoord.xy) * ${TILE}, m = textureSize(t, 0) - 1; vec2 b = vec2(0.); float l = 0.; for (int y = 0; y < ${TILE}; y += 2) for (int x = 0; x < ${TILE}; x += 2) { vec2 g = texelFetch(t, min(o + ivec2(x, y), m), 0).xy; float d = dot(g, g); if (d > l) { l = d; b = g; } } gl_FragColor = vec4(b, 0., 1.); }`);

/** The longest way in a tile and those round it, for a thing also smears over its neighbours. */
export const reach = () => pass({ t: v(null) }, 'uniform sampler2D t; void main() { ivec2 c = ivec2(gl_FragCoord.xy), m = textureSize(t, 0) - 1; vec2 b = vec2(0.); float l = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = texelFetch(t, clamp(c + ivec2(x, y), ivec2(0), m), 0).xy; float d = dot(g, g); if (d > l) { l = d; b = g; } } gl_FragColor = vec4(b, 0., 1.); }');

/** Draws the light of each dot out along its way (after McGuire and others, "A Reconstruction Filter for Plausible Motion Blur"). What stands still before something fast stays sharp, and so do her own hands, which move with the eye. */
export const smear = () => pass({ tC: v(null), tW: v(null), tR: v(null), outer: v4(), tick: v(0) }, `uniform sampler2D tC, tW, tR; uniform vec4 outer; uniform float tick; ${GRAIN}
  float before(float a, float b) { return clamp(1. - (a - b) / max(.02, min(a, b) * .06), 0., 1.); }
  float cone(float d, float l) { return clamp(1. - d / l, 0., 1.); }
  void main() {
    vec4 c = texture2D(tC, u); float j = grain(gl_FragCoord.xy, tick) - .5; vec2 far = texture2D(tR, u + j * 8. * outer.zw).xy; float reach_ = length(far); if (reach_ < .75) { gl_FragColor = c; return; }
    vec3 here = texture2D(tW, u).rgb; float own = max(length(here.xy), .5), w = 1. / own; vec3 s = c.rgb * w; const int N = 12;
    for (int i = 0; i < N; i++) {
      float t = mix(-1., 1., (float(i) + j + 1.) / float(N + 1)); vec2 way = (i & 1) == 1 && own > .75 ? here.xy : far; vec2 q = u + way * t * .5 * outer.zw; vec3 o = texture2D(tW, q).rgb; float d = abs(t) * length(way) * .5, l = max(length(o.xy), .5) * .5, m = own * .5;
      float k = before(o.z, here.z) * cone(d, l) + before(here.z, o.z) * cone(d, m) + 2. * (1. - smoothstep(.95 * min(l, m), 1.05 * min(l, m), d)); s += texture2D(tC, q).rgb * k; w += k;
    }
    gl_FragColor = vec4(s / w, c.a);
  }`);
