// Six small boards one can read, each with one true sentence about the building. Where the sentences come from: docs/INSIDE.md.
import * as THREE from 'three'; import { aloof } from '../land.js'; import { free } from './plan.js';
const NEAR = 1.9, ROOM = .95,  W = 512, H = 320;
/** id, heading, sentence, place in the frame and the way the reader looks (0 to the Nativity, a quarter turn to the Glory front). */
export const SIGNS = [
  ['columns', 'The columns', 'Each column stands on a star, and it is, in metres, twice as high as the star has points: six, eight, ten or twelve.', 4.6, 11.2, -.6],
  ['light', 'The light', 'The glass is cool on the side of the sunrise and warm on the side of the sunset, and high up it is clear.', 26, -18.6, 0],
  ['turtle', 'The tortoises', 'Look at the doors of the Nativity front from the street: the columns beside them stand on the backs of tortoises.', -4.6, -26.4, .3],
  ['baldachin', 'The baldachin', 'The canopy over the altar has seven sides, one for each gift of the Holy Spirit, and fifty lamps hang from it.', -5.6, 3.2, -1.75],
  ['organ', 'The organ', 'The organ in the presbytery was built in the Blancafort workshop in Collbató.', -5.6, -3.2, -1.4],
  ['year', '2010', 'On 7 November 2010 Pope Benedict XVI consecrated the church and made it a basilica.', 47, 9.6, 1.57],
];
const wrap = (g, text, x, y, wide, line) => { let row = ''; for (const w of text.split(' ')) { if (row && g.measureText(row + ' ' + w).width > wide) { g.fillText(row, x, y); y += line; row = w; } else row = row ? row + ' ' + w : w; } g.fillText(row, x, y); return y; };

export class Signs {
  constructor(I) {
    this.I = I; this.group = new THREE.Group(); const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 3; const g = c.getContext('2d'), P = [], U = [], N = [], X = [], C = [], V = new THREE.Vector3(), put = (M, Q, uv, col) => { const n = P.length / 3, e = new THREE.Vector3().subVectors(Q[1], Q[0]).cross(new THREE.Vector3().subVectors(Q[3], Q[0])).normalize().transformDirection(M); Q.forEach((q, i) => { V.copy(q).applyMatrix4(M); P.push(V.x, V.y, V.z); N.push(e.x, e.y, e.z); U.push(...uv[i]); C.push(...col); }); X.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    const v = (x, y, z) => new THREE.Vector3(x, y, z), blank = [[.002, .998], [.002, .998], [.002, .998], [.002, .998]], box = (M, x, y, z, w, h, d, col) => { const a = w / 2, b = h / 2, e = d / 2, q = (sx, sy, sz) => v(x + sx * a, y + sy * b, z + sz * e); for (const F of [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]]) put(M, F.map(f => q(...f)), blank, col); };
    this.at = SIGNS.map(([id, title, text, x0, z0, yaw], i) => { let x = x0, z = z0; for (let r = 0; r < 4 && !free(I.room.plan, x, z, ROOM); r += .25) for (let a = 0; a < 6.3; a += .7) { const X1 = x0 + Math.cos(a) * r, Z1 = z0 + Math.sin(a) * r; if (free(I.room.plan, X1, Z1, ROOM)) { x = X1; z = Z1; r = 9; break; } }
      const cx = (i % 2) * W, cy = Math.floor(i / 2) * H; g.fillStyle = '#efe7d6'; g.fillRect(cx, cy, W, H); g.fillStyle = '#8c5a24'; g.fillRect(cx, cy, W, 9); g.fillStyle = '#5c3a17'; g.textBaseline = 'top'; g.font = "700 46px 'Archivo Narrow', 'Arial Narrow', sans-serif"; g.fillText(title, cx + 30, cy + 32); g.fillStyle = '#26211a'; g.font = '500 29px Cabin, sans-serif'; wrap(g, text, cx + 30, cy + 98, W - 60, 39);
      const M = new THREE.Matrix4().makeRotationY(-yaw).setPosition(x, 0, z), T = M.clone().multiply(new THREE.Matrix4().makeRotationX(-.72).setPosition(0, 1.02, 0)), steel = [.055, .05, .045], u0 = (cx + 1) / c.width, u1 = (cx + W - 1) / c.width, v1 = 1 - (cy + 1) / c.height, v0 = 1 - (cy + H - 1) / c.height; box(M, 0, .02, 0, .34, .04, .34, steel); box(M, 0, .5, 0, .045, .96, .045, steel); box(T, 0, 0, -.012, .5, .32, .02, steel); put(T, [v(-.24, -.15, 0), v(.24, -.15, 0), v(.24, .15, 0), v(-.24, .15, 0)], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], [1, 1, 1]); return { id, title, text, x, z, yaw }; });
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 6, 6); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setIndex(X); const m = new THREE.Mesh(G, aloof(new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .7 }))); m.name = 'inside-signs'; m.receiveShadow = true; this.group.add(m); this.texture = t;
  }
  drop() { this.texture.dispose(); }
  near() { const [x, z] = this.I.own(); let b = null, bd = NEAR; for (const s of this.at) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; b = s; } } return b; }
  hint() { const s = this.near(); return s && s !== this.open ? `<kbd class="tap">E</kbd> Read: ${s.title}` : ''; }
  key(k) { if (k !== 'use') return false; const s = this.near(); if (!s) return false; const { ui, saved, G } = this.I, L = saved.signs; if (!L.includes(s.id)) { L.push(s.id); ui.save(); if (L.length === SIGNS.length) G.sound.found(); } this.open = s; ui.toast(s.title, s.text, `${L.length} of ${SIGNS.length} boards`, 11000); return true; }
  step() { if (this.open && this.near() !== this.open) { this.open = null; this.I.ui.toastEl.classList.add('off'); } }
}
