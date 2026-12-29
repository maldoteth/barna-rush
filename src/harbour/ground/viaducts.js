import { H } from '../../land.js';
import { axis, middle } from './batches.js';

const elevated = [3848, 3861, 3870, 3874, 3875, 3881, 4016, 4018, 4020, 4024, 4026, 4028, 4037, 4038, 4039, 5543, 9031, 21830, 21831, 23341, 25253];

function parapet(register, a, side, width, pier) {
  const d = side * (width / 2 + .47);
  register(middle, a.at(a.length / 2, d), along => {
    const put = along(a), h0 = H(...a.at(0)), h1 = H(...a.at(a.length));
    const s = a.length / 2, y = (h0 + h1) / 2, grade = h1 - h0;
    put(s, d, y - .69, a.length + .07, 1.14, 1.59, 0x918e85, 'box', grade);
    put(s, d, y + .24, a.length + .06, .48, .46, 0xb6b1a6, 'box', grade);
    put(s, d, y + .9, a.length + .04, .13, .22, 0x8c9393, 'box', grade);
    for (let k = 0; k < 3; k++) {
      const sample = k / 3;
      put(a.length * sample, d, h0 + sample * grade + .72, .12, .13, .61, 0x656764);
    }
    if (!pier) return;
    put(s, side * 2.96, y - 1.62, 2.25, 4.65, 1.11, 0x949087);
    put(s, side * 2.96, y - 5.32, 1.75, 2.04, 7.12, 0x999389, 'round');
  });
}

export function viaducts(register, streets) {
  if (!streets) return;
  for (const e of elevated) {
    const length = streets.len[e], n = Math.ceil(length / 8);
    for (let i = 0; i < n; i++) {
      const p = streets.at(e, i * length / n), q = streets.at(e, (i + 1) * length / n);
      if (p.z < 2200 || p.x > 500 || p.x < -2200) continue;
      const a = axis([p.x, p.z], [q.x, q.z]);
      for (const side of [-1, 1]) parapet(register, a, side, streets.w[e], i % 4 === 2);
    }
  }
}
