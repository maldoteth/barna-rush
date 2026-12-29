// General Prim on horseback, Lluís Puiggener, 1887, melted down in 1936 and made again by Frederic Marès in 1948. In the Ciutadella he gave back to the city.
import { cast, plinth, plate, BRONZE } from './_escultura.js';
export const meta = {
  id: 'barcelona_a_prim', name: 'General Prim', kind: 'landmark', at: [41.38639, 2.186795],
  about: 'He gave the citadel back to the city, so the city gave him a horse. Anarchists melted it in 1936; this one is from 1948.',
  solid: [[[-1.8, -2.4], [1.8, -2.4], [1.8, 2.4], [-1.8, 2.4]]],
};
export async function build(k, detail) {
  const Y = 4.6, TURN = Math.PI, [horse, man] = await Promise.all([cast(k, 'bcn_horse', detail, { h: 3, y: Y, turn: 0 }), cast(k, 'bcn_coat', detail, { from: .46, h: 1.35, y: Y + 1.95, turn: 0 })]), b = k.bounds(horse), along = b.max.x - b.min.x > b.max.z - b.min.z; if (along) horse.rotateY(-Math.PI / 2);
  const legs = [-1, 1].flatMap(s => [k.rod([s * .16, Y + 2.1, 0], [s * .5, Y + 1.75, .28], .15, BRONZE, .12, detail ? 5 : 10), k.rod([s * .5, Y + 1.75, .28], [s * .48, Y + 1.05, .1], .11, BRONZE, .08, detail ? 5 : 10), k.put(k.ball(.11, BRONZE), { at: [s * .48, Y + 1, .2], scale: [.8, .7, 1.6] })]);
  return { parts: { metal: [horse, man, ...legs, k.rod([.35, Y + 2.7, .2], [.62, Y + 3.15, .75], .07, BRONZE, .05, 6)].map(g => g.rotateY(TURN)).concat(plate(k, 1.1, .7, 2.6, -1.62, detail)), stone: [...plinth(k, 1.9, Y, 0xa79c86, 3.2), k.box(3.4, .3, 4.8, 0x9b917d, 0, .15, 0)] } };
}
