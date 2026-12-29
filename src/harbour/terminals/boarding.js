import { group, structure, sides, white, graphite, steel, glass } from './structure.js';

export function walkway(s, a, b, width = 3.8, braces = true) {
  const { beam, detail } = s;
  const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz);
  const point = (t, y, side) => [a[0] + dx * t - side * dz / len, a[1] + (b[1] - a[1]) * t + y, a[2] + dz * t + side * dx / len];
  beam(a, b, width, .51, white);
  beam(point(0, 1.64, 0), point(1, 1.64, 0), width - .22, 2.85, glass);
  beam(point(0, 3.18, 0), point(1, 3.18, 0), width + .38, .36, white);
  const count = Math.ceil(len / (braces ? 4.6 : 2.9));
  for (const sign of sides) {
    const w = sign * width / 2;
    beam(point(0, .55, w), point(1, .55, w), .13, .15, steel);
    detail(() => {
      for (let i = 0; i < count; i++) {
        const t = i / count, next = (i + 1) / count;
        beam(point(t, 0, w), point(t, 3.2, w), .13, .13, white);
        if (braces) {
          beam(point(t, .14, w), point(next, 3.12, w), .095, .1, white);
          beam(point(t, 3.12, w), point(next, .14, w), .095, .1, white);
        }
      }
    });
  }
  for (let i = 8; i < len - 2; i += 17) {
    const [x, y, z] = point(i / len, 0, 0);
    s.cyl(.35, .43, y, white, 8, x, y / 2, z);
    beam(point(i / len, -.5, -width / 2), point(i / len, -.5, width / 2), .64, .62, steel);
    s.light(() => s.box(.84, .19, .74, 0xffe6bf, x, y - .86, z));
  }
}

export function boardingBridge(s, shore, quay, z, y, target, floor = 5.9) {
  const { box, cyl, beam, detail } = s;
  const sign = Math.sign(quay - shore), base = quay - sign * 4.5;
  walkway(s, [shore, y, z], [base, floor, z + 6], 2.85, false);
  for (const end of sides) {
    const v = z + 6 + 2.58 * end;
    box(6.6, .6, .71, steel, base, 1.06, v);
    for (const side of sides) {
      const x = base + side * 2.66;
      cyl(.68, .68, .64, 0x232e31, 10, x, .77, v, 0, 0, Math.PI / 2);
      box(.42, floor + 3.1, .42, white, x, (floor + 4.1) / 2, v);
      beam([x, 1.1, v], [base - side * 2.66, floor - .4, v], .22, .21, white);
      detail(() => box(.61, 2.42, .61, steel, x, 2.42, v));
    }
    box(6.36, .44, .54, white, base, floor + 3.75, v);
    s.light(() => box(.32, .29, .3, 0xff9827, base, floor + 4.09, v));
  }
  box(5.5, 3.25, 5.12, 0x456271, base, floor + 1.54, z + 6);
  box(6, .55, 5.6, white, base, floor, z + 6);
  box(6, .45, 5.58, white, base, floor + 3.27, z + 6);
  if (target !== undefined) {
    walkway(s, [base, floor, z + 6], [target, floor, z + 6], 2.94, false);
    box(.65, 3.6, 3.4, graphite, target, floor + 1.54, z + 6);
  }
}

export function wtcGate(root, materials, connected) {
  const gate = group(root, 962, 1728, 30.9);
  const s = structure(gate, materials);
  walkway(s, [-106, 5.9, 61], [-106, 5.9, 73], 3.2, false);
  s.box(4.4, 5.8, 3.6, steel, -106, 3, 72);
  s.finish();
  const sliding = group(gate, -106, 72);
  const arm = structure(sliding, materials);
  walkway(arm, [0, 5.9, 0], [0, 5.9, 11], 2.94, false);
  arm.box(3.4, 3.6, .48, graphite, 0, 7.5, 11);
  arm.finish();
  return departure => {
    sliding.scale.z = connected && !departure ? 1 : .38;
  };
}
