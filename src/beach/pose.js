import { shape } from '../people/pose.js';
const PI = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  own = (s, i) => {
    const q = sin((s * 7.3 + i) * 127.1) * 43758.5453;
    return q - Math.floor(q);
  };
/** A foot of a leg that lies on its heel: the toes up and falling outwards. */
const heel = (k, x, z, s, i, y = 0.065) => {
  const o = 0.25 + 0.45 * own(s, i),
    sg = k ? 1 : -1;
  return {
    at: [sg * x, y, z],
    knee: [sg * o * 0.5, 1, 0],
    sole: [1.02 - 0.2 * own(s, i + 1), -sg * o * 0.9, 0],
    side: [sg * cos(o * 0.5), -sin(o * 0.5), 0],
  };
};
const flat = (k, x, z, turn = 0.15) => {
  const sg = k ? 1 : -1;
  return { at: [sg * x, 0.075, z], knee: [sg * 0.16, 1, -0.25], sole: [0, -sg * turn, 0] };
};
const hand = (k, x, y, z, elbow, palm, way, grip) => {
  const sg = k ? 1 : -1;
  return {
    at: [sg * x, y, z],
    elbow: [sg * elbow[0], elbow[1], elbow[2]],
    palm: [sg * palm[0], palm[1], palm[2]],
    way: way && [sg * way[0], way[1], way[2]],
    grip,
  };
};

export const POSES = {
  /** On the back, feet to the front (-z). */
  back(t, s) {
    const br = sin(t * 1.35 + s * 9) * 0.008,
      v = own(s, 1),
      bent = own(s, 2),
      turn = (own(s, 3) - 0.5) * 1.1,
      rest = (k) =>
        hand(k, 0.27 + 0.07 * own(s, 5 + k), 0.05, 0.04 + 0.08 * own(s, 7 + k), [1, -0.1, 0.35], [-0.35, -1, 0], [0.15, -0.1, -1], [0.18, 0.28]),
      head = (k) => hand(k, 0.1, 0.13, 0.7, [1, 0.15, 0.45], [0, 1, 0], [-0.8, 0.1, 0.3], [0.3, 0.3]),
      brow = (k) => hand(k, 0.03, 0.27, 0.7, [1, 0.75, 0.1], [0, -0.6, 0.8], [-1, 0.05, 0.1], [0.1, 0.2]);
    return {
      hip: [0, 0.115, 0],
      turn: [PI / 2 - 0.04, 0, 0],
      bend: [
        [0.03 + br, 0, 0],
        [-0.02 + br, 0, 0],
        [-0.03 - br, 0, 0],
        [-0.1, turn * 0.35, 0],
        [-0.1, turn * 0.65, (own(s, 4) - 0.5) * 0.2],
      ],
      foot: [0, 1].map((k) => ((k ? bent > 0.72 : bent < 0.2) ? flat(k, 0.12, -0.44) : heel(k, 0.1 + 0.07 * own(s, 9 + k), -0.85, s, 11 + k))),
      hand: v < 0.3 ? [head(0), head(1)] : v < 0.52 ? [rest(0), brow(1)] : v < 0.66 ? [head(0), rest(1)] : [rest(0), rest(1)],
    };
  },
  /** On the front, head to the front, cheek on the hands. */
  front(t, s) {
    const br = sin(t * 1.3 + s * 9) * 0.008,
      side = own(s, 1) < 0.5 ? -1 : 1,
      low = own(s, 2) < 0.35,
      legs = own(s, 3) > 0.7 ? sin(t * 0.9 + s) * 0.06 + 0.3 : 0;
    return {
      hip: [0, 0.115, 0],
      turn: [-PI / 2 + 0.02, 0, 0],
      bend: [
        [0.05 + br, 0, 0],
        [0.04, 0, 0],
        [0.03 - br, 0, 0],
        [0.14, side * 0.55, 0],
        [0.02, side * 0.78, 0],
      ],
      foot: [0, 1].map((k) => ({
        at: [(k ? 1 : -1) * (0.08 + 0.05 * own(s, 5 + k)), legs && k ? 0.12 + legs : 0.1, legs && k ? 0.74 : 0.84],
        knee: [0, -1, 0],
        sole: [legs && k ? -1.9 : -2.42, (k ? -1 : 1) * 0.22, 0],
      })),
      hand: [0, 1].map((k) =>
        low
          ? hand(k, 0.33, 0.045, 0.2, [1, 0.1, 0.1], [-0.1, 0.9, -0.2], [0.1, -0.1, 1], [0.3, 0.5])
          : hand(k, -0.05 + 0.07 * k, 0.05 + 0.025 * k, -0.66, [1, -0.2, 0.1], [0, -1, 0], [-1, 0, -0.25], [0.05, 0.1])
      ),
    };
  },
  /** On the front, up on both elbows: with a book, or looking about. */
  elbows(t, s) {
    const look = sin(t * 0.23 + s * 5) * 0.25,
      kick = [sin(t * 1.1 + s) * 0.12, sin(t * 1.1 + s + 2.2) * 0.12];
    return {
      hip: [0, 0.11, 0],
      turn: [-PI / 2 + 0.1, 0, 0],
      bend: [
        [0.18, 0, 0],
        [0.24, 0, 0],
        [0.22, 0, 0],
        [0.26, look * 0.4, 0],
        [0.12 + 0.12 * own(s, 4), look * 0.6, 0],
      ],
      foot: [0, 1].map((k) => ({ at: [(k ? 1 : -1) * 0.06, 0.42 + kick[k] * 0.5, 0.6 + kick[k]], knee: [0, -1, 0.2], sole: [-1.25, 0, 0] })),
      hand: [0, 1].map((k) => hand(k, 0.06, 0.075, -0.6, [0.55, -1, 0.1], [-0.35, -0.5, -0.1], [-0.45, 0.1, -1], [0.15, 0.25])),
    };
  },
  /** Sitting, legs out, leaning back on the hands. */
  sit(t, s) {
    const look = sin(t * 0.19 + s * 3) * 0.6 + (own(s, 1) - 0.5) * 0.5,
      br = sin(t * 1.4 + s) * 0.006,
      bent = own(s, 2);
    return {
      hip: [0, 0.105, 0],
      turn: [0.42, 0, 0],
      bend: [
        [-0.1 + br, 0, 0],
        [-0.1, 0, 0],
        [-0.04, look * 0.08, 0],
        [-0.1, look * 0.4, 0],
        [-0.02, look * 0.6, 0],
      ],
      foot: [0, 1].map((k) => ((k ? bent > 0.45 : bent < 0.25) ? flat(k, 0.13, -0.52) : heel(k, 0.09 + 0.06 * own(s, 5 + k), -0.84, s, 7 + k))),
      hand: [0, 1].map((k) => hand(k, 0.27 + 0.05 * own(s, 9 + k), 0.05, 0.36, [0.35, 0.1, 1], [0, -1, 0], [0.35, -0.05, 1], [-0.15, -0.1])),
    };
  },
  /** Sitting with the arms round the knees. */
  hug(t, s) {
    const look = sin(t * 0.21 + s * 4) * 0.55,
      br = sin(t * 1.4 + s) * 0.006;
    return {
      hip: [0, 0.105, 0],
      turn: [-0.08, 0, 0],
      bend: [
        [-0.17 + br, 0, 0],
        [-0.18, 0, 0],
        [-0.14, look * 0.06, 0],
        [0.08, look * 0.4, 0],
        [0.14, look * 0.6, 0],
      ],
      foot: [flat(0, 0.1, -0.44, 0.12), flat(1, 0.1, -0.47, 0.12)],
      hand: [
        hand(0, -0.02, 0.34, -0.45, [1, -0.5, 0.1], [-0.2, 0, 1], [-1, -0.12, 0], [0.35, 0.4]),
        hand(1, 0.05, 0.31, -0.44, [1, -0.5, 0.1], [-0.2, 0, 1], [-1, -0.12, 0.05], [0.35, 0.4]),
      ],
    };
  },
  /** Cross-legged, busy with something in the lap or talking. */
  cross(t, s) {
    const look = sin(t * 0.25 + s * 4) * 0.5,
      busy = own(s, 3) < 0.5,
      g = sin(t * 1.9 + s) * 0.03;
    return {
      hip: [0, 0.11, 0],
      turn: [0.06, 0, 0],
      bend: [
        [-0.09, 0, 0],
        [-0.1, 0, 0],
        [-0.08, look * 0.08, 0],
        [busy ? -0.18 : 0.02, look * (busy ? 0.1 : 0.4), 0],
        [busy ? -0.24 : 0.04, look * (busy ? 0.1 : 0.6), 0],
      ],
      foot: [
        { at: [0.12, 0.07, -0.27], knee: [-1, 0.28, -0.25], sole: [0.3, -1.25, -0.75], side: [-0.2, -0.9, 0.2] },
        { at: [-0.12, 0.07, -0.36], knee: [1, 0.28, -0.25], sole: [0.3, 1.25, 0.75], side: [0.2, 0.9, 0.2] },
      ],
      hand: busy
        ? [
            hand(0, 0.07, 0.3, -0.33, [0.8, -0.6, 0.5], [-0.3, 0.9, 0.4], [-0.4, 0.35, -0.9], [0.3, 0.4]),
            hand(1, 0.07 + g, 0.33 + g, -0.33, [0.8, -0.6, 0.5], [-0.4, -0.6, 0.3], [-0.5, 0, -0.9], [0.3, 0.4]),
          ]
        : [
            hand(0, 0.33, 0.27, -0.27, [0.7, -0.2, 0.7], [0, -1, 0], [0.1, -0.35, -1], [0.1, 0.2]),
            hand(1, 0.24 + g, 0.42 + g * 2, -0.34, [0.6, -1, 0.3], [-0.5, 0.7, 0], [-0.1, 0.35, -1], [-0.05, 0.1]),
          ],
    };
  },
  /** On a lounger with a raised back (src/models/platja_gandula.js). */
  lounge(t, s) {
    const br = sin(t * 1.3 + s * 7) * 0.007,
      turn = (own(s, 1) - 0.5) * 0.9,
      bent = own(s, 2),
      v = own(s, 3),
      rest = (k) => hand(k, 0.2 + 0.05 * own(s, 5 + k), 0.45, -0.02, [1, 0.1, 0.5], [-0.5, -1, 0], [-0.2, -0.1, -1], [0.18, 0.28]);
    return {
      hip: [0, 0.445, 0.12],
      turn: [0.98, 0, 0],
      bend: [
        [-0.03 + br, 0, 0],
        [-0.02, 0, 0],
        [0, 0, 0],
        [-0.12, turn * 0.4, 0],
        [-0.1, turn * 0.6, 0],
      ],
      foot: [0, 1].map((k) =>
        (k ? bent > 0.66 : bent < 0.16)
          ? { ...flat(k, 0.11, -0.36), at: [(k ? 1 : -1) * 0.11, 0.41, -0.36] }
          : heel(k, 0.09 + 0.04 * own(s, 9 + k), -0.73, s, 11 + k, 0.4)
      ),
      hand:
        v < 0.3
          ? [0, 1].map((k) => hand(k, 0.12, 1.0, 0.68, [1, 0.5, 0.3], [0, 0.5, -1], [-0.8, 0.1, 0.2], [0.3, 0.3]))
          : v < 0.55
            ? [0, 1].map((k) => hand(k, 0.07, 0.72, -0.03, [0.9, -0.7, 0.2], [-0.4, 0, 0.9], [-0.3, 0.9, 0.25], [0.35, 0.5]))
            : [rest(0), rest(1)],
    };
  },
  /** Kneeling behind the seated player. The hands reach forward to shoulder height in metres. */
  knead(t, s, o = {}) {
    const w = t * 2.1 + s,
      a = sin(w) * 0.5 + 0.5,
      sway = sin(w) * 0.05,
      reach = o.reach ?? 0.48,
      high = o.high ?? 0.95;
    return {
      hip: [0, 0.43, 0.06],
      turn: [-0.05 - a * 0.07, 0, 0],
      bend: [
        [-0.04 - a * 0.03, 0, 0],
        [-0.04 - a * 0.03, 0, 0],
        [-0.09, 0, 0],
        [0.05, 0, 0],
        [-0.08, sway, 0],
      ],
      foot: [0, 1].map((k) => ({ at: [(k ? 1 : -1) * 0.13, 0.07, 0.37], knee: [(k ? 1 : -1) * 0.35, -0.4, -1], sole: [-2.15, 0, 0] })),
      hand: [0, 1].map((k) =>
        hand(
          k,
          0.15 + 0.03 * sin(w + k * PI),
          high + 0.018 * cos(w + k * PI),
          -reach - 0.025 * sin(w + k * 2.4),
          [0.8, 0.25, 0.35],
          [0, -1, 0],
          [-0.35, -0.12, -1],
          [-0.05, 0.12]
        )
      ),
    };
  },
  /** Front crawl along -z; y = 0 is the surface. */
  crawl(t, s) {
    const w = t * 2.7 + s * 6,
      breath = sin(w * 0.5 + 0.4) > 0.55 ? 1 : 0,
      roll = sin(w) * 0.42,
      kick = (k) => sin(w * 3 + k * PI) * 0.11;
    const arm = (k) => {
      const a = w + (k ? PI : 0) + PI / 2,
        over = sin(a),
        f = cos(a);
      return over > 0
        ? {
            at: [(k ? 1 : -1) * (0.21 + 0.12 * over), 0.04 + 0.33 * over, -0.5 - f * 0.42],
            elbow: [(k ? 1 : -1) * 0.7, 1, 0.1],
            palm: [(k ? 1 : -1) * -0.2, -0.8, 0.5],
            way: [0, -0.35 * (f > 0 ? 1 : 0.2), -1],
            grip: [-0.1, 0],
          }
        : {
            at: [(k ? 1 : -1) * 0.15, -0.1 + 0.46 * over, -0.5 - f * 0.44],
            elbow: [(k ? 1 : -1) * 1, 0.3, 0],
            palm: [0, -0.2, 1],
            way: [0, -1, -0.1],
            grip: [-0.1, 0],
          };
    };
    return {
      hip: [0, -0.075 + 0.015 * sin(w * 2), 0],
      turn: [-PI / 2 + 0.03, 0, roll * 0.45],
      bend: [
        [0.03, 0, 0],
        [0.03, roll * 0.2, 0],
        [0.03, roll * 0.3, 0],
        [0.24, breath * 0.5, 0],
        [0.22, breath * 0.75, 0],
      ],
      foot: [0, 1].map((k) => ({ at: [(k ? 1 : -1) * 0.09, -0.16 + kick(k), 0.84], knee: [0, -1, 0], sole: [-2.5 + kick(k), 0, 0] })),
      hand: [arm(0), arm(1)],
    };
  },
  /** Breast stroke with the head out of the water; y = 0 is the surface. */
  breast(t, s) {
    const w = (t * 0.62 + s) % 1,
      pull = w < 0.45 ? sin((w / 0.45) * PI) : 0,
      out = w < 0.3 ? w / 0.3 : w < 0.45 ? 1 - (w - 0.3) / 0.15 : 0,
      frog = w > 0.35 && w < 0.85 ? sin(((w - 0.35) / 0.5) * PI) : 0,
      bob = 0.03 * sin(w * 2 * PI);
    return {
      hip: [0, -0.25 - 0.04 * pull, 0.1],
      turn: [-PI / 2 + 0.34 + 0.14 * pull, 0, 0],
      bend: [
        [0.12, 0, 0],
        [0.14, 0, 0],
        [0.16, 0, 0],
        [0.34, 0, 0],
        [0.22 + bob, sin(t * 0.3 + s * 3) * 0.3, 0],
      ],
      foot: [0, 1].map((k) => ({
        at: [(k ? 1 : -1) * (0.08 + 0.26 * frog), -0.46, 0.9 - 0.38 * frog],
        knee: [(k ? 1 : -1) * (0.2 + frog), -0.7, -0.4],
        sole: [-2.2 + 1.1 * frog, (k ? -1 : 1) * frog * 0.8, 0],
      })),
      hand: [0, 1].map((k) => ({
        at: [(k ? 1 : -1) * (0.05 + 0.4 * out + 0.05 * pull), -0.15 - 0.13 * pull, -0.9 + 0.38 * (w < 0.3 ? out * 0.55 : pull)],
        elbow: [(k ? 1 : -1) * 1, 0.1, 0.2],
        palm: [(k ? 1 : -1) * 0.4, -0.8, 0.5],
        way: [(k ? 1 : -1) * 0.1, -0.2, -1],
        grip: [-0.15, -0.05],
      })),
    };
  },
  /** Upright in deep water, hands stirring just below the surface; y = 0 is the surface. */
  tread(t, s) {
    const w = t * 2.2 + s * 5,
      look = sin(t * 0.27 + s * 2) * 0.8;
    return {
      hip: [0, -0.64 + 0.025 * sin(w * 0.7), 0],
      turn: [-0.1, 0, 0],
      bend: [
        [-0.03, 0, 0],
        [0, 0, 0],
        [0.03, look * 0.1, 0],
        [0.05, look * 0.4, 0],
        [0.08, look * 0.6, 0],
      ],
      foot: [0, 1].map((k) => ({
        at: [(k ? 1 : -1) * (0.13 + 0.06 * sin(w + k * PI)), -1.36 + 0.1 * cos(w + k * PI), -0.12 + 0.2 * sin(w + k * PI)],
        knee: [(k ? 1 : -1) * 0.3, 0.2, -1],
        sole: [-0.7, 0, 0],
      })),
      hand: [0, 1].map((k) => ({
        at: [(k ? 1 : -1) * (0.38 + 0.12 * sin(w)), -0.24 + 0.05 * sin(w * 0.5 + k), -0.32 + 0.07 * cos(w + k)],
        elbow: [(k ? 1 : -1) * 1, -0.5, 0.4],
        palm: [(k ? -1 : 1) * 0.3 * cos(w), -1, 0],
        way: [(k ? 1 : -1) * 0.5, 0, -1],
        grip: [-0.15, 0],
      })),
    };
  },
};
/** Works out one person in a pose of POSES. s: { t, seed } and what the pose itself asks for. out: twelve numbers a bone. */
export const lay = (body, pose, s, out) => shape(body, POSES[pose](s.t, s.seed, s), out);
