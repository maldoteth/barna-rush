// A band of coloured film across the panes of a shop, open at the door.
export const meta = { id: 'film', name: 'Film on the glass', size: { w: 4, y: .95, h: .3, door: 'right' } };
export function build(k, detail, { w, y, h, door }) { const a = w / 2, dx = door === 'left' ? -a + .62 : door === 'right' ? a - .62 : door === 'middle' ? 0 : 99; return { board: (door === 'none' ? [[-a, a]] : [[-a, dx - .66], [dx + .66, a]]).filter(([p, q]) => q - p > .3).map(([p, q]) => k.box(q - p, h, .006, 0xffffff, (p + q) / 2, y + h / 2, .003)) }; }
