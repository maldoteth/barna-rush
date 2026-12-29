// The small square holes that the scaffolding left in a medieval wall, in rows w wide and h high; y = 0 is the lowest row
export const meta = { id: 'bcnv_putlogs', name: 'Scaffold holes in old stone', size: { w: 5, h: 4, k: 0 } };
export function build(k, detail, { w, h, k: s }) {
  const o = [], n = Math.max(1, Math.round(w / 2.1)), m = Math.max(1, Math.round(h / 1.7)); for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const r = k.hash(i * 7 + j * 31 + s, 81); if (r < .4) continue; o.push(k.box(.11, .13, .012, 0x1d1a16, ((i + .5) / n - .5) * w + (r - .7) * .5, j / m * h + (r - .7) * .2, .003)); } return { matte: o };
}
