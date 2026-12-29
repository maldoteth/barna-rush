// A flat board over a shop, for letters that stand off it. y = 0 is its foot.
export const meta = { id: 'signboard', name: 'Sign board', size: { w: 5, h: .6, d: .035 } };
export const build = (k, detail, { w, h, d }) => ({ board: [k.box(w, h, d, 0xffffff, 0, h / 2, d / 2)] });
