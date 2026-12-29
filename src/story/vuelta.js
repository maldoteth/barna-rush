import { say, meet, stop, chapter } from './script.js';

const pocket = meet(7, 'Biel', 41, 'A wallet hangs out of the tourist’s bag. Teo looks away.', [
  say('Bump shoulders and grab it.', 'A shout cuts through the crowd. Run!', { heat: 1 }),
], { tail: true, model: 'tourist_man' });
const split = meet(14, 'Teo', 35, '“We said fifty-fifty.”', [
  say('Split it down the middle.', 'He counts twice and nods.', { trust: 12 }),
  say('Keep a bigger cut.', 'He notices.', { trust: 0, tip: 20 }),
]);
const bank = place => meet(place, 'La Veta Bank', 49, 'The vault clock stops. The night manager has gone. A red light fills the lobby.', [
  say('Leave together with the crew.', 'The bells start ringing.', { heat: 2, trust: 10 }),
  say('Stay for the bonus case.', 'You barely make the doors.', { heat: 3, tip: 55 }),
], { model: 'suit_man' });
export default {
  chapters: [
    chapter('Crowded street', 'Teo points out Biel. Follow the gold marker on foot for four seconds. Close the gap, take the wallet, then lose the police.', 38,
      [pocket, split], 'Teo counts you in for a bigger job. Jinny checks the street twice before opening the hostel door.'),
    chapter('The shutter', 'A crooked shopkeeper has a job for you. Get to the shop and make it back to Teo.', 75, [
      meet(16, 'Lluc', 46, '“I’ll call it a robbery either way.” A safe sits open on the floor.', [
        say('Take the envelope.', 'Someone across the road sees you.', { heat: 1 }),
        say('Take the lot.', 'The whole street sees you.', { heat: 2, tip: 28 }),
      ]), split,
    ], 'That night, your faces appear on the news beneath a banner about Vuelta.'),
    chapter('Passenger seats', 'Recruit a driver. Your choice determines the rendezvous and the getaway vehicle.', 125, [
      meet(15, 'Teo', 35, '“Fast or discreet?”', [
        say('Take the car to the harbour.', 'Meet the driver by the masts.', { path: 0 }),
        say('Ride with the cycle crew.', 'The cyclists wait near the university.', { path: 1, tip: 24 }),
      ]),
      { variants: [
        stop(19, 'The harbour crew', 'The driver has memorised both your names.', 'Hire the driver', { mode: 'drive', limit: 350 }),
        stop(20, 'The cycle crew', 'A line of bells rings out.', 'Hire the riders', { mode: 'ride', limit: 165 }),
      ] },
    ], 'The crew takes your calls now. A share of their earnings arrives after other jobs.'),
    chapter('Blue hour', 'Get to La Veta before closing. Bring the crew’s share back to the old town.', 170, [
      bank(1), split,
    ], 'For a week every paper in the city spells your names wrong. Then someone corrects them.'),
    chapter('The last lift', 'One final bank. Choose a meeting point, then decide when to leave. The consequences outlast the chase.', 390, [
      meet(17, 'Teo', 35, '“Where do we meet after?”', [
        say('On the hill, with the whole crew.', 'Teo tells the others.', { path: 0, trust: 12 }),
        say('By the sea. Just us.', 'Teo turns off his phone.', { path: 1, tip: 35 }),
      ]),
      bank(13),
      { variants: [
        stop(23, 'The hill', 'The lift opens. There is only a single pair of handcuffs inside.', 'Wait for the next lift'),
        stop(4, 'The promenade', 'Teo is late. Two plain cars pull up.', 'Take Jinny’s hand'),
      ] },
    ]),
  ],
  shift: chapter('A short con', 'Trail the marked adult, grab the wallet and get back to Teo.', 32, [pocket, split], 'The crew disappears into the crowd.'),
  ending: 'For six minutes you own Barcelona. Then a judge gives you matching sentences. Through two little windows the same slice of moon passes, first Karl’s, then Jinny’s. The city will still be there on release day.',
};
