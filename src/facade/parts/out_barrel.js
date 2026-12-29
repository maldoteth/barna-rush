// A wine barrel that serves as a table before a bodega.
export const meta = { id: 'out_barrel', name: 'Barrel', size: { w: 1, k: 0 } };
export function build(kit, detail, { w, k }) { const x = (k % 2 ? 1 : -1) * Math.max(0, w / 2 - .3), P = [[.16, 0], [.2, .26], [.21, .42], [.2, .58], [.16, .85], [0, .85]]; return { timber: [kit.lathe(P, 0x7a4d2a, detail ? 6 : 12, x, 0, .16)], iron: detail ? [] : [[.184, .13], [.207, .31], [.207, .53], [.184, .72]].map(([r, y]) => kit.put(kit.torus(r, .012, 0x2a2623, 4, 12), { at: [x, y, .16], rot: [Math.PI / 2, 0, 0] })) }; }
