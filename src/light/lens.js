import { pass, v, v4, GRAIN } from './pass.js';

/** What the photo camera is focused on: one dot that turns softly to how far away the middle of the picture is. */
export const focus = () => pass({ tZ: v(null), old: v(null), k: v(1) }, `uniform highp sampler2D tZ, old; uniform float k;
  void main() { float n = 1e5; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) n = min(n, texture2D(tZ, .5 + vec2(x, y) * .012).r); float o = texture2D(old, vec2(.5)).r, want = 1. / clamp(n, .6, 400.); gl_FragColor = vec4(o > 0. ? mix(o, want, k) : want, 0., 0., 1.); }`);

/** The photo camera's lens: what lies before or behind the focus is spread over a disc, wider the longer the lens is. `wide`: the disc's radius in dots for a difference of one dioptre; `most`: its limit. */
export const lens = () => pass({ tC: v(null), tZ: v(null), tK: v(null), outer: v4(), wide: v(10), most: v(24), tick: v(0) }, `uniform sampler2D tC; uniform highp sampler2D tZ, tK; uniform vec4 outer; uniform float wide, most, tick; ${GRAIN}
  void main() {
    float at = texture2D(tK, vec2(.5)).r, z = texture2D(tZ, u).r, own = min(abs(1. / z - at) * wide, most), w = 1., turn = grain(gl_FragCoord.xy, tick) * 6.2831853; vec4 c = texture2D(tC, u); vec3 s = c.rgb; const int N = 48;
    for (int i = 0; i < N; i++) { float a = float(i) * 2.399963 + turn, r = sqrt((float(i) + .5) / float(N)) * most; vec2 q = u + vec2(cos(a), sin(a)) * r * outer.zw; float d = texture2D(tZ, q).r, size = min(abs(1. / d - at) * wide, most); if (d > z) size = min(size, own * 2.); float k = smoothstep(r - 1.5, r + 1.5, size); s += texture2D(tC, q).rgb * k; w += k; }
    gl_FragColor = vec4(s / w, c.a);
  }`);
