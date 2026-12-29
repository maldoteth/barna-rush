import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { L } from '../light/chunks.js';
import { U } from '../data.js';
import { H } from '../land.js';
import { finished } from '../kit.js';
import { FRAME, WINDOW, revolve, toWorld } from './entrance.js';
import { unpack } from './unpack.js';

export const metal = finished('kept', { color: 0xb9b7ad, roughness: 0.34, metalness: 0.9 });
export const dark = finished('kept', { color: 0x203032, roughness: 0.42, metalness: 0.25 });
export const pane = new THREE.MeshStandardMaterial({
  color: 0xc3e7e6,
  roughness: 0.09,
  transparent: true,
  opacity: 0.09,
  depthWrite: false,
  side: THREE.DoubleSide,
});
function mesh(parent, geometry, material, x, y, z) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
export const box = (g, m, x, y, z, w, h, d) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);

/** The three wings of the revolving door, turning round x, z. */
export function wings(group, x, z) {
  const rotor = new THREE.Group();
  group.add(rotor);
  rotor.position.set(x, 0, z);
  const r = revolve.r - 0.05;
  mesh(rotor, new THREE.CylinderGeometry(0.065, 0.065, 2.26, 16), metal, 0, 1.14, 0);
  for (let i = 0; i < 3; i++) {
    const arm = new THREE.Group();
    arm.rotation.y = (2 * Math.PI * i) / 3;
    rotor.add(arm);
    box(arm, pane, r / 2, 1.13, 0, r, 2.2, 0.016);
    box(arm, metal, r, 1.13, 0, 0.04, 2.23, 0.05);
    for (const h of [0.07, 0.98, 2.2]) box(arm, metal, r / 2, h, 0, r, h === 0.98 ? 0.025 : 0.08, 0.045);
  }
  return rotor;
}

/** Lettering on a clear plate. */
export function nameplate(text, width, height, ink = '#fff6db') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '600 152px Helvetica, Arial, sans-serif';
  g.fillText(text, 512, 132, 990);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
  m.renderOrder = 8;
  return m;
}

/** Upright slats, step metres apart, with dark gaps that far off melt into their mean instead of flickering. */
function slatted(color, step) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vSlat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSlat = position.x;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vSlat;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ float w = max(fwidth(vSlat) / ${step}, 1e-4), x = vSlat / ${step}; vec2 e = vec2(x + w * .5, x - w * .5), I = floor(e) * .16 + min(fract(e), .16); diffuseColor.rgb *= 1. - .88 * clamp((I.x - I.y) / w, 0., 1.); }`);
  };
  m.customProgramCacheKey = () => 'slats' + step;
  return m;
}

/** One mesh a material out of everything in a group that stands still. */
function merged(group) {
  const by = new Map();
  for (const m of [...group.children]) {
    if (!by.has(m.material)) by.set(m.material, []);
    m.updateMatrix();
    by.get(m.material).push(m.geometry.applyMatrix4(m.matrix));
    group.remove(m);
  }
  for (const [material, parts] of by) group.add(new THREE.Mesh(mergeGeometries(parts), material));
}

/** Where the panes of the tall glass meet, as on the skin round it (src/models/norrsken_house.js). */
const JOINTS = [17.1625, 19.2875, 21.4125];

/** Everything of the window is drawn one after the other once the street stands: its outline, a clean ground behind it, the hall, then the door that stands half in it. */
const ORDER = { outline: 40, ground: 41, hall: 42, door: 43 },
  MARK = 2;
const marked = (o, vertexShader, fragmentShader) => {
  const m = new THREE.ShaderMaterial({ vertexShader, fragmentShader, stencilWrite: true, stencilRef: MARK, stencilFunc: THREE.EqualStencilFunc, ...o });
  m.landKind = 3;
  return m;
};
/** The sky, the sea and the sand behind the far side of the hall, along a direction seen from the eye. */
const BEHIND = `uniform vec3 lSky; uniform float uNight, uWet;
  vec3 behind(vec3 q, float high) { vec3 haze = lSky * 1.5, c = mix(haze, lSky * vec3(.42, .72, 1.2), smoothstep(0., .5, q.y)); if (q.y < 0.) { float far = high / max(1e-4, -q.y); c = mix(lSky * vec3(.95, .74, .5), lSky * vec3(.12, .42, .62), smoothstep(70., 96., far)); } c = mix(c, vec3(dot(c, vec3(.3, .59, .11))) * vec3(.97, 1., 1.03), .88 * uWet); return c * (1. - .96 * uNight); }`;

/** The opening in the street and the hall in it: the outline is marked where nothing stands before it, its depth is wiped, and the hall is drawn only there, in its true place. */
function openWindow(x, z, high) {
  const group = new THREE.Group(),
    outline = new THREE.ShapeGeometry(new THREE.Shape(WINDOW.ring.map(([a, b]) => new THREE.Vector2(a - revolve.x, b)))).translate(0, 0, WINDOW.out),
    light = { lSky: L.lSky, uNight: U.uNight, uWet: U.uWet },
    flat = 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
  group.position.y = H(x, z);
  const lid = new THREE.Mesh(outline, marked({ colorWrite: false, depthWrite: false, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }, flat, 'void main() { gl_FragColor = vec4(0.); }'));
  const ground = new THREE.Mesh(
    outline,
    marked(
      { depthFunc: THREE.AlwaysDepth, uniforms: light },
      'varying vec3 at; void main() { vec4 w = modelMatrix * vec4(position, 1.); at = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
      `varying vec3 at; ${BEHIND} void main() { gl_FragDepth = 1.; gl_FragColor = vec4(behind(normalize(at), ${(high + 1.6).toFixed(1)}), 1.); }`
    )
  );
  lid.renderOrder = ORDER.outline;
  ground.renderOrder = ORDER.ground;
  group.add(lid, ground);
  return { group, light };
}

/** The hall behind the glass, from its small file (tools/norrsken/vista.mjs): its light lies in its corners, daylight and lamps apart. */
async function hallBehind({ group, light }) {
  const file = await unpack('./data/norrsken/front.bin'),
    [n, m, wide] = new Uint32Array(file, 0, 3),
    bytes = new DataView(file, 16),
    place = new Float32Array(n * 4),
    day = new Uint8Array(n * 3),
    lamp = new Uint8Array(n * 3),
    pattern = new Float32Array(n * 2);
  for (let i = 0, o = 0; i < n; i++, o += 18) {
    for (let k = 0; k < 3; k++) place[i * 4 + k] = bytes.getUint16(o + k * 2, true) / 512 - 4 - [revolve.x, 0, revolve.z][k];
    place[i * 4 + 3] = bytes.getUint8(o + 6);
    for (let k = 0; k < 3; k++) {
      day[i * 3 + k] = bytes.getUint8(o + 8 + k);
      lamp[i * 3 + k] = bytes.getUint8(o + 11 + k);
    }
    for (let k = 0; k < 2; k++) pattern[i * 2 + k] = bytes.getInt16(o + 14 + k * 2, true) / 256;
  }
  const g = new THREE.BufferGeometry(),
    at = 16 + Math.ceil((n * 18) / 4) * 4,
    T = wide ? Uint32Array : Uint16Array;
  g.setAttribute('position', new THREE.BufferAttribute(place.filter((_, i) => i % 4 < 3), 3));
  g.setAttribute('kind', new THREE.BufferAttribute(place.filter((_, i) => i % 4 === 3), 1));
  g.setAttribute('day', new THREE.BufferAttribute(day, 3, true));
  g.setAttribute('lamp', new THREE.BufferAttribute(lamp, 3, true));
  g.setAttribute('pattern', new THREE.BufferAttribute(pattern, 2));
  g.setIndex(new THREE.BufferAttribute(new T(file, at, m), 1));
  const hall = new THREE.Mesh(
    g,
    marked(
      { side: THREE.DoubleSide, uniforms: light },
      `attribute vec3 day, lamp; attribute vec2 pattern; attribute float kind; uniform vec3 lSky; uniform float uNight; varying vec3 c; varying vec2 u; flat varying int k;
      void main() { c = day * day * 6. * lSky * 4.2 * (1. - .97 * uNight) + lamp * lamp * 6. * mix(2.6, 1.9, uNight); u = pattern; k = int(kind + .5); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      `varying vec3 c; varying vec2 u; flat varying int k;
      float h1(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y); }
      void main() { vec3 q = c; vec2 w = fwidth(u);
        if (k == 1) { float row = floor(u.y / .24), id = h1(vec2(row, floor(u.x / 2.4 + h1(vec2(row, 3.))))), e = min(fract(u.y / .24), 1. - fract(u.y / .24)) * .24; q *= (.78 + .44 * id) * mix(1., smoothstep(0., .006 + w.y, e) * .6 + .4, 1. - smoothstep(.04, .2, w.y)); }
        if (k == 2) { float e = fract(u.x / .042); q *= mix(.76, mix(1.12, .16, smoothstep(.66, .74, e) - smoothstep(.96, 1., e)), 1. - smoothstep(.006, .022, w.x)); }
        gl_FragColor = vec4(q, 1.); }`
    )
  );
  hall.renderOrder = ORDER.hall;
  group.add(hall);
}

let made = null;
/** The front of the house with its revolving door and the hall behind its glass, once for the whole game: src/main.js sets it into the street before the first picture and waits for `ready`; the way in comes later (index.js). The street and the inside use separate rotors, so the street stays intact when the room is loaded or left. */
export const houseFront = streets => (made ??= build(streets));

function build(streets) {
  const group = new THREE.Group(),
    [x, z] = toWorld(revolve.x, revolve.z),
    [x0, , x1, top] = WINDOW.span,
    out = WINDOW.out;
  group.name = 'Norrsken House Barcelona';
  group.position.set(x, streets.height(x, z), z);
  group.rotation.y = -FRAME.yaw;
  const oak = slatted(0x805337, 0.109),
    steel = new THREE.MeshStandardMaterial({ color: 0x9a9890, roughness: 0.4 });
  const wall = new THREE.Group(),
    door = new THREE.Group();
  box(wall, dark, 5.6, 1.2, 0.12, 6.72, 2.4, 0.16);
  box(wall, oak, 5.57, 1.17, 0.2, 6.56, 2.33, 0.09);
  const upright = (x, from, to, w) => box(wall, steel, x - revolve.x, (from + to) / 2, out, w, to - from, 0.06),
    level = (y, from, to) => box(wall, steel, (from + to) / 2 - revolve.x, y, out, to - from, 0.045, 0.06);
  for (const x of JOINTS) upright(x, x < 19.8 ? 2.68 : 2.4, top, 0.05);
  upright(x0, 0.05, top, 0.07);
  upright(19.85, 0.05, 2.4, 0.07);
  upright(x1, 2.4, top, 0.07);
  for (const y of [2.66, 4, 6.05, 7.9, 10.4, 11.7, 13.75]) if (y <= top) level(y, x0, x1);
  merged(wall);
  mesh(door, new THREE.CylinderGeometry(1.54, 1.54, 0.33, 48), metal, 0, 2.44, 0.29);
  mesh(door, new THREE.CylinderGeometry(1.49, 1.49, 0.03, 48), dark, 0, 0.02, 0.29);
  for (const side of [-1, 1]) {
    mesh(door, new THREE.CylinderGeometry(1.45, 1.45, 2.26, 14, 1, true, (side * Math.PI) / 2 - 0.72, 1.44), pane, 0, 1.14, 0.29);
    for (const face of [-1, 1]) box(door, metal, side * 1.09, 1.14, 0.29 + face * 0.955, 0.055, 2.28, 0.055);
  }
  merged(door);
  const rotor = wings(door, 0, 0.29);
  door.traverse(o => (o.renderOrder = ORDER.door));
  const sign = nameplate('casa del mar', 3.65, 1.02);
  sign.position.set(0, 3.2, out + 0.07);
  sign.material.color.setScalar(2.4);
  const glass = new THREE.Mesh(
    new THREE.ShapeGeometry(new THREE.Shape(WINDOW.ring.map(([a, b]) => new THREE.Vector2(a - revolve.x, b)))),
    new THREE.MeshStandardMaterial({ color: 0x9fc4bd, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.07, depthWrite: false })
  );
  glass.position.z = out + 0.005;
  glass.renderOrder = ORDER.door + 1;
  const view = openWindow(x, z, group.position.y);
  for (const part of [wall, door, glass]) part.traverse(o => (o.receiveShadow = true));
  wall.traverse(o => (o.castShadow = true));
  group.add(wall, door, sign, glass, view.group);
  return { group, rotor, ready: hallBehind(view).catch(e => console.error('The hall behind the front', e)) };
}
