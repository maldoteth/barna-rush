import { hash } from '../../data.js';
import { axis, direction, distant, middle, near } from './batches.js';

export const escullera = [[493, 3795], [452, 3881], [433, 3978], [396, 4122], [380, 4218], [149, 5620], [127, 5758], [107, 5903], [-39, 6734], [217, 7739]];
const coast = [[1074, 2640], [852, 3091], [502, 3818]];
const toe = [[1094, 2644], [878, 3102], [507, 3876], [497, 3942], [458, 4017], [440, 4137], [420, 4200], [171, 5770], [153, 5784], [-9, 6727], [248, 7748]];
const rock = [0x817e75, 0x918a7f, 0xa59c8d, 0xb9afa0, 0xafa595];

function armour(register, a, s, length, offset, wide) {
  const anchor = a.at(s, offset);
  register(distant, anchor, along => {
    const put = along(a);
    put(s, offset, .22, length + .24, 2.85, 5.2, 0xaa9f8b);
    put(s, offset, 2.91, length + .18, 3.3, .32, 0xc2b6a1);
    put(s, offset + 5.5, -.11, length + .22, 8.6, 4, 0x7b796e);
    put(s, offset + 13, -1.08, length + .22, 7, 3.74, 0x736f66);
    if (wide) put(s, offset + 19, -1.42, length + .22, 6, 3.15, 0x716d66);
  });
  register(middle, anchor, along => {
    const put = along(a);
    for (let i = 0; i < length; i += 5.2) {
      put(s - length / 2 + i, offset - 1.43, 1.34, .075, .05, 2.62, 0x837767);
      for (let j = 0; j < (wide ? 6 : 5); j++) {
        const k = hash(s + i, j * 7 + anchor[1]), r = hash(anchor[0] + i, j + 71);
        const d = 3.4 + j * 3.71 + r * 1.8;
        const [x, z] = a.at(s - length / 2 + i + k * 3, offset + d);
        const boulder = along(direction(x, z, k * 180));
        boulder(0, 0, 1.18 - d * .153 + .6 * r, 5.5 + 2.8 * r, 4.7 + k, 3.95 + 1.8 * k, rock[Math.floor(k * rock.length)], 'stone');
      }
    }
  });
}

function lane(register, a, s, length, exposed) {
  const pt = a.at(s);
  register(distant, pt, along => {
    const put = along(a);
    put(s, 0, .093, length + .43, 10.1, .108, 0x777674);
    for (const sign of [-1, 1]) {
      put(s, 4.26 * sign, .153, length + .09, .16, .01, 0xdedbc9);
      put(s, 4.94 * sign, .185, length + .2, .28, .127, 0xbeb9ac);
    }
    if (exposed) {
      put(s, -6.21, .29, length + .11, 1.26, .88, 0xaca694);
      put(s, -6.21, .86, length + .11, .77, .39, 0xb9b3a5);
    }
  });
  register(middle, pt, along => {
    const put = along(a);
    const n = Math.ceil(length / 9);
    for (let i = 0; i < n; i++) put(s + ((i + .5) / n - .5) * length, 0, .153, 3.1, .14, .011, 0xe7e1d0);
    if (exposed) {
      put(s, -5.77, .89, .26, .27, .7, 0x474848);
      put(s, -5.6, 1, .28, .08, .11, 0xefad21);
    } else {
      put(s, 5.58, 4.29, .18, .18, 8.42, 0x767a7b, 'taper');
      put(s, 4.3, 8.4, .18, 2.68, .14, 0x777c80);
      put(s, 3, 8.32, .44, 1, .18, 0xf7ecc9, 'lamp');
    }
  });
  register(near, pt, along => {
    const put = along(a);
    for (const d of [-3.1, -1.23, 1.23, 3.1]) put(s, d, .15, length, .22, .003, 0x6f6f6c, 'sheet');
    for (let i = 0; i < length; i += 6.5) put(s - length / 2 + i, 4.61, .184, .21, .28, .07, 0xd0cec1);
  });
}

function europaBank(register) {
  const line = [[1093.5, 2643.53], [1126.44, 2636.97], [1114.15, 2532.45], [1093.36, 2458.62], [1110.88, 2453.52], [1092.6, 2421.12], [1088.36, 2418.63], [1078.38, 2421.62], [1075.92, 2425.72], [1079.06, 2459.49], [1037.27, 2471.23], [1024.92, 2496.64]];
  register(distant, [1082, 2498], along => {
    for (let i = 1; i < line.length; i++) {
      const a = axis(line[i - 1], line[i]), put = along(a), l = a.length;
      put(l / 2, .38, -1.05, l + .2, 1.22, 2.45, 0x7d7a70);
      put(l / 2, .4, -1.52, l + .18, 1.32, .62, 0x495048);
      put(l / 2, .45, .29, l + .09, 1.44, .34, 0xaca89c);
      put(l / 2, 2.58, .08, l, 4.7, .125, 0x868780);
      put(l / 2, 1.52, .15, l, .16, .014, 0xe7a729);
      for (const y of [.91, 1.39]) put(l / 2, .56, y, l, .077, .073, 0x485c5d);
      for (let k = 0; k < l; k += 2.9) put(k, .56, .93, .085, .083, 1.09, 0x576a68);
      for (let k = 1; k < l - 2; k += 5.2) put(k, -.25, -.63, .49, .31, 1.72, 0x36393a);
    }
    const yard = along(direction(1084, 2487, 344));
    yard(0, 0, .079, 52, 33, .122, 0x8c8a83);
    yard(0, 15, .151, 51, .17, .01, 0xe1ddc6);
    for (let i = 0; i < 7; i++) yard(-20 + i * 6.3, 5, .15, .13, 17, .012, 0xd4cbb2);
    const apron = along(direction(1098, 2577, 354));
    apron(0, 0, .076, 116, 22, .128, 0x88877f);
    for (const side of [-1, 1]) apron(0, side * 9.7, .15, 116, .14, .011, 0xe8c06a);
    for (let i = 0; i < 9; i++) apron(-52 + 13 * i, 0, .15, 5, .16, .016, 0xe8e5ce);
    for (const [x, z] of [[1083, 2431], [1042, 2476], [1108, 2540], [1116, 2613]]) {
      const pole = along(direction(x, z, 90));
      pole(0, 0, 4.7, .26, .26, 9.35, 0x727979, 'taper');
      pole(0, 0, 9.39, .76, .68, .47, 0xffefc6, 'lamp');
      pole(0, 0, .61, .78, .78, 1.02, 0xb5b2a7);
    }
  });
}

export function breakwater(register) {
  europaBank(register);
  for (let i = 1; i < toe.length; i++) {
    const a = axis(toe[i - 1], toe[i]), count = Math.ceil(a.length / 30), l = a.length / count;
    for (let j = 0; j < count; j++) {
      register(middle, a.at((j + .5) * l), along => {
        for (let d = -9; d <= 4; d += 3.3) {
          for (let k = 0; k < l; k += 3.7) {
            const r = hash(j * l + k + i, d);
            const [x, z] = a.at(j * l + k + 1.5 * r, d + r);
            along(direction(x, z, 180 * r))(0, 0, -.81 - .17 * d, 4.1 + r, 4.7, 3.4 + r, rock[Math.floor(r * rock.length)], 'stone');
          }
        }
      });
    }
  }
  for (const line of [coast, escullera]) {
    for (let i = 1; i < line.length; i++) {
      const a = axis(line[i - 1], line[i]), n = Math.ceil(a.length / 43), length = a.length / n;
      for (let j = 0; j < n; j++) {
        const s = (j + .5) * length, z = a.at(s)[1];
        if (line === escullera) lane(register, a, s, length, z > 5770);
        armour(register, a, s, length, line === coast ? 0 : 7.6, z < 5720);
      }
    }
  }
  const tip = direction(217, 7739, 165);
  register(distant, tip.at(0), along => {
    const put = along(tip);
    put(0, 0, -.99, 32, 32, 2.54, 0x9e978b, 'round');
    put(6, 0, .61, 8, 8, .91, 0xbcbab1, 'round');
    put(6, 0, 4.58, 3.54, 3.54, 7.12, 0x267d68, 'taper');
    put(6, 0, 8.27, 3.65, 3.65, .42, 0xebe6d3, 'round');
    put(6, 0, 9.13, 1.26, 1.26, 1.43, 0x2fee8e, 'lamp');
    put(6, 0, 9.94, 1.77, 1.77, .23, 0x287a61, 'round');
    put(4.44, 0, 2.01, .28, 1.06, 1.92, 0x23564a);
    for (let i = 0; i < 12; i++) {
      const rail = along(direction(...tip.at(6), i * 30));
      rail(1.63, 0, 8.97, .056, .056, 1.02, 0x40655b);
      rail(1.63, 0, 9.44, .059, .91, .062, 0x40655b);
    }
  });
}
