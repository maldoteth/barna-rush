// Bundled wires clipped along the front, len long, as they run over the ground floors of the old town: y = 0 is the clips. n wires, k: which way they sag.
// drop: a branch that climbs or falls that many metres at the right end
export const meta = { id: 'bcnv_cables', name: 'Cables along the first floor', size: { len: 5, n: 3, k: 0, drop: 0 } };
export function build(k, detail, { len, n, k: s, drop }) {
  const o = [], m = Math.max(2, Math.round(len / 1.4)), C = [0x151516, 0x1d1d1f, 0x3b3a38, 0x9a968c]; for (let j = 0; j < n; j++) { let p; for (let i = 0; i <= m * 2; i++) { const sag = i % 2 ? .02 + .09 * k.hash(i + j * 13, 41 + s) * (j ? 1 : .4) : 0, q = [(i / m / 2 - .5) * len, j * .026 - sag, .016 + .009 * j]; if (p) o.push(k.bar(p, q, j ? .008 : .015, C[(j + s) % 4 === 3 ? 3 : j % 3], 3)); p = q; } }
  for (let i = 0; i <= m; i += 2) o.push(k.box(.02, .035 * n, .02, 0x6d6b66, (i / m - .5) * len, .013 * (n - 1), .012)); if (drop) { const x = len / 2 - .12; o.push(k.bar([x, 0, .016], [x + .03, drop * .5, .016], .012, C[0], 3), k.bar([x + .03, drop * .5, .016], [x, drop, .016], .012, C[0], 3), k.bar([x - .04, 0, .016], [x - .05, drop * .8, .016], .007, C[2], 3)); }
  o.push(k.box(.2, .15, .08, 0x26282a, (k.hash(s, 43) - .5) * len * .6, -.05, .05)); if (k.hash(s, 44) < .6) o.push(k.box(.26, .34, .12, 0xa7a69f, (k.hash(s, 45) - .5) * len * .7, -.34, .06)); return { matte: o };
}
