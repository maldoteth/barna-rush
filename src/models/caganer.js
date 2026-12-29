// Treasure: the shepherd who squats at the back of every Catalan nativity scene. Clay, red cap, white shirt, black sash, no shame. Seen from the front he is only smoking a pipe.
export const meta = {
  id: 'caganer', name: 'Caganer',
  about: 'The caganer has squatted in Catalan cribs since about the 18th century. He fertilises the earth, and so brings luck.',
  kind: 'treasure',
};
export function build(k, detail) {
  const { body, ball, put, cyl, lathe, rod, hash, shade, skin, tube, box } = k, far = detail > 0, s = far ? 7 : 14, C = 0xd9a17c, matte = [];
  matte.push(shade(lathe([[0, 0], [.095, 0], [.098, .01], [.085, .02], [0, .022]], 0x6f7a3c, far ? 10 : 22), (x, y, z, c) => c.multiplyScalar(.75 + .5 * hash(Math.round(x * 200), Math.round(z * 200)))));
  // legs folded, feet flat, trousers down behind
  for (const q of [-1, 1]) matte.push(body([{ at: [q * .03, .066, .032], r: .029 }, { at: [q * .042, .082, 0], r: .026 }, { at: [q * .046, .092, -.03], r: .023 }], 0x2a2a30, s), body([{ at: [q * .046, .095, -.032], r: .022 }, { at: [q * .046, .062, -.022], r: .018 }, { at: [q * .046, .032, -.014], r: .015 }], 0xe9e4d6, s), put(ball(.017, 0x5a3a22), { at: [q * .046, .03, -.026], scale: [.85, .6, 1.6] }));
  matte.push(put(ball(.036, C), { at: [-.016, .064, .046], scale: [.8, .85, .8] }), put(ball(.036, C), { at: [.016, .064, .046], scale: [.8, .85, .8] }));
  // shirt, sash, arms on the knees
  matte.push(body([{ at: [0, .082, .03], r: [.04, .034] }, { at: [0, .115, .018], r: [.043, .036] }, { at: [0, .15, .006], r: [.047, .034] }, { at: [0, .172, 0], r: [.03, .024] }], 0xf0ece0, far ? 9 : 18), body([{ at: [0, .088, .028], r: [.044, .038] }, { at: [0, .108, .021], r: [.046, .039] }], 0x9d1b20, far ? 9 : 18)); for (const q of [-1, 1]) matte.push(body([{ at: [q * .044, .158, .004], r: .017 }, { at: [q * .064, .125, -.01], r: .0145 }, { at: [q * .05, .108, -.036], r: .012 }], 0xf0ece0, s), ball(.0125, C, q * .047, .107, -.044));
  // head: round, pink cheeks, a nose, a pipe, and the long red cap folded forward
  matte.push(put(ball(.034, C), { at: [0, .204, -.006], scale: [.94, 1.05, .98] }), ball(.0075, 0xcf8a68, 0, .2, -.041)); for (const q of [-1, 1]) matte.push(ball(.0034, 0x14110f, q * .012, .21, -.0365), ball(.0085, 0xd98a72, q * .018, .196, -.0265), put(ball(.007, C), { at: [q * .033, .202, -.004] }), put(box(.011, .0022, .003, 0x4a3020), { at: [q * .012, .2175, -.0355], rot: [0, 0, -q * .15] })); matte.push(tube([[.006, .1885, -.036], [.014, .185, -.055], [.017, .186, -.062]], .0022, 0x3a2417, 8, 5), cyl(.0062, .005, .012, 0x4a2c18, 8, .0175, .192, -.063));
  matte.push(lathe([[.0355, .214], [.0375, .222], [.035, .231]], 0x1b1b1e, s + 4, 0, 0, -.004), body([{ at: [0, .226, -.004], r: [.035, .034] }, { at: [0, .246, -.002], r: [.031, .029] }, { at: [.004, .262, -.012], r: [.022, .02] }, { at: [.012, .262, -.032], r: [.015, .013] }, { at: [.018, .25, -.046], r: [.011, .01] }, { at: [.02, .24, -.05], r: .005 }], 0xb81c22, far ? 8 : 16));
  matte.push(body([{ at: [0, .021, .075], r: .013 }, { at: [0, .03, .076], r: .01 }, { at: [.002, .038, .073], r: .005 }], 0x5a3a1c, 7), rod([-.07, .02, .02], [-.074, .15, -.03], .0032, 0x7a5a36, .0026, 6));
  return { parts: { matte } };
}
