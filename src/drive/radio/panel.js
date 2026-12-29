import './radio.css';

const icon = d => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const seek = icon('M12 6l-6 6 6 6 M19 6l-6 6 6 6');
const skip = icon('M6 5v14 M18 5L8 12l10 7z');
const time = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const face = `
<button class="fm-open" aria-label="Radio" aria-expanded="false" aria-controls="fm-panel" aria-keyshortcuts="Y" title="Car radio (Y)">
  ${icon('M3 9l16-6 M3 9h18v12H3z M6 13h5 M6 17h3 M19 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0')}
  Radio <b></b><kbd>Y</kbd>
</button>
<section id="fm-panel" aria-label="Car radio" hidden>
  <div class="fm-head">
    <button class="fm-power" aria-label="Radio power" title="Radio power">${icon('M12 3v9 M7 5a8.5 8.5 0 1 0 10 0')}<span></span></button>
    <label>Volume <input type="range" min="0" max="100" aria-label="Radio volume"></label>
    <button class="fm-close" aria-label="Close radio panel" title="Close (Y)">${icon('M6 6l12 12M18 6L6 18')}</button>
  </div>
  <div class="fm-glass">
    <div class="fm-band"><strong></strong> FM <b></b><canvas width="96" height="36" aria-hidden="true"></canvas></div>
    <div class="fm-now"><span role="status"></span><small title="Programme time"></small></div>
    <div class="fm-scale"><div></div><input type="range" min="87.5" max="108" step="0.1" aria-label="FM frequency"></div>
  </div>
  <div class="fm-controls">
    <button aria-label="Previous station" aria-keyshortcuts="[" title="Previous station ([)">${seek}</button>
    <button class="fm-scan" title="Scan stations">Scan</button>
    <button class="fm-forward" aria-label="Next station" aria-keyshortcuts="]" title="Next station (])">${seek}</button>
    <button aria-label="Previous track" title="Previous track">${skip}</button>
    <button class="fm-forward" aria-label="Next track" title="Next track">${skip}</button>
  </div>
  <div class="fm-pick"><button>Stations</button><button>Songs</button></div>
  <div class="fm-list" role="group" aria-label="Preset stations"></div>
  <div class="fm-list" role="group" aria-label="Songs" hidden></div>
</section>`;

export class Panel {
  constructor(radio) {
    this.radio = radio;
    const root = this.root = document.createElement('div');
    root.className = 'car-radio';
    root.hidden = true;
    root.innerHTML = face;
    radio.drive.ui.root.append(root);
    const get = selector => root.querySelector(selector);
    this.handle = get('.fm-open');
    this.panel = get('section');
    this.power = get('.fm-power');
    this.volume = get('.fm-head input');
    this.dial = get('.fm-scale input');
    this.scale = get('.fm-scale div');
    this.digits = get('strong');
    this.name = get('.fm-band b');
    this.title = get('.fm-now span');
    this.clock = get('small');
    this.bars = get('canvas').getContext('2d');
    this.tabs = root.querySelectorAll('.fm-pick button');
    this.lists = root.querySelectorAll('.fm-list');
    this.controls = root.querySelectorAll('.fm-controls button');
    this.rows = [];
    this.volume.value = radio.volume * 100;
    this.volume.oninput = () => radio.setVolume(+this.volume.value / 100);
    this.volume.onchange = () => radio.save();
    this.dial.oninput = () => radio.tune(+this.dial.value);
    this.dial.onchange = () => radio.save();
    this.power.onclick = () => radio.power();
    this.handle.onclick = () => radio.toggle();
    get('.fm-close').onclick = () => radio.toggle();
    this.controls[0].onclick = () => radio.seek(-1);
    this.controls[1].onclick = () => radio.scan();
    this.controls[2].onclick = () => radio.seek(1);
    this.controls[3].onclick = () => radio.skip(-1);
    this.controls[4].onclick = () => radio.skip(1);
    this.tabs.forEach((tab, i) => { tab.onclick = () => this.list(i); });
    this.list(0);
    root.onpointerdown = e => e.stopPropagation();
    root.onpointerup = e => { if (e.target.tagName === 'INPUT') e.target.blur(); };
    root.onclick = e => { if (e.detail) e.target.closest('button')?.blur(); };
  }

  list(index) {
    this.tabs.forEach((tab, i) => {
      tab.setAttribute('aria-pressed', i === index);
      this.lists[i].hidden = i !== index;
    });
  }

  open(show, keyboard) {
    this.handle.hidden = show;
    this.handle.setAttribute('aria-expanded', show);
    this.panel.hidden = !show;
    if (show && keyboard) this.power.focus({ preventScroll: true });
  }

  presets(stations) {
    for (const s of stations) {
      const mark = document.createElement('i');
      mark.style.left = (s.fm - 87.5) / 20.5 * 100 + '%';
      this.scale.append(mark);
      this.row(s, null, s.name, s.theme);
      s.tracks.forEach((t, i) => {
        if (t.artist) this.row(s, i, t.title, time(t.seconds));
      });
    }
  }

  row(station, index, title, detail) {
    const b = document.createElement('button');
    b.innerHTML = '<b></b><span></span><small></small>';
    b.firstChild.textContent = station.fm.toFixed(1);
    b.children[1].textContent = title;
    b.lastChild.textContent = detail;
    if (index !== null) b.title = `${title} · ${station.tracks[index].artist}`;
    b.onclick = () => this.radio.choose(station, index);
    this.lists[index === null ? 0 : 1].append(b);
    this.rows.push({ b, station, index });
  }

  show() {
    const { fm, station, stations, scanning, on, error } = this.radio;
    this.handle.querySelector('b').textContent = on ? fm.toFixed(1) : '';
    this.handle.title = error || (on && station ? `${station.name}: ${station.track.title}` : 'Car radio (Y)');
    if (this.panel.hidden) return;
    this.power.setAttribute('aria-pressed', on);
    this.power.querySelector('span').textContent = on ? 'On' : 'Off';
    this.controls[1].setAttribute('aria-pressed', scanning);
    this.controls[1].textContent = scanning ? 'Stop' : 'Scan';
    this.controls.forEach((b, i) => { b.disabled = !stations || i > 2 && !station; });
    this.dial.disabled = !stations;
    this.dial.value = fm;
    this.dial.setAttribute('aria-valuetext', fm.toFixed(1) + ' MHz');
    this.digits.textContent = fm.toFixed(1);
    this.name.textContent = station?.name || (stations ? 'No signal' : 'Radio');
    const title = error || (!stations ? 'Finding stations…' : !on ? 'Choose a station or switch on' : !station ? 'Static' :
      station.track.ad ? `Publicidad · ${station.track.title}` : station.track.artist ? `${station.track.title} · ${station.track.artist}` : station.track.title);
    this.title.textContent = this.title.title = title;
    for (const row of this.rows) {
      const active = row.station === station && (row.index === null || on && row.index === station.index);
      row.b.setAttribute('aria-pressed', active);
    }
    this.tick();
  }

  tick() {
    const { receiver, station, on } = this.radio;
    const text = on && station && receiver ? receiver.source ? time(station.offset + receiver.elapsed) + ' / ' + time(station.seconds) : 'Tuning…' : '';
    if (this.clock.textContent !== text) this.clock.textContent = text;
    const c = this.bars;
    c.clearRect(0, 0, 96, 36);
    if (!on || !receiver) return;
    const bands = receiver.spectrum();
    c.fillStyle = '#ffb62e';
    for (let i = 0; i < 12; i++) c.fillRect(i * 8, 36, 5, -Math.max(3, Math.round(bands[i] / 22) * 3));
  }
}
