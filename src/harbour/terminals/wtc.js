import { group, frame, structure, sides, white, glass, graphite, steel } from './structure.js';

const limestone = 0xd8c9b3, blue = 0x395361, bronze = 0x967f6d;

function pavilion(s, angle, hotel) {
  const { quad, box, beam, detail } = s;
  const place = frame(17, 0, angle);
  function point(u, y, v) {
    const [x, z] = place(u, v);
    return [x, y, z];
  }
  const n = hotel ? 30 : 24;
  function rim(i, y, inside, lip = 0) {
    const t = 2 * i / n - 1;
    const reach = hotel ? 47 : 27.5 + .21 * (y - 10);
    const outer = hotel ? 87 - 5 * t ** 2 : 63 + .28 * (y - 10) - 10 * t ** 2;
    const court = hotel ? 60 - 10 * t ** 2 : 36.5;
    return point(reach * t, y, inside ? court - lip : outer + lip);
  }
  function band(y, height, color, lip, windows = false) {
    for (const inside of [false, true]) {
      let a = rim(0, y, inside, lip), b = rim(0, y + height, inside, lip);
      for (let i = 1; i <= n; i++) {
        const c = rim(i, y + height, inside, lip), d = rim(i, y, inside, lip);
        const tint = windows && (i * 3 + Math.floor(y)) % 7 === 0 ? 0x68828a : color;
        if (windows && (i * 13 + Math.floor(y) * 7 + angle / 90) % 17 < 3) s.light(() => quad(a, b, c, d, 0xffde9d));
        else quad(a, b, c, d, tint);
        if (windows) detail(() => beam(a, b, .115, .12, hotel ? white : 0x627177));
        if (inside && (lip || y > 32)) {
          quad(b, c, rim(i, y + height, false, lip), rim(i - 1, y + height, false, lip), 0xb5ab9b);
          quad(a, d, rim(i, y, false, lip), rim(i - 1, y, false, lip), 0x998e7c);
        }
        a = d;
        b = c;
      }
    }
    for (const i of [0, n]) {
      const a = rim(i, y, true, lip), b = rim(i, y + height, true, lip);
      const c = rim(i, y + height, false, lip), d = rim(i, y, false, lip);
      quad(a, b, c, d, hotel ? color : limestone);
      if (windows && !hotel) {
        const sign = i === 0 ? -1 : 1;
        const side = (t, v) => point(sign * (27.55 + .21 * (t - 10)), t, v);
        quad(side(y, 37), side(y + height, 37), side(y + height, 49), side(y, 49), glass);
      }
    }
  }
  for (let floor = 0; floor < 6; floor++) {
    const y = 10 + floor * 4;
    band(y, 1.65, hotel ? white : limestone, hotel ? 1.45 : .18);
    band(y + 1.65, 2.35, hotel ? 0x597382 : blue, 0, true);
    if (hotel) for (let i = 1; i <= n; i++) detail(() => {
      const a = rim(i - 1, y + 2.5, true, 1.42), b = rim(i, y + 2.5, true, 1.42);
      beam(a, b, .085, .09, white);
      beam(a, rim(i - 1, y + 1.65, true, 1.42), .07, .07, steel);
    });
  }
  band(34, .84, white, .36);
  const block = (u, y, v, w, h, d, color) => box(w, h, d, color, ...point(u, y, v), 0, -angle * Math.PI / 180);
  block(0, 36.8, hotel ? 75 : 52, hotel ? 39 : 27, 4.1, 18, limestone);
  block(0, 38.96, hotel ? 75 : 52, hotel ? 40 : 28, .32, 19, 0xb4aa9d);
  for (const sign of sides) {
    block(sign * 20, 35.6, hotel ? 73 : 48, 12, 1.68, 13, bronze);
    block(sign * 20, 36.5, hotel ? 73 : 48, 12.35, .29, 13.3, limestone);
    block(sign * 7, 39.5, hotel ? 75 : 52, 10, 1, 8, steel);
    for (let i = 0; i < 6; i++) block(sign * 7, 40.1, (hotel ? 72 : 49) + i * 1.2, 9.6, .2, .5, graphite);
  }
  if (hotel) {
    block(37, 35, 70, 11, .45, 10, white);
    block(37, 35.27, 70, 10, .1, 9, 0x55a5ac);
  }
}

export function buildWTC(root, materials) {
  const parent = group(root, 962, 1728, 30.9);
  const s = structure(parent, materials), { box, cyl, beam, detail } = s;
  for (const angle of [0, 90, 180, 270]) pavilion(s, angle, angle === 90);
  box(147, 9.9, 119, limestone, 6, 5, 0);
  box(151, .46, 122, 0xbcafa2, 6, 10.02, 0);
  box(150, .4, 121, white, 6, 9.72, 0);
  box(51, .12, 52, 0xcebba8, 17, 10.29, 0);
  box(29, .16, 29, 0x966e55, 17, 10.36, 0);
  box(21, .22, 21, 0x71905f, 17, 10.43, 0, 0, Math.PI / 4);
  for (const sign of sides) {
    const z = sign * 49;
    box(68, 7.7, 31, 0xa39e92, -105, 3.9, z);
    box(72, 1.1, 34, 0xccc6ba, -106, 8.15, z);
    box(69, 4.7, .28, glass, -105, 4.1, z + sign * 15.5);
    for (let j = 0; j < 17; j++) {
      const x = -139 + j * 4.1;
      box(.33, 7.7, .62, white, x, 3.9, z + sign * 15.5);
      detail(() => box(.14, .21, 34, white, x, 8.76, z));
    }
    for (const x of [-43, 61]) {
      box(47, 8.6, 11, limestone, x, 4.33, sign * 60);
      box(37, 4.4, .45, blue, x, 3.14, sign * 65.5);
      box(48, .43, 13, white, x, 8.76, sign * 60);
      for (let i = -4; i <= 4; i++) box(.25, 4.4, .57, steel, x + i * 4, 3.14, sign * 65.5);
    }
    for (let i = -6; i <= 6; i++) {
      const x = 17 + i * 3.9, v = 61.5 - i * i * .12;
      box(4.1, 9.9, 7, limestone, x, 5, sign * (v - 3.5));
      for (const y of [2.4, 6.94]) box(2.34, 3, .48, blue, x, y, sign * v);
    }
    for (const x of [-66, 75]) {
      box(11, 8.2, 11, white, x, 4.15, sign * 59);
      cyl(4.4, 4.4, .33, steel, 16, x, 8.4, sign * 59);
    }
  }
  box(.58, 5.85, 109, glass, 79.56, 4.12, 0);
  box(2.61, .44, 114, white, 80.4, 7.4, 0);
  for (let i = -14; i <= 14; i++) {
    const z = i * 3.8;
    box(.9, 7.3, .46, limestone, 79.68, 3.7, z);
    if (i % 3 === 0) {
      box(1.11, 6.61, .61, white, 81.36, 3.51, z);
      s.light(() => box(.42, .16, 1.4, 0xffe6bc, 81, 7.02, z + 1.71));
    }
  }
  for (const z of [-32, 0, 32]) {
    box(3.21, 4.37, 8.44, blue, 80.26, 2.26, z);
    box(5.52, .45, 10.37, steel, 81.44, 4.62, z);
    for (let j = -2; j <= 2; j++) box(.21, 4.21, .19, white, 81.88, 2.21, z + j * 2.03);
  }
  box(.6, 7.4, 64, glass, -67.7, 4.2, 0);
  box(22, .62, 42, white, -76, 7.2, 0);
  for (const sign of sides) {
    box(68, 6, .48, blue, -105, 3.48, sign * 33.5);
    box(.52, 5.7, 28, glass, -139, 3.48, sign * 49);
    for (let i = 0; i < 10; i++) box(.72, 6, .21, white, -139, 3.45, sign * (35.5 + 3 * i));
    for (let i = 0; i < 17; i++) box(.29, 6.7, .74, limestone, -137 + i * 4, 3.4, sign * 33.5);
    for (let j = 0; j < 5; j++) {
      const x = -132 + 10 * j;
      box(6.7, .64, 1.8, 0xb9a391, x, .39, 27 * sign);
      box(6.32, .62, 1.46, 0x52613b, x, .89, 27 * sign);
      box(3.1, .17, .51, bronze, x, .55, 25.85 * sign);
      for (const i of sides) box(.17, .47, .46, graphite, x + 1.3 * i, .3, 25.85 * sign);
    }
  }
  for (let j = -16; j <= 16; j++) {
    box(.34, 7.5, .15, steel, -68, 4.13, j * 1.93);
    if (j % 4 === 0) box(1.05, 7.46, .75, limestone, -68.22, 4.16, j * 1.93);
  }
  for (const y of [.5, 3.47, 5.45, 7.52]) box(.33, .17, 63, white, -68.15, y, 0);
  for (const z of [-11.6, 0, 11.6]) {
    cyl(2.93, 2.93, 3.51, 0x2a414b, 16, -69.12, 1.82, z);
    cyl(3.05, 3.05, .39, bronze, 16, -69.12, 3.63, z);
    for (let k = -3; k <= 3; k++) cyl(.078, .078, 3.35, white, 6, -69.12 - 2.94 * Math.cos(k * .43), 1.82, z + 2.94 * Math.sin(k * .43));
    s.light(() => cyl(3.07, 3.07, .16, 0xffd998, 16, -69.12, 3.47, z));
  }
  for (let j = 0; j < 4; j++) {
    box(.22, .31, 42, steel, -72 - j * 4.5, 6.79, 0);
    s.light(() => box(.12, .12, 41.6, 0xffdea1, -72 - j * 4.5, 6.59, 0));
  }
  for (let i = -5; i <= 5; i++) {
    const z = i * 3.9;
    if (Math.abs(i) > 1) cyl(.32, .39, 7, steel, 8, -84, 3.5, z);
    beam([-86, 7.6, z], [-66, 10.9, z], .17, .17, white);
    s.light(() => box(6, .16, .3, 0xffe6aa, -79, 6.82, z));
  }
  for (const sign of sides) for (let i = 0; i < 9; i++) {
    const x = -135 + i * 6;
    cyl(.13, .15, 5.7, steel, 8, x, 2.92, sign * 22);
    s.light(() => cyl(.39, .53, .42, 0xffdf9c, 8, x, 5.83, sign * 22));
  }
  s.finish();
}
