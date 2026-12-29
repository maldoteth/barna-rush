// A lean rust-and-white hound with big upright ears, common in Catalan rescue homes. Shape in _dog.js.
import { dog } from './_dog.js';
export const meta = {
  id: 'dog_podenco', name: 'Podenco out for a walk',
  about: 'Rust and white, all ears. Hounds like this hunt rabbits by hearing. In town they mostly hear the word “berenar”.',
  kind: 'animal', demo: { speed: 1.2 },
};
const mark = (x, y, z, part) => part === 'paw' || part === 'leg' && y < .16 || part === 'body' && (y < .32 || z < -.17 && y < .43) || part === 'head' && (Math.abs(x) < .011 || z < -.1) ? 0xe9e2d4 : part === 'ear' ? 0x9c7256 : 0x96694c;
export const build = (k, detail) => dog(k, detail, { h: .5, l: .5, chest: .1, belly: .062, wide: .078, leg: .021, neck: .13, head: .062, muzzle: .08, ear: 'up', tail: 'up', shag: 0, coat: mark, collar: 0x2f4a6a });
