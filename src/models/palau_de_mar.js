import { yard, oblong, rect, arched, turner, floodlit } from './_port_kit.js';

const YAW = Math.atan2(0.5345, 0.845),
  LONG = 120.1,
  DEEP = 59,
  /** Depth of the range along the quay, which spans the lane between the two houses. */
  FRONT = 9.8,
  LANE = [55.4, 65.3],
  EAVES = 14.6,
  FLOORS = [
    [4.57, 1.65],
    [8.5, 1.7],
    [12.35, 1.65],
  ],
  COURSES = [7.0, 11.25],
  GABLE = (DEEP - FRONT) / 4,
  toMap = turner(YAW),
  mirror = x => LONG - x;
const WING = [3.7, 8.05, 12.4, 16.75, 21.1],
  STAIR = 27.35,
  HALL = [34, 38.2, 42.4, 46.6, 50.8],
  MIDDLE = [58, 62.1],
  ARCHES = [STAIR, ...HALL, ...MIDDLE, ...HALL.map(mirror), mirror(STAIR)],
  /** Strips of dressed stone that part the long front. */
  QUOINS = [0.45, 24.4, 30.1, 54.7, 65.4, 90, 95.7, LONG - 0.45];

export const meta = {
  id: 'palau_de_mar',
  name: 'Palau de Mar',
  about: 'The last of the old harbour’s warehouses, built from 1881; the museum of Catalan history now fills half of it.',
  kind: 'landmark',
  at: [41.38091893, 2.18486113],
  covers: [oblong(-3, -DEEP - 1, LONG + 1, 1).map(toMap)],
  solid: [
    oblong(0, -DEEP, LANE[0], -4.6).map(toMap),
    oblong(LANE[1], -DEEP, LONG, -4.6).map(toMap),
    oblong(0, -4.6, 24.6, 0).map(toMap),
    oblong(LONG - 24.6, -4.6, LONG, 0).map(toMap),
    ...[[8, 24], [28.5, 53], [66.5, 91], [95, 117]].map(([a, b]) => oblong(a, 8.6, b, 9.2).map(toMap)),
  ],
  hides: [
    [oblong(1, -DEEP + 1, LANE[0] - 1, -6).map(toMap), 14],
    [oblong(LANE[1] + 1, -DEEP + 1, LONG - 1, -6).map(toMap), 14],
  ],
};

export function build(k, detail) {
  const { THREE, box, cyl, prism, put, paint, card, spire, merge, hash } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add, flat, reveal, trim, bar, rail, parasol, table, planter } = Y,
    BRICK = 0xaa8c74,
    DARK = 0x93775f,
    STONE = 0xae9b80,
    TILE = 0x8d6450,
    IRON = 0x1d1f20,
    glows = { brick: [], stone: [] };
  const lay = (g, at, ry) => [g].flat(5).map(q => put(q, { at, rot: [0, ry, 0] }));
  const brick = (g, at = [0, 0, 0], ry = 0) => glows.brick.push(...lay(g, at, ry)),
    stone = (g, at = [0, 0, 0], ry = 0) => glows.stone.push(...lay(g, at, ry));

  /** Glass, frame, sill and head of one window in a wall that looks along +z. */
  const window_ = (x, y, w, h, { at, ry, blind = 0, door = false, bare = far }) => {
    const rise = w * 0.16,
      P = arched(x, y, w, h, rise, far ? 2 : 4);
    add('window', flat(P, blind || (door ? 0x20262a : 0x35424a), -0.32), at, ry);
    if (bare) return P;
    brick(trim(P, 0.2, 0.05, DARK), at, ry);
    stone(box(0.24, 0.36, 0.14, STONE, x, y + h + 0.16, 0.04), at, ry);
    if (!ry) stone([box(0.26, 0.3, 0.1, STONE, x - w / 2 - 0.1, y + h - rise - 0.06, 0.03), box(0.26, 0.3, 0.1, STONE, x + w / 2 + 0.1, y + h - rise - 0.06, 0.03)], at, ry);
    if (!door) stone(box(w + 0.36, 0.14, 0.3, STONE, x, y - 0.07, 0.03), at, ry);
    add('paint', [box(0.07, h, 0.07, IRON, x, y + h / 2, -0.28), box(w, 0.06, 0.06, IRON, x, y + h * 0.62, -0.28), box(0.06, h - rise, 0.07, IRON, x - w / 2 + 0.03, y + (h - rise) / 2, -0.28), box(0.06, h - rise, 0.07, IRON, x + w / 2 - 0.03, y + (h - rise) / 2, -0.28)], at, ry);
    return P;
  };
  /** A strip of long and short stones. */
  const quoin = (x, y0, y1, at, ry) => {
    if (far) return stone(box(0.72, y1 - y0, 0.1, STONE, x, (y0 + y1) / 2, 0.02), at, ry);
    const n = Math.round((y1 - y0) / 0.78),
      h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) stone(box(i % 2 ? 0.95 : 0.6, h - 0.02, 0.12, k.THREE.MathUtils.euclideanModulo(i, 3) ? STONE : 0xb9a888, x, y0 + (i + 0.5) * h, 0.02), at, ry);
  };
  /** A cornice from [x, y] to [x, y] on brackets. */
  const cornice = ([x0, y0], [x1, y1], at, ry, fine = true) => {
    const l = Math.hypot(x1 - x0, y1 - y0),
      a = Math.atan2(y1 - y0, x1 - x0),
      mid = [(x0 + x1) / 2, (y0 + y1) / 2, 0],
      g = [box(l + 0.1, 0.3, 0.62, STONE, 0, 0.45, 0.12), box(l, 0.16, 0.34, STONE, 0, 0.02, 0.05)];
    if (!far && fine) {
      const n = Math.round(l / 0.86);
      for (let i = 0; i < n; i++) g.push(box(0.28, 0.26, 0.42, 0xb7a687, ((i + 0.5) / n - 0.5) * l, 0.2, 0.12));
    } else g.push(box(l, 0.24, 0.24, 0x8e7f68, 0, 0.2, 0.04));
    stone(put(g, { at: mid, rot: [0, 0, a] }), at, ry);
  };
  /** The foot of the walls, with gaps where the doors are. */
  const plinth = (len, gaps, at, ry) => {
    let from = 0;
    for (const [a, b] of [...gaps, [len, len]]) {
      if (a - from > 0.1) stone(box(a - from, 0.95, 0.1, 0xada08a, (a + from) / 2, 0.475, 0.03), at, ry);
      from = b;
    }
  };

  {
    const holes = [],
      at = [0, 0, 0],
      W = (x, y, w, h, o = {}) => holes.push(window_(x, y, w, h, { at, ry: 0, ...o }));
    const half = (f, museum) => {
      for (const x of WING) {
        W(f(x), 0.02, 1.25, 2.95, { door: true });
        for (const [y, h] of FLOORS) W(f(x), y, 1.12, h);
      }
      for (const x of HALL) for (const [y, h] of FLOORS.slice(1)) W(f(x), y, 1.5, h, { blind: museum ? 0x6b3027 : 0 });
      W(f(STAIR), 7.6, 1.95, 3.05);
      W(f(STAIR), 11.55, 1.95, 2.45);
    };
    half(x => x, false);
    half(mirror, true);
    for (const x of MIDDLE) for (const s of [-0.68, 0.68]) for (const [y, h] of FLOORS.slice(1)) W(x + s, y, 0.95, h);
    const vaults = ARCHES.map(x => arched(x, 0.02, 3.1, 6, 1.55, far ? 5 : 14));
    brick(flat(rect(LONG / 2, 0, LONG, EAVES + 0.2), BRICK, 0, [...holes, ...vaults]));
    for (const h of holes) brick(reveal(h, 0.34, DARK, 0));
    for (const h of vaults) stone(reveal(h, 0.7, STONE, 0));
    vaults.forEach((h, i) => {
      const x = ARCHES[i];
      stone(trim([[x - 1.55, 4.45], [x + 1.55, 4.45], ...h.slice(2)], 0.42, 0.1, STONE));
      if (!far) stone(box(0.42, 0.72, 0.2, STONE, x, 6.22, 0.09));
      add('glow', cyl(0.2, 0.13, 0.42, 0xffca8c, 6, x, 4.5, -2.2));
      if (!far) add('paint', [cyl(0.03, 0.27, 0.2, IRON, 6, x, 4.82, -2.2), cyl(0.012, 0.012, 1.5, IRON, 4, x, 5.65, -2.2)]);
    });
    const piers = [];
    for (let x = 25.8, i = 0; i <= ARCHES.length; i++) {
      const left = i ? ARCHES[i - 1] + 1.55 : 24.6,
        right = i < ARCHES.length ? ARCHES[i] - 1.55 : LONG - 24.6;
      piers.push([left, right]);
      x = right;
    }
    for (const [a, b] of piers) {
      const w = b - a,
        x = (a + b) / 2;
      stone([box(w, 4.2, 0.1, STONE, x, 2.1, 0.02), box(w + 0.16, 0.14, 0.26, STONE, x, 4.42, 0.06), box(w + 0.08, 0.34, 0.2, 0xb9a888, x, 4.16, 0.05), box(w + 0.1, 0.4, 0.2, 0xb0a088, x, 0.2, 0.05)]);
      if (!far) for (let i = 0, n = Math.max(3, Math.round(w / 0.24)); i < n; i++) stone(box(0.1, 0.24, 0.06, STONE, a + ((i + 0.5) / n) * w, 4.16, 0.16));
    }
    for (const x of QUOINS) quoin(x, x > 24 && x < LONG - 24 ? 4.5 : 0.95, EAVES, at, 0);
    for (const y of COURSES) stone(box(LONG + 0.2, 0.3, 0.16, STONE, LONG / 2, y, 0.05));
    cornice([-0.2, EAVES], [LONG + 0.2, EAVES], at, 0);
    const doors = WING.map(x => [x - 0.63, x + 0.63]);
    plinth(24.6, doors, at, 0);
    plinth(24.6, WING.map(mirror).reverse().map(x => [x - 0.63 - (LONG - 24.6), x + 0.63 - (LONG - 24.6)]), [LONG - 24.6, 0, 0], 0);

    const inside = [24.6, LONG - 24.6],
      through = MIDDLE.map(x => arched(x, 0.02, 3.1, 6, 1.55, far ? 5 : 12));
    add('plain', flat(rect(LONG / 2, 0, inside[1] - inside[0], 6.6), 0x51443a, -4.6, through));
    add('brick', put(flat(rect(0, -4.7, inside[1] - inside[0], 4.7), 0x3a2b23), { at: [LONG / 2, 6.55, 0], rot: [Math.PI / 2, 0, 0] }));
    if (!far) {
      for (let x = inside[0] + 1.2; x < inside[1]; x += 1.4) add('timber', box(0.16, 0.24, 4.6, 0x6b5442, x, 6.42, -2.3));
      for (const x of ARCHES.filter(x => !MIDDLE.includes(x))) {
        add('window', flat(arched(x, 0.05, 1.9, 3.6, 0.6, 6), 0x1a2024, -4.55));
        stone(trim(arched(x, 0.05, 1.9, 3.6, 0.6, 6), 0.24, 0.06, 0x6f6456), [0, 0, -4.6]);
      }
    }
    stone(prism(oblong(inside[0], -FRONT, inside[1], 0), -0.1, 0.02, 0x9b9488));
    for (const [x, d] of [[24.6, 1], [LONG - 24.6, -1]]) stone(put(flat(rect(0, 0, 4.7, 6.6), 0x5a4c41), { at: [x, 0, -2.35], rot: [0, (d * Math.PI) / 2, 0] }));
  }

  /** The front of a house towards a side street: two windows at the quay, then four gables. foot: where it begins on the left, ry: how it is turned. */
  const flank = (foot, ry, quayFirst, fine) => {
    const X = u => (quayFirst ? u : DEEP - u),
      at = foot,
      holes = [],
      doors = [],
      W = (u, y, w, h, o = {}) => holes.push(window_(X(u), y, w, h, { at, ry, bare: !fine, ...o }));
    for (const u of [2.9, 7]) {
      W(u, 0.02, 1.15, 2.9, { door: true });
      doors.push(X(u));
      for (const [y, h] of FLOORS) W(u, y, 1.12, h);
    }
    for (let i = 0; i < 4; i++) {
      const mid = FRONT + (i + 0.5) * GABLE;
      for (const [d, w] of [[-3.9, 1.12], [0, 1.6], [3.9, 1.12]]) {
        W(mid + d, 0.02, w, d ? 2.9 : 3.3, { door: true });
        doors.push(X(mid + d));
        for (const [y, h] of FLOORS) W(mid + d, y - (d ? 0 : 0.3), w, d ? h : h + 0.55);
      }
      const eye = Array.from({ length: far ? 6 : 14 }, (_, j, n = far ? 6 : 14) => [X(mid) + Math.cos((j / n) * 2 * Math.PI) * 0.45, 15.95 + Math.sin((j / n) * 2 * Math.PI) * 0.45]);
      holes.push(eye);
      add('window', flat(eye, 0x2a3338, -0.3), at, ry);
      if (!far) stone(trim(eye, 0.2, 0.07, STONE, true), at, ry);
    }
    const top = [[X(0), EAVES + 0.2]];
    for (let i = 0; i < 4; i++) {
      top.push([X(FRONT + i * GABLE), EAVES + 0.2], [X(FRONT + (i + 0.5) * GABLE), EAVES + 3.2]);
      cornice([X(FRONT + i * GABLE), EAVES], [X(FRONT + (i + 0.5) * GABLE), EAVES + 3], at, ry, fine);
      cornice([X(FRONT + (i + 0.5) * GABLE), EAVES + 3], [X(FRONT + (i + 1) * GABLE), EAVES], at, ry, fine);
      quoin(X(FRONT + i * GABLE), 0.95, EAVES, at, ry);
    }
    top.push([X(DEEP), EAVES + 0.2]);
    cornice([X(0), EAVES], [X(FRONT), EAVES], at, ry, fine);
    const P = [[0, 0], [DEEP, 0], ...(quayFirst ? [...top].reverse() : top)];
    brick(flat(P, BRICK, 0, holes), at, ry);
    for (const h of holes) brick(reveal(h, 0.34, DARK, 0), at, ry);
    for (const u of [0.45, DEEP - 0.45]) quoin(X(u), 0.95, EAVES, at, ry);
    for (const y of COURSES) stone(box(DEEP + 0.1, 0.28, 0.16, STONE, DEEP / 2, y, 0.05), at, ry);
    plinth(DEEP, doors.sort((a, b) => a - b).map(x => [x - 0.75, x + 0.75]), at, ry);
    if (!far) for (let i = 0; i < 9; i++) Y.lantern(...lay3(at, ry, 5 + i * 6.1, 3.7), ry);
  };
  const lay3 = ([ax, ay, az], ry, x, y) => [ax + Math.cos(ry) * x, ay + y, az - Math.sin(ry) * x];
  const Q = Math.PI / 2;
  flank([0, 0, -DEEP], -Q, false, !far);
  flank([LONG, 0, 0], Q, true, !far);
  flank([LANE[0], 0, 0], Q, true, !far);
  flank([LANE[1], 0, -DEEP], -Q, false, !far);

  const back = (x0, x1) => {
    const at = [x1, 0, -DEEP],
      ry = Math.PI,
      l = x1 - x0,
      holes = [],
      n = Math.round((l - 3) / 4.35),
      doors = [];
    for (let i = 0; i < n; i++) {
      const x = l / 2 + (i - (n - 1) / 2) * 4.35,
        wide = Math.abs(i - (n - 1) / 2) < 0.6;
      holes.push(window_(x, 0.02, wide ? 2 : 1.25, 3, { at, ry, door: true }));
      doors.push([x - (wide ? 1 : 0.63), x + (wide ? 1 : 0.63)]);
      for (const [y, h] of FLOORS) holes.push(window_(x, y, wide ? 1.6 : 1.12, h, { at, ry }));
      if (i % 2) Y.lantern(x1 - x - 2.1, 3.7, -DEEP, ry);
    }
    brick(flat(rect(l / 2, 0, l, EAVES + 0.2), BRICK, 0, holes), at, ry);
    for (const h of holes) brick(reveal(h, 0.34, DARK, 0), at, ry);
    for (const x of [0.45, l - 0.45]) quoin(x, 0.95, EAVES, at, ry);
    for (const y of COURSES) stone(box(l + 0.1, 0.28, 0.16, STONE, l / 2, y, 0.05), at, ry);
    cornice([0, EAVES], [l, EAVES], at, ry);
    plinth(l, doors, at, ry);
  };
  back(0, LANE[0]);
  back(LANE[1], LONG);

  for (const [x0, x1] of [[0, LANE[0]], [LANE[1], LONG]]) {
    add('plain', prism(oblong(x0 + 0.3, -DEEP + 0.4, x1 - 0.3, -FRONT + 0.1), EAVES - 0.1, EAVES + 0.75, 0xa39d90));
    add('plain', prism(oblong(x0 + 9, -DEEP + 9, x1 - 9, -FRONT - 1), EAVES + 0.7, EAVES + 1.1, 0xb3aea1));
    for (let i = 0; i < 4; i++)
      for (const [x, s] of [[x0 + 4.55, 1], [x1 - 4.55, -1]]) {
        const z = -(FRONT + (i + 0.5) * GABLE);
        add('roof', put(k.roof(9, GABLE - 0.1, 3, [TILE, 0x7e5848, 0x9b735a, 0x86604f][(i + (s > 0 ? 0 : 2)) % 4]), { at: [x, EAVES + 0.5, z] }));
      }
    const slope = new THREE.BufferGeometry(),
      a = [x0 + 0.2, EAVES + 0.5, -DEEP + 0.2],
      b = [x1 - 0.2, EAVES + 0.5, -DEEP + 0.2],
      c = [x1 - 0.2, EAVES + 3.1, -DEEP + 9],
      d = [x0 + 0.2, EAVES + 3.1, -DEEP + 9];
    slope.setAttribute('position', new THREE.Float32BufferAttribute([b, a, d, b, d, c].flat(), 3));
    slope.computeVertexNormals();
    add('roof', paint(slope, 0x705041));
    add('brick', box(x1 - x0 - 0.4, 2.5, 0.2, DARK, (x0 + x1) / 2, EAVES + 1.9, -DEEP + 9));
    Y.plant(x0 + 12, -DEEP + 13, x1 - 12, -FRONT - 8, EAVES + 1.1, far ? 4 : 14, Math.round(x0) + 2);
  }
  for (const x of [80, 90, 100]) add('glass', spire(2.4, EAVES + 1.1, EAVES + 2.4, 0x4d6468, 8));
  for (const [i, x] of [82, 87.6, 93.2].entries()) put(Y.parts.glass[i], { at: [x, 0, -33] });

  add('stone', prism(oblong(0.3, -FRONT, LONG - 0.3, -0.35), EAVES - 0.1, EAVES + 0.12, 0x9c9a94));
  add('brick', [box(LONG, 0.7, 0.35, BRICK, LONG / 2, EAVES + 0.7, -0.2), box(LONG, 0.7, 0.3, BRICK, LONG / 2, EAVES + 0.4, -FRONT)]);
  stone(box(LONG + 0.3, 0.14, 0.6, STONE, LONG / 2, EAVES + 1.1, -0.2));
  rail([[1, -0.5], [LONG - 1, -0.5]], EAVES + 1.1, 0xb9bcba, { h: 0.55, wires: 1, step: 3 });
  for (const [x0, x1] of [[17, 35], [79, 108]]) {
    add('plain', box(x1 - x0, 0.18, 4.2, 0xeceae2, (x0 + x1) / 2, EAVES + 3.3, -11.6));
    add('clear', box(x1 - x0, 2.9, 0.04, 0xb9d0cb, (x0 + x1) / 2, EAVES + 1.7, -9.7));
    add('glow', box(x1 - x0 - 1, 0.05, 0.3, 0xffd6a0, (x0 + x1) / 2, EAVES + 3.18, -11));
    for (let x = x0; x <= x1; x += (x1 - x0) / 7) add('metal', box(0.08, 3.1, 0.08, 0xc8cac6, x, EAVES + 1.65, -9.7));
  }
  for (let i = 0; i < 7; i++) parasol(70 + i * 6.6, -4.6, EAVES + 0.1, 3, 0xf2efe7, { shut: i > 1, h: 2.9 });
  for (let i = 0; i < 12; i++) table(70 + i * 3.7, -3 - (i % 2) * 3.4, EAVES + 0.1, i, {});

  {
    const l = LANE[1] - LANE[0],
      at = [LANE[1], 0, -FRONT],
      ry = Math.PI,
      doors = [l / 2 - 2.05, l / 2 + 2.05],
      arches = doors.map(x => arched(x, 0.02, 3.1, 6, 1.55, far ? 5 : 12)),
      holes = [...arches];
    for (const x of [2.1, l / 2, l - 2.1]) for (const [y, h] of [[8, 2.2], [11.9, 2.1]]) holes.push(window_(x, y, 1.4, h, { at, ry, door: true }));
    brick(flat(rect(l / 2, 0, l, EAVES + 0.2), BRICK, 0, holes), at, ry);
    holes.forEach((h, i) => (i < 2 ? stone : brick)(reveal(h, i < 2 ? 0.8 : 0.34, i < 2 ? STONE : DARK), at, ry));
    for (const x of doors) stone(trim([[x - 1.55, 4.45], [x + 1.55, 4.45], ...arched(x, 0, 3.1, 6, 1.55, far ? 5 : 12).slice(2)], 0.4, 0.1, STONE), at, ry);
    for (const y of [7.6, 11.5]) {
      stone(box(l, 0.22, 1, STONE, l / 2, y, 0.5), at, ry);
      if (!far) {
        add('paint', box(l - 0.1, 0.05, 0.05, IRON, l / 2, y + 1.1, 0.95), at, ry);
        for (let i = 0; i < l / 0.24; i++) add('paint', box(0.02, 1, 0.02, IRON, 0.1 + i * 0.24, y + 0.6, 0.95), at, ry);
      }
    }
    cornice([0, EAVES], [l, EAVES], at, ry);

    const gate = [-DEEP, l / 2],
      P = [[0, 0], [l, 0], [l, 8.6], [l - 1.2, 8.6], [l - 1.2, 8.1], [l - 2.6, 8.1], [l - 2.6, 9.1], [l - 3.6, 9.1], [l - 3.6, 9.9], [l / 2, 10.2], [3.6, 9.9], [3.6, 9.1], [2.6, 9.1], [2.6, 8.1], [1.2, 8.1], [1.2, 8.6], [0, 8.6]],
      open = [gate[1] - 2.35, gate[1] + 2.35].map(x => arched(x, 0.02, 3.7, 6.1, 1.85, far ? 5 : 12));
    for (const [foot, turn] of [[[LANE[1], 0, -DEEP], Math.PI], [[LANE[0], 0, -DEEP + 0.9], 0]]) {
      brick(flat(P, BRICK, 0, open), foot, turn);
      for (const h of open) {
        stone(reveal(h, 0.45, STONE), foot, turn);
        stone(trim([[h[0][0], 4.25], [h[1][0], 4.25], ...h.slice(2)], 0.4, 0.1, STONE), foot, turn);
      }
      stone(box(l, 0.24, 0.3, STONE, l / 2, 7.2, 0.05), foot, turn);
      if (!far) for (let i = 0; i < 15; i++) stone(box(0.28, 0.24, 0.24, 0xb7a687, (i + 0.5) * (l / 15), 6.95, 0.08), foot, turn);
      for (let i = 2; i < P.length - 1; i++) if (P[i][1] === P[i + 1][1]) stone(box(Math.abs(P[i][0] - P[i + 1][0]) + 0.2, 0.18, 0.7, STONE, (P[i][0] + P[i + 1][0]) / 2, P[i][1] + 0.08, -0.3), foot, turn);
      stone(box(2.8, 0.2, 0.7, STONE, l / 2, 10.16, -0.3), foot, turn);
    }
    const lampPost = (x, z) => {
      add('paint', [cyl(0.09, 0.26, 1, IRON, 10, x, 0.6, z), cyl(0.06, 0.08, 3, IRON, 8, x, 2.5, z), box(0.9, 0.06, 0.06, IRON, x, 3.9, z)]);
      for (const [dx, y] of [[-0.45, 4.05], [0.45, 4.05], [0, 4.6]]) {
        add('glow', cyl(0.2, 0.12, 0.44, 0xffd9a4, 6, x + dx, y + 0.2, z));
        add('paint', cyl(0.05, 0.24, 0.16, IRON, 6, x + dx, y + 0.5, z));
      }
    };
    if (!far) for (const z of [-18, -28, -38, -50]) for (const x of [57.8, 62.9]) lampPost(x, z);
    add('paint', spire(1.9, 2.6, 3.5, 0x3d4a4c, 4, 0.1).translate(60.35, 0, -50));
    add('clear', box(2.3, 2.3, 4, 0xa9c4c0, 60.35, 1.35, -50));
    if (!far) for (const x of [59.1, 61.6]) for (const z of [-52, -48]) add('paint', cyl(0.07, 0.11, 2.6, IRON, 8, x, 1.3, z));
    add('cloth', box(0.05, 6.4, 1.5, 0xa61f2a, LANE[1] - 0.7, 8.6, -22));
    if (!far) add('metal', box(0.7, 0.05, 0.05, 0x9a9a98, LANE[1] - 0.35, 11.7, -22), box(0.7, 0.05, 0.05, 0x9a9a98, LANE[1] - 0.35, 5.5, -22));
  }

  add('metal', [box(50.8, 0.09, 0.09, 0x6c6a63, 91.8, 11.5, 0.62), box(50.8, 0.09, 0.09, 0x6c6a63, 91.8, 14.75, 0.62)]);
  if (!far) for (let x = 66.5; x < 118; x += 3.15) add('metal', box(0.05, 3.3, 0.05, 0x6c6a63, x, 13.1, 0.56));
  Y.extra.push(
    k.decal(
      put(card(50.6, 3.15), { at: [91.8, 13.1, 0.66] }),
      2048,
      128,
      (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = 'rgba(126, 84, 56, .62)';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = g.fillStyle = '#efe2c8';
        g.lineWidth = 6;
        g.strokeRect(74, 22, 78, 84);
        g.beginPath();
        g.moveTo(80, 28);
        g.lineTo(113, 62);
        g.lineTo(146, 28);
        g.moveTo(96, 104);
        g.lineTo(96, 72);
        g.lineTo(130, 72);
        g.lineTo(130, 104);
        g.stroke();
        g.font = '500 104px "Bodoni 72", "Didot", Georgia, serif';
        g.textAlign = 'left';
        g.fillText('Museu d’Història de Catalunya', 200, 96, w - 280);
      },
      { clear: 1, glow: 0.35, key: 'palau-de-mar-museu' }
    )
  );

  const Z0 = 1.3,
    Z1 = 8.5;
  for (const [a, b, shade] of [
    [8, 24, 0xe9e2d2],
    [28.5, 53, 0xefe9dc],
    [66.5, 91, 0xe4dac6],
    [95, 117, 0xefeadf],
  ]) {
    const n = Math.round((b - a) / 5.2),
      w = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const x = a + (i + 0.5) * w;
      add('cloth', [put(box(w - 0.12, 0.05, (Z1 - Z0) / 2 + 0.05, shade), { at: [x, 3.25, Z0 + (Z1 - Z0) * 0.25], rot: [-0.12, 0, 0] }), put(box(w - 0.12, 0.05, (Z1 - Z0) / 2 + 0.05, shade), { at: [x, 3.25, Z0 + (Z1 - Z0) * 0.75], rot: [0.12, 0, 0] }), box(w - 0.12, 0.28, 0.04, shade, x, 2.93, Z1)]);
      for (const z of [Z0 + 0.1, Z1 - 0.1]) add('matte', box(0.09, 3, 0.09, 0x4b3a2e, x - w / 2, 1.5, z));
      Y.lamp(x, 3.05, (Z0 + Z1) / 2, 0.14);
      add('glow', box(w * 0.7, 0.03, 0.5, 0x8a5f30, x, 3.1, Z0 + 1.6), box(w * 0.7, 0.03, 0.5, 0x8a5f30, x, 3.1, Z1 - 1.8));
      if (far) continue;
      Y.bulbs([x - w / 2, 2.95, Z1 - 0.2], [x + w / 2, 2.95, Z1 - 0.2], 7, 0.25);
      for (const z of [3, 6.4]) for (const d of [-1.3, 1.3]) table(x + d, z, 0.02, hash(Math.round(x * 3), Math.round(z * 5)) * 0.6, { chair: [0xe8e4da, 0x6d5442, 0xd9d2c0][Math.round(a) % 3] });
    }
    planter([a, Z1 + 0.4], [b, Z1 + 0.4], 0, 0x4a3830, { h: 0.75, tall: 0.6 });
    planter([a - 0.3, Z0 + 0.6], [a - 0.3, Z1], 0, 0x4a3830, { h: 0.75, tall: 0.6 });
    planter([b + 0.3, Z0 + 0.6], [b + 0.3, Z1], 0, 0x4a3830, { h: 0.75, tall: 0.6 });
  }
  for (let i = 0; i < 18; i++) parasol(5 + i * 6.6, 11.6, 0, 2.7, 0xf0ebe0, { shut: i % 5 === 1 });
  for (let i = 0; i < 6; i++) parasol(LONG + 4.6, -4 - i * 3.6, 0, 3.4, 0xefe9dc, {});
  if (!far) for (let i = 0; i < 18; i++) table(4 + i * 6.8, 11.3 + (i % 2) * 0.8, 0, i, { chair: 0xd9d6ce });

  const night = '.4 * exp(-max(y - 1.5, 0.) * .24) + .05';
  for (const slot of ['brick', 'stone']) Y.extra.push({ geo: merge(glows[slot]), mat: floodlit(k, slot, 'palau de mar', night) });
  return Y.place(YAW);
}
