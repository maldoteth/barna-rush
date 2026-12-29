// Every surface is drawn here at start-up, so the street is never bare. Photographs of real asphalt, flagstones,
// brick, stone, lawn, gravel and bark (public/data/tx-*.webp) then take the place of the drawings as they arrive.
import * as THREE from 'three';
import { drop } from './lean.js';
import { hash, clamp, lerp } from './data.js'; import { SURFACES, SIZE } from './surfaces.js';

const NS = 256, noise = new Float32Array(NS * NS);
{ // tiling value-noise fbm
  const rnd = new Float32Array(NS * NS).map((_, i) => hash(i, 7));
  const s = (x, y, f) => { // f cells across the tile
    const u = x / NS * f, v = y / NS * f, i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
    const g = (p, q) => rnd[((q % f + f) % f) * NS + ((p % f + f) % f)];
    return lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b);
  };
  for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) noise[y * NS + x] = s(x, y, 4) * .4 + s(x, y, 8) * .25 + s(x, y, 16) * .16 + s(x, y, 32) * .1 + s(x, y, 64) * .06 + s(x, y, 128) * .03;
}
const nz = (x, y) => { // bilinear, tiles every 256
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, g = (p, q) => noise[(q & 255) * NS + (p & 255)];
  return lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b);
};

function finish(data, w, h, srgb, aniso = 8) {
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
/** Heights 0 to 1 -> a normal map, with the height kept in alpha; tiles at the edges. H runs from the bottom row up; bump: half the depth from 0 to 1, in texels. */
export function relief(H, size, bump) {
  const n = new Uint8Array(size * size * 4);
  const m = size - 1;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (H[y * size + ((x + 1) & m)] - H[y * size + ((x - 1) & m)]) * bump, dy = (H[((y + 1) & m) * size + x] - H[((y - 1) & m) * size + x]) * bump, l = 1 / Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
    n[i] = (-dx * l * .5 + .5) * 255; n[i + 1] = (-dy * l * .5 + .5) * 255; n[i + 2] = (l * .5 + .5) * 255; n[i + 3] = clamp(H[y * size + x], 0, 1) * 255;
  }
  return n;
}
// fn(x, y, out) writes [r, g, b, a, height]; returns colour and normal maps
function surface(size, fn, bump = 2, srgb = true) {
  const c = new Uint8Array(size * size * 4), H = new Float32Array(size * size), o = [0, 0, 0, 1, 0];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    o[3] = 1; fn(x, y, o); const i = (y * size + x) * 4;
    c[i] = clamp(o[0], 0, 1) * 255; c[i + 1] = clamp(o[1], 0, 1) * 255; c[i + 2] = clamp(o[2], 0, 1) * 255; c[i + 3] = clamp(o[3], 0, 1) * 255; H[y * size + x] = o[4];
  }
  return { map: finish(c, size, size, srgb), normal: finish(relief(H, size, bump), size, size, false) };
}

export function noiseTexture() { const d = new Uint8Array(NS * NS * 4); for (let i = 0; i < NS * NS; i++) { const x = i % NS, y = (i / NS) | 0; d[i * 4] = noise[i] * 255; d[i * 4 + 1] = nz(x + 71, y + 133) * 255; d[i * 4 + 2] = hash(i, 3) * 255; d[i * 4 + 3] = nz(x * 4, y * 4) * 255; } return finish(d, NS, NS, false, 4); }
export function makeTextures(tick = () => {}) {
  const T = {};
  T.noise = noiseTexture();
  // dressed stone, 0.9 x 0.4 m blocks. 3.6 m x 2.4 m
  T.ashlar = surface(1024, (x, y, o) => {
    const bh = 1024 / 6, c = Math.floor(y / bh), u = (x + (c & 1) * 128) % 1024, k = Math.floor(u / 256), d = Math.min(u % 256, 256 - u % 256, y % bh, bh - y % bh), m = clamp((d - 1) / 2.2, 0, 1), h = hash(c * 17 + k, 9), g = nz(x * .7, y * .7), f = nz(x * 3, y * 3);
    const v = .47 + (h - .5) * .09 + (g - .5) * .2 + (f - .5) * .1; o[0] = v * lerp(.66, 1, m); o[1] = v * lerp(.65, 1, m); o[2] = v * lerp(.62, 1, m); o[3] = m; o[4] = m * .6 + f * .12;
  }, 2.4, false); tick();
  // hot rolled asphalt with pale chippings, 4 m
  T.asphalt = surface(1024, (x, y, o) => {
    const s = hash(Math.floor(x / 3) + Math.floor(y / 3) * 341, 4), a = nz(x * 2.2, y * 2.2), b = nz(x * .25, y * .25), f = hash(x + y * 1024, 8), chip = s > .8 ? (s - .8) * .85 : 0;
    const v = .3 + (b - .5) * .1 + (a - .5) * .13 + (f - .5) * .07 + chip * .42; o[0] = v * 1.01; o[1] = v; o[2] = v * .985; o[4] = a * .5 + chip * 2 + f * .14;
  }, 2.6); tick();
  // York stone and concrete flags laid in courses, 4 m
  const rows = []; { let y = 0; let i = 0; const hs = [150, 120, 170, 130, 160, 140, 154]; for (const h of hs) { const cuts = []; let x = Math.floor(hash(i, 21) * 200); const x0 = x; while (x < 1024 + x0 - 90) { cuts.push(x); x += 130 + Math.floor(hash(i * 9 + cuts.length, 22) * 150); } rows.push([y, h, cuts]); y += h; i++; } }
  T.paving = surface(1024, (x, y, o) => {
    let r = rows[0], ri = 0; for (let i = 0; i < rows.length; i++) if (y >= rows[i][0]) { r = rows[i]; ri = i; }
    const c = r[2]; let k = c.length - 1; for (let i = 0; i < c.length; i++) if (x >= c[i]) k = i; const xx = x < c[0] ? x + 1024 : x; if (x < c[0]) k = c.length - 1;
    const a = c[k], b = k + 1 < c.length ? c[k + 1] : c[0] + 1024, d = Math.min(xx - a, b - xx, y - r[0], r[0] + r[1] - y) + (nz(x * .8, y * .8) - .5) * 1.6, m = clamp((d - 1) / 2, 0, 1), id = ri * 13 + k, h = hash(id, 31), g = nz(x * .6 + id * 40, y * .6), f = nz(x * 3, y * 3), warm = hash(id, 32);
    const v = (.55 + (h - .5) * .13 + (g - .5) * .2 + (f - .5) * .12) * lerp(.5, 1, m); o[0] = v * lerp(1, 1.06, warm); o[1] = v * lerp(.985, 1, warm); o[2] = v * lerp(.95, .88, warm); o[4] = m * .7 + f * .18 + h * .12;
  }, 2.2); tick();
  T.grass = surface(512, (x, y, o) => {
    const a = nz(x * 2.1, y * 2.1), b = nz(x * .5, y * .5), f = hash(x + y * 512, 6), leaf = hash(Math.floor(x / 5) + Math.floor(y / 4) * 103, 77) > .988 ? 1 : 0, v = .5 + (a - .5) * .7 + (f - .5) * .5;
    o[0] = lerp(.17, .27, b) * (v + .45); o[1] = lerp(.27, .33, b) * (v + .45); o[2] = .1 * (v + .4); if (leaf) { o[0] = .5; o[1] = .33; o[2] = .12; } o[4] = a * .6 + f * .4;
  }, 1.6); tick();
  T.gravel = surface(512, (x, y, o) => {
    const s = hash(Math.floor(x / 4 + nz(x, y)) + Math.floor(y / 4) * 131, 14), a = nz(x, y), v = .5 + (s - .5) * .22 + (a - .5) * .22; o[0] = v; o[1] = v * .9; o[2] = v * .73; o[4] = s * .5 + a * .3;
  }, 2); tick();
  T.water = surface(512, (x, y, o) => { o[0] = o[1] = o[2] = .5; o[4] = nz(x * .5, y * .5) * .7 + nz(x * 1.5 + 90, y * 1.5) * .25 + nz(x * 4, y * 4 + 31) * .08; }, 9); tick();
  T.leaf = leaves(); T.bark = surface(256, (x, y, o) => { // plane-tree camouflage bark
    const a = nz(x * .9, y * .55), b = nz(x * 2.4 + 50, y * 1.5), p = a > .53 ? 1 : a > .47 ? .55 : .2; o[0] = lerp(.3, .62, p) + (b - .5) * .12; o[1] = lerp(.27, .58, p) + (b - .5) * .12; o[2] = lerp(.21, .43, p) + (b - .5) * .1; o[4] = p * .4 + b * .4;
  }, 2);
  T.photos = photographs(T);
  return T;
}

// ---- photographs. Each surface has a colour picture and a height picture; brick also has a mask that is dark on the mortar.
// They keep the size in metres, mean brightness and channels of the drawings, so no shader needs to know. The number is the depth of the relief.
const PHOTOS = [['asphalt', 1.42], ['paving', 1.82], ['ashlar', 2.07], ['grass', 1.51], ['gravel', 2.5], ['bark', 3.95]];
async function pixels(name, size) { // RGBA bytes, bottom row first as in the drawings
  const r = await fetch(`./data/${name}.webp`); if (!r.ok) throw new Error(`${name}: ${r.status}`);
  const b = await createImageBitmap(await r.blob()), w = size ?? b.width, c = document.createElement('canvas'); c.width = c.height = w;
  const g = c.getContext('2d', { willReadFrequently: true }); g.translate(0, w); g.scale(1, -1); g.drawImage(b, 0, 0, w, w); b.close(); return { d: g.getImageData(0, 0, w, w).data, w };
}
function swap(t, data, w) { if (t.image.width !== w) t.dispose(); t.image = { data, width: w, height: w }; t.needsUpdate = true; drop(t); }
async function photographs(T) {
  if (typeof createImageBitmap !== 'function') return;
  const got = PHOTOS.map(([k, , mask]) => { const p = Promise.all([pixels('tx-' + k), pixels(`tx-${k}-h`), mask ? pixels(mask, 1024) : null]); p.catch(() => {}); return p; });
  for (let i = 0; i < PHOTOS.length; i++) try { // one at a time, so that a late arrival costs no visible pause
    const [k, bump] = PHOTOS[i], [col, hgt, mask] = await got[i], w = col.w, c = new Uint8Array(col.d.buffer), H = new Float32Array(w * w); if (hgt.w !== w || mask && mask.w !== w) throw new Error(k + ': sizes differ');
    for (let q = 0; q < H.length; q++) { H[q] = hgt.d[q * 4] / 255; if (mask) c[q * 4 + 3] = mask.d[q * 4]; }
    const n = relief(H, w, bump); swap(T[k].map, c, w); swap(T[k].normal, n, w); await new Promise(f => setTimeout(f, 40));
  } catch (e) { console.warn('Keeping the drawn surface:', e.message); }
}

function leaves() { // a spray of plane leaves on twigs
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); let s = 3; const r = () => hash(s++, 40);
  g.translate(256, 256);
  for (let i = 0; i < 9; i++) { g.strokeStyle = '#4a3c2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); const a = r() * 6.28, l = 120 + r() * 100; g.quadraticCurveTo(Math.cos(a + .4) * l * .5, Math.sin(a + .4) * l * .5, Math.cos(a) * l, Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 120; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 212, sz = 17 + r() * 19, k = r(), hue = k < .5 ? 72 + r() * 26 : k < .82 ? 48 + r() * 18 : 32 + r() * 12;
    g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(r() * 6.28); g.scale(1, .65 + r() * .35); g.fillStyle = `hsl(${hue} ${42 + r() * 22}% ${27 + r() * 22}%)`; g.beginPath();
    for (let p = 0; p < 10; p++) { const t = p / 10 * 6.283, q = p & 1 ? sz * .5 : sz * (p === 4 ? .7 : 1); g[p ? 'lineTo' : 'moveTo'](Math.cos(t) * q, Math.sin(t) * q); } g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,240,180,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-sz * .6, 0); g.lineTo(sz * .8, 0); g.stroke(); g.restore();
  }
  // bleed colour outward so mipmaps do not darken the edges
  const im = g.getImageData(0, 0, 512, 512), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = 118; d[i + 1] = 108; d[i + 2] = 48; }
  const t = finish(new Uint8Array(d.buffer.slice(0)), 512, 512, true, 4); return t;
}

// ---- lettering: the names over the shops. 8 columns x 85 rows of 512 x 48
export const SIGN = { cols: 8, rows: 85, shops: 680 };
/** The sheet of names, still blank: src/facade/names.js writes on it, near the rider first, a few places a frame. */
export function makeSigns() {
  const t = new THREE.DataTexture(null, 4096, 4096, THREE.RedFormat); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.source.dataReady = false; t.onUpdate = () => { t.generateMipmaps = false; t.onUpdate = null; }; /* its levels exist from here on; names.js fills them itself */ t.needsUpdate = true; return t;
}
export function textTexture(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// ---- close-up detail for every material in kit.js. One tile of 512: slopes of a fine grain in red and green, slopes of rain beads in blue and alpha
export function detailTexture() {
  const N = 512, m = N - 1, G = new Float32Array(N * N), B = new Float32Array(N * N), d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) G[y * N + x] = nz(x * 1.5, y * 1.5) * .9 + nz(x * 4 + 40, y * 4 + 9) * .5 + hash(x, y + 900) * .16;
  for (let i = 0; i < 900; i++) { // drops of all sizes, a few of them run together
    const X = hash(i, 61) * N, Y = hash(i, 62) * N, r = 2 + hash(i, 63) ** 6 * 9, s = .8 + hash(i, 64) * .5, R = Math.ceil(r * 1.4); for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const q = 1 - (x * x * s + y * y / s) / (r * r); if (q > 0) { const k = ((Y + y) & m) * N + ((X + x) & m); B[k] = Math.max(B[k], Math.sqrt(q) * r * .5); } } }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const g = (A, k) => [clamp((A[y * N + ((x + 1) & m)] - A[y * N + ((x - 1) & m)]) * k * .5 + .5, 0, 1) * 255, clamp((A[((y + 1) & m) * N + x] - A[((y - 1) & m) * N + x]) * k * .5 + .5, 0, 1) * 255], i = (y * N + x) * 4; [d[i], d[i + 1]] = g(G, 5); [d[i + 2], d[i + 3]] = g(B, .8); }
  return d;
}
/**
 * The close-up maps of all materials in kit.js: the drawn grain (detailTexture) in layer 0, and behind it the scans of surfaces.js: slopes in red and green, roughness in blue, height in alpha, all round .5.
 * Until the scans have come, or for good when they cannot be fetched, there are two layers only: every scan then reads layer 1, the grain with an even roughness and height. `userData.ready` resolves in either case, and never rejects.
 */
export function surfaceTexture() {
  const grain = detailTexture(), first = new Uint8Array(grain.length * 2); first.set(grain); first.set(grain, grain.length); for (let i = grain.length + 2; i < first.length; i += 4) first[i] = first[i + 1] = 128;
  const t = new THREE.DataArrayTexture(first, SIZE, SIZE, 2); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.name = 'surfaces';
  t.userData.ready = typeof createImageBitmap !== 'function' ? Promise.resolve() : scans(grain).then(data => { t.dispose(); t.image = { data, width: SIZE, height: SIZE, depth: SURFACES.length + 1 }; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; t.needsUpdate = true; }).catch(e => console.warn('Keeping the drawn grain:', e.message));
  return t;
}
/** Unpacks the two pictures of the scans a layer at a time, with a rest after each. */
async function scans(grain) {
  const [colour, high] = await Promise.all(['surfaces', 'surfaces-h'].map(async n => { const r = await fetch(`./data/${n}.webp`); if (!r.ok) throw new Error(`${n}: ${r.status}`); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' }); })), c = Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }), g = c.getContext('2d', { willReadFrequently: true }), size = SIZE * SIZE * 4, all = new Uint8Array(size * (SURFACES.length + 1)); all.set(grain);
  for (let k = 0; k < SURFACES.length; k++) { const o = size * (k + 1); g.drawImage(high, 0, -k * SIZE); const h = g.getImageData(0, 0, SIZE, SIZE).data; g.drawImage(colour, 0, -k * SIZE); all.set(g.getImageData(0, 0, SIZE, SIZE).data, o); for (let i = 3; i < size; i += 4) all[o + i] = h[i - 3]; await new Promise(f => setTimeout(f, 12)); }
  colour.close(); high.close(); return all;
}
/** The far side of the street as shiny things see it: 64 m of house fronts, 20 m tall. Alpha: 0 sky, half wall, full a window that is lit at night. */
export function streetTexture() {
  const W = 1024, H = 320, px = W / 64, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: true }); }, a = mk(), b = mk(); a.fillStyle = '#9d9686'; a.fillRect(0, 0, W, H); b.fillStyle = '#000'; b.fillRect(0, 0, W, H);
  const rect = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x * px, H - (y + h) * px, w * px, h * px); }; let x = 0, i = 0;
  while (x < 64) { // one house after another: tone, floors, tall windows with balconies, shop, cornice, terrace
    const r = k => hash(i, 700 + k), want = 8 + r(1) * 7, w = 64 - x - want < 7 ? 64 - x : want, h = 14.6 + r(2) * 4, tone = ['#c2b59a', '#b79f78', '#a98a68', '#c9c0ac', '#b08f74', '#a9a08c', '#bf9f7a', '#cdc3ae'][i % 8]; rect(a, tone, x, 0, w, H / px); rect(b, '#808080', x, 0, w, h); rect(a, '#8d8573', x, h - 1.2, w, .35);
    const n = Math.max(2, Math.round(w / 3)), ww = w / n, open = ww * .36; for (let f = 0; f < 4; f++) for (let j = 0; j < n; j++) { const X = x + (j + .32) * ww, Y = 5 + f * 3.1, hh = 2.3 - f * .12; if (Y + hh > h - 1.3) continue; rect(a, r(20 + f * 9 + j) > .5 ? '#2b3138' : '#414c57', X, Y, open, hh); rect(a, '#6d5f4c', X + open / 2 - .04, Y, .08, hh); if (r(40 + f * 9 + j) > .6) rect(a, '#5c6f5e', X, Y + hh * .45, open, hh * .55); if (r(60 + f * 9 + j) > .62) rect(b, '#fff', X, Y, open, hh * .45); rect(a, '#8d8573', X - .3, Y - .16, open + .6, .16); rect(a, '#26282a', X - .3, Y + .9, open + .6, .07); }
    rect(a, ['#1f2a26', '#2a1b1c', '#1c2431', '#34302a', '#222'][i % 5], x + .15, 0, w - .3, 4.3); rect(a, '#b3a68a', x + .8, 3.5, w - 1.6, .45); rect(a, '#59574f', x + .7, .7, w * .56, 2.4); rect(b, '#fff', x + .7, .7, w * .56, 2.4); rect(b, '#c8c8c8', x + .8, 3.5, w - 1.6, .45); rect(a, '#777', x + w * .72, .1, 1, 2.5);
    x += w; i++;
  }
  for (let k = 0; k < 6; k++) { const X = 4 + k * 10.6, c = ['#20242a', '#8d9296', '#44181a', '#d8d8d4', '#26384f', '#15171a'][k]; rect(a, c, X, .45, 4.2, .5); rect(a, '#20262b', X + .9, .95, 2.3, .5); rect(a, '#0c0d0e', X, .1, 4.2, .35); rect(b, '#808080', X, 0, 4.2, 1.5); } // parked cars
  const A = a.getImageData(0, 0, W, H).data, B = b.getImageData(0, 0, W, H).data, d = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4, q = ((H - 1 - y) * W + x) * 4, n = .88 + noise[(y & 255) * NS + (x & 255)] * .24; d[o] = Math.min(255, A[q] * n); d[o + 1] = Math.min(255, A[q + 1] * n); d[o + 2] = Math.min(255, A[q + 2] * n); d[o + 3] = B[q]; }
  const t = finish(d, W, H, true, 4); t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
