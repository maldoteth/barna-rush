import * as THREE from 'three';
import { H, cutGeometry } from '../land.js';
import { hash } from '../data.js';
import { box, cyl, rod, tube } from '../shapes.js';
import { animal } from './animals.js';
import { board, model, palm, sign, sides, stone } from './scenery.js';

const exhibits = [
  ['macaw', 'Guacamai blau', 'Blue-and-yellow macaw', 1458, 78, 13, 9, -.52, 4, .77, 'perch'],
  ['tortoise', 'Tortuga mediterrània', 'Hermann’s tortoise', 1489, 112, 11, 8, .54, 4, .13, 'scrub', .22],
  ['spiderMonkey', 'Mona aranya bruna', 'Brown spider monkey', 1506, 164, 17, 8, .29, 3, .72, 'climb', .56],
  ['lion', 'Lleó', 'Lion', 1607, 19, 25, 10, -.29, 2, 1.53, 'savanna'],
  ['elephant', 'Elefant africà', 'African savanna elephant', 1631, 75, 38, 22, -.09, 3, 3, 'savanna'],
  ['giraffe', 'Girafa', 'Rothschild’s giraffe', 1668, 12, 21, 11, .46, 3, 5, 'savanna'],
  ['gazelle', 'Gasela dorcas', 'Dorcas gazelle', 1699, -11, 18, 11, .13, 4, 1.65, 'savanna'],
  ['tortoise', 'Tortuga gegant', 'Galápagos giant tortoise', 1707, 118, 16, 11, -.54, 3, .74, 'scrub'],
  ['komodo', 'Dragó de Komodo', 'Komodo dragon', 1687, 166, 13, 7, -.42, 2, .54, 'scrub'],
  ['bear', 'Os bru', 'Brown bear', 1746, 80, 11, 8, -.6, 2, 1.54, 'forest'],
  ['warthog', 'Facoquer', 'Warthog', 1758, 26, 12, 8, -1.02, 3, .97, 'scrub'],
  ['penguin', 'Pingüí de Humboldt', 'Humboldt penguin', 1774, 59, 8, 6, 0, 7, .77, 'pool'],
  ['flamingo', 'Flamenc de Cuba', 'Caribbean flamingo', 1726, 30, 18, 6, -1.06, 9, 1.47, 'pool'],
  ['seaLion', 'Lleó marí', 'California sea lion', 1790, 27, 11, 9, -.38, 3, .99, 'pool'],
  ['redPanda', 'Panda vermell', 'Red panda', 1759, -1, 9, 8, 0, 2, .54, 'forest'],
  ['orangutan', 'Orangutan de Borneo', 'Bornean orangutan', 1723, -48, 15, 9, -.32, 3, 1.44, 'climb'],
  ['chimpanzee', 'Ximpanzé', 'Chimpanzee', 1780, -18, 12, 8, .52, 4, 1.15, 'climb'],
  ['gorilla', 'Goril·la de plana', 'Western lowland gorilla', 1799, 3, 11, 12, -.18, 3, 1.67, 'climb']
];

const dark = 0x254837, timber = 0x805939, tau = Math.PI * 2;
function gate(scene, streets) {
  const x = 1436, z = 75, yaw = -2.02, y = H(x, z);
  const parts = [box(14, .29, 3.9, dark, 0, 4.06, 0), box(14.1, .1, 4, 0xf3cb67, 0, 4.23, 0), box(8.7, 1.68, .25, dark, 0, 3.47, 1.76)];
  for (const s of sides) {
    parts.push(box(3, 3.86, 3, 0xc98b57, s * 5, 1.96, 0), box(2.5, 1.33, 3.11, 0x345650, s * 5, 1.88, 0), box(2.76, .12, 3.62, 0xf5dfaa, s * 5, 1.2, 0));
    for (let i = 0; i < 10; i++) parts.push(box(.075, .92, 3.09, 0x9c613c, s * (3.67 + .3 * i), .63, 0));
    for (const i of [1.32, 3.3]) parts.push(cyl(.12, .13, 4, dark, 8, s * i, 2, 1.4));
    for (const a of [-1.5, 1.5]) {
      const point = b => [x + s * b * Math.cos(yaw) + a * Math.sin(yaw), z - s * b * Math.sin(yaw) + a * Math.cos(yaw)];
      streets.wall(...point(3.5), ...point(6.5), true);
    }
  }
  const door = model(parts, x, y, z); door.rotation.y = yaw;
  door.add(sign('Zoo Barcelona', '', 8.6, 0, 3.48, 1.9, 0), sign('Sortida · Parc de la Ciutadella', '', 6.3, 0, 3.49, 1.61, Math.PI));
  scene.add(door);
  board(scene, 'Sabana  →', 'ELEFANTS   ·   LLEONS   ·   GIRAFES', 1449, 90, -1.65, 3.1);
  board(scene, '←  Sabana', 'LA DAMA   ·   DRAGONS  →', 1514, 151, -1.77, 3.1);
  board(scene, 'Sabana  →', 'LLEONS   ·   ELEFANTS', 1558, 53, -1.36, 3.1);
  board(scene, 'Grans primats  ↑', 'FLAMENCS   ·   PINGÜINS  →', 1711, 48, -1.68, 3.1);
  const fountain = [cyl(2.2, 2.45, .68, 0x988369, 18), cyl(.41, .83, 3.2, 0xbaac8f, 14, 0, 1.7, 0)];
  for (const h of [1.55, 3.1, 4.45]) {
    const r = 2.65 - h * .37;
    fountain.push(cyl(r, .43, .48, 0xc5ac86, 18, 0, h, 0), cyl(.17, .36, 1.63, 0x8c8169, 12, 0, h + .72, 0));
    for (let i = 0; i < 10; i++) fountain.push(cyl(.024, .053, 1.57, 0x98cbd2, 5, r * Math.cos(i * tau / 10), h - .55, r * Math.sin(i * tau / 10)));
  }
  scene.add(model(fountain, 1624, H(1624, 160), 160));
}

function acacia(x, y, z) {
  const parts = [rod([x, y - .3, z], [x + .4, y + 3.6, z], .32, timber, .18)];
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4, u = x + 2.5 * Math.sin(a), v = z + 2.5 * Math.cos(a), h = y + 4.9 + hash(i);
    parts.push(rod([x + .4, y + 3.45, z], [u, h, v], .157, timber, .055), stone(i % 2 ? 0x768139 : 0x667339, u, h, v, 3.06, .82, 2.47));
  }
  return parts;
}

function habitat(group, streets, ground, place) {
  const { point, rx, rz, type, kind, name, english } = place;
  const parts = [], pool = type === 'pool', savanna = type === 'savanna', tall = type === 'climb';
  const count = Math.ceil(2.3 * Math.max(rx, rz)), ring = [];
  const edge = (i, factor = 1) => point(Math.cos(i * tau / count) * rx * factor, Math.sin(i * tau / count) * rz * factor);
  for (let i = 0; i < count; i++) {
    const [x, z] = edge(i), [a, b] = edge(i + 1), y = H(x, z), h = H(a, b);
    streets.wall(x, z, a, b, true);
    parts.push(cyl(.069, .084, 1.32, timber, 7, x, y + .62, z));
    for (const k of [.48, 1.13]) parts.push(rod([x, y + k, z], [a, h + k, b], k === .48 ? .023 : .058, k === .48 ? dark : timber, undefined, 6));
    if (i % 3 === 1 || pool) {
      const [u, v] = edge(i, .94), r = pool ? 1.65 : .55 + hash(i, rx) * .75;
      parts.push(stone(pool || i % 2 ? 0x988571 : 0x637237, u, H(u, v) + .13, v, r, .45 * r, .86 * r));
    }
    if (i % 2 === 0) {
      const [u, v] = edge(i, .81);
      for (let j = 0; j < 11; j++) {
        const dx = Math.cos(j * 2.4), dz = Math.sin(j * 2.4), r = .3 + hash(i, j) * .57;
        parts.push(rod([u + dx * .12, H(u, v) + .08, v + dz * .12], [u + dx * r, H(u, v) + r, v + dz * r], .075, savanna ? j % 2 ? 0xc39c46 : 0xa39a3c : j % 2 ? 0x598434 : 0x395b2d, .004, 4));
      }
    }
    ring.push([x, z]);
  }
  if (savanna || pool || type === 'scrub') {
    const floor = new THREE.CircleGeometry(1, count), pos = floor.attributes.position;
    const [x, z] = point(0, 0), height = H(x, z);
    for (let i = 0; i < pos.count; i++) {
      const [u, v] = i ? ring[(count + 1 - i) % count] : [x, z];
      pos.setXYZ(i, u, pool ? height + .28 : .16, v);
    }
    floor.computeVertexNormals();
    const surface = new THREE.Mesh(pool ? floor : cutGeometry(floor), pool ? ground.pond : ground.mats[3]);
    surface.receiveShadow = true;
    group.add(surface);
  }
  for (let i = -3; i <= 3; i++) {
    const [x, z] = point(rx * i * .193, -rz * (.71 - i * i * .011)), r = .73 + hash(i, rz);
    parts.push(stone(i % 2 ? 0x88725d : 0xa28e73, x, H(x, z) + .48, z, 1.44 * r, r, 1.17 * r));
  }
  const [x, z] = point(-rx * .61, -rz * .38);
  if (savanna) parts.push(...acacia(x, H(x, z), z));
  else if (!pool) parts.push(...palm(x, H(x, z), z, 4.5));
  if (tall || type === 'perch') {
    const height = tall ? 4.8 : 1.65;
    for (const s of sides) {
      const [u, v] = point(s * rx * .52, 0);
      parts.push(cyl(.13, .18, height + .45, timber, 8, u, H(u, v) + height / 2, v));
      if (tall) parts.push(box(2.55, .19, 2.25, timber, u, H(u, v) + 2.74, v));
    }
    const rope = [-1, 0, 1].map(s => { const [u, v] = point(s * rx * .52, 0); return [u, H(u, v) + height - (!s && tall ? 1.5 : 0), v]; });
    parts.push(tube(rope, tall ? .047 : .067, timber, 12, 6));
  }
  group.add(model(parts));
  for (const s of sides) {
    const [u, v] = point(-rx * .28 * s, rz * s * .967);
    board(group, name, english.toUpperCase(), u, v, -place.angle + (s < 0 ? Math.PI : 0));
  }
}

function exhibit(data, streets, ground) {
  const [kind, name, english, x, z, rx, rz, angle, count, height, type, size = 1] = data;
  const c = Math.cos(angle), s = Math.sin(angle), group = new THREE.Group();
  const point = (u, v) => [x + u * c - v * s, z + u * s + v * c];
  const place = { x, z, rx, rz, name, english, height, type, kind, point, group, angle };
  habitat(group, streets, ground, place);
  const herd = Array.from({ length: count }, (_, i) => {
    const a = animal(kind === 'lion' && i ? 'lioness' : kind, size * (i && i === count - 1 ? .74 : 1));
    group.add(a.root); return a;
  });
  place.distance = (u, v) => {
    const a = (u - x) * c + (v - z) * s, b = (v - z) * c - (u - x) * s;
    const fraction = Math.hypot(a / rx, b / rz);
    return fraction < 1 ? 0 : Math.hypot(a, b) * (1 - 1 / fraction);
  };
  place.update = t => {
    herd.forEach(({ root, animate }, i) => {
      const u = (i - (count - 1) / 2) / count, phase = i * 4.06 + x;
      const still = type === 'perch' || kind === 'seaLion', speed = kind === 'tortoise' ? .044 : .19;
      const cycle = t * speed + phase, a = cycle + .94 * Math.sin(cycle), move = still ? 0 : .5 + .5 * Math.cos(cycle);
      const dx = Math.min(rx * .16, rx * .49 / count), dz = Math.min(rz * .19, dx * 1.5);
      const [px, pz] = point(u * rx * (still ? .97 : 1.35) + (still ? 0 : dx * Math.cos(a)), still ? 0 : rz * .14 + dz * Math.sin(a));
      const floor = type === 'pool' ? H(x, z) + (kind === 'flamingo' ? .16 : kind === 'seaLion' ? .12 : .257) : H(px, pz) + (type === 'perch' ? 1.7 : .15);
      root.position.set(px, floor, pz);
      root.rotation.y = -angle + (still ? Math.sin(phase) * .7 : Math.atan2(-dx * Math.sin(a), dz * Math.cos(a)));
      animate(phase + t * (kind === 'tortoise' ? .37 : 1), move);
    });
  };
  place.subject = () => herd[Math.floor((count - 1) / 2)].root.position;
  return place;
}

export class Zoo {
  constructor(scene, streets, ground) {
    this.group = new THREE.Group(); scene.add(this.group); gate(this.group, streets);
    this.streets = streets; this.ground = ground; this.habitats = [];
  }
  update(x, z, t) {
    if (this.habitats.length < exhibits.length) {
      const place = exhibit(exhibits[this.habitats.length], this.streets, this.ground);
      this.group.add(place.group); this.habitats.push(place);
    }
    for (const h of this.habitats) {
      h.group.visible = Math.hypot(h.x - x, h.z - z) < 130 + h.rx;
      if (h.group.visible) h.update(t);
    }
  }
  near({ x, z }) {
    let best = null, distance = 6;
    for (const h of this.habitats) {
      const d = h.distance(x, z);
      if (d < distance) { best = h; distance = d; }
    }
    return best;
  }
}
