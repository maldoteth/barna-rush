import { THREE, materials, merge, paint, cyl, rod, box, skin, shade, hash } from '../../kit.js';
import { aloof } from '../../land.js';

const finishes = new Map();
function marineFinish(slot) {
  if (!finishes.has(slot)) {
    const base = materials()[slot], material = base.clone();
    material.onBeforeCompile = base.onBeforeCompile;
    material.customProgramCacheKey = () => base.customProgramCacheKey();
    finishes.set(slot, aloof(material));
  }
  return finishes.get(slot);
}

export const white = 0xeaeae3, steel = 0x9ca6a6, ink = 0x212c32, glass = 0x294757, teak = 0xb38963, lamp = 0xffd695;
export const sides = [-1, 1];

export function yard(meta, far) {
  const { length: l, beam: b, deck: d, height: h, draught } = meta.hull;
  const group = new THREE.Group(), parts = new Map(), batches = new Map();
  group.name = meta.id;
  function add(shape, slot = 'paint') {
    if (!parts.has(slot)) parts.set(slot, []);
    parts.get(slot).push(shape);
  }
  function block(w, height, depth, color, x, y, z, slot, rx = 0, ry = 0, rz = 0) {
    add(box(w, height, depth, color, x, y, z, rx, ry, rz), slot);
  }
  function post(r, height, color, x, y, z, top = r, slot) {
    add(cyl(top, r, height, color, far ? 6 : 12, x, y, z), slot);
  }
  function bar(a, end, r, color, r2 = r) {
    add(rod(a, end, r, color, r2, far ? 4 : 6));
  }
  function dome(w, height, depth, color, x, y, z) {
    add(paint(new THREE.SphereGeometry(1, far ? 8 : 16, far ? 4 : 9).scale(w / 2, height / 2, depth / 2), color, x, y, z));
  }
  function instance(shape, slot, w, height, depth, color, x, y, z, yaw = 0) {
    const key = `${shape}:${slot}`;
    if (!batches.has(key)) batches.set(key, { shape, slot, items: [] });
    const matrix = new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(w, height, depth)).setPosition(x, y, z);
    batches.get(key).items.push([matrix, color]);
  }
  function pane(side, width, height, color, x, y, z, slot = 'window') {
    instance('pane', slot, width, height, 1, color, side * x, y, z, side * Math.PI / 2);
  }
  function repeat(w, height, depth, color, x, y, z, yaw = 0) {
    instance('box', 'paint', w, height, depth, color, x, y, z, yaw);
  }
  function loft(levels, color, slot, round = .22) {
    const rings = levels.map(([y, w, depth, z, x = 0]) => {
      const a = w / 2, c = depth / 2, r = Math.min(a, c) * round;
      return [[-a + r, -c], [a - r, -c], [a, -c + r], [a, c - r], [a - r, c], [-a + r, c], [-a, c - r], [-a, -c + r]].map(([u, v]) => [x + u, y, z + v]);
    }).reverse();
    const centre = ([y, , , z, x = 0]) => Array(8).fill([x, y, z]);
    add(skin([centre(levels.at(-1)), ...rings, centre(levels[0])], color, { closeU: true, smooth: false }), slot);
  }
  function finish() {
    const tint = new THREE.Color();
    for (const [slot, shapes] of parts) group.add(new THREE.Mesh(merge(shapes), marineFinish(slot)));
    for (const { shape, slot, items } of batches.values()) {
      const geo = paint(shape === 'pane' ? new THREE.PlaneGeometry() : new THREE.BoxGeometry(), 0xffffff);
      const batch = new THREE.InstancedMesh(geo, marineFinish(slot), items.length);
      items.forEach(([matrix, color], i) => {
        batch.setMatrixAt(i, matrix);
        batch.setColorAt(i, tint.set(color));
      });
      group.add(batch);
    }
    for (const mesh of group.children) if (mesh.isMesh) {
      mesh.castShadow = !mesh.material.userData.noShadow;
      mesh.receiveShadow = true;
    }
    return group;
  }
  return { id: meta.id, use: meta.use, l, b, d, h, draught, far, group, add, block, post, bar, dome, pane, repeat, loft, finish };
}

function fittings(s, waist, rail, raised) {
  const { use, b, d, l, dome, bar, repeat, block, post, pane } = s;
  const k = Math.min(1, b / 22), light = use === 'cruise', half = b / 2;
  const [, y0, z0] = raised[4];
  const transom = (raised.length - 1) * 1.5 + 1;
  const slope = (rail[transom][2] - waist[transom][2]) / (rail[transom][1] - waist[transom][1]);
  post(.16 * k, 4.5 * k, white, 0, y0 + 2.2 * k, z0, .08 * k);
  block(2.4 * k, .16 * k, .18 * k, steel, 0, y0 + 3.4 * k, z0);
  post(.2 * k, .38 * k, lamp, 0, y0 + 4.45 * k, z0, .15 * k, 'glow');
  for (const side of sides) {
    const [u, y, z] = rail[5].map((p, i) => p * .55 + waist[5][i] * .45), x = side * u;
    dome(2.2 * k, 2.68 * k, 2.45 * k, light ? 0x75797a : 0x4c4840, x, y, z);
    dome(1.86 * k, 2 * k, 2.04 * k, ink, x + side * .34 * k, y + .06, z - .24);
    const foot = [x + side * .81 * k, y - 1.12 * k, z - 1.07 * k];
    bar(foot, [x + side * 1.28 * k, y + .51 * k, z - .87 * k], .21 * k, steel);
    for (const a of sides) bar(foot, [foot[0] + side * a * .88 * k, y - .5 * k, foot[2] + a * 1.24 * k], .28 * k, steel, .16 * k);
    for (let i = 3; i < raised.length - 1; i++) {
      const [x, y, z] = raised[i], [u, v, w] = raised[i + 1];
      bar([side * x, y + .83, z], [side * u, v + .83, w], .066, white);
      repeat(.095, .88, .095, white, side * x, y + .42, z);
    }
    const edge = side * (half + .034);
    for (let i = 0; i < 13; i++) {
      const z = l * (-.277 + .053 * i), depth = (1 + hash(i, l) * 2.7) * k;
      pane(side, 1.16 * k, .34 * k, ink, half + .037, d - .69 * k, z, 'glass');
      if (!light) for (let j = 0; j < 4; j++) repeat(.039, depth * (.6 + hash(j, i)), .09 + .24 * hash(i, j), j === 0 ? 0x764632 : 0x5c4238, edge, d - depth * .49 - .75, z + j * .21);
    }
    if (!light && use !== 'ferry') {
      for (let z = -l * .284; z < l * .37; z += 4) repeat(.11, 1.17, .11, steel, side * (half - .28), d + .58, z);
      for (const h of [.57, 1.13]) repeat(.13, .11, .667 * l, steel, side * (half - .28), d + h, .042 * l);
    }
    if (use === 'container' || light) for (let j = 0; j < 6; j++) {
      const width = Math.min(2.1, b / 25), y = d * .69;
      const z = waist[transom][2] + (y - waist[transom][1]) * slope;
      block(width, width * 1.37, .18, ink, side * b * (.05 + .061 * j), y, z + .03, 'paint', Math.atan(slope));
    }
  }
}

export function hull(s, meta, paintColor) {
  const { l, b, d, draught, far, use, id, add, post, dome, block, repeat } = s;
  const launch = l < 35, cruise = use === 'cruise', bulky = !cruise && use !== 'ferry';
  const axe = id === 'msc-world-europa', blunt = id === 'costa-toscana' || use === 'car';
  const bow = launch ? .33 : bulky ? .18 : .205, rake = axe ? 0 : blunt ? .009 : .037;
  const stern = launch ? .15 : .12, half = b / 2;
  const n = far ? 6 : 18, draft = Math.min(draught, d);
  function ring(y, inset, radius, depth, sheer = 0) {
    const row = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const width = Math.sin(t * Math.PI / 2) * (1 - inset * u * u);
      row.push([half * radius * width, y + sheer * u ** 2, l * (-.5 + bow * t + depth * u ** 2)]);
    }
    for (let i = 0; i <= n / 2; i++) {
      const t = 2 * i / n;
      row.push([half * radius * (1 - (.13 + .65 * inset) * t ** 3), y, l * (.5 - stern * (1 - t) - inset * .055 * t)]);
    }
    return row.concat(row.slice(1).reverse().map(([x, h, z]) => [-x, h, z]));
  }
  const keel = ring(-draught, .94, .64, .09), bilge = ring(-draught * .68, .69, .97, .06);
  const boot = ring(-.18 * draft, .46, .998, rake * 1.1), line = ring(.04 * draft, .39, 1, rake);
  const stripe = ring(.085 * draft, .38, 1, rake * .95);
  const sheer = launch ? d * .28 : cruise ? 1.5 : 1.65;
  const rim = ring(d, 0, 1, axe ? .018 : 0, sheer), rail = ring(d - .16, 0, 1, axe ? .018 : 0, sheer);
  const cap = y => Array(rim.length).fill([0, y, 0]);
  const shell = (rows, color) => skin(rows, color, { closeU: true });
  add(shell([boot, bilge, keel, cap(-draught)], 0x813a31));
  add(shell([line, boot], 0x492f2d));
  add(shell([stripe, line], cruise ? 0x203c5a : 0xa4553c));
  const waist = ring(.49 * d, .21, 1, axe ? .004 : rake * .58, sheer * .42);
  add(shade(shell([rail, waist, stripe], paintColor), (x, y, z, c) => c.multiplyScalar(.69 + .31 * Math.min(y / d, 1) - .035 * Math.cos(z * .45))));
  add(shell([rim, rail], launch ? ink : white));
  add(shell([cap(d), rim], cruise ? teak : 0x566967), 'matte');
  if (!launch && !axe) dome(b * .21, draught * .6, l * .107, 0x974737, 0, -draught * .6, -l * .445);
  if (!launch) {
    const upper = cruise ? Math.min(6.8, d * .56) : use === 'ferry' ? 4.7 : use === 'car' ? 7 : .97;
    const outline = rim.slice(0, n + 1), raised = outline.map(([x, y, z], i) => {
      const rise = upper * Math.min(1, (n - i) / (n * .4));
      return [x, y + rise, z + (axe ? .46 : 0) * rise * (1 - i / n)];
    });
    const deck = raised.map(([, y, z]) => [0, y, z]);
    for (const side of sides) {
      const a = raised.map(([x, y, z]) => [side * x, y, z]), c = outline.map(([x, y, z]) => [side * x, y, z]);
      add(skin(side === 1 ? [a, c] : [c, a], paintColor));
      add(skin(side === 1 ? [deck, a] : [a, deck], cruise ? white : 0x637370));
    }
    if (!far) fittings(s, waist, rail, raised);
  }
  if (far) return;
  const k = Math.min(1, b / 20);
  for (const [x, y, z] of meta.hull.cleats) {
    block(1.1 * k, .14 * k, 2 * k, ink, x, y + .07 * k, z);
    for (const side of sides) {
      post(.26 * k, .72 * k, ink, x, y + .4 * k, z + side * .48 * k);
      post(.32 * k, .11 * k, 0xd7b569, x, y + .8 * k, z + side * .48 * k);
    }
  }
  for (const side of sides) {
    const x = side * (half + .015);
    for (let i = 0; i < 10; i++) repeat(.045, .052 * k, (i % 5 ? .32 : .57) * k, white, x, (.25 + i * .22) * k, -.215 * l);
    for (const z of [-.21, 0, .28]) {
      block(.07, .08 * k, 1.2 * k, white, x, 1.32 * k, z * l);
      add(cyl(.32 * k, .32 * k, .08, white, 12, x, 1.32 * k, z * l, 0, 0, Math.PI / 2));
      add(cyl(.26 * k, .26 * k, .1, paintColor, 12, x, 1.32 * k, z * l, 0, 0, Math.PI / 2));
    }
  }
}
