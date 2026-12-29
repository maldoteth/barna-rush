import { THREE, FONT, merge } from '../../kit.js';

/**
 * What differs from copy to copy of one model. Every copy rolls its own dice from the place where it lies, on the graphics card:
 * no further model, no further draw call for each kind of thing, and the near and the close version agree.
 */
const DICE = `float dice(float which) {
#ifdef USE_INSTANCING
  vec2 berth = floor(instanceMatrix[3].xz * 8. + .5);
#else
  vec2 berth = vec2(3., 5.);
#endif
  vec3 p = fract(vec3(mod(berth, 977.), which * 17. + 3.) * vec3(.1031, .1030, .0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}`;

/** Names a sailor of this coast could give, invented for the game; a boat takes one of them by the place where it lies. */
const NAMES = ['GARBÍ', 'La Pepa', 'TRAMUNTANA', 'Xaloc', 'NINETA', 'Mar Blava', 'OREIG', 'Tres Nusos', 'POSIDÒNIA', 'Gavina', 'CALA BONA', 'L\'Avi Quim', 'ALBADA', 'Migjorn', 'SIROCCO', 'Petit Món'];
const FACES = [`600 38px ${FONT}`, 'italic 400 42px Georgia, serif', `700 36px ${FONT}`, 'italic 600 42px "Snell Roundhand", "Brush Script MT", Georgia, serif'];
const HOMES = ['BARCELONA', 'BARCELONA', 'BARCELONA', 'EL MASNOU', 'BARCELONA', 'PORT GINESTA', 'BARCELONA', 'PALAMÓS'];
const ROWS = NAMES.length, inks = new Map();
let page = null;

function names() {
  if (page) return page;
  const c = document.createElement('canvas'), high = 64;
  c.width = 1024;
  c.height = high * ROWS;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  NAMES.forEach((text, i) => {
    g.font = FACES[i % FACES.length];
    g.fillText(text, 320, i * high + 36, 600);
    g.font = `500 17px ${FONT}`;
    g.fillText(HOMES[i % HOMES.length], 320, i * high + 58, 600);
    g.font = `600 40px ${FONT}`;
    g.fillText(`7ª BA-2-${100 + (i * 137) % 811}-${String(4 + (i * 5) % 22).padStart(2, '0')}`, 832, i * high + 46, 370);
  });
  page = new THREE.CanvasTexture(c);
  page.colorSpace = THREE.SRGBColorSpace;
  page.anisotropy = 8;
  return page;
}

function lettering(ink) {
  if (inks.has(ink)) return inks.get(ink);
  const m = new THREE.MeshStandardMaterial({ map: names(), color: ink, roughness: .4, transparent: true, alphaTest: .35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.name = 'names of the club boats';
  m.userData.noShadow = true;
  m.userData.recipe = { ink };
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${DICE}`).replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv.y = 1. - (floor(dice(1.) * ${ROWS}.) + 1. - vMapUv.y) / ${ROWS}.;`);
  };
  m.customProgramCacheKey = () => 'club names';
  inks.set(ink, m);
  return m;
}

/**
 * Name with port of registry, and registration number, on flat cards. Each card: { at, w, turn, tilt, number }: w about the width of the longest name in metres, `number` for the
 * registration instead of the name; turn 0 faces aft. All cards of a boat are one draw call and show the same boat.
 */
export function letter(b, cards, ink = 0x1c2430) {
  if (b.far) return;
  const made = cards.map(({ at, w, turn = 0, tilt = 0, number = false }) => {
    const long = number ? 384 : 640, wide = number ? w : w * 1.3, g = new THREE.PlaneGeometry(wide, wide * 64 / long).toNonIndexed(), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, ((number ? 640 : 0) + uv.getX(i) * long) / 1024);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt, turn, 0, 'YXZ')).setPosition(...at));
    return g;
  });
  b.extra.push({ geo: merge(made), mat: lettering(ink) });
}

let odd = null;
function various() {
  if (odd) return odd;
  odd = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 });
  odd.name = 'oddments of the club boats';
  odd.userData.noShadow = true;
  odd.userData.recipe = { ink: null };
  odd.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aOnly;\n${DICE}`).replace('#include <begin_vertex>', '#include <begin_vertex>\nif (abs(floor(dice(aOnly.x) * aOnly.z) - aOnly.y) > .5) transformed = vec3(0.);');
  };
  odd.customProgramCacheKey = () => 'club oddments';
  return odd;
}

/** The material that belongs to `userData.recipe` of one made here: a boat built in the worker sends only the recipe, and the page mixes the material itself. */
export const mixed = ({ ink }) => ink === null ? various() : lettering(ink);

/**
 * Things of which each copy shows some. `dice`: a list of choices; each is a list of options, and an option a list of shapes (empty: nothing there).
 * A copy shows one option of every choice. Colours come from the shapes; no shadows; one draw call for all.
 */
export function oddments(b, dice) {
  if (b.far) return;
  const shapes = [];
  dice.forEach((options, which) => options.forEach((option, n) => {
    for (const shape of [option].flat(4).filter(Boolean)) {
      const g = shape.index ? shape.toNonIndexed() : shape.clone(), only = new Uint8Array(g.attributes.position.count * 4);
      for (let i = 0; i < only.length; i += 4) only.set([which + 2, n, options.length, 0], i);
      g.setAttribute('aOnly', new THREE.BufferAttribute(only, 4));
      shapes.push(g);
    }
  }));
  if (shapes.length) b.extra.push({ geo: small(merge(shapes)), mat: various() });
}

/** The same shape in half the memory: normals in bytes, colours in half words, no picture coordinates. */
function small(g) {
  const pack = (from, Kind, most) => { const a = new Kind(from.count * 4); for (let i = 0; i < from.count; i++) { a[i * 4] = from.getX(i) * most; a[i * 4 + 1] = from.getY(i) * most; a[i * 4 + 2] = from.getZ(i) * most; a[i * 4 + 3] = most; } return new THREE.BufferAttribute(a, 4, true); };
  g.setAttribute('normal', pack(g.attributes.normal, Int8Array, 127));
  g.setAttribute('color', pack(g.attributes.color, Uint16Array, 65535));
  g.deleteAttribute('uv');
  return g;
}
