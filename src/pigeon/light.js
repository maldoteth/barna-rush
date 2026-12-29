/** How light falls on a bird. The town's rules (src/light/chunks.js) are made for things that stand in the street, with the lamps above them; a bird is over the lamps, and the lit street shines up at it. See docs/LIGHT.md. */
import * as THREE from 'three';
const GROUND = { value: 0 }, swap = (s, a, b) => { if (!s.includes(a)) throw new Error('pigeon: the light rules changed at ' + a); return s.replace(a, b); };
/** True height of the land under one's own bird. Its meshes are lifted by their matrices (LAND_BASE), and without this the shader takes the bird's own height for the land's. */
export const standsOn = y => { GROUND.value = y; };

const PARS = /* glsl */`
vec3 bLamp = vec3(0.), bUnder = vec3(0.), bGleam = vec3(0.); float bThin = 0.;
float lampReach(float up, float h) { float y = max(h - 4., 0.) / 4.5, near = 1. / (1. + y * y), over = smoothstep(2.6, 9., h); return mix((.6 + .34 * up) * near, (.58 - LEAN * up) * (.5 * near + .34 / (1. + h * h / 420.)), over); }
`;
const RIM = /* glsl */`
if (lAir.y > .05) {
  float night = lAir.y, facing = clamp(dot(geometryNormal, geometryViewDir), 0., 1.), edge = pow(1. - facing, 3.2), top = smoothstep(-.35, .7, lN.y), below = smoothstep(.75, -.5, lN.y);
  vec3 moon = vec3(.1, .107, .12) * night * (.5 + .5 * lV) * (1. + .5 * lAir.z);
  reflectedLight.indirectDiffuse += (moon * (.45 + .55 * top) + bUnder * bThin) * diffuseColor.rgb;
  reflectedLight.indirectSpecular += edge * (moon * top * .5 + bUnder * below * .2) + bUnder * bThin * bThin * .07 + bGleam * (moon + bLamp * .08);
  vec3 d = reflectedLight.directDiffuse, a = reflectedLight.indirectDiffuse, all = d + a, cool = vec3(dot(all, vec3(.3, .59, .11))) * vec3(.93, 1., 1.12);
  float grey = night * (1. - clamp(dot(bGleam, vec3(2.)), 0., 1.)) * .8 * smoothstep(1.02, 1.5, all.b / max(all.r, 1e-4)), keep = dot(a, vec3(1.)) / max(dot(all, vec3(1.)), 1e-4);
  reflectedLight.directDiffuse = mix(d, cool * (1. - keep), grey); reflectedLight.indirectDiffuse = mix(a, cool * keep, grey); }
`;
const LAMPS = 'bLamp = g * g * 5. / (1. + .2 * f * 5.) * lAir.y * (.24 + 1.52 * side * side * (3. - 2. * side)); bUnder = bLamp * lampReach(-1., lW.y); bLamp *= lampReach(lN.y, lW.y); irradiance += bLamp; }';
/** Puts the bird's own rules into a compiled shader. own: one's own bird, whose land is told by standsOn(). thin: feathers, through which some light from below comes to the upper side. */
export function birdLight(s, own, thin) {
  if (own) { s.uniforms.uGround = GROUND; s.vertexShader = swap(swap(s.vertexShader, '#include <common>', '#include <common>\nuniform float uGround;'), '#include <project_vertex>', '#include <project_vertex>\nvLand = uGround;'); }
  const town = THREE.ShaderChunk.lights_fragment_maps, from = town.indexOf('irradiance += g * g * 5. * lAir.y'), last = '/ (1. + y * y); }', to = town.indexOf(last, from); if (from < 0 || to < 0) throw new Error('pigeon: the light rules changed at the lamps');
  s.fragmentShader = swap(s.fragmentShader, '#include <common>', `#include <common>\n#define LEAN ${thin ? '.18' : '.26'}\n` + PARS);
  s.fragmentShader = swap(s.fragmentShader, '#include <lights_fragment_maps>', town.slice(0, from) + LAMPS + town.slice(to + last.length));
  s.fragmentShader = swap(s.fragmentShader, '#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + RIM);
  s.fragmentShader = swap(s.fragmentShader, '#include <lights_fragment_begin>', swap(THREE.ShaderChunk.lights_fragment_begin, 'directLight.color *= .55;', 'directLight.color *= mix(.5, .3, smoothstep(.6, 3., lW.y));'));
  s.fragmentShader = swap(s.fragmentShader, '#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a = lAir.z > .3 ? 1. : mix(gl_FragColor.a, .04, lAir.y * smoothstep(.4, 1.5, lW.y));');
}
/** A material of one's own bird; paint(s) adds what is special about it. */
export function ofBird(m, name, paint) { m.name = name; m.onBeforeCompile = s => { paint?.(s); birdLight(s, true, name === 'pigeon-feather'); }; m.customProgramCacheKey = () => name; return m; }
