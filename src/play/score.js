// Points. A chain of tricks is worth (sum of the tricks) x (how many there are). It is banked on both wheels, and lost in a fall. Nothing here knows about pictures.
export const FULL = 5000; // points that fill the special bar
export class Score {
  constructor() { this.total = 0; this.items = []; this.special = 0; this.recent = []; this.best = 0; this.listen = []; this.full = false; }
  on(fn) { this.listen.push(fn); }
  tell(what, d) { for (const f of this.listen) f(what, d); }
  /** The same trick again is worth less: three quarters each time, never under a fifth. What was done more than fourteen tricks ago is forgotten. */
  stale(id) { const n = this.recent.filter(r => r === id).length; return Math.max(.2, .75 ** n); }
  /** A trick is done, or begins (live: its points still grow). -> the entry, for grow() */
  add(id, name, pts, o = {}) {
    const k = o.gap ? 1 : this.stale(id), it = { id, name, pts: Math.round(pts * k), k, special: !!o.special, gap: !!o.gap, live: !!o.live, raw: pts };
    this.recent.push(id); if (this.recent.length > 14) this.recent.shift();
    this.items.push(it); this.fill(it.pts * .5); this.tell('trick', it); return it;
  }
  grow(it, pts) { if (!it) return; it.raw += pts; const p = Math.round(it.raw * it.k); if (p !== it.pts) { this.fill((p - it.pts) * .5); it.pts = p; } }
  rename(it, name, pts) { it.name = name; it.raw += pts; it.pts = Math.round(it.raw * it.k); this.tell('trick', it); }
  get mult() { return this.items.length; }
  get base() { return this.items.reduce((a, i) => a + i.pts, 0); }
  get value() { return this.base * this.mult; }
  get names() { return this.items.map(i => i.name); }
  bank() { if (!this.items.length) return null; const d = { n: this.items.length, points: this.value, base: this.base, names: this.names, ids: this.items.map(i => i.id) }; this.total += d.points; this.best = Math.max(this.best, d.points); this.items = []; this.tell('bank', d); return d; }
  lose() { const d = { n: this.items.length, points: this.value, names: this.names }; this.items = []; this.special = 0; this.full = false; this.tell('lost', d); return d; }
  /** Points of the city, outside the chain: a red light, a flock of pigeons. */
  city(name, pts, note) { this.total = Math.max(0, this.total + pts); if (pts > 0) this.fill(pts * 3); this.tell('city', { name, pts, note }); }
  fill(p) { const was = this.full; this.special = Math.min(1, this.special + p / FULL); this.full ||= this.special >= 1; if (this.full && !was) this.tell('special', {}); }
  /** The bar runs down slowly when nothing happens; once full it stays open until it is half empty. */
  tick(dt) { if (this.items.length) return; this.special = Math.max(0, this.special - dt * (this.full ? .02 : .008)); if (this.full && this.special < .5) this.full = false; }
}
