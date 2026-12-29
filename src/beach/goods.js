import { cyl, rbox, rod, torus } from '../shapes.js';
import { held } from '../people/things.js';

const white = 0xfff8ec,
  silver = 0xbfc4c7;
export const can = (x = 0, y = 0, z = 0) => [
  cyl(0.032, 0.032, 0.116, 0xbc281b, 16, x, y, z),
  cyl(0.0326, 0.0326, 0.024, 0xefbd47, 16, x, y + 0.004, z),
  ...[-1, 1].map((s) => cyl(0.03, 0.03, 0.006, silver, 16, x, y + s * 0.06, z)),
  torus(0.008, 0.0017, 0x75797c, x, y + 0.064, z, Math.PI / 2),
];
export const sandwich = (x = 0, y = 0, z = 0) => [
  ...[-1, 1].map((s) => rbox(0.075, 0.032, 0.216, 0.015, 0xe7a455, x, y + s * 0.022, z)),
  rbox(0.087, 0.01, 0.19, 0.004, 0xbd4734, x, y, z),
  rbox(0.082, 0.008, 0.202, 0.003, 0x769f32, x, y + 0.007, z),
  rbox(0.082, 0.09, 0.088, 0.012, white, x, y, z + 0.064),
];

export function stock() {
  const handle = (color) =>
    [-1, 1].map((s) => rod([0, -0.16, s * 0.19], [0, 0, s * 0.04], 0.009, color)).concat(rod([0, 0, -0.04], [0, 0, 0.04], 0.012, color));
  return [
    held('beer', 23, [
      ...handle(white),
      rbox(0.225, 0.26, 0.4, 0.024, 0x117ea5, 0, -0.305),
      rbox(0.24, 0.045, 0.41, 0.016, white, 0, -0.16),
      ...can(0, -0.095, -0.085),
    ]),
    held('food', 23, [
      ...handle(0xa06639),
      rbox(0.23, 0.18, 0.41, 0.035, 0xb47642, 0, -0.24),
      rbox(0.24, 0.02, 0.42, 0.009, 0xe9bb71, 0, -0.16),
      ...sandwich(-0.05, -0.13),
      ...sandwich(0.05, -0.128),
    ]),
    held('masseuse', 23, [
      ...handle(0x725441),
      rbox(0.18, 0.26, 0.38, 0.032, 0xd8b78b, 0, -0.27),
      cyl(0.055, 0.055, 0.39, 0x66c4be, 12, 0, -0.13, 0, Math.PI / 2),
      cyl(0.03, 0.03, 0.396, white, 12, 0, -0.13, 0, Math.PI / 2),
    ]),
  ];
}
