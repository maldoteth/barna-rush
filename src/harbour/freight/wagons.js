import { sides, black, iron, alloy, glass, rubber } from './shapes.js';
import { coupler } from './traction.js';

export const wagons = {
  flat: { length: 19.74, pivots: 14.2 },
  twin: { length: 13.355, pivots: 11.6, articulated: true },
  auto: { length: 61.858 / 6, pivots: 8.6, axle: 1.6, radius: .375, articulated: true },
  covered: { length: 15.5, pivots: 12.2, articulated: true },
  potash: { length: 13.6, pivots: 9.2, axle: 1.6, radius: .425 },
  tank: { length: 16.4, pivots: 11.36 },
  coil: { length: 12.04, pivots: 7.2 },
  hopper: { length: 15.84, pivots: 10.8 },
};

const cars = [0xe8e8df, 0x7d8f99, 0xbb3b2e, 0x494c50, 0x305180, 0xc3c2b9, 0xe7e6e2, 0x3e4543];

export function car(k, n, y = 0, z = 0, taxi = false) {
  const paint = taxi ? black : cars[n % cars.length];
  k.slab(paint, 0, y + .59, z, 1.79, .76, 4.13);
  k.shell(glass, y + .93, .87, 1.67, y + 1.47, .69, .97, z + .24);
  k.slab(paint, 0, y + 1.47, z + .24, 1.42, .08, 2.03);
  if (taxi) {
    k.slab(0xf2b200, 0, y + .66, .18, 1.81, .61, 2.19);
    k.slab(0xffdf8d, 0, y + 1.61, -.24, .56, .18, .22);
  }
  for (const s of sides) {
    if (!k.far) {
      k.slab(black, s * .79, y + 1.18, z + .22, .08, .51, .1);
      k.slab(0xf7edd6, s * .63, y + .78, z - 2.07, .45, .13, .028);
      k.slab(0xaf261d, s * .65, y + .78, z + 2.07, .44, .15, .028);
    }
    if (k.far) k.slab(rubber, 0, y + .23, z + s * 1.31, 1.83, .46, .52);
    else for (const t of sides) {
      k.disc(rubber, 'x', t * .83, y + .32, z + s * 1.31, .32, .21, 10);
      k.disc(alloy, 'x', t * .945, y + .32, z + s * 1.31, .2, .024, 8);
    }
  }
}

function carrier(k, e, enclosed, n) {
  const red = 0x923835;
  k.slab(red, 0, 2.67, 0, 2.74, .145, 2 * e);
  for (const s of sides) {
    if (enclosed) {
      k.slab(alloy, s * 1.35, 2.7, 0, .09, 3.34, 2 * e);
      k.slab(0x456579, s * 1.4, 2.62, 0, .04, .26, 2 * e);
      if (!k.far) for (let a = -e + .35; a < e; a += .56) k.slab(0x868986, s * 1.4, 2.75, a, .03, 3.22, .09);
    } else {
      for (let a = -1; a <= 1; a++) k.slab(red, s * 1.29, 2.21, a * (e - .24), .12, 2.6, .18);
      for (const y of [1.71, 3.46]) k.slab(alloy, s * 1.28, y, 0, .05, .06, 2 * e);
      for (let j = 0; j < 2; j++) car(k, n * 2 + j + s + 1, 1.03 + j * 1.71, s * 2.29);
    }
  }
  if (enclosed) k.shell(0xd2d0c7, 4.35, 1.41, e, 4.58, 1.06, e);
}

function hopper(k, e, sealed) {
  const c = sealed ? 0x80483e : 0x748582, edge = sealed ? 0x643a32 : iron;
  const l = e - .84;
  k.shell(c, .67, .72, l - 2.16, 2.46, 1.38, l);
  k.slab(c, 0, 2.92, 0, 2.76, .94, 2 * l);
  k.slab(edge, 0, 3.41, 0, 2.84, .1, 2 * l + .07);
  if (sealed) {
    k.shell(c, 3.45, 1.4, l, 3.68, .68, l - .25);
    k.slab(0x916459, 0, 3.72, 0, 1.2, .09, 2 * l - .36);
  } else k.shell(0x494239, 3.45, 1.28, l - .17, 3.68, .6, l - .7);
  if (k.far) return;
  for (const s of sides) {
    for (let i = 0; i <= 6; i++) {
      const z = (i / 3 - 1) * (l - .09);
      k.slab(edge, s * 1.39, 2.93, z, .07, .95, .072);
      k.rod(edge, .068, [s * 1.39, 2.46, z], [s * 1.13, 1.07, z * .68]);
    }
    k.slab(0xccc6b5, s * 1.39, 2.97, 1, .02, .22, .86);
    k.rod(alloy, .027, [s * .28, 1.12, e - .14], [s * .28, 3.76, l + .11]);
  }
  for (let i = 0; i < 10; i++) k.slab(alloy, 0, 1.2 + i * .27, e - .16 - .061 * i, .6, .03, .04);
}

function tank(k, e) {
  const l = e - 1.08;
  k.set({ c: 0xd5d3c7 }).turn([[0, -l - .51], [.94, -l - .4], [1.37, -l], [1.37, l], [.94, l + .4], [0, l + .51]], [0, 2.56, 0], 'z', k.far ? 8 : 20);
  k.slab(iron, 0, 3.96, 0, 1.56, .09, 2.36);
  k.disc(black, 'y', 0, 4.05, 0, .39, .16);
  for (const s of sides) {
    k.slab(0xc87833, s * 1.37, 2.53, 0, .024, .17, 2 * l);
    if (k.far) continue;
    k.disc(0xa6a7a5, 'z', 0, 2.56, s * (l - 1.37), 1.389, .105, 20);
    k.slab(iron, 1.4, 2.34, s * .32, .05, 2.96, .05);
    k.rod(iron, .036, [.74, 3.93, s], [.74, 4.5, s], [-.72, 4.5, s], [-.72, 3.93, s]);
  }
  if (!k.far) for (let i = 0; i < 10; i++) k.slab(iron, 1.4, 1.2 + .28 * i, 0, .05, .05, .66);
}

export function wagon(k, kind, n, first, last) {
  const f = wagons[kind], auto = kind === 'auto', metric = auto || kind === 'potash';
  const e = f.length / 2 - (f.articulated ? .12 : .47);
  const top = auto ? 1.03 : 1.18;
  k.slab(auto ? 0x973b30 : 0x57423c, 0, top - .135, 0, 2.62, .27, e * 2);
  if (first) coupler(k, -f.length / 2, metric);
  if (last) coupler(k, f.length / 2, metric);
  if (kind === 'potash' || kind === 'hopper') hopper(k, e, metric);
  if (auto || kind === 'covered') carrier(k, e, !auto, n);
  if (kind === 'tank') tank(k, e);
  if (kind === 'coil') for (let i = -1; i <= 1; i++) {
    const z = i * 3.53;
    k.slab(iron, 0, 1.28, z, 2.37, .22, 2.28);
    k.set({ c: 0x939692 }).turn([[.37, -.91], [1.03, -.91], [1.03, .91], [.37, .91], [.37, -.91]], [0, 2.29, z], 'x', k.far ? 8 : 16);
    if (!k.far) for (const s of sides) k.set({ c: iron }).turn([[1.04, -.04], [1.04, .04]], [s * .64, 2.29, z], 'x');
  }
  if (!k.far) for (const s of sides) {
    k.slab(black, s * 1.22, .94, 0, .07, .11, 2 * e);
    k.slab(0xddd5bb, s * 1.315, 1.054, -e + 1.97, .024, .14, .75);
    k.slab(0xd4a741, s * 1.32, 1.054, e - .37, .02, .18, .15);
  }
}
