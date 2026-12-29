// Two electric scooters: one on its stand, one that has given up. No brand. 1.15 m long, 1.2 tall; the front looks to -z.
export const meta = {
  id: 'patinet', name: 'Electric scooters', kind: 'street',
  about: 'Patinet: the city allows no shared ones, so these two belong to somebody who will be back in five minutes.',
  place: { order: 70, at: 'kerb', every: 75, chance: .34, streets: ['main', 'high', 'side'], districts: { raval: 1.5, gotic: .8, barceloneta: 1.3, poblenou: 1.4, '*': 1 }, size: [2.15, 1.15], tall: 1.2, out: .95, walk: 1.5, turn: .12, apart: 45, solid: .3, near: 15, far: 70, maxNear: 5, maxFar: 20, max: 420, colors: [0x1d2023, 0x24282b, 0xc9ccca, 0x3a4a5a, 0x8c2a24, 0x4f7f5a] },
};
export function build(k, detail) {
  const far = !!detail, { put, rod, box, cyl, tube, copy } = k, Q = Math.PI / 2, out = { tint: [], rubber: [], metal: [], matte: [], signal: [] };
  const one = (to, i) => {
    const P = { tint: [], rubber: [], metal: [], matte: [], signal: [] }, sg = far ? 4 : 10, F = [0, .11, -.46], B = [0, .11, .43], H0 = [0, .19, -.4], H1 = [0, 1.08, -.27];
    for (const w of [F, B]) { P.rubber.push(put(k.paint(new k.THREE.TorusGeometry(.086, .024, far ? 4 : 7, far ? 9 : 20), 0x17191a), { rot: [0, Q, 0], at: w })); if (!far) P.metal.push(cyl(.064, .064, .034, 0x585e60, 16, ...w, 0, 0, Q), cyl(.022, .022, .075, 0x9ba0a1, 10, ...w, 0, 0, Q), ...Array.from({ length: 5 }, (_, j) => { const a = j * Math.PI * 2 / 5; return box(.037, .05, .012, 0x35393b, 0, w[1] + Math.cos(a) * .04, w[2] + Math.sin(a) * .04, a); })); }
    P.tint.push(far ? box(.15, .05, .62, 0xffffff, 0, .16, .06) : put(k.rbox(.155, .062, .66, .022, 0xffffff), { at: [0, .155, .06] }), rod(H0, H1, .021, 0xffffff, .0185, sg), rod([0, .17, -.25], [0, .3, -.385], .027, 0xffffff, .022, sg)); P.rubber.push(box(.13, .008, .56, 0x1c1e1f, 0, .1895, .07));
    if (!far) { for (let j = 0; j < 6; j++) P.rubber.push(box(.11, .004, .012, 0x2b2e2f, 0, .195, -.16 + j * .085)); for (const s of [-1, 1]) P.metal.push(rod([s * .045, .11, -.46], [s * .035, .3, -.39], .011, 0x6b7173, .011, 7), rod([s * .05, .14, .36], [s * .05, .11, .43], .012, 0x6b7173, .012, 7)); P.tint.push(cyl(.031, .034, .13, 0xffffff, 14, 0, .28, -.387, .145)); P.metal.push(cyl(.027, .027, .02, 0xa3a9aa, 14, 0, .36, -.375, .145), box(.02, .055, .03, 0xa3a9aa, .028, .33, -.36)); }
{ const n = far ? 2 : 7, g = Array.from({ length: n + 1 }, (_, j) => { const a = .3 + j / n * 1.9; return [-1, 1].map(q => [q * .038, .11 + Math.sin(a) * .125, .43 + Math.cos(a) * .125]); }); P.matte.push(k.skin(g, 0x232628), k.skin(g.map(r => r.map(([x, y, z]) => [x, .11 + (y - .11) * .97, .43 + (z - .43) * .97]).reverse()), 0x17191a)); } // rear mudguard
    P.metal.push(rod([-.235, 1.085, -.268], [.235, 1.085, -.268], .0125, 0x2b2f31, .0125, sg)); for (const s of [-1, 1]) { P.rubber.push(rod([s * .135, 1.085, -.268], [s * .24, 1.085, -.268], .0175, 0x141617, .0175, sg)); if (!far) P.metal.push(tube([[s * .12, 1.085, -.285], [s * .15, 1.078, -.315], [s * .225, 1.07, -.312]], .0055, 0x9aa0a1, 10, 5)); }
    if (!far) { P.matte.push(put(k.rbox(.07, .02, .1, .008, 0x111314), { rot: [.35, 0, 0], at: [0, 1.105, -.262] }), box(.05, .045, .035, 0x141617, 0, 1.0, -.308), tube([[.05, 1.075, -.29], [.06, .98, -.33], [.035, .7, -.36], [.02, .4, -.41]], .0045, 0x111213, 11, 4), tube([[-.07, 1.075, -.29], [-.06, .95, -.33], [-.03, .7, -.355], [-.015, .32, -.42]], .0045, 0x111213, 11, 4)); P.signal.push(cyl(.013, .013, .006, 0x7d827d, 12, 0, 1.0, -.327, Q), box(.04, .014, .006, 0x5a0f0c, 0, .158, .556)); P.metal.push(rod([-.07, .13, .1], [-.16, .012, .16], .009, 0x8e9495, .009, 7)); }
    for (const s in P) if (P[s].length) out[s].push(...put(P[s], to));
  };
  one({ at: [-.69, 0, .02], rot: [0, .12, .1] }, 0); one({ at: [-.1, .105, .12], rot: [0, -.35, -1.44] }, 1); // the second lies on its side
  const cable = far ? [] : [tube([[-.66, .5, -.3], [-.57, .42, -.3], [-.6, .25, -.22], [-.69, .2, -.18], [-.74, .3, -.26], [-.7, .48, -.32], [-.66, .5, -.3]], .009, 0x2f6f9a, 22, 5)]; out.rubber.push(...cable); for (const s in out) if (!out[s].length) delete out[s];
  return { parts: out };
}
