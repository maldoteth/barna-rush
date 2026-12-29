// The records of all fronts in the window, in one picture of 2048 numbers a row. Every cell gets some whole rows, and gives them back when it goes.
import * as THREE from 'three';
const W = 2048, ROWS = 2048;
export class Book {
  constructor(renderer, uniform) { this.r = renderer; this.rows = ROWS; this.free = [[0, ROWS]]; const t = this.tex = uniform.value = new THREE.DataTexture(null, W, ROWS, THREE.RGBAFormat, THREE.FloatType); t.source.dataReady = false; t.needsUpdate = true; renderer.initTexture(t); this.at = new THREE.Vector2(); this.most = 0; }
  /** Writes the records of a cell and returns the number of its first one. */
  take(c, records) {
    const { a, h } = records.data(), i = this.free.findIndex(q => q[1] >= h); if (i < 0) throw new Error('the book of fronts is full'); const q = this.free[i], row = q[0]; q[0] += h; q[1] -= h; if (!q[1]) this.free.splice(i, 1); c.page = [row, h]; this.most = Math.max(this.most, row + h);
    const s = new THREE.DataTexture(a, W, h, THREE.RGBAFormat, THREE.FloatType); s.needsUpdate = true; this.r.copyTextureToTexture(s, this.tex, null, this.at.set(0, row)); s.dispose(); return row * W;
  }
  give(c) { if (!c.page) return; this.free.push(c.page); c.page = null; this.free.sort((a, b) => a[0] - b[0]); for (let i = 1; i < this.free.length;) { const p = this.free[i - 1], q = this.free[i]; if (p[0] + p[1] === q[0]) { p[1] += q[1]; this.free.splice(i, 1); } else i++; } }
}
