// How the worked-out things of one cell are stored: places count from the cell's own corner, so a city of any size fits. Used by the game and the node tools: no three.js, no page.
export const CELL = 512, KERB_Y = .12, cellOf = v => Math.floor(v / CELL);
const b64 = a => { let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); }, raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const M = 2000, turn = (a, n) => Math.round(((a / 6.283185307 % 1) + 1) % 1 * n) & n - 1; // metres round the cell that still fit
const put24 = (a, o, v) => { if (!(v >= 0 && v < 16777216)) throw new Error('pack: a place lies too far from its cell'); a[o] = v & 255; a[o + 1] = v >> 8 & 255; a[o + 2] = v >> 16; };
/** A list of {x, y, z, yaw}: 8 bytes each, centimetres in 24 bits and 65536 steps of turning; heights go behind when they are not the kerb's. */
export function squeeze(L, cx, cz) {
  const a = new Uint8Array(L.length * 8), ys = L.map(q => q.top ?? q.y ?? KERB_Y); L.forEach((q, i) => { const o = i * 8, y = turn(q.yaw, 65536); put24(a, o, Math.round((q.x - cx * CELL + M) * 100)); put24(a, o + 3, Math.round((q.z - cz * CELL + M) * 100)); a[o + 6] = y & 255; a[o + 7] = y >> 8; });
  return ys.some(y => Math.abs(y - KERB_Y) > .001) ? [b64(a), ys.every(y => y === ys[0]) ? ys[0] : ys.map(y => Math.round(y * 100) / 100)] : b64(a);
}
export function loosen(p, cx, cz) {
  const [t, ys] = Array.isArray(p) ? p : [p, KERB_Y], a = raw(t), out = new Array(a.length / 8); for (let i = 0, o = 0; i < out.length; i++, o += 8) out[i] = { x: (a[o] | a[o + 1] << 8 | a[o + 2] << 16) / 100 - M + cx * CELL, y: Array.isArray(ys) ? ys[i] : ys, z: (a[o + 3] | a[o + 4] << 8 | a[o + 5] << 16) / 100 - M + cz * CELL, yaw: (a[o + 6] | a[o + 7] << 8) / 65536 * 6.283185307, id: i, state: {} }; return out;
}
/** Trees in the order of the cell's tree points: [kind, sx, sy, pit, tint]. */
export const packTrees = L => { const a = new Uint8Array(L.length * 5); L.forEach(([k, x, y, p, t], i) => a.set([k, x * 120, y * 120, p, t * 255], i * 5)); return b64(a); };
export const unpackTrees = s => { const a = raw(s), L = []; for (let i = 0; i < a.length; i += 5) L.push([a[i], a[i + 1] / 120, a[i + 2] / 120, a[i + 3], a[i + 4] / 255]); return L; };
/** Plants: [kind, x, z, height above the pavement, yaw, size, tint], 11 bytes each. */
export const packPlants = (L, cx, cz) => { const a = new Uint8Array(L.length * 11); L.forEach(([k, x, z, y, yaw, s, t], i) => { const o = i * 11; a[o] = k; put24(a, o + 1, Math.round((x - cx * CELL + M) * 100)); put24(a, o + 4, Math.round((z - cz * CELL + M) * 100)); a[o + 7] = y * 60; a[o + 8] = turn(yaw, 256); a[o + 9] = s * 100; a[o + 10] = t * 255; }); return b64(a); };
export const unpackPlants = (s, cx, cz) => { const a = raw(s), L = []; for (let o = 0; o < a.length; o += 11) L.push([a[o], (a[o + 1] | a[o + 2] << 8 | a[o + 3] << 16) / 100 - M + cx * CELL, (a[o + 4] | a[o + 5] << 8 | a[o + 6] << 16) / 100 - M + cz * CELL, a[o + 7] / 60, a[o + 8] / 256 * 6.283185307, a[o + 9] / 100, a[o + 10] / 255]); return L; };
