// What the street offers a trick: kerbs, benches, and the few loading ramps, stone ledges and flights of steps that src/play/spots.js sets down.
// The city itself is flat (0 road, .12 pavement); only these things are higher, and only the rider's bike knows about them.
import * as THREE from 'three';
import { model, surface } from '../art/library.js'; import { isReady } from '../outline.js'; import { KINDS, heightOf } from './course-kinds.js'; import { SETS } from './spots.js';
const BENCH = .46, SEE = 260;
export class Course {
  constructor(o) { Object.assign(this, o); this.near = []; this.benches = []; this.at = 9; this.last = null; }
  /** Sets down everything of SETS that has room where it should stand. */
  build() {
    const S = this.streets; this.group = new THREE.Group(); this.group.name = 'play-course'; this.scene.add(this.group); const made = Object.fromEntries(Object.keys(KINDS).map(k => [k, model('course', k)]));
    this.all = SETS.map(q => {
      const K = KINDS[q.kind], b = { ...q, K, fx: Math.sin(q.yaw), fz: -Math.cos(q.yaw), base: .12 }; b.r = Math.hypot(K.L, K.W) / 2;
      const m = b.mesh = made[q.kind].clone();
      if (q.finish) {
        const base = surface(q.kind === 'ramp' ? 'tread-plate' : 'granite');
        for (const part of m.children) if (part.material === base) part.material = surface(q.finish);
      }
      m.position.set(q.x, b.base, q.z); m.rotation.y = -q.yaw; m.visible = false; this.group.add(m); return b;
    });
    const h0 = S.height.bind(S); S.height = (x, z) => { const h = this.near.length ? this.over(x, z) : null; return h ?? h0(x, z); };
  }
  /** Height of what was set down at x, z, or null. */
  over(x, z) { for (const b of this.near) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx) > b.r || Math.abs(dz) > b.r) continue; if (Math.abs(dx * -b.fz + dz * b.fx) > b.K.W / 2) continue; const h = heightOf(b.K.P, dx * b.fx + dz * b.fz); if (h !== null) { this.last = b; return b.base + h; } } return null; }
  update(dt, x, z) {
    this.at += dt; if (this.at < .4) return; this.at = 0; this.near.length = 0; for (const b of this.all) { const d = Math.hypot(b.x - x, b.z - z); b.mesh.visible = d < SEE; if (d > SEE) b.set = false; else if (!b.set && isReady(b.x, b.z)) { b.set = true; b.base = this.streets.surface(b.x, b.z) === 0 ? 0 : .12; b.mesh.position.y = b.base; } if (d < 30) this.near.push(b); }
    this.benches.length = 0; for (const o of this.props.L?.park_bench || []) if (Math.abs(o.x - x) < 22 && Math.abs(o.z - z) < 22) this.benches.push(o); // asked again each time: cells come and go
    this.stairs = (this.props.L?.tube_entrance || []).filter(o => Math.abs(o.x - x) < 30 && Math.abs(o.z - z) < 30);
  }
  /** Something to slide along near this place, for a bike that goes this way: { kind, h, dx, dz, x, z, left (metres to its end) } or null */
  rail(x, y, z, fx, fz) {
    let best = null, bd = 1.15; const line = (cx, cz, dx, dz, half, h, kind) => { let c = dx * fx + dz * fz; if (c < 0) { dx = -dx; dz = -dz; c = -c; } if (c < .55 || y < h - .3 || y > h + .75) return; const rx = x - cx, rz = z - cz, s = rx * dx + rz * dz, d = Math.abs(rx * -dz + rz * dx); if (Math.abs(s) > half + .35 || d > bd) return; bd = d; const k = Math.max(-half, Math.min(half, s)); best = { kind, h, dx, dz, x: cx + dx * k, z: cz + dz * k, left: half - k }; };
    for (const b of this.near) { const top = b.base + Math.max(...b.K.P.map(p => p[1])); if (b.K.rail) line(b.x, b.z, b.fx, b.fz, b.K.L / 2, top, 'Ledge'); }
    for (const o of this.benches) line(o.x, o.z, Math.cos(o.yaw), Math.sin(o.yaw), .9, .12 + BENCH, 'Bench');
    if (!best && y < .7) { const k = this.kerb(x, z, fx, fz, 1.1); if (k) best = { kind: 'Kerb', h: .06, dx: k.dx, dz: k.dz, x: x - k.dz * k.off, z: z + k.dx * k.off, left: 1e9 }; }
    return best;
  }
  /** The edge between road and pavement beside x, z: its direction (that of the street) and how far to the right it lies. The ground map has cells of half a metre, so several looks ahead are averaged. */
  kerb(x, z, fx, fz, reach = .8) {
    for (const o of this.stairs || []) if (Math.hypot(o.x - x - fx * 1.5, o.z - z - fz * 1.5) < 4) return null; // the way down to the metro stands on the kerb
    const S = this.streets, q = S.nearest(x, z, 22, 7); if (!q) return null; let dx = q.dx, dz = q.dz, c = dx * fx + dz * fz; if (c < 0) { dx = -dx; dz = -dz; c = -c; } if (c < .6) return null;
    let sum = 0, n = 0; for (let a = 0; a <= 3; a += .6) { const px = x + dx * a, pz = z + dz * a; let hit = null; for (let o = 0; o <= reach && hit === null; o += .2) for (const s of o ? [o, -o] : [0]) { const u = S.surface(px - dz * (s - .1), pz + dx * (s - .1)), v = S.surface(px - dz * (s + .1), pz + dx * (s + .1)); if (u >= 0 && v >= 0 && (u === 0) !== (v === 0)) { hit = s; break; } } if (hit !== null) { sum += hit; n++; } else if (a < .7) return null; }
    return n >= 4 ? { dx, dz, off: sum / n } : null;
  }
}
