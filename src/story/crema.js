import { say, again, meet, stop, chapter } from './script.js';

const first = meet(0, 'Eli', 36, '“My train leaves at eleven. How long is this going to take?”', [
  again('Let me tell you our whole story.', 'Eli checks the departures board. Try the short version.'),
  say('One signature. Coffee to go. €10.', 'Eli signs on the back of a folded timetable.', { sale: 10 }),
  again('Come back for a tasting this evening.', 'She will be in another city by then.'),
], { model: 'tourist_woman' });
const regular = meet(20, 'Rui', 44, '“I moved here yesterday. Is there anywhere people actually talk to each other?”', [
  say('Meet us at the long table on Sundays.', 'Rui buys a membership and asks for two chairs.', { sale: 10 }),
  again('The corner booth is always empty.', 'Rui wants company.'),
  again('Order ahead and skip the line.', 'He has all the time in the world.'),
]);
const late = meet(15, 'Maia', 28, '“I work nights. Everyone locks up before I finish.”', [
  again('Breakfast at eight?', 'By eight she is asleep.'),
  again('You could always try Saturday.', 'That won’t help tonight.'),
  say('Our night window stays open until dawn.', 'Maia takes a card for her lanyard.', { sale: 10 }),
], { model: 'tourist_woman' });

export default {
  chapters: [
    chapter('Two paper cups', 'Mara slips two blank cards under the hostel door. Earn €10 for each new member. Start in the square, then find Rui.', 0,
      [first, regular], 'Mara punches two tiny suns through the cards. “Tomorrow you carry the keys.”'),
    chapter('The keys to closing', 'Train your first night rep. Maia is coming off shift. Make the sale and get the keys to Mara before she leaves.', 35, [
      late,
      meet(14, 'Mara', 39, '“Who gets the best corner?”', [
        say('Rotate it. Everyone learns the pitch.', 'All three reps stay.', { trust: 12 }),
        say('Give it to the best closer.', 'A full till and two bruised egos.', { tip: 15, trust: 0 }),
      ], { limit: 195, model: 'boss_woman' }),
    ], 'You run the rota now. Mara leaves the shutters half open for you.'),
    chapter('The second shutter', 'A vacant bakery needs a tenant. Inspect it, then sign for the first Crema Alta shop.', 95, [
      stop(16, 'The old bakery', 'Afternoon sun falls across a counter built for two.', 'Measure the counter'),
      meet(7, 'Nura', 57, '“Who gets a say in how this place runs?”', [
        say('Put the reps on the lease with us.', 'They bring their own chairs.', { trust: 12 }),
        say('We take the risk. We keep the profits.', 'The first day sells out.', { tip: 30, trust: 1 }),
      ]),
    ], 'Your names go up in gold leaf. The shop now pays a dividend when you finish other work.'),
    chapter('A hillside of our own', 'The growers have a harvest to share. Bring their sample across town by bike for a blind tasting.', 140, [
      meet(9, 'Remei', 62, '“You want our crop. What happens in a bad year?”', [
        say('We guarantee your wage.', 'Remei sends the best lot.', { trust: 15, extra: 50 }),
        say('Share the good years and the bad.', 'Remei asks for a seat on the board.', { tip: 25 }),
      ], { model: 'old_woman' }),
      stop(1, 'The tasting room', 'The panel is waiting by the blue door.', 'Serve the hillside blend', { mode: 'ride', limit: 330 }),
    ], 'Your growers buy the hillside together. The island shops put your blend on the menu.'),
    chapter('Flight CA 001', 'A holiday airline wants the whole journey, from first cup to island farm. Collect the passenger list and bring it to the airport coach.', 320, [
      meet(19, 'Sol', 48, '“Who flies first?”', [
        say('The original customers. Save Eli a window seat.', 'An old timetable comes out of a purse.', { trust: 10 }),
        say('The night shift. They deserve a break.', 'Maia gets the first boarding pass.', { trust: 10 }),
      ]),
      stop(8, 'Airport express', 'Two bags wait on the kerb, just like yours did.', 'Open the first flight', { mode: 'drive', limit: 540 }),
    ]),
  ],
  shift: chapter('Street shift', 'Sell another pair of €10 memberships to the afternoon crowd.', 0, [regular, late], 'Two new names on the wall.'),
  ending: 'Crema Air takes off over the roofs. Barcelona, Mallorca, Menorca, Tenerife. Every stop has a shop and every grower owns a piece of it. Two faded membership cards sit in the cockpit.',
};
