// One of the crowd in src/people: a belted trench coat, dark tights and ankle boots.
// This file only feeds the album and the workshop; the people in the street are drawn by src/people.js.
import { statue } from '../people/statue.js';
export const meta = {
  id: 'ped_woman', name: 'Barcelonan on an errand',
  about: 'Few errands here need a car: in the Eixample there are shops on the ground floor of nearly every block.',
  kind: 'person',
};
export async function build(k, detail) { return { extra: await statue('trench_woman', { detail, pal: 0, pose: { v: 1.4, go: 1, ph: .08 } }) }; }
