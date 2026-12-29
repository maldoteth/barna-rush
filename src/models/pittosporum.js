// Two metres of pittosporum hedge, the usual one of the parks here: glossy, thick, clipped now and then but never sharp.
import { Green, stand } from '../green/grow.js';
export const meta = { id: 'pittosporum', name: 'Pittosporum hedge', about: 'In spring its small cream flowers smell of orange blossom, and whole parks smell with them.', kind: 'street' };
const make = () => { const b = new Green(251), L = 2.06, H = 1.05, W = .85; b.box(L * .97, H * .82, W * .68, 0, 0, 0, [.05, .075, .025], { foot: .5, kind: 'leafy' }).mass({ at: [0, H / 2, 0], r: [L / 2, H / 2, W / 2], n: 330, size: .3, tiles: ['laurel', 'box'], box: 1, skin: .4, lump: .05, inside: 0, from: .06, tint: [1.12, 1.12, .88], sway: .14 }); return b.done({ h: H, girth: W / 2 }); };
export const green = { make, see: 95, max: 90, maxMid: 420 };
export const build = (k, detail) => stand(green, detail);
