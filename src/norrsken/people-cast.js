/**
 * Everybody in the house with a name or a voice of their own. face: in src/people/head/looks.js; gym: the same person dressed to train; body: the figure of the crowd they are seen as from afar; wear: its colours, so that figure and face are the same person.
 * Only fictional people. Their voices: tools/interview-cast.json, `norrsken`.
 */
export const cast = {
  remotely: { name: 'Núria', sex: 'f', age: 39, face: 'nuria', body: 'mum' },
  enginy: { name: 'Roc', sex: 'm', age: 31, face: 'm04', body: 'office_man' },
  'alinia-ai': { name: 'Ivet', sex: 'f', age: 37, face: 'f14', body: 'mum', wear: { hair: 0x59412c, top: 0x978673, bottom: 0x35424f, shoes: 0x43332a } },
  cooltra: { name: 'Dani', sex: 'm', age: 26, face: 'm11', body: 'office_man' },
  'delfos-energy': { name: 'Bruna', sex: 'f', age: 27, face: 'f04', body: 'mum' },
  laia: { name: 'Laia', sex: 'f', age: 26, face: 'f03', body: 'student_f', wear: { hair: 0x17120f, top: 0x5fae7f, bottom: 0x86a9c2, shoes: 0x5a4c44 } },
  ines: { name: 'Inés', sex: 'f', age: 36, face: 'f07', gym: 'f07t', body: 'linen_woman', wear: { hair: 0x3a2219, top: 0x3b2c26, bottom: 0x56636f, shoes: 0x2c1f1a } },
  mar: { name: 'Mar', sex: 'f', age: 29, face: 'f15', body: 'linen_woman', wear: { hair: 0x5a2f1c, top: 0x5a6a72, bottom: 0x1b1b1d, shoes: 0x141414 } },
  pau: { name: 'Pau', sex: 'm', age: 28, face: 'm16', body: 'office_man', wear: { hair: 0xa8804e, top: 0x8c3f36, bottom: 0x64798a, shoes: 0x202226 } },
  leo: { name: 'Leo', sex: 'm', age: 34, face: 'm20', gym: 'm20t', body: 'office_man', wear: { hair: 0x3a2018, top: 0x33251f, bottom: 0x2b333b, shoes: 0x8a8d90 } },
  toni: { name: 'Toni', sex: 'm', age: 26, face: 'm01', body: 'student_m', wear: { hair: 0x382823, top: 0xf2eee3, bottom: 0xb7a37a, shoes: 0x514b44 } },
  reception: { name: 'Reception', sex: 'f', age: 30, face: 'berta', body: 'linen_woman', wear: { hair: 0x271b15, top: 0xde9993, bottom: 0x55738b, shoes: 0x593928 } },
  barista: { name: 'Barista', sex: 'm', age: 32, face: 'm09', body: 'waiter', wear: { hair: 0x201916, top: 0x202129, bottom: 0x556170, shoes: 0x27272c, acc2: 0x252835 } },
  barista2: { name: 'Barista', sex: 'f', age: 30, face: 'f11', body: 'mum', wear: { hair: 0x191310, top: 0x2a2932, bottom: 0x21212b, shoes: 0x201d1b } },
  studio: { name: 'Studio guide', sex: 'f', age: 30, face: 'sf1', body: 'runner_woman', wear: { hair: 0x4a2d21, jacket: 0x5e6263, bottom: 0x32353a, shoes: 0xeee9e0, acc: 0x2d3034 } },
  spa: { name: 'Inner Flow', sex: 'f', age: 25, face: 'sf2', body: 'linen_woman', wear: { hair: 0x17120f, top: 0x94928e, bottom: 0x3f5a76, shoes: 0x5a3a2a } },
  bar: { name: 'Club bar', sex: 'm', age: 49, face: 'm13', body: 'waiter', wear: { hair: 0x5a4a40, top: 0x3a3d42, bottom: 0x3a4656, shoes: 0x2a2522, acc2: 0x20242a } },
  claudia: { name: 'Clàudia', sex: 'f', age: 30 },
  ferran: { name: 'Ferran', sex: 'm', age: 36 },
};

const companions = { f: ['laia', 'ines', 'mar'], m: ['pau', 'leo', 'toni'] };
/** Which companion somebody in a chair is; n: their number on the storey. */
export const companion = (sex, n) => companions[sex][n % 3];
/** What somebody in a chair starts to talk about: it depends on where they sit, elsewhere on who they are. */
export const topic = (storey, z, n) => (storey >= 4 ? 'pitch' : storey === 0 ? 'lobby' : z < 4 ? 'view' : ['coffee', 'gym', 'view'][n % 3]);
