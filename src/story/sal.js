import { say, again, meet, chapter } from './script.js';
const buy = place => meet(place, 'Inés', 34, '“Cash up front or do you want me to stake you?”', [
  say('Buy the consignment · €12', 'You carry the risk and keep the margin.', { cost: 12, tip: 30, cargo: true }),
  say('Ask Inés to cover it.', 'She keeps a share of the sale.', { cargo: true, trust: 7 }),
], { model: 'boss_woman' });
const sell = (place, heat, limit) => meet(place, 'Marc', 32, '“Is that mine?” A rival has followed you across the square.', [
  say('Finish the sale.', 'Blue lights catch the shutters.', { heat, cargo: false }),
  say('Let the crew take the profit.', 'They buy you time.', { heat: 1, cargo: false, trust: 12 }),
], { limit, needsCargo: true });
const settle = place => meet(place, 'Inés', 34, '“The street remembers a debt.”', [
  say('Pay the crew first.', 'Everyone gets home.', { trust: 10 }),
  say('Keep the extra share.', 'Nobody argues. Nobody smiles.', { tip: 24, trust: 0 }),
], { model: 'boss_woman' });
export default {
  chapters: [
    chapter('Salt on the glass', 'Inés offers a street deal. Collect the cocaine, reach Marc, then return after the chase.', 45,
      [buy(14), sell(15, 1, 200), settle(16)], 'You get a second number for Inés. She answers it on the first ring.'),
    chapter('A longer shadow', 'A supplier is waiting across town. Collect the consignment and cross the old town before Marc leaves.', 80,
      [buy(5), sell(3, 2, 315), settle(6)], 'Inés calls you her partners. Someone scratches a red line across your door.'),
    chapter('A table for six', 'Recruit a crew and settle a dispute over who gets paid.', 140, [
      meet(10, 'Eva', 30, '“One of ours got caught. Is his share still on the table?”', [
        again('He can ask when he gets out.', 'Eva stands up to leave. Give her a reason to stay.'),
        say('His share goes to his family.', 'Eva pours two more glasses.', { trust: 15 }),
      ], { model: 'office_woman' }), buy(11), sell(2, 2, 340), settle(9),
    ], 'You control the east side. From now on the crew brings in money after other jobs.'),
    chapter('The red line', 'The rival crew wants the waterfront. Settle the dispute and close the biggest sale yet.', 210, [
      meet(19, 'Dani', 37, '“You drew a line through my neighbourhood.”', [
        say('Offer a truce.', 'A tense handshake buys you a minute.', { extra: 60, trust: 12 }),
        say('Claim the whole district.', 'No one applauds.', { tip: 40 }),
      ]), buy(4), sell(18, 3, 375), settle(7),
    ], 'At dawn the red paint has been washed off the door.'),
    chapter('Two crowns', 'The last consignment crosses the city. Bring the books to the founders.', 360,
      [buy(17), sell(13, 3, 460), settle(9)]),
  ],
  shift: chapter('The drop', 'Pick up, make the hand-off and get clear.', 50, [buy(14), sell(20, 2, 250), settle(15)], 'The phone rings again.'),
  ending: 'The papers call them the king and queen of Sal Roja. Inés leaves two crowns of folded receipts on the table. Karl counts the money. Jinny counts how many friends have stopped calling.',
};
