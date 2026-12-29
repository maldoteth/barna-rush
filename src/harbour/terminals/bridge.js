import { group, frame, rad, structure, sides, steel, graphite, concrete, white, glass } from './structure.js';

const centre = frame(949.1, 2452.4, 25.75);
const deck = 20.3, hinge = 54.5, end = hinge + 14;
export const bridgePath = [
  [435.46, 2202.63, 0], [445.12, 2208.94, 0], [509.54, 2240.08, 2.4], [638.32, 2302.65, 10.6],
  [805, 2382.9, 19.5], [...centre(-88, 0), deck], [...centre(-end, 0), deck], [...centre(end, 0), deck],
  [1028.63, 2488.85, deck], [1037.06, 2494.39, 20], [1046.13, 2501.45, 19.6], [1055.03, 2511.3, 18.9],
  [1062.56, 2521.88, 18.2], [1069.6, 2535.97, 17.3], [1075.13, 2550.13, 16.3], [1077.54, 2564.65, 15.4],
  [1077.37, 2578.51, 14.5], [1076.32, 2594.45, 13.4], [1069.08, 2615.13, 12], [988.09, 2783.84, .2], [984.46, 2791.42, 0],
];

const spans = bridgePath.slice(1).map(([x, z, y], i) => {
  const [a, b, h] = bridgePath[i], dx = x - a, dz = z - b, length = Math.hypot(dx, dz);
  return { a, b, h, dx, dz, dy: y - h, length, angle: Math.atan2(dz, dx), moving: i === 6 };
});

/** Closed road height in metres. Outside its 13 m deck the street keeps its own grade. */
export function bridgeHeight(x, z) {
  if (x < 430 || x > 1086 || z < 2196 || z > 2798) return;
  for (const { a, b, h, dx, dz, dy, length } of spans) {
    const t = ((x - a) * dx + (z - b) * dz) / (length * length);
    if (t >= -.75 / length && t <= 1 + .75 / length && Math.abs((x - a) * dz - (z - b) * dx) <= 6.5 * length)
      return h + dy * Math.max(0, Math.min(1, t));
  }
}

function roadway(s, point, length, moving) {
  const { beam, detail } = s;
  const line = (z, y, w, h, color) => beam(point(0, y, z), point(length, y, z), w, h, color);
  line(0, -.92, 9.5, 1.55, moving ? 0x97a4ab : concrete);
  line(0, -.16, 13, .29, 0x5c6061);
  line(0, .003, .13, .012, white);
  for (const sign of sides) {
    line(sign * 4, .005, .15, .012, white);
    line(sign * 5.4, .05, 2.2, .28, 0xcccbc3);
    line(sign * 6.45, -.21, .22, .82, white);
    line(sign * 6.38, 1.33, .11, .13, steel);
    line(sign * 4.42, .68, .18, .35, 0xa2adb0);
    detail(() => {
      for (const y of [.57, .95]) line(sign * 6.38, y, .06, .07, steel);
      for (let d = 0; d < length; d += 3.8) {
        beam(point(d, .17, sign * 6.38), point(d, 1.34, sign * 6.38), .085, .085, steel);
        beam(point(d, .17, sign * 4.46), point(d, .68, sign * 4.46), .13, .13, steel);
      }
    });
  }
}

function approach(s) {
  let pier = 65, lamp = 17;
  for (const [i, span] of spans.entries()) {
    const { a, b, h, angle, dx, dy, dz, length } = span;
    if (Math.max(h, h + dy) <= .2) continue;
    if (span.moving) {
      pier = 45;
      continue;
    }
    const point = (d, y, w) => {
      const neighbour = spans[d === 0 ? i - 1 : i + 1];
      const inset = (d === 0 || d === length) && neighbour ? Math.tan((neighbour.angle - angle) / 2) * w : 0;
      return [a + ((d - inset) * dx - w * dz) / length, h + dy * d / length + y, b + ((d - inset) * dz + w * dx) / length];
    };
    roadway(s, point, length, false);
    s.quad(point(0, -.01, -6.5), point(0, -.01, 6.5), point(length, -.01, 6.5), point(length, -.01, -6.5), 0x5c6061);
    for (; pier < length; pier += 54) {
      const [x, y, z] = point(pier, -1.6, 0);
      if (y < 1) continue;
      s.cyl(1.45, 1.6, y * .52 + .1, concrete, 12, x, y * .26, z);
      for (const side of sides) s.beam([x, y * .44, z], point(pier + side * Math.min(y * .44, 8), -1.36, 0), 2.9, 1.5, concrete);
    }
    pier -= length;
    for (; lamp < length; lamp += 27) {
      for (const sign of sides) {
        const pos = (y, offset = 0) => point(lamp, y, sign * (6.15 - offset));
        s.beam(pos(.16), pos(6.6), .14, .14, steel);
        s.beam(pos(6.48), pos(6.86, 1.65), .15, .16, steel);
        s.beam(pos(6.86, 1.31), pos(6.86, 2.4), .42, .16, graphite);
        s.light(() => s.beam(pos(6.72, 1.33), pos(6.72, 2.36), .37, .16, 0xffe6bc));
      }
    }
    lamp -= length;
  }
}

function leaf(g, materials) {
  const s = structure(g, materials), { box, beam, cyl } = s;
  roadway(s, (d, y, z) => [d - 14, y, z], end, true);
  box(13.8, 2.6, 18, white, -7, -1.83, 0);
  for (const sign of sides) {
    const top = [3.8, 13.9, sign * 1.95];
    beam([-12, .13, sign * 8.22], top, 1.48, 1.65, white);
    beam([.4, .1, sign * 7.7], top, 1.6, 1.88, white);
    beam(top, [39, -.22, sign * 6.33], .95, .88, white);
    beam([-13.5, -.43, sign * 7.48], [5, -.43, sign * 7.48], 2.75, 1.26, white);
    beam([4, -1.28, sign * 5], [52, -.86, sign * 5], .55, .91, white);
    cyl(1.34, 1.34, 1, graphite, 16, 0, -1.3, sign * 8.55, Math.PI / 2);
    cyl(.99, .99, 1.1, steel, 16, 0, -1.3, sign * 8.55, Math.PI / 2);
  }
  box(1.6, 1.4, 4.7, white, 3.8, 13.9, 0);
  s.light(() => box(.42, .42, .42, 0xff352a, 3.8, 14.76, 0));
  s.finish();
}

export function buildBridge(root, materials) {
  const parent = group(root), road = structure(parent, materials);
  approach(road);
  road.finish();
  const pivot = group(parent, ...centre(0, 0), 25.75);
  const s = structure(pivot, materials), { box, cyl, beam } = s;
  const leaves = [], gates = [];
  const red = group(pivot), green = group(pivot);
  const stop = structure(red, { body: materials.signal }), go = structure(green, { body: materials.signal });
  for (const sign of sides) {
    const pier = sign * hinge;
    box(18, 5, 29, concrete, pier + sign * 4, .2, 0);
    box(19, .62, 30, 0x938f86, pier + sign * 4, 2.7, 0);
    for (const side of sides) {
      const x = 56 * sign, z = 31 * side;
      cyl(10.2, 10.3, 5.3, concrete, 24, x, -.25, z);
      cyl(10.35, 10.35, .9, graphite, 24, x, -.59, z);
      cyl(.32, .48, 5, steel, 8, x, 4.88, z);
      s.light(() => cyl(.43, .43, .72, sign > 0 ? 0x43f59b : 0xff4035, 8, x, 7.66, z));
      beam([pier + sign * 2, 2, side * 10.1], [pier + sign * 6, 19.9, side * 10.1], 2.12, 11, concrete);
      for (let j = 0; j < 6; j++) box(11 + j * 1.3, .46, 2.55, 0xd4d0c3, pier + sign * (3 + j * .62), 4.2 + j * 2.95, side * 10.05);
    }
    box(4.4, 16, 22, concrete, pier + sign * 16.25, 10.2, 0);
    const wing = group(pivot, pier, 0, sign > 0 ? 180 : 0, deck);
    leaf(wing, materials);
    leaves.push(wing);
    const x = sign * 85, z = -sign * 4.96;
    box(.8, 1.5, .76, 0xd95034, x, deck + .81, z);
    const pole = x + sign * 2;
    box(.22, 6.8, .22, graphite, pole, deck + 3.5, z);
    box(.24, .24, 3.45, graphite, pole, deck + 6.73, z + sign * 1.66);
    for (const [v, h] of [[z, 3.8], [z + sign * 3, 6.1]]) {
      box(.44, 1.34, .78, graphite, pole, deck + h, v);
      for (const state of sides) {
        const args = [12, pole + sign * .27, deck + h + state * .31, v, 0, 0, Math.PI / 2];
        cyl(.255, .255, .14, 0x18202a, ...args);
        const on = state === 1 ? stop : go;
        on.cyl(.224, .224, .22, state === 1 ? 0xff1d15 : 0x26ff74, ...args);
      }
    }
    box(.49, .03, 8, white, x + sign * 4.8, deck + .022, 0);
    const gate = group(pivot, x, z, sign > 0 ? 90 : -90, deck + 1.33);
    const arm = structure(gate, materials);
    for (let i = 0; i < 16; i++) arm.box(.57, .18, .14, i % 2 ? white : 0xca3628, .57 * (i + .5), 0, 0);
    arm.finish();
    gates.push(gate);
  }
  box(7.5, 4.4, 5.1, white, 71, deck + 2, -8.7);
  box(7.7, 1.9, 5.3, glass, 71, deck + 2.75, -8.7);
  box(8.7, .45, 6.1, white, 71, deck + 4.47, -8.7);
  s.finish();
  stop.finish();
  go.finish();
  return fraction => {
    red.visible = fraction > 0;
    green.visible = !red.visible;
    for (const wing of leaves) wing.rotation.z = Math.max(0, (fraction - .045) / .955) * 78 * rad;
    for (const gate of gates) gate.rotation.z = Math.max(0, 1 - fraction / .045) * 87 * rad;
  };
}
