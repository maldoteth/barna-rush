import { yard, oblong, turner, joined } from './_port_kit.js';
import { gabion } from './_port_gabion.js';

const YAW = Math.atan2(-0.9073, 0.4204),
  toMap = turner(YAW),
  /** The long house on the quay: 250 m at full height, then its roof runs down to the street. */
  LONG = 246,
  RAMP = 302,
  DEEP = 19.5,
  TOP = 5.7,
  /** The gate house at its head, in metres of the map from meta.at. */
  GATE = [[-38.75, -13.65], [-26.53, -23.85], [-1.81, 4.1], [-8.77, 18.68]],
  OFFICE = [[164.1, -309.4], [174.9, -304.2], [174.7, -302.3], [180.2, -301.5], [183.3, -300.2], [178.7, -290.4], [173.2, -291.1], [172.5, -285.5], [161.6, -290.7], [161.8, -292.6], [156.4, -293.2], [161.5, -304.1]];
const map = ([x, z]) => toMap([x, z]);

export const meta = {
  id: 'marina_vela_moll',
  name: 'Marina Vela: Edifici Mirador',
  about: 'A gate of ribbed clay stands at the very end of the quay; through it the harbour mouth is framed like a picture.',
  kind: 'landmark',
  at: [41.36471945, 2.18619541],
  covers: [[[-4, 3], [LONG, 3], [RAMP + 14, 6], [RAMP + 14, -14], [LONG, -DEEP - 3], [-4, -DEEP - 3]].map(map), [[-42, -14], [-27, -27], [2, 4], [-8, 36], [-24, 34], [-56, -4]], [[153, -312], [186, -312], [186, -283], [153, -283]]],
  solid: [[[0, 0], [RAMP, 0], [RAMP, -8], [LONG, -DEEP], [0, -DEEP]].map(map), OFFICE, [GATE[0], GATE[1], [-22.6, -19.4], [-34, -8.6]], [[-13.6, 13.5], [-5.8, -0.4], GATE[2], GATE[3]]],
  hides: [[[[1, -1], [LONG - 4, -1], [LONG - 4, -DEEP + 1], [1, -DEEP + 1]].map(map), 5]],
};

function quay(k, far) {
  const { box, cyl, prism, put, merge, hash, THREE } = k,
    Y = yard(k, far),
    { add } = Y,
    WHITE = 0xc9c5ba,
    STEEL = 0x8f9698;
  add('plain', prism(oblong(0, -DEEP, LONG, -4.5), 0, TOP - 0.5, 0x5c5a55), prism(oblong(-0.6, -DEEP - 0.5, LONG, 0.5), TOP - 0.55, TOP, WHITE));
  const slope = new THREE.Shape([[0, TOP - 0.55], [RAMP - LONG, 0], [RAMP - LONG, 0.12], [0, TOP]].map(p => new THREE.Vector2(...p)));
  add('plain', put(k.paint(new THREE.ExtrudeGeometry(slope, { depth: 11, bevelEnabled: false }), WHITE), { at: [LONG, 0, -10.6] }));
  add('plain', put(k.plate([[0, 0], [RAMP - LONG, 0], [0, TOP - 0.5]], 0.4, 0xa9a59a), { at: [LONG, 0, 0] }), put(k.plate([[0, 0], [RAMP - LONG, 0], [0, TOP - 0.5]], 0.4, 0xa9a59a), { at: [LONG, 0, -10.4] }));
  const side = (at, ry) => {
    const n = Math.round(LONG / 5.6),
      w = LONG / n;
    for (let i = 0; i <= n; i++) add('plain', box(0.5, TOP - 0.5, 0.9, 0xb0ada3, i * w, (TOP - 0.5) / 2, -0.3), at, ry);
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * w,
        c = hash(i, 5 + ry);
      if (c > 0.6) add('room', box(w - 0.6, 3.4, 0.12, [0x3d4a4e, 0x3a4448, 0x34424a][i % 3], x, 1.8, -1.6), at, ry);
      else if (c > 0.32) add('metal', box(w - 0.6, 3.6, 0.12, [0xaab0af, 0x5d7f93, 0xc3c6c2][i % 3], x, 1.8, -1.2), at, ry);
      if (!far && c > 0.32) for (let j = 1; j < 4; j++) add('metal', box(0.06, 3.5, 0.2, 0x4d5253, x - w / 2 + 0.3 + (j * (w - 0.6)) / 4, 1.8, -1.2), at, ry);
      if (i % 2) add('glow', box(1.4, 0.06, 0.18, 0xffe2b8, x, TOP - 0.62, -2), at, ry);
    }
    for (let j = 0; j < (far ? 1 : 4); j++) add('plain', box(LONG, 0.16, 0.36, 0xd4d1c7, LONG / 2, 3.9 + j * 0.34, 0.12), at, ry);
    for (const q of far ? [1.05] : [0.35, 0.7, 1.05]) add('metal', box(LONG, q > 1 ? 0.06 : 0.025, 0.05, STEEL, LONG / 2, TOP + q, 0.3), at, ry);
    if (!far) for (let x = 0.5; x < LONG; x += 2) add('metal', box(0.05, 1.05, 0.05, STEEL, x, TOP + 0.52, 0.3), at, ry);
  };
  side([0, 0, 0], 0);
  side([LONG, 0, -DEEP], Math.PI);
  for (const [i, x] of [30, 46, 118, 132, 196].entries()) Y.planter([x, -11], [x + 7, -11 - (i % 2) * 2], TOP, 0xa9a59a, { h: 0.5, w: 1.5, tall: 1 });
  for (let x = 14; x < LONG; x += 38) {
    add('metal', cyl(0.05, 0.09, 5, 0xa9afb0, far ? 4 : 7, x, TOP + 2.5, -3));
    add('glow', box(0.7, 0.08, 0.24, 0xffe9c4, x, TOP + 5, -2.7));
    if (!far) add('stone', box(2.2, 0.45, 0.7, 0xc7c3b8, x + 9, TOP + 0.22, -6));
  }
  const heads = [];
  for (let i = 0; i < 6; i++) heads.push(put(box(2.1, 2.1, 1, 0xffffff, 0, 1.05, 0), { at: [-9.5, 0, 6 + i * 2.35], rot: [0, Math.PI / 2, 0] }));
  Y.extra.push({ geo: merge(heads), mat: gabion(k) });
  return Y.place(YAW);
}

function gate(k, far) {
  const { box, prism } = k,
    Y = yard(k, far),
    { add, bar } = Y,
    [A, B, C, D] = GATE,
    CLAY = 0x8b7966,
    TOP_ = 13.4,
    mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t],
    /** t along the gate from the harbour side, s across it. */
    at = (t, s) => mix(mix(A, D, t), mix(B, C, t), s),
    slab = (t0, t1, s0, s1) => [at(t0, s0), at(t0, s1), at(t1, s1), at(t1, s0)],
    LEGS = [0.155, 0.845];
  const ribs = (t0, t1, y0, y1) => {
    if (far) return;
    for (const s of [0, 1]) {
      const a = at(t0, s),
        b = at(t1, s),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.round(l / 0.42);
      for (let i = 0; i < n; i++) {
        const p = mix(a, b, (i + 0.5) / n);
        add('plain', box(0.17, y1 - y0, 0.17, i % 3 ? 0x9a8873 : 0x7c6b59, p[0], (y0 + y1) / 2, p[1]));
      }
    }
    for (const t of [t0, t1]) if (t % 1 === 0) for (let i = 0; i < 38; i++) {
      const p = at(t, (i + 0.5) / 38);
      add('plain', box(0.17, y1 - y0, 0.17, i % 3 ? 0x9a8873 : 0x7c6b59, p[0], (y0 + y1) / 2, p[1]));
    }
  };
  add('plain', prism(slab(0, LEGS[0], 0, 1), 0, 9.1, CLAY), prism(slab(LEGS[1], 1, 0, 1), 0, 9.1, CLAY), prism(slab(0, 1, 0, 1), 9.1, TOP_, CLAY));
  ribs(0, LEGS[0], 0.2, 9);
  ribs(LEGS[1], 1, 0.2, 9);
  ribs(0, 1, 9.2, TOP_ - 0.1);
  for (const y of [4.55, 9.1]) for (const [t0, t1] of y > 9 ? [[0, 1]] : [[0, LEGS[0]], [LEGS[1], 1]]) for (const s of [0, 1]) add('plain', bar(at(t0, s), at(t1, s), y, 0.08, 0.24, 0x5d5042));
  add('plain', prism(slab(LEGS[0], LEGS[1], 0.06, 0.94), 4.75, 5.05, 0x6f6456));
  add('timber', prism(slab(LEGS[0], LEGS[1], 0.02, 0.98), 4.45, 4.74, 0x99603a));
  if (!far) for (let i = 0; i < 26; i++) add('timber', bar(at(LEGS[0] + (i / 25) * (LEGS[1] - LEGS[0]), 0.03), at(LEGS[0] + (i / 25) * (LEGS[1] - LEGS[0]), 0.97), 4.4, 0.1, 0.07, 0x77482b));
  add('room', prism(slab(LEGS[0], LEGS[1], 0.2, 0.8), 5.05, 9.1, 0x46565a));
  for (const s of [0.05, 0.95]) {
    add('clear', bar(at(LEGS[0], s), at(LEGS[1], s), 5.6, 1.05, 0.03, 0xbfd8d2));
    add('metal', bar(at(LEGS[0], s), at(LEGS[1], s), 6.15, 0.05, 0.06, 0xb9bcba));
    for (let i = 0; i <= 10; i++) {
      const p = at(LEGS[0] + (i / 10) * (LEGS[1] - LEGS[0]), s);
      if (!far || i % 5 === 0) add('metal', box(0.06, 4, 0.06, 0xc8cac6, p[0], 7.1, p[1]));
    }
  }
  for (let i = 0; i < (far ? 3 : 8); i++) {
    const p = at(LEGS[0] + ((i + 0.5) / (far ? 3 : 8)) * (LEGS[1] - LEGS[0]), 0.5);
    add('glow', box(0.5, 0.05, 0.5, 0xffc98a, p[0], 4.4, p[1]));
  }
  for (const t of LEGS) for (const s of [0.3, 0.7]) {
    const a = at(t, s - 0.12),
      b = at(t, s + 0.12);
    add('room', bar(a, b, 1.5, 2.8, 0.16, 0x6b5232));
  }
  add('plain', prism(slab(0.02, 0.98, 0.04, 0.96), TOP_ - 0.3, TOP_ + 0.04, 0xa39d90));
  add('stone', prism([[-40.5, -13], [-28, -25.6], [-9, -5], [5, 9], [-20, 35], [-56, -4]], 0, 0.14, 0xb1a690));
  for (const [x, z] of [[-29, 9], [-26, 12], [-23, 15.5]]) add('plain', k.rbox(3.4, 0.5, 0.9, 0.12, 0xe0ddd2), [x, 0.4, z], -0.75);
  return Y.place(0);
}

function office(k, far) {
  const { box, prism } = k,
    Y = yard(k, far),
    { add, bar } = Y,
    H = 7.6,
    shrink = d => {
      const c = [170, -297.4];
      return OFFICE.map(p => [p[0] + (c[0] - p[0]) * d, p[1] + (c[1] - p[1]) * d]);
    };
  add('plain', prism(OFFICE, 0, 0.5, 0xa29d91), prism(shrink(0.06), 0.5, 3.4, 0xcbc3b0), prism(OFFICE, 3.4, H, 0xd4ccb9), prism(shrink(0.05), H - 0.5, H - 0.3, 0xa39d90));
  OFFICE.forEach((a, i) => {
    const b = OFFICE[(i + 1) % OFFICE.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 4) return;
    const m = (t, d = 0) => {
      const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      return [a[0] + u[0] * l * t + u[1] * d, a[1] + u[1] * l * t - u[0] * d];
    };
    add('room', bar(m(0.14, 0.04), m(0.86, 0.04), 5.4, 2.5, 0.14, 0x33474e), bar(m(0.1, -0.5), m(0.9, -0.5), 1.8, 2.5, 0.14, 0x3c4a48));
    if (!far) for (let j = 0; j <= 5; j++) {
      const p = m(0.14 + j * 0.144, 0.1);
      add('metal', box(0.07, 2.5, 0.07, 0x5a6062, p[0], 5.4, p[1]));
    }
    add('plain', bar(m(0.12, 0.2), m(0.88, 0.2), 6.75, 0.12, 0.6, 0xb8b09e), bar(m(0.12, 0.12), m(0.88, 0.12), 4.1, 0.12, 0.4, 0xb8b09e));
  });
  add('metal', box(4, 1.4, 3, 0xb9bcba, 170, H + 0.2, -297));
  Y.rail([...shrink(0.04), shrink(0.04)[0]], H - 0.2, 0x8f9698, { wires: 2 });
  for (const [x, z] of [[150, -300], [146, -296], [150, -290], [189, -297], [187, -288]]) Y.parasol(x, z, 0, 3, 0xefe9dc, {});
  if (!far) for (let i = 0; i < 8; i++) Y.table(145 + (i % 4) * 2.2, -301 + Math.floor(i / 4) * 9, 0, i, {});
  return Y.place(0);
}

export function build(k, detail) {
  const far = detail > 0;
  return joined(k, quay(k, far), gate(k, far), office(k, far));
}
