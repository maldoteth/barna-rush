import { hash } from '../../data.js';
import { H } from '../../land.js';
import { axis, direction, distant, middle, near } from './batches.js';

const white = 0xe7e2ca, paint = 0xe2a622, steel = 0x747979;
const cars = [0xddddda, 0x303b43, 0xc3c6c1, 0xe7e5df, 0x596068, 0x385171, 0x9a4037, 0xc8cac4];
const lots = [
  [485, 2075, 6, 6, 77], [488, 2004, 6, 5, 29], [743, 2491, 116, 4, 42],
  [680, 2462, 116, 9, 151], [363, 2620, 30, 7, 72], [237, 2935, 116, 5, 130],
  [304, 4165, 10, 9, 65, true], [-1680, 5124, 6, 13, 131, true], [-1694, 5270, 6, 11, 127, true],
  [-1835, 4969, 6, 12, 98, true], [-1792, 4974, 6, 12, 98, true],
  [-1852, 5103, 6, 12, 129, true], [-1812, 5107, 6, 12, 129, true],
  [-1769, 5112, 6, 12, 129, true], [-1726, 5119, 6, 12, 129, true],
  [-1866, 5250, 6, 12, 127, true], [-1825, 5255, 6, 12, 127, true],
  [-1782, 5260, 6, 12, 127, true], [-1739, 5265, 6, 12, 127, true],
  [-1854, 5415, 6, 9, 126], [-1804, 5421, 6, 9, 126], [-1753, 5426, 6, 9, 126],
  [-2120, 5678, 26, 12, 129, true], [-2230, 5842, 26, 12, 132, true], [-1993, 5968, 26, 14, 105, true],
  [-2254, 6271, 25, 12, 122, true], [-1955, 6510, 25, 14, 124, true], [-1766, 6822, 25, 15, 126, true],
];
const fences = [
  [[421, 2113], [435, 2012], [441, 1966]], [[464, 2255], [409, 2374]],
  [[387, 2418], [284, 2594]], [[259, 2491], [190, 2610]], [[605, 2398], [764, 2476]],
  [[-97, 3253], [-233, 3189]], [[-305, 3218], [-678, 3983]], [[-675, 4087], [-531, 4155]],
  [[-1651, 4678], [-1702, 5027]], [[-1946, 5375], [-1848, 5119]],
  [[-1244, 5139], [-1386, 5448]], [[-1463, 5588], [-1584, 5841]], [[-1672, 6019], [-1749, 6187]],
  [[-459, 5213], [-533, 5386]], [[-555, 5517], [-746, 6104]], [[-739, 6190], [-860, 6521]],
];
const gates = [[488, 2271, 116], [366, 2488, 210], [-306, 3166, 207], [-575, 4135, 116], [-1636, 4653, 186], [-1432, 6478, 27]];
const pads = [
  [210, 3001, 116, 192, 55], [384, 3064, 116, 124, 92], [2, 3070, 26, 120, 45],
  [-1204, 4640, 116, 201, 74], [-1333, 4785, 143, 120, 89], [-458, 3640, 26, 390, 86],
  [-671, 3533, 26, 345, 122], [-815, 3809, 26, 200, 125], [-865, 3907, 26, 112, 90],
  [-852, 5295, 11, 337, 382], [-1212, 5710, 25, 153, 135], [-829, 5888, 18, 226, 105],
  [-1356, 6004, 25, 338, 264], [-992, 6394, 18, 184, 153], [-1432, 6388, 25, 145, 193],
];

function mast(register, x, z, height) {
  const a = direction(x, z, 26);
  const light = height > 30 ? 0xf1f6ff : 0xffac50;
  register(distant, [x, z], along => {
    const put = along(a), h = z > 7400 ? 0 : H(x, z);
    put(0, 0, h + .55, 1.8, 1.8, .94, 0xa39e92);
    put(0, 0, h + height / 2, .53, .53, height, steel, 'taper');
    put(0, 0, h + height, 3.8, 3.8, .34, 0x434b4c, 'round');
    for (let j = 0; j < 6; j++) {
      const head = along(direction(x, z, j * 60));
      head(1.7, 0, h + height + .6, .69, 1.03, .76, 0x454947);
      head(2.04, 0, h + height + .49, .26, 1.02, .76, light, 'lamp');
    }
  });
  register(middle, [x, z], along => {
    const put = along(a), h = H(x, z);
    put(0, .39, h + 1.3, .61, .44, .77, 0x858584);
    for (let i = 0; i < 4; i++) put(0, 0, h + height - 2.4 + i * .38, .52, .52, .19, 0x99432d, 'round');
  });
}

function fence(register, [p, q], streets) {
  const a = axis(p, q), n = Math.ceil(a.length / 28), length = a.length / n;
  for (let i = 0; i < n; i++) {
    const s = (i + .5) * length, pt = a.at(s);
    if (streets && [0, .25, .5, .75, 1].some(f => {
      const nearest = streets.nearest(...a.at((i + f) * length), 14);
      return nearest && nearest.d < streets.w[nearest.e] / 2 + 2.6;
    })) continue;
    register(middle, pt, along => {
      const put = along(a), h = H(...pt);
      put(s, 0, h + .26, length, .32, .39, 0xb1aba1);
      for (const y of [.5, 1.22, 2.31]) put(s, 0, h + y, length, .046, .058, 0x4e5e5f);
      for (let k = 0; k < 8; k++) put((i + k / 8) * length, 0, h + 1.29, .094, .094, 2.38, 0x515e5c);
    });
    register(near, pt, along => {
      const put = along(a), h = H(...pt);
      for (let k = 0; k < length; k += .23) put(i * length + k, 0, h + 1.36, .021, .021, 1.81, 0x626e68);
    });
  }
}

function gate(register, [x, z, b]) {
  const a = direction(x, z, b);
  register(middle, [x, z], along => {
    const put = along(a), h = H(x, z);
    put(0, 0, h + .072, 48, 15.92, .134, 0x777878);
    for (let i = -3; i <= 3; i++) put(i * 7, 0, h + .149, 3.49, .16, .017, white);
    put(0, 0, h + 6.31, 4.65, 17.7, .56, 0xb7b9b6);
    put(0, 0, h + 6.02, 4.69, 17.8, .13, 0x296677);
    for (const sign of [-1, 1]) {
      put(0, sign * 7, h + .151, 48, .17, .018, paint);
      put(sign * 8, sign * 3.55, h + .151, .43, 6.84, .018, white);
      put(0, sign * 7.7, h + 3.12, .37, .38, 6.14, steel);
      put(0, sign * 7.7, h + .61, 2.84, 1.28, 1.08, paint);
      put(0, sign * 4.65, h + 5.9, .8, 2.34, .18, white, 'lamp');
      put(0, sign * 3.85, h + 5.59, 4.79, 1.53, .78, 0x24363c);
      for (const end of [-1, 1]) {
        put(end * 2.42, sign * 3.85, h + 5.58, .08, .42, .42, 0x58dd95, 'lamp');
        put(end * 3.84, sign * 7.7, h + .9, .24, .24, 1.61, paint, 'round');
        put(end * 3.84, sign * 7.7, h + 1.33, .25, .25, .26, 0x383c3d, 'round');
      }
    }
    put(0, 10, h + 1.11, 3.2, 2.58, 2.16, 0xdcd9c9);
    put(0, 10, h + 2.06, 3.24, 2.63, 1.1, 0x3f5659);
    put(0, 10, h + 2.78, 3.56, 2.89, .32, 0x296677);
    for (const end of [-1, 1]) for (const side of [-1, 0, 1]) put(end * 1.63, 10 + 1.28 * side, h + 2.06, .12, .096, 1.12, 0x9ea8a3);
  });
}

function park(register, [x, z, bearing, rows, length, exportCars]) {
  const a = direction(x, z, bearing), pitch = exportCars ? 2.68 : 3.53, width = pitch * rows;
  register(distant, [x, z], along => {
    const put = along(a);
    for (let i = 0; i < rows; i++) {
      const d = (i + .5) * pitch - width / 2;
      const lo = H(...a.at(-length / 2, d)), hi = H(...a.at(length / 2, d));
      put(0, d, (lo + hi) / 2 + .08, length, pitch, .12, 0x868581, 'box', hi - lo);
      put(0, d - pitch / 2, (lo + hi) / 2 + .154, length, .12, .015, white, 'box', hi - lo);
      for (const sign of [-1, 1]) put(sign * length / 2, d, (sign < 0 ? lo : hi) + .155, .22, pitch, .019, paint);
    }
  });
  register(middle, [x, z], along => {
    const place = along(a);
    const n = Math.floor(length / (exportCars ? 5.4 : 19));
    for (let i = 0; i < rows; i++) {
      const d = (i + .5) * pitch - width / 2;
      for (let j = 0; j < n; j++) {
        const s = length * ((j + .5) / n - .5), k = hash(x + i, z + j);
        const h = H(...a.at(s, d));
        const put = (u, v, y, ...shape) => place(u, v, h + y, ...shape);
        if (!exportCars) {
          put(s, d, .155, .14, .87, .016, white);
          if (k < .78) continue;
          put(s, d, 2.56, 13.48, 2.5, 2.63, k > .95 ? 0x9daaad : 0xe5e2d9);
          put(s, d, 1.08, 12.8, 2.35, .39, 0x3b4141);
          for (const axle of [4.1, 5.2, -4.7]) put(s + axle, d, .66, 1, 2.25, 1, 0x353639);
        } else if (k < .84) {
          const paint = cars[Math.floor(hash(i, x + z + j) * cars.length)];
          put(s, d, .69, 4.47, 1.87, .83, paint);
          for (const axle of [-1.4, 1.36]) put(s + axle, d, .39, .52, 1.89, .5, 0x28282a);
          put(s - .19, d, 1.24, 2.98, 1.7, .52, 0x46525b);
          put(s - .19, d, 1.52, 2.63, 1.61, .12, paint);
        }
      }
    }
  });
}

function stackBase(register, slot) {
  const { x, z, rows, bays, bearing } = slot, a = direction(x, z, bearing);
  const length = bays * 12.5, width = rows * 2.64;
  register(distant, [x, z], along => {
    const put = along(a);
    put(0, 0, .069, length + 4, width + 2.4, .124, 0x98948b);
    for (const sign of [-1, 1]) put(0, sign * (width / 2 + .75), .143, length + 3, .17, .013, paint);
  });
  register(middle, [x, z], along => {
    const put = along(a);
    for (let i = 0; i <= bays; i++) {
      const s = 12.5 * i - length / 2;
      put(s, 0, .144, .12, width, .016, white);
    }
  });
}

export function yards(register, layout, streets) {
  for (const lot of lots) park(register, lot);
  for (const fenceLine of fences) for (let j = 1; j < fenceLine.length; j++) fence(register, fenceLine.slice(j - 1, j + 1), streets);
  for (const entry of gates) gate(register, entry);
  for (const slot of layout.slots) stackBase(register, slot);
  for (const [x, z, b, length, width] of pads) {
    const a = direction(x, z, b);
    register(distant, [x, z], along => {
      const put = along(a);
      put(0, 0, .076, length, width, .117, 0xaaa79c);
      for (const side of [-1, 1]) put(0, side * (width / 2 - 1), .14, length - 3, .2, .01, 0xf0dda8);
    });
  }
  for (const [x, z] of [[455, 2029], [538, 2317], [751, 2457], [332, 2611], [420, 2973], [172, 2942], [298, 4176], [-923, 3904], [-1237, 4652], [-1771, 5059], [-1790, 5438], [-2154, 5764], [-1989, 6098], [-1649, 6858]]) mast(register, x, z, 27);
  for (const quay of layout.quays) {
    if (!['prat', 'sud'].includes(quay.id)) continue;
    const a = axis(...quay.line), best = quay.id === 'prat';
    for (let s = 91; s < a.length - 40; s += 226) {
      for (const d of best ? [85, 493] : [58, 355]) mast(register, ...a.at(s, d), 39);
    }
    if (best) {
      register(distant, a.at(a.length / 2, 315), along => {
        const put = along(a);
        put(a.length / 2, 332, -1.27, a.length, 664, 2.77, 0xa29e90);
        put(a.length / 2, 60, .12, a.length, 26, .028, 0x83827d);
      });
    }
  }
}
