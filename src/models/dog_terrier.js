// A small rough-haired dog of no particular breed, sand and grey. Shape in _dog.js.
import { dog } from './_dog.js';
export const meta = {
  id: 'dog_terrier', name: 'Small dog of the neighbourhood',
  about: 'No breed, many opinions. It knows every doorman in the street, and which of them has biscuits.',
  kind: 'animal', demo: { speed: 1 },
};
export const build = (k, detail) => dog(k, detail, { h: .27, l: .3, chest: .068, belly: .062, wide: .062, leg: .019, neck: .05, head: .056, muzzle: .036, ear: 'down', tail: 'up', shag: .45, coat: (x, y, z, part) => part === 'ear' ? 0x5a4a3c : part === 'body' && y > .22 ? 0x8a7a66 : part === 'head' && z < -.05 ? 0xe2d6c0 : 0xcbb898 });
