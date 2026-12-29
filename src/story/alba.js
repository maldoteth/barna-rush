import { say, again, meet, chapter } from './script.js';

const fatima = (place, line, options) => meet(place, 'Fatima', 32, line, options, { model: 'boss_woman' });
const booking = place => fatima(place, '“Two requests tonight. Pick a booking. You can always leave.”', [
  say('Gallery opening · evening jacket', 'Ari wants a quiet evening at the gallery.', { path: 0 }),
  say('Rooftop supper · casual stripes', 'Leo needs company at a family supper.', { path: 1 }),
]);
const gallery = meet(1, 'Ari', 38, '“I’d rather keep my name off the guest list.”', [
  say('Let’s skip the photographs.', 'Ari relaxes for the first time tonight.', { trust: 12 }),
  again('I’ll introduce you to the press.', 'Ari asks to start again, in private.'),
], { model: 'dress_woman', dress: 1, limit: 365 });
const supper = meet(6, 'Leo', 40, '“I told them we were old friends. I’m sorry.”', [
  again('I’ll make up a story about you.', 'Leo wants an honest introduction.'),
  say('Tell them we met tonight. That’s enough.', 'Leo nods and opens the door.', { tip: 20 }),
], { model: 'suit_man', dress: 2, limit: 325 });
const visit = { variants: [gallery, supper] };
const close = fatima(3, '“Ready to call it a night?”', [
  say('Head home together.', 'Morning light falls across two cups.', { trust: 8 }),
]);
export default {
  chapters: [
    chapter('After the last train', 'Fatima, 32, invites you both out. A night of dancing ends with a job offer. All bookings are between adults. Everything intimate stays off screen.', 45, [
      fatima(0, '“One song, then the last train?” Karl and Jinny stay until the house lights come on.', [
        say('Dance until dawn.', 'The music stops. In the morning Fatima offers both of you escort work.', { dawn: true }),
      ]),
      booking(20), visit,
    ], 'You leave your first booking with a fee and a number to call if anything goes wrong.'),
    chapter('House rules', 'Word gets around. Choose a booking and meet Fatima afterwards to set the rules.', 85, [
      booking(3), visit,
      fatima(5, '“A new client wants you to stay beyond the agreement.”', [
        say('End the evening here.', 'The original fee stands.', { trust: 12 }),
        say('Arrange a separate booking for another day.', 'The client agrees to the terms.', { tip: 25 }),
      ]),
    ], 'The right to walk away goes at the top of the booking sheet.'),
    chapter('The waiting list', 'A bigger fee comes with an impossible request. Stand by your new colleague.', 140, [
      meet(9, 'Noa', 27, '“I’m done for tonight. Will they dock my pay?”', [
        say('No. We’ll cover the booking.', 'Noa hands over the keys.', { trust: 15 }),
        say('No. I’ll cancel it myself.', 'Noa calls a friend to pick her up.', { trust: 12 }),
      ], { model: 'office_woman' }), booking(1), visit,
    ], 'Casa Alba opens a shared office. Bookings now pay a dividend after other work.'),
    chapter('Two phones', 'Swap the rota and take the last booking yourself. Meet at the arch before morning.', 185, [
      booking(19), visit, close,
    ], 'Every appointment now has a check-in and an agreed finish. Fatima hands Jinny the second phone.'),
    chapter('A key for everyone', 'One last evening on the rota, then decide who owns the agency.', 310, [
      booking(5), visit,
      fatima(3, '“My name is on the lease. Whose names go on the door?”', [
        say('Everyone who works here.', 'Fatima orders a bigger sign.', { trust: 15 }),
        say('Just Casa Alba. Keep our names private.', 'Fatima orders a brass plate.', { trust: 10 }),
      ]),
    ]),
  ],
  shift: chapter('Evening booking', 'Choose the venue, change clothes and arrive before the booking expires.', 62, [booking(0), visit], 'The last taxi home is waiting.'),
  ending: 'Casa Alba grows to offices in six cities. Fatima still answers the first call on Mondays. Every member of the agency has their own key and the last word on every booking.',
};
