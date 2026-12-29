import * as THREE from 'three';
import { rod, tube } from '../shapes.js';
import { model, oval, sides } from './scenery.js';

const ink = 0x211d1a, ivory = 0xffeac4, ochre = 0xe7ac56, chestnut = 0x81451f;
const dot = (c, x, y, z, r) => oval(c, x, y, z, r, r, r);

function face(parts, w, y, z, size) {
  for (const s of sides) parts.push(dot(ink, s * w, y, z, size), dot(0xfffaf0, s * w, y + size * .4, z + size * .85, size * .24));
}

function elephant(body, head, legs) {
  const grey = 0x91857c, shadow = 0x756960;
  body.push(oval(grey, 0, 1.77, 0, 1.01, 1.16, 1.75), tube([[0, 2.1, -1.57], [0, 1.35, -1.85], [.16, .6, -1.84]], .045, shadow), oval(ink, .16, .58, -1.84, .07, .16, .07));
  head.position.set(0, 2.12, 1.34);
  head.parts.push(oval(grey, 0, 0, .19, .76, .9, .8), oval(grey, 0, -.38, .79, .37, .52, .35));
  const trunk = [[0, -.29, .88, .29], [0, -.82, 1, .2], [.09, -1.36, 1.13, .14], [.24, -1.68, 1.41, .105], [.31, -1.56, 1.65, .08]];
  for (let i = 1; i < trunk.length; i++) {
    const a = trunk[i - 1], b = trunk[i];
    head.parts.push(rod(a.slice(0, 3), b.slice(0, 3), a[3], grey, b[3], 12), dot(grey, b[0], b[1], b[2], b[3]));
  }
  face(head.parts, .49, -.09, .78, .061);
  for (const s of sides) {
    head.parts.push(oval(shadow, s * .94, .02, 0, .75, .95, .19, .09, s * .44, -s * .31), oval(grey, s * .93, .12, .05, .73, .89, .2, .09, s * .44, -s * .31),
      rod([s * .35, -.54, .69], [s * .44, -.87, 1.25], .095, ivory, .055), rod([s * .44, -.87, 1.25], [s * .51, -.86, 1.55], .055, ivory, .005));
    for (const end of sides) legs(s, end, .59, 1.64, 1, [rod([0, 0, 0], [0, -1.47, 0], .38, grey, .28), oval(grey, 0, -1.43, .04, .33, .24, .38), ...[-1, 0, 1].map(i => oval(0xbdaa95, i * .14, -1.54, .34 - Math.abs(i) * .03, .078, .077, .05))]);
  }
}

function ungulate(body, head, legs, kind) {
  const tall = kind === 'giraffe', c = tall ? 0xedbc70 : 0xe3aa64, h = tall ? 2.4 : 1, l = tall ? 1 : .53;
  body.push(oval(c, 0, h, 0, l * .55, l * .65, l * 1.27, -.12), tube([[0, h, -1.23 * l], [0, h - .6 * l, -1.39 * l], [.1, h - 1.27 * l, -1.42 * l]], .035, c), oval(ink, .1, h - 1.27 * l, -1.42 * l, .064, .2, .07));
  head.position.set(0, h + .14, l * .71);
  const top = tall ? 2.02 : .47, tip = tall ? .8 : .24, p = head.parts;
  p.push(rod([0, 0, 0], [0, top, tip], .39 * l, c, .18 * l, 12), oval(c, 0, top, tip + .18 * l, .25 * l, .32 * l, .44 * l, .24), oval(c, 0, top - .13 * l, tip + .55 * l, .2 * l, .18 * l, .3 * l, .27), oval(0x916343, 0, top - .18 * l, tip + .74 * l, .19 * l, .14 * l, .135 * l));
  face(p, .216 * l, top + .052 * l, tip + .37 * l, .052 * l);
  for (const s of sides) {
    p.push(oval(c, s * .3 * l, top + .19 * l, tip, .21 * l, .09 * l, .095 * l, 0, 0, s * .41), rod([s * .11 * l, top + .24 * l, tip + .12 * l], [s * .14 * l, top + (tall ? .48 : .45), tip - .06], .06 * l, tall ? chestnut : ink, tall ? .04 : .005));
    if (tall) p.push(dot(chestnut, s * .14, top + .48, tip - .06, .066));
    for (const end of sides) {
      const length = h - .17 * l, knee = -.54 * length;
      legs(s, end, .33 * l, length, .76 * l, [oval(c, 0, 0, 0, .21 * l, .54 * l, .34 * l), rod([0, 0, 0], [0, knee, -.09], .18 * l, c, .073 * l), dot(c, 0, knee, -.09, .107 * l), rod([0, knee, -.09], [0, -length + .1 * l, 0], .073 * l, ivory, .057 * l), oval(ink, 0, -length + .07 * l, .024, .093 * l, .09 * l, .126 * l)]);
    }
    if (!tall) body.push(oval(ivory, s * .12, h - .13, 0, .14, .18, .54), oval(chestnut, s * .264, h - .055, 0, .035, .043, .48));
    else {
      for (let i = 0; i < 6; i++) for (let j = -1; j <= 1; j++) {
        const z = (i - 2.5) * .33 + .07 * (j % 2), y = j * .31;
        body.push(oval(chestnut, s * .55 * Math.sqrt(1 - (z / 1.27) ** 2 - (y / .65) ** 2), h + y + .12 * z, z, .054, .165, .16, i, s * z * .49, s * y * 1.44));
      }
      for (let i = 0; i < 7; i++) p.push(oval(chestnut, s * (.365 - i * .029), .17 + i * .268, .06 + i * .106, .052, .143, .16 - i * .008, .35));
    }
  }
  if (tall) p.push(rod([0, 0, -.38], [0, 2, .62], .113, chestnut, .05));
}

function mammal(body, head, legs, kind) {
  const lion = kind === 'lion' || kind === 'lioness', panda = kind === 'redPanda', bear = kind === 'bear', hog = kind === 'warthog';
  const c = lion ? 0xd49b53 : panda ? 0xbd4e20 : bear ? 0x684431 : 0x897262, h = bear ? .86 : .74;
  body.push(oval(c, 0, h, 0, bear ? .51 : .35, bear ? .59 : .38, .91));
  head.position.set(0, h + .14, .75);
  const p = head.parts;
  if (kind === 'lion') {
    p.push(oval(0x653517, 0, 0, .1, .51, .6, .39));
    for (let i = 0; i < 15; i++) p.push(oval(i % 2 ? chestnut : 0x70381a, .37 * Math.sin(i * 2.4), .42 * Math.cos(i * 2.4), .25, .143, .2, .16, 0, 0, -i * 2.4));
  }
  const d = hog ? .77 : .58;
  p.push(oval(c, 0, .04, .295, .294, .31, .315), oval(panda || lion ? ivory : 0xab8969, 0, -.06, d, .17, .14, hog ? .34 : .145), oval(ink, 0, -.012, d + (hog ? .28 : .13), .093, .058, .047));
  for (const s of sides) {
    p.push(oval(panda ? ivory : c, s * .224, .28, .23, .097, .12, .075, 0, 0, -s * .4));
    if (panda) p.push(oval(ivory, s * .157, .14, .52, .104, .118, .046), oval(ink, s * .14, .04, .559, .078, .088, .037));
    if (hog) p.push(rod([s * .12, -.15, .81], [s * .28, .06, .91], .052, ivory, .007));
    for (const end of sides) {
      const fur = panda ? ink : c, r = bear ? .17 : hog ? .085 : .113;
      legs(s, end, bear ? .31 : .205, h, .55, [oval(fur, 0, -.12, 0, r * 1.29, .31, r * 1.6), rod([0, -.17, 0], [0, -h + .09, 0], r, fur, r * .79), oval(fur, 0, -h + .07, .044, r * 1.05, .09, r * 1.45)]);
    }
  }
  face(p, .14, .086, panda ? .6 : .557, .035);
  if (lion) body.push(tube([[0, h, -.8], [-.07, .26, -1.13], [.15, .16, -1.51], [.3, .36, -1.6]], .026, c), oval(chestnut, .3, .36, -1.6, .062, .12, .062));
  if (panda) for (let i = 0; i < 10; i++) body.push(oval(i % 2 ? chestnut : ochre, .1 * Math.sin(i), .71 - .046 * i, -.81 - i * .127, .155, .16, .13));
}

function primate(body, head, legs, kind) {
  const orange = kind === 'orangutan', gorilla = kind === 'gorilla', c = orange ? 0xb44f1f : gorilla ? 0x383535 : 0x282320;
  body.push(oval(c, 0, .78, 0, .45, .55, .482, .32), oval(c, 0, 1.06, .24, .59, .38, .39));
  if (kind === 'spiderMonkey') body.push(tube([[0, .66, -.35], [.2, .5, -.98], [.32, 1.07, -1.35], [.14, 1.34, -1.02], [0, 1.13, -1]], .061, c));
  if (gorilla) body.push(oval(0x817d76, 0, .87, -.22, .39, .418, .35));
  head.position.set(0, 1.22, .36);
  const p = head.parts;
  p.push(oval(c, 0, .11, .03, .294, .345, .275), oval(0x53463c, 0, .065, .23, .227, .244, .132), oval(0x392e2b, 0, -.033, .325, .166, .13, .103), oval(ink, 0, .064, .392, .096, .052, .046), oval(c, 0, .22, .289, .211, .062, .093));
  face(p, .093, .135, .348, .035);
  for (const s of sides) {
    p.push(oval(orange ? 0x674839 : c, s * .235, .09, .12, orange ? .167 : .082, orange ? .238 : .097, .1));
    for (const end of sides) {
      const arm = end > 0, h = arm ? 1.09 : .63;
      legs(s, end, arm ? .469 : .243, h, .27, [rod([0, 0, 0], [.05 * s, -.47 * h, -.059], arm ? .205 : .162, c, .143), oval(c, s * .032, -.49 * h, -.054, .157, .19, .17), rod([.05 * s, -.5 * h, -.065], [0, -h + .1, .18], .144, c, .103), oval(ink, 0, -h + .09, .18, .126, .12, .14)]);
    }
  }
}

function bird(body, head, legs, kind) {
  const pink = kind === 'flamingo', parrot = kind === 'macaw', blue = 0x1266a2, c = pink ? 0xff826e : parrot ? blue : 0x252931, h = pink ? .75 : .32;
  body.push(oval(c, 0, h, 0, .176, pink ? .178 : .3, pink ? .32 : .183, parrot ? .45 : 0));
  head.position.set(0, h, pink ? .222 : .026);
  const p = head.parts;
  if (pink) p.push(tube([[0, 0, 0], [0, .21, .134], [0, .43, .014], [0, .58, .087]], .043, 0xff9980, 12));
  else body.push(oval(parrot ? 0xffb524 : 0xfff9ec, 0, .31, .071, .153, .255, .157, parrot ? .42 : 0));
  const y = pink ? .58 : .3, z = pink ? .097 : .059;
  p.push(dot(c, 0, y, z, pink ? .094 : .137), oval(pink ? ivory : ink, 0, y - .025, z + .119, .051, .053, .101, .25), oval(ink, 0, y - .077, z + .185, .038, .061, .041, -.4));
  for (const s of sides) {
    if (!pink) p.push(oval(ivory, s * .095, y, z + .025, .04, .067, .099));
    body.push(oval(pink ? 0xf55c50 : c, s * .15, h, -.06, .058, pink ? .123 : .24, pink ? .227 : .104, parrot ? .67 : -.23));
    if (parrot) body.push(oval(blue, .047 * s, .152, -.222, .042, .34, .056, .9));
    legs(s, 1, .074, h, 0, [rod([0, 0, 0], [0, -h, 0], .016, pink ? 0xec6a58 : ochre), oval(ochre, 0, -h + .021, .04, .052, .02, .09)]);
  }
  face(p, pink ? .077 : .125, y + .015, z + .055, .019);
}

function reptile(body, head, legs, kind) {
  const shell = kind === 'tortoise', c = shell ? 0x746347 : 0x776e48, h = shell ? .27 : .22;
  body.push(oval(c, 0, h, 0, .369, shell ? .35 : .196, .6));
  if (shell) for (let i = 0; i < 8; i++) body.push(oval(0x514532, .22 * Math.sin(i * .785), .434, .36 * Math.cos(i * .785), .124, .085, .2, .54 * Math.cos(i * .785), i * .785));
  else body.push(rod([0, h, -.43], [.15, .099, -1.24], .179, c, .081), rod([.15, .099, -1.24], [.05, .03, -1.91], .082, c, .016));
  head.position.set(0, h, .45);
  head.parts.push(rod([0, 0, 0], [0, .15, .35], .135, c, .091), oval(c, 0, .151, .39, .123, .105, .202));
  face(head.parts, .098, .187, .467, .024);
  for (const s of sides) for (const end of sides) legs(s, end, .236, h, .33, [rod([0, 0, 0], [s * .18, -.07, 0], .109, c, .082), rod([s * .18, -.07, 0], [s * .19, -h, .08], .085, c, .058)]);
}

function seaLion(body, head) {
  const c = 0x604536;
  body.push(oval(c, 0, .235, 0, .302, .28, .772, -.14));
  head.position.set(0, .25, .462);
  head.parts.push(oval(c, 0, .24, .09, .195, .42, .206, .23), dot(c, 0, .636, .167, .179), oval(0x87674b, 0, .594, .31, .135, .093, .13), dot(ink, 0, .644, .419, .044));
  face(head.parts, .106, .689, .294, .028);
  for (const s of sides) body.push(oval(c, .31 * s, .071, .16, .112, .055, .362, 0, -s * .74), oval(c, .11 * s, .071, -.764, .093, .046, .252, 0, -s * .31));
}

const build = { elephant, giraffe: ungulate, gazelle: ungulate, gorilla: primate, spiderMonkey: primate, orangutan: primate, chimpanzee: primate, flamingo: bird, penguin: bird, macaw: bird, tortoise: reptile, komodo: reptile, seaLion };
const scales = { redPanda: .39, chimpanzee: .71, orangutan: .86, warthog: .81, macaw: .83, lioness: .88 };
const stock = new Map();
function figure(kind) {
  const group = new THREE.Group(), body = [], head = new THREE.Group(); head.parts = [];
  group.add(head);
  const legs = (s, end, x, y, z, parts) => {
    const leg = model(parts, s * x, y, end * z);
    leg.userData.stride = s * end; group.add(leg);
  };
  (build[kind] || mammal)(body, head, legs, kind);
  head.add(model(head.parts)); delete head.parts;
  group.add(model(body));
  return group;
}

export function animal(kind, scale) {
  if (!stock.has(kind)) stock.set(kind, figure(kind));
  const root = stock.get(kind).clone(); root.scale.setScalar((scales[kind] || 1) * scale);
  return { root, animate(t, walking) {
    const head = root.children[0];
    head.rotation.y = Math.sin(t * .93) * .34 + Math.sin(t * 2.1) * .068;
    head.rotation.x = .055 * Math.sin(t * 1.62) + .29 * Math.max(0, Math.sin(t * .57)) ** 4;
    const swing = Math.sin(t * 3.8) * walking * (kind === 'elephant' || kind === 'giraffe' ? .14 : .24);
    for (const leg of root.children) if (leg.userData.stride) leg.rotation.x = swing * leg.userData.stride;
  } };
}
