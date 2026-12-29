import * as THREE from 'three';
import { Bag, hash } from '../../tools/norrsken/kit.mjs';
import { numberOf } from './finishes.js';

export const PANEL = { display: -2, keys: -3, welcome: -4 };
const { display, keys, welcome } = PANEL;
const sheet = [[0, 1], [1, 1], [1, 0], [0, 0]];

function panel(b, kind, a, c, d, e) {
  b.quad(a, c, d, e, kind === keys ? 'black' : 'glow', { uv: sheet });
  for (let i = b.count - 4; i < b.count; i++) b.l[i * 3] = kind;
}

function keyboard(b, x, y, z, w, d) {
  const a = x - w / 2, c = x + w / 2, front = z + d / 2, back = z - d / 2;
  b.box(a, y - .003, back, c, y, front, 'black');
  panel(b, keys, [a, y + .001, front], [c, y + .001, front], [c, y + .001, back], [a, y + .001, back]);
}

function laptop(b) {
  const alloy = { color: '#b3b6b9' };
  b.block(0, 0, .018, .321, .012, .229, 'steel', alloy);
  b.block(0, .012, .085, .111, .0006, .072, 'dark', { color: '#777d82' });
  b.block(0, .0126, .085, .108, .0006, .069, 'steel', alloy);
  keyboard(b, 0, .014, -.019, .284, .112);
  b.rod([-.145, .013, -.09], [.145, .013, -.09], .006, 'black');
  const tilt = new THREE.Matrix4().makeRotationX(-.32).setPosition(0, .013, -.09);
  b.by(tilt, q => {
    q.block(0, 0, -.003, .32, .195, .006, 'steel', alloy);
    q.block(0, 0, 0, .319, .194, .001, 'gloss');
    panel(q, display, [-.153, .013, .0016], [.153, .013, .0016], [.153, .185, .0016], [-.153, .185, .0016]);
    q.block(0, .094, -.0064, .024, .012, .0005, 'steel');
  });
}

function monitor(b) {
  b.disc(0, .012, -.133, .107, .012, 'black');
  b.block(0, .012, -.153, .053, .322, .036, 'black');
  b.block(0, .154, -.11, .595, .346, .035, 'black');
  b.block(0, .214, -.136, .364, .208, .018, 'black');
  panel(b, display, [-.29, .17, -.091], [.29, .17, -.091], [.29, .493, -.091], [-.29, .493, -.091]);
  b.block(0, .158, -.092, .035, .004, .002, 'steel');
  b.block(-.036, 0, .205, .365, .012, .134, 'steel');
  keyboard(b, -.036, .015, .205, .355, .124);
  b.block(.241, 0, .194, .151, .003, .18, 'fabric', { color: '#394951' });
  b.cushion(.245, .003, .196, .06, .033, .101, 'white', { r: .016, fine: 3 });
  b.block(.245, .032, .174, .006, .005, .02, 'black');
  b.pipe([[-.14, .21, -.14], [-.14, .106, -.173], [-.105, .02, -.2], [-.05, .005, -.26], [.098, .005, -.28]], .003, 'rubber', { sides: 4 });
}

function notebook(b) {
  b.block(0, 0, 0, .154, .019, .21, 'leather', { color: '#b55332' });
  b.block(.002, .003, 0, .153, .013, .206, 'white');
  b.block(.056, .019, 0, .007, .001, .21, 'fabric', { color: '#662d1a' });
  b.block(0, .019, -.048, .058, .0005, .006, 'brass');
  b.rod([-.099, .005, -.084], [-.092, .005, .066], .005, 'wood', { color: '#e2a235' });
  b.rod([-.092, .005, .066], [-.091, .005, .082], .005, 'wood', { color: '#f5daa6', r2: .0006 });
}

function flask(b) {
  b.lathe([[.033, 0], [.039, .01], [.039, .174], [.037, .182], [.023, .199], [.023, .21]], 'gloss', { color: '#296069', sides: 12 });
  b.disc(0, .235, 0, .026, .03, 'steel', { sides: 12 });
  b.disc(0, .2356, 0, .023, .001, 'wood', { sides: 12 });
}

function succulent(b) {
  b.lathe([[.046, 0], [.061, .082], [.062, .096], [.054, .096], [.054, .086]], 'ceramic', { sides: 12, color: '#c28e66' });
  b.disc(0, .089, 0, .055, .004, 'bark', { sides: 12 });
  for (let i = 0; i < 13; i++) {
    const a = 2.4 * i;
    b.leaf([0, .086, 0], [Math.sin(a), .55 + i * .2, Math.cos(a)], .118 + .055 * hash(i, 2), .046, .6, i % 2 ? '#74904f' : '#46734e');
  }
}

/** The same attributes and scale as the house. Negative map indices select a panel instead of baked light. */
export function stations(head) {
  const objects = {};
  for (const [name, build] of Object.entries({ laptop, monitor, notebook, flask, succulent })) {
    const b = new Bag(), g = new THREE.BufferGeometry(), place = [], face = [];
    build(b);
    for (let i = 0; i < b.count; i++) {
      const p = i * 3;
      for (let j = p; j < p + 3; j++) place.push((b.p[j] - head.low) / (65535 * head.step));
      place.push(b.l[p] === -1 ? 0 : b.l[p]);
      face.push(b.n[p], b.n[p + 1], b.n[p + 2], b.f[i]);
    }
    g.setAttribute('place', new THREE.Float32BufferAttribute(place, 4));
    g.setAttribute('face', new THREE.Float32BufferAttribute(face, 4));
    g.setAttribute('tint', new THREE.Uint8BufferAttribute(b.c, 3, true));
    g.setAttribute('pattern', new THREE.Float32BufferAttribute(b.u.map(v => v / head.unit), 2));
    g.setAttribute('spot', new THREE.Float32BufferAttribute(b.u, 2));
    g.setIndex(b.i);
    objects[name] = g;
  }
  return objects;
}

/** Find the unlit, blue meeting-room panels in the baked walls. Their four corners run counterclockwise from bottom left. */
function meetingScreens({ place, face, tint, spot }) {
  const glow = numberOf('glow');
  for (let i = 0; i < face.count; i++) {
    if (face.getW(i) !== glow || tint.array[i * 4] !== 44 || tint.array[i * 4 + 1] !== 61 || tint.array[i * 4 + 2] !== 74) continue;
    sheet.forEach(([u, v], j) => {
      place.setW(i + j, welcome);
      spot.setXY(i + j, u, v);
    });
    i += 3;
  }
}

export function office(level, geometry) {
  const t = level.things;
  if (!t.desk) return t;
  meetingScreens(geometry.attributes);
  const laptop = t.laptop.map(([x, y, z, yaw, ...scale]) => [x - Math.sin(yaw) * .14, y, z + Math.cos(yaw) * .14, yaw, ...scale]);
  const things = { ...t, laptop, notebook: [], flask: [], succulent: [] };
  let seed = level.id * 1501;
  for (const [x, y, z, yaw] of t.desk) {
    for (const side of [-1, 1]) {
      seed++;
      const angle = yaw + (side < 0 ? Math.PI : 0), c = Math.cos(angle), s = Math.sin(angle);
      function add(name, dx, dz, turn = 0) {
        things[name].push([x + c * dx - s * dz, y + .738, z + s * dx + c * dz, angle + turn, 1, 1, 1]);
      }
      if (hash(seed, 8) < .44) add('notebook', -.377, .467, .4 * hash(seed, 7) - .2);
      const kind = hash(seed, 6);
      if (kind < .41) add(kind < .16 ? 'succulent' : 'flask', -.392, .15);
    }
  }
  for (const [x, y, z, yaw] of t.meettable ?? []) {
    things.flask.push([x + .28 * Math.cos(yaw), y + .746, z + .28 * Math.sin(yaw), yaw, 1, 1, 1]);
    things.notebook.push([x - .32 * Math.sin(yaw), y + .746, z + .32 * Math.cos(yaw), yaw + .14, 1, 1, 1]);
  }
  return things;
}
