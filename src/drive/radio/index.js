import { catalog } from '../radio-catalog.js';
import { stations } from './station.js';
import { Receiver } from './receiver.js';
import { Panel } from './panel.js';

export class Radio {
  constructor(drive) {
    this.drive = drive;
    const saved = drive.ui.saved.radio || {};
    this.fm = saved.fm >= 87.5 && saved.fm <= 108 ? Number(saved.fm) : 88.5;
    this.volume = saved.volume >= 0 && saved.volume <= 1 ? Number(saved.volume) : .65;
    this.on = saved.on === true;
    this.visible = this.scanning = this.open = false;
    this.waiting = this.on;
    this.pending = 0;
    this.film = /[?&]film/.test(location.search);
    this.panel = new Panel(this);
    const refresh = () => this.update(0);
    const observer = new MutationObserver(refresh);
    for (const element of [drive.ui.top, drive.ui.root]) observer.observe(element, { attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', refresh);
    addEventListener('keydown', e => this.key(e), true);
    addEventListener('pointerdown', e => { if (this.open && !this.panel.root.contains(e.target)) this.toggle(); }, true);
  }

  available() {
    const d = this.drive, classes = d.ui.root.classList;
    return d.on && !this.film && !document.hidden && d.mode() === 'ride' && !d.busy() && d.ui.on !== false &&
      !classes.contains('bare') && !classes.contains('off') && d.races.state !== 'done' && !d.chase.board.shown;
  }

  key(e) {
    if (this.panel.root.hidden || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.defaultPrevented) return;
    if (e.target instanceof Node && this.panel.root.contains(e.target)) {
      if (e.code === 'Tab' && this.open) return e.stopImmediatePropagation();
    } else if (e.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const key = e.code;
    if (!(key === 'Escape' && this.open || key === 'KeyY' || key === 'BracketLeft' || key === 'BracketRight')) return;
    if (!this.available()) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    if (key === 'KeyY' || key === 'Escape') this.toggle(true);
    else this.seek(key === 'BracketLeft' ? -1 : 1);
  }

  toggle(keyboard = false) {
    this.open = !this.open;
    this.panel.open(this.open, keyboard);
    if (this.open) {
      if (this.waiting && this.on) this.drive.sound.start();
      this.load();
      this.panel.show();
    } else if (this.scanning) this.scan();
  }

  async load() {
    if (this.stations || this.loading) return;
    this.loading = true;
    this.error = '';
    try { this.stations = stations(await catalog()); }
    catch { return this.fail('Stations unavailable. Press power to retry.'); }
    finally { this.loading = false; }
    this.panel.presets(this.stations);
    while (this.pending) {
      const step = Math.sign(this.pending);
      this.fm = this.neighbour(step);
      this.pending -= step;
    }
    this.station = this.stations.find(s => s.fm === this.fm);
    if (this.on) this.save();
    this.play();
  }

  save() {
    const { fm, volume, on } = this;
    this.drive.ui.saved.radio = { fm, volume, on };
    this.drive.ui.save();
  }

  setVolume(value) {
    this.volume = value;
    this.receiver?.volume(value);
  }

  stop() {
    this.scanning = false;
    this.pending = 0;
    this.receiver?.stop();
  }

  fail(message) {
    this.stop();
    this.on = false;
    this.error = message;
    this.panel.show();
  }

  power() {
    if (!this.on) this.tune(this.fm);
    else {
      this.on = false;
      this.stop();
      this.panel.show();
    }
    this.save();
  }

  tune(fm) {
    this.drive.sound.start();
    if (!this.drive.sound.c) return this.fail('Audio unavailable in this browser.');
    this.waiting = false;
    this.on = true;
    this.error = '';
    this.scanning = false;
    this.fm = fm;
    this.play(true);
  }

  choose(station, index) {
    if (index !== null) station.select(index);
    this.tune(station.fm);
    this.save();
  }

  skip(step) {
    const s = this.station;
    this.choose(s, s.neighbour(step));
  }

  neighbour(step) {
    const list = this.stations;
    return step > 0 ? (list.find(s => s.fm > this.fm) || list[0]).fm :
      (list.findLast(s => s.fm < this.fm) || list.at(-1)).fm;
  }

  seek(step) {
    if (!this.stations) this.pending += step;
    this.tune(this.stations ? this.neighbour(step) : this.fm);
    this.save();
  }

  scan() {
    if (this.scanning) {
      this.scanning = false;
      this.save();
    } else {
      this.seek(1);
      this.scanning = this.on;
      this.preview = performance.now() + 5000;
    }
    this.panel.show();
  }

  play(tuning = false) {
    const sound = this.drive.sound;
    if (this.on && this.visible && !this.waiting && !sound.taping) {
      if (!this.stations) this.load();
      else {
        const ended = () => { this.station.advance(); this.play(); };
        this.receiver ??= new Receiver(sound, ended, () => this.fail('Playback stopped. Press power to retry.'));
        this.station = this.stations.find(s => s.fm === this.fm);
        this.receiver.volume(this.volume);
        this.receiver.play(this.station, tuning);
      }
    }
    this.panel.show();
  }

  update(dt) {
    const visible = this.available();
    if (visible !== this.visible) {
      this.visible = visible;
      this.panel.root.hidden = !visible;
      if (!visible) {
        if (this.open) this.toggle();
        this.stop();
      } else {
        this.elapsed = 0;
        this.play();
      }
    }
    if (!visible) return;
    const grid = this.drive.races.state === 'red';
    if (this.panel.root.hidden !== grid) {
      if (this.open) this.toggle();
      this.panel.root.hidden = grid;
    }
    if (!this.on) return;
    if (this.waiting && this.drive.sound.c?.state === 'running') {
      this.waiting = false;
      this.play();
    }
    if (this.scanning && performance.now() >= this.preview) {
      this.fm = this.neighbour(1);
      this.preview = performance.now() + 5000;
      this.play(true);
    }
    if (this.open && (this.elapsed += dt) >= .1) {
      this.elapsed = 0;
      this.panel.tick();
    }
  }
}
