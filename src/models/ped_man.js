// One of the crowd in src/people: an older man in tweed with a flat cap and a stick.
// This file only feeds the album and the workshop; the people in the street are drawn by src/people.js.
import { statue } from '../people/statue.js';
export const meta = {
  id: 'ped_man', name: 'Barcelonan out for a walk',
  about: 'There is a word for strolling down the Rambla and back for no reason but the stroll: ramblejar.',
  kind: 'person',
};
export async function build(k, detail) { return { extra: await statue('old_man', { detail, pal: 0, pose: { v: .9, go: 1, ph: .08, R: 'stick' }, has: ['stick'] }) }; }
