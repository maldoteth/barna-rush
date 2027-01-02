// Skin of the scanned heads: a painter that draws colour, relief and folds by code on the unrolled face, and the way skin takes the light.
// Light: Penner's pre-integrated scattering (red goes farthest), relief blurred per colour, two gloss lobes that are not scattered, ears and wings of the nose that glow against the light. Places in the painter are centimetres on the average head.
import * as THREE from 'three';
const NOISE = /* glsl */`
float h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 h33(vec3 p) { return vec3(h3(p), h3(p + 17.31), h3(p + 41.7)); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1., 0., 0.)), f.x), mix(h3(i + vec3(0., 1., 0.)), h3(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(h3(i + vec3(0., 0., 1.)), h3(i + vec3(1., 0., 1.)), f.x), mix(h3(i + vec3(0., 1., 1.)), h3(i + 1.), f.x), f.y), f.z); }
float fbm(vec3 p) { return n3(p) * .5 + n3(p * 2.03 + 5.) * .27 + n3(p * 4.1 + 9.) * .15 + n3(p * 8.3 + 2.) * .08; }
vec2 cells(vec3 p) { vec3 i = floor(p); float a = 9., b = 9.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 c = vec3(x, y, z), q = i + c; float d = length(q + .15 + .7 * h33(q) - p); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return vec2(a, b); }
float bell(float x, float w) { x /= w; return exp(-x * x); }
float sat(float x) { return clamp(x, 0., 1.); }
vec2 along(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), 0., 1.); return vec2(length(p - a - d * t), t); }`;
const FACE = /* glsl */`
uniform float uSeed, uAge;
varying vec3 vC, vP; varying vec2 vShade;
struct Spot { vec3 c, q; float x, front, lip, nose, wing, cheek, chin, eyeD, lidUp, lidLow; };
Spot where_() { Spot s; s.c = vC * 100.; s.q = vC * 100. + uSeed * 7.3; vec3 c = s.c; s.x = abs(c.x); s.front = smoothstep(-3.5, -6.5, c.z); 
  s.lip = (1. - length(vec2(c.x / 2.55, (c.y + 3.45) / .95))) * .8 - 9. * step(-8.5, c.z); s.nose = bell(s.x, 1.5) * bell(c.y - .3, 1.7) * smoothstep(-10.2, -11.6, c.z); s.wing = bell(s.x - 1.45, .55) * bell(c.y + .45, .6) * smoothstep(-9.8, -10.6, c.z); s.cheek = bell(s.x - 4.1, 1.9) * bell(c.y + .2, 1.9) * s.front; s.chin = bell(s.x, 1.6) * bell(c.y + 6.3, 1.) * s.front;
  s.eyeD = length((vec2(s.x, c.y) - vec2(3.12, 3.45)) * vec2(1., 1.55)); s.lidUp = smoothstep(2.6, 1.9, s.eyeD) * smoothstep(3.3, 3.9, c.y) * s.front; s.lidLow = smoothstep(2.4, 1.6, s.eyeD) * smoothstep(3.5, 3., c.y) * s.front;
  return s; }`;
const HEIGHT = /* glsl */`
layout(location = 0) out vec4 oC;
void main() { Spot s = where_(); vec3 c = s.c, q = s.q; float lip = smoothstep(-.06, .1, s.lip), h = 0.; vec3 w = q + .10 * vec3(n3(q * 3.), n3(q * 3. + 7.), n3(q * 3. + 13.));
  // pores (hundredths of a millimetre), a net of fine lines between them, soft unevenness. The unit is micrometres
  float pk = s.front * (1. - lip) * (.35 + .9 * sat(s.nose + s.wing + .8 * bell(s.x - 2.4, 1.7) * bell(c.y - .2, 1.9) + .25 * s.chin)) * (1. - .8 * s.lidUp) * (1. - .6 * s.lidLow); vec2 po = cells(w * (11. - 3. * s.nose)), ps = cells(w * 24. + 3.); h -= 52. * pk * smoothstep(.34, .06, po.x) * (.5 + h3(floor(q * 3.))); h -= 14. * smoothstep(.10, .0, ps.y - ps.x) * (1. - lip); h -= 9. * smoothstep(.12, 0., po.y - po.x) * (1. - lip); h += 40. * (fbm(q * 5.) - .5) + 13. * (n3(q * 30.) - .5) + 7. * (n3(q * 70.) - .5) + 110. * (fbm(q * 1.4) - .5) * s.front;
  // the skin of the lids is thin and creased; below the eye fine lines run with the lid
  float lines = n3(vec3(c.x * 1.6, (c.y + .12 * (s.x - 3.) * (s.x - 3.)) * 13., uSeed)); h -= 26. * (s.lidUp * .6 + s.lidLow * (.5 + uAge)) * smoothstep(.45, .75, lines);
  // lips: folds from the seam outwards
  float fo = n3(vec3(c.x * 7. + .5 * n3(q * 2.), c.y * .9, uSeed + 3.)), fi = n3(vec3(c.x * 17., c.y * 1.8, uSeed)); h -= lip * (34. * smoothstep(.55, .25, fo) + 26. * smoothstep(.5, .25, fi));
  oC = vec4(.001 + h * 1e-6, 0., 0., 1.); }`;
const FOLD = /* glsl */`
layout(location = 0) out vec4 oC;
/* what appears only when the face moves: forehead, frown, crow's feet with the lower lid, cheek fold. 1 = 0.7 mm deep */
void main() { Spot s = where_();
  if (s.front <= 0.) { oC = vec4(.5); return; }
  vec3 c = s.c, q = s.q; vec2 p = vec2(s.x, c.y); float a = 0., f = 0., e = 0., m = 0., wob = .22 * sin(s.x * .9 + uSeed) + .5 * (n3(q * .5) - .5); for (int i = 0; i < 5; i++) { float y = 6.9 + float(i) * .8 + wob - .035 * s.x * s.x + .1 * (n3(vec3(c.x * 1.5, float(i), uSeed)) - .5), k = smoothstep(.2, .65, n3(vec3(c.x * .6 + float(i) * 5., 1., uSeed))); a += k * (bell(c.y - y, .10) - .5 * bell(c.y - y - .3, .22)); } a *= smoothstep(5., 2.8, s.x) * s.front;
  f = bell(along(p, vec2(.62, 4.7), vec2(.95, 6.6)).x + .05 * wob, .10) + .5 * bell(along(p, vec2(.1, 5.), vec2(.25, 6.)).x, .08) + .6 * bell(c.y - 3.9 - .3 * s.x, .09) * smoothstep(1., .6, s.x) + .4 * bell(c.y - 3.4 - .3 * s.x, .08) * smoothstep(1., .6, s.x); f *= s.front;
  for (int i = 0; i < 5; i++) { float k = float(i); vec2 l = along(p, vec2(4.8, 3.9 - k * .3), vec2(6.1, 4.7 - k * .75)); e += (.35 + .3 * sin(k * 2.3 + uSeed)) * bell(l.x + .16 * (n3(q * 1.8) - .5), .08) * smoothstep(1., .35, l.y); } for (int i = 0; i < 3; i++) { float k = float(i); e += .45 * bell(c.y - 2.35 + k * .32 - .13 * (s.x - 3.) * (s.x - 3.) + .1 * (n3(q * 2.) - .5), .06) * bell(s.x - 3.2, 1.3); } e *= s.front; vec2 nl = along(p, vec2(1.95, -.2), vec2(3.35, -3.6)); m = bell(nl.x, .16) * smoothstep(0., .2, nl.y) * smoothstep(1., .75, nl.y) * s.front; oC = vec4(clamp(vec4(a, f, e, m) * .5 + .5, 0., 1.)); }`;
const PRINT = /* glsl */`
  layout(location = 0) in vec3 position;
  in vec2 uv;
  in vec3 canon;
  uniform float uBorder;
  out vec3 vC, vP;
  out vec2 vU;
  const vec2 pad[5] = vec2[5](vec2(-1,0), vec2(1,0), vec2(0,-1), vec2(0,1), vec2(0));
  void main() {
    vC = canon;
    vP = position;
    vU = uv;
    gl_Position = vec4((uv + uBorder * pad[gl_InstanceID]) * 2. - 1., 0., 1.);
  }`;
const lin = h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
/** A picture of the person's file as a texture. */
export const sheet = (bitmap, seen) => { const t = new THREE.Texture(bitmap); t.flipY = false; t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter; if (seen) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
/** Two sheets of one person, on the unrolled face: pores (tilt x and y, free, cavity) and fold (four sets of lines that come with the expression). */
export function paintSkin(r, h, { size = 2048 } = {}) {
  const L = h.look_, u = { uBorder: { value: 0 }, uSeed: { value: L.seed || 1 }, uAge: { value: Math.max(0, Math.min(1, ((L.years || 35) - 22) / 42)) }, tH: { value: null }, uPx: { value: 1 / size } }, mk = fs => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: 'precision highp float;\n' + PRINT, fragmentShader: 'precision highp float; precision highp int;\n' + fs.replace(/varying/g, 'in'), depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.NoBlending });
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(h.rest, 3)); g.setAttribute('uv', h.near.attributes.uv); g.setAttribute('canon', h.near.attributes.canon); g.setIndex(h.near.index); const mesh = new THREE.Mesh(g), sc = new THREE.Scene(), cam = new THREE.Camera(); mesh.frustumCulled = false; sc.add(mesh); const T = (n, o) => new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8, ...o }), height = T(size, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }), pores = T(size, {}), fold = T(1024, {}); const old = r.getRenderTarget(), ac = r.autoClear, cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(), sh = r.shadowMap.autoUpdate; r.autoClear = false; r.shadowMap.autoUpdate = false;
  // Each map gets a single draw and at most one mip chain. The outer
  // copies only pad the finished maps, with the original UVs drawn last.
  // Read the unshifted height once per texel and resolve its border on
  // demand instead of computing the full 3D pore field five times.
  const run = (fs, to, clear, alpha, padding) => {
    const m = mesh.material = mk(fs);
    try {
      g.instanceCount = padding ? 5 : 1;
      u.uBorder.value = padding ? 3 / to.width : 0;
      r.setRenderTarget(to);
      r.setClearColor(clear, alpha);
      r.clear();
      r.render(sc, cam);
    } finally { m.dispose(); }
  };
  try {
    run(NOISE + FACE + HEIGHT, height, 0, 0, false);
    u.tH.value = height.texture;
    run(/* glsl */`
      uniform highp sampler2D tH;
      uniform float uPx;
      in vec3 vP;
      in vec2 vU;
      layout(location = 0) out vec4 oC;

      // A zero marks empty UV space. Match the original overlap order
      // along island edges. The 1 mm offset cancels in every difference.
      float h(vec2 offset, float center) {
        vec2 p = vU + offset * uPx;
        float z = textureLod(tH, p, 0.).r;
        if (z > 0.) return z;
        vec2 d = vec2(3. * uPx, 0.);
        z = textureLod(tH, p - d.yx, 0.).r;
        if (z <= 0.) z = textureLod(tH, p + d.yx, 0.).r;
        if (z <= 0.) z = textureLod(tH, p - d, 0.).r;
        if (z <= 0.) z = textureLod(tH, p + d, 0.).r;
        return z > 0. ? z : center;
      }
      void main() {
        vec3 a = dFdx(vP), b = dFdy(vP);
        float m = textureLod(tH, vU, 0.).r;
        float l = h(vec2(-1., 0.), m), r = h(vec2(1., 0.), m);
        float d = h(vec2(0., -1.), m), t = h(vec2(0., 1.), m);
        vec2 g = vec2(r - l, t - d) / max(vec2(1e-8), 2. * vec2(length(a), length(b)));
        float wide = (h(vec2(-3., 0.), m) + h(vec2(3., 0.), m) +
                      h(vec2(0., -3.), m) + h(vec2(0., 3.), m)) * .25;
        oC = vec4(clamp(-g * 1.2 + .5, 0., 1.), .5, clamp(.75 + (m - wide) * 9e3, 0., 1.));
      }`, pores, 0x8080ff, .75, true);
    run(NOISE + FACE + FOLD, fold, 0x808080, .5, true);
    return { pores: pores.texture, fold: fold.texture, targets: [pores, fold],
      dispose() { pores.dispose(); fold.dispose(); } };
  } catch (error) {
    pores.dispose();
    fold.dispose();
    throw error;
  } finally {
    r.setRenderTarget(old);
    r.autoClear = ac;
    r.shadowMap.autoUpdate = sh;
    r.setClearColor(cc, ca);
    g.dispose();
    height.dispose();
  }
}

/** Light that has walked through the skin, for each angle (across) and each bend of the surface (up): Penner's table with the six widths of d'Eon and Luebke. */
let table; const scatter = () => { if (table) return table; const W = 64, H = 24, G = [[.0064, .233, .455, .649], [.0484, .1, .336, .344], [.187, .118, .198, 0], [.567, .113, .007, .007], [1.99, .358, .004, 0], [7.41, .078, 0, 0]], d = new Uint8Array(W * H * 4); for (let j = 0; j < H; j++) { const R = 10 / Math.max(.02, (j + .5) / H * 1.5), n = 80, k = []; for (let i = 0; i < n; i++) { const x = -Math.PI + (i + .5) / n * Math.PI * 2, q = 2 * R * Math.sin(x / 2); k.push([x, ...[1, 2, 3].map(c => G.reduce((s, g) => s + g[c] * Math.exp(-q * q / (2 * g[0])) / g[0], 0))]); } for (let i = 0; i < W; i++) { const t = Math.acos(Math.max(-1, Math.min(1, (i + .5) / W * 2 - 1))); for (let c = 1; c < 4; c++) { let s = 0, w = 0; const fine = 2 * Math.PI * R / n; if (fine > .35) { /* flat places: the light walks much less than the surface bends */ for (const g of G) for (let z = -3; z <= 3; z++) { const x = z * Math.sqrt(g[0]) / R, q = g[c] * Math.exp(-z * z / 2); s += q * Math.max(0, Math.cos(t + x)); w += q; } } else for (const q of k) { s += q[c] * Math.max(0, Math.cos(t + q[0])); w += q[c]; } d[(j * W + i) * 4 + c - 1] = Math.sqrt(s / w) * 255; } d[(j * W + i) * 4 + 3] = 255; } } table = new THREE.DataTexture(d, W, H); table.magFilter = table.minFilter = THREE.LinearFilter; table.needsUpdate = true; return table; };
const flat = c => { const t = new THREE.DataTexture(new Uint8Array(c), 1, 1); t.needsUpdate = true; return t; };
/** A shadow's edge on skin is red: red light walks into the dark. */
export const softShadow = 'vec3 skinShade(float s) { vec2 o = 1. - 2. * floor(fract(gl_FragCoord.xy * .5) * 2.); s += dFdx(s) * o.x * .5; s = clamp(s + dFdy(s) * o.y * .5, 0., 1.); /* four pixels share what they found, or the soft edge shows a weave */ return vec3(mix(s, sqrt(s), .55), mix(s, sqrt(s), .12), s); }';
export const litParts = (name, body) => THREE.ShaderChunk.lights_physical_pars_fragment.replace(/#define RE_Direct\s+RE_Direct_Physical/, '#define RE_Direct ' + name) + body;
export const redShadows = () => THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= (\( ?directLight\.visible[^;]*?: 1\.0);/g, 'directLight.color *= skinShade($1);');
const OWN = '#include <dithering_fragment>\ngl_FragColor.a = -1.; /* has its own shade in corners: src/light/finish.js then adds only a little */';
/** Relief of a picture (green points up) laid on a surface that knows no tangents. */
const TILT = 'void frame(vec3 n, vec2 uv, vec3 p, out vec3 T, out vec3 B) { vec3 px = dFdx(p), py = dFdy(p); vec2 a = dFdx(uv), b = dFdy(uv); vec3 r1 = cross(py, n), r2 = cross(n, px); T = r1 * a.x + r2 * b.x; B = r1 * a.y + r2 * b.y; float k = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-20)); T *= -k; B *= -k; }\n';
/** Hair is no surface but many thin mirrors: light runs across the strands twice, white from their skin and, moved a little, coloured from within. The same for what is painted on the head and for the cards over it, so that no edge shows between them. AIRY, for fair hair: painted hair and cards take every light as one round head, the side turned away is dark, and the edge glows nearly in the colour of the light. */
const STRANDS = /* glsl */`
float hairRidge(vec3 t, vec3 h, float n) { float d = dot(t, h); return pow(max(0., 1. - d * d), n * .5); }
/* the way of the strands out of the baked sheet (cos and sin of the doubled angle), never against gravity, so that both lights keep their side */
vec3 strandWay(vec2 way, vec3 T, vec3 B, vec3 n) { float a = atan(way.y, way.x) * .5; vec3 t = T * cos(a) + B * sin(a); t = normalize(t - n * dot(t, n) + 1e-9); return dot(t, (viewMatrix * vec4(0., 1., .35, 0.)).xyz) > 0. ? -t : t; }
void strandLight(vec3 light, vec3 l, vec3 v, vec3 n, vec3 t, vec3 colour, float own, float open, inout vec3 dull, inout vec3 shine) {
  #ifdef AIRY
  light = mix(light, vec3(dot(light, vec3(.33, .52, .15))) * vec3(1.07, .99, .92), .55); float day = smoothstep(-.22, .40, dot(n, l));
  #endif
  vec3 h = normalize(l + v), tint = sqrt(max(colour, vec3(0.))); float tl = dot(t, l), across = sqrt(max(0., 1. - tl * tl)), nl = dot(n, l), front = clamp((nl + .4) / 1.4, 0., 1.), face = smoothstep(-.15, .5, nl) * open, spark = .35 + 1.3 * own;
  front *= front;
  #ifdef AIRY
  front *= day;
  #endif
  dull += light * colour * RECIPROCAL_PI * front * mix(.5, 1., across) * mix(.45, 1., open) * 1.2;
  shine += light * face * spark * (hairRidge(normalize(t + n * (.06 + (own - .5) * .2)), h, 80.) * vec3(.016) + hairRidge(normalize(t - n * (.12 + (own - .5) * .2)), h, 22.) * tint * .075);
  float through = pow(clamp(dot(-l, v) * .5 + .5, 0., 1.), 7.) * across;
  #ifdef AIRY
  through *= pow(1. - abs(dot(n, v)), 2.) * 1.6; tint = vec3(.62, .55, .44);
  #endif
  dull += light * through * tint * colour * 1.6 * RECIPROCAL_PI * open * open * smoothstep(.5, .15, dot(colour, vec3(.3, .59, .11)));
}
/* sky and walls in the hair: a broad soft band where it bends away from the light above */
vec3 strandSky(vec3 lit, vec3 v, vec3 n, vec3 t, vec3 colour, float own) { vec3 sky = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz * 1.2 + v * .5); return lit * hairRidge(t, normalize(sky + v), 16.) * smoothstep(-.3, .7, dot(n, sky)) * (vec3(.0015) + .16 * colour) * (.4 + 1.2 * own); }
/* a photograph shows dark hair nearly black, a room lets its colour out */
uniform vec2 uDye; vec3 strandColour(vec3 c) { return c * uDye.x + uDye.y * vec3(1., .62, .42); }

// Both sets of triangles cross the same parting. Some of the old texture
// coordinates collapse onto a single line there. Build one continuous
// flow in the rest pose so colour and highlights travel with the head.
#ifdef CROWN_ROOTS
varying vec3 vCrown;
float curlHash(vec2 p) {
  vec3 q = fract(p.xyx*vec3(.1031,.1030,.0973));
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float curlWave(vec2 p) {
  vec2 a=floor(p), b=fract(p);
  b = b*b*(3.-2.*b);
  return mix(mix(curlHash(a),curlHash(a+vec2(1.,0.)),b.x),
             mix(curlHash(a+vec2(0.,1.)),curlHash(a+vec2(1.)),b.x),b.y);
}
float curlArea() {
  return smoothstep(.065,.084,vCrown.y)*(1.-smoothstep(.024,.052,abs(vCrown.x)))*
    (1.-smoothstep(.062,.105,vCrown.z));
}
float rearLock() {
  return smoothstep(.015, .085, vCrown.z) * smoothstep(-.052, .025, vCrown.y);
}
float cardCover(vec3 eyeP) {
  float nearHair = 1. - smoothstep(2.5, 5., length(eyeP));
  return max(curlArea(), rearLock()) * nearHair;
}
void curlRoot(float mask, vec3 eyeP, inout vec3 base, inout vec3 n,
              inout vec3 flow, inout float own) {
  // A flat projection folds across the rear of the skull, stretching a
  // single row of roots into a stripe. Spread the locks over a spherical
  // cap of equal area, with the pole below the neck and no parting seam.
  vec3 radial=vCrown-vec3(0.,.022,.078);
  vec3 dir=radial/max(length(radial),.001);
  vec2 p=dir.xz*(29.*inversesqrt(max(.18,.5+.5*dir.y)));
  vec3 dx=dFdx(eyeP), dy=dFdy(eyeP);
  vec2 px=dFdx(p), py=dFdy(p);
  float dots=max(length(px),length(py));
  if (mask<.002) return;
  vec2 warp=vec2(curlWave(p*.71),curlWave(p*.83+4.6));
  p+=warp*1.32;
  float lump=curlWave(p*.73);
  float streak=curlWave(p*1.85+37.)-.5;
  float small=curlWave(p*5.3+12.8)-.5;
  float phase=24.*lump+12.*streak+4.5*small;
  float visible=1.-smoothstep(.031,.24,dots);
  float fineWaves=visible*sin(phase);
  float shine=clamp(.39+.65*(lump-.5)+.52*streak+visible*(.43*small+.21*fineWaves),.04,1.);
  vec3 brown=mix(vec3(.0043,.0025,.0018),vec3(.059,.028,.013),shine*shine);
  base=mix(base,strandColour(brown),mask);
  // Keep derivatives outside the mask branch, including the hairline
  // where one pixel can contain both skin and hair.
  vec2 grad=vec2(curlWave(p*.73+vec2(.09,0.)),curlWave(p*.73+vec2(0.,.09)))-lump;
  vec3 across=normalize(dx*dot(grad,py)-dy*dot(grad,px)+vec3(1.e-9));
  vec3 roundN=normalize(vMidH);
  vec3 smoothN=normalize(roundN+.16*n+.19*cross(roundN,across)*fineWaves);
  n=normalize(mix(n,smoothN,mask));
  vec3 turn=normalize(across-n*dot(n,across)+vec3(1.e-7));
  flow=normalize(mix(flow,dot(turn,flow)<0.?-turn:turn,mask));
  own=mix(own,shine,mask);
}
#endif
float strandOwn(vec3 here, vec3 round) { return clamp(dot(here, vec3(.3, .59, .11)) / max(.002, dot(round, vec3(.3, .59, .11))) * .5, 0., 1.); }`;
export function skinLook(pic, meta, L) { const m = new THREE.MeshStandardMaterial({ map: pic.color, roughness: 1 }); m.name = 'headSkin'; if (L.closeCut) m.defines = { ...m.defines, CLOSE_CUT: 1 }; if (L.airy) m.defines = { ...m.defines, AIRY: 1 }; m.shadowSide = THREE.FrontSide; const t = new THREE.Color().setRGB(...meta.tone.map(x => x / 255), THREE.SRGBColorSpace); m.uniforms = { tScatter: { value: scatter() }, tRelief: { value: pic.relief }, tMask: { value: pic.mask }, tPores: { value: flat([128, 128, 128, 190]) }, tFold: { value: flat([128, 128, 128, 128]) }, uFolds: { value: new THREE.Vector4() }, uDye: { value: new THREE.Vector2(...L.dye || [1, 0]) }, uFar: { value: 0 }, uBare: { value: L.bare ?? .35 }, uStrand: { value: meta.strand ?? .3 }, uThrough: { value: new THREE.Vector3(t.r, t.g, t.b) } }; m.customProgramCacheKey = () => 'headSkin11'; m.onBeforeCompile = s => { Object.assign(s.uniforms, m.uniforms);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 shade; attribute vec3 canon; varying vec2 vShade; varying vec3 vCanon, vMidH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvShade = shade; vCanon = canon; ' + ROUND).replace('#include <project_vertex>', TURNED).replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n#ifdef USE_SHADOWMAP\nworldPosition.xyz += inverseTransformDirection(normalize(transformedNormal), viewMatrix) * .0035; /* keeps the shadow of the skin on itself free of stripes */\n#endif');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vShade; varying vec3 vCanon, vMidH; uniform sampler2D tScatter, tRelief, tMask, tPores, tFold; uniform vec4 uFolds; uniform float uFar, uBare, uStrand; uniform vec3 uThrough; vec3 gGeo; vec4 gRel; float gThin, gOpen, gHair, gHem = 0., gOwn = .5; vec3 gRun = vec3(0., -1., 0.); ${softShadow} ${TILT} ${STRANDS}\nvec3 hairFace(vec3 n, vec3 plain) {\n#ifdef AIRY\nreturn normalize(normalize(vMidH) + n * .25);\n#else\nreturn plain;\n#endif\n}`)
    .replace('#include <roughnessmap_fragment>', `vec4 mk = texture2D(tMask, vMapUv); { const vec3 grey = vec3(.3, .59, .11); mk = mix(mk, vec4(0., 1., 0., .6275), step(.2, vCanon.x) * smoothstep(.45, .2, dot(diffuseColor.rgb, grey) / dot(uThrough, grey))); } { /* round the eyes: the painted make-up of the picture gives way to the person's own skin colour, light and dark stay */ vec2 e = (vec2(abs(vCanon.x), vCanon.y) * 100. - vec2(3.05, 3.45)) * vec2(.8, 1.); float k = uBare * smoothstep(2.3, 1.5, length(e)) * step(vCanon.z, -.05), y = dot(diffuseColor.rgb, vec3(.3, .59, .11)); vec3 own = uThrough * y / dot(uThrough, vec3(.3, .59, .11)); diffuseColor.rgb = mix(diffuseColor.rgb, own * 1.08, k); float low = dot(textureLod(map, vMapUv, 5.5).rgb, vec3(.3, .59, .11)); diffuseColor.rgb *= mix(1., clamp(.85 * dot(uThrough, vec3(.3, .59, .11)) / low, 1., 1.7), k * .7); } gRel = texture2D(tPores, vMapUv); { float at = dot(diffuseColor.rgb, vec3(.3, .59, .11)) / dot(uThrough, vec3(.3, .59, .11)), dark = min(1., uStrand + .12), inside = smoothstep(.93, 1., textureLod(tMask, vMapUv, 3.).g); gHair = mk.g * max(inside, smoothstep(mix(dark, 1., .72), mix(dark, 1., .30), at)); /* skin that shows between the first hairs stays skin */ }
#ifdef AIRY
gHair = mk.g;
#endif
 float rootMask = textureLod(tMask, vMapUv, 4.5).g;
 gHem = smoothstep(.02, .35, rootMask);
#ifdef CLOSE_CUT
 // Estimate the taper across the whole scalp before applying the fine
 // direction map. The colour scan includes a sunlit strip just outside
 // its hair mask. Rebuild the roots from the local skin tone there.
 {
   vec3 p = vCanon * 1000.;
   float x = abs(p.x);
   float temple = smoothstep(44.,67.,x)*smoothstep(25.,57.,p.y);
   float scalp = max(smoothstep(65.,88.,p.y),temple);
   float border = textureLod(tMask,vMapUv,6.).g;
   float coverage = max(rootMask,border*.64);
   vec3 avg = textureLod(map,vMapUv,5.25).rgb;
   vec3 base = diffuseColor.rgb;
   float warm = smoothstep(1.86,3.8,base.r/max(.004,base.g));
   float sun = smoothstep(1.04,1.58,base.r/max(.009,avg.r));
   float roots = smoothstep(.015,.39,coverage);
   float touch = scalp*max(roots,sun*warm);
   // Follow the head in millimetres. Fade the shortest tufts when a
   // pixel covers several hairs to avoid a moving moire pattern.
   vec2 st = vec2(p.x + p.z*.67,p.y + p.z*.36);
   float fade = 1.-smoothstep(.65,2.4,length(fwidth(st)));
   vec2 curl = sin(st*vec2(2.4,1.8) + 1.65*sin(st.yx*vec2(.9,1.45)));
   float tufts = dot(curl,vec2(.27,.21))*fade;
   float taper = smoothstep(.025,.75,coverage + tufts*.22*roots);
   vec3 colour = min(avg,uThrough)*vec3(.78,.83,.88);
   vec3 dark = colour * (.21 + tufts*.21);
   float defect = scalp*max(warm,sun)*smoothstep(.006,.17,coverage);
   vec3 fixedRoot = mix(colour,dark,taper);
   // Preserve the photographed variation where the cut is dense. Only
   // treat the strip of lit skin between the curls and the forehead.
   // The photograph includes a warm rim inside the mask too. Keep
   // texture from dark fibres, including the cooler flecks above them.
   // Bright, red-biased samples at the edge use the shaded root colour.
   float lightness = base.r / max(.012,uThrough.r);
   float rim = smoothstep(1.40,2.1,base.r/max(.004,base.g)) *
               smoothstep(.075,.31,lightness);
   float fibre = (1.-smoothstep(.24,.62,lightness))*(1.-rim);
   float filled = smoothstep(.47,.95,min(mk.g,coverage))*fibre;
   diffuseColor.rgb = mix(base,min(base,fixedRoot),max(defect,touch)*(1.-.91*filled));
   gHair = mix(max(gHair*smoothstep(.04,.5,mk.g),scalp*taper*.78),gHair,filled);
   gHem = max(gHem,touch);
   gRel.xy += curl * (.047*fade*touch);
 }
#endif
 if (gHair > .01) { gOwn = strandOwn(diffuseColor.rgb, textureLod(map, vMapUv, 6.).rgb); diffuseColor.rgb = mix(diffuseColor.rgb, strandColour(diffuseColor.rgb), gHair); } float beard = smoothstep(.62, .30, dot(diffuseColor.rgb, vec3(.3, .59, .11)) / dot(uThrough, vec3(.3, .59, .11))) * (1. - gHair); gHem = max(gHem, beard); float roughnessFactor = mix(mix(.59, .43, smoothstep(.0, .55, mk.r)), .62, gHair);
      // Soft variations at the cheeks, lips and brow follow the face in its neutral pose.
      vec3 cm = vCanon * 100.;
      vec2 cheek = (vec2(abs(cm.x),cm.y)-vec2(3.65,1.12))*vec2(.42,.58);
      vec2 lip = (cm.xy-vec2(0.,-3.54))*vec2(.47,1.18);
      float bareSkin = (1.-gHair) * (1.-smoothstep(-6.,-2.,cm.z));
      float blush = bareSkin * (1.-smoothstep(.06,1.55,dot(cheek,cheek)));
      float lips = bareSkin * (1.-smoothstep(.5,1.26,dot(lip,lip)));
      diffuseColor.rgb *= vec3(1.) + vec3(.115,-.032,-.018)*blush + vec3(.07,-.12,-.085)*lips;
      vec2 orbit = (vec2(abs(cm.x),cm.y)-vec2(3.12,2.92))*vec2(.52,1.12);
      float lids = (1.-smoothstep(.06,1.3,dot(orbit,orbit))) * bareSkin;
      float nose = (1.-smoothstep(.2,2.1,abs(cm.x))) * bareSkin * (1.-smoothstep(.3,2.8,abs(cm.y-.5)));
      float pores = clamp((gRel.a-.74)*2.,-.36,.36);
      diffuseColor.rgb *= 1. + bareSkin * pores*.11 - vec3(.068,.102,.084)*lids;
      // A moist inner lip and a softer vermilion border. Leave the corner
      // folds intact so the highlights split as the mouth opens.
      float seam = lips * (1.-smoothstep(.12,.48,abs(lip.y+.12*lip.x*lip.x)));
      float underEye = bareSkin * (1.-smoothstep(.12,1.,abs(orbit.y+.57-.45*orbit.x*orbit.x)))
                        * (1.-smoothstep(.48,1.,abs(orbit.x)));
      diffuseColor.rgb *= 1. + vec3(.05,.037,.024)*underEye - vec3(.065,.092,.075)*seam;
      roughnessFactor = clamp(roughnessFactor + .045*pores - lips*.085 - seam*.085 - nose*.056,.25,.96);
       roughnessFactor = mix(roughnessFactor, .66, smoothstep(2.6, 1.4, length((vec2(abs(vCanon.x), vCanon.y) * 100. - vec2(2.7, 2.4)) * vec2(.8, 1.))) * step(vCanon.z, -.05)); /* thin skin round the eye is dull, or it seems to weep */ { vec3 c = vCanon * 100.; float x = abs(c.x); gThin = (1. - gHair) * (smoothstep(6.6, 7.8, x) * smoothstep(5., 3.8, c.y) * smoothstep(-4., -2.4, c.y) * smoothstep(-5., -3.4, c.z) + .45 * exp(-pow(length(vec2(x - 1.5, c.y + .5)) / .7, 2.)) * smoothstep(-9.8, -10.6, c.z)); gOpen = pow(clamp(vShade.x, .001, 1.), .7); gThin *= smoothstep(.3, .65, gOpen) * (1. - gHem) * .8; }`)
    .replace('#include <normal_fragment_maps>', `gGeo = normal; { vec3 T, B; frame(normal, vMapUv, vViewPosition, T, B); if (gHair > .01) gRun = strandWay(vec2(mk.b - .502, (mk.a - .6275) * 1.342), T, B, normal); vec3 pn = texture2D(tRelief, vMapUv).xyz * 2. - 1.; vec2 big = vec2(pn.x, -pn.y) / max(pn.z, .3), fine = (gRel.xy - .50196) * (1. - gHair) * 1.5;
      if (uFar < .5 && dot(uFolds, vec4(1.)) > .01) { const float e = 1.5 / 1024.; vec4 l = texture2D(tFold, vMapUv - vec2(e, 0.)), r = texture2D(tFold, vMapUv + vec2(e, 0.)), d = texture2D(tFold, vMapUv - vec2(0., e)), t = texture2D(tFold, vMapUv + vec2(0., e)); fine += vec2(dot(r - l, uFolds * vec4(1., .7, .8, .8)), dot(t - d, uFolds * vec4(1., .7, .8, .8))) * 1.0 * (1. - gHair); }
      gGeo = normalize(normal + (T * big.x + B * big.y) * .8); normal = normalize(normal + T * (big.x + fine.x * (1. - .5 * uFar)) + B * (big.y + fine.y * (1. - .5 * uFar))); }
#ifdef AIRY
normal = normalize(mix(normal, hairFace(normal, normal), gHair));
#endif
#ifdef CROWN_ROOTS
{
  // The gaps between cards expose the scanned hair. Carry the same
  // lock direction across that surface, stopping at bare skin.
  // Bright strands in the scan can fall outside the colour threshold.
  // Use the wider mask between them, then fill the back of the cap
  // above the ears without extending it onto the forehead or neck.
  float roots=max(smoothstep(.04,.45,gHair),smoothstep(.42,.86,rootMask));
  float back=smoothstep(.108,.138,vCrown.z)*smoothstep(-.012,.025,vCrown.y);
  float top=smoothstep(.072,.093,vCrown.y)*smoothstep(.01,.06,vCrown.z);
  float cover=max(curlArea()*max(roots,smoothstep(.078,.09,vCrown.y)),
                  cardCover(vViewPosition)*max(roots,max(back,top)));
  curlRoot(cover,vViewPosition,diffuseColor.rgb,normal,gRun,gOwn);
  gHair=max(gHair,cover);
  gOpen=mix(gOpen,.74,cover);
  gGeo=normalize(mix(gGeo,normal,cover));
}
#endif`)
    .replace('#include <lights_physical_pars_fragment>', litParts('RE_Direct_Skin', /* glsl */`
      float lobe(float nl, float nv, float nh, float r) { float a = r * r; return D_GGX(a, nh) * V_GGX_SmithCorrelated(a, nl, nv); }
      void RE_Direct_Skin(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
        vec3 l = directLight.direction, v = geometryViewDir, h = normalize(l + v), n = geometryNormal; float bend = clamp(max(vShade.y, 0.) + gThin * .3, .02, .98) * (1. - gHair); vec3 q; q.r = dot(normalize(mix(n, gGeo, .82)), l); q.g = dot(normalize(mix(n, gGeo, .5)), l); q.b = dot(normalize(mix(n, gGeo, .3)), l); q = q * .5 + .5; vec3 s = vec3(texture2D(tScatter, vec2(q.r, bend)).r, texture2D(tScatter, vec2(q.g, bend)).g, texture2D(tScatter, vec2(q.b, bend)).b); s *= s;
        float nl = saturate(dot(n, l)), nv = saturate(dot(n, v)) + 1e-4, nh = saturate(dot(n, h)), f = .028 + .26 * pow(1. - saturate(dot(v, h)), 5.), r = material.roughness; float gloss = lobe(nl, nv, nh, clamp(r * .74, .18, 1.)) * .75 + lobe(nl, nv, nh, clamp(r * 1.2, .2, 1.)) * .35; reflectedLight.directSpecular += directLight.color * nl * gloss * f * .8 * mix(.35, 1., gOpen) * (gRel.a * .8 + .4) * (1. - gHair) * (1. - .75 * gHem) * smoothstep(.0, .35, nv);
        vec3 cav = mix(vec3(1.), vec3(gRel.a * .5 + .625), vec3(.35, .7, .8)); vec3 dull = vec3(0.), shine = vec3(0.); if (gHair > .01) strandLight(directLight.color, l, v, hairFace(n, normalize(gGeo + n)), gRun, material.diffuseColor, gOwn, gOpen, dull, shine); reflectedLight.directSpecular += shine * gHair; reflectedLight.directDiffuse += dull * gHair + (1. - gHair) * directLight.color * s * RECIPROCAL_PI * material.diffuseColor * cav * mix(vec3(.94, .84, .80), vec3(1.), gOpen);
        float back = pow(saturate(dot(v, -normalize(l + gGeo * .35))), 3.) * .9 + .35 * saturate(-dot(gGeo, l)); reflectedLight.directDiffuse += directLight.color * gThin * back * vec3(.62, .13, .06) * uThrough * RECIPROCAL_PI * .9; }`))
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor = material.specularColorBlended = vec3(.028); material.roughness = max(roughnessFactor, .16);')
    .replace('#include <lights_fragment_begin>', redShadows()).replace('#include <aomap_fragment>', `{ vec3 a = 2.0404 * material.diffuseColor - .3324, b = -4.7951 * material.diffuseColor + .6417, c = 2.7552 * material.diffuseColor + .6903; float o = gOpen * mix(1., gRel.a * 1.33, .35); vec3 m = max(vec3(o), ((o * a + b) * o + c) * o); vec3 lit = reflectedLight.indirectDiffuse / max(material.diffuseColor, vec3(.004)); float bounce = max(0.,dot(normal,normalize(vec3(.52,.46,.74))));
    reflectedLight.indirectDiffuse *= mix(m * (1.04 + .28*bounce), vec3(gOpen * 1.35), gHair); if (gHair > .01) reflectedLight.indirectDiffuse += gHair * gOpen * strandSky(lit, normalize(vViewPosition), hairFace(normal, normal), gRun, material.diffuseColor, gOwn); reflectedLight.indirectSpecular *= saturate(pow(o + saturate(dot(normal, normalize(vViewPosition))), exp2(-16. * material.roughness - 1.)) - 1. + o) * (1. - gHair) * smoothstep(.02, .45, dot(normal, normalize(vViewPosition)));
#ifdef CROWN_ROOTS
    // Sunlight on the solid hair beneath the curls should scatter
    // through the dye instead of tracing the original mesh in white.
    float undercoat = cardCover(vViewPosition) * gHair;
    vec3 gleam = reflectedLight.directSpecular;
    float peak = max(gleam.r, max(gleam.g, gleam.b));
    vec3 tint = sqrt(max(material.diffuseColor, vec3(0.)));
    reflectedLight.directSpecular = mix(gleam, gleam * (.22 + .78*tint) / (1. + 24.*peak), undercoat);
#endif
    }`).replace('#include <dithering_fragment>', OWN); }; return m; }
/** Teeth, gums and tongue, from the person's own picture: wet, and darker towards the throat, where little light finds its way. */
export function mouthLook(pic) { const m = new THREE.MeshStandardMaterial({ map: pic.color, roughness: .28, side: THREE.DoubleSide }); m.name = 'headMouth'; m.uniforms = { uOpen: { value: 0 } }; m.customProgramCacheKey = () => 'headMouth2'; m.onBeforeCompile = s => { Object.assign(s.uniforms, m.uniforms); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 canon; varying vec3 vCanon;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCanon = canon;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCanon; uniform float uOpen; float gK;').replace('#include <map_fragment>', '#include <map_fragment>\n{ float deep = smoothstep(-6.0, -9.6, vCanon.z * 100.), l = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(vec3(.34, .085, .07) * (.6 + l * 2.), diffuseColor.rgb, .35 + .65 * deep); gK = mix(.55, 1., deep) * mix(.40, 1., smoothstep(0., .5, uOpen)); }').replace('#include <aomap_fragment>', '{ float nv = saturate(dot(normal, normalize(vViewPosition))), k = smoothstep(.05, .5, nv) * step(.5, float(gl_FrontFacing)); reflectedLight.indirectSpecular *= gK * gK * .3 * k; reflectedLight.directSpecular *= gK * .7 * k * smoothstep(-8.5, -10., vCanon.z * 100.); reflectedLight.indirectDiffuse *= 1.6; }').replace('#include <opaque_fragment>', 'outgoingLight *= gK;\n#include <opaque_fragment>').replace('#include <dithering_fragment>', OWN); }; return m; }
/** Clothes, hands and shoes, from the picture. Only the outside is drawn: the library has linings of their own, which would show through. Clothes of another person stand off a thinner neck: there the inside is drawn too, dark as the depth of a collar. */
export function clothLook(pic, swapped) { const m = new THREE.MeshStandardMaterial({ map: pic.body, roughness: .82, side: swapped ? THREE.DoubleSide : THREE.FrontSide }); if (pic.bodyRelief) { m.normalMap = pic.bodyRelief; m.normalScale.set(1, -1); } m.shadowSide = THREE.FrontSide; m.name = 'headCloth'; if (swapped) { m.customProgramCacheKey = () => 'headCloth1'; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb *= .22;'); }; } return m; }
/** From the middle of the head to this point of the hair, as the camera sees it: whole heads of hair are lit as one round thing. */
const ROUND = 'vMidH = position - vec3(0., .01, .085);', TURNED = '#include <project_vertex>\n#ifdef USE_SKINNING\nvMidH = (skinMatrix * vec4(vMidH, 0.)).xyz;\n#endif\nvMidH = (modelViewMatrix * vec4(vMidH, 0.)).xyz;';
/** Writes alpha below nought, the sign for src/light/finish.js to leave out corner shade, while the coverage still comes from alpha itself. */
const OPEN = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor, blendEquation: THREE.AddEquation, blendEquationAlpha: THREE.ReverseSubtractEquation };
/** Hair cards, lit like the hair painted below them. Where there is no hair there is no shine, or the cards show as grey sheets. */
export function cardLook(pic, L) { const m = new THREE.MeshStandardMaterial({ map: pic.hair, roughness: .55, side: THREE.DoubleSide, alphaTest: .02, alphaToCoverage: true, ...(L.airy ? OPEN : {}) }); m.shadowSide = THREE.DoubleSide; m.name = 'headCards'; if (L.airy) m.defines = { ...m.defines, AIRY: 1 }; m.uniforms = { tRun: { value: pic.hairFlow }, uDye: { value: new THREE.Vector2(...L.dye || [1, 0]) } }; m.customProgramCacheKey = () => 'headCards4'; m.onBeforeCompile = s => { Object.assign(s.uniforms, m.uniforms); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
    varying vec3 vMidH;
    #ifdef CROWN_FIBRES
    attribute vec3 aCoil;
    varying vec3 vCoil;
    #endif
  `).replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef CROWN_FIBRES
    vCoil=aCoil;
    #endif
  ` + ROUND).replace('#include <project_vertex>', TURNED).replace('#include <shadowmap_vertex>', '#ifdef USE_SHADOWMAP\nworldPosition.xyz += normalize(mat3(modelMatrix) * (position - vec3(0., .01, .085))) * .006;\n#endif\n#include <shadowmap_vertex>');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMidH;
    #ifdef CROWN_FIBRES
    varying vec3 vCoil;
    #endif
    uniform sampler2D tRun; vec3 gRun; float gOwn; ${TILT} ${STRANDS}`).replace('#include <alphatest_fragment>', /* glsl */`
    #ifdef CROWN_FIBRES
      if (vCoil.x>.5) {
        float widthAt = 2.*vMapUv.x-1.;
        float phase = widthAt*11.+vMapUv.y*8.+vCoil.y*47.;
        float strand = sin(phase+.72*sin(phase*.67));
        float fine = vCoil.z*(1.-smoothstep(.45,2.,fwidth(phase)));
        float middle = 1.-abs(widthAt);
        float streak = .44+.86*vCoil.y+.15*strand*fine;
        vec3 base = vec3(.019,.0105,.0064)*streak*mix(.53,1.14,middle);
        diffuseColor.rgb=base*(.77+.31*vMapUv.y);
        diffuseColor.a=1.;
        gOwn = clamp(.19+.44*vCoil.y+.23*middle+.18*fine*strand,0.,1.);
      } else
    #endif
    {
      float a = texture2D(map, vMapUv, -1.).a;
      diffuseColor.a = clamp((a - .36) / max(fwidth(a), .14) + .5, 0., 1.);
      #ifdef CROWN_ROOTS
      // Rear cards catch the sun as broad strips. Break up their edges
      // and vary the highlight along each lock without thinning the scalp.
      float rear = rearLock();
      float crownMask = cardCover(vViewPosition);
      if (crownMask > 0.) {
        vec2 lock = vec2(vCrown.x + .37*vCrown.z, vCrown.y - .58*vCrown.z);
        lock += rear * vec2(.28*vCrown.y, .34*vCrown.x);
        float bend = curlWave(lock*164.);
        float wisp = curlWave(lock*vec2(1100., 310.) + vec2(3.2*bend, bend));
        float coverage = smoothstep(.62, .83, wisp + .15*(bend-.5));
        // Retain a denser underlayer at the back, outside the fitted fibres.
        float rearCover = smoothstep(.32, .68, wisp + .24*(bend-.5));
        diffuseColor.a *= mix(1., mix(coverage, rearCover, rear), crownMask);
      }
      #endif
      if (diffuseColor.a < .05) discard;
      vec4 far = textureLod(map, vMapUv, 5.);
      gOwn = strandOwn(diffuseColor.rgb, far.rgb / max(far.a, .2));
    }
    diffuseColor.rgb = strandColour(diffuseColor.rgb);
  `)
    .replace('#include <normal_fragment_begin>', /* glsl */`#include <normal_fragment_begin>
      normal = normalize(normalize(vMidH) + normal * .25);
      {
        vec3 T, B;
        frame(normal, vMapUv, vViewPosition, T, B);
        vec2 way = texture2D(tRun, vMapUv).rg - .502;
        #ifdef CROWN_FIBRES
        if (vCoil.x>.5) way=vec2(-1.,.001);
        #endif
        gRun = strandWay(way, T, B, normal);
        #ifdef CROWN_ROOTS
        float lockMask = cardCover(vViewPosition) * (1.-vCoil.x);
        curlRoot(lockMask,vViewPosition,diffuseColor.rgb,normal,gRun,gOwn);
        #endif
      }`)
    .replace('#include <lights_physical_pars_fragment>', litParts('RE_Direct_Card', 'void RE_Direct_Card(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) { strandLight(directLight.color, directLight.direction, geometryViewDir, geometryNormal, gRun, material.diffuseColor, gOwn, 1., reflectedLight.directDiffuse, reflectedLight.directSpecular); }'))
    .replace('#include <aomap_fragment>', /* glsl */`{
      vec3 lit = reflectedLight.indirectDiffuse / max(material.diffuseColor, vec3(.004));
      reflectedLight.indirectSpecular *= 0.;
      reflectedLight.indirectDiffuse *= 1.35;
      vec3 sky = strandSky(lit, normalize(vViewPosition), normal, gRun, material.diffuseColor, gOwn);
      #ifdef CROWN_ROOTS
        // Keep the glints on individual curls. On the backing sheets
        // let the dyed fibres scatter strong highlights into a softer sheen.
        vec3 glint = reflectedLight.directSpecular + sky;
        float peak = max(glint.r, max(glint.g, glint.b));
        vec3 cardSheen = glint * (.22 + .78 * sqrt(max(material.diffuseColor, vec3(0.)))) / (1. + 24. * peak);
        reflectedLight.directSpecular = mix(glint, cardSheen, cardCover(vViewPosition) * (1.-vCoil.x));
      #else
        reflectedLight.indirectDiffuse += sky;
      #endif
    }`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a = diffuseColor.a;'); }; return m; }
