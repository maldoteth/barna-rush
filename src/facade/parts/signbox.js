// A light box over a shop: flat front in the colour of the chain, thin metal edge. y = 0 is its foot.
export const meta = { id: 'signbox', name: 'Lit sign box', size: { w: 5, h: .7, d: .13 } };
export function build(k, detail, { w, h, d }) { const M = 0x9a9d9e, o = { lit: [k.box(w - .04, h - .04, d, 0xffffff, 0, h / 2, d / 2)] }; if (!detail) o.metal = [k.box(w, .02, d + .008, M, 0, .01, d / 2), k.box(w, .02, d + .008, M, 0, h - .01, d / 2), k.box(.02, h, d + .008, M, -w / 2 + .01, h / 2, d / 2), k.box(.02, h, d + .008, M, w / 2 - .01, h / 2, d / 2)]; return o; }
