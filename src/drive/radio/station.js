const now = () => performance.now() / 1000;

export function stations({ stations, ads }) {
  const valid = track => Number.isFinite(track?.seconds) && track.seconds > 0;
  if (!stations.length || !ads.every(valid) || stations.some(s =>
    !s.tracks.some(valid) || !s.tracks.every(t => t?.ad ? ads.length : valid(t)))) throw new Error('Invalid radio schedule');
  let bag = [], last;
  function spot() {
    if (!bag.length) bag = ads.slice();
    let i = Math.floor(Math.random() * bag.length);
    if (bag[i] === last && bag.length > 1) i = (i + 1) % bag.length;
    [last] = bag.splice(i, 1);
    return last;
  }
  return stations.map(s => new Station(s, spot));
}

class Station {
  constructor(station, spot) {
    Object.assign(this, station);
    this.spot = spot;
    this.music = this.tracks.some(t => t.artist);
    this.schedule();
    this.select(0, null);
  }

  schedule() {
    this.tracks = this.tracks.map(t => t.ad ? this.spot() : t);
    this.seconds = this.tracks.reduce((total, t) => total + t.seconds, 0);
  }

  get track() { return this.tracks[this.index]; }

  select(index, start = now()) {
    this.index = index;
    this.offset = this.tracks.slice(0, index).reduce((total, t) => total + t.seconds, 0);
    this.start = start;
  }

  neighbour(step) {
    const n = this.tracks.length;
    let i = this.index;
    do { i = (i + step + n) % n; } while (this.tracks[i].ad || this.music && !this.tracks[i].artist);
    return i;
  }

  advance(start = now()) {
    const next = (this.index + 1) % this.tracks.length;
    if (!next) this.schedule();
    this.select(next, start);
  }

  /** Start on first tune. Once on air, keep the programme running between visits. */
  tune() {
    const time = now();
    if (this.start === null || time - this.start > 3600) this.select(0, time);
    while (time >= this.start + this.track.seconds) this.advance(this.start + this.track.seconds);
    return time - this.start;
  }
}
