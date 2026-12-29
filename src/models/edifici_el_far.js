import { yard, joined, oblong, turner } from './_port_kit.js';

const ORIGIN = [1511, 1248],
  shift = ([x, z]) => [x - ORIGIN[0], z - ORIGIN[1]],
  /** The two houses at the end of the square: place of the east end of the front, direction of the front seen from the square, length and depth. */
  FAR = { at: shift([1556.7, 1250.4]), yaw: Math.PI + 0.184, long: 73.2, deep: 11.8 },
  RESTAURANT = { at: shift([1471.6, 1233.4]), yaw: Math.PI + 0.184, long: 59.4, deep: 12.6 },
  outline = ({ at, yaw, long, deep }, grow = 0) => oblong(-grow, -deep - grow, long + grow, grow).map(turner(yaw, ...at));

export const meta = {
  id: 'edifici_el_far',
  name: 'Edifici El Far',
  about: 'Seafaring is taught here, next to a restaurant that spells its name in the flags ships once used to speak to each other.',
  kind: 'landmark',
  at: [41.37576293, 2.1880653],
  covers: [outline(FAR, 2.5), outline(RESTAURANT, 3)],
  solid: [outline(FAR), outline(RESTAURANT)],
  hides: [
    [outline({ ...FAR, long: 72 }, -0.8), 11],
    [outline(RESTAURANT, -3), 10.4],
  ],
};

const STONE = 0xb2aa99,
  PALE = 0xc4bdae,
  BLUE = 0x5f7080,
  STEEL = 0xb9bfc1,
  FRAME = 0x6b767e;

/** Rows of stone slabs: a wall between two places along the front, seen along +z. */
function wallOf(Y, x0, x1, y0, y1, z, hex = STONE) {
  Y.add('stone', Y.flat([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], hex, z));
}
/** A band of windows between two floors: panes behind, a grid of bars before them. */
function windows(k, Y, { x0, x1, y0, y1, z, step = 1.22, bars = 2 }) {
  const { box } = k,
    n = Math.max(1, Math.round((x1 - x0) / step)),
    mid = (y0 + y1) / 2;
  Y.add('room', Y.flat([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 0x35444c, z - 0.22));
  Y.add('plain', box(x1 - x0, 0.1, 0.24, 0x8f9797, (x0 + x1) / 2, y0, z - 0.11));
  for (let i = 0; i <= n; i += Y.far ? 3 : 1) Y.add('metal', box(i % 3 ? 0.05 : 0.11, y1 - y0, i % 3 ? 0.07 : 0.2, FRAME, x0 + ((x1 - x0) * i) / n, mid, z - 0.13));
  if (!Y.far) for (let j = 1; j <= bars; j++) Y.add('metal', box(x1 - x0, 0.045, 0.06, FRAME, (x0 + x1) / 2, y0 + ((y1 - y0) * j) / (bars + 1), z - 0.15));
}

function school(k, far) {
  const Y = yard(k, far),
    { add, flat, rail } = Y,
    { box, prism, decal, card, put } = k,
    L = FAR.long,
    D = FAR.deep,
    TOP = 11.5,
    BLOCK = 6.4;
  const front = turned => {
    const from = 0,
      to = L - BLOCK;
    for (const f of [1, 2]) {
      const y = 0.3 + f * 3.45;
      windows(k, Y, { x0: from + 0.3, x1: to, y0: y + 0.75, y1: y + 2.95, z: 0 });
      add('paint', box(to - from, 0.86, 0.16, BLUE, (from + to) / 2, y + 0.33, 0.02));
      add('metal', box(to - from, 0.05, 0.2, STEEL, (from + to) / 2, y + 0.78, 0.04));
    }
    add('paint', box(L - BLOCK, 1.15, 0.5, BLUE, (from + to) / 2, TOP - 0.62, 0.12), box(L - BLOCK, 0.09, 0.56, 0xdfe3e3, (from + to) / 2, TOP - 1.02, 0.14));
    add('metal', box(L + 0.6, 0.1, 0.9, 0xd9dcda, L / 2, TOP, 0.2));
    if (turned) windows(k, Y, { x0: 1, x1: L - BLOCK - 1, y0: 0.9, y1: 3.1, z: 0, step: 2.4, bars: 1 });
    else {
      windows(k, Y, { x0: 5, x1: 46, y0: 0.2, y1: 3.15, z: 0, step: 1.7, bars: 1 });
      wallOf(Y, 0, 5, 0, 3.5, 0);
      wallOf(Y, 46, L - BLOCK, 0, 3.5, 0);
      wallOf(Y, 5, 46, 3.15, 3.5, 0);
    }
    if (turned) {
      wallOf(Y, 0, 1, 0, 3.5, 0);
      wallOf(Y, 1, L - BLOCK - 1, 0, 0.9, 0);
      wallOf(Y, 1, L - BLOCK - 1, 3.1, 3.5, 0);
      wallOf(Y, L - BLOCK - 1, L - BLOCK, 0, 3.5, 0);
    }
    wallOf(Y, L - BLOCK, L - 2.4, 0, TOP, 0.05, PALE);
    wallOf(Y, L - 2.4, L, 0, 4.2, 0.05, PALE);
    wallOf(Y, L - 2.4, L, TOP - 1, TOP, 0.05, PALE);
    windows(k, Y, { x0: L - 2.4, x1: L, y0: 4.2, y1: TOP - 1, z: 0.05, step: 1.2, bars: 5 });
  };
  front(false);
  const counts = Object.fromEntries(Object.entries(Y.parts).map(([slot, list]) => [slot, list.length]));
  front(true);
  for (const [slot, list] of Object.entries(Y.parts)) put(list.slice(counts[slot] ?? 0), { at: [L, 0, -D], rot: [0, Math.PI, 0] });
  for (const [x, ry] of [[0, -Math.PI / 2], [L, Math.PI / 2]]) {
    const side = [flat([[-D / 2, 0], [D / 2, 0], [D / 2, TOP], [-D / 2, TOP]], x ? PALE : STONE)];
    add('stone', side, [x, 0, -D / 2], ry);
    const panes = [];
    for (const f of [0, 1, 2]) for (const u of [-2.4, 2.4]) panes.push(flat([[u - 1.3, 1 + f * 3.45], [u + 1.3, 1 + f * 3.45], [u + 1.3, 3 + f * 3.45], [u - 1.3, 3 + f * 3.45]], 0x35444c, 0.03));
    add('room', panes, [x, 0, -D / 2], ry);
  }
  add('plain', prism(oblong(-0.1, -D - 0.1, L + 0.1, 0.1), TOP - 0.12, TOP - 0.02, 0xe6e4dc));
  add('stone', box(11, 3.4, 5.4, 0xada595, 22, TOP + 1.7, -6));
  add('metal', box(6.6, 1.5, 2.4, 0x3c4144, 23.4, TOP + 4.1, -6), box(2.4, 1.5, 2, 0x7d8a90, 16.6, TOP + 0.75, -6.5));
  for (const x of [19.2, 20.2]) add('metal', k.cyl(0.16, 0.16, 5.4, 0x9ea3a3, far ? 5 : 12, x, TOP + 4, -4.4));
  rail([[0.2, 0.3], [L - 0.2, 0.3]], TOP, STEEL, { wires: far ? 0 : 2, step: 2.4 });
  for (const [x0, x1, hex] of [[6, 18, 0x4f8f8a], [20.6, 33.4, 0xe9e3d3], [35.4, 45.4, 0x4f8f8a]]) {
    const n = Math.round((x1 - x0) / 3.2);
    add('cloth', put(box(x1 - x0, 0.05, 3.1, hex), { at: [(x0 + x1) / 2, 2.95, 1.55], rot: [0.16, 0, 0] }), box(x1 - x0, 0.3, 0.03, hex, (x0 + x1) / 2, 2.55, 3.06));
    for (let i = 0; i <= n; i++) add('metal', k.rod([x0 + ((x1 - x0) * i) / n, 3.2, 0.05], [x0 + ((x1 - x0) * i) / n, 2.7, 3.02], 0.025, STEEL, 0.025, 4));
    for (let i = 0; i < n; i++) Y.lamp(x0 + ((i + 0.5) * (x1 - x0)) / n, 2.62, 1.8, 0.11);
  }
  Y.extra.push(
    decal(card(25, 1.05, L - BLOCK - 14, TOP - 0.62, 0.385), 1536, 64, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#f0f2f0';
      c.textBaseline = 'middle';
      c.font = '700 60px Helvetica, Arial, sans-serif';
      c.textAlign = 'left';
      c.fillText('consorci el far', 40, h * 0.5);
      c.beginPath();
      c.arc(w - 60, h / 2, 29, 0, 7);
      c.fill();
      c.fillStyle = '#2a333b';
      c.font = '700 40px Georgia, serif';
      c.textAlign = 'center';
      c.fillText('f', w - 60, h * 0.5);
    }, { clear: 1, glow: 0.5, key: 'el-far' })
  );
  return Y.place(FAR.yaw, ...FAR.at);
}

const FLAGS = ['#c8262c', '#f0c419', '#1f4e9b', '#f5f5f1'];
function restaurant(k, far) {
  const Y = yard(k, far),
    { add, rail } = Y,
    { box, prism, decal, card, hash, rod } = k,
    L = RESTAURANT.long,
    D = RESTAURANT.deep,
    FLOOR = [0, 3.7, 7.1, 10.9],
    BACK = -2.2;
  wallOf(Y, 0, L, 0, FLOOR[1] - 0.3, 0);
  for (const x of [6, 13, 20, 27]) add('room', Y.flat([[x - 0.62, 1.5], [x + 0.62, 1.5], [x + 0.62, 2.7], [x - 0.62, 2.7]], 0x2b363c, 0.03));
  add('room', Y.flat([[34, 0.1], [54, 0.1], [54, 2.8], [34, 2.8]], 0x33414a, 0.03));
  add('timber', box(21, 0.5, 0.12, 0xb97a3a, 44, 3.05, 0.08));
  if (!far) for (let i = 0; i <= 10; i++) add('metal', box(0.08, 2.7, 0.1, FRAME, 34 + i * 2, 1.45, 0.06));
  for (const f of [1, 2]) {
    const y = FLOOR[f];
    add('plain', box(L, 0.32, -BACK + 0.4, 0x8d959a, L / 2, y - 0.14, BACK / 2 + 0.2));
    windows(k, Y, { x0: 0.4, x1: L - 5, y0: y + 0.05, y1: FLOOR[f + 1] - 0.55, z: BACK, step: 2.6, bars: 0 });
    rail([[0.1, 0.3], [L - 4.6, 0.3]], y + 0.02, 0xe3e6e5, { wires: far ? 1 : 3, step: 2.2 });
    for (let x = 0.3; x < L - 5; x += 5.45) add('metal', box(0.16, FLOOR[f + 1] - y - 0.4, 0.16, STEEL, x, (y + FLOOR[f + 1]) / 2 - 0.1, 0));
    if (!far) for (let i = 0; i < 9; i++) Y.table(3.2 + i * 5.6 + hash(i, f), -0.95, y + 0.02, hash(i, 3), { chair: 0xe7e3d8 });
    for (let i = 0; i < 9; i++) Y.lamp(3.2 + i * 5.6, FLOOR[f + 1] - 0.75, -0.9, 0.12);
  }
  add('paint', box(L - 2, 1.25, 2.7, BLUE, (L - 2) / 2, FLOOR[3] - 0.1, BACK / 2 + 0.05));
  wallOf(Y, L - 5, L, FLOOR[1] - 0.3, FLOOR[3] + 0.5, 0.02, PALE);
  add('room', Y.flat([[L - 3.9, 7.6], [L - 1.4, 7.6], [L - 1.4, 10], [L - 3.9, 10]], 0x33414a, 0.05));
  add('stone', prism(oblong(0, -D, L, BACK - 0.35), 0, FLOOR[3] - 0.4, STONE));
  add('stone', box(0.4, FLOOR[3] + 0.5, -BACK, PALE, L - 0.2, FLOOR[3] / 2 + 0.25, BACK / 2));
  add('plain', prism(oblong(0, -D, L, BACK + 0.6), FLOOR[3] - 0.4, FLOOR[3] - 0.2, 0xb5b3ab));
  add('metal', box(9, 1.3, 3, 0xa9adad, 16, FLOOR[3] + 0.4, -6), box(6, 1.6, 2.4, 0xc7cbca, 33, FLOOR[3] + 0.6, -7));
  add('roof', box(6.6, 0.12, 3.2, 0x7fa8a0, 42, FLOOR[3] + 1.9, -5.4));
  if (!far) for (let i = 0; i < 6; i++) add('metal', box(1, 1, 0.9, i % 2 ? 0xd7dad8 : 0xb3b8b7, 22 + i * 1.4, FLOOR[3] + 0.3, -4), k.cyl(0.36, 0.36, 0.03, 0x4b5052, 12, 22 + i * 1.4, FLOOR[3] + 0.35, -3.53, Math.PI / 2));
  if (!far) for (let i = 0; i < 6; i++) add('metal', rod([39 + i, FLOOR[3] - 0.2, -4], [39 + i, FLOOR[3] + 1.85, -4], 0.03, STEEL, 0.03, 4));
  const words = 'RESTAURANT BARCELONETA';
  Y.extra.push(
    decal(card(44, 1.05, 29.5, FLOOR[3] - 0.05, 1.42), 2048, 49, (c, w, h) => {
      const cell = w / words.length;
      c.clearRect(0, 0, w, h);
      [...words].forEach((letter, i) => {
        if (letter === ' ') return;
        const x = i * cell;
        c.fillStyle = FLAGS[3];
        c.fillRect(x + 1, 1, cell - 2, h - 2);
        c.fillStyle = FLAGS[Math.floor(hash(i, 5) * 3)];
        c.beginPath();
        c.moveTo(x + cell * 0.62, 3);
        c.lineTo(x + cell - 3, h / 2);
        c.lineTo(x + cell * 0.62, h - 3);
        c.fill();
        c.fillStyle = FLAGS[Math.floor(hash(i, 8) * 3)];
        c.fillRect(x + cell * 0.52, 3, cell * 0.12, h - 6);
        c.fillStyle = '#17191b';
        c.font = '800 44px Helvetica, Arial, sans-serif';
        c.textBaseline = 'middle';
        c.textAlign = 'center';
        c.fillText(letter, x + cell * 0.28, h * 0.54);
      });
    }, { clear: 1, glow: 0.6, key: 'restaurant-barceloneta' })
  );
  return Y.place(RESTAURANT.yaw, ...RESTAURANT.at);
}

export function build(k, detail) {
  return joined(k, school(k, detail > 0), restaurant(k, detail > 0));
}
