// The plate on a garage door that keeps cars away: a no-parking disc over the words GUAL PERMANENT (lettered by f.words()). y = 0 is its foot.
export const meta = { id: 'gual', name: 'Garage plate', size: { w: .46 } };
export function build(k, detail, { w }) { const d = (r, h, c, z) => k.cyl(r, r, h, c, 16, 0, .4, z, Math.PI / 2); return { paint: [k.box(w, .62, .015, 0xf2f2ee, 0, .31, .008), d(.17, .008, 0xb8141c, .018), d(.128, .008, 0x1c4a9a, .021), k.box(.27, .036, .006, 0xb8141c, 0, .4, .027, 0, 0, -.785)] }; }
