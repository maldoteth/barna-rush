import { group, structure, sides, white, glass, steel, graphite, concrete } from './structure.js';

const pipe = 0xc3b89f, safety = 0xe7a245, rust = 0x944f37;

function hall(s, x, z, width, length, eaves, ridge, color, roof = white) {
  const { box, quad, beam } = s;
  const front = z + length / 2, rear = z - length / 2;
  box(width, eaves, length, color, x, eaves / 2, z);
  for (const sign of sides) {
    const u = x + sign * width / 2, v = z + sign * length / 2;
    quad([x, ridge, rear], [x, ridge, front], [u, eaves, front], [u, eaves, rear], roof);
    quad([x - width / 2, eaves, v], [x, ridge, v], [x + width / 2, eaves, v], [x, eaves, v], color);
    box(.48, .54, length, steel, u, eaves, z);
    for (let j = -1; j <= 1; j++) {
      const a = x + width * .27 * j;
      box(6.7, 5.7, .61, graphite, a, 2.92, v);
      box(6.2, 5.3, .65, 0x838887, a, 2.73, v);
      box(7.5, .37, 2, white, a, 5.94, v);
    }
    for (let d = rear + 9; d < front; d += 16) {
      beam([x, ridge + .1, d], [u, eaves + .1, d], 1.73, .21, 0xa2adae);
      box(.38, eaves, .47, 0xc7c9c4, u, eaves / 2, d);
    }
  }
  box(1.7, .77, length + 1, steel, x, ridge, z);
}

function conveyor(s, a, b, color) {
  const { beam, detail } = s;
  const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz);
  const point = (t, y, d) => [a[0] + t * dx - d * dz / len, a[1] + t * (b[1] - a[1]) + y, a[2] + t * dz + d * dx / len];
  beam(a, b, 3.2, 2.3, color);
  beam(point(0, 1.23, 0), point(1, 1.23, 0), 3.8, .25, white);
  for (const side of sides) {
    beam(point(0, -1.16, side * 1.7), point(1, -1.16, side * 1.7), .32, .39, graphite);
    beam(point(0, 1.22, side * 1.84), point(1, 1.22, side * 1.84), .18, .24, safety);
    detail(() => {
      const n = Math.round(len / 5);
      for (let i = 0; i < n; i++) beam(point(i / n, i % 2 ? 1 : -1, side * 1.7), point((i + 1) / n, i % 2 ? -1 : 1, side * 1.7), .23, .27, graphite);
    });
  }
}

function contradic(root, materials) {
  const s = structure(group(root, 290, 2990, 26.1), materials);
  hall(s, 58, -45, 122, 44, 13, 17, 0xbaa98c, 0xc1bba8);
  hall(s, 96, -135, 147, 42, 12, 14, 0xc2bbb0);
  for (let i = 0; i < 10; i++) s.box(10, .45, 14, 0x435569, 32 + 14 * i, 13.93, -125, .09);
  for (const x of [165, 205]) {
    hall(s, x, -5, 23, 96, 20, 27, 0xa98b6f, 0x9b785e);
    conveyor(s, [x, 29, -70], [x, 29, 48], white);
  }
  for (const x of [52, 68, 91, 107, 123]) for (const z of [14, 30, 46]) {
    const h = x < 90 ? 39 : 33;
    s.cyl(7.81, 7.81, h, x % 4 ? 0xc0ad8e : 0xccbea6, 16, x, h / 2, z);
    s.cyl(1, 7.89, 2.1, concrete, 16, x, h + 1, z);
    s.cyl(7.97, 7.97, .44, steel, 16, x, h - 1, z);
  }
  for (const [x, z, h] of [[37, 26, 53], [80, 29, 47], [202, -70, 38], [207, -121, 21]]) {
    s.box(12, h, 13, concrete, x, h / 2, z);
    s.box(14, 2.7, 15, glass, x, h - 1.84, z);
    s.box(15, .81, 16, white, x, h, z);
    s.light(() => s.box(.69, .65, .71, 0xff3225, x, h + .72, z));
    for (let i = 0; i < 5; i++) s.box(.32, h - 3, 13.41, 0xa69682, x - 5 + i * 2.5, (h - 3) / 2, z);
  }
  conveyor(s, [37, 44, 26], [80, 44, 29], concrete);
  conveyor(s, [80, 39, 29], [205, 30, 31], concrete);
  conveyor(s, [-245, 11, -74], [202, 25, -74], concrete);
  conveyor(s, [202, 26, -74], [207, 20, -121], concrete);
  for (let i = 0; i < 14; i++) {
    const x = -233 + i * 32, h = 11 + (x + 245) * 14 / 447;
    s.box(1.1, h, 2.4, steel, x, h / 2, -74);
  }
  s.finish();
}

function potash(root, materials) {
  const s = structure(group(root, -1200, 4690, 52.8), materials);
  const green = 0x658465;
  hall(s, 1, 28, 57, 237, 13, 31, 0xbfc4b7);
  hall(s, -61, 14, 65, 150, 13, 31, 0xbfc4b7);
  for (const [x, start, end] of [[1, -116, 150], [-61, -81, 89]]) {
    conveyor(s, [x, 33, start], [x, 33, end], green);
    for (let z = start + 28; z < end; z += 31) {
      for (const dir of sides) s.beam([x, 31.7, z], [x + dir * 29, 14, z], 1.37, 1.44, green);
    }
  }
  conveyor(s, [-61, 33, -81], [1, 33, -116], green);
  conveyor(s, [1, 32, -116], [36, 31, -150], green);
  conveyor(s, [36, 31, -150], [36, 16, 222], green);
  for (let j = 0; j < 11; j++) {
    const z = -145 + j * 36, h = 31 - (z + 150) * 15 / 372;
    for (const x of [34, 38]) s.box(.57, h, .67, green, x, h / 2, z);
    for (let k = 0; k + 5 <= h; k += 5) s.beam([34, k, z], [38, k + 5, z], .34, .33, green);
  }
  for (const z of [21, 192]) {
    const h = 31 - (z + 150) * 15 / 372;
    s.box(8.65, 8, 8, rust, 43, h + 3, z);
    for (const d of sides) s.beam([43, h + 4, z], [45, 1, z + d * 6], 1.66, 1.45, rust);
    conveyor(s, [40, h + 5, z], [80, 26, z], rust);
    s.cyl(1.3, 1.09, 8, steel, 10, 79, 22, z);
    s.beam([43, h + 5, z], [43, 42, z], 1.22, 1.2, rust);
    s.beam([43, 42, z], [79, 27, z], .21, .19, graphite);
  }
  s.finish();
}

function tank(s, x, z, r, h) {
  const skin = r > 29 ? 0xddd8c8 : 0xebe6d9;
  const segments = r > 22 ? 24 : 16;
  s.cyl(r + .82, r + 1.04, .81, concrete, segments, x, .42, z);
  s.cyl(r, r, h, skin, segments, x, h / 2 + .6, z);
  s.cyl(r + .13, r + .13, .57, steel, segments, x, h, z);
  s.cyl(.16 * r, r + .14, r * .17, white, segments, x, h + r * .085 + .6, z);
  s.cyl(1.33, 1.33, 1.1, steel, 10, x, h + r * .17 + 1, z);
  s.box(.28, h + 1.2, .28, 0xa79c87, x + r, h / 2 + .66, z);
  s.detail(() => {
    for (const d of sides) s.box(.11, h + 2.4, .11, safety, x + r + .32, h / 2 + 1.3, z + d * .48);
    for (let j = 1; j < h + 1; j += .82) s.box(.12, .09, 1, steel, x + r + .32, j, z);
    s.beam([x, h + 1 + .17 * r, z], [x + r, h + 1, z], 1.27, .23, steel);
  });
}

function tanks(root, materials) {
  const lng = structure(group(root, -981, 5540), materials);
  for (const [x, z, r] of [[245, -337, 42], [405, -294, 41], [357, -167, 40], [202, -218, 42], [-31, -230, 29], [-75, -93, 30]]) tank(lng, x, z, r, r > 35 ? 36 : 28);
  for (const x of [32, 54, 76]) lng.beam([x, 3, -470], [x - 129, 3, -28], .74, .82, pipe);
  lng.finish();
  const fuel = structure(group(root, -969, 6000, 18.2), materials);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) tank(fuel, -151 + i * 44.6, -31 + j * 45, j < 4 ? 18.7 : 14, 18);
  for (const x of [-93, -30]) for (const z of [-227, -175]) tank(fuel, x, z, 22, 19.8);
  for (const x of [61, 123, 184]) for (const z of [-229, -175, -119]) tank(fuel, x, z, 21.3, 20);
  for (const x of [163, 199]) for (let j = 0; j < 4; j++) tank(fuel, x, 20 + j * 39, 14.7, 18);
  for (const z of [-260, -65, 174]) for (const v of sides) fuel.box(396, 1.29, .75, concrete, 24, .69, z + v * 1.15);
  hall(fuel, 72, 78, 70, 153, 10, 14, concrete);
  fuel.finish();
}

function tower(root, materials) {
  const s = structure(group(root, -455, 5135, 18), materials);
  for (const side of sides) {
    s.box(3.1, 33, 13, rust, side * 5.1, 16.5, 0);
    for (let i = 0; i < 16; i++) s.box(13.45, .11, .13, 0x633f31, 0, 16.7 + i, side * 6.53);
  }
  s.box(13.3, 17, 13, rust, 0, 24.5, 0);
  s.box(12.6, 11, 12.6, 0x406474, 0, 38.5, 0);
  for (const y of [33, 36.5, 40, 43.5, 45]) s.box(14.5, .34, 14.5, steel, 0, y, 0);
  for (const d of sides) for (let i = -3; i <= 3; i++) {
    s.box(.16, 12, .17, graphite, i * 2.27, 39, d * 6.85);
    s.box(.16, 12, .17, graphite, d * 6.85, 39, i * 2.27);
  }
  s.box(.34, 9.2, .35, white, 0, 49.5, 0);
  s.box(5.5, .49, .96, white, 0, 53.9, 0);
  s.light(() => s.box(.36, .44, .36, 0xff241a, 0, 54.45, 0));
  for (const side of sides) {
    s.box(31, 6.9, 11, 0xb28c69, -11, 3.49, 18 + side * 8, 0, side * .34);
    s.box(31.3, .45, 11.4, concrete, -11, 7.03, 18 + side * 8, 0, side * .34);
  }
  s.finish();
}

function workshops(root, materials) {
  const s = structure(group(root, -308, 3860, 26.3), materials);
  hall(s, -175, -478, 61, 57, 12, 14, concrete);
  hall(s, -189, -349, 95, 92, 11, 13, 0xa7aa9c);
  for (let j = 0; j < 6; j++) s.box(66, .32, 9, 0x475862, -198, 13.28, -385 + 14 * j);
  hall(s, -207, 84, 36, 53, 7, 9.5, 0xaaa18e);
  for (let i = 0; i < 7; i++) tank(s, -383, -286 + i * 81, 27, 21);
  s.finish();
  const gates = structure(group(root, 515, 2510, 25.75), materials);
  for (let j = 0; j < 4; j++) {
    const x = -181 + 8.2 * j;
    gates.box(2.6, 3.6, 7, white, x, 1.88, -67);
    gates.box(2.71, 1.43, 7.2, glass, x, 2.38, -67);
    gates.box(8.2, .63, 18, steel, x + 3, 5.6, -67);
    gates.box(.42, 5.5, .42, graphite, x, 2.8, -61);
    gates.light(() => gates.box(3, .19, .54, 0xffeda1, x + 4, 5.24, -71));
  }
  gates.finish();
}

export function* buildIndustry(root, materials) {
  for (const build of [contradic, potash, tanks, tower, workshops]) {
    build(root, materials);
    yield;
  }
}
