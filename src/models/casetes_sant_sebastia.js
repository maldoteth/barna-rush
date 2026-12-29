import { yard, joined, oblong, turner } from './_port_kit.js';

const ORIGIN = [1486, 1538],
  shift = ([x, z]) => [x - ORIGIN[0], z - ORIGIN[1]],
  /** The brick house north of the cable car and the workshop south of it: south end of the front to the avenue, direction of the front, length, depth. */
  BRICKS = { at: shift([1490.8, 1518.8]), yaw: -1.4514, long: 40.3, deep: 8.8 },
  WORKSHOP = { at: shift([1481.7, 1597.3]), yaw: -1.45, long: 39.9, deep: 9.4 },
  outline = ({ at, yaw, long, deep }, grow = 0) => oblong(-grow, -deep - grow, long + grow, grow).map(turner(yaw, ...at));

export const meta = {
  id: 'casetes_sant_sebastia',
  name: 'Casetes de Sant Sebastià',
  about: 'Boats are still mended in the low houses on both sides of the cable car, a few steps from the swimmers.',
  kind: 'landmark',
  at: [41.37315167, 2.18776692],
  covers: [outline(BRICKS, 1.5), outline(WORKSHOP, 1.5)],
  solid: [outline(BRICKS), outline(WORKSHOP)],
  hides: [[outline(BRICKS, -0.8), 6], [outline(WORKSHOP, -0.8), 4.8]],
};

/** Both long sides of a house, made by the same function; turned: it is the side away from the avenue. */
function bothSides(k, Y, { long, deep }, side) {
  side(false);
  const counts = Object.fromEntries(Object.entries(Y.parts).map(([slot, list]) => [slot, list.length]));
  side(true);
  for (const [slot, list] of Object.entries(Y.parts)) k.put(list.slice(counts[slot] ?? 0), { at: [long, 0, -deep], rot: [0, Math.PI, 0] });
}
const strip = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

function bricks(k, far) {
  const Y = yard(k, far),
    { add, flat, wall } = Y,
    { box, put } = k,
    { long: L, deep: D } = BRICKS,
    RED = 0x8c5340,
    BLUE = 0x2b4a9c,
    TOP = 6.3;
  bothSides(k, Y, BRICKS, turned => {
    const holes = turned ? [[8, 11], [18, 21], [29, 32]] : [[5, 8.4], [15, 16.6], [24, 27.4], [35, 36.6]];
    add('brick', wall([[0, 0], [L, 0], [L, 3.5], [0, 3.5]], holes.map(([a, b]) => strip(a, b, 0.05, 2.6)), RED, 0.3));
    for (const [a, b] of holes) add('room', flat(strip(a, b, 0.05, 2.6), 0x2b343a, -0.28));
    add('brick', flat(strip(0, L, 4.9, TOP), RED));
    add('room', flat(strip(0.4, L - 0.4, 3.5, 4.9), 0x39464e, -0.16));
    add('paint', box(L, 0.16, 0.2, BLUE, L / 2, 3.5, 0), box(L, 0.16, 0.2, BLUE, L / 2, 4.92, 0));
    const n = far ? 12 : 27;
    for (let i = 0; i <= n; i++) add('paint', box(i % 3 ? 0.07 : 0.4, 1.4, 0.14, i % 3 ? BLUE : RED, 0.2 + ((L - 0.4) * i) / n, 4.2, -0.06));
    if (!turned && !far) for (const x of [11, 21, 31]) add('metal', box(0.95, 0.7, 0.35, 0xd6d8d4, x, 5.5, 0.2));
  });
  for (const [x, ry] of [[0, -Math.PI / 2], [L, Math.PI / 2]]) add('brick', [flat([[-D / 2, 0], [D / 2, 0], [D / 2, TOP], [0, TOP + 0.9], [-D / 2, TOP]], RED)], [x, 0, -D / 2], ry);
  for (const s of [-1, 1]) add('roof', put(box(L + 0.9, 0.09, D / 2 + 0.55, 0x9c7a63), { at: [L / 2, TOP + 0.45, -D / 2 + s * (D / 4 + 0.2)], rot: [s * 0.2, 0, 0] }));
  if (!far) for (let i = 0; i < 40; i++) for (const s of [-1, 1]) add('roof', put(box(0.05, 0.05, D / 2 + 0.5, 0x8a6a55), { at: [0.3 + i, TOP + 0.51, -D / 2 + s * (D / 4 + 0.2)], rot: [s * 0.2, 0, 0] }));
  for (const x of [12, 17]) add('plain', box(1.6, 0.8, 1.4, 0xb08a74, x, TOP + 0.95, -D / 2 + 1));
  return Y.place(BRICKS.yaw, ...BRICKS.at);
}

function workshop(k, far) {
  const Y = yard(k, far),
    { add, flat, wall } = Y,
    { box, prism, put, THREE, paint } = k,
    { long: L, deep: D } = WORKSHOP,
    CREAM = 0xd8d0ba,
    PART = 24,
    TOP = 5;
  bothSides(k, Y, WORKSHOP, turned => {
    const flip = ([a, b]) => (turned ? [L - b, L - a] : [a, b]),
      gates = [[3, 7], [11, 15], [19, 22]].map(flip),
      panes = [[26, 28], [30, 32], [34, 36]].map(flip);
    add('plain', wall([[0, 0], [L, 0], [L, TOP], [0, TOP]], [...gates.map(([a, b]) => strip(a, b, 0.05, 3.6)), ...panes.map(([a, b]) => strip(a, b, 1.2, 2.8))], CREAM, 0.25));
    for (const [a, b] of gates) add('metal', flat(strip(a, b, 0.05, 3.6), 0x5f8198, -0.2));
    if (!far) for (const [a, b] of gates) for (let y = 0.3; y < 3.6; y += 0.3) add('metal', box(b - a, 0.03, 0.04, 0x50707f, (a + b) / 2, y, -0.18));
    for (const [a, b] of panes) add('room', flat(strip(a, b, 1.2, 2.8), 0x39464e, -0.2));
    add('paint', box(L, 0.4, 0.04, 0xd9a92f, L / 2, 4.2, 0.02), box(L, 0.5, 0.04, 0x8f8a7c, L / 2, 0.25, 0.02));
  });
  for (const [x, ry] of [[0, -Math.PI / 2], [L, Math.PI / 2]]) add('plain', flat([[-D / 2, 0], [D / 2, 0], [D / 2, TOP], [-D / 2, TOP]], CREAM), [x, 0, -D / 2], ry);
  add('plain', prism(oblong(PART, -D, L, 0), TOP, TOP + 0.1, 0xb8604d));
  for (const [a, b] of [[[PART, 0], [L, 0]], [[L, 0], [L, -D]], [[L, -D], [PART, -D]]]) add('plain', Y.bar(a, b, TOP + 0.25, 0.5, 0.25, CREAM));
  const vault = paint(new THREE.CylinderGeometry(6.9, 6.9, PART + 0.6, far ? 8 : 20, 1, true, -Math.asin(4.9 / 6.9), 2 * Math.asin(4.9 / 6.9)), 0xa9c6c8);
  add('roof', put(vault, { at: [PART / 2 - 0.2, TOP - 4.8, -D / 2], rot: [-Math.PI / 2, 0, Math.PI / 2] }));
  return Y.place(WORKSHOP.yaw, ...WORKSHOP.at);
}

export function build(k, detail) {
  return joined(k, bricks(k, detail > 0), workshop(k, detail > 0));
}
