// The words of the shaders that several parts share: which wall a ray meets, what the panes let through there, and the light that lies in the room.
export const WALLS = 48;

/** Where a ray leaves the room, and what colour of light may come in on that way. */
export const RAYS = /* glsl */`
uniform vec4 wA[${WALLS}], wB[${WALLS}], wC[${WALLS}]; uniform sampler2D tPanes; uniform vec3 sunDir, sunCol, skyCol, glowCol, townCol; uniform float night; uniform mat4 temple;
#define EYE ((temple * vec4(cameraPosition, 1.)).xyz)
struct Hit { float t; vec2 uv; };
Hit leave(vec3 p, vec3 d) { Hit h = Hit(1e4, vec2(-1.)); for (int i = 0; i < ${WALLS}; i++) { vec4 a = wA[i]; float k = dot(d.xz, a.xy); if (k < 1e-4) continue; float t = (a.z - dot(p.xz, a.xy)) / k; if (t < .02 || t > h.t) continue; vec3 q = p + d * t; vec4 b = wB[i]; float u = q.z * a.x - q.x * a.y; if (u < b.x || u > b.y || q.y < b.z || q.y > b.w) continue; h.t = t; h.uv = wC[i].xy + (vec2(u, q.y) - b.xz) * wC[i].zw; } return h; }
vec3 panesAt(Hit h, float lod) { return h.uv.x < 0. ? vec3(0.) : textureLod(tPanes, h.uv, lod).rgb; }
vec3 skyFrom(vec3 d) { float s = max(dot(d, sunDir), 0.), y = d.y, land = .34 + .66 * smoothstep(-.12, .16, y), s3 = s * s * s, s16 = s3 * s3 * s3 * s3 * s3 * s; return (skyCol * (.8 + .5 * exp(-max(y, 0.) * 3.)) + glowCol * (.55 * s3 + 1.1 * s16)) * land + townCol * (1.3 - max(y, 0.)); }
`;

export const BOX = { x0: -46, x1: 54, y0: 0, y1: 62, z0: -32, z1: 32, nx: 50, ny: 31, nz: 32 };
/** Light from all sides at a place: three slabs in one texture hold red, green and blue, each as strength and direction. */
export const FIELD = /* glsl */`
uniform highp sampler3D tField; uniform vec3 allCol;
struct Lit { vec4 r, g, b; };
Lit litAt(vec3 p) { vec3 q = clamp((p - vec3(${BOX.x0}., ${BOX.y0}., ${BOX.z0}.)) / vec3(${BOX.x1 - BOX.x0}., ${BOX.y1 - BOX.y0}., ${BOX.z1 - BOX.z0}.), 0., 1.); float s = (clamp(q.y * ${BOX.ny}., .5, ${BOX.ny}. - .5)) / ${3 * BOX.ny}.; return Lit(texture(tField, vec3(q.x, q.z, s)), texture(tField, vec3(q.x, q.z, s + 1. / 3.)), texture(tField, vec3(q.x, q.z, s + 2. / 3.))); }
vec3 fall(Lit l, vec3 n) { vec3 a = vec3(l.r.a, l.g.a, l.b.a), d = vec3(dot(l.r.xyz, n), dot(l.g.xyz, n), dot(l.b.xyz, n)); return max(a * .16 + d * .8, a * .04) + allCol; }
`;
