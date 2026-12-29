// A thin plate on the wall or on a shutter: to let, no parking, the menu of the day. y = 0 is its foot.
export const meta = { id: 'plate', name: 'Plate', size: { w: .7, h: .5 } };
export const build = (k, detail, { w, h }) => ({ board: [k.box(w, h, .025, 0xffffff, 0, h / 2, .012)] });
