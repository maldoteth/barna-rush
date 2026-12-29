// A screen of pierced concrete or brick blocks (gelosia) before stairs, drying rooms and galleries. y = 0 is its foot.
export const meta = { id: 'bcno_lattice', name: 'Pierced screen', size: { w: 2.2, h: 2.4, kind: 'grid' } };
export function build(k, detail, { w, h, kind }) {
  const W = 0xffffff, g = [], c = detail ? .7 : .3, nx = Math.max(2, Math.round(w / c)), ny = Math.max(2, Math.round(h / c)); if (kind === 'slats') { const n = detail ? 5 : Math.round(h / .17); for (let i = 0; i < n; i++) g.push(k.box(w, detail ? .14 : .045, .1, W, 0, (i + .5) * h / n, .07, .5)); for (const s of [-1, 1]) g.push(k.box(.06, h, .14, W, s * w / 2, h / 2, .07)); return { trim: g }; }
  for (let i = 0; i <= nx; i++) g.push(k.box(.05, h, .12, W, (i / nx - .5) * w, h / 2, .06)); for (let j = 0; j <= ny; j++) g.push(k.box(w, .05, .12, W, 0, j / ny * h, .06)); return { trim: g };
}
