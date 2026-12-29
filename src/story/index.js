import { activeRun, atFinish, destination } from './courier.js';
import { approach, cityRuns, cue, onRun } from './dispatch.js';
import { icon } from './icons.js';
import { places, outfit, leadNames as leads, revenue } from './district.js';
import { cityGuide, enterShop, enterDoor } from './shops.js';
import { on } from '../play/bus.js';
import { PEOPLE } from '../together/people.js';
import { contacts, homes, read, chapter, launch, current, miss, advance, buyHome } from './progress.js';
import { Street, locationName } from './street.js';
import { cards, collected, discover } from './postcards.js';
import './story.css';

const scripts = {
  crema: () => import('./crema.js'), mesa: () => import('./mesa.js'),
  vuelta: () => import('./vuelta.js'), sal: () => import('./sal.js'), alba: () => import('./alba.js'),
};
const outfits = ['', 'Evening jacket', 'Casual stripes'];
const travel = { foot: 'Walk up to the marker with Z', ride: 'Use Z to get on a bike', drive: 'Press N for your car' };
const homePlaces = [20, 14, 9];
const conversations = [
  ['“Do you think we’ll ever unpack?”', '“I already have. That chair is my wardrobe.”'],
  ['“Someone rang our buzzer.”', '“Ours. I like how that sounds.”'],
  ['“Can we see the hostel from here?”', '“Third window over the bakery. They still need to fix that lift.”'],
];
const hostel = { name: 'Hostal Duna', place: 20, mode: 'foot', age: 39, model: 'boss_woman' };
const clock = seconds => Math.floor(Math.ceil(seconds) / 60) + '∶' + String(Math.ceil(seconds) % 60).padStart(2, '0');
const el = (parent, tag, text, cls) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  parent.append(node);
  return node;
};

export class Story {
  constructor(play, button) {
    this.p = play;
    this.button = button;
    this.s = play.saved.story = read(play.saved.story);
    this.street = new Street(play);
    this.dialog = el(document.body, 'dialog', '', 'barca-story');
    this.dialog.setAttribute('aria-labelledby', 'barca-scene');
    this.dialog.oncancel = e => { e.preventDefault(); this.close(); };
    this.dialog.addEventListener('click', e => { if (e.target === this.dialog) this.close(); });
    this.elapsed = 0;
    this.rememberIn = 0;
    this.serial = 0;
    addEventListener('keydown', e => {
      if (!this.dialog.open || e.ctrlKey || e.metaKey || e.altKey) return;
      e.stopImmediatePropagation();
      if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') return;
      if (e.key === 'Escape' || e.key === '0' || e.code === 'Digit0' || e.code === 'Numpad0') {
        e.preventDefault();
        if (!e.repeat) this.close();
      } else if (e.key === '-' && !e.repeat) this.buttons[9]?.click();
      else if (e.key === '=' && !e.repeat) this.buttons[10]?.click();
      else if (/^[1-9]$/.test(e.key) && !e.repeat) this.buttons[Number(e.key) - 1]?.click();
    }, true);
    on('gotaway', () => this.pursuit(false));
    on('busted', () => this.pursuit(true));
    addEventListener('pagehide', () => this.save());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.save(); });
  }
  get track() { return this.s.tracks[this.s.focus]; }
  get job() { return this.track?.job; }
  get step() {
    if (this.s.intro === 2) return hostel;
    const run = activeRun(this.s);
    if (run) return atFinish(run) ? null : destination(run);
    if (this.s.shop) {
      const [name, place] = places[this.s.shop];
      return { name, place, shop: this.s.shop, mode: 'foot' };
    }
    if (this.s.visiting) return { name: homes[this.s.home][0], place: homePlaces[this.s.home], mode: 'foot' };
    return this.job && this.route && !this.job.heat ? current(this.track, this.route) : null;
  }
  remember() {
    const p = this.p;
    if (!this.s.active || p.walk.foot.away || !['foot', 'drive', 'ride'].includes(p.mode())) return;
    const { x, z } = this.street.pos;
    const yaw = p.mode() === 'drive' ? p.drive.body.yaw : p.mode() === 'foot' ? p.walk.foot.yaw : p.bike.yaw;
    this.s.resume = { x: Math.round(x), z: Math.round(z), yaw: Math.round(yaw * 180 / Math.PI) };
  }
  save() { this.remember(); this.p.ui.save(); }
  wear(preview) {
    const actor = this.s.actor, style = this.job?.style;
    const person = PEOPLE.find(p => p.id === (actor ? 'fp2' : 'm12'));
    const fit = outfit(this.s,preview);
    const top = style === 1 ? ['jacket', 7] : style === 2 ? ['stripes', 5] : fit.top;
    const training = this.s.closets[actor];
    this.p.walk.foot.condition = this.s.active ? { ring: training.ring, ferro: training.ferro, actor } : null;
    this.p.wardrobe.costume(this.s.active ? { ...person, ...fit, person: person.id, top } : null);
  }
  async restore() {
    if (!this.s.active) return;
    if (this.job) {
      try {
        this.route = (await scripts[this.s.focus]()).default;
        launch(this.s, this.s.focus, this.route);
      } catch {
        this.s.focus = null;
        this.p.ui.toast('Chapter unavailable', 'Open the story journal to resume your checkpoint.', '', 4200);
      }
    }
    this.wear();
    this.sync();
  }
  sync() {
    this.street.point(this.s.active ? this.step : null);
    this.street.properties(this.s.active && this.s.intro === 3 ? this.s : null, homePlaces[this.s.home]);
    this.label();
    this.save();
  }
  pursuit(caught) {
    if (!this.job?.heat) return;
    this.job.heat = 0;
    if (!caught && !this.s.actor) {
      this.job.tip += 10;
      this.p.ui.toast('Clean getaway', 'Karl earns an extra €10 at the next hand-off.', '', 3000);
    }
    if (caught) {
      this.track.trust = Math.max(0, this.track.trust - 5);
      this.s.euros = Math.max(0, this.s.euros - 15);
      this.track.job = null;
      this.s.focus = null;
      this.p.ui.toast('Job lost', 'The crew has gone home. Press 0 to try the chapter again.', '', 4500);
    }
    this.sync();
  }
  frame(dt, seen) {
    if (!this.s.active || this.dialog.open || this.room || this.entering) return;
    const p = this.p;
    if (!seen || document.hidden || !['ride', 'foot', 'drive'].includes(p.mode()) ||
        p.walk.foot.ask.open || p.walk.foot.away || p.drive.races.state || p.drive.taxi.on ||
        p.runs.now || p.snatch?.run.on || p.game.job) {
      this.street.pin.hidden = true;
      return;
    }
    if (this.job?.heat && !p.drive.chase.state && this.street.gps.tiles) p.drive.chase.witness(this.job.heat);
    if (p.drive.chase.state) { this.street.pin.hidden = true; return; }
    this.street.update(dt);
    this.rememberIn -= dt;
    if (this.rememberIn <= 0) { this.remember(); this.rememberIn = 2; }
    const run = activeRun(this.s);
    if (run) {
      approach(this,dt);
      this.elapsed += dt;
      if (this.elapsed >= .1) { this.elapsed = 0; this.label(); }
      return;
    }
    if (this.job?.seconds != null) {
      this.job.seconds -= dt / (this.s.actor ? 1.2 : 1);
      if (this.job.seconds <= 0) {
        miss(this.track, this.route);
        this.save();
        p.ui.toast('Missed the window', 'Trust −2. The next slot is open at the same marker.', '', 4500);
      }
    }
    this.elapsed += dt;
    if (this.elapsed >= .2) {
      this.elapsed = 0;
      this.label();
      const found = discover(this.s, this.street.pos);
      if (found) {
        const { card, full } = found, gps = this.street.gps;
        if (gps.target?.kind === 'postcard' && gps.target.id === card.photo) gps.clear();
        this.save();
        p.sound.found();
        p.ui.toast(full ? 'Album complete  ·  +€75' : 'Postcard ' + collected(this.s) + '/' + cards.length,
          card.title + '  ·  ' + card.name, 'Read it in the notebook under Home & free roam.', 4800);
      }
    }
  }
  label() {
    const { s, button, job } = this;
    const run = activeRun(s);
    if (run) {
      const [name,detail] = button.lastChild.children;
      const lead = leads[s.actor]+'  ·  €'+s.euros;
      if (name.textContent!==lead) name.textContent = lead;
      const line = cue(this,run);
      if (detail.textContent!==line) detail.textContent = line;
      button.classList.toggle('ready',atFinish(run) || !!this.meter?.hold);
      return;
    }
    const ready = this.street.step && !this.street.status;
    const headline = s.active ? leads[s.actor] + '  ·  €' + s.euros : 'Story · Karl & Jinny';
    let line = s.intro < 2 ? 'One-way ticket' : 'Story journal';
    if (!s.active && s.intro) line = 'Resume story';
    if (s.active && this.street.step) {
      line = ready ? (s.shop ? 'Enter ' : 'Meet ') + this.street.step.name : this.street.status;
      if (job?.seconds != null) line = clock(job.seconds * (s.actor ? 1.2 : 1)) + '  ' + line;
      if (this.step.dress && job.style !== this.step.dress) line += ' · Change outfit';
    }
    const nearby = s.active && !this.street.step && !s.cell && this.street.nearShop();
    if (nearby) line = 'Enter ' + places[nearby][0];
    if (job?.heat) line = 'Lose the police';
    if (job?.cargo) line += ' · Carrying';
    const [title, detail] = button.lastChild.children;
    if (title.textContent !== headline) title.textContent = headline;
    if (detail.textContent !== line) detail.textContent = line;
    button.classList.toggle('ready', !!ready || !!nearby);
  }
  close() {
    if (!this.dialog.open) return;
    this.serial++;
    if (this.trying) { this.trying = false; this.wear(); }
    this.dialog.close();
    this.dialog.replaceChildren();
    if (this.room) this.room.resume();
    else this.p.A.sleep(false);
    this.p.walk.canvas.focus();
    this.save();
  }
  view(tag, title, copy, id, photo = 'arc') {
    const { dialog: d, s, p } = this;
    this.serial++;
    this.room?.pause();
    if (!d.open) {
      p.walk.unlock();
      p.A.release();
      for (const k in p.K) p.K[k] = false;
      p.A.sleep(true);
      d.showModal();
    }
    if (this.trying) { this.trying = false; this.wear(); }
    d.classList.remove('dawn','fitting');
    d.replaceChildren();
    d.style.setProperty('--tone', contacts[id]?.[4] || '#ffcc6d');
    const page = el(d, 'article');
    const banner = el(page, 'header');
    const image = el(banner, 'img');
    image.alt = '';
    image.src = './data/spawn/' + (contacts[id]?.[3] || photo) + '.webp';
    const strip = el(banner, 'div', '', 'story-strip');
    el(strip, 'strong', 'BARCA  /  BCN');
    el(strip, 'span', s.intro ? leads[s.actor] + '  +  ' + leads[1 - s.actor] + '     €' + s.euros : 'KARL  +  JINNY');
    const exit = el(strip, 'button');
    icon(exit,'close',24);
    exit.setAttribute('aria-label', this.room ? 'Back to the room' : 'Back to the street');
    exit.onclick = () => this.close();
    el(banner, 'small', tag);
    el(banner, 'h2', title).id = 'barca-scene';
    const body = el(page, 'section');
    if (copy) el(body, 'p', copy);
    this.choices = el(body, 'div', '', 'story-choices');
    this.buttons = [];
    el(page, 'footer', '1 to 9, − or =   Choose     /     Esc   ' + (this.room ? 'Back' : 'City'));
    d.scrollTop = 0;
  }
  action(title, run, note = '') {
    const b = el(this.choices, 'button');
    this.buttons.push(b);
    el(b, 'kbd', this.buttons.length === 11 ? '=' : this.buttons.length === 10 ? '−' : this.buttons.length.toString().padStart(2, '0'));
    const label = el(b, 'span');
    el(label, 'b', title);
    if (note) el(label, 'small', note);
    icon(el(b,'i'),'right',16);
    b.onclick = run;
    if (this.buttons.length === 1) b.focus({ preventScroll: true });
    return b;
  }
  open() {
    if (this.room || this.entering) return;
    const s = this.s;
    if (!s.active && s.intro >= 2) {
      this.view('Saved checkpoint', 'Back to Barcelona', 'Resume your story with your shared wallet, homes and contacts.');
      this.action('Resume as ' + leads[s.actor], async () => {
        s.active = true;
        await this.restore();
        if (this.dialog.open) this.board();
      });
      return this.action('Keep exploring', () => this.close());
    }
    if (s.intro < 2) return this.arrival();
    if (s.cell) return this.home();
    if (this.job?.heat) return this.close();
    if (activeRun(s)) return onRun(this);
    if (this.street.step && !this.street.status) {
      if (s.intro === 2) {
        s.intro = 3;
        this.sync();
        return this.board(true);
      }
      if (s.shop) return enterDoor(this);
      if (s.visiting) return this.rest();
      return this.talk();
    }
    const nearby = !this.street.step && this.street.nearShop();
    if (nearby) return enterShop(this, nearby);
    this.board();
  }
  arrival() {
    const s = this.s;
    if (!s.intro) {
      this.view('Barcelona   /   18+   /   Crime, cannabis and adult work', 'One-way ticket', 'Karl, 21, finds their two bags on the last carousel. Jinny, 19, finds €28 between them. Through the airport glass, a coach is pulling away. “Race you to the next one.”', null, 'espanya');
      for (const [actor, name] of leads.entries()) this.action('Start as ' + name, () => {
        s.actor = actor;
        s.intro = 1;
        s.active = true;
        this.wear();
        this.save();
        this.arrival();
      }, actor ? 'Extra time on the clock' : 'A bonus for a clean getaway').classList.add(actor ? 'pick-jinny' : 'pick-karl');
      this.action('Stay in free roam', () => this.close());
      return;
    }
    this.view('Airport coach    /    Last stop', 'A city of our own', 'From the back seat the squares look like little stages. Jinny catches Karl writing their names in the steamed-up glass. The coach stops at Catalunya. Their hostel is a few streets west.', null, 'rambla');
    const depart = this.action('Find Hostal Duna', async () => {
      const serial = this.serial;
      depart.disabled = true;
      depart.querySelector('small').textContent = 'Getting ' + leads[s.actor] + ' ready…';
      await this.p.wardrobe.done;
      if (this.serial !== serial || !this.dialog.open) return;
      s.intro = 2;
      this.sync();
      this.close();
    }, 'Follow the gold flag. Z to walk, 0 to check in at the door.');
    this.swap();
  }
  swap() {
    this.action('Switch to ' + leads[1 - this.s.actor], () => {
      this.s.actor = 1 - this.s.actor;
      this.wear();
      this.label();
      this.save();
      if (this.s.intro < 2) this.arrival();
      else this.board();
    }, 'Jinny gets 20% longer on timed legs. Karl earns €10 per escape.');
  }
  board(first = false) {
    this.room?.exit();
    const { s, job } = this;
    const copy = s.shop ? 'Visit ' + places[s.shop][0] + ' on foot. Press 0 near the door to go in. Your other jobs are paused.' : s.visiting ? 'Come home on foot. Press 0 at the door to rest together before the next job.' : first ? 'At the hostel Mara deals five business cards across the breakfast table. Oriol needs a full terrace. Teo and Inés speak in whispers. Fatima circles a number in red. Pick a contact. You can come back to the others.'
      : s.intro === 2 ? 'Follow the gold flag west. Stop at the hostel on foot and press 0 to meet the neighbours.'
      : job ? 'Switch streets whenever you like. Your other jobs wait exactly where you left them.'
      : 'Choose a contact. Every street has five chapters and a regular shift. Your wallet belongs to both of you.';
    this.view('Barcelona   /   ' + homes[s.home][0], first ? 'Five people, one night' : 'The notebook', copy, s.focus);
    if (this.street.step) {
      const step = this.step;
      this.action(this.street.status || (s.shop ? 'Enter ' : 'Meet ') + step.name, () => {
        if (!this.street.status) return this.open();
        this.street.track();
        this.close();
      }, locationName(step.place) + ' · ' + (travel[step.mode] || 'Arrive any way you like') + ' · 0 to interact');
      if (step.dress) this.dress();
      if (s.shop) this.action('Cancel directions', () => { s.shop = null; this.sync(); this.board(); });
    }
    if (s.intro === 3) this.action('City runs',()=>cityRuns(this),
      s.courier.run ? 'Resume your deliveries' : 'Three stops · Earn cash around Barcelona');
    if (s.intro === 3) this.action('Shops & training', () => cityGuide(this),
      revenue(s) ? '+€' + revenue(s) + ' per job' : 'Clothes, hair & property', '#96e0cb');
    if (s.intro === 3) for (const [id, [title, trade, person, , tone]] of Object.entries(contacts)) {
      const t = s.tracks[id];
      const status = t.job ? (id === s.focus ? 'Active' : 'Resume') : t.done === 5 ? 'Complete' : person;
      this.action(title + '  ·  ' + trade, () => this.preview(id),
        status + '     ' + t.done + '/5     Trust ' + t.trust + (t.done >= 3 ? '     Owned' : ''), tone);
    }
    this.swap();
    this.action('Home & free roam', () => this.home(), homes[s.home][0] + (s.rested ? ' · Rested' : ''));
    if (s.intro === 3 && !this.street.step) this.albumLink();
  }
  async preview(id) {
    const [title, trade, name] = contacts[id], t = this.s.tracks[id];
    this.view(trade, title, 'Calling ' + name + '…', id);
    const serial = this.serial;
    let route;
    try { route = (await scripts[id]()).default; }
    catch {
      if (this.serial !== serial) return;
      this.view(trade, title, 'That chapter could not be loaded. Your checkpoint is safe.', id);
      this.action('Try again', () => this.preview(id));
      return this.action('Notebook', () => this.board());
    }
    if (this.serial !== serial) return;
    const book = chapter(t, route);
    this.view(title + (book === route.shift ? '   /   Shift' : '   /   Chapter ' + (t.done + 1) + ' of 5'), book.title, book.brief, id);
    const start = shift => {
      this.route = route;
      launch(this.s, id, route, shift);
      this.wear();
      this.sync();
      this.board();
    };
    this.action(t.job ? 'Resume checkpoint' : 'Take the job', () => start(false),
      (t.job ? 'Stop ' + (t.job.step + 1) + ' of ' + book.steps.length : book.steps.length + ' stops') + (book.pay ? '   ·   €' + book.pay + ' plus tips' : '   ·   €10 per membership'));
    if (!t.job && t.done < 5) this.action('Work a regular shift', () => start(true), route.shift.brief);
    if (t.done === 5) this.action('Remember the ending', () => {
      this.view(title + '   /   Epilogue', route.chapters[4].title, route.ending, id);
      this.action('Notebook', () => this.board());
    });
    this.action('Notebook', () => this.board());
  }
  dress() {
    const needed = this.step.dress;
    this.action('Wardrobe · ' + outfits[needed], () => {
      this.view('Casa Alba    /    Booking', 'Dress for the evening', 'Your invitation asks for ' + outfits[needed].toLowerCase() + '.', 'alba');
      for (const style of [1, 2]) this.action(outfits[style], () => {
        this.job.style = style;
        this.wear();
        this.sync();
        this.board();
      });
    }, this.job.style === needed ? 'Ready' : 'Change before meeting the client');
  }
  talk() {
    const { step, s, job } = this;
    const book = chapter(this.track, this.route);
    this.view(locationName(step.place) + '    /    ' + (job.step + 1) + ' of ' + book.steps.length, step.name + (step.age ? ', ' + step.age : ''), step.line, s.focus);
    if (step.dress && job.style !== step.dress) this.dress();
    else for (const choice of step.options) {
      const b = this.action(choice.line, () => {
        if (!step.service || choice.retry) return this.choose(choice);
        const serial = this.serial;
        import('./service.js').then(({ service }) => {
          if (serial !== this.serial) return;
          service(this, bonus => {
            this.job.tip += bonus;
            this.choose(choice);
          });
        }).catch(() => { if (serial === this.serial) this.choose(choice); });
      });
      if (choice.cost > s.euros) b.disabled = true;
    }
    this.action('Back to the notebook', () => this.board());
  }
  choose(choice) {
    const { s, track, route } = this, id = s.focus;
    const book = chapter(track, route);
    const result = advance(s, route, choice);
    if (!result || result.short) return;
    if (result.complete) this.wear();
    this.sync();
    if (result.retry) {
      this.view('Trust −2', 'Try another approach', result.text, id);
      this.action('Talk again', () => this.talk());
      return this.action('Notebook', () => this.board());
    }
    if (result.heat) {
      this.close();
      this.p.ui.toast('Witness reported', 'Lose the police to unlock the next meeting.', '', 4000);
      return;
    }
    if (result.complete) {
      this.p.sound.found();
      const dividend = result.dividend ? '   ·   €' + result.dividend + ' from other businesses' : '';
      this.view(contacts[id][0] + (result.ending ? '   /   Ending' : '   /   Job complete'), book.title, result.text, id);
      this.action('+€' + result.paid + '    ·    ' + (s.cell ? 'Serve the sentence' : 'Back to the notebook'),
        () => s.cell ? this.home() : this.board(), 'Trust ' + track.trust + dividend);
      if (!s.cell && !result.ending && book !== route.shift) this.action('Next chapter', () => this.preview(id));
    } else {
      this.view(contacts[id][0] + '    /    ' + book.title, this.step.name,
        (result.sale ? '+€' + result.sale + '    ' : '') + (result.text || 'The next stop is marked on your map.'), id);
      if (this.step.dress) this.dress();
      this.action('Head to ' + locationName(this.step.place), () => this.close(), (travel[this.step.mode] || 'Take any route') + ' · 0 on arrival');
      this.action('Notebook', () => this.board());
    }
    if (choice.dawn || result.complete && id === 'alba') this.dialog.classList.add('dawn');
  }
  albumLink() {
    this.action('Postcards for two', () => this.album(), collected(this.s) + '/' + cards.length + '   ·   Find new memories around Barcelona', '#92d5db');
  }
  album() {
    const s = this.s, full = collected(s) === cards.length;
    this.view('Karl + Jinny    /    ' + collected(s) + ' of ' + cards.length, 'Postcards for two',
      full ? 'A local printer buys six little stories for €75. On the first copy, under the space for the address, Jinny writes one word. Home.'
        : 'Visit each place in story mode to fill the album and earn €75. Pick a stamp to plan your next stop.', null, 'platja');
    this.choices.classList.add('story-stamps');
    for (const [i, card] of cards.entries()) {
      const owned = s.album & (1 << i);
      const b = this.action(card.name, () => {
        this.view(card.name + '    /    BCN 0' + (i + 1), owned ? card.title : 'An empty page',
          owned ? 'Karl   “' + card.karl + '”' : 'Get within 55 metres of ' + card.name + ' to unlock this postcard.', null, card.photo);
        if (owned) el(this.choices, 'p', 'Jinny   “' + card.jinny + '”');
        else this.action('Mark on the map', () => {
          this.street.gps.set({ x: card.x, z: card.z, name: card.name, kind: 'postcard', id: card.photo, r: 45 });
          this.close();
        }, 'Replaces directions only. Active job timers keep running.');
        this.action('All postcards', () => this.album());
        this.action('Notebook', () => this.board());
      }, owned ? card.title : 'Visit to collect');
      b.classList.toggle('collected', !!owned);
      const image = el(b, 'img');
      image.alt = '';
      image.src = './data/spawn/' + card.photo + '.webp';
    }
    this.action('Notebook', () => this.board());
  }
  rest() {
    const s = this.s, lines = conversations[s.home];
    s.visiting = false;
    s.rested = true;
    this.sync();
    this.view('Home   /   ' + homes[s.home][0], 'Bags by the door',
      leads[s.actor] + '  ' + lines[0] + '   ' + leads[1 - s.actor] + '  ' + lines[1], null, ['rambla', 'born', 'vila'][s.home]);
    this.action('Head out together', () => this.board(), '+' + 30 * (s.home + 1) + ' seconds on the next timed leg. Rest bonuses do not stack.');
  }
  home() {
    const s = this.s;
    if (s.cell) {
      this.view('Years later   /   Vuelta', 'Cell 27', 'A guard slides two battered bags across the desk. Everything you owned on arrival is still inside.', 'vuelta');
      return this.action('Walk out together', () => { s.cell = false; this.save(); this.board(); });
    }
    this.view('Home   /   €' + s.euros, homes[s.home][0], homes[s.home][2], null, ['rambla', 'born', 'vila'][s.home]);
    if (s.intro === 3 && !s.rested) this.action('Head home · ' + locationName(homePlaces[s.home]), () => {
      s.focus = null;
      s.shop = null;
      s.visiting = true;
      this.wear();
      this.sync();
      this.close();
    }, 'Pause the current job. Rest together to get more time on your next route.');
    if (s.intro === 3) this.albumLink();
    const next = homes[s.home + 1];
    if (next) this.action('Move to ' + next[0] + '   ·   €' + next[1], () => {
      if (buyHome(s)) { this.sync(); this.home(); }
    }, next[2]).disabled = next[1] > s.euros;
    this.action('Explore as my own character', () => {
      if (this.street.gps.target?.kind === 'postcard') this.street.gps.clear();
      s.active = false;
      this.wear();
      this.sync();
      this.close();
    }, 'Saves each chapter. Press 0 to come back.');
    this.action('Notebook', () => this.board());
  }
}
