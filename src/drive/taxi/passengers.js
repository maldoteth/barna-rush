export const PASSENGERS = [
  {
    name: 'Rosa', model: 'old_woman', note: 'Has a story', music: true, air: true,
    hello: 'A little music? I used to sing at the Liceu. Just once. By mistake.',
    story: [
      ['By mistake?', 'I was fixing a hem under the stage. Someone hit the lift. Up I went, singing into a sleeve.'],
      ['What did you sing?', 'The freezer aisle specials. I had a second job at Condis.'],
      ['Did they clap?', 'Standing ovation for two kilos of hake. The tenor still hates me.'],
    ],
    thanks: 'You listen better than the front row.'
  },
  {
    name: 'Biel', model: 'office_man', note: 'On a work call', air: true,
    hello: 'One second, I’m presenting. Could you put the air on and keep it quiet?',
    phone: ['Yes, you’re all looking at my calendar. Let me share the other screen.', 'No, the €80,000 pigeon is a placeholder.', 'Sorry, did you say the pigeon got approved?', 'Right. I’ll get three quotes for a pigeon.'],
    interrupt: 'I’m not muted. The whole board just heard you.', thanks: 'Made it through the pitch. Thanks.'
  },
  {
    name: 'Mar', model: 'student_f', note: 'In a hurry', hurry: true, music: true, air: true,
    hello: 'My train leaves in minutes. Step on it! A little music and cold air for the nerves?',
    interrupt: 'Tell me on the way back!', thanks: 'I can still make it!'
  },
  {
    name: 'Ferran', model: 'suit_man', note: 'Very particular', air: true,
    hello: 'It’s a sauna in here. And spare me the radio. My last driver got that much right.',
    interrupt: 'Did I order a podcast? Just drive.', thanks: 'Fine. I suppose you’ve done this before.'
  },
  {
    name: 'Núria', model: 'runner_woman', note: 'Quiet ride', air: true,
    hello: 'Quiet ride, please. A little cool air would be lovely.',
    interrupt: 'I’d rather just look out the window.', thanks: 'That was the break I needed.'
  },
  {
    name: 'Pol', model: 'student_m', note: 'Loves a chat', music: true,
    hello: 'Music’s good, but I’m freezing. You know the parrots on the Diagonal? One owes me rent.',
    story: [
      ['How much?', 'Three months. I taught him the buzzer and now he lets himself in.'],
      ['Does he have a key?', 'Better. He says “Correos” in my dad’s voice. Every neighbour opens up.'],
      ['Have you tried moving?', 'I did. The estate agent rang yesterday. He’s booked a viewing.'],
    ],
    thanks: 'If you hear “Correos”, lock the doors.'
  },
  {
    name: 'Aina', model: 'office_woman', note: 'Running late', hurry: true, air: true,
    hello: 'Please hurry. I’ve got the wedding rings. Cold air, no music, or I might faint.',
    interrupt: 'Can we do introductions after the ceremony?', thanks: 'I owe you a slice of cake.'
  }
];

export class Cabin {
  constructor(passenger) {
    this.passenger = passenger;
    this.line = passenger.hello;
    this.air = false;
    this.spoke = this.fast = this.call = 0;
    this.nextCall = 9;
  }

  get prompt() {
    const { story } = this.passenger;
    return story ? story[this.spoke]?.[0] : this.spoke ? null : 'Chat';
  }

  talk() {
    if (!this.prompt) return;
    const { story, interrupt } = this.passenger;
    this.line = story ? story[this.spoke][1] : interrupt;
    this.spoke++;
    this.nextCall = Math.max(6, this.nextCall);
  }

  step(dt, speed) {
    const { phone, hurry } = this.passenger;
    if (phone && this.call < phone.length && (this.nextCall -= dt) <= 0) {
      this.line = phone[this.call++];
      this.nextCall = 11;
    }
    if (speed * 3.6 > (hurry ? 55 : 75)) this.fast += dt;
  }

  get pace() {
    return this.fast < 3 ? 0 : this.passenger.hurry ? 1 : -1;
  }

  stars(radio) {
    const { story, music, air, hurry } = this.passenger;
    const chat = !this.spoke ? 0 : story ? 1 : -1;
    const sound = music ? Number(playingMusic(radio)) : radio.on && radio.volume > 0 ? -1 : 1;
    const cooling = !this.air ? 0 : air ? 1 : -1;
    return Math.max(2, Math.min(5, (hurry ? 2 : 3) + chat + sound + cooling + this.pace));
  }
}

export const playingMusic = radio => radio.on && radio.volume > 0 && !!radio.station?.music;
