import { say, again, meet, stop, chapter } from './script.js';
const pair = meet(7, 'Alba', 31, '“Our first evening out since the wedding. Can you hear the kitchen from the terrace?”', [
  again('You can hear the chef from the next street.', 'They exchange a look. Try a quieter table.'),
  say('There’s a garden table behind the lemon tree.', 'Table nine, two covers.', { tip: 8 }),
  again('There’s a big group at the bar.', 'They came to be together. Just the two of them.'),
], { model: 'tourist_woman' });
const party = meet(5, 'Ot', 54, '“There are six of us, but my sister can’t manage the stairs.”', [
  say('Two tables together at street level.', 'Six more covers. The room is full.', { tip: 12 }),
  again('Our balcony overlooks the square.', 'Only the stairs lead up there.'),
], { limit: 195, service: true });
const box = meet(6, 'Oriol', 43, '“The couriers never showed. Which bag are you taking?”', [
  say('The insulated one.', 'That buys another minute.', { extra: 60 }),
  say('The big one. Take both orders.', 'Twice the plates, twice the tip.', { tip: 25 }),
], { model: 'waiter' });
const delivery = stop(3, 'Terrace tables', 'The soup is still warm. The last guests take their seats.', 'Serve the order', { mode: 'ride', limit: 180, service: true });
export default {
  chapters: [
    chapter('The empty terrace', 'Oriol pays by the table. Bring in a couple, then a party of six before service ends.', 10,
      [pair, party], 'A place is set for you in the kitchen. Oriol gives Jinny his spare apron.'),
    chapter('No riders tonight', 'Manage the dinner rush. Meet Oriol and take the hot food north by bike.', 55,
      [box, delivery], 'Someone has crossed out “rep” on the rota and written “manager”.'),
    chapter('The ninth table', 'The owner is retiring. Take stock and decide what to do with the dining room.', 85, [
      stop(5, 'The garden', 'Only one lemon survived the winter. Karl wraps it in his scarf.', 'Take it to the signing'),
      meet(6, 'Pilar', 66, '“Will you keep my table?”', [
        say('Every Sunday. We’ll cook for you.', 'Pilar hands over the keys.', { trust: 15 }),
        say('Put your name on the whole terrace.', 'Pilar’s old regulars book it solid.', { tip: 25 }),
      ], { model: 'old_woman' }),
    ], 'Mesa Nueve is yours. Other work now brings in a share of the takings.'),
    chapter('Across the tracks', 'The second kitchen opens tonight in Poblenou. Collect a spare oven and get it there by car.', 155, [
      stop(11, 'The loading bay', 'The oven just fits. Jinny has to hold the door shut.', 'Load the oven', { mode: 'drive' }),
      stop(10, 'Mesa Nueve East', 'There is a queue around the corner.', 'Light the ovens', { mode: 'drive', limit: 235, service: true }),
    ], 'Two kitchens. One hand-written menu. A third landlord calls.'),
    chapter('Sunday, nine o’clock', 'Open the final restaurant and keep a promise to your family.', 295, [
      meet(4, 'Oriol', 43, '“Seven dining rooms. Which one do you want to run?”', [
        say('You take them. We’re going home.', 'Oriol sends dessert.', { trust: 12 }),
        say('Keep Sundays for family dinners.', 'Seven new signs for the door.', { trust: 10 }),
      ], { model: 'waiter' }),
      stop(5, 'Table nine', 'Pilar has been saving two seats under the lemon tree.', 'Sit down together', { mode: 'foot' }),
    ]),
  ],
  shift: chapter('Second sitting', 'Fill the terrace and carry a late supper by bike.', 28, [pair, party, box, delivery], 'Oriol left supper on the stove.'),
  ending: 'Seven kitchens close early every Sunday. Years later, Karl and Jinny’s family still squeezes around table nine. The youngest asks why there’s a lemon wrapped in a scarf in the wedding photo.',
};
