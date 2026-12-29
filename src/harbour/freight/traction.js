import { sides, black, glass, iron, alloy, rubber } from './shapes.js';

export const engines = {
  253: { length: 18.9, width: 2.978, height: 4.225, pivots: 10.44, axle: 2.6, radius: .625, axles: 2 },
  311: { length: 14.2, width: 2.9, height: 4.25, pivots: 7.4, axle: 2.4, radius: .5, axles: 2 },
  333: { length: 22.33, width: 3.16, height: 4.307, pivots: 12.4, axle: 1.77, radius: .508, axles: 3 },
  257: { length: 20.008, width: 2.9, height: 3.9, pivots: 12, axle: 1.65, radius: .46, axles: 3 },
};

export function bogie(k, { axle, axles, radius: r }, gauge) {
  const span = (axles - 1) * axle;
  if (k.far) {
    k.slab(black, 0, r, 0, gauge + .52, 1.8 * r, span + 1.3 * r);
    return;
  }
  k.slab(black, 0, r + .14, 0, gauge - .17, .29, span + .15);
  for (const s of sides) {
    const x = s * (gauge / 2 + .038);
    k.slab(iron, x + s * .23, r + .165, 0, .13, .22, span + .41);
    for (let a = 0; a < axles; a++) {
      const z = a * axle - span / 2;
      k.disc(iron, 'x', x, r, z, r, .14);
      k.disc(black, 'x', x + .08 * s, r, z, r * .8, .03);
      k.disc(0x747470, 'x', x + .23 * s, r, z, .13, .32, 8);
      k.slab(black, x + .24 * s, r, z, .23, .32, .35);
      if (a) for (const h of sides) k.slab(rubber, x + .25 * s, r + .02, z - axle / 2 + h * .14, .21, .45, .2);
    }
  }
}

export function coupler(k, end, metric) {
  const y = metric ? .81 : 1.03, s = Math.sign(end);
  k.slab(black, 0, y, end - s * .24, .24, .18, .54);
  if (!k.far) {
    k.slab(0x684d3f, 0, y, end - s * .09, .35, .29, .22);
    if (!metric) for (const h of sides) {
      k.slab(iron, h * .875, y, end - s * .28, .23, .2, .54);
      k.slab(rubber, h * .875, y, end - s * .042, .42, .3, .075);
    }
  }
}

function pantograph(k, z, base, raised) {
  const y = raised ? 5.49 : base + .205;
  k.slab(iron, 0, base, z, 1.6, .08, 2.15);
  for (const s of sides) {
    k.rod(0x6a4438, .052, [s * .32, base, z - .65], [s * .29, (base + y) / 2, z + .93], [s * .42, y, z - .31]);
    k.slab(black, 0, y, z - .31 + .12 * s, 1.82, .05, .06);
  }
}

function shunter(k, e) {
  const red = 0xb2392d, grey = 0x7d817f;
  k.slab(grey, 0, 1.96, 0, 1.8, 1.55, e * 2 - 1.46);
  k.slab(red, 0, 2.68, 1.2, 2.78, 2.81, 3.14);
  k.slab(glass, 0, 3.38, 1.2, 2.8, 1.03, 3.17);
  k.slab(red, 0, 4.12, 1.2, 2.9, .26, 3.57);
  k.slab(black, 0, 3.03, -.95, .53, .6, .39);
  for (const s of sides) {
    k.slab(black, 0, 2.08, s * (e - .71), 1.49, 1.1, .05);
    k.slab(red, 0, 2.76, s * (e - .78), 1.12, .31, .19);
    for (const h of sides) {
      k.slab(0xffedb5, h * .26, 2.76, s * (e - .674), .2, .18, .04);
      k.slab(red, h * 1.29, 3.36, 1.2 + s * 1.48, .24, 1.2, .25);
    }
    if (k.far) continue;
    for (let i = 0; i < 7; i++) k.slab(iron, s * .91, 2.01, -1.3 - i * .65, .025, 1.26, .07);
    for (let i = 0; i < 9; i++) k.slab(red, s * 1.3, 1.79, i * 1.5 - 6, .05, .96, .05);
    k.slab(red, s * 1.3, 2.26, 0, .06, .06, 12);
    k.slab(red, s * 1.4, 3.42, 1.32, .04, 1.12, .1);
  }
}

function fleetNumber(k, s, w, cars) {
  const strokes = ['012345', '103254', '014', '', '01540', cars ? '012345' : '15'];
  const points = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 2], [1, 2]];
  const x = s * (w + .023);
  for (const [i, digit] of strokes.entries()) {
    const z = s * (1.85 - i * .72);
    if (!digit) { k.slab(0xe4e5e2, x, 2.12, z, .02, .12, .12); continue; }
    for (let j = 1; j < digit.length; j++) {
      const [u, v] = points[digit[j - 1]], [a, b] = points[digit[j]];
      const dy = (b - v) * .53, dz = (a - u) * .46, scale = .053 / Math.hypot(dy, dz);
      const corner = (l, h, side) => [x, 3.17 - h * .53 + side * scale * dz, z - s * (l * .46 + side * scale * dy)];
      k.set({ c: 0xe9ebe8 }).quad(corner(u, v, -1), corner(a, b, -1), corner(a, b, 1), corner(u, v, 1));
    }
  }
}

export function locomotive(k, series, kind) {
  const f = engines[series], e = f.length / 2 - .5, w = f.width / 2, height = f.height;
  const dual = series === 257, diesel = series === 333;
  const coat = dual ? 0x99cb39 : 0xe7e6df, stripe = dual ? 0xeeeeeb : 0x84325a;
  const roof = height - (diesel ? .07 : .27), slope = dual ? .79 : diesel ? .5 : .25;
  k.slab(black, 0, 1.1, 0, w * 1.96, .39, 2 * e);
  k.slab(iron, 0, .67, 0, w * 1.53, .77, 5.3);
  for (const s of sides) coupler(k, s * f.length / 2, dual);
  if (series === 311) return shunter(k, e);
  k.slab(coat, 0, 1.81, 0, 2 * w, 1.11, 2 * e);
  k.shell(coat, 2.36, w, e, roof - .28, w - .09, e - slope);
  k.shell(dual ? iron : alloy, roof - .28, w - .09, e - slope, roof, w - .38, e - slope - .1);
  k.slab(dual ? 0x85898e : diesel ? 0x777e81 : 0xd5d4ce, 0, (roof + 1.03) / 2, 0, 2 * w + .01, roof - 1.61, 2 * e - 6.7);
  k.slab(stripe, 0, 1.44, 0, w * 2 + .023, .2, 2 * e + .026);
  k.slab(iron, 0, roof, 0, 1.96, .12, 6.4);
  if (!diesel) pantograph(k, e - 2.5, roof + .01, series === 253);
  if (series === 253) pantograph(k, -e + 2.5, roof + .01, false);
  for (const s of sides) {
    const wind = (x, y, lift = .045) => [x * s, y, (e + lift - slope * (y - 2.36) / (roof - .28 - 2.36)) * s];
    k.set({ c: rubber }).quad(wind(-w + .21, 2.36, .018), wind(w - .21, 2.36, .018), wind(w - .3, roof - .28, .018), wind(-w + .3, roof - .28, .018));
    k.set({ c: glass }).quad(wind(-w + .28, 2.41), wind(w - .28, 2.41), wind(w - .37, roof - .35), wind(-w + .37, roof - .35));
    k.slab(black, 0, roof - .2, s * (e - slope), 1.12, .24, .17);
    k.slab(0xffecb4, 0, roof - .2, s * (e - slope + .094), .42, .13, .025);
    k.slab(black, 0, .51, s * (e - .16), 2.57, .53, .28);
    for (const h of sides) {
      k.slab(rubber, h * 1.02, 1.69, s * (e + .018), .64, .37, .1);
      k.slab(s < 0 ? 0xffefc6 : 0xa92e26, h * 1.04, 1.7, s * (e + .084), .26, .15, .034);
      k.slab(black, h * (w - .042), 2.97, s * (e - 1.5), .12, .82, 1.44);
      k.slab(glass, h * (w + .029), 2.97, s * (e - 1.5), .024, .67, 1.26);
      if (k.far) continue;
      k.slab(dual ? 0x87b43a : 0xcbcac3, h * (w - .028), 2.34, s * (e - 2.7), .1, 1.93, .8);
      k.rod(alloy, .027, [h * (w + .05), 1.31, s * (e - 3.14)], [h * (w + .05), 3.17, s * (e - 3.14)]);
      k.rod(rubber, .026, wind(h * .21, 2.4, .094), wind(h * .62, 2.73, .094));
      k.rod(black, .032, wind(h * .42, 2.55, .108), wind(h * .88, roof - .43, .108));
      k.rod(iron, .036, [h * w, 3.26, s * (e - .94)], [h * (w + .22), 3.26, s * (e - .94)], [h * (w + .22), 2.77, s * (e - .94)]);
      k.slab(rubber, h * (w + .22), 2.99, s * (e - .95), .16, .43, .12);
      k.slab(alloy, h * (w + .22), 2.99, s * (e - 1.02), .126, .38, .025);
      k.disc(alloy, 'z', h * 1.04, 1.7, s * (e + .07), .154, .021);
      k.disc(0x9f2522, 'z', h * .813, 1.7, s * (e + .08), .07, .034);
      k.slab(iron, h * (w + .056), 2.23, s * (e - 2.79), .055, .048, .23);
      for (let j = 0; j < 4; j++) k.slab(alloy, h * (w - .04), .41 + j * .24, s * (e - 2.7), .21, .051, .64);
      k.rod(iron, .038, [h * w, .4, s * (e - 2.39)], [h * w, 1.33, s * (e - 2.39)]);
      k.rod(black, .045, [h * .55, 1.18, s * (e + .08)], [h * .44, .53, s * (e + .13)], [h * .31, .49, s * (e + .23)]);
      k.slab(0xd48423, h * .55, 1.18, s * (e + .11), .15, .13, .15);
    }
    if (k.far) continue;
    if (dual) {
      k.slab(black, 0, 1.47, s * (e + .066), 1.18, .44, .16);
      for (let i = 0; i < 3; i++) k.slab(iron, 0, 1.32 + i * .13, s * (e + .15), 1.04, .045, .036);
    }
    const grilleLength = diesel ? 13 : dual ? 3.1 : 5;
    const z = diesel ? 0 : dual ? 4.68 : 2.2;
    if (dual) fleetNumber(k, s, w, kind === 'auto');
    k.slab(iron, s * (w + .013), 2.66, z, .024, 1.09, grilleLength);
    for (let i = 0; i < 8; i++) k.slab(0x868988, s * (w + .032), 2.19 + i * .13, z, .024, .061, grilleLength);
    for (let i = 0; i < grilleLength; i++) k.slab(alloy, s * (w + .05), 2.66, z + i - grilleLength / 2, .035, 1.11, .047);
  }
  if (!k.far) for (let i = 0; i < 3; i++) k.disc(black, 'y', 0, roof + .07, (i - 1) * 1.9, .82, .03);
}
