// The living map: lines in their colours and every train and bus where it is at this second, on the big map (M). The view from the air is in live-air.js and shares the signs below.
import { net, T, runs, departures, place, path, track, point } from './timetable.js';
import { now, text, isReal, moment } from './clock.js';
import { emit, on } from '../play/bus.js';
import { SANS as FONT } from '../type.js';

export const RAIL = ['metro', 'rail', 'funicular'];
const SAME = { S3: 'S8', S4: 'S8', S9: 'S8', R50: 'R5', R53: 'R5', R60: 'R6', R63: 'R6' }; // lines on one track that are drawn as one
const ORDER = ['L1', 'L2', 'L3', 'L4', 'L5', 'L11', 'L9N', 'L9S', 'L10N', 'L10S', 'FM', 'L8', 'S8', 'R5', 'R6', 'L6', 'L7', 'S1', 'S2', 'L12', 'FV'];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const far = m => m < 995 ? `${Math.max(0, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1)} km`;
export const wait = s => s < 30 ? 'now' : s < 3570 ? `${Math.max(1, Math.round(s / 60))} min` : null;

// ---- signs

const sprites = new Map();
/** The sign of a line as it hangs in the stations: a rounded square in its colour. Gives a canvas; h is its height in device pixels. */
export function sign(line, h, night = false) {
  const key = `${line.op}${line.id}/${h}/${night}`; let c = sprites.get(key); if (c) return c; if (sprites.size > 900) sprites.clear();
  const f = `700 ${(line.kind === 'bus' ? .66 : .7) * h}px ${FONT}`, e = h * .13; c = new OffscreenCanvas(8, 8); let g = c.getContext('2d'); g.font = f; const w = Math.max(h, g.measureText(line.id).width + h * .42);
  c.width = Math.ceil(w + 2 * e); c.height = Math.ceil(h + 2 * e); g = c.getContext('2d'); const r = line.kind === 'bus' ? h * .5 : h * .28; g.fillStyle = night ? '#0f1522' : '#fff'; g.beginPath(); g.roundRect(0, 0, c.width, c.height, r + e); g.fill(); g.fillStyle = line.color; g.beginPath(); g.roundRect(e, e, w, h, r); g.fill();
  g.font = f; g.fillStyle = line.text; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(line.id, c.width / 2, c.height / 2 + h * .04); sprites.set(key, c); return c;
}
/** Signs that never lie on one another: whoever has a place keeps it while there is room, the others wait, unseen. */
export class Room {
  constructor() { this.cell = new Map(); }
  clear() { this.cell.clear(); }
  /** Takes the box if nothing is there. */
  take(x, y, w, h, force = false) {
    const S = 48, a = Math.floor((x - w / 2) / S), b = Math.floor((x + w / 2) / S), c = Math.floor((y - h / 2) / S), d = Math.floor((y + h / 2) / S); if (!force) for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) for (const q of this.cell.get(i * 8192 + j) || []) if (Math.abs(q[0] - x) * 2 < q[2] + w && Math.abs(q[1] - y) * 2 < q[3] + h) return false;
    const q = [x, y, w, h]; for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const k = i * 8192 + j, L = this.cell.get(k); L ? L.push(q) : this.cell.set(k, [q]); } return true;
  }
}
/** What a train says of itself: where it stands or what comes next, and how far. */
export function says(r) { if (r.stop) return [nameOf(r.stop), '']; const s = r.pattern.stops[r.i + 1]; return s ? [nameOf(s), far(r.pattern.at[r.i + 1] - r.m)] : [r.to, '']; }
export const nameOf = s => s.station ? T.stations.get(s.station).name : s.name;
/** A small paper label with a name and a distance; y is its middle. Gives its width. */
export function pill(g, x, y, a, b, d, night, color) {
  g.font = `700 ${11.5 * d}px ${FONT}`; const wa = g.measureText(a).width; g.font = `500 ${11 * d}px ${FONT}`; const wb = b ? g.measureText(' · ' + b).width : 0, w = wa + wb + 14 * d, h = 19 * d; if (g.quiet) return w;
  g.fillStyle = night ? '#182030' : '#fffdf8'; g.strokeStyle = color; g.lineWidth = 1.2 * d; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); g.stroke(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `700 ${11.5 * d}px ${FONT}`; g.fillStyle = night ? '#eef2fa' : '#16181c'; g.fillText(a, x - w / 2 + 7 * d, y + .5 * d); if (b) { g.font = `500 ${11 * d}px ${FONT}`; g.fillStyle = night ? '#a9b5cc' : '#6b675e'; g.fillText(' · ' + b, x - w / 2 + 7 * d + wa, y + .5 * d); } return w;
}

// ---- the lines, side by side where they share a tunnel

let lines = null;
/** For each drawn line its points, normals and how many places it lies beside the middle of its tunnel. */
export function drawn() {
  if (lines) return lines; lines = []; const here = new Map(), way = new Map();
  for (const id of ORDER) {
    const L = T.lines.find(l => l.id === id && l.op !== 'amb' && l.kind !== 'bus'); if (!L) continue; const ways = [...new Set(L.patterns.map(p => p.way))], shared = w => T.tracks[w].pieces.filter(p => here.has(p)).length, long = w => T.tracks[w].pieces.length; ways.sort((a, b) => shared(b) - shared(a) || long(b) - long(a) || a - b);
    const w = ways[0]; way.set(id, w); for (const p of T.tracks[w].pieces) here.has(p) ? here.get(p).push(id) : here.set(p, [id]); lines.push({ id, line: L, w });
  }
  for (const q of lines) {
    const t = T.tracks[q.w], P = path({ path: null, bus: false, way: q.w }), n = P.x.length, off = new Float32Array(n); let a = T.pieces[t.tail].done.x.length - 1; q.from = a;
    for (const p of t.pieces) { const m = T.pieces[p].done.x.length - 1, L = here.get(p), v = L.indexOf(q.id) - (L.length - 1) / 2; for (let i = a; i <= a + m; i++) off[i] = v; a += m; } q.to = a; for (let i = 0; i < q.from; i++) off[i] = off[q.from]; for (let i = q.to; i < n; i++) off[i] = off[q.to];
    const soft = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - 14); j <= Math.min(n - 1, i + 14); j++) { s += off[j]; c++; } soft[i] = s / c; } q.off = soft; q.P = P;
  }
  return lines;
}
const beside = new Map();
/** The same for any track a train of this line may use: the place of the drawn line, seen in the direction of the train. */
function places(run) {
  const w = run.pattern.way; let o = beside.get(w); if (o) return o; const id = SAME[run.line.id] || run.line.id, q = drawn().find(l => l.id === id), P = path(run.pattern), n = P.x.length; o = new Float32Array(n); beside.set(w, o); if (!q) return o; if (q.w === w) { o.set(q.off); return o; }
  const cell = new Map(), Q = q.P, S = 60; for (let i = q.from; i <= q.to; i++) { const k = Math.floor(Q.x[i] / S) * 65536 + Math.floor(Q.z[i] / S); cell.has(k) ? cell.get(k).push(i) : cell.set(k, [i]); }
  for (let i = 0; i < n; i++) { let b = 1e9, at = -1; const u = Math.floor(P.x[i] / S), v = Math.floor(P.z[i] / S); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (const j of cell.get((u + a) * 65536 + v + c) || []) { const d = (Q.x[j] - P.x[i]) ** 2 + (Q.z[j] - P.z[i]) ** 2; if (d < b) { b = d; at = j; } } o[i] = at < 0 ? (i ? o[i - 1] : 0) : q.off[at] * (Q.tx[at] * P.tx[i] + Q.tz[at] * P.tz[i] < 0 ? -1 : 1); }
  return o;
}
function offAt(run, m) { const P = path(run.pattern); if (run.pattern.bus) return 0; const o = places(run); let lo = 0, hi = P.m.length - 1; while (hi - lo > 1) { const q = lo + hi >> 1; P.m[q] <= m ? lo = q : hi = q; } return o[lo]; }

let stations = null;
/** The stations as the map shows them: in the middle of their platforms, the larger ones first. */
export function halts() {
  if (stations) return stations; stations = []; for (const s of T.stations.values()) { const L = s.stops.filter(q => q.at.length); if (!L.length) continue; let x = 0, z = 0; for (const q of L) { x += q.x / L.length; z += q.z / L.length; } const ids = [...new Set(s.lines.map(l => SAME[l] || l))]; 
    const by = new Map(), pts = []; for (const q of L) for (let i = 0; i < q.at.length; i += 2) { const id = SAME[q.at[i].line.id] || q.at[i].line.id; by.has(id) || by.set(id, new Set()); by.get(id).add(q); } for (const S of by.values()) { let u = 0, v = 0; for (const q of S) { u += q.x / S.size; v += q.z / S.size; } const near = pts.find(p => Math.hypot(p.x - u, p.z - v) < 45); near ? near.n++ : pts.push({ x: u, z: v, n: 1 }); }
    if (pts.length) { const m = pts.reduce((a, b) => Math.hypot(a.x - x, a.z - z) < Math.hypot(b.x - x, b.z - z) ? a : b); x = m.x; z = m.z; } stations.push({ s, x, z, pts: pts.length ? pts : [{ x, z, n: 1 }], live: 'station', lines: ids, label: s.name, rank: ids.length }); }
  return stations.sort((a, b) => b.rank - a.rank);
}

// ---- the card of a train, a bus, a station or a stop

/** Fills `box`. host: { whole, close(), goal(b), turn(run), ride(run) }. */
export class Card {
  constructor(b, box, host) {
    this.b = b; this.run = b.run || null; this.host = host; box.innerHTML = ''; const el = (t, c, h, p = box) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; p.append(e); return e; }, go = document.createElement('div'), but = (t, f, main) => { const q = el('button', main ? 'main' : '', '', go); q.textContent = t; q.onclick = () => f(q); return q; }; go.className = 'go';
    const shut = el('button', 'shut', '×'); shut.setAttribute('aria-label', 'Close the card'); shut.onclick = () => host.close();
    if (b.run) {
      const r = b.run, say = q => q.textContent = host.whole ? 'All lines' : 'Whole line'; el('div', 'live-head', `<b style="--c:${r.line.color};--t:${r.line.text}" class="${r.pattern.bus ? 'bus' : ''}">${esc(r.line.id)}</b><h3>to ${esc(r.to)}</h3>`); this.state = el('p', 'live-state', ''); this.bar = el('div', 'live-bar', '<i></i><i></i><i></i>'); this.bar.style.setProperty('--c', r.line.color);
      but('Ride along', () => host.ride(this.run), true); say(but('Whole line', q => { host.turn(this.run); say(q); }));
    } else { el('h3', '', esc(b.label)); if (b.live === 'station') el('p', 'live-lines', b.s.lines.map(id => { const l = T.lines.find(q => q.id === id && q.kind !== 'bus'); return l ? `<b style="--c:${l.color};--t:${l.text}">${id}</b>` : ''; }).join('')); this.list = el('table', 'live-next', ''); but('Go there', () => host.goal(b), true); }
    box.append(go); this.fresh(now());
  }
  /** Brings what is written up to date, without making the card anew. */
  fresh(clock) {
    if (this.run) {
      const r = runs(clock).find(q => q.id === this.run.id); if (!r) return this.host.close(); this.run = r; const N = r.next.slice(0, 3), here = r.stop, st = here ? `Standing at ${esc(nameOf(here))}` : `Moving, ${Math.round(r.v * 3.6)} km/h`, set = (e, t) => { if (e.dataset.t !== t) { e.dataset.t = t; e.innerHTML = t; } };
      set(this.state, `<s class="${here ? 'still' : ''}" style="--c:${r.line.color}"></s>${st}`); this.bar.classList.toggle('last', N.length < 2); [...this.bar.children].forEach((e, i) => { const n = N[i]; set(e, n ? `<span>${esc(nameOf(n.stop))}</span><small>${wait(n.s - clock.s) || text(n.s)}</small>` : ''); });
    } else {
      const s = this.b.s, h = departures(s.stops ? s : [s], clock, 8).map(q => `<tr><td><b class="${q.line.kind === 'bus' ? 'bus' : ''}" style="--c:${q.line.color};--t:${q.line.text}">${esc(q.line.id)}</b></td><td>${esc(q.to)}</td><td>${wait(q.wait) || text(q.s)}</td></tr>`).join(''); if (h !== this.html) { this.html = h; this.list.innerHTML = h || '<tr><td>Nothing leaves from here in the next days</td></tr>'; }
    }
  }
}

// ---- on the big map

export class Live {
  constructor(map) {
    this.map = map; this.on = true; this.buses = true; this.runs = []; this.room = new Room(); this.words = new Room(); this.seen = new Map(); this.hits = []; this.fade = 0; this.card = null; this.follow = null; this.whole = null; this.p = {}; this.q = {};
    const c = this.c = document.createElement('canvas'); c.className = 'live-ink'; map.c.after(c); this.g = c.getContext('2d'); this.top = document.createElement('div'); this.top.className = 'live-clock off'; this.top.innerHTML = '<i></i><b></b><span></span>'; map.el.append(this.top); style();
    this.ready = net().then(() => { drawn(); map.dirty = true; map.legend(); }).catch(e => { this.on = false; console.error('live map', e); }); on('clock', () => { this.seen.clear(); map.dirty = true; });
  }
  get going() { return this.on && T.ready && !this.map.work.on; } /* not while the map shows the companies alone */

  // the part that lies still, drawn into the map between the city and the names
  get navigation() { return this.map.gps.tiles.navigation && !this.whole && !this.card; }
  lineWidth(k, d) { return (k < .13 ? 2.6 : k < .4 ? 3.4 : k < 1.2 ? 4.4 : 5.4) * d * (this.navigation ? .65 : 1); }
  under(g, w, h, d, night) {
    if (!this.going) return;
    const M = this.map, k = M.k;
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (!this.navigation) { g.fillStyle = night ? 'rgba(16,22,36,.38)' : 'rgba(250,248,242,.46)'; g.fillRect(0, 0, w * d, h * d); }
    const step = k < .13 ? 8 : k < .5 ? 3 : 1, wide = this.lineWidth(k, d), K = k * d, cx = w * d / 2, cy = h * d / 2, x0 = M.x - w / 2 / k - 60, x1 = M.x + w / 2 / k + 60, z0 = M.z - h / 2 / k - 60, z1 = M.z + h / 2 / k + 60; g.lineJoin = g.lineCap = 'round'; const paths = [];
    for (const q of drawn()) {
      const P = q.P, a = new Path2D(); let pen = false, some = false; for (let i = q.from; ; i = Math.min(q.to, i + step)) { const x = P.x[i], z = P.z[i], near = x > x0 && x < x1 && z > z0 && z < z1; if (near || pen) { const o = q.off[i] * wide * 1.08, X = (x - M.x) * K + cx - P.tz[i] * o, Y = (z - M.z) * K + cy + P.tx[i] * o; pen ? a.lineTo(X, Y) : a.moveTo(X, Y); some = true; } pen = near; if (i === q.to) break; } if (some) paths.push([q, a]);
    }
    const W = this.whole, dim = W && !W.bus; for (const [q, a] of paths) { g.globalAlpha = dim && q.id !== W.id ? .2 : 1; g.strokeStyle = night ? '#0f1522' : '#fffdf6'; g.lineWidth = wide + 2.4 * d; g.stroke(a); } for (const [q, a] of paths) { g.globalAlpha = dim && q.id !== W.id ? .22 : 1; g.strokeStyle = q.line.color; g.lineWidth = wide; g.stroke(a); } g.globalAlpha = 1;
    const r = this.card?.run || W?.run; if (r?.pattern.bus) { const P = path(r.pattern), a = new Path2D(); for (let i = 0; i < P.x.length; i++) a.lineTo((P.x[i] - M.x) * K + cx, (P.z[i] - M.z) * K + cy); g.strokeStyle = night ? '#0f1522' : '#fff'; g.lineWidth = 6.5 * d; g.stroke(a); g.strokeStyle = r.line.color; g.lineWidth = 3.8 * d; g.stroke(a); for (const s of r.pattern.stops) { g.beginPath(); g.arc((s.x - M.x) * K + cx, (s.z - M.z) * K + cy, (k > .5 ? 3.4 : 2) * d, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1.2 * d; g.stroke(); } }
  }
  /** Stations and stops with their names, above the names of the streets. */
  over(g, w, h, d, night) {
    this.spots = []; if (!this.going) return; const M = this.map, k = M.k, K = k * d, cx = w * d / 2, cy = h * d / 2; this.words.clear(); const wide = this.lineWidth(k, d);
    if (k > 1 && this.buses) for (const s of T.stops) { if (s.station || !s.at.length) continue; const x = (s.x - M.x) * K + cx, y = (s.z - M.z) * K + cy; if (x < 0 || y < 0 || x > w * d || y > h * d) continue; g.beginPath(); g.arc(x, y, 3.6 * d, 0, 7); g.fillStyle = night ? '#121926' : '#fff'; g.fill(); g.lineWidth = 1.6 * d; g.strokeStyle = '#d0312f'; g.stroke(); this.spots.push([{ live: 'stop', s, x: s.x, z: s.z, label: s.name }, x / d, y / d, 8]); }
    const W = this.whole && !this.whole.bus ? this.whole.id : null;
    for (const s of halts()) {
      const x = (s.x - M.x) * K + cx, y = (s.z - M.z) * K + cy; if (x < -40 || y < -20 || x > w * d + 40 || y > h * d + 20 || W && !s.lines.includes(W)) continue; const many = s.rank > 1, r = (k < .13 ? many ? 3 : 1.7 : k < .4 ? many ? 4.6 : 3 : many ? 6.4 : 4.6) * d; this.spots.push([s, x / d, y / d, Math.max(9, r / d + 3)]);
      const paper = night ? '#0f1522' : '#fff', ink = night ? '#e8ecf5' : '#16181c', b = (k < .13 ? 1 : 1.9) * d, at = p => [(p.x - M.x) * K + cx, (p.z - M.z) * K + cy], P = k < .13 || W ? [s] : s.pts; // an interchange: its platforms, tied together
      if (P.length > 1) { g.lineCap = 'round'; for (const [c, w] of [[ink, r * .9 + b * 2], [paper, r * .9]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const p of P) if (p.x !== s.x || p.z !== s.z) { g.moveTo(x, y); g.lineTo(...at(p)); } g.stroke(); } } for (const p of P) { const [u, v] = at(p); if (P.length > 1) this.spots.push([s, u / d, v / d, 9]); g.beginPath(); g.arc(u, v, r, 0, 7); g.fillStyle = paper; g.fill(); g.lineWidth = b; g.strokeStyle = ink; g.stroke(); } if (P.length > 1) { g.strokeStyle = paper; g.lineWidth = r * .9; g.beginPath(); for (const p of P) if (p.x !== s.x || p.z !== s.z) { g.moveTo(x, y); g.lineTo(...at(p)); } g.stroke(); }
      if (k > (many ? .16 : .3) || W) { const z = (many ? 13.5 : 12) * d; g.font = `700 ${z}px ${FONT}`; const n = g.measureText(s.label).width + 6 * d, side = this.words.take(x + r + 3 * d + n / 2, y, n, z * 1.15) ? 1 : this.words.take(x - r - 3 * d - n / 2, y, n, z * 1.15) ? -1 : 0; if (!side) continue; g.textAlign = side > 0 ? 'left' : 'right'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 3.6 * d; g.strokeStyle = night ? 'rgba(12,17,28,.92)' : 'rgba(255,253,248,.95)'; const tx = x + side * (r + 5 * d); g.strokeText(s.label, tx, y); g.fillStyle = night ? '#fff' : '#16181c'; g.fillText(s.label, tx, y); }
    }
  }

  // what moves, on a sheet of its own
  frame(dt) {
    const M = this.map, w = innerWidth, h = innerHeight, d = Math.min(3, M.gps.tiles.density), c = this.c, g = this.g, night = M.gps.night; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); this.top.classList.toggle('off', !this.going); if (!this.going) return;
    const clock = now(), k = M.k, K = k * d, cx = w * d / 2, cy = h * d / 2; this.fade = Math.min(1, this.fade + dt * 2.5); this.hits = []; this.tell(clock);
    if (this.follow) { const r = this.follow = runs(clock).find(q => q.id === this.follow.id) || null; if (r) { place(r, r.line.length / 2, this.p); const s = this.near ? 1 - Math.exp(-dt * 7) : 1 - Math.exp(-dt * 3.2); if (!this.near && Math.hypot(this.p.x - M.x, this.p.z - M.z) * k < 6) this.near = true; if (this.near) { M.x = this.p.x; M.z = this.p.z; } else { M.x += (this.p.x - M.x) * s; M.z += (this.p.z - M.z) * s; } M.dirty = true; } }
    const x0 = M.x - w / 2 / k, x1 = M.x + w / 2 / k, z0 = M.z - h / 2 / k, z1 = M.z + h / 2 / k, pad = 100 + 30 / k, W = this.whole, L = [], B = []; this.room.clear(); const wide = this.lineWidth(k, d), p = this.p;
    for (const r of runs(clock)) {
      const bus = r.pattern.bus; if (bus && !this.buses && r !== this.card?.run) continue; if (W && (W.bus ? r.line !== W.line : (SAME[r.line.id] || r.line.id) !== W.id || bus)) continue; place(r, 0, p); if (p.x < x0 - pad || p.x > x1 + pad || p.z < z0 - pad || p.z > z1 + pad) continue; r.onMap ??= {}; r.onMap.sx = p.x; r.onMap.sz = p.z; r.onMap.yaw = p.yaw; if (bus) B.push(r); else { r.onMap.o = offAt(r, r.m) * wide * 1.08; L.push(r); }
    }
    this.runs = L; g.globalAlpha = this.fade; const chosen = this.card?.run, over = M.hover?.run;
    // buses: grains of colour from afar, vehicles from near
    const size = k < .16 ? 1.5 : k < .4 ? 2.1 : k < .9 ? 3 : 0, by = new Map(); for (const r of B) { const x = (r.onMap.sx - M.x) * K + cx, y = (r.onMap.sz - M.z) * K + cy; r.onMap.px = x; r.onMap.py = y; this.hits.push([r, x / d, y / d, k < .4 ? 6 : 10]); if (size && r !== chosen && r !== over) { const q = by.get(r.line.color) || by.set(r.line.color, []).get(r.line.color); q.push(x, y); } }
    if (size) { g.globalAlpha = this.fade * (k < .16 ? .7 : .9); if (size > 2) { g.fillStyle = night ? '#0f1522' : '#fff'; g.beginPath(); for (const q of by.values()) for (let i = 0; i < q.length; i += 2) { g.moveTo(q[i] + (size + 1) * d, q[i + 1]); g.arc(q[i], q[i + 1], (size + 1) * d, 0, 7); } g.fill(); } for (const [c, q] of by) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < q.length; i += 2) { g.moveTo(q[i] + size * d, q[i + 1]); g.arc(q[i], q[i + 1], size * d, 0, 7); } g.fill(); } g.globalAlpha = this.fade; }
    for (const r of B) if (!size || r === chosen || r === over) { const l = Math.max(9, r.line.length * k) * d, b = Math.max(4.4, 2.55 * k) * d; g.setTransform(Math.sin(r.onMap.yaw), -Math.cos(r.onMap.yaw), Math.cos(r.onMap.yaw), Math.sin(r.onMap.yaw), r.onMap.px, r.onMap.py); g.fillStyle = night ? '#0f1522' : '#fff'; g.beginPath(); g.roundRect(-l - 1.4 * d, -b / 2 - 1.4 * d, l + 2.8 * d, b + 2.8 * d, b * .4); g.fill(); g.fillStyle = r.line.color; g.beginPath(); g.roundRect(-l, -b / 2, l, b, b * .3); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); }
    // trains: bodies that bend with the line
    g.lineJoin = 'round'; g.lineCap = 'butt'; const body = Math.max(k < .4 ? 0 : wide + 2.2 * d, 2.8 * K); for (const r of L) {
      const N = r.line.length, X = (r.onMap.sx - M.x) * K + cx - -Math.cos(r.onMap.yaw) * r.onMap.o, Y = (r.onMap.sz - M.z) * K + cy + Math.sin(r.onMap.yaw) * r.onMap.o; r.onMap.px = X; r.onMap.py = Y; this.hits.push([r, X / d, Y / d, 12]); if (!body || N * k < 13) continue; const a = new Path2D(), n = Math.max(2, Math.ceil(N / 10)), W0 = path(r.pattern);
      for (let i = 0; i <= n; i++) { const q = point(W0, r.m - N * i / n, this.q), sx = (q.x - M.x) * K + cx + Math.cos(q.yaw) * r.onMap.o, sy = (q.z - M.z) * K + cy + Math.sin(q.yaw) * r.onMap.o; a.lineTo(sx, sy); if (i === n >> 1) this.hits.push([r, sx / d, sy / d, 12]); } g.strokeStyle = night ? '#e8ecf5' : '#fff'; g.lineWidth = body + 2.6 * d; g.stroke(a); g.strokeStyle = r.line.color; g.lineWidth = body; g.stroke(a); if (k > .7) { g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = body * .34; const cars = Math.max(1, Math.round(N / 17)), u = N / cars * K; g.setLineDash([u - 2.2 * d, 2.2 * d]); g.stroke(a); g.setLineDash([]); }
    }
    // signs: the chosen first, then whoever had one already; the rest are points
    const S = Math.round((k < .13 ? 0 : k < .3 ? 11.5 : k < .7 ? 13.5 : 16) * d); L.sort((a, b) => (b === chosen) - (a === chosen) || (b === over) - (a === over) || (this.seen.get(b.id) || 0) - (this.seen.get(a.id) || 0) || (a.id < b.id ? -1 : 1)); const held = new Map();
    for (const r of L) { const main = r === chosen || r === over, h0 = main ? Math.round(17 * d) : S, s = h0 && sign(r.line, h0, night), was = this.seen.get(r.id) || 0, ok = s && this.room.take(r.onMap.px, r.onMap.py, s.width + 3 * d, s.height + 3 * d, main), v = clamp(was + (ok ? 1 : -1) * dt * 5, 0, 1); held.set(r.id, v || .0001); r.onMap.v0 = v; r.onMap.s0 = s; }
    for (const r of L) { const v = r.onMap.v0; if (v >= 1 && r.onMap.s0) continue; const q = (k < .13 ? 2.7 : 3.4) * d; g.globalAlpha = this.fade; g.beginPath(); g.arc(r.onMap.px, r.onMap.py, q + 1.4 * d, 0, 7); g.fillStyle = night ? '#e8ecf5' : '#fff'; g.fill(); g.beginPath(); g.arc(r.onMap.px, r.onMap.py, q, 0, 7); g.fillStyle = r.line.color; g.fill(); }
    for (const r of L.slice().reverse()) { const s = r.onMap.s0; if (!s || !r.onMap.v0) continue; const e = r.onMap.v0 * r.onMap.v0 * (3 - 2 * r.onMap.v0); g.globalAlpha = this.fade * e; if (!r.stop) { const q = s.height * .5, a = q * .95 + 3.6 * d; g.setTransform(Math.cos(r.onMap.yaw), Math.sin(r.onMap.yaw), -Math.sin(r.onMap.yaw), Math.cos(r.onMap.yaw), r.onMap.px, r.onMap.py); g.fillStyle = r.line.color; g.strokeStyle = night ? '#0f1522' : '#fff'; g.lineWidth = 1.3 * d; g.beginPath(); g.moveTo(0, -a - 1.5 * d); g.lineTo(4.4 * d, -a + 5 * d); g.lineTo(-4.4 * d, -a + 5 * d); g.closePath(); g.stroke(); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); } const z = .7 + .3 * e; g.drawImage(s, r.onMap.px - s.width * z / 2, r.onMap.py - s.height * z / 2, s.width * z, s.height * z); }
    // where to next, from near
    let n = 0; for (const r of L) { const main = r === chosen || r === over; if (!(k > .85 || main) || !r.onMap.s0 || r.onMap.v0 < .9 && !main || n > 24) continue; const [a, b] = says(r), y = r.onMap.py - r.onMap.s0.height / 2 - 15 * d; g.quiet = true; const wd = pill(g, 0, 0, a, b, d); g.quiet = false; const ok = this.room.take(r.onMap.px, y, wd + 6 * d, 22 * d, main), id = r.id + '/', v = clamp((this.seen.get(id) || 0) + (ok ? 1 : -1) * dt * 5, 0, 1); held.set(id, v || .0001); if (!v) continue; n++; g.globalAlpha = this.fade * v; pill(g, r.onMap.px, y, a, b, d, night, r.line.color); }
    if (k > .9) { const H = Math.round(13 * d); let m = 0; for (const r of B) { const main = r === chosen || r === over; if (m > 60 && !main) break; const s = sign(r.line, main ? Math.round(16 * d) : H, night), ok = this.room.take(r.onMap.px, r.onMap.py - 13 * d, s.width + 3 * d, s.height + 2 * d, main), v = clamp((this.seen.get(r.id) || 0) + (ok ? 1 : -1) * dt * 5, 0, 1); held.set(r.id, v || .0001); if (!v) continue; m++; g.globalAlpha = this.fade * v; g.drawImage(s, r.onMap.px - s.width / 2, r.onMap.py - 13 * d - s.height / 2); } }
    else for (const r of [chosen, over]) if (r?.pattern.bus && B.includes(r)) { const s = sign(r.line, Math.round(16 * d), night); g.globalAlpha = 1; g.drawImage(s, r.onMap.px - s.width / 2, r.onMap.py - 14 * d - s.height / 2); }
    g.globalAlpha = 1; this.seen = held; this.t = (this.t || 0) + dt; if (this.t > .25) { this.t = 0; this.card?.fresh(clock); }
  }

  /** What lies under the pointer: a train, then a bus, then a station or a stop. */
  hit(px, py) {
    if (!this.going) return null; let b = null, bd = 1; for (const [r, x, y, R] of this.hits) { const d = Math.hypot(x - px, y - py) / R * (r.pattern.bus ? 1.35 : 1); if (d < bd) { bd = d; b = r; } } if (b) return b.onMap.tag ??= { live: 'run', run: b, label: `${b.line.id} to ${b.to}` };
    bd = 1; let s = null; for (const [q, x, y, R] of this.spots || []) { const d = Math.hypot(x - px, y - py) / R; if (d < bd) { bd = d; s = q; } } return s;
  }

  // ---- the card
  pick(b, box) { this.card = b?.live ? new Card(b, box, this) : null; if (!b?.live) { this.follow = null; this.whole = null; } else { this.follow = b.run || null; this.near = false; if (b.run && this.whole && this.whole.line !== b.run.line) this.whole = null; } this.map.dirty = true; }
  close() { this.map.pick(null); }
  goal(b) { this.map.gps.set({ x: b.x, z: b.z, name: b.label }); this.map.pick({ goal: true }); }
  /** Shows the whole of its line, or all lines again. True if one line is shown. */
  turn(r) { this.whole ? this.whole = null : this.show(r); this.map.dirty = true; return !!this.whole; }
  show(r) { const M = this.map, bus = r.pattern.bus, P = bus ? path(r.pattern) : drawn().find(q => q.id === (SAME[r.line.id] || r.line.id)).P; this.whole = { id: SAME[r.line.id] || r.line.id, line: r.line, bus, run: r }; this.follow = null; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < P.x.length; i++) { a = Math.min(a, P.x[i]); b = Math.max(b, P.x[i]); c = Math.min(c, P.z[i]); d = Math.max(d, P.z[i]); } M.glide((a + b) / 2, (c + d) / 2, clamp(.84 * Math.min(innerWidth / (b - a + 300), innerHeight / (d - c + 300)), M.least(), 1.2)); }
  /** She goes along: whoever draws the train puts her aboard and says so with run.aboard; else the map stays with it. */
  ride(r) { this.whole = null; r.aboard = false; emit('ridealong', r); if (r.aboard) { this.map.pick(null); this.map.leave(); return; } this.follow = r; this.near = false; place(r, r.line.length / 2, this.p); this.map.glide(this.p.x, this.p.z, 2.2); }
  /** Her hand on the map ends the following. */
  loose() { this.follow = null; }
  tell(clock) { const t = text(clock.s), k = t + isReal(); if (k === this.told) return; this.told = k; const [i, b, s] = this.top.children; b.textContent = t; i.className = isReal() ? 'real' : ''; s.textContent = isReal() ? 'Trains and buses by their timetable' : new Date(moment()).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' }); }
}

export function style() {
  if (document.getElementById('live-css')) return; const s = document.createElement('style'); s.id = 'live-css'; s.textContent = `
.live-ink { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none }
.live-clock { position: absolute; left: 50%; top: 20px; transform: translateX(-50%); display: flex; align-items: center; gap: 9px; height: 36px; padding: 0 15px; border-radius: 18px; background: #fffdf8f0; color: #16181c; box-shadow: 0 3px 14px #0003; font: 500 14px/1 var(--font-sans); white-space: nowrap; pointer-events: none; transition: opacity .3s } .live-clock.off { opacity: 0 } @media (max-width: 860px) { .live-clock { left: 20px; top: 134px; transform: none } .gps-find:has(li) ~ .live-clock { opacity: 0 } }
.live-clock b { font-size: 16px; font-variant-numeric: tabular-nums } .live-clock span { color: #6b675e } .live-clock i { width: 8px; height: 8px; border-radius: 4px; background: #b9b4a8 } .live-clock i.real { background: #17a34a }
.live-head { display: flex; align-items: center; gap: 10px; margin-right: 30px } .live-head h3 { margin: 0 !important }
.live-head b, .live-lines b, .live-next b { display: inline-block; flex: none; box-sizing: border-box; min-width: 28px; height: 28px; padding: 0 6px; border-radius: 8px; background: var(--c); color: var(--t); font: 700 17px/28px var(--font-sans); text-align: center } .live-head b.bus, .live-next b.bus { border-radius: 14px; padding: 0 9px }
.live-state { display: flex; align-items: center; gap: 8px; margin: 11px 0 0 !important; font-weight: 600; font-variant-numeric: tabular-nums } .live-state s { width: 9px; height: 9px; border-radius: 5px; background: var(--c) } .live-state s.still { background: none; box-shadow: inset 0 0 0 2.5px var(--c) }
.live-bar { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 14px 0 0; padding-top: 17px } .live-bar::before { content: ''; position: absolute; left: 0; right: 0; top: 4px; height: 4px; border-radius: 2px; background: var(--c); opacity: .85 } .live-bar.last::before { right: 66% }
.live-bar i { position: relative; font-style: normal; min-width: 0 } .live-bar i:not(:empty)::before { content: ''; position: absolute; left: 0; top: -17px; width: 6px; height: 6px; border-radius: 6px; background: #fffdf8; border: 3px solid var(--c) } .live-bar span { display: block; font: 700 14px/1.15 var(--font-sans) } .live-bar small { display: block; margin-top: 2px; font-size: 13px; color: #5d584c; font-variant-numeric: tabular-nums }
.gps-card.live-air { left: auto; right: 20px; bottom: auto; top: 74px; pointer-events: auto; z-index: 3 } .live-air button { cursor: pointer }
.live-lines { display: flex; flex-wrap: wrap; gap: 5px } .live-lines b { height: 24px; min-width: 24px; line-height: 24px; font-size: 15px } .live-next { width: 100%; border-collapse: collapse; margin-top: 8px } .live-next td { padding: 4px 0; border-top: 1px solid #0001; font: 500 15px/1.2 var(--font-sans) } .live-next td:first-child { width: 1px; padding-right: 10px } .live-next td:last-child { text-align: right; white-space: nowrap; padding-left: 10px; font-weight: 700; font-variant-numeric: tabular-nums } .live-next b { height: 23px; min-width: 23px; line-height: 23px; font-size: 14px }`; document.head.append(s);
}
