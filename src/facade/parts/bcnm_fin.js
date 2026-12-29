// An upright: a pier, a mullion or a sun fin of any material, h high from y = 0. mat: wall, metal, concrete, trim.
export const meta = { id: 'bcnm_fin', name: 'Upright', size: { w: .1, h: 20, d: .3, mat: 'metal' } };
export function build(k, detail, { w, h, d, mat }) { return { [mat]: [k.box(w, h, d, mat === 'metal' ? 0x5d6467 : 0xffffff, 0, h / 2, d / 2)] }; }
