const areas = [];
function site(x, z, degrees, left, top, right, bottom) {
  const a = degrees * Math.PI / 180;
  areas.push({ x, z, c: Math.cos(a), s: Math.sin(a), left, top, right, bottom });
}
site(962, 1728, 30.9, -80, -75, 96, 75);
for (const side of [-50, 50]) site(962, 1728, 30.9, -146, side - 21, -71, side + 21);
site(597, 3448, 26, -89, -958, 56, 810);
site(383, 2595, 30, -120, 45, -49, 85);
site(505, 1890, 6.3, -26, -153, 49, -19);
site(130, 4930, 9.218, 42, -571, 84, -491);
site(130, 4930, 9.218, -59, -156, 56, 95);
site(130, 4930, 9.218, -25, -383, 53, -228);
for (const x of [-56, 56]) for (const z of [-31, 31]) site(949.1, 2452.4, 25.75, x - 11, z - 11, x + 11, z + 11);

site(290, 2990, 26.1, -6, -158, 222, 60);
site(-1200, 4690, 52.8, -98, -104, 49, 153);
site(-455, 5135, 18, -28, -8, 9, 35);
site(-969, 6000, 18.2, -175, -257, 222, 166);
site(-981, 5540, 0, 151, -388, 453, -108);
site(-981, 5540, 0, -117, -270, 7, -47);
site(-308, 3860, 26.3, -415, -320, -351, 233);
site(-308, 3860, 26.3, -242, -512, -129, -296);
site(-308, 3860, 26.3, -232, 51, -183, 118);
site(515, 2510, 25.75, -187, -81, -144, -54);

export const terminalPolygons = areas.map(({ left, top, right, bottom, x, z, c, s }) =>
  [[left, top], [right, top], [right, bottom], [left, bottom]].map(([u, v]) => [x + c * u - s * v, z + s * u + c * v]));

export function terminalFootprint(x, z) {
  if (z < 1490 || x > 1100) return false;
  for (const a of areas) {
    const u = (x - a.x) * a.c + (z - a.z) * a.s;
    if (u < a.left || u > a.right) continue;
    const v = (z - a.z) * a.c - (x - a.x) * a.s;
    if (v >= a.top && v <= a.bottom) return true;
  }
  return false;
}
