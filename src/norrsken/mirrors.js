import * as THREE from 'three';
import { HOUSE } from './skin.js';

/** What the mirrors show: a soft picture of their room, taken by tools/norrsken/mirrors.mjs from the baked house into mirrors.webp, one column a picture, by day above, at night below. side: the way the glass faces along x; eye: [how far before the glass, y, z] whoever the picture was taken for stood; deep: how far before the glass the picture lies as a sheet; z, y: from where to where the sheet reaches; room: [z0, y0, z1, y1], where its floor, ceiling and side walls are; x: a glass that shows it. */
export const PICTURES = {
  gym: { level: 0, x: 54.469, side: -1, eye: [6.5, 1.62, 6.9], deep: 7, z: [-4, 15.4], y: [-1.05, 4.75], room: [0.16, 0, 11.8, 3.53] },
  basins: { level: -1, x: 27.43, side: 1, eye: [2.2, -2.68, 20.6], deep: 4.4, z: [12.6, 31], y: [-6, 1], room: [16.75, -4.3, 25.4, -1] },
};
/** The brightest light the picture can hold; it is stored as a square root. */
export const BRIGHT = 4;
/** What makes the glass a little misted: this share of what one sees is a pale grey, in linear light, and the picture itself is soft by so many metres where the sheet lies. */
export const MIST = { share: 0.1, color: [0.34, 0.325, 0.3], soft: 0.045 };

const names = Object.keys(PICTURES),
  number = v => v.toFixed(3),
  vec = L => `vec${L.length}(${L.map(number).join(', ')})`,
  skins = {};
/** The material of all glasses that show one picture. A ray that the glass throws back goes on to the floor, the ceiling, a side wall or the sheet, whichever comes first, and that place is looked up as the eye of the picture saw it. */
function skin(name, picture) {
  const { side, eye, deep, z, y, room } = PICTURES[name],
    m = new THREE.ShaderMaterial({
      name: 'house mirror',
      uniforms: { uEye: HOUSE.uEye, uDay: HOUSE.uDay, tMirror: { value: picture } },
      vertexShader: 'varying vec3 at; void main() { at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 at; uniform vec3 uEye, uDay; uniform sampler2D tMirror;
        void main() {
          vec3 r = normalize(at - uEye); r.x = ${number(side)} * max(abs(r.x), .03);
          vec2 wall = mix(${vec(room.slice(0, 2))}, ${vec(room.slice(2))}, step(0., r.zy)), way = (wall - at.zy) / (sign(r.zy) * max(abs(r.zy), 1e-4));
          float t = max(0., min(${number(deep)} / abs(r.x), min(way.x, way.y))), far = abs(r.x) * t;
          vec2 eye = ${vec([eye[2], eye[1]])}, q = eye + (at.zy + r.zy * t - eye) * ${number(eye[0] + deep)} / (${number(eye[0])} + far);
          q = clamp((q - ${vec([z[0], y[0]])}) / ${vec([z[1] - z[0], y[1] - y[0]])}, .004, .996);
          q = vec2((q.x + ${number(names.indexOf(name))}) / ${number(names.length)}, (1. - q.y) * .5);
          vec3 day = texture2D(tMirror, q).rgb, night = texture2D(tMirror, q + vec2(0., .5)).rgb;
          gl_FragColor = vec4(mix(mix(night * night, day * day, clamp(uDay.y * .55, 0., 1.)) * ${number(BRIGHT)}, ${vec(MIST.color)}, ${number(MIST.share)}), 1.);
        }`,
    });
  m.landKind = 3;
  return m;
}

/** The glasses of one level, each a mesh of its own: named 'mirror ' and its name, its place in userData.mirror as info.marks.mirrors has it: { name, picture, x, side, z: [from, to], y: [from, to], round }. picture: mirrors.webp as a texture. */
export const glasses = (info, picture) =>
  (info.marks.mirrors || []).map(q => {
    const [w, h] = [q.z[1] - q.z[0], q.y[1] - q.y[0]].map(v => v / 2),
      r = q.round || 0,
      shape = new THREE.Shape();
    shape.moveTo(-w + r, -h).lineTo(w - r, -h);
    if (r) shape.absarc(w - r, -h + r, r, -Math.PI / 2, 0);
    shape.lineTo(w, h - r);
    if (r) shape.absarc(w - r, h - r, r, 0, Math.PI / 2);
    shape.lineTo(-w + r, h);
    if (r) shape.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI);
    shape.lineTo(-w, -h + r);
    if (r) shape.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
    const g = new THREE.ShapeGeometry(shape, 8)
        .rotateY((q.side * Math.PI) / 2)
        .translate(q.x, (q.y[0] + q.y[1]) / 2, (q.z[0] + q.z[1]) / 2),
      m = new THREE.Mesh(g, (skins[q.picture] ??= skin(q.picture, picture)));
    m.name = `mirror ${q.name}`;
    m.userData.mirror = q;
    return m;
  });
