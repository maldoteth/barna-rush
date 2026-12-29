// The page's side of the map worker: asks for tiles, keeps them, copies them; carries questions about ways, names and places to the worker and back.
import { density } from '../screen.js';
export const SIZE = 512, LOW = -6, HIGH = 3;

export class Tiles {
  /** streets: the game's Streets; sp: the pack of streets.json, for its bikeinfo and nobike (may be missing). */
  constructor(streets, sp, base = './data/') {
    this.have = new Map(); this.asked = new Set(); this.waiting = new Map(); this.n = 0; this.keep = 90; this.version = 0; this.density = density(); this.base = new URL(base, document.baseURI).href; this.ready = new Promise(r => this.go = r);
    const w = this.worker = new Worker(new URL('./map-worker.js', import.meta.url), { type: 'module' }); w.onmessage = e => this.hear(e.data); w.onerror = e => console.error('map worker', e.message || e);
    const S = streets, more = k => { try { return sp?.get(k)?.slice(); } catch { return undefined; } }, name = Int32Array.from(S.name), graph = { at: S.pts.at.slice(), xy: S.pts.xy.slice(), a: Int32Array.from(S.a), b: Int32Array.from(S.b), rank: Uint8Array.from(S.rank), one: Uint8Array.from(S.one), w: Float32Array.from(S.w), name, names: S.names, bikeinfo: more('bikeinfo'), nobike: more('nobike') };
    if (S.parking) graph.only = Int8Array.from(S.a, (_, e) => S.parking.tight(e) ? 2 : S.parking.only(e));
    w.postMessage({ do: 'start', base: this.base, graph, density: this.density, hoods: S.hoods });
  }
  /** Follows the screen: on another density the lines get another width, so all tiles are drawn anew. Returns the density. */
  fit() {
    const d = density(); if (d === this.density) return d;
    this.density = d; for (const p of this.have.values()) p.close(); this.have.clear(); this.version++; this.worker.postMessage({ do: 'density', density: d }); return d;
  }
  hear(d) {
    if (d.is === 'tile') { this.asked.delete(d.key); if (d.picture && d.density !== this.density) d.picture.close(); else if (d.picture) { this.have.set(d.key, d.picture); this.version++; while (this.have.size > this.keep) { const [k, p] = this.have.entries().next().value; p.close(); this.have.delete(k); } } return; }
    if (d.is === 'ready') { for (const p of this.have.values()) p.close(); this.have.clear(); this.version++; this.stale = true; this.go(d); return; } const f = this.waiting.get(d.id); if (f) { this.waiting.delete(d.id); f(d.is === 'way' ? d.way : d.list); }
  }
  /** Asks the worker: way { from, to, mode, heading }, names { box, k, most, big }, search { text, x, z }. */
  ask(what, q) { return new Promise(r => { const id = ++this.n; this.waiting.set(id, r); this.worker.postMessage({ do: what, id, ...q }); }); }
  places(list) { this.worker.postMessage({ do: 'places', base: this.base, list }); }

  /** Copies the city into g so that world x, z lies at px, py with k device pixels to the metre, over w by h pixels. True if all was there; what is missing is asked for, nearest first, and shown coarse meanwhile. */
  draw(g, x, z, k, px, py, w, h, night) {
    const level = Math.max(LOW, Math.min(HIGH, Math.ceil(Math.log2(k) - .3))), m = SIZE / 2 ** level, s = m * k, i0 = Math.floor((x - px / k) / m), j0 = Math.floor((z - py / k) / m), i1 = Math.floor((x + (w - px) / k) / m), j1 = Math.floor((z + (h - py) / k) / m), miss = []; let whole = true;
    const style = (night ? 1 : 0) + (this.navigation ? 2 : 0);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium';
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const X = Math.round(px + (i * m - x) * k), Y = Math.round(py + (j * m - z) * k), W = Math.round(px + ((i + 1) * m - x) * k) - X, H = Math.round(py + ((j + 1) * m - z) * k) - Y, key = `${level}/${i}/${j}/${style}`, t = this.touch(key); if (t) { g.drawImage(t, X, Y, W, H); continue; }
      whole = false; miss.push([Math.hypot(X + s / 2 - px, Y + s / 2 - py), key, level, i, j]); let up = 0; for (let l = level - 1; l >= LOW && !up; l--) { const f = 2 ** (level - l), I = Math.floor(i / f), J = Math.floor(j / f), c = this.have.get(`${l}/${I}/${J}/${style}`); if (c) { const q = SIZE / f; g.drawImage(c, (i - I * f) * q, (j - J * f) * q, q, q, X, Y, W, H); up = 1; } } if (!up) { g.fillStyle = night ? '#1b2331' : '#e9e4d8'; g.fillRect(X, Y, W, H); for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const c = this.have.get(`${level + 1}/${i * 2 + a}/${j * 2 + b}/${style}`); if (c) g.drawImage(c, X + a * W / 2, Y + b * H / 2, W / 2, H / 2); } }
    }
    miss.sort((a, b) => a[0] - b[0]); for (const [, key, l, i, j] of miss) { if (this.asked.size >= 3) break; if (this.asked.has(key)) continue; this.asked.add(key); this.worker.postMessage({ do: 'tile', key, level: l, x: i, z: j, night, navigation: this.navigation }); } return whole;
  }
  touch(key) { const t = this.have.get(key); if (t) { this.have.delete(key); this.have.set(key, t); } return t; }
}
