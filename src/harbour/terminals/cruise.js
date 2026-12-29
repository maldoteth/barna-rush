import { group, structure, sides, white, glass, steel, graphite, concrete } from './structure.js';
import { boardingBridge, walkway } from './boarding.js';

const letters = {
  A: '084088 2666', B: '080060827404 74866808', C: '80000888', D: '08006082866808',
  E: '80000888 0464', F: '800008 0464', G: '800008888444', H: '0008 8088 0484',
};

function marker(s, id, x, z, color, y = 11) {
  s.box(1, y + 3, 7.8, white, x, (y + 3) / 2, z);
  for (const stroke of letters[id].split(' ')) {
    const at = i => [x + .58, y + (4 - Number(stroke[i + 1])) * .51, z + (4 - Number(stroke[i])) * .48];
    for (let i = 2; i < stroke.length - 1; i += 2) s.beam(at(i - 2), at(i), .39, .39, color);
  }
}

export function shelter(s, x, z, length, width = 6, y = 4) {
  s.box(width, .42, length, white, x, y, z);
  s.box(width - .4, .18, length - .2, steel, x, y - .27, z);
  for (let d = 2; d < length; d += 8) {
    const v = z - length / 2 + d;
    s.cyl(.17, .18, y, white, 8, x, y / 2, v);
    s.light(() => s.box(width * .65, .12, .17, 0xffe6bc, x, y - .41, v));
  }
}

export function lobby(s, x, z, w, d, h, color = glass) {
  s.box(w, h, d, color, x, h / 2, z);
  for (const sign of sides) {
    const u = x + w / 2 * sign, v = z + d / 2 * sign;
    for (let i = 1; i < d; i += 4) {
      const p = z - d / 2 + i;
      s.detail(() => s.box(.26, h, .16, steel, u, h / 2, p));
      if (i % 16 === 1) {
        s.box(.72, 3.8, 3.75, graphite, u, 1.94, p + 2);
        s.light(() => s.box(.75, .37, 3.8, 0xfce6b6, u, 3.65, p + 2));
        s.detail(() => {
          for (const t of [-1, 0, 1]) s.box(.76, 3.4, .085, white, u, 1.86, p + 2 + 1.8 * t);
        });
      }
    }
    s.detail(() => {
      for (let i = 1; i < w; i += 3) s.box(.13, h, .29, steel, x - w / 2 + i, h / 2, v);
    });
  }
  s.box(w + .85, .44, d + .83, white, x, h, z);
}

function barrel(s, x, z, w, d, h, rise, color) {
  const point = (i, end) => {
    const t = i / 8 - 1;
    return [x + t * w / 2, h + rise * Math.sqrt(1 - t * t), z + end * d / 2];
  };
  for (let i = 0; i < 16; i++) {
    s.quad(point(i, -1), point(i, 1), point(i + 1, 1), point(i + 1, -1), color);
    for (const sign of sides) {
      const a = point(i, sign), b = point(i + 1, sign);
      s.quad(a, b, [b[0], h - .18, b[2]], [a[0], h - .18, a[2]], glass);
      s.beam(a, b, .34, .41, white);
    }
    s.detail(() => s.beam(point(i, -1), point(i, 1), .11, .13, 0xb2b1ab));
  }
}

function creuers(s, letter, z, d, x, w) {
  const closed = letter === 'C';
  const color = letter === 'B' ? 0x71658a : 0x9b6996;
  if (closed) {
    s.box(w, .34, d, concrete, x, .21, z);
    for (let i = 0; i < 10; i++) {
      const v = z - d / 2 + i * 6;
      for (const sign of sides) {
        s.box(.41, 8.7, .42, steel, x + sign * w / 2, 4.38, v);
        s.beam([x + sign * w / 2, 8.62, v], [x, 11.34, v], .32, .33, steel);
      }
      s.box(w, .38, .36, graphite, x, 8.53, v);
      if (i < 5) s.box(17, 1 + i * .24, 1.77, concrete, x + 7, .87 + i * .12, z + 18 + 5.2 * i);
    }
    s.box(.25, 2.4, d + 5, steel, 44, 1.24, z);
    for (let i = -48; i <= 48; i += 6) s.box(.31, .48, 3, 0xc65332, 44, 1.3, z + i);
    for (const v of sides) s.box(56, 2.4, .24, steel, 16, 1.24, z + v * (d / 2 + 2.5));
    return;
  }
  lobby(s, x, z, w, d, 8.5, 0x536e76);
  const count = letter === 'A' ? 2 : 1;
  for (let i = 0; i < count; i++) barrel(s, x - w / 2 + (i + .5) * w / count, z, w / count + .6, d + 2, 8.7, letter === 'A' ? 4.7 : 3.2, white);
  if (letter === 'B') {
    for (let i = -5; i <= 5; i++) s.box(21, .53, 1.7, 0x8c999b, x, 11.98, z + i * 7);
    s.box(6.6, 12, d, 0xe7ded0, x + w / 2 - 3, 6, z);
    for (const y of [2.4, 9.16]) s.box(.38, 3.17, d - 2, glass, x + w / 2 + .34, y, z);
    for (let i = 0; i < 21; i++) s.box(.72, 10.83, .16, white, x + w / 2 + .41, 5.84, z - 40 + i * 4);
  }
  shelter(s, x + w / 2 + 2, z, d, 5);
  marker(s, letter, x + w / 2 + 1.4, z - d / 2, color);
  walkway(s, [-12, 7.6, z], [x, 7.6, z], 4);
  for (const sign of sides) s.box(.4, 1.43, d, white, x + sign * w / 2, 6.5, z);
}

function palacruceros(s) {
  lobby(s, 10, 201, 42, 91, 11, 0x6a8087);
  barrel(s, 10, 201, 45, 93, 11, 4.5, 0xe9e1d3);
  s.cyl(7, 7.6, .9, steel, 24, 10, 15.58, 205);
  s.cyl(6.7, 6.7, .37, 0x83aabd, 24, 10, 16.17, 205);
  s.box(46, .74, 95, white, 10, 6.2, 201);
  for (let i = 0; i < 19; i++) {
    s.cyl(.24, .24, 11.1, white, 8, 31.7, 5.57, 158 + 4.8 * i);
    s.detail(() => s.cyl(.61, .61, .41, graphite, 10, 31.33, 5.1, 158 + 4.8 * i, 0, 0, Math.PI / 2));
  }
  marker(s, 'D', 32, 239, 0xb43d2e);
  shelter(s, 36, 82, 105);
  walkway(s, [-12, 7.6, 243], [19, 7.6, 243], 4, false);
}

function helix(s) {
  const { box, detail } = s;
  lobby(s, 28, 630, 48, 124, 6.2, 0x535f5d);
  box(47, 7.6, 119, 0x768578, 28, 10, 630);
  box(47.55, 5.35, 119.45, glass, 28, 9.54, 630);
  for (const y of [6.45, 14.76]) {
    box(55, 1.4, 131, white, 28, y, 630);
    box(56, 1.41, 12, white, 28, y, 552);
    box(12, 1.41, 178, white, -2, y, 630);
    box(56, 1.41, 12, white, 28, y, 709);
  }
  for (const sign of sides) {
    const x = 28 + sign * 26;
    for (let i = -6; i <= 6; i++) box(.46, 14, .53, graphite, x, 7, 630 + 9.7 * i);
    const end = 630 + sign * 78;
    box(43, 4.93, .41, glass, 28, 9.62, end);
    box(43, 1.98, .45, 0x7d8d85, 28, 13.05, end);
    for (let i = 0; i <= 21; i++) {
      const x = 7 + i * 2;
      box(.09, 5, .61, graphite, x, 9.6, end);
      if (i % 3 === 1) box(1.87, 4.81, .47, 0x5d7881, x + 1, 9.6, end);
      detail(() => {
        for (let k = 0; k < 5; k++) box(.064, 1.98, .54, 0xb5bcb4, x + k * .4, 13, end);
      });
    }
    box(47, .24, .69, white, 28, 7.16, end);
    box(4.4, .37, 9.5, 0x4d5656, 3, 6.96, end);
    for (let i = 0; i < 8; i++) box(.13, 1.4, .18, white, 3 + i * 6.4, 7.67, end + sign * 5.7);
    box(45.2, .13, .17, white, 25.4, 8.36, end + sign * 5.7);
    s.light(() => box(49, .15, .16, 0xffdfa7, 28, 5.71, end + sign * 4));
    box(1.35, 8.4, 12, white, 55, 10.45, 630 + sign * 78);
    for (let i = -4; i <= 4; i++) box(.44, 6.5, .44, graphite, 28 + i * 6.2, 3.3, 630 + sign * 78);
  }
  detail(() => {
    for (let i = 0; i < 58; i++) box(.23, 7.2, .12, steel, 51.8, 10.43, 572 + i * 2);
    for (let i = 0; i < 115; i++) box(.17, 2, .065, 0x4c5c58, 51.59, 13.17, 573 + i);
  });
  for (let i = 0; i < 18; i++) {
    box(29, .38, 4.3, 0x354551, 38, 15.8, 575 + i * 6.55, .07);
    box(11, .38, 4.3, 0x425665, 12, 15.8, 575 + i * 6.55, .07);
  }
  shelter(s, 33, 493, 91);
  walkway(s, [-12, 7.6, 631], [8, 7.6, 631], 4, false);
  marker(s, 'E', 54.4, 572, 0x546d64);
}

function msc(s) {
  const { box, beam, detail } = s;
  lobby(s, 5, -38, 65, 110, 4.6, 0x4e5e68);
  box(69, 10.6, 115, 0x182e53, 5, 9.95, -38);
  for (let j = 0; j < 11; j++) {
    const y = 4.92 + j * .92;
    const color = [0x29416b, 0x213967, 0x152941, 0x30436b][j % 4];
    for (const sign of sides) {
      beam([5 + sign * 34.58, y, -95.5], [5 + sign * 34.58, y + 1.23, 19.5], .19, .45, color);
      beam([-29.5, y, -38 + sign * 57.58], [39.5, y + 1.23, -38 + sign * 57.58], .19, .45, color);
    }
  }
  box(66, 1.38, 112, glass, 5, 15.79, -38);
  box(76, .9, 122, 0x192644, 5, 16.71, -38);
  box(73, .22, 119, 0x735173, 5, 17.22, -38);
  for (let i = -2; i <= 2; i++) {
    box(57, .81, 2.9, white, 6, 17.71, -38 + i * 21);
    box(55, .84, 2.31, 0x8da9b0, 6, 17.73, -38 + i * 21);
  }
  detail(() => {
    for (let j = 0; j < 22; j++) box(.2, 4.55, .25, white, 37.61, 2.35, -91 + j * 5);
  });
  walkway(s, [-35, 7.6, -155], [-35, 7.6, 98], 4, false);
  walkway(s, [-35, 7.6, -35], [0, 7.6, -35], 4, false);
  marker(s, 'H', 40.2, 13, 0x213967);
  for (const z of [-125, 49]) {
    box(80, .43, 6, white, 17, 4.3, z);
    for (let i = -3; i <= 3; i++) box(.47, 4.3, .47, steel, 17 + 12 * i, 2.15, z);
  }
}

function construction(s) {
  const { box, beam } = s;
  box(73, .32, 147, concrete, 15, .16, -306);
  for (let i = 0; i < 13; i++) {
    const z = -372 + i * 11;
    for (const x of [-18, 14, 46]) box(.85, 13.6, .8, concrete, x, 6.9, z);
    box(67, .84, .66, white, 14, 13.8, z);
    for (let j = 0; j < 8; j++) beam([-18 + j * 8, 13.8, z], [-10 + j * 8, 15.5, z], .33, .28, white);
    box(66, .35, .39, white, 14, 15.45, z);
    if (i < 9) box(66, .5, 11, 0xd4d8d6, 14, 15.86, z);
  }
  box(66, .62, 135, concrete, 14, 6.5, -306);
  for (const sign of sides) {
    box(.6, 7.2, 83, 0xb4bdc1, 14 + sign * 32, 10.2, -332);
    box(.2, 2.4, 155, steel, 14 + sign * 39, 1.2, -306);
    box(78, 2.4, .22, steel, 14, 1.2, -306 + sign * 77.5);
  }
  for (let i = 0; i < 4; i++) box(3, 2.8, 8, white, -15 + i * 4, 1.45, -236);
}

export function* buildCruise(root, materials, placements) {
  const terminals = [
    ['a', -12, -32, [-824, -762], s => { creuers(s, 'A', -800, 126, 16, 43); shelter(s, 35, -677, 99); }],
    ['b', -12, -31.6, [-457], s => creuers(s, 'B', -520, 85, 21, 36)],
    ['c', -12, -31, [], s => { creuers(s, 'C', -125, 96, 13, 43); shelter(s, 35, -240, 85); }],
    ['d', -12, -30.7, [229, 291], palacruceros], ['e', -12, -30.2, [615, 677], helix],
    ['h', -35, -55.5, [-1, 61], msc], ['g', -35, -57, [], construction],
  ];
  for (const [id, shore, quay, stops, build] of terminals) {
    const south = id === 'h' || id === 'g';
    const s = structure(south ? group(root, 130, 4930, 9.218) : group(root, 597, 3448, 26), materials);
    build(s);
    const ship = placements.find(p => p.berth === `adossat-${id}`);
    const limits = { a: [-946, -626], b: [-626, -306], c: [-306, 18], d: [123, 364], e: [455, 758] }[id];
    if (limits) walkway(s, [shore, 7.6, limits[0]], [shore, 7.6, limits[1]], 3.65, id < 'd');
    for (const stop of stops) boardingBridge(s, shore, quay, stop - 6, 7.6, ship ? quay - 2.65 : undefined);
    s.finish();
    yield;
  }
}
