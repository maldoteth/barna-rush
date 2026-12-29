import { yard, oblong, turner } from './_port_kit.js';

const YAW = Math.atan2(0.858, -0.5134),
  ROOF = 9.4,
  TERRACE = 5,
  toMap = turner(YAW);
/** In metres of the house: x along the side towards the old harbour, from the end by the cinema to the square, z out of it. */
const BODY = [
    [0, -0.4],
    [82.7, 0],
    [82.8, -10],
    [93.9, -11],
    [132.7, -10.8],
    [133, -68.5],
    [62.6, -68.5],
  ],
  UPPER = [
    [6, -10],
    [84, -10],
    [84, -23],
    [132.7, -23],
    [133, -68.5],
    [62.6, -68.5],
  ],
  DRUM = { x: 67.3, z: -24.3, r: 15.5, top: 14.6 };

export const meta = {
  id: 'aquarium',
  name: 'L’Aquàrium de Barcelona',
  about: 'Eighty metres of glass tunnel run below the sharks in here; it opened in 1995 and got its bright new coat thirty years later.',
  kind: 'landmark',
  at: [41.37750918, 2.18451035],
  covers: [[...BODY.slice(0, 5), [134, -70], [61, -70]].map(toMap)],
  solid: [[...BODY.slice(0, 2), [83, -23], [132.7, -23], ...BODY.slice(5)].map(toMap)],
  hides: [[[[22, -14], [84, -14], [84, -24], [131, -24], [131, -66], [64, -66]].map(toMap), 9]],
};

export function build(k, detail) {
  const { THREE, box, cyl, prism, put, paint, card, hash } = k,
    far = detail > 0,
    Y = yard(k, far),
    { add, bar, flat } = Y,
    PALE = 0xc9cac4,
    BLUE = 0x24598c,
    DEEP = 0x163b63,
    STEEL = 0x9aa3a6;
  const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  /** A side of the house: concrete foot, a long band of sea-green glass, a pale edge of the roof. */
  const front = (a, b, { foot = 3.6, sill = 0, lit = 0x31525a } = {}) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(l / 1.7)),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      out = [-u[1], u[0]],
      off = (p, d) => [p[0] + out[0] * d, p[1] + out[1] * d];
    add('plain', bar(off(a, -0.1), off(b, -0.1), foot / 2 + sill, foot - sill, 0.3, 0x9fa19c));
    add('room', bar(off(a, -0.5), off(b, -0.5), (foot + 8.3) / 2, 8.3 - foot, 0.1, lit));
    for (let i = 0; i <= n; i += far ? 5 : 1) {
      const p = off(along(a, b, i / n), -0.4);
      add('metal', box(0.07, 8.3 - foot, 0.14, STEEL, p[0], (foot + 8.3) / 2, p[1]));
    }
    for (const y of [foot + 0.05, foot + 1.6, foot + 3.2]) add('metal', bar(off(a, -0.36), off(b, -0.36), y, 0.08, 0.14, STEEL));
    add('plain', bar(off(a, 0.5), off(b, 0.5), 8.75, 0.9, 1.4, PALE));
    add('paint', bar(off(a, 1.22), off(b, 1.22), 8.75, 0.5, 0.05, BLUE));
    if (!far) for (let i = 0; i < l / 6; i++) {
      const p = off(along(a, b, (i + 0.5) / (l / 6)), 0.1);
      add('glow', box(0.5, 0.05, 0.5, 0xbfe6ff, p[0], 8.27, p[1]));
    }
  };
  front([133, -10.8], [133, -68.5]);
  front([133, -68.5], [62.6, -68.5]);
  front([62.6, -68.5], [6, -10.4]);
  front([24, -10], [84, -10], { sill: 0, foot: TERRACE });
  add('plain', prism(UPPER, 8.5, ROOF, 0xb8b6ac), prism(UPPER, ROOF - 0.02, ROOF + 0.02, 0xa7a498));
  add('plain', prism([[24, -10], [84, -10], [84, -23], [36, -23]], 0, 5, 0x9fa19c));

  add('plain', prism([[0, -0.4], [82.7, 0], [82.8, -10], [6, -10]], TERRACE - 0.75, TERRACE, 0xd4d3cc));
  add('plain', prism([[-0.4, 0.9], [83.4, 1.4], [83.4, 0], [-0.2, -0.6]], TERRACE - 0.55, TERRACE, 0xd9d8d1));
  add('plain', box(82, 3, 0.4, 0x8a9a9c, 41.5, 1.5, -0.7));
  add('metal', box(82, 1.3, 0.1, 0x5e6263, 41.5, 3.65, -0.9));
  for (let x = 0.8; x < 83; x += 4.8) add('plain', cyl(0.24, 0.24, 1.3, 0xc9c8c1, far ? 5 : 10, x, 3.65, -0.5));
  Y.rail([[0, 0.9], [83, 1.3]], TERRACE, 0x39424a, { h: 1.1, wires: 4, step: 2 });
  Y.extra.push(
    k.decal(
      card(77, 2.95, 42, 1.52, -0.46),
      far ? 1024 : 2048,
      far ? 40 : 80,
      (g, w, h) => {
        const sea = g.createLinearGradient(0, 0, 0, h);
        sea.addColorStop(0, '#46a6b8');
        sea.addColorStop(0.45, '#1f7391');
        sea.addColorStop(1, '#173f58');
        g.fillStyle = sea;
        g.fillRect(0, 0, w, h);
        const s = h / 80,
          r = (i, j) => hash(i, j + 40);
        for (let i = 0; i < 90; i++) {
          g.fillStyle = `rgba(190, 236, 232, ${0.06 + r(i, 1) * 0.14})`;
          g.beginPath();
          g.ellipse(r(i, 2) * w, r(i, 3) * h * 0.4, (20 + r(i, 4) * 60) * s, (1 + r(i, 5) * 2) * s, 0, 0, 7);
          g.fill();
        }
        for (let i = 0; i < 260; i++) {
          const x = r(i, 6) * w,
            t = (10 + r(i, 7) * 26) * s;
          g.strokeStyle = ['#2d6b3c', '#4d8a3e', '#1d4f43', '#83803a'][Math.floor(r(i, 8) * 4)];
          g.lineWidth = (1.5 + r(i, 9) * 2.5) * s;
          g.beginPath();
          g.moveTo(x, h);
          g.quadraticCurveTo(x + (r(i, 10) - 0.5) * 24 * s, h - t * 0.5, x + (r(i, 11) - 0.5) * 34 * s, h - t);
          g.stroke();
        }
        for (let i = 0; i < 120; i++) {
          g.fillStyle = ['#c8503a', '#e08a3c', '#a83a5a', '#d9b25a', '#7a4c86'][Math.floor(r(i, 12) * 5)];
          const x = r(i, 13) * w,
            q = (3 + r(i, 14) * 7) * s;
          for (let j = 0; j < 5; j++) {
            g.beginPath();
            g.arc(x + Math.cos(j * 1.3) * q, h - q * 1.1 + Math.sin(j * 1.3) * q * 0.7, q * 0.62, 0, 7);
            g.fill();
          }
        }
        for (let i = 0; i < 70; i++) {
          const x = r(i, 15) * w,
            y = (0.2 + r(i, 16) * 0.5) * h,
            q = (3 + r(i, 17) * 7) * s,
            d = r(i, 18) > 0.5 ? 1 : -1;
          g.fillStyle = ['#e9d36a', '#e8743a', '#cfe4ea', '#27506e', '#f0ece0'][Math.floor(r(i, 19) * 5)];
          g.beginPath();
          g.ellipse(x, y, q, q * 0.45, 0, 0, 7);
          g.moveTo(x - d * q * 0.8, y);
          g.lineTo(x - d * q * 1.6, y - q * 0.5);
          g.lineTo(x - d * q * 1.6, y + q * 0.5);
          g.fill();
        }
      },
      { key: `aquarium-mural-${far ? 'far' : 'near'}`, rough: 0.8 }
    )
  );
  const sail = (x, z, w, h) => {
    const P = [[x - w / 2, TERRACE + 3 + h, z - 3.4], [x + w / 2, TERRACE + 3, z - 3.4], [x + w / 2 - 0.4, TERRACE + 3 + h, z + 3.6], [x - w / 2 + 0.4, TERRACE + 2.8, z + 3.6]],
      n = far ? 2 : 7,
      T = [];
    const at = (u, v) => [0, 1, 2].map(i => (P[0][i] * (1 - u) + P[1][i] * u) * (1 - v) + (P[3][i] * (1 - u) + P[2][i] * u) * v);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const q = [at(i / n, j / n), at((i + 1) / n, j / n), at((i + 1) / n, (j + 1) / n), at(i / n, (j + 1) / n)];
      T.push(...q[0], ...q[3], ...q[2], ...q[0], ...q[2], ...q[1], ...q[0], ...q[2], ...q[3], ...q[0], ...q[1], ...q[2]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3));
    g.computeVertexNormals();
    add('cloth', paint(g, 0xf1ede2));
    for (const p of P) add('metal', cyl(0.06, 0.09, p[1] - TERRACE, 0xd2d5d3, far ? 4 : 7, p[0], (p[1] + TERRACE) / 2, p[2]));
  };
  for (const [i, x] of [33, 42, 51].entries()) sail(x, -5, 8.6, i % 2 ? 2 : 2.6);
  for (let i = 0; i < 12; i++) Y.table(29 + i * 2.2, -4 - (i % 3) * 1.9, TERRACE, i, { chair: 0x3f6f9c });

  const { x: DX, z: DZ, r: R, top: T } = DRUM,
    around = far ? 16 : 48;
  add('paint', put(paint(new THREE.CylinderGeometry(R, R, T - ROOF, around, 1, true), BLUE), { at: [DX, (T + ROOF) / 2, DZ] }));
  add('plain', put(paint(new THREE.CylinderGeometry(R + 0.35, R + 0.35, 0.5, around, 1), PALE), { at: [DX, T, DZ] }));
  add('roof', put(paint(new THREE.ConeGeometry(R - 0.5, 1.9, around, 1, true), 0x8b9091), { at: [DX, T + 1.15, DZ] }));
  if (!far) {
    for (let i = 0; i < 24; i++) add('metal', put(box(0.07, 0.09, R - 0.7, 0xc2c6c5, 0, 0, (R - 0.7) / 2), { rot: [Math.atan2(1.9, R - 0.5), (i / 24) * 2 * Math.PI, 0], at: [DX, T + 2.14, DZ] }));
    for (const q of [0.3, 0.55, 0.8]) add('metal', put(paint(new THREE.TorusGeometry(R * q, 0.05, 4, 40), 0xc2c6c5), { rot: [Math.PI / 2, 0, 0], at: [DX, T + 2.12 - 1.9 * q, DZ] }));
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 2 * Math.PI,
        y = ROOF + 1.3 + hash(i, 3) * 2.6,
        s = 0.55 + hash(i, 5) * 0.6,
        fish = new THREE.Shape([[-1, 0], [-0.5, 0.36], [0.2, 0.42], [0.75, 0.12], [1.25, 0.42], [1.15, 0], [1.25, -0.42], [0.75, -0.12], [0.2, -0.42], [-0.5, -0.36]].map(p => new THREE.Vector2(p[0] * s, p[1] * s)));
      add('paint', put(paint(new THREE.ShapeGeometry(fish), [0xe9b13b, 0xe4603a, 0x6fc4cf, 0xeceae0, 0xd9417a][i % 5]), { at: [DX + Math.sin(a) * (R + 0.06), y, DZ + Math.cos(a) * (R + 0.06)], rot: [0, a, 0] }));
    }
  }

  const X0 = 94,
    X1 = 132.6;
  add('plain', prism(oblong(X0 - 11, -23, X1, -10.8), 0, 1, 0x9c9a92), prism(oblong(X0 - 2, -24, X1 + 1.6, -9.4), 8.1, 8.8, 0xdfe0db));
  for (let i = 0; i < 5; i++) add('timber', box(X1 - X0 + 2, 0.2, 0.9, 0x77604a, (X0 + X1) / 2, 0.1 + i * 0.2, -6.7 - i * 0.9));
  add('room', box(X1 - X0, 7.2, 0.12, 0x39505a, (X0 + X1) / 2, 4.6, -22.8));
  add('paint', box(12, 3.6, 0.3, DEEP, X0 + 6.5, 2.8, -22.5));
  add('glow', box(20, 0.35, 0.1, 0xffe0a8, X1 - 13, 7.6, -22.6), box(X1 - X0 - 2, 0.05, 0.16, 0x9fdcff, (X0 + X1) / 2, 8.06, -12), box(X1 - X0 - 2, 0.05, 0.16, 0x9fdcff, (X0 + X1) / 2, 8.06, -18));
  for (let i = 0; i < 9; i++) for (const z of [-10.6, -15, -19.4]) {
    const x = X0 + 1.4 + i * 4.5;
    add('paint', cyl(0.13, 0.13, 7.2, 0xe4e6e3, far ? 5 : 9, x, 4.6, z));
    if (!far && (i + z * 5) % 2 === 0) add('glow', cyl(0.16, 0.16, 2.2, 0x5fb9e6, 9, x, 6, z));
  }
  if (!far) for (let i = 1; i < 26; i++) add('metal', box(0.07, 7.2, 0.14, STEEL, X0 + (i * (X1 - X0)) / 26, 4.6, -22.7));

  const pen = (g, S, ox, oy) => {
    for (const L of S) {
      g.beginPath();
      L.forEach((p, i) => (i ? (p.length === 4 ? g.quadraticCurveTo(ox + p[0], oy + p[1], ox + p[2], oy + p[3]) : g.lineTo(ox + p[0], oy + p[1])) : g.moveTo(ox + p[0], oy + p[1])));
      g.stroke();
    }
  };
  const name = k.decal(
    card(25, 5.2, (X0 + X1) / 2 + 1, 10.9, -9.35),
    1024,
    213,
    (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = '#23b8ea';
      g.lineCap = g.lineJoin = 'round';
      g.lineWidth = 21;
      pen(g, [[[64, 22], [36, 90, 40, 176], [80, 190, 128, 168]], [[142, 34], [146, 48, 136, 62]]], 0, 0);
      const a = [[[70, 72], [20, 60, 12, 108], [14, 146, 48, 134], [70, 120, 72, 74], [70, 118, 90, 136]]];
      pen(g, a, 160, 24);
      pen(g, [[[66, 66], [16, 58, 12, 100], [18, 136, 62, 108]], [[68, 66], [66, 130, 62, 176]]], 262, 22);
      pen(g, [[[12, 66], [6, 130, 40, 128], [70, 122, 70, 68], [70, 116, 82, 130]]], 356, 24);
      pen(g, a, 456, 24);
      pen(g, [[[490, 44], [512, 62]]], 0, 0);
      pen(g, [[[14, 70], [16, 132]], [[16, 96], [30, 64, 62, 74]]], 566, 24);
      pen(g, [[[12, 72], [12, 132]], [[12, 38], [13, 39]]], 654, 24);
      pen(g, [[[12, 66], [6, 130, 40, 128], [70, 122, 70, 68], [70, 116, 82, 130]]], 690, 24);
      pen(g, [[[12, 132], [14, 72]], [[14, 92], [44, 52, 60, 88], [62, 110, 62, 130]], [[62, 92], [92, 52, 108, 88], [110, 112, 122, 130]]], 800, 24);
    },
    { clear: 1, glow: 2, key: 'aquarium-name' }
  );
  Y.extra.push(name);
  for (let x = X0 + 8; x < X1 - 3; x += 4) add('metal', box(0.08, 1.4, 0.08, 0xdfe0db, x, 9.4, -9.5));

  Y.solar(86, -66, 131, -28, ROOF, { rows: far ? 6 : 20, tilt: 0.05 });
  Y.solar(38, -40, 50, -24, ROOF, { rows: far ? 2 : 8, tilt: 0.05 });
  Y.solar(64, -64, 84, -44, ROOF, { rows: far ? 3 : 10, tilt: 0.05 });
  Y.plant(14, -14, 34, -11, ROOF, far ? 4 : 14, 4);
  Y.plant(88, -44, 96, -30, ROOF, far ? 2 : 6, 6);
  return Y.place(YAW);
}
