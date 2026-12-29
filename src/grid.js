// Things by place: squares of a grid, each with the list of what touches it. No three.js here: for workers too.
const C = 24, key = (i, j) => i * 73856 + j;
export class Grid { constructor(c = C) { this.c = c; this.m = new Map(); } cell(x, z) { return this.m.get(key(Math.floor(x / this.c), Math.floor(z / this.c))); }
  add(v, x1, z1, x2, z2) { const c = this.c; for (let i = Math.floor(Math.min(x1, x2) / c); i <= Math.floor(Math.max(x1, x2) / c); i++) for (let j = Math.floor(Math.min(z1, z2) / c); j <= Math.floor(Math.max(z1, z2) / c); j++) { const k = key(i, j); let a = this.m.get(k); if (!a) this.m.set(k, a = []); a.push(v); } }
  /** Takes v out again; the same numbers as for add. */
  take(v, x1, z1, x2, z2) { const c = this.c; for (let i = Math.floor(Math.min(x1, x2) / c); i <= Math.floor(Math.max(x1, x2) / c); i++) for (let j = Math.floor(Math.min(z1, z2) / c); j <= Math.floor(Math.max(z1, z2) / c); j++) { const k = key(i, j), a = this.m.get(k), n = a ? a.indexOf(v) : -1; if (n < 0) continue; a[n] = a[a.length - 1]; a.pop(); if (!a.length) this.m.delete(k); } }
  tight() { for (const [k, a] of this.m) this.m.set(k, a.slice()); }
  near(x, z, r) { const c = this.c, L = [], i1 = Math.floor((x + r) / c), j0 = Math.floor((z - r) / c), j1 = Math.floor((z + r) / c); for (let i = Math.floor((x - r) / c); i <= i1; i++) for (let j = j0; j <= j1; j++) { const a = this.m.get(key(i, j)); if (a) for (let k = 0; k < a.length; k++) L.push(a[k]); } return L; } }
