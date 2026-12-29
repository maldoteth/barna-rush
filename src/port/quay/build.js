import { hash } from '../../data.js';
import { landing, seaward } from './floor.js';
import { ABUTMENTS, BENCHES, CABINS, PARAPETS, QUAY, SHIPSIDE } from './plan.js';

const WATER = -1.7,
  PLANK = 0.145,
  WOOD = 0x9a8f7c,
  CONCRETE = 0xa39e93,
  STEEL = 0xaab0b3;

/** The top of a strip between two places along it and two across, with its joints counted from the strip's own start. */
function top(flat, q, u0, u1, v0, v1, hex, joints, lift = 0) {
  const y = u => q.y0 + ((q.y1 - q.y0) * u) / q.length + lift,
    corner = (u, v) => {
      const [x, z] = q.at(u, v);
      return [x, y(u), z, u, v];
    };
  flat.face([corner(u0, v0), corner(u1, v0), corner(u1, v1), corner(u0, v1)], hex, joints);
}
const beam = (batch, q, u0, u1, v, y, width, height, ends) => {
  const [a, b] = [q.at(u0, v), q.at(u1, v)];
  batch.beam([a[0], y, a[1]], [b[0], y, b[1]], width, height, ends);
};
const across = (batch, q, u, v0, v1, y, width, height) => {
  const [a, b] = [q.at(u, v0), q.at(u, v1)];
  batch.beam([a[0], y, a[1]], [b[0], y, b[1]], width, height);
};

function floating(q, solid, flat) {
  const y = q.y0,
    edge = 0.11;
  top(flat, q, 0, q.length, -q.w + edge, q.w - edge, WOOD, [PLANK, 0]);
  solid.use(0x6d6355, 'timber');
  for (const s of [-1, 1]) beam(solid, q, 0, q.length, s * (q.w - edge / 2), y - 0.075, edge, 0.17);
  for (const u of [0.04, q.length - 0.04]) across(solid, q, u, -q.w + edge, q.w - edge, y - 0.08, 0.08, 0.15);
  solid.use(STEEL, 'metal');
  for (const s of [-1, 1]) beam(solid, q, 0.05, q.length - 0.05, s * (q.w - 0.16), y - 0.24, 0.07, 0.16, false);
  solid.use(0x33373a, 'rubber');
  const count = Math.max(1, Math.round(q.length / 2.9));
  for (let i = 0; i < count; i++) {
    const u = ((i + 0.5) / count) * q.length;
    beam(solid, q, u - 0.95, u + 0.95, 0, y - 0.62, q.w * 2 - 0.4, 0.6);
  }
}
function concrete(q, solid, flat) {
  const count = Math.max(1, Math.round(q.length / 12));
  top(flat, q, 0, q.length, -q.w + 0.16, q.w - 0.16, CONCRETE, [q.length / count, 0]);
  for (let i = 0; i < count; i++) {
    const [u0, u1] = [(i / count) * q.length + 0.03, ((i + 1) / count) * q.length - 0.03];
    solid.use(hash(i, 3) < 0.5 ? 0xa9a498 : 0xb1aca0, 'plain');
    beam(solid, q, u0, u1, 0, (q.y0 - 0.03 + WATER - 0.7) / 2, q.w * 2 - 0.12, q.y0 - 0.03 - WATER + 0.7);
  }
  solid.use(0x5f5546, 'timber');
  for (const s of [-1, 1]) {
    beam(solid, q, 0, q.length, s * (q.w - 0.08), q.y0 - 0.07, 0.16, 0.16);
    beam(solid, q, 0, q.length, s * (q.w - 0.06), q.y0 - 0.42, 0.12, 0.14);
  }
}
function pier(q, solid, flat) {
  top(flat, q, 0, q.length, -q.w, q.w, 0x9f998d, [6, 0], 0.012);
  solid.use(0xa39d90, 'plain');
  beam(solid, q, 0, q.length, 0, q.y0 - 0.22, q.w * 2, 0.44);
  for (const s of [-1, 1]) beam(solid, q, 0, q.length, s * (q.w - 0.3), q.y0 - 0.7, 0.45, 0.55);
  solid.use(0x7c776b, 'plain');
  for (let u = 1.6; u < q.length; u += Math.max(4, (q.length - 3.2) / Math.round(q.length / 7)))
    for (const s of q.w > 1.5 ? [-1, 1] : [0]) {
      const [x, z] = q.at(u, s * (q.w - 0.55));
      solid.post(x, WATER - 1.5, q.y0 - 0.4, z, 0.6);
    }
}
export const buildDeck = (q, solid, flat) => ({ float: floating, concrete, pier })[q.kind](q, solid, flat);

/** A bridge of aluminium with handrails; at its head a gate, the door of which stands open. */
export function buildGangway(q, solid, flat) {
  const y = u => q.y0 + ((q.y1 - q.y0) * u) / q.length,
    slope = (v, lift, width, height, u0 = 0, u1 = q.length) => {
      const [a, b] = [q.at(u0, v), q.at(u1, v)];
      solid.beam([a[0], y(u0) + lift, a[1]], [b[0], y(u1) + lift, b[1]], width, height);
    };
  top(flat, q, 0, q.length, -q.w, q.w, 0x8d8f8c, [0.09, 0], 0.03);
  solid.use(STEEL, 'metal');
  for (const s of [-1, 1]) {
    slope(s * (q.w + 0.03), -0.04, 0.06, 0.2);
    slope(s * (q.w + 0.03), 1.05, 0.05, 0.05);
    slope(s * (q.w + 0.03), 0.55, 0.03, 0.03);
    const posts = Math.max(2, Math.round(q.length / 1.3));
    for (let i = 0; i <= posts; i++) {
      const u = 0.05 + ((q.length - 0.1) * i) / posts,
        [x, z] = q.at(u, s * (q.w + 0.03));
      solid.post(x, y(u), y(u) + 1.05, z, 0.04);
    }
  }
  if (!q.gate) return;
  solid.use(0x2c4a63, 'paint');
  for (const s of [-1, 1]) {
    const [x, z] = q.at(0.25, s * (q.w + 0.09));
    solid.post(x, q.y0, q.y0 + 2.35, z, 0.1);
    const wing = q.at(0.25, s * (q.w + 1.35));
    solid.post(wing[0], q.y0 - 1, q.y0 + 1.9, wing[1], 0.06);
    for (const h of [0.2, 1.88]) across(solid, q, 0.25, s * (q.w + 0.09), s * (q.w + 1.35), q.y0 + h, 0.05, 0.05);
    for (let i = 1; i < 10; i++) {
      const p = q.at(0.25, s * (q.w + 0.09 + i * 0.126));
      solid.post(p[0], q.y0 + 0.2, q.y0 + 1.88, p[1], 0.018);
    }
  }
  across(solid, q, 0.25, -q.w - 0.09, q.w + 0.09, q.y0 + 2.31, 0.1, 0.1);
  const leaf = [q.at(0.25, q.w - 0.02), q.at(0.25 + q.w * 1.75, q.w - 0.12)];
  for (const h of [0.12, 1.1, 2.18]) solid.beam([leaf[0][0], q.y0 + h, leaf[0][1]], [leaf[1][0], q.y0 + h, leaf[1][1]], 0.05, 0.06);
  for (let i = 0; i <= 9; i++) solid.post(leaf[0][0] + ((leaf[1][0] - leaf[0][0]) * i) / 9, q.y0 + 0.12, q.y0 + 2.18, leaf[0][1] + ((leaf[1][1] - leaf[0][1]) * i) / 9, i % 9 ? 0.018 : 0.05);
}

/** The long white cabins on the quay of the marina, closed by shutters. */
export function buildCabins(mine, solid, wall) {
  for (const [a, b, width, height] of CABINS) {
    if (!mine((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) continue;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
      ux = (b[0] - a[0]) / length,
      uz = (b[1] - a[1]) / length,
      at = (u, v) => [a[0] + ux * u - uz * v, a[1] + uz * u + ux * v],
      box = (u0, u1, v, y0, y1, w) => {
        const [p, q] = [at(u0, v), at(u1, v)];
        solid.beam([p[0], (y0 + y1) / 2, p[1]], [q[0], (y0 + y1) / 2, q[1]], w, y1 - y0);
      };
    solid.use(0xdedcd4, 'plain');
    box(0, length, 0, QUAY, height, width);
    solid.use(0xefeeea, 'paint');
    box(-0.25, length + 0.25, 0, height, height + 0.14, width + 0.5);
    const doors = Math.round(length / 2.6);
    for (let i = 0; i < doors; i++)
      for (const s of [-1, 1]) {
        const u = ((i + 0.5) / doors) * length;
        solid.use(0xc9ccc9, 'paint');
        box(u - 1.05, u + 1.05, s * (width / 2 + 0.01), QUAY + 0.05, height - 0.35, 0.05);
        solid.use(0x9fa4a3, 'paint');
        for (let k = 0; k < 7; k++) box(u - 1.05, u + 1.05, s * (width / 2 + 0.04), QUAY + 0.3 + k * 0.3, QUAY + 0.33 + k * 0.3, 0.03);
      }
    for (const [u, v] of [[-0.02, 0.7], [length + 0.02, -0.7]]) {
      const [p, q] = [at(u, v - 0.5), at(u, v + 0.5)];
      solid.use(0x7d8587, 'paint');
      solid.beam([p[0], 1.2, p[1]], [q[0], 1.2, q[1]], 0.05, 2.1);
      const [r, s] = [at(u, -v - 0.45), at(u, -v + 0.45)];
      solid.use(0x555b5d, 'metal');
      for (let k = 0; k < 6; k++) solid.beam([r[0], 1.7 + k * 0.1, r[1]], [s[0], 1.7 + k * 0.1, s[1]], 0.07, 0.05);
    }
    const c = [at(0, -width / 2), at(length, -width / 2), at(length, width / 2), at(0, width / 2)];
    for (let i = 0; i < 4; i++) wall(...c[i], ...c[(i + 1) % 4]);
  }
}

/** Concrete parapets in lengths of about 9 m. */
export function buildParapets(mine, solid, wall) {
  for (const { line, y1, width } of PARAPETS)
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]],
        n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)),
        at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      for (let k = 0; k < n; k++) {
        const [p, q] = [at(k / n), at((k + 1) / n - 0.004)];
        if (!mine((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)) continue;
        solid.use(hash(k, i) < 0.5 ? 0xb0ab9f : 0xa8a397, 'plain');
        solid.beam([p[0], y1 / 2, p[1]], [q[0], y1 / 2, q[1]], width, y1);
        for (const s of [-1, 1]) wall(p[0] + (s * width) / 2, p[1], q[0] + (s * width) / 2, q[1]);
      }
    }
}

export function buildBenches(mine, solid, wall) {
  solid.use(0x9a9488, 'plain');
  for (const [a, b] of ABUTMENTS) if (mine(...a)) solid.beam([a[0], WATER + 0.4, a[1]], [b[0], WATER + 0.4, b[1]], 0.5, 2.6);
  for (const line of BENCHES)
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      if (!mine(...a)) continue;
      solid.use(0xd9d6cd, 'plain');
      solid.beam([a[0], QUAY + 0.26, a[1]], [b[0], QUAY + 0.26, b[1]], 0.9, 0.42);
      solid.use(0x55524c, 'plain');
      solid.beam([a[0], QUAY + 0.05, a[1]], [b[0], QUAY + 0.05, b[1]], 0.6, 0.14);
      wall(...a, ...b);
    }
}

/** Fenders, a stair with a bridge to the ship and the gatehouse beside it at the largest berth. */
export function buildShipside(mine, solid, wall) {
  const { edge, fenders, stair } = SHIPSIDE,
    [a, b] = edge,
    length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    ux = (b[0] - a[0]) / length,
    uz = (b[1] - a[1]) / length,
    at = (p, u, v) => [p[0] + ux * u + uz * v, p[1] + uz * u - ux * v],
    box = (u0, u1, v, y0, y1, width) => {
      const [p, q] = [at(stair, u0, v), at(stair, u1, v)];
      solid.beam([p[0], (y0 + y1) / 2, p[1]], [q[0], (y0 + y1) / 2, q[1]], width, y1 - y0);
    };
  for (let i = 0; i < fenders; i++) {
    const p = at(a, ((i + 0.5) / fenders) * length, 0.46);
    if (!mine(...p)) continue;
    const ends = [-1.15, 1.15].map(u => [p[0] + ux * u, p[1] + uz * u]);
    solid.use(0x17191b, 'rubber');
    for (let k = 0; k < 4; k++) {
      const turn = (k * Math.PI) / 4,
        [w, h] = [Math.abs(Math.cos(turn)) * 0.84 + 0.05 + Math.abs(Math.sin(turn)) * 0.3, Math.abs(Math.sin(turn)) * 0.84 + 0.05 + Math.abs(Math.cos(turn)) * 0.3];
      solid.beam([ends[0][0], WATER + 0.12, ends[0][1]], [ends[1][0], WATER + 0.12, ends[1][1]], w, h);
    }
    solid.use(0x8b8f91, 'metal');
    for (const e of ends) solid.post(e[0] - uz * 0.3, WATER + 0.3, QUAY, e[1] + ux * 0.3, 0.035);
  }
  if (!mine(...stair)) return;
  const steps = 13,
    top = 2.75;
  solid.use(STEEL, 'metal');
  for (let i = 0; i < steps; i++) box(-4.2 + i * 0.27, -3.94 + i * 0.27, -1.1, QUAY + ((i + 0.6) * top) / steps, QUAY + ((i + 1) * top) / steps, 1.1);
  box(-0.7, 0.9, -1.1, QUAY + top - 0.08, QUAY + top, 1.3);
  for (const u of [-0.62, 0.82]) for (const v of [-1.68, -0.52]) box(u - 0.04, u + 0.04, v, QUAY, QUAY + top + 1.05, 0.08);
  box(-0.7, 0.9, -1.72, QUAY + top + 1, QUAY + top + 1.05, 0.05);
  const bridge = [at(stair, 0.1, -0.45), at(stair, 0.1, 1.1)];
  solid.beam([bridge[0][0], QUAY + top - 0.04, bridge[0][1]], [bridge[1][0], QUAY + top + 0.1, bridge[1][1]], 0.9, 0.08);
  for (const v of [-1.66, -0.56]) {
    const [p, q] = [at(stair, -4.2, v), at(stair, -0.66, v)];
    solid.beam([p[0], QUAY + 1.05, p[1]], [q[0], QUAY + top + 1, q[1]], 0.05, 0.05);
    solid.beam([p[0], QUAY + 0.55, p[1]], [q[0], QUAY + top + 0.5, q[1]], 0.03, 0.03);
    for (let i = 0; i < 5; i++) {
      const f = i / 4,
        r = at(stair, -4.2 + 3.54 * f, v);
      solid.post(r[0], QUAY + top * f, QUAY + 1.05 + (top - 0.05) * f, r[1], 0.045);
    }
  }
  solid.use(0xe9e8e3, 'paint');
  box(-8.4, -6.1, -2.4, QUAY + 0.08, 2.5, 2.2);
  solid.use(0x2b3f52, 'paint');
  box(-8.7, -5.8, -2.4, 2.5, 2.62, 2.9);
  solid.use(0x1c2327, 'glass');
  box(-8.1, -6.4, -2.4, 1.15, 2.15, 2.24);
  box(-6.12, -6.05, -2.4, 1.15, 2.15, 1.5);
  solid.use(0xfff1d6, 'glow');
  box(-8, -6.5, -1.2, 2.42, 2.48, 0.2);
  for (const [u, v, w, z] of [[-8.4, -3.5, -6.1, -3.5], [-6.1, -3.5, -6.1, -1.3], [-6.1, -1.3, -8.4, -1.3], [-8.4, -1.3, -8.4, -3.5], [-4.2, -1.7, 0.9, -1.7], [-4.2, -0.5, 0.9, -0.5]]) wall(...at(stair, u, v), ...at(stair, w, z));
}

/** The slab over the gap between the head of the climb by Hotel W and the roof of the mole, with a parapet on both sides. */
export function buildLanding(mine, solid, flat) {
  if (!mine(...landing.a)) return;
  const y = landing.y0,
    [w0, e0, e1, w1] = landing.corners;
  flat.face(landing.corners.map(([x, z]) => [x, y + 0.03, z, x * landing.ux + z * landing.uz, z * landing.ux - x * landing.uz]), 0xa7a298, [2.4, 0]);
  solid.use(0xb3aea2, 'plain');
  for (const [a, b] of [[w0, w1], [e0, e1], [e1, seaward]]) solid.beam([a[0], y + 0.3, a[1]], [b[0], y + 0.3, b[1]], 0.35, 1.6);
}
