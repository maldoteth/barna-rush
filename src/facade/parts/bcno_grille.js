// The iron grille before a ground-floor window (reixa). y = 0 is the foot of the opening.
export const meta = { id: 'bcno_grille', name: 'Window grille', size: { w: 1, h: 2, kind: 'plain' } };
export function build(k, detail, { w, h, kind }) {
  const I = 0x1b1c1d, a = w / 2 + .05, z = .1, iron = [], n = detail ? 4 : Math.max(4, Math.round(w / .125)); for (let i = 0; i <= n; i++) iron.push(k.box(detail ? .024 : .015, h + .06, .015, I, -a + 2 * a * i / n, h / 2, z)); const m = detail ? 2 : Math.max(2, Math.round(h / .62)); for (let i = 0; i <= m; i++) iron.push(k.box(2 * a, .03, .02, I, 0, h * i / m, z));
  if (!detail) { for (const s of [-1, 1]) for (const y of [.12, h - .12]) iron.push(k.box(.02, .02, z, I, s * a, y, z / 2)); if (kind === 'scroll') for (let i = 0; i < n; i += 2) iron.push(k.torus(.05, .008, I, 4, 8, -a + 2 * a * (i + 1) / n, h * .5 + .08, z + .01)); } return { iron };
}
