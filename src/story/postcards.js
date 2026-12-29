import { project } from '../city.js';
import { STARTS } from '../places.js';

// Two lines on the back of each card, one for each of them.
export const cards = [
  [3, 'arc', 'First light', 'Jinny bought an envelope before we had an address.', 'Karl wrote “the room above the bakery” and drew a map on the back.'],
  [6, 'born', 'The long way', 'I pretended to get lost here so we could stay out a little longer.', 'I know. We passed that same blue door three times.'],
  [4, 'platja', 'Two windows', 'We agreed the first flat had to face the sea.', 'Then we agreed one window and a postcard of the sea would do.'],
  [8, 'espanya', 'Return ticket', 'That’s the coach we came in on. I still have the ticket.', 'I keep mine behind the mirror. I checked this morning.'],
  [2, 'sagrada', 'Still building', 'I told her the city would be finished before we unpacked.', 'He spent the afternoon looking for two matching mugs.'],
  [9, 'gracia', 'Under the lights', 'The neighbours strung lights from their window to ours.', 'This time we knew which buzzer to press.'],
].map(([place, photo, title, karl, jinny]) => {
  const [name, lat, lon] = STARTS[place], [x, z] = project(lat, lon);
  return { place, name, x, z, title, photo, karl, jinny };
});

export const collected = state => cards.filter((_, i) => state.album & (1 << i)).length;
export function discover(state, pos) {
  if (!state.active || state.intro !== 3 || state.cell) return;
  const i = cards.findIndex((c, i) => !(state.album & (1 << i)) && (pos.x - c.x) ** 2 + (pos.z - c.z) ** 2 <= 55 ** 2);
  if (i < 0) return;
  state.album |= 1 << i;
  const full = collected(state) === cards.length;
  if (full) state.euros = Math.min(99999999, state.euros + 75);
  return { card: cards[i], full };
}
