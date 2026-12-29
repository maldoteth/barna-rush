import { Marks } from '../race/marks.js';
import { Cabin } from './passengers.js';
import { requests, waitingPassenger } from './requests.js';
import { TaxiPanel } from './panel.js';

export class Taxi {
  constructor(drive) {
    this.drive = drive;
    this.panel = new TaxiPanel(this);
    this.on = false;
    this.batch = 0;
  }

  get stats() {
    return this.drive.saved().taxi ??= { trips: 0, stars: 0, money: 0 };
  }

  get available() {
    const d = this.drive;
    return d.on && !d.races.state && !d.races.dare.now && !d.chase.state && !d.selfDrive.active && !d.body.damage?.dead && !d.leaving;
  }

  toggle() {
    if (this.on) return this.close();
    if (!this.available || this.drive.busy() || this.drive.mode() !== 'ride') return;
    this.on = true;
    this.panel.show(true);
    this.find();
  }

  async find() {
    this.trip = this.offers = null;
    this.panel.requests(null);
    const batch = ++this.batch;
    const offers = await requests(this.drive, batch - 1).catch(() => []);
    if (!this.on || this.batch !== batch) return;
    this.offers = offers;
    this.panel.requests(offers);
  }

  key(code) {
    if (code === 'KeyI' && (this.on || this.available)) this.toggle();
    else if (this.on && /^Digit[123]$/.test(code)) this.press(Number(code.at(-1)));
    else return false;
    return true;
  }

  press(n) {
    if (!this.on) return;
    if (!this.goal) {
      if (n === 1 && (this.trip || this.offers?.length === 0)) this.find();
      else if (this.offers?.[n - 1]) this.accept(this.offers[n - 1]);
      return;
    }
    if (!this.cabin) return;
    if (n === 1) {
      const radio = this.drive.radio;
      if (radio.on) radio.power();
      else {
        if (!radio.volume) radio.setVolume(.5);
        radio.tune(radio.station?.music ? radio.fm : 88.5);
        radio.save();
      }
    }
    if (n === 2) this.cabin.air = !this.cabin.air;
    if (n === 3) this.cabin.talk();
    this.panel.update();
  }

  accept(trip) {
    this.trip = trip;
    this.left = trip.target;
    this.reason = '';
    this.marks ??= new Marks(this.drive.scene, this.drive.streets, 0x2996ff);
    this.aim(trip.pickup);
    this.panel.start();
  }

  aim(stop) {
    const gps = this.drive.gps();
    gps.set({ ...stop, kind: 'taxi' });
    this.goal = gps.goal;
    this.near = false;
    this.still = 0;
    this.drive.sound.ping(880, .22, .06, 'triangle');
  }

  get rating() {
    return this.reason ? 1 : this.cabin?.stars(this.drive.radio) ?? 0;
  }

  struck(blow) {
    if (this.goal && blow > 2.2) this.reason = 'Crash';
  }

  step(dt) {
    const d = this.drive;
    const available = this.available;
    if (this.panel.button.hidden === available) this.panel.button.hidden = !available;
    if (!this.on) return;
    if (!available || (this.goal && d.gps().goal !== this.goal)) return this.close();
    if (!this.goal || dt <= 0) return;
    const c = d.body, distance = Math.hypot(c.x - this.goal.x, c.z - this.goal.z);
    this.left -= dt;
    if (this.left < 0 && !this.reason) this.reason = 'Late';
    this.marks.update(dt, c, [this.goal]);
    if (this.cabin) this.cabin.step(dt, c.speed);
    else if (distance < 70 && (!this.waiting || this.waiting.gone)) this.waiting = waitingPassenger(d, this.trip);
    this.near = distance < 28;
    this.still = distance <= 8 && c.speed < .6 ? this.still + dt : 0;
    if (this.still >= .6) {
      if (this.cabin) return this.finish();
      this.removePassenger();
      this.cabin = new Cabin(this.trip.passenger);
      this.aim(this.trip.drop);
      this.panel.board();
    }
    this.panel.update();
  }

  removePassenger() {
    if (this.waiting) this.waiting.gone = 1;
    this.waiting = null;
  }

  record(rating, paid) {
    const stats = this.stats;
    stats.trips++;
    stats.stars += rating;
    stats.money += paid;
    this.drive.save();
  }

  finish() {
    const rating = this.rating, paid = this.trip.fare + Math.max(0, rating - 3);
    const review = this.reason === 'Crash' ? 'You crashed. One star.' : this.reason ? 'We got here too late.' :
      rating === 5 ? this.trip.passenger.thanks : this.cabin.pace < 0 ? 'Too fast for me.' : rating < 4 ? 'Not quite the ride I asked for.' : 'Thanks for the lift.';
    this.record(rating, paid);
    this.clear();
    this.panel.receipt(rating, paid, review);
    this.drive.sound.ping(rating === 1 ? 330 : 1047, .45, .08, 'triangle');
  }

  clear() {
    this.removePassenger();
    const gps = this.drive.gps();
    if (this.goal && this.goal === gps.goal) gps.clear();
    this.marks?.update(0, this.drive.body, []);
    this.goal = this.cabin = null;
  }

  close() {
    if (!this.on) return;
    if (this.goal && (this.cabin || this.reason)) {
      this.record(1, 0);
      this.drive.ui.toast('Taxi trip ended · ★☆☆☆☆', 'Passenger not delivered', '', 2400);
    }
    this.clear();
    this.on = false;
    this.panel.show(false);
  }
}
