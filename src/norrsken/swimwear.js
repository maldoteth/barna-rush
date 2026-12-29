import { BufferAttribute, BufferGeometry, Color, Matrix4, MeshStandardMaterial, SkinnedMesh, SRGBColorSpace } from 'three';
import { PEOPLE } from '../together/people.js';
import { LOOKS } from '../people/head/looks.js';
import { buf, image } from '../hero/clothes.js';
import { texture } from '../hero/skin.js';
import { builds, shape, rest } from './swim-build.js';
import { neckline } from './swim-neck.js';

export const colours = {
  Onyx: { women: 'scoop', men: 'square', base: 0x14161b, accent: 0xf5f2e7 },
  Coral: { women: 'triangle', men: 'brief', base: 0xdd183b, accent: 0xff9b78 },
  Pine: { women: 'bandeau', men: 'brief', base: 0x07564d, accent: 0xb9f399 },
  Cobalt: { women: 'scoop', men: 'trunks', base: 0x1644da, accent: 0xd8f4ff },
  Cacao: { women: 'triangle', men: 'square', base: 0x4c241c, accent: 0xe7b978 },
  Iris: { women: 'bandeau', men: 'trunks', base: 0x7233ab, accent: 0xf4a4b9 },
};

export const styles = {
  scoop: 'High-leg scoop', triangle: 'Triangle top & thong', bandeau: 'Bandeau & Brazilian',
  square: 'Square-cut trunks', brief: 'Racing briefs', trunks: 'Short trunks',
};

export function changingRoom(id) {
  const look = LOOKS[id];
  if (!PEOPLE.some(p => p.id === id) || !(look?.years >= 18) || look.likeness) return null;
  return look.sex === 'm' ? 'men' : 'women';
}

function garment(data, build, neck) {
  const geometry = new BufferGeometry();
  const pos = Float32Array.from(new Int16Array(buf(data.pos)), v => v / 10000);
  const panel = new Uint8Array(buf(data.fabric));
  geometry.setAttribute('position', new BufferAttribute(pos.slice(), 3));
  shape(geometry.attributes.position, build);
  geometry.setAttribute('pattern', new BufferAttribute(pos, 3));
  geometry.setAttribute('hem', new BufferAttribute(new Uint8Array(buf(data.edge)), 1, true));
  geometry.setAttribute('skinIndex', new BufferAttribute(new Uint8Array(buf(data.si)), 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(new Uint8Array(buf(data.sw)), 4, true));
  geometry.setIndex(new BufferAttribute(new Uint16Array(buf(data.ix)), 1));
  geometry.setAttribute('panel', new BufferAttribute(panel, 1));
  geometry.setAttribute('openSky', new BufferAttribute(new Uint8Array(buf(data.ao)), 1, true));
  neck.sew(geometry, data.rim);
  geometry.computeVertexNormals();
  return geometry;
}

/** Each cut is one complete clothed mesh. Changing the cut keeps the same skeleton, neck and material. */
export async function swimwear(hero, sharedDetail, initial = colours.Onyx) {
  const id = hero.look.person, room = changingRoom(id);
  if (!room) throw new Error('No adult player selected');
  const male = room === 'men';
  const response = await fetch(`./data/wear/swim${male ? '-m' : ''}.json`);
  if (!response.ok) throw new Error(`Swimwear: ${response.status}`);
  const cuts = await response.json();
  const detail = sharedDetail ?? texture(await image('./data/wear/swim-detail.webp'));
  const build = builds[id], height = hero.root.scale.y;
  const [r, g, b] = hero.face.h.d.meta.tone;
  const skin = new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
  skin.multiplyScalar(.78 + .23 * Math.min(1, skin.g * 2.45));
  skin.r *= .954;
  const neck = neckline(hero, skin), shapes = new Map();
  function fit(cut) {
    if (!shapes.has(cut)) shapes.set(cut, garment(cuts[cut], build, neck));
    return shapes.get(cut);
  }
  const material = new MeshStandardMaterial({ roughness: .83 });
  const cloth = { value: new Color() }, accent = { value: new Color() }, design = { value: 0 };
  const mesh = new SkinnedMesh(fit(initial[room]), material);
  mesh.name = 'Swimwear';
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.visible = false;
  mesh.bind(hero.skel, new Matrix4());
  material.onBeforeCompile = shader => {
    shader.uniforms.uCloth = cloth;
    shader.uniforms.uAccent = accent;
    shader.uniforms.uDesign = design;
    shader.uniforms.uTone = { value: skin };
    shader.uniforms.uDetail = { value: detail };
    shader.uniforms.uHair = { value: build.hair };
    shader.uniforms.uMale = { value: +male };
    const attributes = 'varying vec2 vLight; varying vec4 vSuit;\n';
    shader.vertexShader = 'attribute vec3 pattern; attribute float panel, openSky, hem;\n' + attributes + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSuit = vec4(pattern,panel); vLight = vec2(openSky,hem);');
    shader.fragmentShader = attributes + 'uniform float uHair, uMale, uDesign; uniform sampler2D uDetail; uniform vec3 uCloth, uTone, uAccent;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      vec3 vPattern = vSuit.xyz;
      float x = abs(vPattern.x), y = vPattern.y, z = vPattern.z;
      if(vSuit.w > .5) {
        float edge = vLight.y * .031875;
        float aa = clamp(fwidth(edge), .00045, .004);
        float seam = 1. - smoothstep(.0005, .0005 + aa, abs(edge - .005));
        float binding = 1. - smoothstep(.0025 - aa, .003 + aa, edge);
        float side = smoothstep(.126, .161, x - .02 * smoothstep(.79, .95, y));
        float rib = (vPattern.x + .18 * z) * 1570.;
        float knit = sin(rib) * (1. - smoothstep(1., 3., fwidth(rib)));
        float trim = 0.;
        if (uDesign == 0. || uDesign == 3.) trim = binding * .86;
        if (uDesign == 2.) trim = .88 * (1. - smoothstep(.001, .003, abs(z - .012 - .28 * (y - .9)))) * side;
        if (uDesign == 1. || uDesign == 4.) {
          float band = uMale > .5 ? .914 : vSuit.w < 1.5 ? 1.352 : .949;
          trim = smoothstep(.095, .104, x + .037 * (1. - uMale)) * (1. - smoothstep(.004, .006, abs(y - band)));
        }
        if (uDesign == 5.) trim = .72 * smoothstep(.142, .146, x + .32 * (.894 - y)) * step(y, 1.);
        vec3 dye = mix(uCloth, uAccent, trim);
        dye *= 1. + .085 * knit - .22 * seam - .14 * side;
        if (uMale > .5 && y > .888 && edge < .024) dye *= .82;
        diffuseColor.rgb = dye * mix(.67, 1., smoothstep(0., .004, edge));
      } else {
        float chin = smoothstep(1.39, 1.526, y) * (1. - smoothstep(.04, .125, x));
        float fold = smoothstep(1.18, 1.32, y) * (1. - smoothstep(1.32, 1.414, y)) * smoothstep(.086, .148, x) * (1. - smoothstep(.149, .204, x));
        float limb = smoothstep(.14, .21, x);
        float warmth = .11 * (exp(-abs(y-.512)*22.) + limb * exp(-abs(y-1.19)*28.));
        float torso = smoothstep(.98, 1.005, y) * (1. - smoothstep(1.43, 1.48, y)) * (1. - smoothstep(.124, .165, x));
        float front = torso * (1. - smoothstep(-.04, .015, z));
        vec3 print = texture2D(uDetail, vec2(vPattern.x + .256, y - .98) / .512).rgb;
        vec2 st = vec2(vPattern.x + .33*z, y + z * .33) * 2. + vec2(uHair,.17);
        float fuzz = texture2D(uDetail, fract(st)).g;
        float arms = smoothstep(.194, .285, x) * smoothstep(.98, 1.035, y);
        float legs = smoothstep(.063, .168, y) * (1. - smoothstep(.57, .81, y));
        float strands = uHair * (print.r * front + .69 * fuzz * (arms + legs));
        vec3 pigment = vec3(1.+warmth, 1.-warmth*.45, 1.-warmth*.6);
        float n = length(vec2(x-.096, (y-1.271)*1.13));
        float chest = uMale * front * (1. - smoothstep(.010, .014, n));
        pigment *= mix(vec3(1.), vec3(.65,.39,.33), chest);
        pigment *= 1. - .38 * chest * (1. - smoothstep(.002, .004, n));
        pigment *= 1. + front * (print.b - .5) * 1.65;
        pigment *= 1. - .075 * torso * smoothstep(.04,.084,z) * exp(-x*70.);
        diffuseColor.rgb = uTone * (1. + .11 * chin - .12 * fold) * pigment * max(.15, 1. - strands * 1.58);
      }
      float neck = smoothstep(1.403, 1.502, y) * (1. - smoothstep(.05,.113,x));
      float openSky = mix(vLight.x, .974, neck);
      diffuseColor.rgb *= mix(.18, 1., openSky * openSky) * (.8 + .2 * smoothstep(.0,.045, y));`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      if (vSuit.w > .5) roughnessFactor = uDesign == 4. ? .38 : .55;`);
    neck.body(shader);
  };
  function dye(value) {
    mesh.geometry = fit(value[room]);
    cloth.value.set(value.base);
    accent.value.set(value.accent);
    design.value = Object.values(colours).indexOf(value);
  }
  dye(initial);
  function wear(on) {
    hero.root.scale.y = on ? height * build.height : height;
    hero.activity(on ? mesh : null);
    neck.wear(on);
  }
  mesh.relax = (pose, speed) => rest(pose, speed, build);
  hero.root.add(mesh);
  function dispose() {
    if (hero.kit === mesh) wear(false);
    neck.dispose();
    mesh.removeFromParent();
    for (const shape of shapes.values()) shape.dispose();
    material.dispose();
    if (!sharedDetail) {
      detail.image.close();
      detail.dispose();
    }
  }
  return { mesh, wear, dye, detail, dispose };
}
