// The names over the shops: the real ones from public/data/shopnames.json and no others. callers() and admit() say who has a door on which front.
// The sheet has room for 680 names and the town has thousands of shops. So one place on it serves several shops that lie far apart, and shows the one nearest the rider:
// a name is repainted long before it can be read, a few places a frame (paint), each with its own small copies for the distance, never the whole sheet.
import * as THREE from 'three';
import { hash, clamp } from '../data.js';
import { SIGN } from '../textures.js';
import { CHAIN, chain, chainOf, matcher } from './brands.js';
import { tradeOf } from './trades.js';

const N = SIGN.cols * SIGN.rows;
/** What each kind of business shows: what it sells, and pictures from the sheet of shops.js (room, furniture, display) to choose from. A kind that is missing here is left to the style. */
const KIND = {
  bar: ['cafe', 'bar bar none|bar bar table|cafe cafe table|cafe bar none'], restaurant: ['cafe', 'rest rest table|rest rest none|lounge rest table'], bakery: ['cafe', 'bakery cafe bake|bakery shop bake'], pharmacy: ['shelves', 'store goods none|salon goods none|wine goods none'], clothes: ['clothes', 'clothes cloth cloth|clothes cloth dress|clothes shop dress|clothes shop bags|clothes shop shoes'],
  supermarket: ['shelves', 'store goods veg|store goods none|store goods veg'], hairdresser: ['shelves', 'salon empty none|salon shop none'], bank: ['office', 'lobby office none'], hotel: ['office', 'lounge office none|lobby office none'], bookshop: ['shelves', 'books shop books|study shop books'], optician: ['shelves', 'salon shop frames|gallery shop frames'], phone: ['shelves', 'store shop media|gallery shop media'], office: ['office', 'lobby office cards|lobby office none|salon office none'],
  cafe: ['cafe', 'cafe cafe table|cafe cafe none|bakery cafe bake'], gym: ['office', 'lobby empty none'], tobacco: ['shelves', 'store goods none'],
  // finer kinds, from the trades
  greens: ['shelves', 'store goods veg'], fish: ['shelves', 'store goods fish'], meat: ['shelves', 'store goods meat|store goods cheese'], wine: ['shelves', 'wine goods wine'], tools: ['shelves', 'store goods tools|store empty tools'], flowers: ['shelves', 'gallery empty flowers'], shoes: ['clothes', 'clothes shop shoes'], gifts: ['shelves', 'study shop antiques|gallery shop frames|wool shop media'], wool: ['shelves', 'wool shop dress'], laundry: ['shelves', 'store empty none|salon empty none'],
};

// ---------- the businesses of the map
const BIZ = 32, biz = { ready: true, n: 0, grid: new Map(), used: null, X: null, Z: null, K: null, name: null };
/** The businesses of the cell that is built next; its shops are remembered under `owner`. d: { x, z, kind, name }, places in decimetres. */
let own = null;
/** The Arcade build shows the trade of a chain instead of its name (tools/arcade.mjs writes chains.json; other builds have none). */
let chains = null; export const loadChains = async (base = './data/') => { try { const r = await fetch(base + 'chains.json'); if (!r.ok) return; const { trade, match } = await r.json(); chains = { trade, find: matcher([{ match }]) }; } catch { /* names stay as they are */ } };
const unbranded = d => chains ? { ...d, name: d.name.map((n, i) => chains.find(n) ? chains.trade[d.kind[i]] || 'Botiga' : n) } : d;
export function useNames(d, owner) { d = unbranded(d); own = owner; const n = biz.n = d.name.length; biz.X = Float32Array.from(d.x, v => v / 10); biz.Z = Float32Array.from(d.z, v => v / 10); biz.K = d.kind; biz.name = d.name; biz.used = new Uint8Array(n); biz.grid.clear(); for (let i = 0; i < n; i++) { const k = Math.floor(biz.X[i] / BIZ) * 8192 + Math.floor(biz.Z[i] / BIZ); if (!biz.grid.has(k)) biz.grid.set(k, []); biz.grid.get(k).push(i); } }
const round = (x, z, r, fn) => { if (!biz.n) return; for (let i = Math.floor((x - r) / BIZ); i <= Math.floor((x + r) / BIZ); i++) for (let j = Math.floor((z - r) / BIZ); j <= Math.floor((z + r) / BIZ); j++) for (const b of biz.grid.get(i * 8192 + j) || []) fn(b); };
/** Does a business stand inside this footprint (n corners), or on its doorstep? */
export function hasBusiness(P, n) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < n; i++) { x0 = Math.min(x0, P[i * 2]); x1 = Math.max(x1, P[i * 2]); z0 = Math.min(z0, P[i * 2 + 1]); z1 = Math.max(z1, P[i * 2 + 1]); } let hit = false;
  round((x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) / 2 + 1, b => { if (hit) return; const x = biz.X[b], z = biz.Z[b]; let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const ax = P[i * 2], az = P[i * 2 + 1], bx = P[j * 2], bz = P[j * 2 + 1]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c; } if (c) hit = true; }); return hit;
}
/** The business behind unit i of a front: one that stands between its two ends, in this plot, as near the unit as may be, and that no other door has taken. */
const O = {}, OFF = { office: 3, other: .6, hotel: 1.5 }, away = (g, x, z) => { let d = 1e9; for (let i = 2; i < g.pts.length; i += 2) { const ax = g.pts[i - 2], az = g.pts[i - 1], dx = g.pts[i] - ax, dz = g.pts[i + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); d = Math.min(d, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return d; }; // offices are often upstairs: a shop goes before them, and a chain before all
const fame = new Map(), known = n => { let v = fame.get(n); if (v === undefined) { if (fame.size > 20000) fame.clear(); fame.set(n, v = chainOf(n) >= 0); } return v; };

// ---------- which place on the sheet a shop gets
const CELL = 256, users = Array.from({ length: N }, () => []), cells = new Map(), called = new Map(), near = new Float32Array(N), same = new Float32Array(N), first = Array(N).fill(null), UNITS = new WeakMap(); let turn = 0; export const stats = { shops: 0, real: 0, closest: 1e9, painted: 0, worstMs: 0 };
const around = (x, z, fn) => { const a = Math.floor(x / CELL), b = Math.floor(z / CELL); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const u of cells.get((a + i) * 8192 + b + j) || []) fn(u); };
function place(u) { // a shop of the same name shares its place; else the place whose nearest other shop is farthest away
  const far = (s, skip) => { let d = 1e9; for (const v of users[s]) if (v.name !== skip) d = Math.min(d, Math.hypot(v.x - u.x, v.z - u.z)); return d; }; let best = -1, bd = 0; for (const v of called.get(u.name) || []) { const d = far(v.slot, u.name); if (d > 260 && d > bd) { bd = d; best = v.slot; } }
  if (best < 0) { near.fill(1e9); around(u.x, u.z, v => { const d = Math.hypot(v.x - u.x, v.z - u.z); if (d < near[v.slot]) near[v.slot] = d; }); for (let i = 0; i < N; i++) { const s = (turn + i) % N; if (near[s] > bd) { bd = near[s]; best = s; } } turn = (best + 1) % N; stats.closest = Math.min(stats.closest, bd); }
  u.own = own; own?.shops.push(u); u.slot = best; users[best].push(u); const k = Math.floor(u.x / CELL) * 8192 + Math.floor(u.z / CELL); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(u); if (!called.has(u.name)) called.set(u.name, []); called.get(u.name).push(u); stats.shops++; last = null; return u;
}
/** What a kind of business sells and shows: { sells, rooms } or undefined. */
export const goods = kind => { const k = KIND[kind]; return k && { sells: k[0], rooms: k[1] }; };
/** The businesses that open onto front f: [{ b, t (metres from its left), rank }], the most likely shops first. Asked once and remembered. */
export function callers(f) {
  let m = UNITS.get(f.plot); if (!m) UNITS.set(f.plot, m = new Map()); const key = `c ${f.pts[0].toFixed(1)} ${f.pts[1].toFixed(1)} ${f.W.toFixed(1)}`; if (m.has(key)) return m.get(key); const C = [], n = f.S.length; f.at(f.W / 2, O); const { x, z } = O, deep = Math.min(30, (f.plot.D ?? 12) + 1);
  round(x, z, f.W / 2 + deep, b => { if (biz.used[b]) return; const bx = biz.X[b], bz = biz.Z[b]; let best = null; for (let i = 1; i < n; i++) { const ax = f.pts[i * 2 - 2], az = f.pts[i * 2 - 1], l = f.S[i] - f.S[i - 1] || 1, tx = (f.pts[i * 2] - ax) / l, tz = (f.pts[i * 2 + 1] - az) / l, t = (bx - ax) * tx + (bz - az) * tz, out = -(bx - ax) * tz + (bz - az) * tx; if (t < -1 || t > l + 1 || out > 9 || out < -deep) continue; if (!best || Math.abs(out) < best.d) best = { d: Math.abs(out), t: f.S[i - 1] + clamp(t, 0, l) }; }
    if (!best) return; if (f.sides?.length) { const d = away(f, bx, bz); if (f.sides.some(g => g !== f && g.e >= 0 && away(g, bx, bz) < d - .8)) return; } C.push({ b, t: best.t, rank: (known(biz.name[b]) ? 0 : 4) + (OFF[biz.K[b]] || 0) * 3 + best.d * .12 }); });
  C.sort((a, b) => a.rank - b.rank); C.key = key; C.taken = null; m.set(key, C); return C;
}
/** Runs f with new shops booked to `owner`: fronts are dressed long after their cell was built, while another one may be under way. */
export function forOwner(owner, f) { const was = own; own = owner; try { return f(); } finally { own = was; } }
/** A cell goes: its shops give their places on the sheet back. */
export function forgetNames(owner) { const off = (L, u) => { const i = L ? L.indexOf(u) : -1; if (i >= 0) { L[i] = L[L.length - 1]; L.pop(); } }; for (const u of owner.shops) { off(users[u.slot], u); off(cells.get(Math.floor(u.x / CELL) * 8192 + Math.floor(u.z / CELL)), u); const L = called.get(u.name); off(L, u); if (!L?.length) called.delete(u.name); } owner.shops = []; stats.shops = 0; last = null; }
/** Lets n of them have a door on this front: units { name, kind, slot, trade, t, x, z } from left to right. The others stay free for another front. */
export function admit(f, n) {
  const C = callers(f); if (C.taken) return C.taken; const m = UNITS.get(f.plot), L = []; for (const c of C) { if (L.length >= n) break; if (biz.used[c.b]) continue; biz.used[c.b] = 1; f.at(clamp(c.t, .01, f.W - .01), O); const u = { name: biz.name[c.b], kind: biz.K[c.b], real: true, t: c.t, x: O.x, z: O.z, no: c.b }; u.trade = tradeOf(u.name, u.kind); const k = u.trade?.id === 'emblem' ? -1 : chainOf(u.name, hash(f.seed, 641 + c.b % 97)); if (k >= 0) { u.slot = k; u.kind = chain(k).kind; u.trade = null; } else place(u); L.push(u); stats.real++; m.set(`${C.key} ${c.b}`, u); }
  return C.taken = L.sort((a, b) => a.t - b.t);
}
/** The name over opening i of a front whose layout is L. */
export const shopName = (f, L, i) => L.floors[0].openings?.[i]?.unit?.name;
/** For tests: the shops of a plot; the businesses that found no door. */
export const unitsOf = p => [...new Set(UNITS.get(p)?.values() || [])].filter(u => u.name),
  unplaced = () => ({ total: biz.n, list: Array.from({ length: biz.n }, (_, i) => i).filter(i => !biz.used[i]).map(i => ({ name: biz.name[i], kind: biz.K[i], x: Math.round(biz.X[i]), z: Math.round(biz.Z[i]) })) });

// ---------- painting
const W = 512, H = 48, FONT = [['700', '"Helvetica Neue", Arial, sans-serif', 35], ['800', '"Avenir Next Condensed", "Arial Narrow", sans-serif', 39], ['400', '"Arial Rounded MT Bold", Arial, sans-serif', 34], ['600', '"Gill Sans", "Gill Sans MT", sans-serif', 38], ['700', 'Futura, "Century Gothic", sans-serif', 33], ['700', 'Verdana, sans-serif', 31], ['900', '"Arial Black", Arial, sans-serif', 30]], OLD = ['600', 'Georgia, serif', 38]; let g, tex, shown = [], queue = [], last = null, frame = -1, hurry = false;
const levels = [0, 1, 2, 3, 4].map(l => { const t = new THREE.DataTexture(new Uint8Array((W >> l) * (H >> l)), W >> l, H >> l, THREE.RedFormat); return t; }), spot = new THREE.Vector2();
/** Writes one name into the small canvas. A long one gets smaller letters, then loses its last words; it is never squeezed. */
function write(name) {
  g ??= Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (!name) return; let k = 7; for (let i = 0; i < name.length; i++) k = (k * 31 + name.charCodeAt(i)) & 0xffff; const [w, fam, px] = tradeOf(name, '')?.id === 'emblem' ? OLD : FONT[k % FONT.length]; let s = (k >> 3) % 2 ? name.toUpperCase() : name; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fit = min => { g.font = `${w} ${px}px ${fam}`; const q = Math.min(px, Math.floor(px * 484 / g.measureText(s).width)); g.font = `${w} ${Math.max(q, min)}px ${fam}`; return q >= min; }; while (!fit(21) && /\s/.test(s)) s = s.replace(/[\s,.&–-]+\S*$/, '').replace(/\s+(de|del|dels|la|el|les|els|i|y|a|en|amb|the|and|d[’'])$/i, ''); fit(12); g.fillText(s, W / 2, H / 2 + 1);
}
function put(renderer, slot, name) {
  write(name); const d = g.getImageData(0, 0, W, H).data, a = levels[0].image.data; for (let i = 0; i < a.length; i++) a[i] = d[i * 4]; for (let l = 1; l < 5; l++) { const s = levels[l - 1].image.data, t = levels[l].image.data, w = W >> l, h = H >> l; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w * 2 + x) * 2; t[y * w + x] = (s[i] + s[i + 1] + s[i + w * 2] + s[i + w * 2 + 1] + 2) >> 2; } }
  for (let l = 0; l < 5; l++) renderer.copyTextureToTexture(levels[l], tex, null, spot.set((slot % SIGN.cols) * (W >> l), Math.floor(slot / SIGN.cols) * (H >> l)), 0, l); shown[slot].name = name; stats.painted++;
}
/** The sheet to write on. */
export function startNames(t) { tex = t; shown = Array.from({ length: N }, () => ({ name: null, d: 1e9 })); last = null; queue = []; for (const L of users) L.length = 0; cells.clear(); called.clear(); }
/** Where the rider is: finds the places whose nearest shop has another name than the one they show. */
export function followNames(x, z) {
  if (!tex || last && Math.hypot(last[0] - x, last[1] - z) < 5) return; hurry = !last || hurry && queue.length > 0 || Math.hypot(last[0] - x, last[1] - z) > 60; last = [x, z]; queue = [];
  near.fill(1e9); same.fill(1e9); first.fill(null); around(x, z, u => { const s = u.slot, q = Math.hypot(u.x - x, u.z - z); if (q < near[s]) { near[s] = q; first[s] = u; } if (u.name === shown[s].name && q < same[s]) same[s] = q; }); // nobody reads a name from farther away
  for (let s = 0; s < N; s++) { const b = first[s]; if (b && b.name !== shown[s].name && near[s] < same[s] - 12) queue.push([near[s], s, b.name]); } queue.sort((a, b) => b[0] - a[0]);
}
/** Called while a frame is drawn. Riding along, two names and half a millisecond at most; after a jump to another place it may take three milliseconds, nearest first. all: everything at once, for pictures. */
export function paintNames(renderer, all = false) {
  if (stats.off || !queue.length || !all && renderer.info.render.frame === frame) return; frame = renderer.info.render.frame; const t = performance.now(); let n = 0; while (queue.length && (all || n < (hurry ? 24 : 2) && performance.now() - t < (hurry ? 3 : .5))) { const [d, s, name] = queue.pop(); if (shown[s].name !== null && !hurry) stats.nearest = Math.min(stats.nearest ?? 1e9, d); put(renderer, s, name); n++; } if (!all) { const ms = performance.now() - t; stats.worstMs = Math.max(stats.worstMs, ms); stats.log?.push(ms); }
}
