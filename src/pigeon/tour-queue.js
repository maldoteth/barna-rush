import { bird } from './bird.js';

export class TourQueue {
  constructor(courier) {
    this.game = courier.game;
    const entrance = this.entrance = this.game.people.queue;
    const { x, z } = entrance.nativity;
    this.spots = Array.from({ length: courier.dispatch.queue }, () => ({ x, z, name: 'Tour queue', place: courier.contact.place }));
    this.count = 0;
    entrance.clear();
    entrance.tourSize = this.spots.length;
  }

  get next() { return this.spots.find(s => !s.hit); }
  clean(person) { return this.spots.some(s => s.person === person && !s.hit); }

  update() {
    if (bird.mode === 'air') this.game.flock.rally(bird);
    this.entrance.line.forEach((person, i) => {
      const spot = this.spots[i];
      if (spot.person === person) return;
      Object.assign(spot, { person, x: person.x, z: person.z });
      if (spot.hit) person.gone = true;
    });
  }

  volley(leader) {
    if (!leader || !this.clean(leader)) return;
    const distance = s => Math.hypot(s.x - leader.x, s.z - leader.z);
    return this.spots.filter(s => !s.hit && s.person && !s.person.gone && s.person !== leader)
      .sort((a, b) => distance(a) - distance(b)).slice(0, 2).map(s => s.person);
  }

  hit(person) {
    const spot = this.spots.find(s => s.person === person);
    if (!spot || spot.hit) return;
    spot.hit = true;
    this.count++;
    this.game.after(3, () => { person.gone = true; });
    if (!this.next) this.game.card.shout('Queue cleared', 'Back to Mercè in the gold rings');
  }

  clear() {
    this.entrance.tourSize = 0;
    this.entrance.clear();
  }
}
